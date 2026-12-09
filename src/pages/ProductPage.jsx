import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import RecentlyViewed from '../components/RecentlyViewed.jsx';
import { addRecentlyViewed } from '../hooks/useRecentlyViewed.js';
import { productPath } from '../utils/productUtils.js';
import ProductPicture from '../components/ProductPicture.jsx';
import FavoriteButton from '../components/FavoriteButton.jsx';
import CartButton from '../components/CartButton.jsx';
import Rating from '../components/Rating.jsx';
import LoadState from '../components/LoadState.jsx';
import { useOrderDialog } from '../components/OrderDialog.jsx';
import { useProduct } from '../hooks/useProducts.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { calculateDiscount, finalPriceOf, formatPrice, getProductStatus } from '../utils/price.js';

// Route /catalog/:productId — the product is loaded through productsApi.getProductById().
export default function ProductPage() {
  const { productId } = useParams();
  const { product: item, loading, error, reload } = useProduct(productId);
  const openOrder = useOrderDialog();
  useDocumentTitle(item ? item.title : loading ? 'Товар' : 'Товар не найден');

  // Every opened product goes to the "recently viewed" history
  useEffect(() => {
    if (item) addRecentlyViewed(item.id);
  }, [item]);

  if (loading || error) {
    return <LoadState loading={loading} error={error} onRetry={reload} />;
  }

  if (!item) {
    return (
      <section className="card product-not-found">
        <h1>Товар не найден</h1>
        <p>Такого товара нет в каталоге. Возможно, ссылка устарела.</p>
        <Link className="button button--primary" to="/catalog">Вернуться в каталог</Link>
      </section>
    );
  }

  // /catalog/1 found the product by its number: show it under its own address
  if (/^\d+$/.test(productId) && item.id !== productId) {
    return <Navigate to={productPath(item.id)} replace />;
  }

  const hasDiscount = item.discountPercent > 0;

  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { to: '/catalog', label: 'Каталог' }, { label: item.title }]} />

      <article className="product-page">
        <div className="product-page__media">
          <ProductPicture
            item={item}
            className="product-page__image"
            sizes="(min-width: 1024px) 560px, (min-width: 768px) 50vw, calc(100vw - 32px)"
            eager
            large
          />
        </div>

        <div className="product-page__info">
          <div className="product-page__meta">
            <span className="tag">{item.category}</span>
            <Rating value={item.rating} />
            <span className={`tag ${item.isAvailable ? 'tag--success' : 'tag--danger'}`}>{getProductStatus(item)}</span>
          </div>
          <h1 className="product-page__title">{item.title}</h1>
          <p className="product-page__description">{item.description}</p>

          <div className="product-page__prices">
            <p className="product-page__price">{formatPrice(finalPriceOf(item))}</p>
            {hasDiscount && (
              <p className="product-page__old-price">
                <s><span className="visually-hidden">Старая цена: </span>{formatPrice(item.price)}</s>
                {' '}· скидка {item.discountPercent} % (−{formatPrice(calculateDiscount(item.price, item.discountPercent))})
              </p>
            )}
          </div>

          <div className="product-page__actions">
            {item.isAvailable ? (
              <>
                <CartButton item={item} large />
                <button className="button button--secondary button--lg" type="button" onClick={() => openOrder(item)}>
                  Купить в 1 клик
                </button>
              </>
            ) : (
              <button className="button button--lg" type="button" disabled>Нет в наличии</button>
            )}
            <FavoriteButton item={item} withText />
          </div>
          <p><Link to="/catalog">← Назад в каталог</Link></p>
        </div>

        <section className="product-page__specs" aria-labelledby="specs-title">
          <h2 className="product-page__specs-title" id="specs-title">Характеристики</h2>
          <div className="table-wrapper">
            <table className="specs-table">
              <caption className="specs-table__caption">Основные характеристики: {item.title}</caption>
              <tbody>
                {item.specs.map(([name, value]) => (
                  <tr key={name}>
                    <th className="specs-table__name" scope="row">{name}</th>
                    <td className="specs-table__value">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </article>

      <RecentlyViewed excludeId={item.id} />
    </>
  );
}
