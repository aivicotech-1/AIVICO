// Two use-case pages explicitly named in the brief's SEO structure.
export const useCases = [
  { slug: 'lead-qualification', name: 'Lead qualification', title: 'AI agents for lead qualification.', description: 'Connect lead qualification and CRM workflows with human approval.', solution: 'sales', service: 'ai-agents',
    needs: ['Qualifying incoming leads', 'Connecting qualification with the CRM', 'Keeping people in control of decisions'],
    steps: ['Lead enquiry', 'Qualification agent', 'CRM integration', 'Human approval'],
    technical: 'AI Agents bring together multi-step workflows, tool and API use, and human-approval steps. Production delivery includes evaluations, monitoring and guardrails.',
    discuss: 'Discuss the qualification criteria, CRM integration and approval points. Establish a baseline for lead qualification and conversion before a pilot.',
  },
  { slug: 'invoice-processing', name: 'Invoice processing', title: 'Automation for invoice processing.', description: 'Connect document processing, business systems and reporting, with human review.', solution: 'finance', service: 'automation',
    needs: ['Manual document processing', 'Disconnected finance workflows', 'Accuracy and oversight in reporting'],
    steps: ['Invoice document', 'Document processing', 'Human approval', 'ERP & reporting'],
    technical: 'Automation covers document processing, CRM and ERP workflows, reporting and integrations through n8n, Make, Zapier or custom code.',
    discuss: 'Discuss the documents, business systems and approval points. Establish a baseline for hours, cost and error rate, and agree how accuracy and the audit trail will be assessed.',
  },
];
