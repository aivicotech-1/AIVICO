import { company, projects, services, solutions } from './content';
import { articles } from './articles';
import { useCases } from './useCases';
export const pagePaths = ["/company/careers", "/company/partners", '/', '/book', '/services', '/solutions', '/case-studies', '/how-we-work', '/leadership', '/company', '/security', '/privacy', '/ai-check', '/blog', '/blog/ai-workflow-playbook', ...useCases.map(item=>'/solutions/'+item.slug), ...projects.map(p=>'/case-studies/'+p.slug), ...solutions.map(s=>'/solutions/'+s.slug), ...articles.map(a=>'/blog/'+a.slug)];
export function pageMetadata(path: string) {
    const project = projects.find(p => path.endsWith(`/${p.slug}`));
    const article = articles.find(item => path === '/blog/' + item.slug);
    const titles: Record<string, string> = {"/company/careers": "Careers enquiry", "/company/partners": "Partner enquiry",  '/': 'AI that runs your business', '/book': 'Book a strategy call', '/services': 'Applied-AI services', '/solutions': 'AI solutions for your team', '/products': 'Products & Labs', '/case-studies': 'Projects', '/how-we-work': 'How we work', '/leadership': 'Leadership', '/company': 'Leadership', '/security': 'Security & AI governance', '/privacy': 'Privacy', '/ai-check': 'Free AI readiness check', '/blog': 'Practical AI guides', '/blog/ai-workflow-playbook': 'AI workflow planning playbook' };
    const useCase = useCases.find(item => path === '/solutions/' + item.slug);
    const solution = solutions.find(s => path === `/solutions/${s.slug}`);
    const title = useCase?.title || article?.title || project?.name || solution?.title || titles[path] || 'Page not found';
    const description = useCase?.description || article?.description || project?.description || solution?.problem || 'AIVICO Tech designs, builds and runs production AI agents, automations and AI-native products. Start with a focused 2–4 week proof of value.';
    const schema = (article ? { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: article.title, description: article.description, url: 'https://aivico.com/blog/' + article.slug, publisher: { '@type': 'Organization', name: company.name }, mainEntityOfPage: 'https://aivico.com/blog/' + article.slug } : { '@context': 'https://schema.org', '@type': path === '/services' ? 'CollectionPage' : 'Organization', ...(path === '/services' ? { name: title, description, hasPart: services.map(service => ({ '@type': 'Service', name: service.name, description: service.summary, url: 'https://aivico.com/services#' + service.slug, provider: { '@type': 'Organization', name: company.name } })) } : { name: company.name, url: 'https://aivico.com', email: company.email, telephone: company.phone, address: { '@type': 'PostalAddress', streetAddress: company.address, addressLocality: 'Lahore', addressCountry: 'PK' } }) });
    return { title: title + ' | AIVICO Tech', description, canonical: 'https://aivico.com' + (path === '/' ? '/' : path), schema, article: Boolean(article), notFound: title === 'Page not found' };

}
export function updateMetadata(path: string) {
  const meta = pageMetadata(path);
  document.title = meta.title;
  for (const [selector, attribute, value] of [
    ['meta[name="description"]', 'content', meta.description],
    ['meta[property="og:title"]', 'content', meta.title],
    ['meta[property="og:description"]', 'content', meta.description],
    ['link[rel="canonical"]', 'href', meta.canonical],
  ]) document.querySelector(selector)?.setAttribute(attribute, value);
  const json = document.getElementById('page-schema') || document.createElement('script');
  json.id = 'page-schema'; json.setAttribute('type','application/ld+json'); json.textContent = JSON.stringify(meta.schema);
  if (!json.isConnected) document.head.appendChild(json);
}
