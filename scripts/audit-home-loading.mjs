import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const results = [];
try {
  const engines = { chromium, firefox, webkit };
  for (const [name, engine] of Object.entries(engines).filter(([name]) => !process.env.AUDIT_ENGINES || process.env.AUDIT_ENGINES.split(',').includes(name))) {
    const browser = await engine.launch(name === 'chromium' ? { channel: 'chrome' } : {});
    const result = { engine: name, checks: [], errors: [] }; results.push(result);
    try {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      const requests = [];
      page.on('request', request => requests.push(request.url()));
      page.on('pageerror', error => result.errors.push(error.message));
      // Font-provider availability is unrelated to local media/module loading.
      await page.route('https://**/*', route => route.abort());
      await page.goto(base, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.querySelector('video').currentTime > .1);
      const video = page.locator('video');
      assert.match(await video.getAttribute('src'), /\/videos\/hero-720\.(mp4|webm)$/);
      assert.ok(!requests.some(url => /StudioCompanionScene|HairlineFigure|BlogPage-/.test(url)), 'Offscreen/article modules must not load at startup');
      assert.ok(!requests.some(url => /cloudfront.*mp4/.test(url)), 'Original large video must not download');
      result.checks.push('Mobile video plays; offscreen animation and full articles excluded from initial requests');
      await page.setViewportSize({ width: 1440, height: 900 });
      assert.match(await video.getAttribute('src'), /hero-720\./, 'Resize must not download/restart another video');
      await page.getByRole('button', { name: 'Pause background video', exact: true }).click();
      await page.locator('#agent-demo').scrollIntoViewIfNeeded();
      await page.locator('.hero').scrollIntoViewIfNeeded();
      assert.equal(await video.evaluate(element => element.paused), true, 'Manual pause survives scrolling');
      await page.getByRole('button', { name: 'Play background video', exact: true }).click();
      await page.waitForFunction(() => !document.querySelector('video').paused);
      await page.locator('#projects').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('video').paused);
      await page.locator('.hero').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => !document.querySelector('video').paused);
      result.checks.push('Resize keeps one source; manual and offscreen playback states preserved');
      await page.locator('#footer').scrollIntoViewIfNeeded();
      await page.getByRole('button', { name: 'Pause robot animation', exact: true }).waitFor();
      assert.ok(requests.some(url => /StudioCompanionScene/.test(url)), 'Robot renderer loads near footer');
      result.checks.push('Deferred footer renderer loads and animates when needed');
      await page.goto(base + '/blog/choose-your-first-ai-workflow');
      await page.locator('.article-body').waitFor();
      assert.equal(await page.locator('.article-body section').count(), 4);
      assert.ok(requests.some(url => /BlogPage-/.test(url)));
      result.checks.push('Article route loads complete original guide');
      await page.route('**/*.webm', route => route.abort());
      await page.goto(base);
      await page.waitForFunction(() => document.querySelector('video').currentTime > .1);
      assert.match(await video.getAttribute('src'), /hero-1080\.mp4$/);
      await page.unroute('**/*.webm');
      result.checks.push('Unavailable WebM falls back to the optimized MP4');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      requests.length = 0;
      await page.goto(base); await page.waitForTimeout(500);
      assert.equal(await video.getAttribute('src'), null);
      assert.ok(!requests.some(url => /\/videos\//.test(url)));
      await page.getByRole('button', { name: 'Play background video', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('video').currentTime > .1);
      result.checks.push('Reduced motion avoids video transfer; explicit Play works');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } }));
      requests.length = 0;
      await page.goto(base); await page.waitForTimeout(500);
      assert.equal(await video.getAttribute('src'), null);
      assert.ok(!requests.some(url => /\/videos\//.test(url)));
      await page.getByRole('button', { name: 'Play background video', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('video').currentTime > .1);
      result.checks.push('Data-saving preference avoids automatic transfer; explicit Play works');
      assert.deepEqual(result.errors, []);
      console.log(name + ': ' + result.checks.length + ' loading groups passed');
    } finally { await browser.close(); }
  }
} catch (error) { results.push({ failure: error.stack }); console.error(error); process.exitCode = 1; }
finally {
  await fs.mkdir('.qa/home-loading', { recursive: true });
  await fs.writeFile('.qa/home-loading/report.json', JSON.stringify(results, null, 2));
}
