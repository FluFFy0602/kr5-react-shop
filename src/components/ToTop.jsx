import { useScrollProgress } from '../hooks/useScrollProgress.js';

// "Back to top" button with a ring that fills as the page is scrolled
export default function ToTop() {
  const { y, progress } = useScrollProgress();
  const visible = y > 400;

  const scrollTop = () => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  return (
    <button
      className={`to-top${visible ? ' is-visible' : ''}`}
      type="button"
      aria-label="Наверх"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      onClick={scrollTop}
    >
      <svg className="to-top-ring" viewBox="0 0 52 52" aria-hidden="true">
        <circle className="to-top-track" cx="26" cy="26" r="24" pathLength="100" />
        <circle
          className="to-top-fill"
          cx="26"
          cy="26"
          r="24"
          pathLength="100"
          style={{ strokeDashoffset: 100 - progress * 100 }}
        />
      </svg>
      <span className="ico ico-chevrons-up" aria-hidden="true" />
    </button>
  );
}
