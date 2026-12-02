import { useState } from 'react';
import { useCart } from '../hooks/useCart.jsx';
import { useToast } from './Toast.jsx';
import { getCartCount } from '../utils/cart.js';

// "В корзину": adds one piece and confirms with a toast.
// With a visible text (large=true on the product page) the text is the accessible name.
export default function CartButton({ item, large = false, className = '' }) {
  const { cart, addToCart } = useCart();
  const showToast = useToast();
  const [popping, setPopping] = useState(false);

  const handleClick = () => {
    addToCart(item.id);
    const inCart = cart.find((line) => line.id === item.id);
    const total = getCartCount(cart) + (inCart && inCart.qty >= 99 ? 0 : 1);
    setPopping(false);
    requestAnimationFrame(() => setPopping(true));
    showToast(`«${item.title}» в корзине · всего товаров: ${total}`);
  };

  const classes = ['button', 'button--primary', 'product-card__button'];
  if (large) classes.push('button--lg');
  if (popping) classes.push('is-popping');
  if (className) classes.push(className);

  return (
    <button
      className={classes.join(' ')}
      type="button"
      aria-label={large ? undefined : `В корзину: ${item.title}`}
      onClick={handleClick}
      onAnimationEnd={() => setPopping(false)}
    >
      <span className="ico ico-cart" aria-hidden="true" />
      В корзину
    </button>
  );
}
