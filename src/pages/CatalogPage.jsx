import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import CatalogControls, { EMPTY_FILTERS } from '../components/CatalogControls.jsx';
import ProductList from '../components/ProductList.jsx';
import Pagination from '../components/Pagination.jsx';
import LoadState from '../components/LoadState.jsx';
import Select from '../components/Select.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useFavorites } from '../hooks/useFavorites.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { finalPriceOf } from '../utils/price.js';
import { plural } from '../utils/cart.js';

// 15 products → two pages: 9 + 6 (a 3 × 3 grid on desktop)
const PAGE_SIZE = 9;

const SORTS = {
  popular: { label: 'Сначала с высоким рейтингом', compare: (a, b) => b.rating - a.rating },
  'price-asc': { label: 'Сначала дешевле', compare: (a, b) => finalPriceOf(a) - finalPriceOf(b) },
  'price-desc': { label: 'Сначала дороже', compare: (a, b) => finalPriceOf(b) - finalPriceOf(a) },
  title: { label: 'По названию', compare: (a, b) => a.title.localeCompare(b.title, 'ru') },
};
const SORT_ITEMS = Object.entries(SORTS).map(([value, { label }]) => ({ value, label }));

// Search by title and description (short and full), case-insensitive, "ё" = "е";
// every word of the query must match
const normalize = (text) => text.toLowerCase().replace(/ё/g, 'е');

export function matchesQuery(item, query) {
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = normalize(`${item.title} ${item.category} ${item.short} ${item.description}`);
  return words.every((word) => haystack.includes(word));
}

export default function CatalogPage() {
  useDocumentTitle('Каталог');
  const { products, loading, error, reload } = useProducts();
  const { ids: favoriteIds, count: favoritesCount } = useFavorites();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState('popular');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const from = filters.priceFrom ? Number(filters.priceFrom) : 0;
    const to = filters.priceTo ? Number(filters.priceTo) : Infinity;
    return products
      .filter((item) => matchesQuery(item, query))
      .filter((item) => !filters.categories.length || filters.categories.includes(item.category))
      .filter((item) => {
        const price = finalPriceOf(item);
        return price >= from && price <= to;
      })
      .filter((item) => !filters.onlyFavorites || favoriteIds.includes(item.id))
      // Products in stock always come first
      .sort((a, b) => (b.isAvailable - a.isAvailable) || SORTS[sort].compare(a, b));
  }, [products, query, filters, sort, favoriteIds]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const changeFilters = (next) => {
    setFilters(next);
    setPage(1);
  };

  // Search runs on every keystroke; the query stays in the address (?q=) so the result can be shared
  const changeQuery = (value) => {
    setParams(value ? { q: value } : {}, { replace: true });
    setPage(1);
  };

  const resetAll = () => {
    changeFilters(EMPTY_FILTERS);
    changeQuery('');
  };

  const changePage = (next) => {
    setPage(next);
    document.getElementById('catalog-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'Каталог' }]} />
      <div className="page-head">
        <h1>Каталог товаров</h1>
        <p className="page-head__lead">
          Смартфоны, ноутбуки, планшеты, наушники и аксессуары. Найдите товар по названию,
          отберите по категории и цене, добавьте в корзину или избранное.
        </p>
      </div>

      <div className="catalog-layout">
        <CatalogControls filters={filters} onChange={changeFilters} favoritesCount={favoritesCount} />

        <section className="catalog-products" aria-labelledby="catalog-title">
          <div className="catalog-search" role="search">
            <label className="visually-hidden" htmlFor="catalog-search">Поиск по каталогу</label>
            <span className="ico ico-search" aria-hidden="true" />
            <input
              className="order-form__input catalog-search__input"
              id="catalog-search"
              name="q"
              type="search"
              placeholder="Поиск: Nova, наушники, ноутбук…"
              autoComplete="off"
              enterKeyHint="search"
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
            />
          </div>

          <div className="catalog-products__head">
            <div>
              <h2 className="catalog-products__title" id="catalog-title">Список товаров</h2>
              <p className="catalog-products__count" aria-live="polite">
                {loading || error
                  ? 'Загрузка товаров…'
                  : `Найдено: ${filtered.length} ${plural(filtered.length, 'товар', 'товара', 'товаров')}`}
              </p>
            </div>
            <div className="catalog-toolbar">
              <label className="catalog-toolbar__label" htmlFor="catalog-sort" id="catalog-sort-label">Сортировка</label>
              <Select
                id="catalog-sort"
                value={sort}
                inline
                items={SORT_ITEMS}
                onChange={(next) => {
                  setSort(next);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <LoadState loading={loading} error={error} onRetry={reload} />
          {!loading && !error && (visible.length ? (
            <>
              <ProductList items={visible} eagerCount={2} label="Список товаров" />
              <Pagination page={currentPage} pageCount={pageCount} onChange={changePage} />
            </>
          ) : (
            <div className="card empty-state">
              <h3>Ничего не нашлось</h3>
              <p>
                {query ? `По запросу «${query}» товаров нет. ` : ''}
                Попробуйте изменить условия отбора.
              </p>
              <button className="button button--primary" type="button" onClick={resetAll}>
                Сбросить поиск и фильтры
              </button>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
