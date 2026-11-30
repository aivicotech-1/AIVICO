import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import Website from './site/Website';
import { loadPage, pageKey } from './site/routes';
import { pageMetadata, pagePaths } from './site/metadata';

export { pagePaths, pageKey };
export async function render(path: string) {
  const Page = await loadPage(path);
  return { html: renderToString(<StrictMode><Website path={path} Page={Page} prerendered /></StrictMode>), metadata: pageMetadata(path) };
}
