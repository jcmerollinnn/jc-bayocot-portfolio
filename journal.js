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

import('./wall.js');
