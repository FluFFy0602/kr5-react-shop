import { Link } from 'react-router-dom';
import ProductPicture from './ProductPicture.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import CartButton from './CartButton.jsx';
import Rating from './Rating.jsx';
import { useOrderDialog } from './OrderDialog.jsx';
import { finalPriceOf, formatPrice } from '../utils/price.js';
import { productPath } from '../utils/productUtils.js';

const BADGES = {
  hit: ['Хит', 'product-card__badge--hit'],
  new: ['Новинка', 'product-card__badge--new'],
  sale: ['Скидка', 'product-card__badge--sale'],
};

const CARD_SIZES = '(min-width: 1280px) 300px, (min-width: 1024px) 360px, (min-width: 768px) calc(50vw - 40px), calc(100vw - 32px)';

export default function ProductCard({ item, eager = false }) {
  const openOrder = useOrderDialog();
  const badge = item.isAvailable ? BADGES[item.badge] : ['Нет в наличии', 'product-card__badge--out'];

  const classes = ['product-card'];
  if (item.badge === 'hit') classes.push('product-card--featured');
  if (item.discountPercent > 0) classes.push('product-card--discount');
  if (!item.isAvailable) classes.push('product-card--unavailable');

  return (
    <article className={classes.join(' ')}>
      <div className="product-card__media">
        <ProductPicture item={item} className="product-card__image" sizes={CARD_SIZES} eager={eager} />
        {badge && <span className={`product-card__badge ${badge[1]}`}>{badge[0]}</span>}
        <FavoriteButton item={item} />
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <p className="product-card__category">{item.category}</p>
          <Rating value={item.rating} />
        </div>
        <h3 className="product-card__title">
          <Link to={productPath(item.id)}>{item.title}</Link>
        </h3>
        <p className="product-card__description">{item.short}</p>

        <div className="product-card__footer">
          <p className="product-card__price">
            {formatPrice(finalPriceOf(item))}
            {item.discountPercent > 0 && (
              <s className="product-card__old-price">
                <span className="visually-hidden">Старая цена: </span>
                {formatPrice(item.price)}
              </s>
            )}
          </p>
          <div className="product-card__actions">
            {item.isAvailable ? (
              <>
                <CartButton item={item} />
                <button
                  className="button button--secondary product-card__button"
                  type="button"
                  aria-label={`Купить в 1 клик: ${item.title}`}
                  onClick={() => openOrder(item)}
                >
                  Купить в 1 клик
                </button>
              </>
            ) : (
              <button className="button product-card__button" type="button" disabled>
                Нет в наличии
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
