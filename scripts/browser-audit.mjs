// Local Chromium smoke audit; no browser package or external service required.
// Run: node scripts/browser-audit.mjs http://localhost:5173
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { existsSync, openSync, closeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import { once } from 'node:events';
import { services, solutions, projects } from '../src/site/content.ts';
import { articleSummaries as articles } from '../src/site/articleSummaries.ts';

const base = process.argv[2] || 'http://localhost:5173';
const chrome = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync);
if (!chrome) throw new Error('Set CHROME_PATH to an installed Chromium executable.');
const profile = await mkdtemp(join(tmpdir(), 'aivico-browser-audit-'));
await mkdir('.qa', { recursive: true });
const log = openSync('.qa/chrome.log', 'w');
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', 'about:blank'], { windowsHide: true, stdio: ['ignore', log, log] });
closeSync(log);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let socket;
try {
  let port;
  for (let n = 0; n < 100 && !port; n++) {
    try { port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]; } catch { await delay(100); }
  }
  if (!port) throw new Error('Chromium did not start.');
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const tab = tabs.find(item => item.type === 'page');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let sequence = 0;
  const pending = new Map();
  socket.onclose = event => { for (const item of pending.values()) item.reject(new Error(`Browser connection closed: ${event.code} ${event.reason}`)); };
  const errors = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text + ': ' + (message.params.exceptionDetails.exception?.description || ''));
    if (message.id) {
      const item = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) item.reject(new Error(message.error.message)); else item.resolve(message.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++sequence;
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timed out: ${method}`)); }, 20000);
    pending.set(id, { resolve: value => { clearTimeout(timeout); resolve(value); }, reject: error => { clearTimeout(timeout); reject(error); } });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const navigate = async route => {
    await send('Page.navigate', { url: base + route });
    for (let i = 0; i < 100; i++) {
      await delay(100);
      if (await evaluate(`location.pathname === ${JSON.stringify(route.split('#')[0])} && !!document.querySelector('main h1')`)) break;
    }
    await evaluate('Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => true)');
  };
  const results = [];
  if (process.argv[3] === 'images') {
    const assets = [];
    for (const [width, scale] of [[390, 1], [390, 2], [1440, 1], [1440, 2]]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: scale, mobile: false });
      for (const theme of ['light', 'dark']) {
        await navigate('/leadership');
        await evaluate(`document.documentElement.dataset.theme = '${theme}'`);
        await evaluate("Promise.all([...document.querySelectorAll('.leader-portrait img')].map(async img => { img.loading = 'eager'; await img.decode(); }))");
        const portraits = await evaluate("[...document.querySelectorAll('.leader-portrait img')].map(img => ({src:img.currentSrc,complete:img.complete,width:img.getBoundingClientRect().width,height:img.getBoundingClientRect().height}))");
        if (portraits.length !== 2 || portraits.some(img => !img.complete || !img.src.includes('.webp'))) throw new Error('Portrait image failed to load');
        await evaluate("document.querySelector('.leader-card').scrollIntoView({block:'start'})");
        if (scale === 1) {
          const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
          await writeFile(`.qa/portraits-${width}-${theme}.png`, Buffer.from(shot.data, 'base64'));
        }
        assets.push({ width, scale, theme, portraits });
      }
    }
    await navigate('/book');
    await evaluate("Promise.all([...document.querySelectorAll('.booking-people img')].map(img => img.decode()))");
    const avatars = await evaluate("[...document.querySelectorAll('.booking-people img')].map(img => ({src:img.currentSrc,width:img.getBoundingClientRect().width,height:img.getBoundingClientRect().height}))");
    if (avatars.some(img => !img.src.includes('-132-') || img.width !== 44 || img.height !== 44)) throw new Error('Avatar source or layout changed: ' + JSON.stringify(avatars));
    await evaluate("document.querySelector('.studio-footer-scene').scrollIntoView({block:'center'})");
    await evaluate("new Promise((resolve,reject)=>{ const start=performance.now(); const check=()=>{ const img=document.querySelector('.studio-footer-scene img'); if(img.currentSrc) resolve(true); else if(performance.now()-start>5000) reject(new Error('Footer image did not load near viewport')); else requestAnimationFrame(check); };check(); })");
    await evaluate("document.querySelector('.studio-footer-scene img').decode()");
    const artwork = await evaluate("(() => { const img=document.querySelector('.studio-footer-scene img'); return {src:img.currentSrc,width:img.naturalWidth,height:img.naturalHeight}; })()");
    if (!artwork.src.endsWith('.webp') || artwork.width !== 1312 || artwork.height !== 1199) throw new Error('Footer texture dimensions changed');
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await delay(600);
    const motion = await evaluate("({ available:!!document.querySelector('.studio-companion-toggle'), visible: getComputedStyle(document.querySelector('.studio-companion-motion')).opacity === '1' })");
    if (!motion.available || !motion.visible) throw new Error('Footer animation did not initialize');
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile('.qa/optimized-footer.png', Buffer.from(shot.data, 'base64'));
    const report = { assets, avatars, artwork, motion, errors };
    await writeFile('.qa/image-audit.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    if (errors.length) process.exitCode = 1;
  } else {
  const accessibility = [];
  const zoom = [];
  const axeSource = existsSync('.qa/axe.min.js') ? await readFile('.qa/axe.min.js', 'utf8') : null;
  if (!axeSource) console.warn('axe-core unavailable: WCAG scans skipped; see docs/WEBSITE-QA.md for setup.');
  const routes = ['/', '/services', '/solutions', ...solutions.map(s => '/solutions/' + s.slug), '/case-studies', ...projects.map(p => '/case-studies/' + p.slug), '/how-we-work', '/blog', ...articles.map(a => '/blog/' + a.slug), '/leadership', '/book', '/ai-check', '/privacy', '/security', '/missing-page'];
  for (const route of process.argv[3] === 'interactions' ? [] : routes) {
    await navigate(route);
    if (axeSource) await evaluate(axeSource + '; true');
    for (const width of [320, 390, 768, 1024, 1440]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      for (const theme of ['light', 'dark']) {
        await evaluate(`document.documentElement.dataset.theme = '${theme}'`);
        await delay(40);
        const result = await evaluate(`(() => {
          const visible = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
          const label = e => e.getAttribute('aria-label') || e.innerText?.trim() || e.getAttribute('title');
          const overflowing = [...document.querySelectorAll('main *,header.site-header *,footer *')].filter(e => {
            if (!visible(e) || e.closest('.honey,svg,canvas')) return false;
            const r = e.getBoundingClientRect();
            return r.right > innerWidth + 1 || r.left < -1;
          }).map(e => e.tagName.toLowerCase() + '.' + e.className).slice(0, 12);
          return { width: innerWidth, documentWidth: document.documentElement.scrollWidth, overflowing,
            h1: document.querySelectorAll('main h1').length,
            unnamedButtons: [...document.querySelectorAll('button')].filter(e => visible(e) && !label(e)).length,
            missingAlt: [...document.images].filter(e => !e.hasAttribute('alt')).length,
            unlabelledInputs: [...document.querySelectorAll('input,textarea,select')].filter(e => visible(e) && !e.closest('[aria-hidden=true]') && !e.labels?.length && !e.getAttribute('aria-label')).length,
            heroVideoPaused: document.querySelector('video')?.paused,
          };
        })()`);
        results.push({ route, theme, ...result });
        if (axeSource && width === 390) {
          const violations = await evaluate("axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } }).then(r => r.violations.map(v => ({id:v.id, impact:v.impact, nodes:v.nodes.map(n=>({target:n.target, summary:n.failureSummary}))})))");
          if (violations.length) accessibility.push({ route, theme, violations });
        }
      }
    }
    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 900, deviceScaleFactor: 1, mobile: false });
    await evaluate("document.documentElement.style.fontSize = '200%'");
    await delay(50);
    zoom.push({ route, ...await evaluate('({width: innerWidth, documentWidth: document.documentElement.scrollWidth})') });
    await evaluate("document.documentElement.style.fontSize = ''");
    console.log('Checked', route);
  }
  await navigate('/');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  const interactions = {};
  const press = async (key, code, windowsVirtualKeyCode, modifiers = 0) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode, modifiers, ...(key === 'Enter' ? { text: '\r', unmodifiedText: '\r' } : {}) });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode, modifiers });
    await delay(80);
  };
  const scanState = async state => {
    if (!axeSource) return;
    await evaluate(axeSource + '; true');
    const violations = await evaluate("axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } }).then(r => r.violations.map(v => ({id:v.id, nodes:v.nodes.map(n=>({target:n.target, summary:n.failureSummary}))})))");
    if (violations.length) accessibility.push({ state, violations });
  };
  interactions.reducedMotionAvoidsVideoDownload = await evaluate("!document.querySelector('video').getAttribute('src') && document.querySelector('video').paused");
  interactions.illustrationsDeferred = await evaluate("!performance.getEntriesByType('resource').some(e => e.name.includes('HairlineFigure'))");
  await press('Tab', 'Tab', 9);
  interactions.skipLink = await evaluate("document.activeElement.classList.contains('skip-link')");
  await press('Enter', 'Enter', 13);
  interactions.skipTargetsMain = await evaluate("document.activeElement.id === 'main'");
  await evaluate("document.querySelector('.theme-toggle').click()");
  await delay(100);
  interactions.themeToggle = await evaluate("document.querySelector('.theme-toggle').getAttribute('aria-label').includes(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')");
  await evaluate("document.querySelector('.menu-toggle').click()");
  await delay(100);
  await scanState('mobile navigation open');
  const menu = await evaluate(`({ open: document.querySelector('dialog').open, name: document.querySelector('dialog').getAttribute('aria-label'), width: document.querySelector('dialog').getBoundingClientRect().width, viewport: innerWidth })`);
  await evaluate("document.querySelector('.mobile-sheet > .button').focus()");
  await press('Tab', 'Tab', 9);
  menu.trapsFocus = await evaluate("!!document.activeElement.closest('dialog')");
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await delay(100);
  menu.restoresFocus = await evaluate("document.activeElement === document.querySelector('.menu-toggle') && !document.querySelector('dialog').open");
  const capture = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile('.qa/home-mobile.png', Buffer.from(capture.data, 'base64'));
  await evaluate("document.querySelector('.workflow-switch button:last-child').click(); document.querySelector('.agent-demo-controls .button').click()");
  await delay(150);
  interactions.workflowToggle = await evaluate("!!document.querySelector('.automated-chain .human-gate')");
  interactions.agentResult = await evaluate("!!document.querySelector('.agent-demo-result')");
  await evaluate("document.querySelector('.agent-demo-review button').click()");
  await delay(100);
  interactions.agentApprovalFocus = await evaluate("document.activeElement === document.querySelector('.agent-demo-result h3')");
  await scanState('agent result and automated workflow');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await delay(250);
  await evaluate("document.querySelector('.services-menu > summary').focus()");
  await press('Enter', 'Enter', 13);
  interactions.desktopMenu = await evaluate("document.querySelector('.services-menu').open");
  await scanState('desktop services navigation');
  await press('Escape', 'Escape', 27);
  interactions.desktopEscape = await evaluate("!document.querySelector('.services-menu').open && document.activeElement === document.querySelector('.services-menu > summary')");
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await navigate('/services');
  await evaluate("document.querySelectorAll('details').forEach(e => e.open = true)");
  const faq = await evaluate(`({ visible: document.querySelectorAll('.service-faq details').length, schema: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent)).find(s => s['@type'] === 'FAQPage').mainEntity.length, overflow: document.documentElement.scrollWidth > innerWidth })`);
  await scanState('all service FAQs expanded');
  await navigate('/ai-check');
  for (let i = 0; i < 10; i++) {
    await evaluate("document.querySelector('.readiness-options input').click()");
    await delay(40);
    await evaluate("document.querySelector('.readiness-actions .button:last-child').click()");
    await delay(40);
  }
  interactions.quizResults = await evaluate("!!document.querySelector('.readiness-results') && document.activeElement === document.querySelector('.readiness-summary h2')");
  await scanState('quiz results and share form');
  await evaluate("document.documentElement.style.fontSize = '200%'");
  interactions.quizReflow = await evaluate("document.documentElement.scrollWidth <= innerWidth + 1");
  await evaluate("document.documentElement.style.fontSize = ''; document.querySelector('.readiness-actions .text-link').click()");
  await delay(100);
  interactions.quizReview = await evaluate("!!document.querySelector('.readiness-options input:checked') && document.activeElement.id === 'readiness-question'");
  await navigate('/book');
  interactions.requiredFields = await evaluate("!document.querySelector('.booking-card form').checkValidity()");
  // Mock only this tab's contact endpoint: never send test enquiries or real email.
  await evaluate(`(() => {
    const originalFetch = window.fetch;
    window.fetch = (url, options) => url === '/api/contact' ? Promise.resolve(new Response(JSON.stringify({ received: true }), {status:200, headers:{'Content-Type':'application/json'}})) : originalFetch(url, options);
    const form = document.querySelector('.booking-card form');
    form.elements.name.value = 'Local QA'; form.elements.email.value = 'qa@example.com';
    form.elements.website.value = 'https://example.com'; form.elements.message.value = 'Local browser test; no email is sent.';
    form.requestSubmit();
  })()`);
  await delay(150);
  interactions.confirmationFocus = await evaluate("document.activeElement === document.querySelector('.booking-success')");
  await scanState('mocked enquiry confirmation');
  const report = { axeAvailable: !!axeSource, results, accessibility, zoom, menu, faq, interactions, errors: [...new Set(errors)] };
  await writeFile(process.argv[3] === 'interactions' ? '.qa/interaction-audit.json' : '.qa/browser-audit.json', JSON.stringify(report, null, 2));
  const issues = results.filter(r => r.documentWidth > r.width + 1 || r.h1 !== 1 || r.unnamedButtons || r.missingAlt || r.unlabelledInputs || r.heroVideoPaused === false);
  console.log(JSON.stringify({ checks: results.length, issues, accessibility, zoomIssues: zoom.filter(r => r.documentWidth > r.width + 1), menu, faq, interactions, errors: report.errors }, null, 2));
  if (issues.length || accessibility.length || zoom.some(r => r.documentWidth > r.width + 1) || report.errors.length || !menu.trapsFocus || !menu.restoresFocus || Object.values(interactions).some(value => !value)) process.exitCode = 1;
  }
} finally {
  if (socket?.readyState === 1) socket.close();
  const exited = browser.exitCode === null ? once(browser, 'exit') : Promise.resolve();
  browser.kill();
  await Promise.race([exited, new Promise(resolve => setTimeout(resolve, 2000))]);
  const target = resolve(profile);
  if (dirname(target) !== resolve(tmpdir()) || !/^aivico-browser-audit-[a-z0-9]{6}$/i.test(basename(target))) throw new Error('Unexpected temporary profile path.');
  await rm(target, { recursive: true, force: true, maxRetries: 3, retryDelay: 300 }).catch(error => console.warn('Could not remove audit profile:', error.code));
}
