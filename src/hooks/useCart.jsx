import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CART_KEY, CART_MAX_QTY, getCartCount, readCart } from '../utils/cart.js';
import { useProducts } from './useProducts.js';

// Cart state shared by the sidebar counter, "В корзину" buttons and the cart page.
// Stored in localStorage under the same key as in the HTML version.
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(readCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // without storage the cart lasts until reload
    }
  }, [cart]);

  // Drop lines whose product no longer exists in the catalog
  const { products } = useProducts();
  useEffect(() => {
    if (!products.length) return;
    setCart((prev) => {
      const known = prev.filter((line) => products.some((item) => item.id === line.id));
      return known.length === prev.length ? prev : known;
    });
  }, [products, cart]);

  // Another tab changed the cart
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === CART_KEY) setCart(readCart());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addToCart = useCallback((id, qty = 1) => {
    setCart((prev) => {
      const entry = prev.find((line) => line.id === id);
      if (!entry) return [...prev, { id, qty: Math.min(qty, CART_MAX_QTY) }];
      return prev.map((line) => (line.id === id ? { id, qty: Math.min(line.qty + qty, CART_MAX_QTY) } : line));
    });
  }, []);

  // qty <= 0 removes the line
  const setQty = useCallback((id, qty) => {
    setCart((prev) => (qty > 0
      ? prev.map((line) => (line.id === id ? { id, qty: Math.min(qty, CART_MAX_QTY) } : line))
      : prev.filter((line) => line.id !== id)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const value = useMemo(() => ({
    cart,
    count: getCartCount(cart),
    addToCart,
    setQty,
    clearCart,
  }), [cart, addToCart, setQty, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside <CartProvider>');
  return context;
}
