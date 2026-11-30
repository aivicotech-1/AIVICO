# Content source and boundaries

## Completion pass — 29 November 2026

The recovered text and saved diagrams now also support the service problem/process/plan outlines, technology section, project filters, lead-qualification and invoice-processing pages, planning playbook, optional calculator follow-up, and generic careers/partner enquiries. These additions use the existing visual system. The playbook and follow-up drafts paraphrase documented planning stages and project descriptions; they add no measured results, prices or company commitments. Project filters describe delivered work rather than invented numerical outcomes. General security/ownership FAQs explain matters to agree, not unverified policy promises. Automated marketing delivery remains inactive; see `PLAYBOOK-FOLLOW-UP.md`. Current completion and dependencies are in `BRIEF-STATUS.md`.

Update, 29 November 2026: the original Word text was recovered from earlier extraction outputs in this chat and saved as `docs/STRATEGY-BRIEF-RECOVERED.txt`, with the saved diagrams in `docs/brief/`. The original `.docx` remains unavailable. `docs/BRIEF-STATUS.md` compares those requirements with the current implementation and supersedes earlier incomplete statements that only launch checks remained.

Reviewed against **AI Software House — Website Strategy Brief V3.docx** (brief dated 22 November 2026), reread from the supplied Word file on 23 November 2026.

| Website content | Brief source |
| --- | --- |
| Hero headline and subhead | Core messaging / recommended hero option 1 |
| Four core and six supporting services | Service-line names, Suggested additions, Service architecture |
| Service capabilities and technical summaries | What sits inside each Build line; production differentiators |
| Skill2Success, AIVICO.AI, Creston Biz | Proof: first case studies (description + case-study angle only) |
| Discover, Launch, Build, Care, Team | Engagement models: five simple plans |
| Six reasons to choose AIVICO | Positioning / Differentiators |
| Solutions | Audiences and personas, mapped to the five specified functions |
| Leadership and company details | Brand, team and company details |
| Before/after interaction | Signature moments: nine manual steps, three automated stages plus human approval |
| Time-value calculator | Signature moments: hours × team size × hourly cost, annualised over 52 weeks |
| AI readiness quiz | Signature moments: ten questions, score and report; original rubric added at the user’s request on 24 November 2026 |
| Blog | Three original guides based on the requested buyer-question topics; added at the user’s request on 24 November 2026 |

## Removed or limited

- Blog now contains three original editorial guides commissioned by the user on 24 November 2026: choosing a workflow, project estimates and moving to production. These are not verbatim Word-document content or client case studies. The production guide links to the primary NIST reference.
- Removed invented project challenges, outcomes and extended narratives; no fabricated metrics, testimonials, customer counts or prices.
- Removed unprovided implementation promises (specific retry policies, retention workflows, incident coverage and source-code contract terms).
- The user subsequently requested implementation of the readiness quiz. The new questions and guidance bands are explicitly editorial, not supplied by the brief or externally validated. Questions score 0–3 with equal weighting; scores are rounded to 100. Bands are below 40, 40–69, and 70–100. Missing data permission or an agreed human reviewer is flagged regardless of total. Answers stay in page memory unless visitors explicitly submit them for follow-up.
- Removed pre-filled illustrative calculator inputs. Values come only from visitors; output is labour time value, not a quote or guaranteed savings.
- Removed the three project photographs from the active site and production bundle. Distinct concept illustrations are labelled as such; they are not screenshots of delivered products.
- Security copy distinguishes documented production controls from topics to discuss; it makes no certification or blanket compliance claim.
- Privacy and delivery-status notices describe actual website behaviour, not new company policies.

## User changes that supersede the brief

The email is info@aivicotech.com. Services share one page. Products and project stories are consolidated. Leadership stays off the homepage. The user's video/style reference, slim logo treatment and Hairline visual request govern presentation instead of the brief's styling instructions.

## Inputs still not supplied

Actual prices, verified project metrics, testimonials, reviewed Arabic/Urdu translations, and live calendar configuration. Original blog copy and quiz scoring now exist under the user’s later instruction; they are not independent proof of business readiness or results. These are not invented or represented as finished. SMTP delivery and calendar availability depend on environment configuration.

## Guided agent simulation

At the user’s explicit request, the agent demonstration is a predefined simulation rather than a live AI integration. Three illustrative examples cover an enquiry, a support reply and a document exception. All requests, steps and outputs are fixed editorial examples; none are customer records or actual executions. The UI labels the simulation, and approval changes local display state only. No external calls, API keys or AI usage fees are involved.

## Navigation and business problems

The Services disclosure lists the four core services with their existing descriptions and six supporting services, linking to sections on the combined Services page. Desktop and mobile navigation both include it. The homepage adds the brief’s three business pains: repetitive manual work, disconnected tools and pilots that do not reach production. These are general problem statements, not client claims or measured results.

## Service FAQs and structured data

Added two questions per service across all ten services. The brief requests “FAQ for this service” but does not supply finished questions and answers. Questions are editorial; answers are concise paraphrases limited to its documented capabilities, service stages, production controls and engagement models. Each answer's `source` field in `src/site/serviceFaqs.ts` identifies the supporting brief passage. No prices, results, certification claims or contractual promises were added.

This update uses the previously extracted brief passages and existing content audit: the original Word file was no longer available at its supplied Downloads path during this change.

- AI Engineering, AI Agents, Automation and Product Studio: “What sits inside each Build line”; production and full-stack differentiators.
- AI Strategy: Plan-stage outputs and the Discover engagement.
- Data & Knowledge and Voice AI: suggested additions and Build-line scope.
- AI Care: Run-stage scope and the Care engagement.
- Dedicated Pods: suggested additions and the Team engagement.
- AI Workshops: suggested additions and placement in the Plan stage.

The Services page renders one FAQPage JSON-LD block from the same records as its expandable answers. How we work also marks up its four existing general FAQs. Those repeated general answers are not marked up a second time on the homepage. No FAQ schema is added to pages without FAQ content. Existing organisation, service and article metadata is preserved.

Markup follows [Schema.org FAQPage](https://schema.org/FAQPage). It is machine-readable content, not a promise of rankings or enhanced search results: [Google removed FAQ rich results in 2026](https://developers.google.com/search/updates#june-2026).
