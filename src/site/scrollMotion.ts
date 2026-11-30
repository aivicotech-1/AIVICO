const targets = [
  '.studio-footer-brand', '.studio-footer-links', '.studio-footer-contact',
  '.service-chapter-main', '.service-disclosure', '.support-service', '.service-close',
  '.workflow-canvas', '.journey-selector', '.journey-detail', '.planning-board', '.readiness-invitation',
  '.section-heading', '.problem-grid > *', '.service-card', '.project-card',
  '.process-line > a', '.plan-card', '.team-plan', '.why-grid > *', '.article-card',
  '.faq-list details', '.final-cta > *', '.leader-card', '.demo-intro', '.workflow-panel',
  '.related-project > *', '.technical', '.solution-grid > a', '.prose > section',
  '.lifecycle-grid > div', '.roi-panel', '.booking-card', '.supporting-services',
].join(',');

/** Progressive enhancement: content stays readable without an observer or motion. */
export function setupScrollMotion(root: ParentNode = document, deferIslands = false) {
    // Restore layout as the section's padding enters, then keep it rendered. This preserves
    // normal hover/focus overflow and remembered scroll geometry after visiting.
    const renderObserver = root === document && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('section-rendered'); renderObserver?.unobserve(entry.target);
      }
    }, { threshold: 0.01 }) : null;
    if (root === document) document.querySelectorAll('.home-page > section:not(.hero),.home-page + footer').forEach(element => renderObserver?.observe(element));
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const elements = Array.from(root.querySelectorAll<HTMLElement>(targets)).filter(element => !deferIslands || !element.closest('[data-home-island]'));
    let observer: IntersectionObserver | undefined;
    let sectionObserver: IntersectionObserver | undefined;
    const reveal = (element: HTMLElement) => {
      element.classList.remove('motion-pending');
      element.classList.add('motion-revealed');
      observer?.unobserve(element);
    };
    const configure = () => {
      observer?.disconnect();
      sectionObserver?.disconnect();
      elements.forEach(element => element.classList.remove('motion-pending'));
      if (preference.matches || !('IntersectionObserver' in window)) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) reveal(element);
        }
      }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
      // Let the observer calculate visibility asynchronously. Reading bounds for
      // every offscreen card forces the browser to lay out the entire homepage.
      const prepare = (element: HTMLElement) => {
        const siblings = Array.from(element.parentElement?.children || []);
        const position = siblings.filter(sibling => sibling.matches(targets)).indexOf(element);
        element.classList.add('motion-item');
        element.style.setProperty('--reveal-delay', `${Math.min(Math.max(position, 0), 3) * 70}ms`);
        if (element.classList.contains('motion-revealed')) {
          reveal(element);
        } else {
          element.classList.add('motion-pending');
          observer?.observe(element);
        }
      };
      // Prepare homepage reveals near the viewport, avoiding a burst of class
      // and inline-style mutations across the whole page during hydration.
      const sections = new Map<HTMLElement, HTMLElement[]>();
      for (const element of elements) {
        const section = element.closest<HTMLElement>('.home-page > section:not(.hero)');
        if (section) sections.set(section, [...(sections.get(section) || []), element]);
        else prepare(element);
      }
      sectionObserver = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          const section = entry.target as HTMLElement;
          sections.get(section)?.forEach(prepare);
          sectionObserver?.unobserve(section);
        }
      }, { rootMargin: '250px' });
      sections.forEach((_, section) => sectionObserver?.observe(section));
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('.motion-pending') : null;
      if (target) reveal(target);
    };
    configure();
    preference.addEventListener('change', configure);
    document.addEventListener('focusin', onFocus);
    return () => {
      renderObserver?.disconnect();
      observer?.disconnect();
      sectionObserver?.disconnect();
      preference.removeEventListener('change', configure);
      document.removeEventListener('focusin', onFocus);
      elements.forEach(element => element.classList.remove('motion-pending', 'motion-item', 'motion-revealed'));
    };
}
