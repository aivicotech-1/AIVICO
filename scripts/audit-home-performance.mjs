import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium,firefox,webkit} from 'playwright';
const base=process.argv[2]||'http://127.0.0.1:4173';
const output='.qa/home-performance';
await fs.mkdir(output,{recursive:true});
const results=[];
try {
  for(const [name,engine] of Object.entries({chromium,firefox,webkit})) {
    const browser=await engine.launch(name==='chromium'?{channel:'chrome'}:{});
    const result={engine:name,checks:[],errors:[]};results.push(result);
    try {
      for(const width of [320,390,1440]) for(const theme of ['light','dark']) {
        const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
        await page.route('**/*',route=>route.request().url().startsWith(base)||route.request().url().startsWith('data:')?route.continue():route.abort());
        page.on('pageerror',error=>result.errors.push(error.message));
        await page.addInitScript(value=>localStorage.setItem('aivico-theme',value),theme);
        await page.goto(base,{waitUntil:'domcontentloaded'});
        await page.evaluate(()=>document.fonts.ready);
        const sections=page.locator('main > section');
        for(let i=0;i<await sections.count();i++) {
          await sections.nth(i).scrollIntoViewIfNeeded();
          await page.waitForTimeout(100);
          assert.ok(await sections.nth(i).isVisible());
        }
        await page.evaluate(()=>scrollTo(0,0));
        const geometry=await page.evaluate(()=>Array.from(document.querySelectorAll('main > section')).map(element=>{const rect=element.getBoundingClientRect();return {id:element.id||element.className,x:rect.x,width:rect.width,height:rect.height,rendering:getComputedStyle(element).contentVisibility};}));
        for(const section of geometry) {
          assert.ok(section.height>0 && section.x>=-1 && section.width<=width+1,`${name} ${width} ${theme}: ${section.id} layout`);
          assert.equal(section.rendering,'visible',section.id+' remains in normal document layout');
        }
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        result.checks.push(`${width}px ${theme}: all sections visible, normal document layout, no horizontal overflow`);
        if(name==='chromium') await page.screenshot({path:`${output}/hero-${width}-${theme}.png`});
        await page.close();
      }
      const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
      await page.route('**/*',route=>route.request().url().startsWith(base)||route.request().url().startsWith('data:')?route.continue():route.abort());
      page.on('pageerror',error=>result.errors.push(error.message));
      for(const id of ['agent-demo','services','projects','planning-tools']) {
        console.log(name+': checking #'+id);
        // Force a fresh document: consecutive page.goto(hash) calls can overlap
        // the browser's native same-document smooth-scroll restoration.
        await page.goto(base+'/?anchor-check='+id+'#'+id,{waitUntil:'domcontentloaded'});
        try { await page.waitForFunction(target=>{const element=document.getElementById(target);const rect=element?.getBoundingClientRect();return rect && rect.top>=0 && rect.top<250;},id,{timeout:10000}); }
        catch(error) { console.log(await page.evaluate(target=>({id:target,scrollY,rect:document.getElementById(target)?.getBoundingClientRect().toJSON(),hash:location.hash}),id));throw error; }
        await page.locator('#'+id+' h2').first().waitFor({state:'visible'});
        if(await page.locator('#'+id+' .motion-item').count()) await page.waitForFunction(target=>!document.querySelector('#'+target+' .motion-item')?.classList.contains('motion-pending'),id);
      }
      result.checks.push('Fresh fragment navigation reveals all four target sections and scroll motion');
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.goto(base+'/#planning-tools');
      await page.locator('.planning-inputs input').first().focus();
      assert.ok(await page.locator('.planning-inputs input').first().evaluate(el=>el===document.activeElement));
      assert.equal(await page.locator('.motion-pending').count(),0);
      result.checks.push('Offscreen form focus and reduced-motion content remain accessible');
      await page.close();
      assert.deepEqual(result.errors,[]);
      console.log(name+': '+result.checks.length+' groups passed');
    } finally {await browser.close();}
  }
} catch(error) {results.push({failure:error.stack});console.error(error);process.exitCode=1;}
finally {await fs.writeFile(output+'/report.json',JSON.stringify(results,null,2));}
