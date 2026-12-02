import { calculateFinalPrice } from './price.js';

// The cart is an array of { id, qty }. Prices always come from the product list,
// so a tampered localStorage value cannot change what the customer pays.
export const CART_KEY = 'orbita-shop-cart';
export const CART_MAX_QTY = 99;

export function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((entry) => entry && typeof entry.id === 'string' && Number.isInteger(entry.qty) && entry.qty > 0)
      .map((entry) => ({ id: entry.id, qty: Math.min(entry.qty, CART_MAX_QTY) }));
  } catch {
    return [];
  }
}

export function getCartCount(cart) {
  return cart.reduce((sum, line) => sum + line.qty, 0);
}

// Totals via reduce: full price, final price and the saving from discounts
export function getCartTotals(lines) {
  return lines.reduce((totals, { item, qty }) => {
    const full = item.price * qty;
    const final = calculateFinalPrice(item.price, item.discountPercent) * qty;
    return { full: totals.full + full, total: totals.total + final, saving: totals.saving + full - final };
  }, { full: 0, total: 0, saving: 0 });
}

export function plural(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
