const photos = [...document.querySelectorAll('.sheet figure')];

// Each row repeats once so its halfway point matches its starting frame.
const collage = document.querySelector('.collage');
// Additional photographs from JC’s public Unsplash portfolio.
const sources = [
  "https://images.unsplash.com/photo-1700408194697-bbb84bc2ce0e?auto=format&fit=crop&w=480&q=62",
  "https://images.unsplash.com/photo-1700408194900-801f26396f68?auto=format&fit=crop&w=480&q=62",
  "https://images.unsplash.com/photo-1663686837667-3537fbace30b?auto=format&fit=crop&w=480&q=62",
  "https://images.unsplash.com/photo-1659367527460-92759bf33263?auto=format&fit=crop&w=480&q=62",
  "https://images.unsplash.com/photo-1659367938294-b464bd562581?auto=format&fit=crop&w=480&q=62",
  "https://images.unsplash.com/photo-1659367683105-858b2ab610ca?auto=format&fit=crop&w=480&q=62",
  "https://images.unsplash.com/photo-1659367243995-c1457554907a?auto=format&fit=crop&w=480&q=62"
];
const sequences = [
  [0, 2, 1, 3],
  [5, 6, 4, 10, 9, 7],
  [8, 11, 12, 13]
];

for (const sequence of sequences) {
  const row = document.createElement('div');
  row.className = 'film-row';
  for (const index of sequence) {
    const frame = document.createElement('div');
    // Match the postcard's density choice so both views reuse one download.
    const card = photos[index];
    const image = card ? card.querySelector('img').cloneNode() : new Image();
    if (!card) image.src = sources[index - photos.length];
    image.loading = index === sequence[0] ? 'eager' : 'lazy';
    image.fetchPriority = index === sequence[0] ? 'auto' : 'low';
    image.decoding = 'async';
    image.alt = '';
    frame.append(image);
    row.append(frame);
  }
  row.append(...Array.from(row.children, frame => frame.cloneNode(true)));
  collage.append(row);
}

// Freeze the timeline offscreen and resume at the same frame on return.
const cover = document.querySelector('.cover');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    cover.classList.toggle('offscreen', !entry.isIntersecting);
  }, {rootMargin: '100px'});
  observer.observe(cover);
}

// Let the page move naturally. Only the front postcard changes on scroll.
const gallery = document.querySelector('#personal');
const tools = gallery.querySelector('.deck-tools');
const [grid, previous, next] = tools.querySelectorAll('button');
const position = tools.querySelector('.position');
const canStack = matchMedia('(min-height: 500px) and (prefers-reduced-motion: no-preference)');
let allVisible = false;
const dock = document.querySelector('.social.dock');
let manual = false;
let active = -1;
let pending = false;

function showPostcard(index) {
  if (index === active) return;
  active = index;
  photos.forEach((card, i) => {
    const depth = (i - index + photos.length) % photos.length;
    card.dataset.depth = depth;
    card.inert = depth !== 0;
  });
  position.textContent = (index + 1) + ' / ' + photos.length;
  previous.disabled = index === 0;
  next.disabled = index === photos.length - 1;
}

function syncDeck() {
  pending = false;
  // Keep the dock floating, moving it to the opposite edge only for a collision.
  const viewport = document.documentElement.clientHeight;
  const rect = gallery.getBoundingClientRect();
  if (rect.bottom <= 0 || rect.top >= viewport) {
    manual = false;
    dock.classList.remove('clear-tools');
    return;
  }
  const safeTop = viewport - parseFloat(getComputedStyle(dock).bottom) - dock.offsetHeight;
  const controls = tools.getBoundingClientRect();
  dock.classList.toggle('clear-tools', !tools.hidden &&
    controls.bottom > safeTop - 12 && controls.top < viewport + 8);

  if (!gallery.classList.contains('stacked')) return;

  if (manual || gallery.querySelector('figure:focus-within')) return;
  const progress = (viewport * .62 - rect.top) / (viewport * 1.08);
  showPostcard(Math.round(Math.max(0, Math.min(1, progress)) * (photos.length - 1)));
}

function layoutGallery() {
  const stacked = canStack.matches && !allVisible;
  gallery.classList.toggle('stacked', stacked);
  tools.hidden = !canStack.matches;
  grid.textContent = stacked ? 'View all' : 'Stack photos';
  for (const item of [position, previous, next]) item.hidden = !stacked;
  if (stacked && active < 0) showPostcard(0);
  if (!stacked) {
    manual = false;
    active = -1;
    photos.forEach(card => {
      card.inert = false;
      delete card.dataset.depth;
    });
  }
  syncDeck();
}

function goToCard(index) {
  if (index < 0 || index >= photos.length) return;
  manual = true;
  const focused = gallery.querySelector('figure:focus-within');
  showPostcard(index);
  if (focused) photos[index].querySelector('a').focus({ preventScroll: true });
}

grid.addEventListener('click', () => {
  allVisible = !allVisible;
  layoutGallery();
  gallery.scrollIntoView({behavior: 'instant'});
});
previous.addEventListener('click', () => goToCard(active - 1));
next.addEventListener('click', () => goToCard(active + 1));
gallery.addEventListener('keydown', event => {
  if (active < 0 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  goToCard(active + (event.key === 'ArrowLeft' ? -1 : 1));
});
window.addEventListener('scroll', () => {
  if (!pending) {
    pending = true;
    requestAnimationFrame(syncDeck);
  }
}, {passive:true});
canStack.addEventListener('change', layoutGallery);
window.addEventListener('resize', layoutGallery);
layoutGallery();
