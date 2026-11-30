import { useLayoutEffect } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { AgentDemo } from './AgentDemo';
import { WorkflowShowcase, DeliveryJourney, PlanningTools } from './HomeSections';
import { ServicesSection, ProjectsSection } from './HomePage';
import { StudioFooter } from './Footer';
import { Logo } from './Brand';

function Committed({ done }: { done: () => void }) {
  useLayoutEffect(done, [done]);
  return null;
}

export function hydrateIsland(element: HTMLElement) {
  const components = {
    AgentDemo: <AgentDemo embedded />, WorkflowShowcase: <WorkflowShowcase embedded />,
    DeliveryJourney: <DeliveryJourney embedded />, PlanningTools: <PlanningTools embedded />,
    Services: <ServicesSection embedded />, Projects: <ProjectsSection embedded />,
    Footer: <StudioFooter embedded logo={<Logo />} />,
  };
  const name = element.dataset.homeIsland as keyof typeof components;
  if (!components[name]) return Promise.reject(new Error('Unknown homepage island: ' + name));
  return new Promise<void>(resolve => {
    hydrateRoot(element, <>{components[name]}<Committed done={resolve} /></>);
  });
}
