import { useCallback, useEffect, useState } from 'react';
import { getProductById, getProducts } from '../api/productsApi.js';

// Runs an API call in useEffect and keeps loading / error state.
// reload() repeats the request (the "Повторить" button in LoadState).
// The state remembers which arguments (key) it belongs to: right after the arguments
// change (another product opened) the old result is not shown even for one render.
function useApiRequest(request, emptyValue, deps) {
  const key = JSON.stringify(deps);
  const [state, setState] = useState({ key, data: emptyValue, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    request()
      .then((data) => {
        if (!cancelled) setState({ key, data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ key, data: emptyValue, loading: false, error });
      });
    return () => {
      cancelled = true;
    };
  }, [key, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const { data, loading, error } = state.key === key ? state : { data: emptyValue, loading: true, error: null };
  return { data, loading, error, reload };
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
