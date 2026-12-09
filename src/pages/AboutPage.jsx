import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const PRINCIPLES = [
  { icon: 'check', title: 'Проверенная техника', text: 'Продаём только оригинальные устройства от официальных поставщиков.' },
  { icon: 'shield', title: 'Гарантия и обмен', text: 'Год гарантии на всю технику и обмен в течение 14 дней.', accent: true },
  { icon: 'pin', title: 'Самовывоз в Москве', text: 'Пункт выдачи у метро «Юго-Западная», заказ хранится 7 дней.' },
  { icon: 'chat', title: 'Живая поддержка', text: 'Отвечаем ежедневно с 9:00 до 21:00 — по телефону и почте.' },
];

export default function AboutPage() {
  useDocumentTitle('О магазине');
  const { products } = useProducts();
  const categories = new Set(products.map((item) => item.category)).size;
  const avgRating = products.length ? products.reduce((sum, item) => sum + item.rating, 0) / products.length : 0;

  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'О магазине' }]} />
      <div className="page-head">
        <h1>О магазине</h1>
        <p className="page-head__lead">
          Орбита Маркет — магазин электроники в Москве. Подбираем технику, которой пользуемся сами,
          и отвечаем за каждый заказ.
        </p>
      </div>

      <section className="section" aria-labelledby="story-title">
        <div className="feedback-layout">
          <div className="card">
            <h2 id="story-title">Кто мы</h2>
            <p>
              Мы начинали с небольшого пункта выдачи на проспекте Вернадского и списка из десятка
              гаджетов, которые сами проверили в работе. Сегодня в каталоге смартфоны, ноутбуки,
              планшеты, наушники и аксессуары, но принцип прежний: в продажу попадает только то,
              что мы готовы посоветовать друзьям.
            </p>
            <p>
              Каждый товар описан честно: реальные характеристики, наличие на складе и итоговая
              цена со скидкой — без звёздочек и мелкого шрифта.
            </p>
          </div>
          <div className="card">
            <h2>Как получить заказ</h2>
            <ol className="about-steps">
              <li>Выберите товар в <Link to="/catalog">каталоге</Link> и добавьте его в корзину или нажмите «Купить в 1 клик».</li>
              <li>Оставьте имя и телефон — менеджер перезвонит в удобный вам день и подтвердит заказ.</li>
              <li>Заберите покупку в пункте выдачи или закажите доставку курьером за 1–2 дня.</li>
              <li>Проверьте технику при получении — оплата только после проверки.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="principles-title">
        <div className="section__head">
          <h2 id="principles-title">Наши принципы</h2>
        </div>
        <ul className="advantages">
          {PRINCIPLES.map((item) => (
            <li className={`card adv-card${item.accent ? ' adv-card--accent' : ''}`} key={item.title}>
              <span className="adv-card__icon" aria-hidden="true"><span className={`ico ico-${item.icon}`} /></span>
              <div>
                <h3 className="adv-card__title">{item.title}</h3>
                <p className="adv-card__text">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
        {products.length > 0 && (
          <ul className="stats" aria-label="Магазин в цифрах">
            <li className="card stat"><span className="stat__value">{products.length}</span><span className="stat__label">товаров в каталоге</span></li>
            <li className="card stat"><span className="stat__value">{categories}</span><span className="stat__label">категорий</span></li>
            <li className="card stat"><span className="stat__value">{avgRating.toLocaleString('ru-RU', { maximumFractionDigits: 1 })}</span><span className="stat__label">средняя оценка</span></li>
            <li className="card stat"><span className="stat__value">14 дн</span><span className="stat__label">на обмен товара</span></li>
          </ul>
        )}
      </section>

      <section className="section card about-cta" aria-labelledby="cta-title">
        <div>
          <h2 id="cta-title">Остались вопросы?</h2>
          <p>Позвоните, напишите или приходите в пункт выдачи — поможем выбрать технику.</p>
        </div>
        <div className="about-cta__actions">
          <Link className="button button--primary" to="/catalog">Перейти в каталог</Link>
          <Link className="button button--secondary" to="/contacts">Контакты и карта</Link>
        </div>
      </section>
    </>
  );
}
