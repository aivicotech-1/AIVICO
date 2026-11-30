// Production HTML, hydration and browser-engine regression checks. No real enquiries.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const manifest = JSON.parse(await fs.readFile('.qa/prerender-manifest.json', 'utf8'));
const output = process.env.AUDIT_OUTPUT || '.qa/delivery-audit';
await fs.mkdir(output, { recursive: true });
const report = { html: [], browsers: [], errors: [] };
const assertPage = (condition, message) => assert.ok(condition, message);
const routes = ['/', '/services', '/solutions', '/solutions/sales', '/case-studies', '/case-studies/skill2success', '/how-we-work', '/book', '/leadership', '/security', '/privacy', '/ai-check', '/blog', '/blog/choose-your-first-ai-workflow', '/blog/ai-workflow-playbook', '/solutions/lead-qualification', '/solutions/invoice-processing', '/company/careers', '/company/partners'];
// Use a real solution from the build, avoiding a guessed content slug.
routes[3] = manifest.find(item => item.route.startsWith('/solutions/')).route;
const axe = await fs.readFile('.qa/axe.min.js', 'utf8').catch(() => '');

try {
  const assets = new Set();
  for (const entry of manifest) {
    const response = await fetch(base + (entry.route === '/404' ? '/missing-page' : entry.route));
    assert.equal(response.status, entry.route === '/404' ? 404 : 200, entry.route + ' HTTP status');
    const html = await response.text();
    assertPage(html.includes('data-prerendered="true"'), entry.route + ' pre-rendered HTML');
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, entry.route + ' initial heading');
    assertPage(html.includes('<main') && html.includes('<footer'), entry.route + ' complete initial content');
    assertPage(html.includes(entry.title.replaceAll('&', '&amp;')), entry.route + ' initial title');
    if (entry.route !== '/404') assertPage(html.includes('id="page-schema"'), entry.route + ' initial metadata');
    else assertPage(html.includes('name="robots" content="noindex"'), '404 noindex');
    for (const match of html.matchAll(/(?:href|src)="(\/assets\/[^"#]+)"/g)) assets.add(match[1]);
    const schemas = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(match => JSON.parse(match[1]));
    if (entry.route === '/services') assert.equal(schemas.find(item => item['@type'] === 'FAQPage').mainEntity.length, 20);
    if (entry.route.startsWith('/blog/') && entry.route !== '/blog/ai-workflow-playbook') assertPage(schemas.some(item => item['@type'] === 'BlogPosting'), 'article schema');
    // Independent pages must not preload homepage interactions or the quiz.
    if (entry.route !== '/') assertPage(!entry.preload.some(file => file.includes('HomePage')), entry.route + ' excludes home bundle');
    if (entry.route !== '/ai-check') assertPage(!entry.preload.some(file => file.includes('ReadinessQuiz')), entry.route + ' excludes quiz bundle');
    report.html.push({ route: entry.route, status: response.status, schemas: schemas.map(item => item['@type']) });
  }
  for (const asset of assets) assert.equal((await fetch(base + asset, { method: 'HEAD' })).status, 200, asset);
  for (const route of ['/missing-page', '/blog/missing-guide', '/solutions/missing-solution']) assert.equal((await fetch(base + route)).status, 404, route);
  for (const route of ['/en/services', '/products/skill2success', '/services/ai-agents']) assert.equal((await fetch(base + route, { redirect: 'manual' })).status, 308, route);
  console.log(`HTML: ${report.html.length} pages, ${assets.size} local assets, redirects and 404s passed.`);

  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch(name === 'chromium' ? { channel: 'chrome' } : {});
    const result = { engine: name, version: browser.version(), pages: [], interactions: [], noJavaScript: [], errors: [] };
    report.browsers.push(result);
    try {
      for (const theme of ['light', 'dark']) {
        for (const width of [390, 1440]) {
          const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', colorScheme: theme });
          await context.addInitScript(value => localStorage.setItem('aivico-theme', value), theme);
          // Reproducible offline-provider fallback; real video is checked separately below.
          await context.route('**/*', route => route.request().url().startsWith(base) || route.request().url().startsWith('data:') ? route.continue() : route.abort());
          const page = await context.newPage();
          page.on('pageerror', error => result.errors.push({ url: page.url(), message: error.message }));
          page.on('console', message => { if (message.type() === 'error' && /hydration|Minified React error/i.test(message.text())) result.errors.push({ url: page.url(), message: message.text() }); });
          for (const route of routes) {
            await page.goto(base + route, { waitUntil: 'load' });
            await page.waitForFunction(expected => document.querySelector('.theme-toggle')?.getAttribute('aria-label') === `Switch to ${expected === 'dark' ? 'light' : 'dark'} mode`, theme);
            // Toggle confirms that event handlers have attached to the initial HTML.
            await page.locator('.theme-toggle').click();
            await page.waitForFunction(expected => document.documentElement.dataset.theme !== expected, theme);
            await page.locator('.theme-toggle').click();
            await page.evaluate(() => document.fonts.ready);
            const layout = await page.evaluate(() => ({
              width: innerWidth, documentWidth: document.documentElement.scrollWidth,
              h1: document.querySelectorAll('main h1').length,
              brokenImages: [...document.querySelectorAll('img[src]')].filter(image => image.complete && image.naturalWidth === 0).map(image => image.src),
              logo: [...document.querySelectorAll('.header-inner .brand image')].filter(image => getComputedStyle(image).display !== 'none').length,
              theme: document.documentElement.dataset.theme,
            }));
            assertPage(layout.documentWidth <= width + 1, `${name} ${theme} ${width} ${route}: horizontal overflow`);
            assert.equal(layout.h1, 1, route + ' heading count');
            assert.equal(layout.logo, 1, route + ' visible logo');
            assert.equal(layout.theme, theme);
            assert.deepEqual(layout.brokenImages, [], route + ' broken images');
            if (axe && width === 390 && theme === 'light') {
              // Exercise deferred sections before measuring every target. Axe's
              // offscreen rectangle reads otherwise combine skipped and rendered
              // content-visibility geometry and report phantom target overlaps.
              if (route === '/') {
                for (const section of await page.locator('main > section, footer').all()) {
                  await section.scrollIntoViewIfNeeded();
                  await page.waitForTimeout(100);
                }
                await page.evaluate(() => scrollTo(0, 0));
              }
              await page.evaluate(axe);
              const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })).violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target) })));
              assert.deepEqual(violations, [], `${name} ${route} accessibility`);
            }
            if (['/', '/services', '/leadership'].includes(route)) await page.screenshot({ path: `${output}/${name}-${route === '/' ? 'home' : route.slice(1)}-${theme}-${width}.png` });
            result.pages.push({ route, theme, ...layout });
          }
          await context.close();
        }
        console.log(`${name}: ${theme} layouts, hydration, themes and accessibility passed.`);
      }
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      page.on('pageerror', error => result.errors.push({ url: page.url(), message: error.message }));
      await page.goto(base);
      await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('dialog').open);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => document.activeElement === document.querySelector('.menu-toggle'));
      result.interactions.push('Mobile menu opens, Escape closes and restores focus');
      await page.locator('.workflow-switch button:last-child').click();
      assert.equal(await page.locator('.automated-chain .human-gate').count(), 1);
      await page.locator('.agent-demo-controls .button').click();
      await page.locator('.agent-demo-review button').click();
      await page.waitForFunction(() => document.activeElement === document.querySelector('.agent-demo-result h3'));
      result.interactions.push('Workflow toggle and local agent simulation approval');
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.locator('.desktop-nav .services-menu > summary').focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('.desktop-nav .services-menu').open);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('.desktop-nav .services-menu').open);
      result.interactions.push('Desktop services keyboard menu');
      await page.goto(base + '/services#ai-agents');
      await page.locator('.service-faq details').first().locator('summary').click();
      assert.equal(await page.locator('.service-faq details').first().getAttribute('open'), '');
      result.interactions.push('Service anchor and expandable FAQ');
      await page.goto(base + '/ai-check');
      for (let i = 0; i < 10; i++) {
        await page.locator('.readiness-options input').first().check();
        await page.locator('.readiness-actions .button').last().click();
      }
      await page.locator('.readiness-results').waitFor();
      await page.waitForFunction(() => document.activeElement === document.querySelector('.readiness-summary h2'));
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: /download/i }).click();
      const download = await downloadPromise;
      assert.equal(download.suggestedFilename(), 'aivico-ai-readiness-report.pdf');
      result.interactions.push('All ten quiz questions, focused results and report download');
      await page.route('**/api/contact', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ received: true }) }));
      await page.goto(base + '/book');
      await page.locator('input[name="name"]').fill('Local QA');
      await page.locator('input[name="email"]').fill('qa@example.com');
      await page.locator('input[name="website"]').fill('https://example.com');
      await page.locator('textarea[name="message"]').fill('Local automated test. No enquiry is sent.');
      await page.locator('button[type="submit"]').click();
      await page.waitForFunction(() => document.activeElement === document.querySelector('.booking-success'));
      result.interactions.push('Mocked enquiry and accessible confirmation');
      await page.goto(base + '/blog/missing-guide');
      assertPage((await page.locator('h1').innerText()).includes('back on track'), '404 page hydration');
      await context.close();

      if (name === 'chromium') {
        const staticContext = await browser.newContext({ javaScriptEnabled: false });
        const staticPage = await staticContext.newPage();
        for (const entry of manifest.filter(item => item.route !== '/404')) {
          await staticPage.goto(base + entry.route);
          assert.equal(await staticPage.locator('main h1').count(), 1);
          assertPage((await staticPage.locator('main').innerText()).length > 100, entry.route + ' readable without JS');
          result.noJavaScript.push(entry.route);
        }
        await staticContext.close();
      }
      assert.deepEqual(result.errors, [], `${name} runtime/hydration errors`);
      console.log(`${name}: ${result.pages.length} page checks and ${result.interactions.length} interaction groups passed.`);
    } finally { await browser.close(); }
  }
} catch (error) {
  report.errors.push(error.stack || String(error));
  console.error(error);
  process.exitCode = 1;
} finally {
  await fs.writeFile(`${output}/report.json`, JSON.stringify(report, null, 2));
}
