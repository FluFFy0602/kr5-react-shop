import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import ProductList from '../components/ProductList.jsx';
import LoadState from '../components/LoadState.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useFavorites } from '../hooks/useFavorites.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { finalPriceOf, formatPrice } from '../utils/price.js';

export default function FavoritesPage() {
  useDocumentTitle('Избранное');
  const { products, loading, error, reload } = useProducts();
  const { ids } = useFavorites();
  // Keep the order in which items were added
  const items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const total = items.filter((item) => item.isAvailable).reduce((sum, item) => sum + finalPriceOf(item), 0);

  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'Избранное' }]} />
      <div className="page-head">
        <h1>Избранное</h1>
        <p className="page-head__lead">Товары, которые вы отметили сердечком. Список хранится в этом браузере.</p>
      </div>

      <LoadState loading={loading} error={error} onRetry={reload} />
      {!loading && !error && (items.length ? (
        <section className="section catalog-products" aria-labelledby="fav-title">
          <div className="section__head favorites-head">
            <h2 id="fav-title" className="catalog-products__title">
              {items.length} в избранном
            </h2>
            <p className="catalog-products__count">Сумма товаров в наличии: {formatPrice(total)}</p>
          </div>
          <ProductList items={items} label="Избранные товары" />
        </section>
      ) : (
        <div className="card empty-state">
          <h2>В избранном пока пусто</h2>
          <p>Нажмите на сердечко в карточке товара, чтобы отложить его.</p>
          <Link className="button button--primary" to="/catalog">Перейти в каталог</Link>
        </div>
      ))}
    </>
  );
}
