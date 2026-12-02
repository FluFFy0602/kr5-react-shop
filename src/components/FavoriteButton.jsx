import { useState } from 'react';
import { useFavorites } from '../hooks/useFavorites.jsx';
import { useToast } from './Toast.jsx';

// Heart toggle. On a card it is an icon button with aria-label;
// on the product page (withText) the visible text is the accessible name.
export default function FavoriteButton({ item, withText = false }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const showToast = useToast();
  const [popping, setPopping] = useState(false);
  const active = isFavorite(item.id);

  const handleClick = (event) => {
    event.preventDefault();
    const nowActive = toggleFavorite(item.id);
    setPopping(false);
    requestAnimationFrame(() => setPopping(true));
    showToast(nowActive ? `«${item.title}» — в избранном` : `«${item.title}» убран из избранного`);
  };

  return (
    <button
      type="button"
      className={`fav-button${popping ? ' is-popping' : ''}`}
      aria-pressed={active}
      aria-label={withText ? undefined : `${active ? 'Убрать из избранного' : 'Добавить в избранное'}: ${item.title}`}
      onClick={handleClick}
      onAnimationEnd={() => setPopping(false)}
    >
      <span className="ico ico-heart" aria-hidden="true" />
      {withText && <span className="fav-button__text">{active ? 'В избранном' : 'В избранное'}</span>}
    </button>
  );
}
