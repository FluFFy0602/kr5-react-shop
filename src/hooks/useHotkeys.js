import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toggleTheme } from '../utils/theme.js';

// "G then letter" routes. event.code is the physical key, so shortcuts
// also work with the Russian layout (where KeyG types "п").
const GO_TO = {
  KeyH: '/',
  KeyC: '/catalog',
  KeyF: '/favorites',
  KeyB: '/cart',
  KeyO: '/order',
  KeyA: '/about',
  KeyK: '/contacts',
};

function isTyping(target) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function useHotkeys({ openSearch, openHelp }) {
  const navigate = useNavigate();
  const waitingForG = useRef(0);

  useEffect(() => {
    const handleKeyDown = (event) => {
      // Ctrl/⌘ + K works everywhere, even inside inputs
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.code === 'KeyK') {
        event.preventDefault();
        openSearch();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (isTyping(event.target) || document.querySelector('dialog[open]')) return;

      if (waitingForG.current && GO_TO[event.code]) {
        event.preventDefault();
        clearTimeout(waitingForG.current);
        waitingForG.current = 0;
        navigate(GO_TO[event.code]);
        return;
      }

      if ((event.code === 'Slash' && event.shiftKey) || event.key === '?') {
        event.preventDefault();
        openHelp();
      } else if (event.code === 'Slash' || event.key === '/') {
        event.preventDefault();
        openSearch();
      } else if (event.code === 'KeyT' && !event.shiftKey) {
        toggleTheme();
      } else if (event.code === 'KeyG' && !event.shiftKey) {
        clearTimeout(waitingForG.current);
        waitingForG.current = setTimeout(() => {
          waitingForG.current = 0;
        }, 1200);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      clearTimeout(waitingForG.current);
    };
  }, [navigate, openSearch, openHelp]);
}
