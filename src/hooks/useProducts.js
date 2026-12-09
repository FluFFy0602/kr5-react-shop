import { useCallback, useEffect, useState } from 'react';
import { getProductById, getProducts } from '../api/productsApi.js';

// Runs an API call in useEffect and keeps loading / error state.
// reload() repeats the request (the "Повторить" button in LoadState).
function useApiRequest(request, emptyValue, deps) {
  const [state, setState] = useState({ data: emptyValue, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    request()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ data: emptyValue, loading: false, error });
      });
    return () => {
      cancelled = true;
    };
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, reload };
}

const NO_PRODUCTS = [];

// All products: { products, loading, error, reload }.
export function useProducts() {
  const { data, ...rest } = useApiRequest(getProducts, NO_PRODUCTS, []);
  return { products: data, ...rest };
}

// One product by id: { product, loading, error, reload }; product is null if not found.
export function useProduct(productId) {
  const { data, ...rest } = useApiRequest(() => getProductById(productId), null, [productId]);
  return { product: data, ...rest };
}

export const CATEGORIES = ['Смартфоны', 'Ноутбуки', 'Планшеты', 'Наушники', 'Аксессуары'];
