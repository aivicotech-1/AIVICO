import { articleSummaries } from './articleSummaries';
// Original editorial guides commissioned by the user's request to add the blog.
// No invented customer stories, commercial rates or measured results.
export const articles = [
  {
    ...articleSummaries[0],
    intro: 'A useful first AI project begins with a piece of work you understand. Before choosing a model or building an agent, decide which task is worth improving and how you will recognise a better result.',
    sections: [
      { title: 'Name the task, not just the department', paragraphs: ['“AI for operations” leaves too many questions open. A more useful starting point describes an input, an action and an output. For example: read an incoming enquiry, identify the information that is missing and prepare a draft response for a team member to review. This is an illustrative workflow, not a client case study.', 'Write down who does the work now, where the information comes from and which systems are involved. Include the awkward cases: incomplete documents, conflicting details and requests that need a decision from someone else.'] },
      { title: 'Measure what happens today', paragraphs: ['Record the volume of work, time spent and types of error or rework. Use a representative period rather than the busiest day you can remember. If the figures are estimates, label them as estimates.', 'A time-value calculation gives the conversation a starting point. It does not establish how much work AI will remove. Review effort, integration, ongoing operation and tasks that remain manual all affect the eventual outcome.'] },
      { title: 'Choose a task you can supervise', paragraphs: ['For a first pilot, prefer a bounded task whose output someone can inspect. Preparing a draft is a smaller commitment than allowing a system to send a message or update a business record without review.', 'Agree who approves important outputs, what the system may access and how the team returns to the manual process. A promising idea still needs permission to use its data and capacity from the people responsible for the workflow.'] },
      { title: 'Write a one-page pilot brief', paragraphs: ['Include the task, current baseline, available information, system owner, reviewer and acceptance criteria. State what is outside the pilot. Decide when you will review the evidence and whether to continue, change direction or stop.', 'At AIVICO, Discover is the stage for mapping opportunities and defining a roadmap. Launch is a focused proof of value on your own data. Choose the next conversation based on what you already know, rather than assuming you need a full build immediately.'] },
    ],
    takeaway: 'Bring one workflow, a small set of representative examples and a named owner to the first discussion.',
    cta: 'Check your readiness', href: '/ai-check',
  },
  {
    ...articleSummaries[1],
    intro: 'Two projects described as “an AI assistant” can involve very different amounts of work. A useful estimate starts with what the system must do, where it will run and how its output will be judged.',
    sections: [
      { title: 'Define the smallest useful outcome', paragraphs: ['List the users, the task and the decisions the system is allowed to make. A tool that drafts an answer for an internal reviewer has a different scope from one that responds to customers and changes records across several systems.', 'Separate essential pilot requirements from later improvements. Ask what will be delivered, which examples will be used to evaluate it and what counts as acceptance. This makes estimates easier to compare without relying on the headline price alone.'] },
      { title: 'Make the data and integrations visible', paragraphs: ['Information may need to be gathered, cleaned or organised before an AI feature can use it. Identify the source systems, the people who control access and any restrictions on using the information.', 'Integrations introduce their own work: reading data, writing changes, managing permissions and handling failure. Ask the delivery team to describe these connections explicitly. A prototype with uploaded sample files does not automatically include a production connection to your CRM or document store.'] },
      { title: 'Separate the build from ongoing operation', paragraphs: ['Ask which costs are one-off and which continue after launch. Depending on the design, ongoing work can include model usage, hosting, monitoring, evaluation, human review and updates when data or workflows change.', 'There is no published AIVICO price list in this guide. Discover uses a fixed fee, credited if you continue; Launch is fixed price; Build is paid per milestone; Care is monthly; and Team is monthly per engineer. The amount depends on the agreed engagement.'] },
      { title: 'Compare assumptions, not just totals', paragraphs: ['A clear proposal should make inclusions, exclusions, responsibilities and acceptance criteria understandable. Check who provides access, who reviews results and what happens if the scope changes.', 'Our time-value calculator can help describe the current workload. Its result is a baseline, not a quote or a promise of savings. Bring that baseline and your workflow brief to a discussion so the proposed investment can be considered against the work you want to improve.'] },
    ],
    takeaway: 'Ask for a defined scope and separate build, operating and review costs before comparing proposals.',
    cta: 'Explore engagement models', href: '/how-we-work#plans',
  },
  {
    ...articleSummaries[2],
    intro: 'A pilot helps a team learn whether a focused idea is useful. Production asks a broader question: can people depend on the system as part of their working day, including when information is incomplete or something goes wrong?',
    sections: [
      { title: 'Evaluate beyond the happy path', paragraphs: ['Keep a set of representative examples and agree what a satisfactory output looks like. Include ambiguous requests, missing information and cases that should be passed to a person. Record problems so a later change can be compared with the earlier version.', 'A single successful demonstration does not establish consistent performance. Decide which errors are tolerable for the workflow and which should block release. Avoid treating a fluent answer as evidence that it is correct.'] },
      { title: 'Make human responsibilities explicit', paragraphs: ['Name the person who owns the workflow and the people who review exceptions. Specify which actions need approval and how the team can stop using the automated path while a problem is resolved.', 'The NIST AI Risk Management Framework is a voluntary resource for considering trustworthiness throughout AI design, development, use and evaluation. It is useful background for these discussions; using a checklist or completing our readiness quiz does not establish compliance or certification.'] },
      { title: 'Plan for operation and change', paragraphs: ['Discuss how the team will observe failures, review quality and understand running costs. Decide who responds when an integration stops working or the information behind the system changes.', 'Model and prompt updates can change behaviour. Before applying a change broadly, compare it with the acceptance examples and involve the workflow owner. Monitoring should support an actual response, not simply produce another dashboard.'] },
      { title: 'Treat release as a decision point', paragraphs: ['Review the pilot evidence against the original baseline and acceptance criteria. Identify the work still required for integration, training and ongoing support. It can be reasonable to extend a pilot, reduce its scope or stop if the evidence does not justify a wider release.', 'AIVICO’s delivery path separates Launch, the proof-of-value stage, from Build and ongoing Care. That distinction keeps the conversation clear: demonstrating usefulness, putting a system into production and maintaining it are related but different pieces of work.'] },
    ],
    source: { label: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework' },
    takeaway: 'Agree the evidence, human responsibilities and operating plan before expanding a pilot.',
    cta: 'Explore how we work', href: '/how-we-work',
  },
] as const;

export function articleReadingTime(article: typeof articles[number]) {
  const words = [article.intro, ...article.sections.flatMap(section => [section.title, ...section.paragraphs]), article.takeaway].join(' ').split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}
