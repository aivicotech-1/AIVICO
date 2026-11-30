// Development utility only. FFmpeg is not a website/runtime dependency.
// Usage: FFMPEG_PATH=/path/to/ffmpeg node scripts/optimize-hero-video.mjs /path/to/original.mp4
import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const input = process.argv[2];
if (!input) throw new Error('Pass the existing original hero MP4 as the first argument.');
const encoder = process.env.FFMPEG_PATH || 'ffmpeg';
mkdirSync('public/videos', { recursive: true });
for (const [name, filters, preset] of [
  ['hero-1080.mp4', [], 'slow'],
  ['hero-720.mp4', ['-vf', 'scale=-2:720'], 'medium'],
]) {
  const output = resolve('public/videos', name);
  if (resolve(input) === output) throw new Error('Input must be the original source, not an output file.');
  const result = spawnSync(encoder, ['-hide_banner', '-y', '-i', resolve(input), '-map', '0:v:0', '-an', ...filters, '-c:v', 'libx264', '-preset', preset, '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-threads', '2', output], { stdio: 'inherit', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Video encoding failed: ' + name);
  console.log(`${name}: ${statSync(output).size} bytes`);
}
for (const height of [1080, 720]) {
  const output = resolve('public/videos', `hero-${height}.webm`);
  const result = spawnSync(encoder, ['-hide_banner', '-y', '-i', resolve(input), '-map', '0:v:0', '-an', ...(height === 720 ? ['-vf', 'scale=-2:720'] : []), '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '32', '-row-mt', '1', '-cpu-used', '4', '-pix_fmt', 'yuv420p', '-threads', '2', output], { stdio: 'inherit', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('WebM encoding failed');
  console.log(`${output}: ${statSync(output).size} bytes`);
}
