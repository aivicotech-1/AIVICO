import { IslandSection } from './IslandSection';
import { useEffect, useRef, useState } from 'react';
import { Check, FileText, MessageSquare, Play, RotateCcw, ShieldCheck, UserRound } from 'lucide-react';
import './agent-demo.css';

const examples = [
  {
    id: 'lead', name: 'Qualify an enquiry', icon: UserRound,
    request: 'A company wants an AI customer-support assistant. Prepare the next step for the sales team.',
    steps: [
      ['Read the example', 'Identify the request: an AI assistant for customer support.'],
      ['Match a service', 'Match the example to AI Agents and identify information still needed.'],
      ['Prepare a hand-off', 'Draft a discovery checklist for a person to review.'],
    ],
    label: 'Example sales hand-off', title: 'Relevant service: AI Agents',
    facts: ['Need: customer-support assistance', 'Still to confirm: support channels, enquiry volume and knowledge sources'],
    draft: 'Thank you for your enquiry. Which channels should the assistant support, how many enquiries does your team handle, and what information should it use? We can discuss the workflow on a discovery call.',
    next: 'A team member checks the questions before contacting the prospect.', href: '/services#ai-agents',
  },
  {
    id: 'support', name: 'Draft a support reply', icon: MessageSquare,
    request: 'A customer wants to change an appointment. Prepare a reply for the support team.',
    steps: [
      ['Read the example', 'Identify the request: change an existing appointment.'],
      ['Identify missing details', 'The preferred time and booking reference still need confirmation.'],
      ['Prepare a reply', 'Draft a response without changing a booking or promising availability.'],
    ],
    label: 'Example support draft', title: 'Ask for the details first',
    facts: ['Request: appointment change', 'Still to confirm: booking reference and preferred time'],
    draft: 'We can help with your request. Please share your booking reference and preferred date and time. Our team will check availability before confirming any change.',
    next: 'A team member checks the draft and the booking before replying.', href: '/services#voice-ai',
  },
  {
    id: 'document', name: 'Review a document', icon: FileText,
    request: 'An invoice has no purchase-order reference. Prepare an exception note for the operations team.',
    steps: [
      ['Read the example', 'Identify the missing field: purchase-order reference.'],
      ['Flag the exception', 'Mark the document for manual review instead of assuming a match.'],
      ['Prepare a review note', 'Draft a request for the missing reference. No record or payment is changed.'],
    ],
    label: 'Example document review', title: 'Human review needed',
    facts: ['Issue: purchase-order reference is missing', 'Next check: confirm the reference with the document owner'],
    draft: 'Please confirm the purchase-order reference for this invoice. Keep the document in the review queue until the responsible team has checked the details.',
    next: 'The responsible team verifies the reference and decides what happens next.', href: '/services#automation',
  },
] as const;

export function AgentDemo({ embedded = false }: { embedded?: boolean } = {}) {
  const [selected, setSelected] = useState(0);
  // -1: idle, 0–2: scripted steps, 3: awaiting review, 4: locally approved.
  const [step, setStep] = useState(-1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const example = examples[selected];
  const running = step >= 0 && step < 3;
  const completed = step >= 3;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update(); preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!running) return;
    if (reducedMotion) { setStep(3); return; }
    const timer = window.setTimeout(() => setStep(previous => previous + 1), 850);
    return () => window.clearTimeout(timer);
  }, [step, running, reducedMotion]);

  const status = step === -1 ? 'Choose an example to begin.' : step < 3 ? example.steps[step][0] : step === 3 ? 'Example ready for human review.' : 'Approved in this demo only. Nothing was sent or changed.';

  return <IslandSection embedded={embedded} data-home-island="AgentDemo" className="section agent-demo" id="agent-demo" aria-labelledby="agent-demo-title"><div className="container">
    <div className="agent-demo-heading"><div><span className="eyebrow">Try a guided example</span><h2 id="agent-demo-title">A request. A few steps.<br />A person in control.</h2></div><div><span className="agent-demo-badge">Predefined simulation</span><p>Choose a sample task and watch a scripted workflow unfold. This is an illustration, not a live AI agent.</p></div></div>
    <div className="agent-demo-workspace">
      <div className="agent-demo-input">
        <span className="eyebrow">Choose a task</span>
        <div className="agent-demo-choices" role="group" aria-label="Example tasks">{examples.map((item, index) => { const Icon = item.icon; return <button type="button" key={item.id} aria-pressed={selected === index} onClick={() => { setSelected(index); setStep(-1); }}><Icon size={19} aria-hidden="true" /><span>{item.name}</span>{selected === index && <Check size={16} aria-hidden="true" />}</button>; })}</div>
        <div className="agent-demo-request"><span className="eyebrow">Sample request</span><p>{example.request}</p></div>
        <div className="agent-demo-controls"><button type="button" className="button" onClick={() => setStep(reducedMotion ? 3 : 0)} disabled={running}><Play size={15} aria-hidden="true" />{completed ? 'Run again' : 'Run example'}</button>{step !== -1 && <button type="button" className="agent-demo-reset" onClick={() => setStep(-1)}><RotateCcw size={15} aria-hidden="true" />{running ? 'Stop' : 'Reset'}</button>}</div>
        <p className="agent-demo-private">Runs in your browser. No AI connection, messages sent or business records changed.</p>
      </div>
      <div className="agent-demo-output">
        <div className="agent-demo-output-top"><span>Example workflow</span><span>{step === -1 ? 'Ready' : running ? 'Simulating' : step === 3 ? 'Review' : 'Complete'}</span></div>
        <ol className="agent-demo-steps" aria-label="Scripted workflow steps">{example.steps.map(([title, description], index) => <li key={`${example.id}-${title}`} className={step > index ? 'is-done' : step === index ? 'is-active' : ''}><span className="agent-step-mark" aria-hidden="true">{step > index ? <Check size={14} /> : <span />}</span><div><strong>{title}</strong><p>{step >= index ? description : 'Waiting to run'}</p></div></li>)}<li className={step === 4 ? 'is-done' : step === 3 ? 'is-active' : ''}><span className="agent-step-mark" aria-hidden="true"><ShieldCheck size={15} /></span><div><strong>Human review</strong><p>{completed ? example.next : 'A person checks the prepared output before any action.'}</p></div></li></ol>
        <p className="agent-demo-status" role="status" aria-live="polite" aria-atomic="true">{status}</p>
        {completed && <div className="agent-demo-result"><span className="eyebrow">{example.label}</span><h3 ref={resultHeading} tabIndex={-1}>{example.title}</h3><ul>{example.facts.map(fact => <li key={fact}>{fact}</li>)}</ul><blockquote>{example.draft}</blockquote><div className="agent-demo-review">{step === 3 ? <button type="button" className="button secondary" onClick={() => { setStep(4); resultHeading.current?.focus(); }}>Approve example</button> : <span className="agent-demo-approved"><Check size={16} aria-hidden="true" /> Approved in this demo</span>}<a href={example.href} className="text-link">Explore this service</a></div></div>}
      </div>
    </div>
    <p className="agent-demo-footnote">Every example follows a fixed script. It does not read real documents, connect to your systems or evaluate a real customer.</p>
  </div></IslandSection>;
}
