/** Shared lightweight controller for the same hero in React and static HTML. */
export function setupHeroVideo(section: HTMLElement) {
  const video = section.querySelector('video')!;
  const button = section.querySelector<HTMLButtonElement>('.hero-bottom-line > button')!;
  const icon = button.querySelector('svg')!;
  const playIcon = icon.innerHTML;
  const label = button.querySelector('span')!;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  let inView = true, ready = false, requested = false, manualPause = false;
  let idle: number | undefined, timer: number | undefined;
  const load = () => {
    if (video.getAttribute('src')) return;
    const size = matchMedia('(max-width:760px)').matches ? '720' : '1080';
    const format = video.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4';
    video.src = `/videos/hero-${size}.${format}`;
  };
  const display = () => {
    const playing = !video.paused && !video.error;
    button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} background video`);
    label.textContent = `${playing ? 'Pause' : 'Play'} motion`;
    icon.innerHTML = playing ? '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>' : playIcon;
    icon.setAttribute('class', `lucide lucide-${playing ? 'pause' : 'play'}`);
    if (playing) button.style.display = '';
  };
  const play = () => { load(); void video.play().catch(display); };
  const update = () => {
    requested = ready && inView && !document.hidden && !manualPause && !preference.matches && !connection?.saveData;
    if (requested) play(); else video.pause();
  };
  const toggle = () => {
    if (!video.paused) { manualPause = true; requested = false; video.pause(); }
    else { manualPause = false; requested = true; play(); }
  };
  const error = () => {
    if (video.getAttribute('src')?.endsWith('.webm')) {
      video.src = video.getAttribute('src')!.replace(/\.webm$/, '.mp4');
      if (requested && !document.hidden && !manualPause) void video.play().catch(() => { button.style.display = 'none'; });
    } else button.style.display = 'none';
  };
  const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); }, { threshold: .05 });
  observer.observe(video);
  const frame = requestAnimationFrame(() => {
    const start = () => { ready = true; update(); };
    if ('requestIdleCallback' in window) idle = window.requestIdleCallback(start, { timeout: 500 });
    else timer = globalThis.setTimeout(start, 0);
  });
  button.addEventListener('click', toggle);
  video.addEventListener('play', display); video.addEventListener('pause', display); video.addEventListener('error', error);
  document.addEventListener('visibilitychange', update); preference.addEventListener('change', update);
  return () => {
    requested = false; cancelAnimationFrame(frame);
    if (idle !== undefined) cancelIdleCallback(idle); if (timer !== undefined) clearTimeout(timer);
    observer.disconnect(); video.pause(); button.removeEventListener('click', toggle);
    video.removeEventListener('play', display); video.removeEventListener('pause', display); video.removeEventListener('error', error);
    document.removeEventListener('visibilitychange', update); preference.removeEventListener('change', update);
  };
}
