import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import Website from './site/Website';
import { loadPage, resolvePath } from './site/routes';

export async function startReact() {
  const root = document.getElementById('root')!;
  const route = resolvePath(root.dataset.route || window.location.pathname);
  if (!root.dataset.prerendered && route.path !== window.location.pathname.replace(/\/+$/, '') && window.location.pathname !== '/') {
    window.history.replaceState(null, '', route.path + window.location.search + (route.hash || window.location.hash));
  }
  const Page = await loadPage(route.path);
  const prerendered = root.dataset.prerendered === 'true';
  const app = <StrictMode><Website path={route.path} Page={Page} prerendered={prerendered} /></StrictMode>;
  if (prerendered) hydrateRoot(root, app);
  else createRoot(root).render(app);
  if (import.meta.env.DEV) (await import('./site/metadata')).updateMetadata(route.path);
}

