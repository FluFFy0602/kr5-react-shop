import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import OrderForm from './OrderForm.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { finalPriceOf, formatPrice } from '../utils/price.js';

// Quick order in a native <dialog>: focus trap, Esc and ::backdrop come from the browser.
// Any component opens it via useOrderDialog()(product).
const OrderDialogContext = createContext(() => {});

export function OrderDialogProvider({ children }) {
  const dialogRef = useRef(null);
  const [product, setProduct] = useState(null);
  const [open, setOpen] = useState(false);
  const { products } = useProducts();

  const openOrder = useCallback((item) => {
    setProduct(item);
    setOpen(true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.body.classList.add('dialog-open');
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const close = () => setOpen(false);

  // A click on the backdrop arrives at the <dialog> itself with coordinates outside its box.
  // Clicks on native <select> options also come from outside — those have another target.
  const handleClick = (event) => {
    const dialog = dialogRef.current;
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const outside = event.clientX < box.left || event.clientX > box.right
      || event.clientY < box.top || event.clientY > box.bottom;
    if (outside) close();
  };

  const handleProductChange = useCallback((id) => {
    setProduct((prev) => (prev?.id === id ? prev : products.find((p) => p.id === id) || null));
  }, [products]);

  return (
    <OrderDialogContext.Provider value={openOrder}>
      {children}
      <dialog
        ref={dialogRef}
        className="order-dialog"
        aria-labelledby="order-dialog-title"
        onClose={() => {
          setOpen(false);
          document.body.classList.remove('dialog-open');
        }}
        onClick={handleClick}
      >
        <header className="order-dialog__header">
          <h2 className="order-dialog__title" id="order-dialog-title">Оформление заявки</h2>
          <button className="order-dialog__close" type="button" aria-label="Закрыть окно" onClick={close}>
            <span className="ico ico-close" aria-hidden="true" />
          </button>
        </header>
        {product && (
          <p className="order-dialog__product">
            {product.title} — {formatPrice(finalPriceOf(product))}
          </p>
        )}
        {open && (
          <OrderForm
            idPrefix="dialog"
            products={products}
            productId={product?.id || ''}
            onProductChange={handleProductChange}
            onSuccess={close}
            onCancel={close}
            autoFocus
          />
        )}
      </dialog>
    </OrderDialogContext.Provider>
  );
}

export function useOrderDialog() {
  return useContext(OrderDialogContext);
}
