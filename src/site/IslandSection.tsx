import type { HTMLAttributes, ReactNode } from 'react';

// The server emits the existing semantic element. A client island hydrates its
// contents directly, without adding wrappers or changing the page's layout.
export function IslandSection({ embedded = false, tag: Tag = 'section', children, ...attributes }: HTMLAttributes<HTMLElement> & { embedded?: boolean; tag?: 'section' | 'footer'; children: ReactNode }) {
  return embedded ? <>{children}</> : <Tag {...attributes}>{children}</Tag>;
}
