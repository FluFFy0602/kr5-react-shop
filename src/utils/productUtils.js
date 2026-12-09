// Address of the product page: /catalog/:productId (see the routes in App.jsx).
export function productPath(productId) {
  return `/catalog/${encodeURIComponent(productId)}`;
}
