import { chromium, firefox, webkit } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base = process.argv[2] || 'http://127.0.0.1:4173';
const output = '.qa/readiness-pdf';
await fs.mkdir(output, { recursive: true });
const results = [];
for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await engine.launch(name === 'chromium' ? { channel: 'chrome' } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const requests = [], errors = [];
    page.on('request', request => requests.push(request.url()));
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://**/*', route => route.abort());
    await page.goto(base + '/ai-check');
    for (let index = 0; index < 10; index++) {
      await page.locator(`input[name="question-${index}"][value="3"]`).check();
      await page.getByRole('button', { name: index === 9 ? 'See my results' : 'Continue', exact: true }).click();
    }
    await page.getByRole('heading', { name: 'Explore a controlled pilot', exact: true }).waitFor();
    assert.ok(!requests.some(url => /readinessPdf-/.test(url)), 'PDF library must not load before download');
    const event = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download my report (PDF)', exact: true }).click();
    const download = await event;
    assert.equal(download.suggestedFilename(), 'aivico-ai-readiness-report.pdf');
    const filename = `${output}/${name}-download.pdf`;
    await download.saveAs(filename);
    const bytes = await fs.readFile(filename);
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
    const document = await PDFDocument.load(bytes);
    assert.equal(document.getPageCount(), 2);
    assert.equal(document.getTitle(), 'AIVICO Tech - AI readiness report');
    assert.ok(!requests.some(url => /\/api\//.test(url)), 'Downloading must not submit the answers');
    assert.deepEqual(errors, []);
    await page.getByRole('button', { name: 'Download my report (PDF)', exact: true }).waitFor();
    results.push({ engine: name, filename: download.suggestedFilename(), bytes: bytes.length, pages: document.getPageCount(), errors });
    console.log(name + ': quiz PDF download, deferred library and local-only generation passed');
  } finally { await browser.close(); }
}
await fs.writeFile(`${output}/browser-report.json`, JSON.stringify(results, null, 2));
