// Price and status helpers (ported from js/main.js of the HTML version).

export function formatPrice(price) {
  return `${Math.round(price).toLocaleString('ru-RU')} руб.`;
}

export function calculateDiscount(price, discountPercent) {
  return (price * discountPercent) / 100;
}

export function calculateFinalPrice(price, discountPercent) {
  return price - calculateDiscount(price, discountPercent);
}

export function getProductStatus(item) {
  return item.isAvailable ? 'В наличии' : 'Нет в наличии';
}

export function createProductSummary(item) {
  const finalPrice = calculateFinalPrice(item.price, item.discountPercent);
  return `${item.title} — ${formatPrice(finalPrice)}, ${getProductStatus(item).toLowerCase()}.`;
}

// A "good deal": in stock with a discount of at least 10 % or a rating above 4.7
export function isGoodDeal(item) {
  return item.isAvailable && (item.discountPercent >= 10 || item.rating > 4.7);
}

export function finalPriceOf(item) {
  return calculateFinalPrice(item.price, item.discountPercent);
}

export function formatRating(rating) {
  return String(rating).replace('.', ',');
}
