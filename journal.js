const photos = [...document.querySelectorAll('.sheet figure')];

// Each row repeats once so its halfway point matches its starting frame.
const collage = document.querySelector('.collage');
const sequences = [
  [0, 2, 1, 3],
  [5, 6, 4],
  [3, 1, 0, 2]
];

for (const sequence of sequences) {
  const row = document.createElement('div');
  row.className = 'film-row';
  for (const index of sequence) {
    const frame = document.createElement('div');
    const image = photos[index].querySelector('img').cloneNode();
    image.alt = '';
    image.loading = 'eager';
    frame.append(image);
    row.append(frame);
  }
  row.append(...Array.from(row.children, frame => frame.cloneNode(true)));
  collage.append(row);
}

// The sticky gallery consumes one short scroll per photograph.
const gallery = document.querySelector('#personal');
const tools = gallery.querySelector('.deck-tools');
const [grid, previous, next] = tools.querySelectorAll('button');
const position = tools.querySelector('.position');
const canStack = matchMedia('(min-height: 500px) and (prefers-reduced-motion: no-preference)');
let allVisible = false;
let step = 0;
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
  const distance = -gallery.getBoundingClientRect().top;
  showPostcard(Math.max(0, Math.min(photos.length - 1, Math.round(distance / step))));
}

function layoutGallery() {
  const stacked = canStack.matches && !allVisible;
  gallery.classList.toggle('stacked', stacked);
  tools.hidden = !canStack.matches;
  grid.textContent = stacked ? 'View all' : 'Stack photos';
  for (const item of [position, previous, next]) item.hidden = !stacked;
  if (stacked) {
    step = Math.min(280, Math.round(gallery.querySelector('.gallery').offsetHeight * .38));
    gallery.style.setProperty('--travel', (photos.length - 1) * step + 'px');
    syncDeck();
  } else {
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
  window.scrollTo({top: scrollY + gallery.getBoundingClientRect().top + index * step, behavior: 'smooth'});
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
