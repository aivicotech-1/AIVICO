import { useEffect, useRef } from 'react';
import { setupHeroVideo } from './videoController';
import { IslandSection } from './IslandSection';
import { Bot, Check, ChevronDown, Play } from 'lucide-react';
import { differentiators, plans, services } from './content';
import { CallButton, SectionHeading, ProjectCards, FAQ, FinalCTA } from './PageParts';
import { Visual, homeServiceVisuals } from './Visual';
import { AgentDemo } from './AgentDemo';
import { BlogPreview } from './Blog';
import { WorkflowShowcase, DeliveryJourney, PlanningTools, BusinessProblems } from './HomeSections';
import './home-sections.css';
import './home-performance.css';
function VideoHero() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => section.current ? setupHeroVideo(section.current) : undefined, []);
  return <section className="hero" ref={section}>
    <div className="hero-background" aria-hidden="true"><video className="hero-video" poster="/images/hero-poster.svg" muted loop playsInline preload="none" tabIndex={-1} /><div className="hero-shade" /></div>
    <div className="hero-content">
      <div className="hero-label entrance"><span className="hero-symbol"><Bot size={16} /></span> Applied AI. Built for the real world.</div>
      <h1 className="pixel-headline"><span>AI that runs your business.</span><span>Not just your demos.</span></h1>
      <p className="hero-description entrance">We design, build and run AI agents, automations and AI-native products for growing companies, with measurable results from the first sprint.</p>
      <div className="hero-actions entrance"><CallButton /><a className="quiet-link" href="#agent-demo"><Play size={14} fill="currentColor" /> See it in action</a></div>
    </div>
    <div className="hero-bottom"><div className="hero-facts">{plans.slice(0, 4).map((p, i) => <a key={p.name} href={`/how-we-work#${p.name.toLowerCase()}`} className="hero-fact"><span className="fact-symbol">{['+', '*', '#', '∞'][i]}</span><strong>{p.time}</strong><span>{p.name}{i === 1 ? ' · Proof of value' : ''}</span></a>)}</div><div className="hero-bottom-line"><span>Plan. Build. Run.</span><a href="#services">Explore AIVICO Tech <ChevronDown size={14} /></a><button aria-label="Play background video"><Play size={12} /><span>Play motion</span></button></div></div>
  </section>;
}

function ServiceCards() {
  return <div className="service-grid">{services.slice(0, 4).map((service, index) => <article className="service-card visual-service-card" key={service.slug}><Visual kind={homeServiceVisuals[index]} label={service.name + ' illustration'} /><div className="service-card-copy"><h3>{service.name}</h3><p>{service.summary}</p><a href={'/services#' + service.slug} className="text-link card-link">Explore {service.name}</a></div></article>)}</div>;
}

export function ServicesSection({ embedded = false }: { embedded?: boolean } = {}) {
  return <IslandSection embedded={embedded} data-home-island="Services" className="section container" id="services"><SectionHeading label="What we build" title="Useful AI. From end to end." text="The intelligence, the integrations, and the experience people use." /><ServiceCards /><div className="supporting-services"><span>Before the build. Beyond the launch.</span><div>{services.slice(4).map(s => <a key={s.slug} href={`/services#${s.slug}`}>{s.name}</a>)}</div></div></IslandSection>;
}

export function ProjectsSection({ embedded = false }: { embedded?: boolean } = {}) { return <IslandSection embedded={embedded} data-home-island="Projects" className="section container" id="projects"><SectionHeading label="Our work" title="Three projects. Three different purposes."><a className="text-link" href="/case-studies">Explore our work</a></SectionHeading><ProjectCards home /></IslandSection>; }

function Home() {
  return <><VideoHero /><AgentDemo /><BusinessProblems /><ServicesSection /><WorkflowShowcase /><ProjectsSection /><DeliveryJourney /><section className="section container"><SectionHeading label="Why AIVICO Tech" title="Production AI. End to end." /><div className="why-grid">{differentiators.map(([title,text])=><div key={title}><Check size={19}/><h3>{title}</h3><p>{text}</p></div>)}</div></section><PlanningTools /><BlogPreview /><FAQ /><FinalCTA /></>;
}
export default Home;
