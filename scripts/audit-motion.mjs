import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const results = [];
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit }).filter(([name]) => !process.env.AUDIT_ENGINES || process.env.AUDIT_ENGINES.split(',').includes(name))) {
    const browser = await engine.launch(name === 'chromium' ? { channel: 'chrome' } : {});
    const result = { engine: name, checks: [], errors: [] };
    results.push(result);
    try {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
      page.on('pageerror', error => result.errors.push(error.message));
      await page.goto(base, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.querySelector('video')?.currentTime > .1, { timeout: 30000 });
      await page.getByRole('button', { name: 'Pause background video', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('video').paused);
      assert.match(await page.locator('video').getAttribute('src'), /\/videos\/hero-1080\.(mp4|webm)$/);
      result.checks.push('Optimized desktop hero video plays and pauses');
      await page.locator('.studio-footer-scene').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('.studio-footer-scene img').naturalWidth === 1312);
      await page.getByRole('button', { name: 'Pause robot animation', exact: true }).click();
      await page.getByRole('button', { name: 'Play robot animation', exact: true }).click();
      await page.getByRole('button', { name: 'Pause robot animation', exact: true }).waitFor();
      result.checks.push('Footer artwork loads, WebGL animation initializes, pause/resume works');
      await page.goto(base + '/services');
      const motion = page.locator('.visual-services-hero .engineering-visual button, .services-hero .engineering-visual button, .engineering-visual button').first();
      await motion.waitFor();
      assert.equal(await motion.innerText(), 'Pause motion');
      await motion.click(); assert.equal(await motion.innerText(), 'Play motion');
      await motion.click(); assert.equal(await motion.innerText(), 'Pause motion');
      result.checks.push('Hairline illustration pause/resume');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(base);
      await page.waitForTimeout(500);
      assert.equal(await page.locator('video').getAttribute('src'), null);
      await page.locator('.studio-footer-scene').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('.studio-footer-scene img').naturalWidth === 1312);
      assert.equal(await page.locator('.studio-companion-toggle').count(), 0);
      result.checks.push('Reduced motion uses video poster and static footer artwork');
      assert.deepEqual(result.errors, [], name + ' runtime errors');
      console.log(name + ': ' + result.checks.join('; '));
    } finally { await browser.close(); }
  }
} catch (error) {
  console.error(error); results.push({ failure: error.stack || String(error) }); process.exitCode = 1;
} finally {
  await fs.mkdir('.qa/delivery-audit', { recursive: true });
  await fs.writeFile('.qa/delivery-audit/motion.json', JSON.stringify(results, null, 2));
}
