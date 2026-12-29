const strip = document.querySelector('.screens');
const frames = [...strip.children];
const controls = document.createElement('div');
controls.className = 'controls';
controls.innerHTML = '<button type="button" aria-label="Previous screenshot">←</button><span aria-live="polite"></span><button type="button" aria-label="Next screenshot">→</button>';
strip.after(controls);
const [previous, caption, next] = controls.children;
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

function current() {
  return Math.max(0, Math.min(frames.length - 1, Math.round(strip.scrollLeft / strip.clientWidth)));
}
function update() {
  const index = current();
  const text = (index + 1) + ' / ' + frames.length + ' · ' + frames[index].firstElementChild.alt;
  if (caption.textContent !== text) caption.textContent = text;
}
function move(step) {
  const index = (current() + step + frames.length) % frames.length;
  strip.scrollTo({ left: index * strip.clientWidth, behavior: motion.matches ? 'smooth' : 'instant' });
}
previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
strip.addEventListener('scroll', update, { passive: true });
update();
