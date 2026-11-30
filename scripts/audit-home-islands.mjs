import { chromium, firefox, webkit } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base = process.argv[2] || 'http://127.0.0.1:4173';
const results = [];
for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await engine.launch(name === 'chromium' ? { channel: 'chrome' } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', colorScheme: 'light' });
    const errors = [], requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error' && /Hydrat|Minified React|Uncaught/i.test(message.text())) errors.push(message.text()); });
    page.on('request', request => requests.push(request.url()));
    await page.route('https://**/*', route => route.abort());
    await page.goto(base);
    await page.waitForTimeout(600);
    assert.ok(!requests.some(url => url.endsWith('.js') && /Brand-|react-|HomePage-|homeIslandClient/.test(url)), 'No initial React or homepage hydration download');
    await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
    assert.ok(await page.locator('#mobile-navigation').evaluate(element => element.open));
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Switch to dark mode', exact: true }).click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.getByRole('button', { name: 'Run example', exact: true }).click();
    await page.getByRole('button', { name: 'Approve example', exact: true }).click();
    await page.getByRole('button', { name: 'After', exact: true }).click();
    await page.locator('.automated-chain').waitFor();
    await page.locator('.journey-selector button').first().click();
    await page.waitForFunction(() => document.querySelector('.journey-plan > .eyebrow').textContent === 'Discover');
    await page.locator('#planning-0').fill('4');
    await page.locator('#planning-1').fill('2');
    await page.locator('#planning-2').fill('10');
    await page.waitForFunction(() => document.querySelector('.planning-result output').textContent === '$4,160');
    await page.locator('#footer').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.studio-footer-scene img').naturalWidth > 0);
    assert.deepEqual(errors, []);
    await page.close();
    // Exercise first clicks and keystrokes while the section code is in flight.
    const cold = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await cold.route('https://**/*', route => route.abort());
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    await cold.route('**/homeIslandClient-*.js', async route => { await gate; await route.continue(); });
    await cold.goto(base);
    await cold.waitForTimeout(300);
    await cold.evaluate(() => {
      document.querySelector('.journey-selector button').click();
      for (const [index, value] of ['4', '2', '10'].entries()) {
        const input = document.getElementById('planning-' + index);
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    release();
    await cold.waitForFunction(() => document.querySelector('.journey-plan > .eyebrow').textContent === 'Discover');
    await cold.waitForFunction(() => document.querySelector('.planning-result output').textContent === '$4,160');
    await cold.close();
    results.push({ engine: name, passed: ['no initial React', 'immediate menu/theme', 'demo approval', 'workflow and plan controls', 'calculator', 'footer', 'early click/input replay'] });
    console.log(name + ': 7 island groups passed');
  } finally { await browser.close(); }
}
await fs.mkdir('.qa/home-islands', { recursive: true });
await fs.writeFile('.qa/home-islands/report.json', JSON.stringify(results, null, 2));
