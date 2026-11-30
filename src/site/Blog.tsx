import { articleSummaries as articles } from './articleSummaries';
import './resources.css';
import './blog.css';

export function ArticleArt({ kind }: { kind: typeof articles[number]['art'] }) {
  return <div className={`article-art article-art-${kind}`} aria-hidden="true"><svg viewBox="0 0 480 230" fill="none">
    {kind === 'focus' ? <><circle cx="240" cy="115" r="82" /><circle cx="240" cy="115" r="54" /><circle cx="240" cy="115" r="25" /><path d="M50 115H157M323 115H430M240 15V32M240 198V215" /><circle className="art-fill" cx="240" cy="115" r="7" /><rect x="46" y="101" width="28" height="28" rx="7" /><rect x="406" y="101" width="28" height="28" rx="7" /></>
      : kind === 'scope' ? <><path d="M105 155L240 202L375 155L240 108Z" /><path d="M105 114L240 161L375 114L240 67Z" /><path className="art-tint" d="M105 73L240 120L375 73L240 26Z" /><path d="M105 73V155M375 73V155M240 120V202" strokeDasharray="4 6" /><circle className="art-fill" cx="240" cy="73" r="7" /></>
      : <><path d="M98 115H382" strokeDasharray="5 7" /><rect x="40" y="77" width="90" height="76" rx="18" /><path d="M67 115L80 128L103 102" /><rect x="195" y="62" width="90" height="106" rx="18" /><path d="M217 115H263M240 92V138" /><rect className="art-tint" x="350" y="77" width="90" height="76" rx="18" /><path d="M375 115L389 128L414 102" /><circle cx="240" cy="31" r="7" /><path d="M240 38V62" /></>}
  </svg></div>;
}

export function BlogCards() {
  return <div className="guide-grid">{articles.map(article => <article className="guide-card" key={article.slug}><a href={`/blog/${article.slug}`} className="guide-card-link"><ArticleArt kind={article.art} /><div className="guide-card-copy"><div className="guide-meta"><span>{article.category}</span><span>{article.readingTime}</span></div><h3>{article.title}</h3><p>{article.description}</p><span className="text-link">Read the guide</span></div></a></article>)}</div>;
}

export function BlogPreview() {
  return <section className="section container blog-preview"><div className="section-heading"><div><span className="eyebrow">From the blog</span><h2>Before the first build.</h2><p>Practical guides for planning, scoping and delivering useful AI.</p></div><a href="/blog" className="text-link">Explore the blog</a></div><BlogCards /></section>;
}

export function BlogIndex() {
  return <div className="container blog-page"><header className="resource-intro"><span className="eyebrow">AIVICO Tech · Blog</span><h1>Make the next decision clearer.</h1><p>Practical reading on AI projects: where to start, what to budget for and how to move beyond a demo.</p></header><BlogCards /><section className="blog-tool"><div><span className="eyebrow">Put it into practice</span><h2>How ready is your workflow?</h2><p>Answer ten questions and get a short, personalised readiness report.</p><a className="text-link" href="/blog/ai-workflow-playbook">Get the workflow planning playbook</a></div><a href="/ai-check" className="button">Take the free AI check</a></section></div>;
}

