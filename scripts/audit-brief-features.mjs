import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';

const base=process.argv[2] || 'http://127.0.0.1:4173';
const selectedEngine=process.argv[3];
const report=selectedEngine ? JSON.parse(await fs.readFile('.qa/brief-completion/features.json','utf8')).filter(item=>item.engine && item.engine!==selectedEngine) : [];
const axe=await fs.readFile('.qa/axe.min.js','utf8');
const output='.qa/brief-completion';
await fs.mkdir(output,{recursive:true});
try {
  for(const [name,engine] of Object.entries({chromium,firefox,webkit})) {
    if (selectedEngine && name !== selectedEngine) continue;
    const browser=await engine.launch(name==='chromium'?{channel:'chrome'}:{});
    const result={engine:name,checks:[],errors:[]};report.push(result);
    try {
      const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',colorScheme:'light',acceptDownloads:true});
      const page=await context.newPage();
      page.on('pageerror',error=>result.errors.push(error.message));
      let submitted=[];
      let success=true;
      await page.route('**/api/contact',route=>{
        submitted.push(route.request().postDataJSON());
        return route.fulfill({status:success?202:503,contentType:'application/json',body:JSON.stringify(success?{received:true}:{error:'Test: email is not configured.'})});
      });
      async function scan(label){
        await page.evaluate(axe);
        const violations=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(item=>({id:item.id,targets:item.nodes.map(node=>node.target)})));
        assert.deepEqual(violations,[],name+' '+label);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' overflow');
      }
      await page.goto(base+'/blog/ai-workflow-playbook');
      let downloadEvent=page.waitForEvent('download');
      await page.getByRole('link',{name:'Download without follow-up'}).click();
      let download=await downloadEvent;
      assert.equal(download.suggestedFilename(),'aivico-ai-workflow-playbook.txt');
      assert.equal(submitted.length,0);
      await page.getByLabel('Work email',{exact:true}).fill('visitor@example.com');
      assert.equal(await page.locator('form').evaluate(form=>form.checkValidity()),false);
      await page.getByRole('checkbox').check();
      success=false;
      await page.getByRole('button',{name:'Get the playbook',exact:true}).click();
      await page.getByRole('alert').waitFor();
      assert.equal(await page.locator('form').count(),1);
      await scan('playbook error');
      success=true;downloadEvent=page.waitForEvent('download');
      await page.getByRole('button',{name:'Get the playbook',exact:true}).click();
      download=await downloadEvent;
      assert.equal(download.suggestedFilename(),'aivico-ai-workflow-playbook.txt');
      await page.getByRole('heading',{name:'Your playbook is ready.'}).waitFor();
      await scan('playbook success');
      result.checks.push('Direct download makes no request; consent required; SMTP failure is honest; successful follow-up triggers download');
      await page.goto(base+'/#planning-tools');
      assert.equal(await page.locator('.planning-follow-up').count(),0);
      await page.getByLabel('Hours per person, per week',{exact:true}).fill('5');
      await page.getByLabel('People doing the task',{exact:true}).fill('5');
      await page.getByLabel('Hourly cost (USD)',{exact:true}).fill('25');
      assert.equal(await page.locator('.planning-result output').innerText(),'$32,500');
      await page.locator('.planning-follow-up summary').click();
      await page.locator('.lead-capture input[type=email]').fill('visitor@example.com');
      await page.locator('.lead-capture input[type=checkbox]').check();
      await page.getByRole('button',{name:'Send my figures',exact:true}).click();
      await page.getByRole('heading',{name:'Your figures have been sent.'}).waitFor();
      assert.deepEqual(submitted.at(-1).figures,{hours:5,people:5,cost:25});
      await page.getByLabel('Hours per person, per week',{exact:true}).fill('6');
      assert.equal(await page.locator('.lead-capture input[type=checkbox]').isChecked(),false);
      await scan('calculator edited after submission');
      result.checks.push('Calculator result first, opted-in numeric submission, editing resets consent');
      await page.goto(base+'/case-studies');
      assert.equal(await page.locator('.project-card').count(),3);
      await page.getByLabel('Service',{exact:true}).selectOption('AI Agents');
      assert.equal(await page.locator('.project-card h3').innerText(),'AIVICO.AI');
      await page.getByLabel('Industry',{exact:true}).selectOption('Business services');
      assert.equal(await page.locator('.project-card').count(),0);
      await page.getByRole('button',{name:'Clear filters'}).click();
      assert.equal(await page.locator('.project-card').count(),3);
      await scan('project filtering');
      result.checks.push('Filter intersection, empty state, clearing and stable project illustrations');
      await page.goto(base+'/services');
      await page.locator('details').evaluateAll(items=>items.forEach(item=>item.open=true));
      assert.equal(await page.getByRole('heading',{name:'Where this helps',exact:true}).count(),10);
      assert.equal(await page.locator('.service-faq details').count(),20);
      await scan('all service details expanded');
      result.checks.push('All ten service outlines and all twenty FAQs');
      await page.goto(base+'/book');
      await page.locator('input[name=name]').fill('Test Visitor');
      await page.locator('input[name=email]').fill('visitor@example.com');
      await page.locator('input[name=website]').fill('https://example.com');
      await page.locator('textarea').fill('We need a school LMS for our courses.');
      await page.locator('button[type=submit]').click();
      await page.getByRole('link',{name:'A project to explore: Skill2Success'}).waitFor();
      result.checks.push('Relevant documented project on booking confirmation');
      for (const route of ['/company/careers', '/company/partners']) {
        await page.goto(base + route);
        await page.locator('input[name=name]').fill('Test Visitor');
        await page.locator('input[name=email]').fill('visitor@example.com');
        await page.locator('textarea').fill('This is a local test of the enquiry flow.');
        await page.getByRole('button', { name: 'Send enquiry', exact: true }).click();
        await page.getByRole('heading', { name: 'Your enquiry has been sent.' }).waitFor();
        assert.equal(submitted.at(-1).service, route.endsWith('careers') ? 'Careers enquiry' : 'Partner enquiry');
        await scan(route + ' success');
      }
      result.checks.push('Careers and partner forms accept optional profile/company URLs and retain enquiry topic');
      for(const theme of ['dark','light'])for(const route of ['/blog/ai-workflow-playbook','/solutions/lead-qualification','/solutions/invoice-processing','/how-we-work','/case-studies','/company/careers','/company/partners']){
        await page.setViewportSize({width:320,height:740});
        await page.goto(base+route);
        await page.evaluate(value=>{document.documentElement.dataset.theme=value;document.documentElement.style.fontSize='200%';},theme);
        await scan(route+' '+theme+' enlarged text');
      }
      result.checks.push('New content reflows at 320px with 200% text in both themes; WCAG 2.2 tagged axe checks');
      assert.deepEqual(result.errors,[]);
      console.log(name+': '+result.checks.length+' feature groups passed.');
      await context.close();
    } finally {await browser.close();}
  }
} catch(error){console.error(error);report.push({failure:error.stack});process.exitCode=1;}
finally{await fs.writeFile(output+'/features.json',JSON.stringify(report,null,2));}
