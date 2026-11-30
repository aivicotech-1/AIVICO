import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import artwork from '../images/optimized/studio-companion-display.webp';

const Scene = lazy(() => import('./StudioCompanionScene').then(module => ({ default: module.StudioCompanion })));

// Keep the existing reserved artwork footprint; download the renderer only
// when the footer approaches the viewport, including direct footer links.
export function StudioCompanion() {
  const placeholder = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setNearby(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setNearby(true); observer.disconnect(); }
    }, { rootMargin: '600px' });
    if (placeholder.current) observer.observe(placeholder.current);
    return () => observer.disconnect();
  }, []);
  const fallback = <div className="studio-footer-scene" ref={placeholder}><span className="studio-scene-light" aria-hidden="true" /><img src={artwork} alt="" width="1312" height="1199" loading="lazy" decoding="async" /><canvas className="studio-companion-motion" aria-hidden="true" /></div>;
  return nearby ? <Suspense fallback={fallback}><Scene /></Suspense> : fallback;
}
