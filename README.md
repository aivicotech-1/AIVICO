# AIVICO Tech

Applied-AI company website built with **React, TypeScript and Vite**, plus an **Express/Nodemailer** enquiry API.

## Run locally

Requires Node.js 22.18+.

```sh
npm ci
npm run dev      # Use Vite's printed localhost URL
npm run server   # Run separately: enquiry API on port 3001
```

Copy `.env.example` to `.env` and configure SMTP to receive enquiries. Without SMTP, the form shows an honest delivery error. Optional `VITE_BOOKING_URL` enables a Calendly/Cal.com calendar after the enquiry is delivered; otherwise the team arranges a time by email.

```sh
npm run build   # TypeScript, page bundles and pre-rendered HTML in dist/
npm test        # Quiz, FAQ markup and email tests; no real emails sent
npm run preview
```

## Website and editing

The homepage uses the supplied video reference: floating navigation, white dot-matrix type and a full-viewport opening. A clearly labelled, browser-only agent simulation sits below the hero, with three fixed examples, animated steps and a local approval interaction. It has no AI provider, API key or AI usage charges. The rest of the site has light/dark themes, a conceptual before/after workflow, interactive engagement stages, a calculator with visitor-entered values and a ten-question AI readiness assessment and three practical blog guides.

| File | What to edit |
| --- | --- |
| `src/site/Website.tsx`, `src/site/Footer.tsx`, `src/site/PageParts.tsx` | Shared navigation, footer, theme and page components |
| `src/site/homeRuntime.ts`, `homeIslandClient.tsx` | Lightweight production-home navigation/video and on-demand section hydration |
| `src/site/*Page.tsx`, `src/site/routes.ts` | Page content and page-specific code loading; booking form in `BookingPage.tsx` |
| `src/site/serviceDetails.ts`, `useCases.ts`, `Technology.tsx` | Brief-based service outlines, specific workflows and named tools |
| `src/site/ProjectIndex.tsx` | Project filters using documented service, industry and delivered work |
| `src/site/LeadCapture.tsx`, `server/resource-leads.js` | Consented calculator/playbook follow-up, with server-validated calculator figures |
| `public/downloads/ai-workflow-playbook.txt` | Downloadable planning worksheet based on the brief |
| `src/site/HomeSections.tsx`, `src/site/home-sections.css` | Homepage workflow, delivery stages and planning tool |
| `src/site/ReadinessQuiz.tsx`, `src/site/readiness.ts`, `src/site/readinessPdf.ts` | Quiz UI, scoring and PDF report; PDF code loads only on download |
| `src/site/Blog.tsx`, `src/site/articles.ts` | Blog pages, article illustrations and original editorial copy |
| `src/site/resources.css`, `blog.css`, `readiness.css` | Shared resource, blog and quiz styling; loaded only where used |
| `src/site/AgentDemo.tsx`, `src/site/agent-demo.css` | Predefined agent examples and their presentation; no network calls |
| `src/site/ServicesPage.tsx` | All service details and expandable delivery information |
| `src/site/serviceFaqs.ts`, `src/site/FaqSchema.tsx` | Service FAQs, brief source notes and matching JSON-LD |
| `src/site/Visual.tsx`, `src/site/visuals.css` | Hairline illustrations and visual layouts |
| `src/site/content.ts` | Brief-sourced services, projects, plans and company details |
| `src/site/Leadership.tsx` | Leadership-page profiles from the brief |
| `src/site/useScrollMotion.ts`, `src/site/refinements.css` | Scroll reveals, hover transitions, responsive logo and leadership layout |
| `src/site/site.css` | Design system, responsive layouts and motion |
| `src/site/accessibility.css` | Reflow, readable controls, focus and mobile adjustments |
| `src/images/` | Brand and leadership photos; legacy project images are unused |
| `scripts/optimize-images.mjs` | Regenerate lossless archives, quality-95 serving images and responsive portraits with `npm run images:optimize` |
| `public/fonts/` | Local Geist Pixel fallback and its licence |
| `server/contact.js` | Shared enquiry validation and email handler |
| `server/index.js` | Local Express API |
| `api/contact.js` | Vercel serverless API |
| `index.html`, `public/` | Initial metadata, font loading, sitemap and robots |
| `src/site/metadata.ts`, `src/entry-server.tsx`, `scripts/prerender.mjs` | Per-page HTML, metadata and build-time rendering |

Routes: `/`, `/services` (all services with anchors), `/solutions/:slug`, `/case-studies/:slug`, `/how-we-work`, `/book`, `/leadership`, `/security`, `/privacy`, `/ai-check`, `/blog`, `/blog/:slug`, `/company/careers`, `/company/partners`. Solutions include lead-qualification and invoice-processing workflows; the Blog includes `/blog/ai-workflow-playbook`. Production builds pre-render 28 pages, then React hydrates their interactions. Hosting must resolve clean URLs to matching `.html` files and serve `404.html` with status 404 for unknown paths. Vercel and `npm run preview` are configured for this; do not add an SPA catch-all. Legacy URLs and `/en` redirect to the current English routes.

`src/main.tsx` loads only the new `src/site/` implementation. The production homepage keeps its pre-rendered HTML and hydrates interactive sections as needed; development and other routes use `src/startReact.tsx`. Test production loading with `npm run build` and `npm run preview`. The previous `App.tsx`, stylesheets and components are retained but inactive. `Aivico-Design-Preview.html` is the separate, older shareable design comparison, not the current website.

## Deployment and remaining inputs

Vercel: build `npm run build`, output `dist`; `api/contact.js` handles enquiries. Set server-side SMTP variables and optionally `VITE_BOOKING_URL` in hosting settings. For other hosts, deploy Express and route `/api/contact` to it. The Vite proxy works only during development. Never put secrets in `VITE_` variables.

- English copy follows the supplied strategy brief. Arabic/Urdu routes, translations and hreflang entries await native-reviewed copy; they are not presented as finished translations.
- Prices, verified project metrics and testimonials were not supplied. Plans show pricing on request; no invented results or testimonials are published.
- Calendar scheduling and reminder emails require a real Calendly/Cal.com event and provider configuration. SMTP acceptance confirms an enquiry was sent, not that a meeting is booked.
- Content, page metadata, article and FAQ structured data are included in production HTML. Rebuild after changing content. Review security and privacy notices before publishing.
- The exact video and primary Bubbledot font use external providers. The local poster and Geist Pixel font cover loading failures. Reduced motion pauses the video; visitors can pause it manually.

Before launch: test real email delivery, calendar confirmation, both themes, keyboard navigation and mobile layouts. The in-memory rate limit is basic protection; use shared rate limiting for a high-traffic deployment.

Local production layout, keyboard and automated accessibility checks are recorded in `docs/WEBSITE-QA.md`; repeat them with `scripts/browser-audit.mjs`. The illustration library loads near the viewport, and reduced-motion/data-saving visitors do not automatically download the hero video.

Pre-rendering and Chrome/Firefox/WebKit checks are documented in `docs/DELIVERY-AUDIT.md`. With preview running, use `npm run audit:delivery`; install test engines with `npx playwright install firefox webkit` first. Tests mock enquiry delivery. WebKit testing does not replace a check on a real iPhone or Mac.

Current requirements and remaining owner inputs: `docs/BRIEF-STATUS.md`. The original extracted Word text and diagrams are preserved alongside it. The playbook and calculator send opted-in enquiries to the team; automatic marketing email sequences are not enabled. Run `node scripts/audit-brief-features.mjs` for the new flows, with preview running; it uses mocked email delivery.

Homepage loading and media optimization: `docs/HOMEPAGE-LOADING.md`. Feature locations and the earlier LCP pass: `docs/HOMEPAGE-PERFORMANCE.md`. Measure performance on the production build/preview, not the Vite development server.

Lighthouse results and remaining tradeoffs are in `docs/LIGHTHOUSE-AUDIT.md`. With production preview running, use `npm run audit:lighthouse -- current http://127.0.0.1:4173`. Reports are saved under `.qa/lighthouse/`. Inter is served locally under its bundled SIL Open Font License; hashed assets have long-lived Vercel caching.

Visuals use [Hairline](https://github.com/lucasmarkes/hairline) by Lucas Marques (MIT). Its licence is included in `public/licenses/hairline.txt`. Figures mount near the viewport and support light/dark themes and reduced motion. Full project stories live only under `/case-studies`; engagement details live under `/how-we-work`.

Content audit: see `docs/CONTENT-AUDIT.md`. The quiz and three original articles were added at the user’s request. Quiz scores are indicative editorial guidance, with the method shown alongside results; they are not validated benchmarks. Results and a PDF report are available without email. The PDF is generated in the browser; verify downloads with `node scripts/audit-readiness-pdf.mjs` against production preview. Opt-in follow-up sends the answers and score to the team through `/api/contact` and requires SMTP. It does not email an automatic report to the visitor. Project photographs remain replaced with labelled concept illustrations.
