import { useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import FormField from '../components/FormField.jsx';
import ProductPicture from '../components/ProductPicture.jsx';
import LoadState from '../components/LoadState.jsx';
import { useToast } from '../components/Toast.jsx';
import { useCart } from '../hooks/useCart.jsx';
import { useForm } from '../hooks/useForm.js';
import { useProducts } from '../hooks/useProducts.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { CART_MAX_QTY, getCartTotals, plural } from '../utils/cart.js';
import { finalPriceOf, formatPrice } from '../utils/price.js';
import { productPath } from '../utils/productUtils.js';
import { sendForm } from '../utils/validation.js';

const RULES = { name: ['required', 'min2'], phone: ['required', 'phone'], agreement: ['checked'] };
const EMPTY = { name: '', phone: '', agreement: false };

function CartLine({ item, qty, setQty, onRemove }) {
  const unitPrice = finalPriceOf(item);
  const to = productPath(item.id);
  const inputId = `qty-${item.id}`;

  return (
    <li className="cart-line">
      <Link className="cart-line__media" to={to} tabIndex={-1} aria-hidden="true">
        <ProductPicture item={item} className="cart-line__image" sizes="96px" eager />
      </Link>
      <div className="cart-line__info">
        <p className="cart-line__category">{item.category}</p>
        <Link className="cart-line__title" to={to}>{item.title}</Link>
        <p className="cart-line__unit">{formatPrice(unitPrice)} за шт.</p>
      </div>
      <div className="cart-line__qty">
        <label className="visually-hidden" htmlFor={inputId}>Количество: {item.title}</label>
        <button
          className="cart-line__icon-button"
          type="button"
          aria-label={`Уменьшить количество: ${item.title}`}
          onClick={() => setQty(item.id, qty - 1)}
        >
          <span className="ico ico-minus" aria-hidden="true" />
        </button>
        <input
          className="cart-line__input"
          id={inputId}
          type="number"
          inputMode="numeric"
          min="1"
          max={CART_MAX_QTY}
          value={qty}
          onChange={(event) => {
            const value = Math.round(Number(event.target.value));
            setQty(item.id, Number.isFinite(value) && value > 0 ? value : 1);
          }}
        />
        <button
          className="cart-line__icon-button"
          type="button"
          aria-label={`Увеличить количество: ${item.title}`}
          disabled={qty >= CART_MAX_QTY}
          onClick={() => setQty(item.id, qty + 1)}
        >
          <span className="ico ico-plus" aria-hidden="true" />
        </button>
      </div>
      <p className="cart-line__sum">{formatPrice(unitPrice * qty)}</p>
      <button
        className="cart-line__icon-button cart-line__remove"
        type="button"
        aria-label={`Удалить из корзины: ${item.title}`}
        onClick={onRemove}
      >
        <span className="ico ico-trash" aria-hidden="true" />
      </button>
    </li>
  );
}

export default function CartPage() {
  useDocumentTitle('Корзина');
  const { products, loading, error, reload } = useProducts();
  const { cart, count, setQty, clearCart } = useCart();
  const showToast = useToast();
  const { values, errors, handleChange, handlePhoneChange, validateAll, reset, field, formRef } = useForm(EMPTY, RULES);
  const [sending, setSending] = useState(false);

  const lines = cart
    .map((line) => ({ ...line, item: products.find((p) => p.id === line.id) }))
    .filter((line) => line.item);
  const totals = getCartTotals(lines);
  const isEmpty = lines.length === 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending || !validateAll()) return;
    setSending(true);
    const response = await sendForm({ ...values, items: cart, totals });
    setSending(false);
    if (response.ok) {
      // The order is "placed": the cart is emptied
      reset();
      clearCart();
      showToast('Заказ оформлен! Менеджер позвонит, чтобы подтвердить доставку.');
    }
  };

  let lead = 'Корзина пуста.';
  if (!isEmpty) lead = `${count} ${plural(count, 'товар', 'товара', 'товаров')} на сумму ${formatPrice(totals.total)}`;

  return (
    <>
      <div className="page-head">
        <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'Корзина' }]} />
        <h1>Корзина</h1>
        <p className="page-head__lead" aria-live="polite">{loading ? 'Загрузка корзины…' : lead}</p>
      </div>

      <LoadState loading={loading} error={error} onRetry={reload} />
      {!loading && !error && (isEmpty ? (
        <section className="card empty-state cart-empty" aria-labelledby="cart-empty-title">
          <span className="cart-empty__icon"><span className="ico ico-cart" aria-hidden="true" /></span>
          <h2 id="cart-empty-title">В корзине пока пусто</h2>
          <p>Добавьте товары из каталога кнопкой «В корзину» — они сохранятся, даже если закрыть вкладку.</p>
          <Link className="button button--primary" to="/catalog">Перейти в каталог</Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="card cart-list-card" aria-labelledby="cart-list-title">
            <div className="cart-list-card__head">
              <h2 className="cart-list-card__title" id="cart-list-title" tabIndex={-1}>Товары</h2>
              <button
                className="button button--secondary cart-clear"
                type="button"
                onClick={() => {
                  clearCart();
                  showToast('Корзина очищена');
                }}
              >
                <span className="ico ico-trash" aria-hidden="true" />
                Очистить корзину
              </button>
            </div>
            <ul className="cart-list">
              {lines.map(({ item, qty }) => (
                <CartLine
                  key={item.id}
                  item={item}
                  qty={qty}
                  setQty={setQty}
                  onRemove={() => {
                    setQty(item.id, 0);
                    showToast(`«${item.title}» удалён из корзины`);
                    // The focused button disappears: keep focus inside the page
                    requestAnimationFrame(() => {
                      (document.getElementById('cart-list-title') || document.getElementById('main'))?.focus();
                    });
                  }}
                />
              ))}
            </ul>
          </section>

          <aside className="card cart-summary" aria-labelledby="cart-summary-title">
            <h2 className="cart-summary__title" id="cart-summary-title">Ваш заказ</h2>
            <dl className="cart-summary__rows">
              <div className="cart-summary__row"><dt>Товаров</dt><dd>{count}</dd></div>
              <div className="cart-summary__row"><dt>Без скидки</dt><dd>{formatPrice(totals.full)}</dd></div>
              <div className="cart-summary__row cart-summary__row--saving">
                <dt>Скидка</dt>
                <dd>{totals.saving > 0 ? `−${formatPrice(totals.saving)}` : '0 руб.'}</dd>
              </div>
              <div className="cart-summary__row cart-summary__row--total"><dt>Итого</dt><dd>{formatPrice(totals.total)}</dd></div>
            </dl>

            <form className="order-form cart-form" ref={formRef} onSubmit={handleSubmit} noValidate>
              <FormField id="cart-name" label="Имя" required error={errors.name}>
                <input
                  className="order-form__input"
                  {...field('name', 'cart')}
                  type="text"
                  autoComplete="given-name"
                  value={values.name}
                  onChange={handleChange}
                  required
                />
              </FormField>
              <FormField id="cart-phone" label="Телефон" required error={errors.phone}>
                <input
                  className="order-form__input"
                  {...field('phone', 'cart')}
                  type="tel"
                  inputMode="tel"
                  placeholder="+7 (900) 000-00-00"
                  autoComplete="tel"
                  maxLength={18}
                  value={values.phone}
                  onChange={handlePhoneChange}
                  required
                />
              </FormField>
              <FormField id="cart-agreement" label="Я согласен на обработку данных" required inline error={errors.agreement}>
                <input
                  className="order-form__checkbox"
                  {...field('agreement', 'cart')}
                  type="checkbox"
                  checked={values.agreement}
                  onChange={handleChange}
                  required
                />
              </FormField>
              <button
                className={`button button--primary button--lg cart-form__submit${sending ? ' is-loading' : ''}`}
                type="submit"
                disabled={sending}
                aria-busy={sending}
              >
                {sending ? 'Оформляем…' : 'Оформить заказ'}
              </button>
            </form>
          </aside>
        </div>
      ))}
    </>
  );
}
