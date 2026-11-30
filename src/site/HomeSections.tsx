import { IslandSection } from './IslandSection';
import { useState } from 'react';
import { Check, FileText, GitBranch, Layers3, ShieldCheck, Repeat2, FlaskConical, Unplug } from 'lucide-react';
import { plans } from './content';
import { LeadCapture } from './LeadCapture';

export function BusinessProblems() {
  const problems = [
    { icon: Repeat2, title: 'Repetitive work takes up the day.', text: 'Manual steps, repeated data entry and routine admin leave less time for the work that needs your team’s judgement.' },
    { icon: Unplug, title: 'Your tools don’t work together.', text: 'Information sits across documents, inboxes and business systems. People have to connect the process by hand.' },
    { icon: FlaskConical, title: 'The pilot never becomes a working system.', text: 'A promising demo still needs integration, evaluation and clear ownership before it can become part of everyday work.' },
  ];
  return <section className="section container business-problems" id="business-problems" aria-labelledby="business-problems-title">
    <div className="section-heading"><div><span className="eyebrow">The starting point</span><h2 id="business-problems-title">The work that slows teams down.</h2><p>A clear problem gives an AI project a useful starting point.</p></div></div>
    <div className="problem-grid">{problems.map(problem => { const Icon = problem.icon; return <div key={problem.title}><Icon className="business-problem-icon" size={30} strokeWidth={1.4} aria-hidden="true" /><h3>{problem.title}</h3><p>{problem.text}</p></div>; })}</div>
  </section>;
}

export function WorkflowShowcase({ embedded = false }: { embedded?: boolean } = {}) {
  const [automated, setAutomated] = useState(false);
  return <IslandSection embedded={embedded} data-home-island="WorkflowShowcase" className="section workflow-showcase" id="see-it-work"><div className="container">
    <div className="showcase-heading"><div><span className="eyebrow">See it work</span><h2>From manual work<br />to a connected workflow.</h2></div><div><p>Automation across documents, CRM, ERP and email—with human approval.</p><div className="workflow-switch" role="group" aria-label="Workflow view"><button aria-pressed={!automated} onClick={() => setAutomated(false)}>Before</button><button aria-pressed={automated} onClick={() => setAutomated(true)}>After</button></div></div></div>
    <div className={`workflow-canvas ${automated ? 'is-automated' : ''}`}>
      <div className="workflow-caption"><span>{automated ? 'With automation' : 'Manual process'}</span><strong>{automated ? '3 stages + human approval' : '9 manual steps'}</strong></div>
      <div className="workflow-drawing" aria-live="polite" aria-atomic="true">
        {!automated ? <div className="manual-chain" key="manual" role="img" aria-label="Illustration of nine manual steps"><svg className="manual-connectors" viewBox="0 0 900 160" preserveAspectRatio="none" aria-hidden="true"><path d="M50 80 H850" /></svg>{Array.from({length:9},(_,index)=><div className="manual-node" key={index} style={{'--node-delay':`${index*35}ms`} as React.CSSProperties}><FileText strokeWidth={1.1} /><span aria-hidden="true">{index+1}</span></div>)}</div> : <div className="automated-chain" key="automated"><div><FileText /><strong>Documents</strong></div><span className="flow-connector" aria-hidden="true" /><div><GitBranch /><strong>CRM & ERP</strong></div><span className="flow-connector" aria-hidden="true" /><div><Layers3 /><strong>Reporting</strong></div><div className="human-gate"><ShieldCheck /><span>Human approval</span></div></div>}
      </div>
      <div className="workflow-footnote"><span>Illustrative process structure—not a client result or live system.</span><a href="/services#automation" className="text-link">Explore automation</a></div>
    </div>
  </div></IslandSection>;
}

export function DeliveryJourney({ embedded = false }: { embedded?: boolean } = {}) {
  const [selected,setSelected] = useState(1);
  const plan=plans[selected];
  return <IslandSection embedded={embedded} data-home-island="DeliveryJourney" className="section container delivery-journey" id="process">
    <div className="section-heading"><div><span className="eyebrow">How we work</span><h2>A clear path from<br />discovery to production.</h2></div><a href="/how-we-work" className="text-link">All engagement models</a></div>
    <div className="journey-selector" role="group" aria-label="Explore delivery stages">{plans.slice(0,4).map((item,index)=><button key={item.name} aria-pressed={selected===index} onClick={()=>setSelected(index)}><span className="journey-marker" aria-hidden="true" /><strong>{item.name}</strong><span>{item.time}</span></button>)}</div>
    <div className="journey-detail" aria-live="polite" aria-atomic="true"><div className="journey-plan"><span className="eyebrow">{plan.name}</span><h3>{plan.promise}</h3><p>{plan.audience}</p><a href={`/how-we-work#${plan.name.toLowerCase()}`} className="text-link">Explore {plan.name}</a></div><div className="journey-deliverables"><span className="journey-duration">{plan.time}</span><p>{plan.pricing}</p><ul>{plan.items.map(item=><li key={item}><Check size={17}/>{item}</li>)}</ul></div></div>
    <p className="journey-team">Building products and need AI talent? <a href="/how-we-work#team">Explore Team: embedded AI engineers.</a></p>
  </IslandSection>;
}

export function PlanningTools({ embedded = false }: { embedded?: boolean } = {}) {
  const [hours,setHours]=useState(''); const [people,setPeople]=useState(''); const [cost,setCost]=useState('');
  const values=[Number(hours),Number(people),Number(cost)];
  const valid=[hours,people,cost].every(value=>value.trim()!=='')&&values.every(value=>Number.isFinite(value)&&value>0)&&Number.isInteger(values[1])&&values[0]<=168;
  const annual=valid?values[0]*values[1]*values[2]*52:null;
  return <IslandSection embedded={embedded} data-home-island="PlanningTools" className="section container planning-tools" id="planning-tools"><div className="section-heading"><div><span className="eyebrow">Before you invest</span><h2>Start with your own numbers.</h2><p>Put a value on the time spent doing manual work.</p></div></div>
    <div className="planning-board" id="calculator"><div className="planning-inputs"><span className="eyebrow">Your workflow</span><div>{[{label:'Hours per person, per week',value:hours,set:setHours,step:'any',max:168},{label:'People doing the task',value:people,set:setPeople,step:'1',max:undefined},{label:'Hourly cost (USD)',value:cost,set:setCost,step:'any',max:undefined}].map((field,index)=><label key={field.label} htmlFor={`planning-${index}`}><span>{field.label}</span><input id={`planning-${index}`} type="number" inputMode="decimal" min={field.step==='1'?1:0.01} max={field.max} step={field.step} value={field.value} onChange={event=>field.set(event.target.value)} placeholder="Enter a value" /></label>)}</div><p className="small">Hours × people × hourly cost × 52 weeks.</p></div><div className="planning-result"><span className="eyebrow">Annual time value</span><output aria-live="polite">{annual!==null&&Number.isFinite(annual)?annual.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}):'—'}</output><p>{annual===null?'Enter your figures to see an estimate.':'A baseline for the conversation—not a project price or guaranteed savings.'}</p><a href="/book" className="button">Check it on a strategy call</a></div></div>
    {annual !== null && Number.isFinite(annual) && <details className="planning-follow-up"><summary>Share these figures for a follow-up conversation</summary><LeadCapture key={[hours,people,cost].join(':')} resource="calculator" figures={{hours:values[0],people:values[1],cost:values[2]}} /></details>}
    <div className="readiness-invitation"><div><h3>Not sure where to start?</h3><p>Answer ten questions to get your readiness score and practical next steps.</p></div><a href="/ai-check" className="text-link">Take the free AI check</a></div>
  </IslandSection>;
}
