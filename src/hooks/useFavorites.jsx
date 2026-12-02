import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Favorites are stored in localStorage under the same key as in the HTML version,
// so the list survives reloads. A context shares one list between the sidebar
// counter, product cards and the favorites page.
export const FAVORITES_KEY = 'orbita-shop-favorites';

function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY));
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(readFavorites);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    } catch {
      // without storage favorites live until reload
    }
  }, [ids]);

  // Another tab changed the list
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === FAVORITES_KEY) setIds(readFavorites());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const isFavorite = useCallback((id) => ids.includes(id), [ids]);

  // Returns the new state: true — added, false — removed
  const toggleFavorite = useCallback((id) => {
    const active = !ids.includes(id);
    setIds((prev) => (prev.includes(id) ? prev.filter((fav) => fav !== id) : [...prev, id]));
    return active;
  }, [ids]);

  const value = useMemo(
    () => ({ ids, count: ids.length, isFavorite, toggleFavorite }),
    [ids, isFavorite, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used inside <FavoritesProvider>');
  return context;
}
