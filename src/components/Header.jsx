import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';
import { MOD_KEY } from './HotkeysHelp.jsx';
import { useFavorites } from '../hooks/useFavorites.jsx';
import { useCart } from '../hooks/useCart.jsx';

// Sidebar: four sections. Favorites and cart are icons in the header toolbar.
const MAIN_LINKS = [
  { to: '/', label: 'Главная', icon: 'home', end: true },
  { to: '/catalog', label: 'Каталог', icon: 'grid' },
  { to: '/about', label: 'О магазине', icon: 'info' },
  { to: '/contacts', label: 'Контакты', icon: 'phone' },
];

const linkClass = ({ isActive }) => `site-nav__link${isActive ? ' site-nav__link--active' : ''}`;

function Logo(props) {
  return (
    <Link className="logo" to="/" {...props}>
      <img src="images/logo.svg" alt="" width="36" height="25" />
      <span>Орбита <span className="logo__accent">Маркет</span></span>
    </Link>
  );
}

// Site header: navy sidebar on ≥1024px; on phones — sticky top bar and a slide-in drawer.
export default function Header({ navOpen, setNavOpen, openSearch, openHelp }) {
  const { count: favCount } = useFavorites();
  const { count: cartCount } = useCart();
  const location = useLocation();
  const onCart = location.pathname === '/cart';
  const onFavorites = location.pathname === '/favorites';
  const toggleRef = useRef(null);
  const closeRef = useRef(null);

  // The drawer closes on navigation
  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname, setNavOpen]);

  useEffect(() => {
    document.body.classList.toggle('nav-open', navOpen);
    if (navOpen) {
      closeRef.current?.focus();
      const onKey = (event) => {
        if (event.key === 'Escape') {
          setNavOpen(false);
          toggleRef.current?.focus();
        }
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
    return undefined;
  }, [navOpen, setNavOpen]);

  const renderLink = (link) => (
    <li className="site-nav__item" key={link.to}>
      <NavLink className={linkClass} to={link.to} end={link.end}>
        <span className={`ico ico-${link.icon}`} aria-hidden="true" />
        {link.label}
      </NavLink>
    </li>
  );

  return (
    <header className="site-header">
      <div className="site-header__bar">
        <button
          ref={toggleRef}
          className="site-header__icon"
          type="button"
          aria-label="Открыть меню"
          aria-expanded={navOpen}
          aria-controls="site-nav"
          onClick={() => setNavOpen(true)}
        >
          <span className="ico ico-menu" aria-hidden="true" />
        </button>
        <Logo />
        {/* data-palette: hidden on narrow phones, search stays in the menu and on "/" */}
        <button className="site-header__icon" type="button" aria-label="Быстрый поиск" data-palette onClick={openSearch}>
          <span className="ico ico-search" aria-hidden="true" />
        </button>
        {/* Phones: icons in the top bar; ≥1024px: a floating toolbar in the top-right corner */}
        <div className="site-header__actions">
          <Link
            className="site-header__icon site-header__fav"
            to="/favorites"
            aria-current={onFavorites ? 'page' : undefined}
          >
            <span className="ico ico-heart" aria-hidden="true" />
            <span className="visually-hidden">Избранное{favCount > 0 ? `, товаров: ${favCount}` : ''}</span>
            {favCount > 0 && <span className="fav-count" aria-hidden="true">{favCount}</span>}
          </Link>
          <Link
            className="site-header__icon site-header__cart"
            to="/cart"
            aria-current={onCart ? 'page' : undefined}
          >
            <span className="ico ico-cart" aria-hidden="true" />
            <span className="visually-hidden">Корзина{cartCount > 0 ? `, товаров: ${cartCount}` : ''}</span>
            {cartCount > 0 && <span className="cart-count" aria-hidden="true">{cartCount}</span>}
          </Link>
        </div>
      </div>

      <nav className="site-nav" id="site-nav" aria-label="Основная навигация">
        <div className="site-nav__head">
          <Logo tabIndex={-1} aria-hidden="true" />
          <button
            ref={closeRef}
            className="site-header__icon"
            type="button"
            aria-label="Закрыть меню"
            onClick={() => setNavOpen(false)}
          >
            <span className="ico ico-close" aria-hidden="true" />
          </button>
        </div>

        <button className="site-nav__search" type="button" onClick={openSearch}>
          <span className="ico ico-search" aria-hidden="true" />
          <span>Поиск</span>
          <kbd aria-hidden="true">{MOD_KEY}</kbd>
          <kbd aria-hidden="true">K</kbd>
        </button>

        <ul className="site-nav__list">{MAIN_LINKS.map(renderLink)}</ul>

        <div className="site-nav__rail">
          <ThemeToggle />
          <button className="rail-button" type="button" onClick={openHelp}>
            <span className="ico ico-keyboard" aria-hidden="true" />
            Горячие клавиши
            <kbd aria-hidden="true">?</kbd>
          </button>
        </div>
      </nav>

      {/* Inside the header: the sticky header is a stacking context, so the overlay
          must live in it to stay below the drawer (z-index 250 < 300) */}
      <div className="nav-overlay" aria-hidden="true" onClick={() => setNavOpen(false)} />
    </header>
  );
}
