const photos = [...document.querySelectorAll('.sheet figure')];

// Each row repeats once so its halfway point matches its starting frame.
const collage = document.querySelector('.collage');
// Additional photographs from JC’s public Unsplash portfolio.
const sources = [
  ...photos.map(card => card.querySelector('img').src),
  "https://images.unsplash.com/photo-1700408194697-bbb84bc2ce0e?auto=format&fit=crop&w=800&q=78",
  "https://images.unsplash.com/photo-1700408194900-801f26396f68?auto=format&fit=crop&w=800&q=78",
  "https://images.unsplash.com/photo-1663686837667-3537fbace30b?auto=format&fit=crop&w=800&q=78",
  "https://images.unsplash.com/photo-1659367527460-92759bf33263?auto=format&fit=crop&w=800&q=78",
  "https://images.unsplash.com/photo-1659367938294-b464bd562581?auto=format&fit=crop&w=800&q=78",
  "https://images.unsplash.com/photo-1659367683105-858b2ab610ca?auto=format&fit=crop&w=800&q=78",
  "https://images.unsplash.com/photo-1659367243995-c1457554907a?auto=format&fit=crop&w=800&q=78"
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
    const image = new Image();
    image.src = sources[index];
    image.decoding = 'async';
    image.alt = '';
    image.loading = 'eager';
    frame.append(image);
    row.append(frame);
  }
  row.append(...Array.from(row.children, frame => frame.cloneNode(true)));
  collage.append(row);
}

// Move the stack more slowly than the page without pinning it in place.
const gallery = document.querySelector('#personal');
const tools = gallery.querySelector('.deck-tools');
const [grid, previous, next] = tools.querySelectorAll('button');
const position = tools.querySelector('.position');
const canStack = matchMedia('(min-height: 500px) and (prefers-reduced-motion: no-preference)');
let allVisible = false;
const stack = gallery.querySelector('.gallery');
let step = 0;
let lead = 0;
let travel = 0;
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
  if (!step) return;
  const distance = lead - gallery.getBoundingClientRect().top;
  const progress = Math.max(0, Math.min(1, distance / (step * (photos.length - 1))));
  stack.style.transform = 'translateY(' + (progress * travel) + 'px)';
  showPostcard(Math.max(0, Math.min(photos.length - 1, Math.round(distance / step))));
}

function layoutGallery() {
  const stacked = canStack.matches && !allVisible;
  gallery.classList.toggle('stacked', stacked);
  tools.hidden = !canStack.matches;
  grid.textContent = stacked ? 'View all' : 'Stack photos';
  for (const item of [position, previous, next]) item.hidden = !stacked;
  if (stacked) {
    const height = stack.offsetHeight;
    step = Math.round(height * .16);
    lead = Math.round(height * .12);
    travel = (photos.length - 1) * step - 2 * lead;
    gallery.style.setProperty('--travel', travel + 'px');
    gallery.style.scrollMarginTop = lead + 'px';
    syncDeck();
  } else {
    stack.style.transform = '';
    gallery.style.scrollMarginTop = '';
    step = 0;
    active = -1;
    photos.forEach(card => {
      card.inert = false;
      delete card.dataset.depth;
    });
  }
}

function goToCard(index) {
  if (!step || index < 0 || index >= photos.length) return;
  window.scrollTo({top: scrollY + gallery.getBoundingClientRect().top - lead + index * step, behavior: 'smooth'});
}

grid.addEventListener('click', () => {
  allVisible = !allVisible;
  layoutGallery();
  gallery.scrollIntoView({behavior: 'instant'});
});
previous.addEventListener('click', () => goToCard(active - 1));
next.addEventListener('click', () => goToCard(active + 1));
gallery.addEventListener('keydown', event => {
  if (!step || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  goToCard(active + (event.key === 'ArrowLeft' ? -1 : 1));
});
window.addEventListener('scroll', () => {
  if (step && !pending) {
    pending = true;
    requestAnimationFrame(syncDeck);
  }
}, {passive:true});
canStack.addEventListener('change', layoutGallery);
window.addEventListener('resize', layoutGallery);
layoutGallery();
