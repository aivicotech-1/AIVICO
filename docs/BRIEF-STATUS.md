# Strategy brief status — 29 November 2026

The earlier statement that only launch checks remained was incomplete. This status includes the subsequent implementation pass against the recovered source.

## Source and scope

The original Word file is no longer at its supplied path. Its actual extraction outputs from the earlier review were recovered: 483 paragraphs in [STRATEGY-BRIEF-RECOVERED.txt](STRATEGY-BRIEF-RECOVERED.txt), plus the saved [sitemap](brief/sitemap.png) and [visitor journey](brief/visitor-journey.png). These are the source used for this comparison, not a reconstruction from memory.

Only the active `src/site/` website and its API count as implementation. The old App and design-study artifacts are inactive. The user's later instructions override the brief's styling, page duplication and live-agent suggestions.

## Implemented

| Requirement | Current implementation |
| --- | --- |
| Positioning and service architecture | Supplied hero, four core and six supporting services, combined Services page, Plan/Build/Run and five engagement models with documented durations. |
| Service details | Problems, capabilities, conceptual system flows, process, technical overview, matching plans, related project links where supported, and 20 service-specific FAQs. Exact stack/security commitments and results still need evidence below. |
| Solutions | Five function pages plus lead-qualification and invoice-processing use-case pages. |
| Projects | Three documented projects, distinct concept illustrations, detail pages and service/industry/delivered-work filters. No fourth placeholder or invented results. |
| Leadership | Two leaders, supplied biographies/photos/LinkedIn links, on the dedicated page. |
| Demonstrations and planning | Predefined agent simulation, manual-to-automated workflow comparison, delivery stages, time-value calculator and ten-question readiness assessment with downloadable report. |
| Calculator follow-up | Results appear first; visitors can opt into sending their email and entered figures to the team. Server computes the estimate itself. |
| Playbook | Source-based planning worksheet, dedicated page, email-only capture with consent, instant browser download and direct download without follow-up. Team follow-up uses SMTP; an automated visitor email sequence is not active. |
| Blog | Three complete original guides, within the brief's 3–5 launch range, plus the playbook. Later user authorization covers editorial guides and the quiz rubric. |
| Technology | Dedicated section on How we work using the brief's named model providers and integration tools. No certification or partnership badges claimed. |
| Enquiries | Four-field booking enquiry, optional timeline, relevant project after successful submission, careers enquiry and partner enquiry. No vacancies or partnership terms invented. |
| Three visitor intents | Global booking, readiness and playbook paths; contextual service/use-case/plan links. |
| Search and delivery | 28 pre-rendered pages, real 404, clean URLs, redirects, sitemap and visible-content-based organisation/service/article/FAQ metadata. |
| Accessibility and performance work | Responsive layouts, motion controls, optimized images, keyboard/form handling, enlarged-text checks and automated WCAG 2.2-tagged tests. The homepage LCP follow-up now passes the <2.5s target in three local mobile runs (0.776–0.887s); see [homepage performance and feature locations](HOMEPAGE-PERFORMANCE.md) and [completion QA](BRIEF-COMPLETION-QA.md) for evidence and limits. |

## Still remaining

The subsequent [homepage loading and CPU passes](HOMEPAGE-LOADING.md) reduce the video by 82–95% in WebM-capable browsers and first-screen JavaScript by about 96%. Desktop Lighthouse now scores 99 with no CPU diagnostic. Mobile scores 73–78 and still flags main-thread layout work; this remains unfinished performance work, not an owner-supplied input or a completed launch check.

| Item | What is needed |
| --- | --- |
| Actual prices and optional budget chips | Approved amounts/ranges, or a decision to retain pricing on request. Do not infer amounts from calculator examples. |
| Full case-study proof | Real problem → delivery → verified results stories, metrics, approved client logos and 2–3 named testimonials. Existing descriptions are not numerical proof. |
| Security, ownership and policies | Confirm actual hosting/data/model-training practices, NDA and code/IP terms, and approved Terms/AI-use policy text. Current FAQ and Security content explains scope/discussion points, not unverified legal commitments. |
| Additional stack/credentials | Actual cloud choices and earned credentials if these are to be published. Named tools in the brief are already represented. |
| Automated playbook email sequence | Choose/configure a delivery and scheduling platform, durable consent/unsubscribe storage and separate campaign opt-in. [Follow-up copy](PLAYBOOK-FOLLOW-UP.md) is prepared. Current forms request a team conversation; SMTP alone does not activate a campaign. |
| Live integrations | SMTP credentials and real delivery test; Calendly/Cal.com event, confirmations and reminders. Sending an enquiry does not book a meeting. Proposal turnaround is a business process to confirm, not a missing automatic proposal generator. |
| Languages | Reviewed Arabic/Urdu translations, RTL routes/layouts and hreflang; deferred by the user. |
| Later expansion | Confirm industries for industry landing pages; real product/Labs lineup, demos, pricing or waitlists. Do not restore duplicate product pages or invent future products. |
| Production verification | Deployed-host measurements, real-user INP and real Apple-device/assistive-technology checks. Local homepage LCP and CLS targets pass; remaining Lighthouse warnings are recorded in the follow-up report, not represented as a perfect performance score. Automated accessibility passes are not a complete WCAG conformance claim. |

## Intentional differences

- Existing user-approved video, colors, fonts, logo and visual style remain; brief styling is not applied.
- One Services page replaces separate service pages. Products and projects are consolidated, and leadership stays off Home.
- Contact is `info@aivicotech.com`. The brief names `aivico.com`, so canonical URLs retain it unless the owner changes the domain.
- Project photos remain replaced by distinct concept illustrations.
- Agent behavior is a labelled local simulation, as requested: no AI API key or usage fees.
- Readiness results and the playbook are available without forced email capture. No actual prices, metrics, testimonials, vacancies or policy promises were fabricated.
