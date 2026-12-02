import { toggleTheme } from '../utils/theme.js';

// Label and icon depend only on data-theme on <html> (see style.css),
// so the button does not need React state and never shows a stale label.
export default function ThemeToggle({ className = 'rail-button' }) {
  return (
    <button
      className={className}
      type="button"
      data-theme-toggle=""
      onClick={(event) => toggleTheme(event.currentTarget)}
    >
      <span className="ico ico-theme-light" aria-hidden="true" />
      <span className="ico ico-theme-dark" aria-hidden="true" />
      <span className="theme-label--light">Тёмная тема</span>
      <span className="theme-label--dark">Светлая тема</span>
      <kbd aria-hidden="true">T</kbd>
    </button>
  );
}
