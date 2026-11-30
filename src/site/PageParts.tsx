import type { ReactNode } from 'react';
import { Check, Plus } from 'lucide-react';
import { faqs, plans, projects } from './content';
import { FaqSchema } from './FaqSchema';
import { Visual, homeProjectVisuals, projectIndexVisuals, type VisualKind } from './Visual';
export function CallButton({ children = 'Book a strategy call', className = '' }: { children?: ReactNode; className?: string }) {
  return <a className={`button ${className}`} href="/book">{children}</a>;
}

export function SectionHeading({ label, title, text, children }: { label?: string; title: string; text?: string; children?: ReactNode }) {
  return <div className="section-heading"><div>{label && <span className="eyebrow">{label}</span>}<h2>{title}</h2>{text && <p>{text}</p>}</div>{children}</div>;
}

export function PageHero({ label, title, text, action = true }: { label: string; title: string; text: string; action?: boolean }) {
  return <section className="page-hero container"><a href="/" className="breadcrumb">AIVICO Tech / {label}</a><h1>{title}</h1><p>{text}</p>{action && <CallButton />}</section>;
}

export function ProjectCards({ home = false, items = projects }: { home?: boolean; items?: typeof projects }) {
  const visuals=home ? homeProjectVisuals : projectIndexVisuals;
  return <div className="project-grid conceptual-projects">{items.map(project => <article className={'project-card concept-project '+(project.slug==='aivico-ai'?'learning-product':'')} key={project.slug}><div className="project-concept"><Visual kind={visuals[projects.indexOf(project)]} label={project.name+' conceptual illustration'} /><span className="concept-label">Concept illustration</span></div><div className="project-card-body"><span className="eyebrow">{project.type}</span><h3>{project.name}</h3><p>{project.headline}</p><a href={'/case-studies/'+project.slug} className="text-link">Explore project</a></div></article>)}</div>;
}

export function Plans() {
  return <section className="section plans-section" id="plans"><div className="container"><SectionHeading label="Engagement models" title="The right commitment for your next step." /><div className="plans-grid">{plans.slice(0, 4).map(p => <article className={`plan-card ${p.name === 'Launch' ? 'featured' : ''}`} id={p.name.toLowerCase()} key={p.name}>{p.name === 'Launch' && <span className="plan-ribbon">Recommended first build</span>}<span className="eyebrow">{p.time}</span><h3>{p.name}</h3><p>{p.audience}</p><strong className="pricing-shape">{p.pricing}</strong><span className="small muted">Pricing on request</span><ul>{p.items.map(item => <li key={item}><Check size={15} />{item}</li>)}</ul><CallButton className="secondary">Discuss {p.name}</CallButton></article>)}</div><div className="team-plan" id="team"><div><span className="eyebrow">Team · 3+ months</span><h3>AI engineers, inside your team.</h3><p>Dedicated capacity for product companies. Monthly, per engineer. Pricing on request.</p></div><a className="text-link" href="/services#dedicated-pods">Explore dedicated teams</a></div><p className="plans-note">Not sure which fits? <a href="/book">Book a free 30-minute call</a> and we’ll point you to the right plan.</p></div></section>;
}

export function FAQ({ items = faqs, schema = false }: { items?: string[][]; schema?: boolean }) {
  return <section className="section container faq-layout">{schema && <FaqSchema items={items.map(([question, answer]) => ({ question, answer }))} />}<SectionHeading label="A few useful answers" title="Before we talk." /><div className="faq-list">{items.map(([q, a]) => <details key={q}><summary>{q}<Plus size={19} /></summary><p>{a}</p></details>)}</div></section>;
}

export function FinalCTA() {
  return <section className="final-cta container"><span className="eyebrow">Your next step</span><h2>Find out what AI can do<br />for your business in 30 minutes.</h2><p>Book a free strategy call.</p><CallButton /><span className="small muted">A conversation with the team. A practical place to start.</span><div className="resource-links"><a className="text-link" href="/ai-check">Take the free AI check</a><a className="text-link" href="/blog/ai-workflow-playbook">Get the workflow playbook</a></div></section>;
}

export function VisualPageHero({ label, title, text, kind }: { label: string; title: string; text: string; kind: VisualKind }) {
  return <section className="container visual-page-hero"><div><a href="/" className="breadcrumb">AIVICO Tech / {label}</a><h1>{title}</h1><p>{text}</p><CallButton /></div><Visual kind={kind} label={label + ' system illustration'} caption="Explore the moving parts" animate /></section>;
}
