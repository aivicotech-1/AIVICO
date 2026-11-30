export type FaqItem = { question: string; answer: string };
type SourcedFaq = FaqItem & { source: string };

// Faithful paraphrases of previously extracted passages from Website Strategy Brief V3.
// Questions are editorial; source labels identify the brief passage behind each answer.
export const serviceFaqs: Record<string, readonly SourcedFaq[]> = {
  'ai-engineering': [
    { question: 'What does AI Engineering cover?', answer: 'LLM app backends, RAG and knowledge search, fine-tuning, model hosting and routing, evaluations and observability, and AI APIs for existing products.', source: 'What sits inside each Build line — AI Engineering' },
    { question: 'What controls are included in a production AI build?', answer: 'Production builds include evaluations, monitoring, guardrails and human-in-the-loop controls.', source: 'Differentiators — Production, not prototypes' },
  ],
  'ai-agents': [
    { question: 'Which kinds of AI agents can you build?', answer: 'Sales and lead-qualification agents, support agents, research and back-office agents, and multi-agent workflows.', source: 'What sits inside each Build line — AI Agents' },
    { question: 'Can AI agents use tools and include human approval?', answer: 'Yes. The AI Agents service includes tool and API use, with human-approval steps in the workflow.', source: 'What sits inside each Build line — AI Agents' },
  ],
  automation: [
    { question: 'Which business processes does Automation cover?', answer: 'Document processing for invoices, contracts and KYC; CRM and ERP workflows; reporting; and email and inbox triage.', source: 'What sits inside each Build line — Automation' },
    { question: 'Which tools do you use for automation integrations?', answer: 'Integrations can use n8n, Make, Zapier or custom code.', source: 'What sits inside each Build line — Automation' },
  ],
  'product-studio': [
    { question: 'What can Product Studio design and build?', answer: 'AI-native web and mobile apps, SaaS MVPs, internal tools and dashboards, marketing websites, and UX and UI design.', source: 'What sits inside each Build line — Product Studio' },
    { question: 'Can one team handle the AI backend and the user-facing product?', answer: 'Yes. Full-stack delivery brings the AI backend, integrations, and the app or website people use under one roof.', source: 'Differentiators — Full stack under one roof' },
  ],
  'ai-strategy': [
    { question: 'What does the planning stage produce?', answer: 'An opportunity map, ROI model, architecture and prioritised roadmap.', source: 'Service architecture — Plan' },
    { question: 'How does the Discover engagement work?', answer: 'Discover takes 1–2 weeks and uses a fixed fee, credited if you continue. It produces an opportunity map, ROI model, architecture and prioritised roadmap.', source: 'Engagement models — Discover' },
  ],
  'data-knowledge': [
    { question: 'What does Data & Knowledge include?', answer: 'Data pipelines, vector databases, document ingestion, data cleaning and analytics.', source: 'What sits inside each Build line — Data & Knowledge' },
    { question: 'Does this service cover knowledge bases and search?', answer: 'Yes. Data & Knowledge covers data pipelines, knowledge bases and search as part of the Build stage.', source: 'Suggested additions — Data & Knowledge; Service architecture — Build' },
  ],
  'voice-ai': [
    { question: 'Which channels does Voice AI cover?', answer: 'Inbound and outbound phone agents, plus WhatsApp agents.', source: 'What sits inside each Build line — Voice AI' },
    { question: 'What business tasks can Voice AI support?', answer: 'Voice AI supports sales and support, including booking and follow-up.', source: 'Suggested additions — Voice AI; What sits inside each Build line — Voice AI' },
  ],
  'ai-care': [
    { question: 'What does AI Care include after launch?', answer: 'Monitoring, evaluations, model and prompt updates, cost tuning and new features.', source: 'Service architecture — Run; Engagement models — Care' },
    { question: 'How is the Care engagement structured?', answer: 'Care is an ongoing monthly engagement with a simple monthly plan to keep production AI running and improving.', source: 'Engagement models — Care' },
  ],
  'dedicated-pods': [
    { question: 'Who are Dedicated Pods for?', answer: 'Product companies that need embedded AI engineers or a dedicated team.', source: 'Suggested additions — Dedicated Pods; Engagement models — Team' },
    { question: 'How does the Team engagement work?', answer: 'The Team engagement runs for 3+ months and is priced monthly, per engineer.', source: 'Engagement models — Team' },
  ],
  'ai-workshops': [
    { question: 'What do AI Workshops include?', answer: 'Team workshops and playbooks for training and enablement.', source: 'Suggested additions — AI Workshops' },
    { question: 'Where do AI Workshops fit in the service lifecycle?', answer: 'AI Workshops sit in the Plan stage alongside AI Strategy.', source: 'Service architecture — Plan' },
  ],
};

// Both the visible answers and the page's structured data use these same records.
export function serializeFaqSchema(items: readonly FaqItem[]) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }).replace(/</g, '\\u003c');
}
