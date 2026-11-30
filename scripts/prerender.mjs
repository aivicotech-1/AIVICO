import { build } from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const output = path.resolve('dist');
const serverOutput = path.resolve('.qa/prerender');
await build({ build: { ssr: 'src/entry-server.tsx', outDir: serverOutput, emptyOutDir: true, copyPublicDir: false, manifest: false, rollupOptions: { output: { entryFileNames: 'entry-server.mjs' } } } });
const { render, pagePaths, pageKey } = await import(pathToFileURL(path.join(serverOutput, 'entry-server.mjs')).href);
const template = await fs.readFile(path.join(output, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) throw new Error('Pre-rendering needs a fresh Vite build. Run npm run build.');
const manifest = JSON.parse(await fs.readFile(path.join(output, '.vite/manifest.json'), 'utf8'));
const entries = { enquiry: "CompanyEnquiryPage", playbook: 'PlaybookPage', home: 'HomePage', booking: 'BookingPage', leadership: 'LeadershipPage', services: 'ServicesPage', readiness: 'ReadinessQuiz', blog: 'BlogPage', info: 'InfoPage' };
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const serialise = value => JSON.stringify(value).replace(/</g, '\\u003c');

function dependencies(key, seen = new Set()) {
  if (seen.has(key)) return seen;
  if (!manifest[key]) throw new Error('Missing build manifest entry: ' + key);
  seen.add(key);
  for (const dependency of manifest[key].imports || []) dependencies(dependency, seen);
  return seen;
}

const report = [];
for (const route of [...pagePaths, '/404']) {
  const { html, metadata } = await render(route);
  const entry = 'src/site/' + entries[pageKey(route)] + '.tsx';
  const keys = dependencies(entry);
  // Collect shared React-page styles as well, without eagerly downloading the
  // React runtime on the static homepage. Other routes hydrate as before.
  const styleKeys = new Set([...keys, ...dependencies('src/startReact.tsx')]);
  const css = [...new Set([...styleKeys].flatMap(key => manifest[key].css || []))];
  const preload = route === '/' ? [] : [...keys, ...dependencies('src/startReact.tsx')].map(key => manifest[key].file);
  let page = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(metadata.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, '$1' + escape(metadata.description))
    .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + escape(metadata.title))
    .replace(/(<meta property="og:description" content=")[^"]*/, '$1' + escape(metadata.description))
    .replace(/(<meta property="og:type" content=")[^"]*/, '$1' + (metadata.article ? 'article' : 'website'))
    .replace(/(<link rel="canonical" href=")[^"]*/, '$1' + metadata.canonical)
    .replace('<div id="root"></div>', `<div id="root" data-prerendered="true" data-route="${route}">${html}</div>`);
  // The homepage header always uses the dark-logo asset, in both themes.
  // Make that high-priority preload discoverable without waiting for the theme script.
  if (route === '/') page = page.replace(/(<link id="logo-preload-dark"[^>]*media=")not all/, '$1all');
  const hints = [
    ...css.filter(file => !page.includes('href="/' + file + '"')).map(file => `<link rel="stylesheet" crossorigin href="/${file}">`),
    ...preload.filter(file => !page.includes('href="/' + file + '"')).map(file => `<link rel="modulepreload" crossorigin href="/${file}">`),
    `<meta property="og:url" content="${metadata.canonical}">`,
    metadata.notFound ? '<meta name="robots" content="noindex">' : `<script id="page-schema" type="application/ld+json">${serialise(metadata.schema)}</script>`,
  ].join('\n');
  page = page.replace('</head>', hints + '\n</head>');
  // The homepage can paint using its exact built CSS in the first response.
  // Keep non-screen links for Vite's dependency loader and the shared CSS cache.
  // Do not apply a second copy on load: that re-registers the font faces and
  // causes another expensive layout pass despite identical CSS.
  if (route === '/') {
    // Text/fonts/logo have priority; the pre-rendered links work before hydration.
    page = page.replace(/<script\b[^>]*type="module"[^>]*>/g, tag => tag.replace(/>$/, ' fetchpriority="low">'))
      .replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g, tag => tag.replace(/>$/, ' fetchpriority="low">'));
    const links = [...page.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="(\/assets\/[^"?]+\.css)"[^>]*>/g)];
    for (const [tag, href] of links) {
      const stylesheet = await fs.readFile(path.join(output, href.slice(1)), 'utf8');
      page = page.replace(tag, `<style data-home-styles="${href}">${stylesheet.replace(/<\/style/gi, '<\\/style')}</style>${tag.replace(/>$/, ' media="print">')}`);
    }
  }
  const filename = path.join(output, route === '/' ? 'index.html' : route.slice(1) + '.html');
  await fs.mkdir(path.dirname(filename), { recursive: true });
  await fs.writeFile(filename, page);
  report.push({ route, file: path.relative(output, filename), title: metadata.title, css, preload });
}
await fs.writeFile(path.join('.qa', 'prerender-manifest.json'), JSON.stringify(report, null, 2));
console.log(`Pre-rendered ${pagePaths.length} pages and a noindex 404 page.`);
