import { Link } from 'react-router-dom';
import { SHOP } from '../data/shopInfo.js';

const SECTIONS = [
  { to: '/', label: 'Главная' },
  { to: '/catalog', label: 'Каталог' },
  { to: '/about', label: 'О магазине' },
  { to: '/contacts', label: 'Контакты' },
];

const CONTACTS = [
  { icon: 'pin', label: 'Пункт выдачи', value: `${SHOP.city}, ${SHOP.address}`, to: '/contacts' },
  { icon: 'phone', label: 'Телефон', value: SHOP.phone, href: SHOP.phoneHref },
  { icon: 'chat', label: 'Когда связаться', value: SHOP.callHours },
  { icon: 'clock', label: 'Режим работы', value: SHOP.openHours },
  { icon: 'mail', label: 'Почта', value: SHOP.email, href: `mailto:${SHOP.email}` },
];

function ContactValue({ contact }) {
  if (contact.to) return <Link to={contact.to}>{contact.value}</Link>;
  if (contact.href) return <a href={contact.href}>{contact.value}</a>;
  return contact.value;
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <p className="site-footer__brand">
            <img src="images/favicon.svg" alt="" width="32" height="32" />
            Орбита Маркет
          </p>
          <p className="site-footer__slogan">Гаджеты, которые работают на вас</p>
          <p>
            Смартфоны, ноутбуки, планшеты, наушники и аксессуары с официальной гарантией.
            Оформите заказ на сайте и заберите его в пункте выдачи.
          </p>
        </div>
        <nav aria-labelledby="footer-nav-title">
          <h2 className="site-footer__title" id="footer-nav-title">Разделы</h2>
          <ul className="site-footer__list">
            {SECTIONS.map((link) => (
              <li key={link.to}><Link to={link.to}>{link.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="site-footer__title">Связаться</h2>
          <ul className="site-footer__contacts">
            {CONTACTS.map((contact) => (
              <li key={contact.label}>
                <span className={`ico ico-${contact.icon}`} aria-hidden="true" />
                <span>
                  <span className="site-footer__label">{contact.label}</span>
                  <ContactValue contact={contact} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="site-footer__bottom">
          <p>© 2026 Орбита Маркет. Все права защищены.</p>
          <p>Фото: <a href="https://unsplash.com">Unsplash</a></p>
        </div>
      </div>
    </footer>
  );
}
