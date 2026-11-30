# Homepage follow-up — 29 November 2026

The subsequent [video and JavaScript loading pass](HOMEPAGE-LOADING.md) supersedes this report's original-video payload and bundle-size limitations. The figures below record the earlier LCP-specific pass.

The homepage's delayed largest-contentful paint is resolved in local production-build measurements. The earlier completion audit's 2.97–3.24-second mobile LCP is superseded by the measurements below.

## Final measurements

Three consecutive Lighthouse 13.6.0 mobile runs against `npm run preview`, using the unchanged default simulated mobile network and 4× CPU throttling. No browser test ran concurrently with these measurements.

| Run | Performance score | FCP / LCP | Total blocking time | CLS |
| --- | --- | --- | --- | --- |
| 1 | 74 | 0.776 s | 1,377 ms | 0.000134 |
| 2 | 76 | 0.829 s | 1,163 ms | 0.000134 |
| 3 | 74 | 0.887 s | 1,329 ms | 0.000134 |

All three LCP results meet the brief's <2.5-second target; all CLS results meet <0.1. Median LCP is 0.829 seconds. Local reports are `.qa/lighthouse/home-final-1/`, `home-final-2/` and `home-final-3/`.

This is an LCP fix, not a claim of a perfect Lighthouse score or verified field INP. Lighthouse still flags startup main-thread work, some unused JavaScript and the original high-quality background video's large transfer. Host CPU benchmarks varied substantially across the investigation; the original settings were retained and the three final results are reported together rather than selecting the fastest score. Real-user INP and production-host measurements remain deployment checks.

## Final changes

- Hero explanatory copy is readable from its first paint. It retains a short vertical entrance, without delaying readability behind an opacity/blur animation. Other hero entrance effects retain their original timing.
- The production homepage receives its exact built CSS inline. Shared CSS links remain cacheable and non-blocking, without applying a duplicate screen stylesheet. Fonts and logo receive priority ahead of hydration scripts.
- Scroll-reveal preparation uses asynchronous visibility observers and prepares homepage sections near the viewport, instead of reading every card's bounds and changing all their classes during startup.
- Background video startup is scheduled after an initial frame and idle opportunity, with a bounded fallback. Manual playback, reduced motion, data saving and offscreen pausing remain supported.
- Mobile service illustrations reserve their existing 5:4 proportions and 230px height cap before the lazy illustration module loads, preventing collapsed empty cards.
- Pending initial anchor scrolling checks that the requested hash is still current. Service anchor callbacks have the same guard.
- Vite scans only the actual app entry point for dependencies and ignores generated `.qa` reports and documentation in its watcher.

The original logo files and SVG crop, colors, fonts, text, layout, artwork and video source are retained. The subsequent CPU pass uses `content-visibility: auto` for distant homepage sections, restoring ordinary layout when visited; fragment links, focus and print bypass this optimization. See [the loading report](HOMEPAGE-LOADING.md) for current implementation and measurements. No new production dependency, AI integration or business claim was introduced.

## Verification

- Production build: 28 pages plus 404; 19 unit/API tests passed.
- Full shared-change regression audit: 228 page/theme/viewport checks across Chromium, Firefox and WebKit, plus HTML/assets/redirects/404, keyboard interactions, automated accessibility scans and all 28 content pages without JavaScript.
- Following the final anchor/reserved-space refinements, focused checks passed eight groups per engine: 320/390/1440px in both themes, fresh fragment links and visible scroll reveals, and offscreen form focus with reduced motion.
- The original external video plays and pauses, the footer robot initializes and pauses/resumes, and illustration controls work in all three engines. Reduced motion uses the poster and static footer artwork.
- Mobile screenshots were visually reviewed; original logo rendering was retained to avoid resampling differences.

Reports: `.qa/home-performance/delivery/report.json`, `.qa/home-performance/report.json`, `.qa/delivery-audit/motion.json`. Repeat the focused checks with `node scripts/audit-home-performance.mjs` and `node scripts/audit-motion.mjs` against the production preview. `.qa` is ignored by Git; this summary preserves the final evidence.

## Where to find the completed brief features

Local development is at `http://localhost:5174/` (port 5173 is a different project).

| Feature | Location |
| --- | --- |
| Service problems, process and matching plans | `/services`: open **Delivery details & technical approach** under each core service; supporting expertise is inside its expandable row. |
| Technology section | `/how-we-work#technology`: **Models & integration tools**, after the engagement models. |
| Project filters | `/case-studies`: **Service**, **Industry** and **Delivered work**, above the project cards. |
| Lead-qualification workflow | `/solutions/lead-qualification`, linked from the Sales solution. |
| Invoice-processing workflow | `/solutions/invoice-processing`, linked from the Finance solution. |
| Careers and partner enquiries | `/company/careers` and `/company/partners`, linked under **Explore** in the footer. |
| Related project after an enquiry | `/book`: appears after the API confirms successful delivery. Supported request keywords select a relevant documented project; unmatched requests link to the project index. This requires configured email delivery and is not a booked-calendar confirmation. |
