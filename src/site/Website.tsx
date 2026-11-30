import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { CallButton } from './PageParts';
import { useScrollMotion } from './useScrollMotion';
import { StudioFooter } from './Footer';
import { ServicesNavigation } from './ServicesNavigation';
import './refinements.css';
import './visuals.css';
import './brief-completion.css';

import { Logo } from './Brand';
function Header({ path, theme, toggleTheme }: { path: string; theme: string; toggleTheme: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const trapNavigationFocus = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), summary, [tabindex]'))
      .filter(element => element.tabIndex >= 0 && element.getClientRects().length > 0);
    const first = controls[0]; const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };
  const nav = [['Solutions', '/solutions'], ['Projects', '/case-studies'], ['How we work', '/how-we-work'], ['Blog', '/blog'], ['Leadership', '/leadership']];
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 32);
    const resize = () => { if (window.innerWidth > 1120) setOpen(false); };
    scroll(); window.addEventListener('scroll', scroll, { passive: true }); window.addEventListener('resize', resize);
    return () => { window.removeEventListener('scroll', scroll); window.removeEventListener('resize', resize); };
  }, []);
  useEffect(() => {
    if (open) { dialog.current?.showModal(); document.body.style.overflow = 'hidden'; }
    else { dialog.current?.close(); document.body.style.overflow = ''; }
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <header className={`site-header ${scrolled || path !== '/' ? 'is-scrolled' : ''}`}>
      <div className="header-inner">
        <div className="logo-pill"><Logo hero={path === '/' && !scrolled} /></div>
        <nav className="desktop-nav" aria-label="Main navigation">
          <ServicesNavigation current={path === '/services'} />
          {nav.map(([name, href]) => <a key={href} href={href} className={path.startsWith(href) ? 'active' : ''} aria-current={path.startsWith(href) ? 'page' : undefined}>{name}</a>)}
        </nav>
        <div className="header-actions"><button className="icon-button theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}><Sun className="theme-icon-dark" size={18} /><Moon className="theme-icon-light" size={18} /></button><CallButton className="header-cta">Book a call</CallButton><button ref={menuButton} className="icon-button menu-toggle" aria-label="Open navigation" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(true)}><Menu size={21} /></button></div>
      </div>
    </header>
    <dialog ref={dialog} id="mobile-navigation" className="mobile-menu" aria-label="Site navigation" onKeyDown={trapNavigationFocus} onCancel={() => setOpen(false)} onClose={() => { setOpen(false); menuButton.current?.focus(); }} onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="mobile-sheet"><div className="mobile-menu-top"><Logo /><button className="icon-button" aria-label="Close navigation" onClick={() => setOpen(false)}><X /></button></div><nav aria-label="Mobile navigation"><a href="/">Home</a><ServicesNavigation mobile current={path === "/services"} onNavigate={() => setOpen(false)} />{nav.map(([name, href]) => <a href={href} key={href}>{name}</a>)}</nav><CallButton /></div>
    </dialog>
  </>;
}

export default function Website({ path, Page, prerendered = false }: { path: string; Page: ComponentType<{path: string}>; prerendered?: boolean }) {
  // Hydration starts with the server snapshot. CSS selects the right logo and icon immediately.
  const [theme, setTheme] = useState(() => prerendered ? 'dark' : document.documentElement.dataset.theme || 'dark');
  useScrollMotion();
  useEffect(() => { setTheme(document.documentElement.dataset.theme || 'dark'); }, []);
  const toggleTheme = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next; setTheme(next);
    try { localStorage.setItem('aivico-theme', next); } catch { /* Storage can be disabled. */ }
  };
  useEffect(() => {
    if (!window.location.hash) return;
    const hash = window.location.hash;
    let frame: number | undefined;
    try { const id = decodeURIComponent(hash.slice(1)); frame = requestAnimationFrame(() => { if (window.location.hash === hash) document.getElementById(id)?.scrollIntoView(); }); } catch { /* Ignore malformed incoming anchors. */ }
    return () => { if (frame !== undefined) cancelAnimationFrame(frame); };
  }, []);
  return <><Header path={path} theme={theme} toggleTheme={toggleTheme} /><main id="main" className={path === '/' ? 'home-page' : undefined} tabIndex={-1}><Page path={path} /></main><StudioFooter logo={<Logo />} /></>;
}
