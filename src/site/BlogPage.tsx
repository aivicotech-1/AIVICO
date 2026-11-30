import { BlogIndex } from './Blog';
import { BlogArticle } from './BlogArticle';
import { articles } from './articles';
import { PageHero } from './PageParts';
export default function BlogPage({ path }: { path: string }) {
  if (path === '/blog') return <BlogIndex />;
  const article = articles.find(item => path === '/blog/' + item.slug);
  return article ? <BlogArticle article={article} /> : <PageHero label="Page not found" title="Let’s get you back on track." text="This page is not available. You can explore our services or return to the homepage." action={false} />;
}
