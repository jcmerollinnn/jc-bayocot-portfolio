(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'jc:appearance';
  let mode = 'system';
  try {
    const saved = localStorage.getItem(key);
    if (['dark', 'light'].includes(saved)) mode = saved;
  } catch { /* Private browsing can block storage. */ }

  function resolve() {
    return mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
  }

  function apply() {
    root.dataset.theme = resolve();
    const logo = document.querySelector('.setmaker picture source');
    if (logo) logo.media = resolve() === 'dark' ? 'all' : 'not all';
    for (const button of document.querySelectorAll('.themes button')) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    }
  }

  let current;
  function change(button, event) {
    mode = button.dataset.mode;
    try { localStorage.setItem(key, mode); } catch { /* Session only. */ }
    if (resolve() === root.dataset.theme || reduced.matches ||
        !document.startViewTransition || !CSS.registerProperty) {
      apply();
      return;
    }

    // Cover the farthest corner, including the feathered edge.
    const rect = button.getBoundingClientRect();
    const x = event.detail ? event.clientX : rect.left + rect.width / 2;
    const y = event.detail ? event.clientY : rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    current?.skipTransition();
    root.style.setProperty('--reveal-origin', x + 'px ' + y + 'px');
    root.style.setProperty('--reveal-end', Math.ceil(radius + 200) + 'px');
    current = document.startViewTransition(apply);
    current.ready.catch(() => {}); // Rapid clicks can skip an earlier snapshot.
  }

  reduced.addEventListener('change', () => current?.skipTransition());
  apply();
  system.addEventListener('change', () => { if (mode === 'system') apply(); });
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    for (const button of document.querySelectorAll('.themes button')) {
      button.addEventListener('click', event => change(button, event));
    }
  });
})();
