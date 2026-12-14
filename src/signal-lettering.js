const word = document.querySelector('.signal-lettering');
const header = document.querySelector('.site-header');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

if (word && header && !reducedMotion.matches && 'IntersectionObserver' in window && 'ResizeObserver' in window) {
  let intersection;
  let measuredHeader = -1;
  let finished = false;

  function stop() {
    finished = true;
    intersection?.disconnect();
    headerSize.disconnect();
    reducedMotion.removeEventListener('change', useStaticLettering);
  }

  function useStaticLettering(event) {
    if (!event.matches) return;
    word.removeAttribute('data-lettering');
    stop();
  }

  function observe() {
    const headerHeight = Math.ceil(header.getBoundingClientRect().bottom);
    if (finished || headerHeight === measuredHeader) return;
    measuredHeader = headerHeight;
    intersection?.disconnect();
    const observer = new IntersectionObserver(([entry]) => {
      if (finished || observer !== intersection || entry.intersectionRatio < 1) return;
      word.dataset.lettering = 'writing';
      stop();
    }, { threshold: 1, rootMargin: `-${headerHeight}px 0px 0px` });
    intersection = observer;
    observer.observe(word);
  }

  const headerSize = new ResizeObserver(observe);
  word.dataset.lettering = 'waiting';
  headerSize.observe(header);
  reducedMotion.addEventListener('change', useStaticLettering);
  observe();
}
