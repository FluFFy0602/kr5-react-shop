// API layer: the only module that knows where product data comes from.
// Components and hooks call getProducts() / getProductById() and never fetch directly.
//
// Today the data source is public/products.json. When a backend appears, set
// VITE_API_URL (see .env.example) and the same functions will request
//   GET {VITE_API_URL}/products
//   GET {VITE_API_URL}/products/:productId
// without any changes in components.

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

const PRODUCTS_URL = API_URL ? `${API_URL}/products` : `${import.meta.env.BASE_URL}products.json`;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// GET a JSON resource. With allowNotFound a 404 resolves to null instead of an error.
async function requestJson(url, { allowNotFound = false } = {}) {
  let response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch {
    throw new ApiError('Нет связи с сервером', 0);
  }
  if (allowNotFound && response.status === 404) return null;
  if (!response.ok) throw new ApiError(`Ошибка загрузки: HTTP ${response.status}`, response.status);
  return response.json();
}

function assertProductList(data) {
  if (!Array.isArray(data)) throw new ApiError('Некорректный формат данных', 200);
  return data;
}

// One request for the whole app: the sidebar search, catalog, cart and product page
// share this promise instead of downloading the list again.
let productsRequest = null;

export function getProducts() {
  if (!productsRequest) {
    productsRequest = requestJson(PRODUCTS_URL)
      .then(assertProductList)
      .catch((error) => {
        productsRequest = null; // let the next call retry
        throw error;
      });
  }
  return productsRequest;
}

// Resolves to the product or null when there is no product with this id.
// A number is also accepted: "1" is the first product of the catalog, so the
// addresses /catalog/1 and /catalog/999 from the assignment work with text ids.
export async function getProductById(productId) {
  if (API_URL) {
    return requestJson(`${API_URL}/products/${encodeURIComponent(productId)}`, { allowNotFound: true });
  }
  const products = await getProducts();
  if (/^\d+$/.test(productId)) return products[Number(productId) - 1] ?? null;
  return products.find((product) => product.id === productId) ?? null;
}
