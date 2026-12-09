import { Link } from 'react-router-dom';
import ProductPicture from './ProductPicture.jsx';
import CartButton from './CartButton.jsx';
import { productPath } from '../utils/productUtils.js';
import {
  calculateDiscount,
  createProductSummary,
  finalPriceOf,
  formatPrice,
  formatRating,
  getProductStatus,
  isGoodDeal,
} from '../utils/price.js';

// "Товар недели" promo card on the home page: the practice 15 product
// processed by the price helpers (summary, discount, status, good-deal check).
export default function Deal({ item }) {
  const hasDiscount = item.discountPercent > 0;

  return (
    <section className="section card deal" id="deal" aria-labelledby="deal-title">
      <div className="deal__media">
        <span className="deal__badge">Товар недели</span>
        <ProductPicture
          item={item}
          className="deal__image"
          sizes="(min-width: 1024px) 440px, (min-width: 768px) 40vw, calc(100vw - 64px)"
          large
        />
      </div>
      <div className="deal__body">
        <p className="deal__eyebrow">
          Товар недели<span aria-hidden="true"> · </span>{item.category}
        </p>
        <h2 className="deal__title" id="deal-title">{item.title}</h2>
        <p className="deal__summary">{createProductSummary(item)}</p>
        <div className="deal__price-row">
          <p className="deal__price">{formatPrice(finalPriceOf(item))}</p>
          {hasDiscount && (
            <s className="deal__old-price">
              <span className="visually-hidden">Старая цена: </span>
              {formatPrice(item.price)}
            </s>
          )}
        </div>
        {hasDiscount && (
          <p className="deal__discount">
            −{item.discountPercent} % · выгода {formatPrice(calculateDiscount(item.price, item.discountPercent))}
          </p>
        )}
        <ul className="deal__facts">
          <li className={`tag ${item.isAvailable ? 'tag--success' : 'tag--danger'}`}>{getProductStatus(item)}</li>
          <li className="tag">
            <span className="ico ico-star" aria-hidden="true" />
            Рейтинг {formatRating(item.rating)} из 5
          </li>
          {isGoodDeal(item) && <li className="tag tag--accent">Выгодное предложение</li>}
        </ul>
        <div className="deal__actions">
          {item.isAvailable ? (
            <CartButton item={item} large />
          ) : (
            <button className="button button--lg" type="button" disabled>Нет в наличии</button>
          )}
          <Link className="button button--secondary button--lg" to={productPath(item.id)}>
            Подробнее
          </Link>
        </div>
      </div>
    </section>
  );
}
