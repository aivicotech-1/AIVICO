import { serializeFaqSchema, type FaqItem } from './serviceFaqs';

export function FaqSchema({ items }: { items: readonly FaqItem[] }) {
  if (!items.length) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeFaqSchema(items) }} />;
}
