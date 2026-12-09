import { useSyncExternalStore } from 'react';

// History of recently viewed products: ids, newest first, at most RECENT_LIMIT.
// A tiny external store over localStorage: every component that shows the
// history re-renders when a product page adds an id, and other tabs stay in sync.
export const RECENT_KEY = 'orbita-recently-viewed';
export const RECENT_LIMIT = 12;

const NONE = [];
const listeners = new Set();
let cache = null;

function read() {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY));
    cache = Array.isArray(saved) ? saved.filter((id) => typeof id === 'string').slice(0, RECENT_LIMIT) : NONE;
  } catch {
    cache = NONE;
  }
  return cache;
}

function write(next) {
  cache = next;
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // without storage the history lives until reload
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key !== RECENT_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

// Moves the product to the front; the oldest one drops out after RECENT_LIMIT
export function addRecentlyViewed(id) {
  const current = read();
  if (current[0] === id) return;
  write([id, ...current.filter((item) => item !== id)].slice(0, RECENT_LIMIT));
}

export function clearRecentlyViewed() {
  write(NONE);
}

export function useRecentlyViewed() {
  return useSyncExternalStore(subscribe, read, () => NONE);
}
