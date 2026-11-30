import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { VisualKind } from './HairlineFigure';
export type { VisualKind } from './HairlineFigure';

const HairlineFigure = lazy(() => import('./HairlineFigure'));

/** Mount near the viewport; Hairline sleeps offscreen and honours reduced motion. */
export function Visual({ kind, label, caption, animate = false }: { kind: VisualKind; label: string; caption?: string; animate?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(animate);
  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update(); preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setReady(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setReady(true); observer.disconnect(); }
    }, { rootMargin: '250px' });
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  return <figure className="engineering-visual" ref={root}>
    <div className="figure-stage">{ready && <Suspense fallback={<div role="img" aria-label={label} />}><HairlineFigure kind={kind} label={label} play={playing && !reducedMotion} /></Suspense>}</div>
    {(caption || animate) && <figcaption><span>{caption}</span>{animate && !reducedMotion && <button type="button" onClick={() => setPlaying(value => !value)} aria-label={`${playing ? 'Pause' : 'Play'} ${label.toLowerCase()} animation`}>{playing ? 'Pause motion' : 'Play motion'}</button>}</figcaption>}
  </figure>;
}

// Each placement has its own figure; no generic illustration is repeated.
export const homeServiceVisuals: VisualKind[] = ['terminal', 'router', 'patch', 'phone'];
export const serviceVisuals: VisualKind[] = ['cabinet', 'hub', 'relay', 'laptop'];
export const homeProjectVisuals: VisualKind[] = ['riffle', 'query', 'drawer'];
export const projectIndexVisuals: VisualKind[] = ['keyboard', 'dish', 'lockers'];
export const projectDetailVisuals: VisualKind[] = ['loupe', 'stack', 'vault'];
export const solutionVisuals: VisualKind[] = ['branches', 'plot', 'format', 'rebuild', 'settle'];
export const solutionDetailVisuals: VisualKind[] = ['elevator', 'turntable', 'sieve', 'plug', 'basket'];
