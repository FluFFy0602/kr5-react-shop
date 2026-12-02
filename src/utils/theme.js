// Theme switching. The theme lives in the data-theme attribute on <html>
// (set before first paint by the inline script in index.html) and in
// localStorage; the toggle's label and icon react to the attribute via CSS,
// so no React state is needed.
export const THEME_KEY = 'orbita-theme';

const root = document.documentElement;

export function getTheme() {
  return root.dataset.theme === 'dark' ? 'dark' : 'light';
}

function applyToggle() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // without storage the theme lasts until reload
  }
}

// The point the new theme grows from: the toggle's centre if it is on screen
function revealPoint(el) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  let x = w / 2;
  let y = h / 2;
  const box = el?.getBoundingClientRect?.();
  if (box && box.width && box.right > 0 && box.left < w && box.bottom > 0 && box.top < h) {
    x = box.left + box.width / 2;
    y = box.top + box.height / 2;
  }
  return { x, y, r: Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) };
}

// Repeated presses are ignored while switching, otherwise the animation jumps
let switching = false;

export function toggleTheme(origin) {
  if (switching) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    applyToggle();
    return;
  }
  switching = true;

  // View Transitions API: the new theme is revealed as a growing circle (css/features.css)
  if (document.startViewTransition) {
    const p = revealPoint(origin || document.querySelector('[data-theme-toggle]'));
    root.style.setProperty('--reveal-x', `${p.x}px`);
    root.style.setProperty('--reveal-y', `${p.y}px`);
    root.style.setProperty('--reveal-r', `${Math.ceil(p.r)}px`);
    root.classList.add('theme-reveal');
    const done = () => {
      root.classList.remove('theme-reveal');
      switching = false;
    };
    document.startViewTransition(applyToggle).finished.then(done, done);
    return;
  }

  // Fallback: colours of every element cross-fade while switching
  root.classList.add('theme-switching');
  applyToggle();
  setTimeout(() => {
    root.classList.remove('theme-switching');
    switching = false;
  }, 700);
}
