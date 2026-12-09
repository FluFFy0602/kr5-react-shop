import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useModalDialog } from '../hooks/useModalDialog.js';
import { useProducts } from '../hooks/useProducts.js';
import { finalPriceOf, formatPrice } from '../utils/price.js';
import { productPath } from '../utils/productUtils.js';

export const PAGES = [
  { to: '/', title: 'Главная', sub: 'Преимущества, популярные товары, вопросы', icon: 'home' },
  { to: '/catalog', title: 'Каталог', sub: 'Все товары с фильтрами и сортировкой', icon: 'grid' },
  { to: '/favorites', title: 'Избранное', sub: 'Отложенные товары', icon: 'heart' },
  { to: '/cart', title: 'Корзина', sub: 'Выбранные товары, сумма и оформление заказа', icon: 'cart', keys: 'покупки заказ cart basket' },
  { to: '/order', title: 'Оформить заявку', sub: 'Форма заказа товара', icon: 'clipboard' },
  { to: '/about', title: 'О магазине', sub: 'Кто мы, как получить заказ, принципы', icon: 'info' },
  { to: '/contacts', title: 'Контакты', sub: 'Телефон, почта, карта пункта выдачи, обратная связь', icon: 'phone', keys: 'карта адрес map' },
];

const normalize = (text) => text.toLowerCase().replace(/ё/g, 'е');

// Wraps the first match in <mark> — React escapes the text, no innerHTML
function Highlight({ text, query }) {
  const index = query ? normalize(text).indexOf(normalize(query)) : -1;
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  );
}

// Command palette over pages and products: Ctrl/⌘+K or "/" opens it,
// arrows move the selection, Enter opens the item, Esc closes.
export default function QuickSearch({ open, onClose }) {
  const ref = useModalDialog(open, onClose);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const navigate = useNavigate();
  const { products } = useProducts();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const groups = useMemo(() => {
    const q = normalize(query.trim());
    const match = (...fields) => !q || fields.some((field) => normalize(field).includes(q));
    const pages = PAGES.filter((page) => match(page.title, page.sub, page.keys || '')).map((page) => ({ ...page, key: `page-${page.to}` }));
    const items = products
      .filter((item) => match(item.title, item.category, item.short))
      .slice(0, q ? 20 : 6)
      .map((item) => ({
        key: `product-${item.id}`,
        to: productPath(item.id),
        title: item.title,
        sub: `${item.category} · ${formatPrice(finalPriceOf(item))}${item.isAvailable ? '' : ' · нет в наличии'}`,
        product: item,
      }));
    return [
      { name: 'Страницы', items: pages },
      { name: q ? 'Товары' : 'Популярные товары', items },
    ].filter((group) => group.items.length);
  }, [query, products]);

  const flat = groups.flatMap((group) => group.items);
  const current = Math.min(active, Math.max(flat.length - 1, 0));

  useEffect(() => {
    listRef.current?.querySelector('.pal-item.is-active')?.scrollIntoView({ block: 'nearest' });
  }, [current]);

  const go = (item) => {
    if (!item) return;
    onClose();
    navigate(item.to);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((current + 1) % Math.max(flat.length, 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current - 1 + flat.length) % Math.max(flat.length, 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(flat[current]);
    }
  };

  let index = -1;
  return (
    <dialog ref={ref} className="fx-dialog" aria-label="Быстрый поиск">
      <div className="pal-search">
        <span className="ico ico-search" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="pal-list"
          aria-autocomplete="list"
          aria-activedescendant={flat[current] ? `pal-${flat[current].key}` : undefined}
          aria-label="Поиск по страницам и товарам"
          placeholder="Найти товар или страницу…"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={handleKeyDown}
        />
        <kbd>Esc</kbd>
      </div>

      {flat.length ? (
        <ul className="pal-list" id="pal-list" role="listbox" aria-label="Результаты" ref={listRef}>
          {groups.map((group) => (
            <li key={group.name} role="presentation">
              <div className="pal-group" role="presentation">{group.name}</div>
              <ul role="group" aria-label={group.name} style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                {group.items.map((item) => {
                  index += 1;
                  const itemIndex = index;
                  const isActive = itemIndex === current;
                  return (
                    <li
                      key={item.key}
                      id={`pal-${item.key}`}
                      role="option"
                      aria-selected={isActive}
                      className={`pal-item${isActive ? ' is-active' : ''}`}
                      onMouseMove={() => setActive(itemIndex)}
                      onClick={() => go(item)}
                    >
                      <span className="pal-ico" aria-hidden="true">
                        {item.product ? (
                          <img src={`images/products/${item.product.id}-480.jpg`} alt="" width="36" height="36" loading="lazy" />
                        ) : (
                          <span className={`ico ico-${item.icon}`} />
                        )}
                      </span>
                      <span className="pal-text">
                        <span className="pal-title"><Highlight text={item.title} query={query.trim()} /></span>
                        <span className="pal-sub">{item.sub}</span>
                      </span>
                      <span className="pal-enter ico ico-enter" aria-hidden="true" />
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pal-empty" role="status">Ничего не нашлось по запросу «{query}»</p>
      )}

      <div className="pal-foot" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> выбор</span>
        <span><kbd>Enter</kbd> открыть</span>
        <span><kbd>Esc</kbd> закрыть</span>
      </div>
    </dialog>
  );
}
