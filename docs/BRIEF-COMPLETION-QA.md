# Brief completion checks — 29 November 2026

Compared against the recovered Word extraction and saved sitemap/journey diagrams. The original Word file is unavailable; see `STRATEGY-BRIEF-RECOVERED.txt`. Scope and outstanding dependencies are recorded in `BRIEF-STATUS.md`.

## Verification

- Production build passed: 28 pre-rendered pages plus a noindex 404.
- All 19 unit/API tests passed, including consent, input validation, server-computed calculator figures, resource delivery errors and company enquiry topics.
- Production HTTP audit passed for all 29 documents, local assets, legacy redirects and real 404 responses.
- Chromium, Firefox and WebKit each passed 76 page/theme/viewport combinations: 228 total. Checked headings, overflow, images, theme/logo behavior, hydration and page errors. Automated axe scans included WCAG 2.2 AA tags at the audited mobile/light page states.
- All three engines passed six existing interaction groups: navigation, agent/workflow interactions, service anchors/FAQ, readiness report and mocked enquiries.
- All three engines passed seven new feature groups: playbook download/consent/error/success, calculator capture, filter intersections/empty/clear, ten service disclosures and twenty FAQs, relevant booking confirmation, both company enquiry forms, and 320px/200%-text reflow with automated accessibility checks in both themes.
- All 28 content pages remained readable without JavaScript in Chromium.
- Desktop playbook screenshots were inspected in both themes, plus mobile project filters. Existing colors, fonts, logo assets, video, artwork and layout conventions were retained.

The tests caught and corrected an ambiguous filter label and WebKit dark-theme clear-filter button contrast. Email success/error paths are mocked; no real emails were sent and SMTP delivery is not verified.

## Performance baseline — superseded by the homepage follow-up

The later homepage pass achieved mobile LCP of **0.776, 0.829 and 0.887 seconds** with the original design assets retained. See [HOMEPAGE-PERFORMANCE.md](HOMEPAGE-PERFORMANCE.md) for final results, remaining measurement limits and feature locations. The table below preserves the earlier baseline; it is not the current LCP result.

Local production preview, Lighthouse 13.6.0, mobile simulation. These are the actual current samples, not the best historical results:

| Page/run | Performance | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- |
| Home, first | 60 | 1.09 s | 3.24 s | 3,069 ms | 0.00013 |
| Home, repeat | 64 | 1.77 s | 2.97 s | 2,285 ms | 0 |
| Services | 86 | 0.93 s | 0.93 s | 560 ms | 0 |

The theme-selected logo preload now runs earlier in the document head, and the homepage's known logo is discoverable statically. Both original logo images remain unchanged. These changes did not establish the homepage's <2.5-second LCP target. Current blocking-time samples are also worse than the previous audit; do not present the older 81/99 scores as the current result or assume that local timing alone explains the difference.

The homepage transferred approximately 11–14 MB in these baseline runs, principally the existing background video. Main-thread work was a flagged issue. No video substitution, font substitution, reduction in artwork quality or visual redesign was made to obtain a higher score. The subsequent LCP fix and current limits are documented in the follow-up report above.

Real-user INP below 200ms is unverified. WebKit emulation is not a real iPhone/Mac Safari check. Automated accessibility passes and enlarged-text/keyboard tests are useful evidence, not a complete WCAG 2.2 conformance certification or assistive-technology audit.

## Repeat and reports

With `npm run preview -- --host 127.0.0.1 --port 4173` running:

```sh
npm test
npm run audit:delivery
node scripts/audit-brief-features.mjs
node scripts/lighthouse-audit.mjs current http://127.0.0.1:4173 home-mobile
```

Playwright engines and the axe script must be available as documented by the existing audit scripts. This Windows session used `PLAYWRIGHT_BROWSERS_PATH=E:\aivico-browser-tools` and TEMP/TMP on that drive because C: has little free space.

Ignored local reports: `.qa/brief-completion/delivery/report.json`, `.qa/brief-completion/features.json`, `.qa/brief-completion/*.png`, `.qa/lighthouse/brief-completion/` and `.qa/lighthouse/brief-completion-repeat/`. The permanent results are summarized here so they remain available independently of ignored files.
