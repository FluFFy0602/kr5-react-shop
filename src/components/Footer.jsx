import { Link } from 'react-router-dom';

export default function Footer({ openHelp }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <p className="site-footer__brand">
            <img src="images/favicon.svg" alt="" width="32" height="32" />
            Орбита Маркет
          </p>
          <p>Учебный интернет-магазин электроники. Товары, цены и отзывы вымышленные, оплата и доставка не подключены.</p>
        </div>
        <nav aria-label="Разделы магазина">
          <h2 className="site-footer__title">Магазин</h2>
          <ul className="site-footer__list">
            <li><Link to="/catalog">Каталог</Link></li>
            <li><Link to="/favorites">Избранное</Link></li>
            <li><Link to="/cart">Корзина</Link></li>
            <li><Link to="/order">Оформить заявку</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="site-footer__title">Покупателям</h2>
          <ul className="site-footer__list">
            <li><Link to="/contacts">Контакты</Link></li>
            <li><a href="mailto:info@orbita-market.ru">info@orbita-market.ru</a></li>
            <li>
              <button className="site-footer__link-button" type="button" onClick={openHelp}>
                Горячие клавиши
              </button>
            </li>
          </ul>
        </div>
        <div className="site-footer__bottom">
          <p>© 2026 Орбита Маркет. Учебный проект по дисциплине «Фронтенд и бэкенд разработка».</p>
          <p>Фото товаров — Unsplash (Unsplash License)</p>
        </div>
      </div>
    </footer>
  );
}
