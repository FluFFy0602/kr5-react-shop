import ProductList from './ProductList.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { clearRecentlyViewed, useRecentlyViewed } from '../hooks/useRecentlyViewed.js';

// "Вы недавно смотрели": up to 12 last opened products in a horizontal row.
// excludeId hides the product that is open right now.
export default function RecentlyViewed({ excludeId = '' }) {
  const ids = useRecentlyViewed();
  const { products } = useProducts();
  const items = ids
    .filter((id) => id !== excludeId)
    .map((id) => products.find((product) => product.id === id))
    .filter(Boolean);

  if (!items.length) return null;

  return (
    <section className="section recent" aria-labelledby="recent-title">
      <div className="section__head">
        <h2 id="recent-title">Вы недавно смотрели</h2>
        <button className="recent__clear" type="button" onClick={clearRecentlyViewed}>
          Очистить историю
        </button>
      </div>
      <ProductList items={items} label="Недавно просмотренные товары" />
    </section>
  );
}
