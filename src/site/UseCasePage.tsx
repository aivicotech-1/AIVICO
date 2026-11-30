import { PageHero, FinalCTA } from './PageParts';
import { useCases } from './useCases';

export function UseCasePage({ useCase }: { useCase: typeof useCases[number] }) {
  return <><PageHero label={`Solutions / ${useCase.name}`} title={useCase.title} text={useCase.description} />
    <section className="section container">
      <div className="problem-grid">{useCase.needs.map(need => <h2 className="use-case-need" key={need}>{need}</h2>)}</div>
      <div className="technical"><h2>How the workflow connects</h2><ol className="service-flow" aria-label={`${useCase.name}: conceptual workflow`}>{useCase.steps.map(step => <li key={step}>{step}</li>)}</ol><p className="small muted">Conceptual workflow. The detailed design is agreed during scoping.</p></div>
      <details className="service-disclosure"><summary>For technical teams</summary><div className="service-detail-content"><p>{useCase.technical}</p><a href={`/services#${useCase.service}`} className="text-link">Explore the service</a></div></details>
      <div className="technical"><h2>A focused place to start</h2><p>{useCase.discuss}</p><p><a href="/how-we-work#launch" className="text-link">Launch: a 2–4 week proof of value</a></p><p className="small muted">Fixed price, with the amount and scope agreed before the engagement.</p></div>
      <a href={`/solutions/${useCase.solution}`} className="text-link">More workflows for this team</a>
    </section><FinalCTA /></>;
}
