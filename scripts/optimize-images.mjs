// Encode existing artwork; never regenerate or edit the logo/design.
// Originals remain unchanged. Run with `npm run images:optimize`.
import sharp from 'sharp';
import assert from 'node:assert/strict';
import { mkdir, stat } from 'node:fs/promises';

await mkdir('src/images/optimized', { recursive: true });
const sources = [
  { input: 'src/images/nouman.png', output: 'src/images/optimized/nouman', sizes: [480, 132] },
  { input: 'src/images/Zarmina.png', output: 'src/images/optimized/zarmina', sizes: [480, 132] },
  { input: 'public/images/aivico-studio-companion.png', output: 'public/images/aivico-studio-companion', sizes: [] },
];
let before = 0; let after = 0;
for (const { input, output, sizes } of sources) {
  const originalBytes = (await stat(input)).size;
  const { width, height } = await sharp(input).metadata();
  for (const size of [null, ...sizes]) {
    const file = `${output}${size ? `-${size}` : ''}.webp`;
    const pipeline = () => size ? sharp(input).resize({ width: size, withoutEnlargement: true }) : sharp(input);
    const { data: expected, info } = await pipeline().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    await pipeline().webp({ lossless: true, effort: 6 }).toFile(file);
    const decoded = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(decoded.info.width, info.width);
    assert.equal(decoded.info.height, info.height);
    assert.equal(decoded.data.length, expected.length);
    // Invisible RGB may be discarded by WebP. Every visible pixel and alpha value must match.
    for (let offset = 0; offset < expected.length; offset += 4) {
      assert.equal(decoded.data[offset + 3], expected[offset + 3], `${file}: alpha changed`);
      if (expected[offset + 3]) for (let channel = 0; channel < 3; channel++) {
        assert.equal(decoded.data[offset + channel], expected[offset + channel], `${file}: visible colour changed`);
      }
    }
    const bytes = (await stat(file)).size;
    if (!size) { assert.equal(info.width, width); assert.equal(info.height, height); before += originalBytes; after += bytes; }
    console.log(`${file}: ${Math.round(bytes / 1024)} KiB; ${info.width}×${info.height}; lossless pixels verified`);
  }
}
console.log(`Full-resolution total: ${before} → ${after} bytes (${((1 - after / before) * 100).toFixed(1)}% smaller).`);

// High-quality serving copies reduce transfer time on mobile connections.
// Keep the original and lossless archival copies above for future editing.
for (const [input, name, sizes] of [
  ['src/images/nouman.png', 'nouman', [null, 480, 800]],
  ['src/images/Zarmina.png', 'zarmina', [null, 480, 800]],
  ['public/images/aivico-studio-companion.png', 'studio-companion', [null]],
]) {
  for (const size of sizes) {
    const pipeline = () => size ? sharp(input).resize({ width: size, withoutEnlargement: true }) : sharp(input);
    const file = `src/images/optimized/${name}-display${size ? `-${size}` : ''}.webp`;
    await pipeline().webp({ quality: 95, alphaQuality: 100, effort: 6, smartSubsample: true }).toFile(file);
    const expected = await pipeline().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const decoded = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(decoded.info.width, expected.info.width);
    assert.equal(decoded.info.height, expected.info.height);
    for (let i = 3; i < expected.data.length; i += 4) assert.equal(decoded.data[i], expected.data[i], `${file}: alpha changed`);
    console.log(`${file}: ${Math.round((await stat(file)).size / 1024)} KiB; dimensions and transparency verified`);
  }
}
