import { useEffect } from 'react';
import { Check, Plus } from 'lucide-react';
import { services, plans, projects } from './content';
import { serviceDetails } from './serviceDetails';
import { Visual, serviceVisuals } from './Visual';
import { serviceFaqs } from './serviceFaqs';
import { FaqSchema } from './FaqSchema';

function ServiceFAQs({ service, supporting = false }: { service: typeof services[number]; supporting?: boolean }) {
  const Heading = supporting ? 'h4' : 'h3';
  return <section className="service-faq" aria-labelledby={`${service.slug}-faq-heading`}>
    <Heading id={`${service.slug}-faq-heading`}>{service.name}: common questions</Heading>
    {serviceFaqs[service.slug].map(({ question, answer }) => <details key={question}>
      <summary>{question}<Plus size={18} aria-hidden="true" /></summary>
      <p>{answer}</p>
    </details>)}
  </section>;
}

function ServiceDetails({ service }: { service: typeof services[number] }) {
  const detail = serviceDetails[service.slug];
  const project = projects.find(item => item.slug === detail.project);
  return <div className="service-detail-content">
    <h4>Where this helps</h4><ul>{detail.problems.map(problem => <li key={problem}>{problem}</li>)}</ul>
    <h4 className="scope-heading">How the parts connect</h4>
    <ol className="service-flow" aria-label={`${service.name}: conceptual system`}>{detail.system.map(item => <li key={item}>{item}</li>)}</ol>
    <p className="small muted">A scope outline; the detailed architecture is defined for your project.</p>
    <h4 className="scope-heading">For technical teams</h4><p>{service.technical}</p>
    <p><a className="text-link" href="/how-we-work#technology">Models & integration tools</a> · <a className="text-link" href="/security">Security & governance</a></p>
    <h4 className="scope-heading">Delivery & engagement</h4>
    <p>{service.stage === 'Plan' ? 'Plan the opportunity, ROI model, architecture and roadmap before a build.' : service.stage === 'Run' ? 'Keep production systems running through monitoring, evaluations, updates and ongoing engineering.' : 'Plan the opportunity, build and integrate the system, then run it with monitoring and human oversight.'}</p>
    {detail.plans.length > 0 ? <><p className="small muted">These are the documented engagement options. The right starting point and service scope are agreed together.</p><ul>{detail.plans.map(name => { const plan = plans.find(item => item.name === name)!; return <li key={name}><a href={`/how-we-work#${name.toLowerCase()}`}>{plan.name}</a> · {plan.time} · {plan.pricing}</li>; })}</ul><p className="small muted">Pricing on request.</p></> : <p>Workshop scope and timing are agreed with your team. <a href="/book" className="text-link">Discuss a workshop</a></p>}
    {project ? <p className="scope-heading"><a className="text-link" href={`/case-studies/${project.slug}`}>Related work: {project.name}</a><br /><span className="small muted">{project.headline}</span></p> : <p className="scope-heading"><a href="/case-studies" className="text-link">Explore our documented projects</a></p>}
  </div>;
}

export function ServicesPage() {
  useEffect(() => {
    // Incoming links to supporting services open their content before scrolling.
    const openTarget = () => {
      const hash = location.hash;
      let id = ''; try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
      const element = document.getElementById(id);
      if (element instanceof HTMLDetailsElement) element.open = true;
      if (element) requestAnimationFrame(() => { if (location.hash === hash) element.scrollIntoView({ block: 'start' }); });
    };
    openTarget(); window.addEventListener('hashchange', openTarget);
    return () => window.removeEventListener('hashchange', openTarget);
  }, []);
  return <>
    <FaqSchema items={services.flatMap(service => serviceFaqs[service.slug])} />
    <section className="container services-hero">
      <div><span className="eyebrow">Our services</span><h1>From the first idea<br />to everyday use.</h1><p>AI engineering, connected workflows and thoughtful product design. One team, from discovery to production.</p><a href="#ai-engineering" className="button">Explore our capabilities</a></div>
      <Visual kind="exploded" label="Application architecture in four connected layers" caption="The experience. The logic. The foundation." animate />
    </section>
    <nav className="container service-index" aria-label="Service sections">{services.slice(0, 4).map(service => <a key={service.slug} href={`#${service.slug}`}>{service.name}</a>)}<a href="#supporting-expertise">Strategy & ongoing support</a></nav>
    <div className="container service-chapters">
      {services.slice(0, 4).map((service, index) => <section className="service-chapter" id={service.slug} key={service.slug}>
        <div className="service-chapter-main"><div className="service-chapter-copy"><span className="eyebrow">{service.name}</span><h2>{service.headline}</h2><p>{service.summary}</p><p className="service-audience">{service.audience}</p><ul className="capability-list">{service.uses.map(use => <li key={use}><Check size={16} />{use}</li>)}</ul><a href="/book" className="text-link">Discuss {service.name}</a></div><Visual kind={serviceVisuals[index]} label={`${service.name} system illustration`} caption={service.flow.join(' · ')} animate /></div>
        <details className="service-disclosure"><summary>Delivery details & technical approach<Plus size={19} /></summary><ServiceDetails service={service} /></details>
        <ServiceFAQs service={service} />
      </section>)}
    </div>
    <section className="section container supporting-expertise" id="supporting-expertise">
      <div className="section-heading"><div><span className="eyebrow">Around the build</span><h2>Expertise for every stage.</h2><p>Plan the right investment. Strengthen the foundation. Keep improving.</p></div></div>
      <div className="supporting-list">{services.slice(4).map(service => <details className="support-service" id={service.slug} key={service.slug}><summary><span className="support-stage">{service.stage}</span><span><strong>{service.name}</strong><span>{service.summary}</span></span><Plus size={22} /></summary><div className="support-service-body"><h3>{service.headline}</h3><p>{service.audience}</p><ul className="capability-list">{service.uses.map(use => <li key={use}><Check size={16} />{use}</li>)}</ul><ServiceDetails service={service} /><ServiceFAQs service={service} supporting /><a href="/book" className="text-link">Discuss {service.name}</a></div></details>)}</div>
    </section>
    <section className="container service-close"><div><h2>One useful place to start.</h2><p>Tell us where work gets stuck. We’ll help define the first step.</p></div><a href="/book" className="button">Book a strategy call</a></section>
  </>;
}
