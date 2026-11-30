import { setupScrollMotion } from './scrollMotion';
import { setupHeroVideo } from './videoController';

function setupNavigation() {
  const header = document.querySelector<HTMLElement>('.site-header')!;
  const brand = header.querySelector('.brand')!;
  const themeButton = header.querySelector<HTMLButtonElement>('.theme-toggle')!;
  const menuButton = header.querySelector<HTMLButtonElement>('.menu-toggle')!;
  const dialog = document.querySelector<HTMLDialogElement>('#mobile-navigation')!;
  const disclosures = [...document.querySelectorAll<HTMLDetailsElement>('.services-menu,.mobile-service-disclosure')];
  const updateThemeLabel = () => themeButton.setAttribute('aria-label', `Switch to ${document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'} mode`);
  updateThemeLabel();
  themeButton.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('aivico-theme', theme); } catch { /* Optional persistence. */ }
    updateThemeLabel();
  });
  let scrolled: boolean | undefined, frame = 0;
  const updateScroll = () => {
    frame = 0; const next = scrollY > 32;
    if (next === scrolled) return;
    scrolled = next; header.classList.toggle('is-scrolled', next); brand.classList.toggle('brand-on-hero', !next);
  };
  updateScroll();
  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(updateScroll); }, { passive: true });
  menuButton.addEventListener('click', () => { dialog.showModal(); document.body.style.overflow = 'hidden'; menuButton.setAttribute('aria-expanded', 'true'); });
  dialog.querySelector<HTMLButtonElement>('[aria-label="Close navigation"]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; menuButton.setAttribute('aria-expanded', 'false'); menuButton.focus(); });
  dialog.addEventListener('click', event => { if (event.target === dialog || (event.target instanceof Element && event.target.closest('a[href]'))) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),summary,[tabindex]')].filter(element => element.tabIndex >= 0 && element.getClientRects().length);
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  });
  addEventListener('resize', () => { if (innerWidth > 1120 && dialog.open) dialog.close(); disclosures.forEach(element => { element.open = false; }); });
  document.addEventListener('pointerdown', event => disclosures.forEach(element => { if (element.open && event.target instanceof Node && !element.contains(event.target)) element.open = false; }));
  for (const element of disclosures) {
    element.addEventListener('keydown', event => { if (event.key === 'Escape' && element.open) { event.preventDefault(); event.stopPropagation(); element.open = false; element.querySelector('summary')?.focus(); } });
    element.addEventListener('focusout', event => { if (event.relatedTarget instanceof Node && !element.contains(event.relatedTarget)) element.open = false; });
    element.addEventListener('click', event => { if (event.target instanceof Element && event.target.closest('a')) element.open = false; });
  }
}

function setupIslands() {
  const pending = new Map<HTMLElement, Promise<void>>();
  const activate = (element: HTMLElement) => {
    if (pending.has(element)) return pending.get(element)!;
    const task = import('./homeIslandClient').then(module => module.hydrateIsland(element)).then(() => { element.dataset.hydrated = 'true'; setupScrollMotion(element); }).catch(error => { pending.delete(element); console.error('Unable to initialize section', error); throw error; });
    pending.set(element, task); return task;
  };
  const observe = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      const element = (entry.target as HTMLElement).closest<HTMLElement>('[data-home-island]')!;
      void activate(element).catch(() => {}); observe.unobserve(entry.target);
    }
  }, { rootMargin: '100px' });
  document.querySelectorAll<HTMLElement>('[data-home-island]').forEach(element => {
    // The first example's controls are below its static introduction. Do not
    // initialize the entire lower page merely because its heading is nearby.
    observe.observe(element.querySelector('.agent-demo-workspace') || element);
  });
  const owner = (target: EventTarget | null) => target instanceof Element ? target.closest<HTMLElement>('[data-home-island]') : null;
  for (const type of ['pointerover', 'pointerdown', 'focusin']) document.addEventListener(type, event => {
    const element = owner(event.target); if (element && !element.dataset.hydrated) void activate(element).catch(() => {});
  }, { capture: true, passive: true });
  // Preserve an unusually early click or keystroke on a slow connection. No
  // overlay/spinner replaces the existing controls while their code loads.
  document.addEventListener('click', event => {
    const element = owner(event.target);
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button') : null;
    if (!element || element.dataset.hydrated || !button) return;
    event.preventDefault(); event.stopImmediatePropagation();
    void activate(element).then(() => { if (button.isConnected && !button.disabled) button.click(); }).catch(() => {});
  }, true);
  document.addEventListener('input', event => {
    const element = owner(event.target); const input = event.target;
    if (!element || element.dataset.hydrated || !(input instanceof HTMLInputElement)) return;
    const value = input.value; event.stopImmediatePropagation();
    void activate(element).then(() => {
      input.value = '';
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }).catch(() => {});
  }, true);
  if (location.hash) {
    try {
      const hash = location.hash;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      const element = owner(target);
      // Native fragment scrolling can precede font resolution and hydration.
      // Re-align once those finish, unless the visitor has already moved away.
      let interrupted = false;
      const cancel = () => { interrupted = true; };
      const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
      events.forEach(type => addEventListener(type, cancel, { once: true, passive: true }));
      void Promise.all([document.fonts.ready, element ? activate(element) : Promise.resolve()]).then(() => {
        requestAnimationFrame(() => {
          events.forEach(type => removeEventListener(type, cancel));
          if (!interrupted && location.hash === hash) target?.scrollIntoView({ behavior: 'instant' });
        });
      }).catch(() => events.forEach(type => removeEventListener(type, cancel)));
    } catch { /* Malformed fragment. */ }
  }
}

export function startHome() {
  setupNavigation();
  setupHeroVideo(document.querySelector<HTMLElement>('.hero')!);
  setupScrollMotion(document, true);
  setupIslands();
}
