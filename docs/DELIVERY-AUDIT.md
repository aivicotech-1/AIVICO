# Page delivery and browser checks — 29 November 2026

## Implemented

- The production build generates **23 complete HTML pages**, plus a `noindex` 404 page. Headings, body copy, canonical links, social metadata, organisation/service/article data and the relevant FAQ schemas are present before JavaScript runs.
- React hydrates the existing HTML. Home, Services, Booking, Leadership, Blog, readiness and informational pages load through separate entry points. The quiz is not downloaded by other pages; homepage simulation and workflow code are not downloaded by interior pages. Hairline figures still load near the viewport.
- Homepage, blog and quiz styles load only on the pages that use them. Shared design, text, fonts, images, video and animation behavior are retained. CSS selects the correct original logo and theme icon before hydration.
- Vercel uses clean static URLs rather than an SPA catch-all. Unknown routes use the custom 404 document with a 404 status; existing service/product redirects remain. English `/en` aliases redirect to their canonical paths. Production preview mirrors these behaviors.
- Metadata comes from `src/site/metadata.ts`. Page loading is defined in `src/site/routes.ts`. `scripts/prerender.mjs` renders the same components used by the browser and includes each page's stylesheet and module hints. Rebuild after content edits. The existing canonical hostname is unchanged.

## Verification

- Production build and all **15 existing tests passed**.
- Initial HTTP responses checked for all 23 pages and the 404 document; verified headings, body/footer, metadata, article/FAQ schemas, local assets, legacy redirects and missing routes.
- All **23 pages readable with JavaScript disabled** in Chrome. Interactive forms, menus and tools still require JavaScript.
- **168 browser page checks:** 14 representative routes × 390/1440px widths × both themes × three engines. No horizontal overflow, missing headings, broken loaded images, duplicated visible logos, runtime errors or hydration errors were found.
- Automated WCAG A/AA checks on each representative route at the mobile light setting passed in each engine. This is automated coverage, not a complete accessibility certification.
- Six interaction groups passed in every engine: mobile menu/Escape/focus, desktop keyboard menu, workflow and agent approval, service FAQ/anchor, all ten quiz questions and report download, and mocked enquiry confirmation. No real enquiries or emails were sent.
- Normal-motion checks passed in every engine: the original external video plays/pauses, footer WebGL animation loads and pauses/resumes, and Hairline motion controls work. Reduced motion keeps the video source unset and uses static footer artwork.

Engines: installed Chrome **158.0.8127.37**, Playwright Firefox **159.0**, WebKit **27.2**, on Windows. WebKit is Safari's engine; this does **not** verify Apple Safari on physical macOS/iOS devices.

## Measured delivery changes

Compared with the previous saved production Lighthouse reports:

| Measure | Previous | Current |
| --- | ---: | ---: |
| Services application JS, excluding deferred Hairline, uncompressed | 335,584 bytes | 270,944 bytes (19% less) |
| Services CSS, uncompressed | 91,789 bytes | 67,920 bytes (26% less) |
| Home unused-JS estimate | 44,989 bytes | 34,470 bytes |
| Services mobile Lighthouse performance | 94 | 99 |
| Home mobile Lighthouse performance | 84 | 81 |

The homepage score did not improve in this run. Its unchanged external video transferred more data during the audit; main-thread work and shared code remain opportunities. Home FCP was 0.92s, LCP 3.07s, TBT 514ms, CLS 0. Services FCP/LCP were 0.77s, TBT 94ms, CLS 0.00014. These are local lab measurements, not deployed-user results. Reports are in `.qa/lighthouse/prerender/`; earlier results remain in `.qa/lighthouse/final/`.

## Repeat

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
# Separate terminal; Chrome must be installed:
npx playwright install firefox webkit
npm run audit:delivery
node scripts/audit-motion.mjs
```

This workstation's test engines are installed in `E:\aivico-browser-tools` because C: has little free space. Set `$env:PLAYWRIGHT_BROWSERS_PATH='E:\aivico-browser-tools'` in PowerShell when using those engines. For large browser traces, this run also used an existing task-specific temporary directory at `E:\aivico-browser-tools\temp` via `TEMP`/`TMP`.

Browser reports and screenshots: `.qa/delivery-audit/report.json`, `motion.json` and the neighboring PNG files. Layout checks block external providers to exercise local fallbacks consistently; the separate motion checks use the real video. Axe checks use the locally cached `.qa/axe.min.js` when present. Test tooling and reports are not shipped to visitors.
