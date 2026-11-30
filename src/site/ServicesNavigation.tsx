import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { services } from './content';
import './services-navigation.css';

export function ServicesNavigation({ mobile = false, current = false, onNavigate }: { mobile?: boolean; current?: boolean; onNavigate?: () => void }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (disclosure.current?.open && event.target instanceof Node && !disclosure.current.contains(event.target)) disclosure.current.open = false;
    };
    const closeOnResize = () => { if (disclosure.current) disclosure.current.open = false; };
    document.addEventListener('pointerdown', closeOutside);
    window.addEventListener('resize', closeOnResize);
    return () => { document.removeEventListener('pointerdown', closeOutside); window.removeEventListener('resize', closeOnResize); };
  }, []);

  const navigate = () => { if (disclosure.current) disclosure.current.open = false; onNavigate?.(); };

  return <details className={mobile ? 'mobile-service-disclosure' : 'services-menu'} ref={disclosure}
    onKeyDown={event => {
      if (event.key === 'Escape' && disclosure.current?.open) {
        event.preventDefault(); event.stopPropagation(); disclosure.current.open = false; trigger.current?.focus();
      }
    }}
    onBlur={event => {
      if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}>
    <summary ref={trigger} className={current ? 'active' : undefined}>Services <ChevronDown size={15} aria-hidden="true" /></summary>
    <div className={mobile ? 'mobile-service-panel' : 'mega-menu service-navigation-panel'}>
      <div><span className="eyebrow">What we build</span>{services.slice(0, 4).map(service => <a href={`/services#${service.slug}`} key={service.slug} onClick={navigate}><strong>{service.name}</strong><span>{service.summary}</span></a>)}</div>
      <div><span className="eyebrow">Strategy &amp; ongoing support</span>{services.slice(4).map(service => <a href={`/services#${service.slug}`} key={service.slug} onClick={navigate}>{service.name}</a>)}<a className="text-link" href="/services" aria-current={current ? 'page' : undefined} onClick={navigate}>Explore all services</a></div>
    </div>
  </details>;
}
