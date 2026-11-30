# Website QA — 28 November 2026

Checked the local production build with installed headless Chrome. Business content and third-party account configuration were outside this change.

Follow-up on 29 November: production pre-rendering and hydration passed Chrome, Firefox and WebKit checks in both themes, including normal/reduced motion. See `docs/DELIVERY-AUDIT.md` for scope, evidence and the remaining real-device Safari limitation.

## Fixes

- Named the mobile navigation dialog and kept Tab/Shift+Tab cycling inside it. Escape closes it and returns focus to the menu button.
- Moved focus to the enquiry confirmation after successful submission.
- Increased phone form text to 16px, enlarged small controls, improved focus indicators and allowed headings, cards and captions to reflow.
- Removed the hero's fixed height ceiling so enlarged content can grow. Delivery stages use two columns on small screens.
- Deferred the illustration library until a figure approaches the viewport. Initial JavaScript changed from approximately 455 KB / 153 KB gzip to 334 KB / 104 KB gzip. The separate illustration chunk is approximately 122 KB / 50 KB gzip.
- Avoided assigning the background video's source when reduced motion or data saving is enabled, unless the visitor chooses Play. Offscreen/background video stays paused and an explicit pause is preserved.
- Honoured reduced motion in illustration controls and added explicit size/lazy decoding hints to booking portraits.

## Verification

- 23 routes, including every solution, project and article, plus the not-found page.
- Widths: 320, 390, 768, 1024 and 1440 CSS pixels, in both themes: 230 layout checks with no page-level horizontal overflow, missing image alt attributes, unnamed visible buttons or unlabelled visible inputs.
- 200% root text size at 320px on every route: no page-level horizontal overflow. Quiz results checked separately.
- axe-core 4.10.3 with WCAG 2 A/AA, 2.1 AA and 2.2 AA tags: no violations in the mobile scans in either theme, or the expanded/interactive states tested. Desktop services navigation was scanned while open.
- Keyboard checks: skip link, mobile focus loop and restoration, desktop services disclosure and Escape, quiz result/review focus, and enquiry confirmation focus.
- Other interactions: theme switching, before/after workflow, agent simulation and approval, all 20 expanded FAQs, quiz completion and required enquiry fields.
- The contact response was mocked inside the audit browser; no test enquiry or email was sent.
- No browser JavaScript exceptions. Production build and all 15 existing automated tests passed.

These are automated Chromium checks and a representative mobile screenshot review, not a formal WCAG certification, physical-device Safari/Firefox test, screen-reader user study or Lighthouse/Core Web Vitals score. External video/font latency and real email delivery remain environment-dependent.

## Image optimization follow-up

This section records the initial lossless optimization. The later Lighthouse pass added quality-95 serving images while retaining these originals/archives; see `docs/LIGHTHOUSE-AUDIT.md` for the current transfer sizes and performance results.

The three active full-resolution PNGs now have lossless WebP copies: 4,564,471 → 2,694,484 bytes combined (41% smaller). Originals and both logo files remain unchanged. The 480px portrait variants total 373,006 bytes; browsers choose them on smaller standard-density screens and retain full-resolution versions for denser displays. The two 132px booking avatars total 37,742 bytes, replacing approximately 2.67 MB of downloads for their existing 44px display boxes. No CSS, cropping rules, content or layout was changed.

`npm run images:optimize` verifies full-size dimensions, every visible RGB value and all alpha values against the originals. Resized copies are checked against the same resize before compression. Visual comparison of the smaller portraits found no noticeable quality loss at their display size.

Production build passed. Targeted Chrome checks covered mobile/desktop at 1× and 2× density in both themes, confirmed WebP selection and unchanged 44px avatar bounds, and verified the 1312 × 1199 footer texture still initializes the existing WebGL animation. No browser exceptions were reported. Repeat with `node scripts/browser-audit.mjs http://127.0.0.1:4173 images`; screenshots/report are saved in `.qa/`.

## Repeat locally

Run the production preview (`npm run build`, then `npm run preview -- --host 127.0.0.1 --port 4173`). In another terminal:

```sh
node scripts/browser-audit.mjs http://127.0.0.1:4173
```

Use `CHROME_PATH` if Chrome/Chromium is not at one of the default paths. For axe scans, place the trusted axe-core browser bundle at `.qa/axe.min.js` first; this audit used `https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.3/axe.min.js`. Without it the script explicitly reports skipped WCAG scans. No runtime dependency is added to the website.

Reports and screenshots go to the ignored `.qa/` directory. Append `interactions` to run only the interaction checks. The audit launches its own isolated browser profile and closes its browser when finished.
