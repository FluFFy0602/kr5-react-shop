import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import OrderForm from '../components/OrderForm.jsx';
import ProductPicture from '../components/ProductPicture.jsx';
import LoadState from '../components/LoadState.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { finalPriceOf, formatPrice } from '../utils/price.js';

// Unsent form values are kept here until a successful submit or «Очистить форму»
const ORDER_DRAFT_KEY = 'orbita-order-draft';

// /order?product=<id> preselects the product; the choice is kept in the URL
export default function OrderPage() {
  useDocumentTitle('Оформление заявки');
  const { products, loading, error, reload } = useProducts();
  const [params, setParams] = useSearchParams();
  const productId = params.get('product') || '';
  const item = products.find((p) => p.id === productId && p.isAvailable);

  const handleProductChange = useCallback((id) => {
    if (id === (params.get('product') || '')) return;
    setParams(id ? { product: id } : {}, { replace: true });
  }, [params, setParams]);

  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'Оформление заявки' }]} />
      <div className="page-head">
        <h1>Оформление заявки</h1>
        <p className="page-head__lead">
          Выберите товар и оставьте контакты, мы свяжемся с вами в выбранный день.
          Черновик сохраняется в браузере: можно закрыть страницу и вернуться позже.
        </p>
      </div>

      <LoadState loading={loading} error={error} onRetry={reload} />
      {!loading && !error && (
        <div className="order-layout">
          <section className="card" aria-label="Форма заявки">
            <OrderForm
              idPrefix="order"
              draftKey={ORDER_DRAFT_KEY}
              products={products}
              productId={item ? item.id : ''}
              onProductChange={handleProductChange}
            />
          </section>

          <aside className="card order-summary" aria-labelledby="summary-title">
            <h2 className="order-summary__title" id="summary-title">
              {item ? item.title : 'Товар не выбран'}
            </h2>
            {item ? (
              <>
                <div className="order-summary__media">
                  <ProductPicture item={item} sizes="300px" />
                </div>
                <p className="order-summary__price">{formatPrice(finalPriceOf(item))}</p>
              </>
            ) : (
              <p className="section__lead">Выберите товар в форме — здесь появится его фото и цена.</p>
            )}
            <ol className="order-summary__steps">
              <li>Заполните форму и отправьте заявку.</li>
              <li>Менеджер позвонит, чтобы уточнить детали.</li>
              <li>Доставим заказ в удобный день.</li>
            </ol>
          </aside>
        </div>
      )}
    </>
  );
}
