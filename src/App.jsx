import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { OrderDialogProvider } from './components/OrderDialog.jsx';
import { FavoritesProvider } from './hooks/useFavorites.jsx';
import { CartProvider } from './hooks/useCart.jsx';
import CartPage from './pages/CartPage.jsx';
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import OrderPage from './pages/OrderPage.jsx';
import ContactsPage from './pages/ContactsPage.jsx';
import FavoritesPage from './pages/FavoritesPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <ToastProvider>
      <FavoritesProvider>
        <CartProvider>
          <OrderDialogProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="catalog" element={<CatalogPage />} />
                <Route path="product/:id" element={<ProductPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="order" element={<OrderPage />} />
                <Route path="contacts" element={<ContactsPage />} />
                <Route path="favorites" element={<FavoritesPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </OrderDialogProvider>
        </CartProvider>
      </FavoritesProvider>
    </ToastProvider>
  );
}
