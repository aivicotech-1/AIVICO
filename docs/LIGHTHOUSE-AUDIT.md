# Lighthouse performance audit — 28 November 2026

Lighthouse 13.6.0, installed headless Chrome, local Vite production preview. Mobile uses Lighthouse's default simulated network/CPU throttling; desktop uses its official desktop preset. Fresh browser profiles were used. The background video and animations were enabled, external requests were not blocked, and no audit-specific website behavior was introduced.

## Measured results

These are individual lab samples, not field Core Web Vitals or a promise of live-hosting scores.

| Page/profile | Before score | Final score | Before FCP | Final FCP | Before LCP | Final LCP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Homepage / mobile | 60 | 84 | 2.00 s | 1.53 s | 3.30 s | 2.85 s |
| Homepage / desktop | 93 | 93 | 0.80 s | 0.30 s | 1.21 s | 0.56 s |
| Services / mobile | 96 | 94 | 2.18 s | 0.91 s | 2.18 s | 0.91 s |
| Leadership / mobile | 74 | 93 | 1.81 s | 0.92 s | 8.88 s | 3.17 s |
| Blog / mobile | 97 | 100 | 2.03 s | 0.92 s | 2.03 s | 0.92 s |

Homepage mobile total blocking time fell from 1,990 ms to 423 ms; final mobile layout shift was zero. The services page painted substantially sooner, but its final measured blocking time rose from 44 ms to 294 ms, lowering that sample's score. An intermediate services run scored 99; the final result above is not replaced with the best sample. Homepage mobile follow-up samples scored 84–85. Scores and CPU work vary with the host and external media response.

## Changes

- Self-hosted the exact Inter WOFF2 previously fetched from Google Fonts, with its SIL Open Font License. This removes the blocking external stylesheet without changing the font. Bubbledot and its existing local Geist fallback remain intact.
- Batched scroll-reveal geometry reads before style writes, avoiding repeated synchronous layouts while retaining the same reveal transitions.
- Preloaded only the header logo selected by the current route/theme, with high fetch priority. Both original logo files remain unchanged.
- Added quality-95 WebP serving images, 480/800/full-width portrait choices and high priority for the first leadership portrait. Originals and previous lossless WebP archives remain available. Full-size portraits are approximately 146/162 KB; their original PNGs were approximately 1.20/1.47 MB.
- Changed footer artwork delivery to a hashed 409 KB WebP, requested only within 300px of the viewport. Dimensions, transparency, animation coordinates and layout are unchanged. Previously a 1.17 MB lossless image could be requested far below the viewport by native lazy loading.
- Added Vercel cache headers for fingerprinted assets and public fonts. These hosting headers require deployment; they are not included in the local-preview performance claim.

The serving images use high-quality lossy color compression, not the earlier pixel-identical lossless encoding. Every alpha value and output dimension is checked during generation. Portrait comparisons and actual browser screenshots were reviewed; no noticeable difference at the intended display sizes was found. Logos, text, layout, color scheme, video and animation design were retained.

## Remaining tradeoffs and checks

Follow-up: page pre-rendering, route code splitting and Chrome/Firefox/WebKit checks were completed on 29 November 2026. See `docs/DELIVERY-AUDIT.md` for the new measurements and their limits; the scores above remain the original audit baseline.

The unchanged 1080p, ten-second background video remains the homepage's largest transfer. Lighthouse still flags shared CSS/JavaScript unused on individual routes, some main-thread work, and further possible image savings. These reports do not mean every performance warning has been eliminated. More aggressive image/video quality reductions or changes to the visual experience were deliberately avoided.

Production build and all 15 tests passed. Targeted browser checks verified serving-image selection at mobile/desktop widths and 1×/2× density in both themes, unchanged portrait bounds, and a functioning footer animation. Local production checks cannot validate real hosting latency, field INP or deployed cache headers.

Chrome tracing hit a full system drive during final verification. Only temporary profiles created by these audits were removed; failed runs were rerun in fresh Chrome instances. Audit scripts now automatically clean up their own verified temporary profile paths. Completed reports and original assets were retained.

## Reports and repeat command

JSON and HTML reports are in `.qa/lighthouse/before/` and `.qa/lighthouse/final/`, with `summary.json` in each directory. `.qa/` is ignored by Git. Open the HTML reports in a browser, for example `.qa/lighthouse/final/home-mobile.html`.

With the production preview running:

```sh
npm run audit:lighthouse -- current http://127.0.0.1:4173
# Optional single case:
npm run audit:lighthouse -- current http://127.0.0.1:4173 home-mobile
```

Other cases: `home-desktop`, `services-mobile`, `leadership-mobile`, `blog-mobile`. Set `CHROME_PATH` if Chrome is installed outside the default paths. The tool is a development dependency and is not shipped to visitors.
