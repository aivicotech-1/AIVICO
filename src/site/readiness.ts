// Editorial self-assessment, authored for the brief's ten-question quiz.
// This is a transparent conversation guide, not a validated benchmark.
export const readinessAreas = [
  { name: 'Purpose', action: 'Choose one repeatable task and record its current time, volume and error rate.' },
  { name: 'Data', action: 'Prepare a small, representative data sample and confirm permission to use it.' },
  { name: 'Workflow', action: 'Map the tools, hand-offs and exceptions before connecting an AI system.' },
  { name: 'Oversight', action: 'Name a human reviewer and decide what must happen when an output is wrong.' },
  { name: 'Delivery', action: 'Assign a project owner, set aside pilot capacity and agree how results will be reviewed.' },
] as const;

export const readinessQuestions = [
  { area: 0, title: 'How clearly have you defined the task you want to improve?', options: ['We are still exploring AI generally.', 'We know the department, but not the exact task.', 'We have one task and a description of its current process.', 'We have one task, a clear scope and a measurable success target.'] },
  { area: 0, title: 'What do you know about the task’s current performance?', options: ['We have not measured it.', 'We have informal estimates.', 'We track time, volume or errors for the task.', 'We have a recent baseline and someone responsible for comparing results.'] },
  { area: 1, title: 'How accessible is the information needed for this task?', options: ['We do not know what information is needed.', 'It exists, but is scattered or mostly on paper.', 'Relevant information is digital and can be gathered into a sample.', 'We have representative examples, including difficult cases, ready to review.'] },
  { area: 1, title: 'Have you confirmed permission to use that information?', options: ['We have not checked permissions or sensitivity.', 'We know this needs checking, but it is unresolved.', 'The data owner has approved a defined pilot use.', 'Permissions, sensitive fields and access limits are documented for the pilot.'] },
  { area: 2, title: 'How well is the current workflow understood?', options: ['The process changes each time and is undocumented.', 'Someone can describe the main steps.', 'Steps, owners and hand-offs are documented.', 'Steps, exceptions and approval points are documented and agreed.'] },
  { area: 2, title: 'Can you access the tools involved in the workflow?', options: ['We do not know which systems are involved.', 'We know the systems but have not checked access.', 'We can export sample data or use an approved test environment.', 'We have confirmed a suitable integration route and an owner for system access.'] },
  { area: 3, title: 'Who will review AI outputs and handle exceptions?', options: ['No reviewer has been identified.', 'A likely reviewer is identified, but their role is not agreed.', 'A reviewer is assigned and important outputs require approval.', 'Review responsibilities, escalation and a manual fallback are agreed.'] },
  { area: 3, title: 'How will you decide whether the AI is working acceptably?', options: ['We have not defined an evaluation approach.', 'We plan to try a few examples informally.', 'We have representative examples and clear acceptance criteria.', 'We have acceptance criteria, difficult cases and a plan to monitor errors after launch.'] },
  { area: 4, title: 'Who will own the pilot inside your business?', options: ['No owner is identified.', 'Someone is interested but has no dedicated capacity.', 'An owner and participating team members are identified.', 'An owner has decision authority and the team has time set aside.'] },
  { area: 4, title: 'How prepared are you to run and review a focused pilot?', options: ['There is no agreed scope, time or budget yet.', 'We are discussing the resources needed.', 'We have a bounded scope and resources for a pilot.', 'Scope, resources, review dates and a decision to continue or stop are agreed.'] },
] as const;

export function assessReadiness(answers: readonly (number | null)[]) {
  if (answers.length !== readinessQuestions.length || Array.from(answers).some(value => typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 3)) return null;
  const values = answers as readonly number[];
  const score = Math.round(values.reduce((total, value) => total + value, 0) / 30 * 100);
  const areas = readinessAreas.map((area, index) => ({ ...area, score: Math.round((values[index * 2] + values[index * 2 + 1]) / 6 * 100) }));
  const blockers = [
    ...(values[3] < 2 ? ['Confirm data-use permission before using business information in a pilot.'] : []),
    ...(values[6] < 2 ? ['Agree a human reviewer and approval responsibilities before a pilot.'] : []),
  ];
  const title = score < 40 ? 'Build your foundations' : score < 70 ? 'Define a focused pilot' : blockers.length ? 'Resolve the essentials first' : 'Explore a controlled pilot';
  const summary = score < 40
    ? 'Start by making the task, information and responsibilities clearer. A discovery conversation can help you choose a useful first step.'
    : score < 70 ? 'You have some useful foundations. Close the gaps below before committing to a build.'
    : blockers.length ? 'Your answers suggest several foundations are in place, but data permission or human oversight still needs attention.'
    : 'Your answers suggest you can discuss a small, supervised pilot. Validate the scope, data and acceptance criteria with your team before starting.';
  const priorities = [...areas].sort((a, b) => a.score - b.score).filter(area => area.score < 100).slice(0, 3);
  return { score, title, summary, areas, blockers, priorities };
}

export const readinessMethod = 'Method: 10 equally weighted questions, 0–3 points each, converted to 100. Below 40: foundations; 40–69: scope a pilot; 70–100: explore a pilot, subject to data permission and human oversight.';
export const readinessDisclaimer = 'This self-reported guide is not a validated benchmark, audit, certification or prediction of savings.';

export function readinessReport(answers: readonly (number | null)[]) {
  const result = assessReadiness(answers);
  if (!result) return '';
  return [
    'AIVICO Tech — AI readiness self-assessment', `Score: ${result.score}/100`, result.title, result.summary,
    '\nAreas', ...result.areas.map(area => `${area.name}: ${area.score}/100`),
    '\nNext steps', ...result.blockers, ...result.priorities.map(area => area.action),
    ...(result.priorities.length ? [] : ['Agree a supervised pilot, acceptance criteria and a review date with your team.']),
    '\nYour answers', ...readinessQuestions.map((question, index) => `${index + 1}. ${question.title}\n${question.options[answers[index] as number]}`),
    '\n' + readinessMethod,
    readinessDisclaimer,
  ].join('\n');
}
