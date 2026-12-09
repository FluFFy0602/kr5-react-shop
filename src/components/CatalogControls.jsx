import { useState } from 'react';
import { CATEGORIES } from '../hooks/useProducts.js';

export const EMPTY_FILTERS = { categories: [], priceFrom: '', priceTo: '', onlyFavorites: false };

// Catalog filters: categories, price range, "only favorites".
// On phones the panel is collapsed behind a toggle button; from 1024px it is always open.
export default function CatalogControls({ filters, onChange, favoritesCount }) {
  const [open, setOpen] = useState(false);

  const toggleCategory = (category) => {
    const categories = filters.categories.includes(category)
      ? filters.categories.filter((c) => c !== category)
      : [...filters.categories, category];
    onChange({ ...filters, categories });
  };

  const setPrice = (name) => (event) => {
    const value = event.target.value.replace(/\D/g, '');
    onChange({ ...filters, [name]: value });
  };

  return (
    <aside className="catalog-filters card" aria-labelledby="filters-title">
      <button
        className="catalog-filters__toggle"
        type="button"
        aria-expanded={open}
        aria-controls="filters-body"
        onClick={() => setOpen((v) => !v)}
      >
        Фильтры
      </button>
      <h2 className="catalog-filters__title" id="filters-title">Фильтры</h2>

      <div className="catalog-filters__body" id="filters-body" hidden={!open}>
        <form className="filters-form" onSubmit={(e) => e.preventDefault()}>
          <fieldset className="filters-form__group">
            <legend className="filters-form__legend">Категория</legend>
            {CATEGORIES.map((category) => (
              <label className="filters-form__check" key={category}>
                <input
                  type="checkbox"
                  name="category"
                  value={category}
                  checked={filters.categories.includes(category)}
                  onChange={() => toggleCategory(category)}
                />
                {category}
              </label>
            ))}
          </fieldset>

          <fieldset className="filters-form__group">
            <legend className="filters-form__legend">Цена, руб.</legend>
            <div className="filters-form__range">
              <div>
                <label className="filters-form__label" htmlFor="price-from">от</label>
                <input
                  className="filters-form__input"
                  id="price-from"
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={filters.priceFrom}
                  onChange={setPrice('priceFrom')}
                />
              </div>
              <div>
                <label className="filters-form__label" htmlFor="price-to">до</label>
                <input
                  className="filters-form__input"
                  id="price-to"
                  type="text"
                  inputMode="numeric"
                  placeholder="100000"
                  value={filters.priceTo}
                  onChange={setPrice('priceTo')}
                />
              </div>
            </div>
          </fieldset>

          <label className="filters-form__check">
            <input
              type="checkbox"
              checked={filters.onlyFavorites}
              onChange={(e) => onChange({ ...filters, onlyFavorites: e.target.checked })}
            />
            Только избранное{favoritesCount > 0 ? ` (${favoritesCount})` : ''}
          </label>

          <button className="button button--secondary" type="button" onClick={() => onChange(EMPTY_FILTERS)}>
            Сбросить фильтры
          </button>
        </form>
      </div>
    </aside>
  );
}
