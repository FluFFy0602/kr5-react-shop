import { useScrollProgress } from '../hooks/useScrollProgress.js';

// Thin reading-progress bar under the top bar (on desktop — at the top of the content)
export default function ReadProgress() {
  const { progress } = useScrollProgress();
  return (
    <div
      className={`read-progress${progress <= 0 ? ' is-hidden' : ''}`}
      style={{ transform: `scaleX(${progress})` }}
      aria-hidden="true"
    />
  );
}
