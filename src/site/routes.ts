import type { ComponentType } from 'react';
import { projects, services } from './content';

export function resolvePath(pathname: string) {
  const requested = pathname.replace(/\/+$/, '').replace(/^\/en(?=\/|$)/, '') || '/';
  const service = services.find(item => requested === '/services/' + item.slug);
  const project = projects.find(item => requested === '/products/' + item.slug);
  return { path: service ? '/services' : project ? '/case-studies/' + project.slug : requested === '/products' ? '/case-studies' : requested, hash: service ? '#' + service.slug : '' };
}

// Load only the current page before rendering/hydrating. No empty Suspense shell.
export const pageModules = {
  home: () => import('./HomePage'),
  playbook: () => import('./PlaybookPage'),
  enquiry: () => import('./CompanyEnquiryPage'),
  booking: () => import('./BookingPage'),
  leadership: () => import('./LeadershipPage'),
  services: () => import('./ServicesPage').then(module => ({ default: module.ServicesPage })),
  readiness: () => import('./ReadinessQuiz').then(module => ({ default: module.ReadinessQuiz })),
  blog: () => import('./BlogPage'),
  info: () => import('./InfoPage'),
};
export function pageKey(path: string): keyof typeof pageModules {
  if (path === '/') return 'home';
  if (path === '/blog/ai-workflow-playbook') return 'playbook';
  if (path === '/company/careers' || path === '/company/partners') return 'enquiry';
  if (path === '/book') return 'booking';
  if (path === '/leadership' || path === '/company') return 'leadership';
  if (path === '/services') return 'services';
  if (path === '/ai-check') return 'readiness';
  if (path === '/blog' || path.startsWith('/blog/')) return 'blog';
  return 'info';
}
export async function loadPage(path: string): Promise<ComponentType<{ path: string }>> {
  return (await pageModules[pageKey(path)]()).default;
}
