import { useCallback, useEffect, useState } from 'react';

// Products are loaded from public/products.json. The request is shared:
// every component that calls useProducts() reuses one promise, so the
// sidebar search, catalog and product page do not fetch the file again.
let cache = null;

function loadProducts() {
  if (!cache) {
    cache = fetch(`${import.meta.env.BASE_URL}products.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Некорректный формат данных');
        return data;
      })
      .catch((error) => {
        cache = null; // allow a retry
        throw error;
      });
  }
  return cache;
}

export function useProducts() {
  const [state, setState] = useState({ products: [], loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    loadProducts()
      .then((products) => {
        if (!cancelled) setState({ products, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ products: [], loading: false, error });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, reload };
}

export const CATEGORIES = ['Смартфоны', 'Ноутбуки', 'Планшеты', 'Наушники', 'Аксессуары'];
