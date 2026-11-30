# Homepage loading optimization — 29 November 2026

This follow-up reduces the actual video transfer and startup JavaScript without replacing the design, content, fonts, logo or footage.

## Video

| File | Bytes | Reduction from original |
| --- | ---: | ---: |
| Original 1080p MP4 | 13,856,777 | — |
| Mobile WebM | 734,652 | 94.7% |
| Desktop WebM | 2,445,203 | 82.4% |
| Mobile MP4 fallback | 1,161,078 | 91.6% |
| Desktop MP4 fallback | 3,943,412 | 71.5% |

The same complete 24fps clip is retained, with the existing crop, overlay, poster and controls. Small viewports select 720p; larger viewports select 1080p. WebM-capable browsers use VP9, with H.264 fallback. Source selection happens once: resizing does not download another rendition or restart playback. Both formats support byte-range delivery. MP4 metadata is at the beginning for progressive playback, and Vercel has a media cache rule.

The desktop encodes scored SSIM 0.971 (WebM) and 0.984 (MP4) against the original; matching frames were visually reviewed. Compression is lossy, not pixel-identical video. Colors, composition, duration and animation remain the same.

Reduced-motion and data-saving preferences avoid automatic video downloads. Explicit Play still works; manual pause survives scrolling and automatic playback pauses when offscreen or hidden.

To regenerate, set `FFMPEG_PATH` to a local FFmpeg executable and run `node scripts/optimize-hero-video.mjs /path/to/original.mp4`. The original source URL remains recorded in `src/site/content.ts`. FFmpeg is a development tool, not a runtime dependency.

## JavaScript and rendering

- Blog cards import their metadata only; full article text and article rendering load on the article route. Metadata remains a shared source, with the same copy and reading-time labels.
- The footer robot renderer and shaders load near the footer. Its reserved footprint, artwork and motion controls are preserved.
- Initial JavaScript falls from 308,722 to approximately 294,500 uncompressed bytes. No framework replacement or artificial audit delay was introduced.
- The unnecessary global `text-rendering: optimizeLegibility` hint is removed. Before/after full-page screenshots had zero differing pixels at 390px and 1440px in Chromium, Firefox and WebKit, with the same fonts and static motion state.
- The server-only pre-render build no longer copies public media into its temporary output.

## Verification before the CPU follow-up

Final Lighthouse 13.6.0 production-preview runs used the existing default settings (mobile simulated network and 4× CPU throttling). No encoding or browser regression jobs ran concurrently:

| Run | Score | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: |
| Mobile 1 | 67 | 2.186 s | 1,820 ms | 0.000134 |
| Mobile 2 | 75 | 1.591 s | 998 ms | 0.000134 |
| Desktop | 89 | 0.847 s | 235 ms | 0.005002 |

LCP and CLS meet their targets. The mobile large-payload warning is gone. Desktop transfers about 2,696 KiB and still receives the payload diagnostic, despite the large reduction; full-resolution moving grain remains in the design. Lighthouse also retains unused-framework/CSS and CPU-work diagnostics. This is not a clean 100-score audit, nor a claim that all blocking time is eliminated. Host benchmark indices varied from 497.5 to 939.5 between the mobile runs, so timing changes are not attributed entirely to code. The measurable byte reductions and request-level lazy-loading checks are independent of that variation. Reports: `.qa/lighthouse/optimized-loading-1/` and `optimized-loading-2/`.

- Production build: 28 pages plus 404; 19 unit/API tests pass.
- Homepage layout: eight groups per engine in Chromium, Firefox and WebKit, covering both themes at 320/390/1440px, fresh section links, reduced motion and keyboard focus.
- Loading/playback: seven groups each pass in Chrome and Firefox, including mobile playback, request-based code-splitting checks, resize, manual/offscreen pause, lazy footer initialization, complete article loading, failed-WebM fallback, reduced motion and data saving.
- The installed Windows WebKit runtime rejects both the original MP4 and optimized video with `MEDIA_ERR_SRC_NOT_SUPPORTED`. Its layout checks pass, but this is not a video playback pass or a substitute for a real Safari device check. The failure report is preserved.

Re-run with production preview:

```text
node scripts/audit-home-performance.mjs
node scripts/audit-home-loading.mjs
node scripts/audit-motion.mjs
npm run audit:lighthouse -- current http://127.0.0.1:4173
```

`AUDIT_ENGINES=chromium,firefox` selects the locally supported media engines; omitting it tests all three and exposes unsupported media environments. Reports are under `.qa/home-performance/`, `.qa/home-loading/` and `.qa/lighthouse/`. Some older, generated audit trials were archived to `E:/aivico-browser-tools/audit-archive/` because the system drive was almost full; no source files were removed.

## Homepage CPU follow-up (2026-11-29)

The production homepage now keeps the complete pre-rendered HTML and starts a small native controller for navigation, theme, video and reveal observers. React hydrates only the interactive sections that approach the viewport or receive input. Early clicks and calculator keystrokes are replayed after hydration, so slow downloads do not lose an action. Other routes and development keep their React entry path.

- Initial JavaScript is **11,879 bytes**, down from approximately 294,500 (about **96% less**, before compression). React, the full homepage component tree, illustration code and robot renderer are absent from the first-screen requests.
- Distant sections use browser-native `content-visibility: auto`. Their normal layout and overflow are permanently restored when visited. Fragment targets, keyboard focus and print explicitly bypass containment. Initial fragment alignment waits for fonts and the target's hydration and cancels if the visitor interacts.
- The existing footer artwork is included in the lazy image fallback; it no longer depends on animation code arriving before it can appear.
- The video controller is shared by both entry paths. The original design, fonts, logo crop, copy, effects and media renditions are retained. No new dependency or artificial Lighthouse delay was added.
- A font-embedding experiment was rejected because its isolated layout gain did not carry through to Lighthouse. Production retains cacheable font files.

Verification after these changes:

- Production build: 28 pages plus the 404; all 19 unit/API tests pass.
- Full delivery suite: 228 page/theme/viewport checks, six interaction groups per engine, HTML/assets/redirects/404, automated accessibility scans and no-JavaScript content checks pass in Chromium, Firefox and WebKit. Accessibility target measurements visit deferred sections first; skipped offscreen geometry otherwise produces phantom overlaps.
- Focused layout checks: eight groups per engine at 320/390/1440px, both themes, direct fragments and reduced-motion keyboard focus.
- Deferred-interaction checks: seven groups per engine, including an intentionally held section download, early clicks and calculator input, demo approval, workflow/plan selection and footer initialization.
- Chrome and Firefox: seven media/loading groups each pass. The previously recorded Windows WebKit media limitation still applies; its layout and interaction passes do not claim Safari playback verification.
- Whole-page before/after screenshots have **zero differing pixels** at 390px and 1440px in both themes, with reduced motion and the same external-font fallback. Both versions are allowed to finish loading their artwork before comparison.

Re-run deferred interaction checks with `node scripts/audit-home-islands.mjs`. Detailed delivery results are in `.qa/cpu-delivery-report.json`; deferred-interaction results are in `.qa/home-islands/report.json`; pixel results are in `.qa/cpu-design-comparison.json`. Large screenshots are archived under `E:/aivico-browser-tools/cpu-trial-archive/`. `LIGHTHOUSE_OUTPUT` optionally changes the Lighthouse report root; audit settings remain unchanged.

### Final CPU measurements

Lighthouse 13.6.0, production preview, original mobile/desktop presets. Browser regression jobs were finished before measurement. Reports are under `E:/aivico-browser-tools/lighthouse/cpu-final-1/` and `cpu-final-2/`; the system drive ran out of space during an earlier report write, so that incomplete run is not used.

| Run | Score | LCP | TBT | CLS | Main-thread warning |
| --- | ---: | ---: | ---: | ---: | --- |
| Mobile 1 | 73 | 0.826 s | 1,654 ms | 0.000134 | Still present: 4.3 s |
| Mobile 2 | 78 | 1.155 s | 987 ms | 0.000134 | Still present: 3.1 s |
| Desktop | 99 | 0.259 s | 92 ms | 0.005013 | Cleared |

The unused-JavaScript and oversized-payload diagnostics are absent in these runs. Desktop has no CPU diagnostic; its only reported opportunity is unused CSS (about 14 KiB compressed). Mobile still flags main-thread work dominated by browser layout, and TBT remains above target. This is **not** a claim that every CPU warning is fixed or that the mobile work now requires owner details. Benchmark indices varied (722, 857.5 and 965.5), so timing improvements cannot be attributed entirely to code. The 96% startup JavaScript reduction and identical rendered design are independently verified.

Additional temporary font subsets and hero containment were profiled but not shipped: they did not show a sufficient repeatable CPU benefit. Original font files remain in production.
