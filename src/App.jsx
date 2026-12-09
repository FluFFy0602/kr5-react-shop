import { Navigate, Route, Routes, useParams } from 'react-router-dom';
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
import AboutPage from './pages/AboutPage.jsx';
import FavoritesPage from './pages/FavoritesPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { productPath } from './utils/productUtils.js';

// Old product address #/product/:id keeps working: redirect to #/catalog/:productId.
function LegacyProductRedirect() {
  const { id } = useParams();
  return <Navigate to={productPath(id)} replace />;
}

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
                <Route path="catalog/:productId" element={<ProductPage />} />
                <Route path="product/:id" element={<LegacyProductRedirect />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="order" element={<OrderPage />} />
                <Route path="about" element={<AboutPage />} />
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
