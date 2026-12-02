import { useMemo, useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Filters, { EMPTY_FILTERS } from '../components/Filters.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import Pagination from '../components/Pagination.jsx';
import LoadState from '../components/LoadState.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useFavorites } from '../hooks/useFavorites.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { finalPriceOf } from '../utils/price.js';

const PAGE_SIZE = 6;

const SORTS = {
  default: { label: 'Сначала популярные', compare: null },
  'price-asc': { label: 'Сначала дешёвые', compare: (a, b) => finalPriceOf(a) - finalPriceOf(b) },
  'price-desc': { label: 'Сначала дорогие', compare: (a, b) => finalPriceOf(b) - finalPriceOf(a) },
  title: { label: 'По названию', compare: (a, b) => a.title.localeCompare(b.title, 'ru') },
  rating: { label: 'По рейтингу', compare: (a, b) => b.rating - a.rating },
};

function pluralGoods(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'товар';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товара';
  return 'товаров';
}

export default function CatalogPage() {
  useDocumentTitle('Каталог');
  const { products, loading, error, reload } = useProducts();
  const { ids: favoriteIds, count: favoritesCount } = useFavorites();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const from = filters.priceFrom ? Number(filters.priceFrom) : 0;
    const to = filters.priceTo ? Number(filters.priceTo) : Infinity;
    const list = products.filter((item) => {
      const price = finalPriceOf(item);
      if (filters.categories.length && !filters.categories.includes(item.category)) return false;
      if (price < from || price > to) return false;
      if (filters.onlyFavorites && !favoriteIds.includes(item.id)) return false;
      return true;
    });
    const { compare } = SORTS[sort];
    return compare ? [...list].sort(compare) : list;
  }, [products, filters, sort, favoriteIds]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const changeFilters = (next) => {
    setFilters(next);
    setPage(1);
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
          Смартфоны, ноутбуки, планшеты, наушники и аксессуары. Отберите товары по категории и цене,
          отсортируйте и добавьте понравившиеся в избранное.
        </p>
      </div>

      <div className="catalog-layout">
        <Filters filters={filters} onChange={changeFilters} favoritesCount={favoritesCount} />

        <section className="catalog-products" aria-labelledby="catalog-title">
          <div className="catalog-products__head">
            <div>
              <h2 className="catalog-products__title" id="catalog-title">Товары</h2>
              {!loading && !error && (
                <p className="catalog-products__count" role="status">
                  Найдено: {filtered.length} {pluralGoods(filtered.length)}
                </p>
              )}
            </div>
            <div className="catalog-toolbar">
              <label className="catalog-toolbar__label" htmlFor="catalog-sort">Сортировка</label>
              <select
                className="order-form__select"
                id="catalog-sort"
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
              >
                {Object.entries(SORTS).map(([value, { label }]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <LoadState loading={loading} error={error} onRetry={reload} />
          {!loading && !error && (visible.length ? (
            <>
              <ProductGrid items={visible} eagerCount={2} label="Список товаров" />
              <Pagination page={currentPage} pageCount={pageCount} onChange={changePage} />
            </>
          ) : (
            <div className="card empty-state">
              <h3>Ничего не нашлось</h3>
              <p>Попробуйте изменить условия отбора.</p>
              <button className="button button--primary" type="button" onClick={() => changeFilters(EMPTY_FILTERS)}>
                Сбросить фильтры
              </button>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
