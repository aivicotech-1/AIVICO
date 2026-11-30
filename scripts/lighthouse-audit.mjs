import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { existsSync, openSync, closeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import { once } from 'node:events';

const phase = process.argv[2] || 'current';
if (!/^[a-z0-9-]+$/i.test(phase)) throw new Error('Use a simple report label.');
const base = process.argv[3] || 'http://127.0.0.1:4173';
const chrome = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync);
if (!chrome) throw new Error('Set CHROME_PATH to an installed Chrome executable.');
const folder = join(process.env.LIGHTHOUSE_OUTPUT || '.qa/lighthouse', phase);
await mkdir(folder, { recursive: true });
const cases = [
  ['home-mobile', '/', null], ['home-desktop', '/', desktopConfig],
  ['services-mobile', '/services', null], ['leadership-mobile', '/leadership', null],
  ['blog-mobile', '/blog', null],
].filter(([name]) => !process.argv[4] || name === process.argv[4]);
const summary = existsSync(`${folder}/summary.json`) ? JSON.parse(await readFile(`${folder}/summary.json`, 'utf8')) : [];
for (const [name, route, config] of cases) {
  const profile = await mkdtemp(join(tmpdir(), 'aivico-lighthouse-'));
  const log = openSync(`${folder}/${name}-chrome.log`, 'w');
  const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', 'about:blank'], { windowsHide: true, stdio: ['ignore', log, log] });
  closeSync(log);
  try {
    let port;
    for (let i = 0; i < 300 && !port; i++) {
      try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); }
      catch { await new Promise(resolve => setTimeout(resolve, 100)); }
    }
    if (!port) throw new Error('Chrome did not start.');
    console.log(`Auditing ${name} (${phase})…`);
    const result = await lighthouse(base + route, { port, output: ['json', 'html'], onlyCategories: ['performance'], logLevel: 'error' }, config);
    if (!result || result.lhr.runtimeError) throw new Error(JSON.stringify(result?.lhr.runtimeError || 'No Lighthouse result'));
    if (process.env.PROFILE_HOME) {
      const trace = result.artifacts.Trace;
      const events = trace?.traceEvents || [];
      const main = events.find(event => event.name === 'thread_name' && event.args?.name === 'CrRendererMain');
      const durations = events.filter(event => event.pid === main?.pid && event.tid === main?.tid && event.dur > 1000);
      const totals = {};
      for (const event of durations) totals[event.name] = (totals[event.name] || 0) + event.dur / 1000;
      await writeFile(`${folder}/${name}-profile.json`, JSON.stringify({keys:Object.keys(result.artifacts),main,totals:Object.entries(totals).sort((a,b)=>b[1]-a[1]),longest:durations.sort((a,b)=>b.dur-a.dur).slice(0,60)},null,2));
    }
    await writeFile(`${folder}/${name}.json`, result.report[0]);
    await writeFile(`${folder}/${name}.html`, result.report[1]);
    const { lhr } = result;
    const metrics = Object.fromEntries(['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index'].map(key => [key, lhr.audits[key]?.numericValue]));
    const issues = Object.values(lhr.audits).filter(audit => audit.score !== null && audit.score < 1 && audit.details && !['metrics', 'screenshot-thumbnails', 'final-screenshot'].includes(audit.id)).map(audit => ({ id: audit.id, title: audit.title, value: audit.displayValue, savings: audit.metricSavings }));
    const item = { name, url: lhr.finalDisplayedUrl, version: lhr.lighthouseVersion, benchmarkIndex: lhr.environment.benchmarkIndex, score: Math.round(lhr.categories.performance.score * 100), metrics, warnings: lhr.runWarnings, issues };
    const previous = summary.findIndex(entry => entry.name === name);
    if (previous === -1) summary.push(item); else summary[previous] = item;
    await writeFile(`${folder}/summary.json`, JSON.stringify(summary, null, 2));
    console.log(JSON.stringify(item));
  } finally {
    const exited = browser.exitCode === null ? once(browser, 'exit') : Promise.resolve();
    // Ask only this temporary browser to close cleanly before falling back to
    // process termination; Windows otherwise sometimes leaves its profile busy.
    if (browser.exitCode === null && typeof WebSocket === 'function') {
      try {
        const [port, endpoint] = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).trim().split(/\r?\n/);
        await new Promise(resolve => {
          const socket = new WebSocket(`ws://127.0.0.1:${port}${endpoint}`);
          const timeout = setTimeout(() => { socket.close(); resolve(); }, 2000);
          const done = () => { clearTimeout(timeout); resolve(); };
          socket.addEventListener('open', () => socket.send(JSON.stringify({ id: 1, method: 'Browser.close' })));
          socket.addEventListener('close', done); socket.addEventListener('error', done);
        });
      } catch { /* The audit browser may already have exited. */ }
    }
    await Promise.race([exited, new Promise(resolve => setTimeout(resolve, 2000))]);
    if (browser.exitCode === null) browser.kill();
    const target = resolve(profile);
    if (dirname(target) !== resolve(tmpdir()) || !/^aivico-lighthouse-[a-z0-9]{6}$/i.test(basename(target))) throw new Error('Unexpected temporary profile path.');
    await rm(target, { recursive: true, force: true, maxRetries: 3, retryDelay: 300 }).catch(error => console.warn('Could not remove audit profile:', error.code));
  }
}
