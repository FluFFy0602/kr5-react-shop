import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductList from '../components/ProductList.jsx';
import LoadState from '../components/LoadState.jsx';
import Reveal from '../components/Reveal.jsx';
import RecentlyViewed from '../components/RecentlyViewed.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useInView } from '../hooks/useInView.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import Deal from '../components/Deal.jsx';
import { FAQ_GROUPS, REVIEWS, ADVANTAGES } from './homeContent.jsx';

// "Product of the week" — the practice 15 product object
const DEAL_ID = 'pulse-2';

// Number "runs up" from 0 when the block scrolls into view
function CountUp({ value, decimals = 0, suffix = '' }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      return undefined;
    }
    const duration = 1200;
    const start = performance.now();
    let frame = 0;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - t) ** 3;
      setShown(value * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  const text = shown.toLocaleString('ru-RU', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span className="stat__value" ref={ref}>
      <span aria-hidden="true">{text}{suffix}</span>
      <span className="visually-hidden">{value.toLocaleString('ru-RU')}{suffix}</span>
    </span>
  );
}

function Stars({ value }) {
  return (
    <span className="review-card__rating" role="img" aria-label={`Оценка: ${value} из 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`ico ico-star${n > value ? ' review-card__star--empty' : ''}`} aria-hidden="true" />
      ))}
    </span>
  );
}

export default function HomePage() {
  useDocumentTitle('');
  const { products, loading, error, reload } = useProducts();
  const popular = products.filter((item) => item.badge === 'hit' && item.isAvailable).slice(0, 3);
  const available = products.filter((item) => item.isAvailable).length;
  const avgRating = products.length ? products.reduce((sum, item) => sum + item.rating, 0) / products.length : 0;
  const categories = new Set(products.map((item) => item.category)).size;
  const dealItem = products.find((item) => item.id === DEAL_ID);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div>
          <p className="hero__eyebrow">Магазин электроники</p>
          <h1 className="hero__title" id="hero-title">Гаджеты, которые работают на вас</h1>
          <p className="hero__text">
            Смартфоны, ноутбуки, планшеты, наушники и аксессуары. Оставьте заявку за минуту —
            мы перезвоним в удобный день.
          </p>
          <div className="hero__actions">
            <Link className="button button--primary button--lg" to="/catalog">Перейти в каталог</Link>
            <Link className="button button--ghost button--lg" to="/order">Оформить заявку</Link>
          </div>
        </div>
        <picture className="hero__media">
          <source
            type="image/webp"
            srcSet="images/hero-640.webp 640w, images/hero-960.webp 960w, images/hero-1280.webp 1280w"
            sizes="(min-width: 1024px) 520px, (min-width: 768px) 45vw, calc(100vw - 64px)"
          />
          <img
            src="images/hero-960.jpg"
            srcSet="images/hero-640.jpg 640w, images/hero-960.jpg 960w, images/hero-1280.jpg 1280w"
            sizes="(min-width: 1024px) 520px, (min-width: 768px) 45vw, calc(100vw - 64px)"
            width="960"
            height="600"
            alt="Серебристый ноутбук с открытой крышкой, чёрный смартфон, чёрные накладные наушники и смарт-часы с чёрным ремешком лежат на светло-сером столе"
            fetchPriority="high"
          />
        </picture>
      </section>

      <section className="section" id="advantages" aria-labelledby="advantages-title">
        <div className="section__head">
          <h2 id="advantages-title">Почему выбирают нас</h2>
        </div>
        <ul className="advantages">
          {ADVANTAGES.map((adv, index) => (
            <Reveal as="li" key={adv.title} delay={index * 80}>
              <article className={`card adv-card${adv.accent ? ' adv-card--accent' : ''}`}>
                <span className="adv-card__icon" aria-hidden="true"><span className={`ico ico-${adv.icon}`} /></span>
                <div>
                  <h3 className="adv-card__title">{adv.title}</h3>
                  <p className="adv-card__text">{adv.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>

        {products.length > 0 && (
          <ul className="stats" aria-label="Магазин в цифрах">
            <li className="card stat"><CountUp value={products.length} /><span className="stat__label">товаров в каталоге</span></li>
            <li className="card stat"><CountUp value={available} /><span className="stat__label">в наличии сейчас</span></li>
            <li className="card stat"><CountUp value={categories} /><span className="stat__label">категорий</span></li>
            <li className="card stat"><CountUp value={Number(avgRating.toFixed(1))} decimals={1} /><span className="stat__label">средняя оценка</span></li>
          </ul>
        )}
      </section>

      <section className="section home-products" id="popular" aria-labelledby="popular-title">
        <div className="section__head">
          <h2 id="popular-title">Популярные товары</h2>
          <Link className="section__link" to="/catalog">Весь каталог →</Link>
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} />
        {!loading && !error && <ProductList items={popular} label="Популярные товары" />}
      </section>

      <RecentlyViewed />

      {dealItem && <Deal item={dealItem} />}

      <section className="section faq" id="faq" aria-labelledby="faq-title">
        <div className="section__head">
          <div>
            <h2 id="faq-title">Частые вопросы</h2>
            <p className="section__lead">Ответы о заявках, каталоге и работе сайта. Нажмите на вопрос, чтобы раскрыть ответ.</p>
          </div>
        </div>
        <div className="faq__groups">
          {FAQ_GROUPS.map((group) => (
            <div className="faq__group" key={group.title}>
              <h3 className="faq__group-title">{group.title}</h3>
              {group.items.map((item) => (
                <details className="faq__item" key={item.q}>
                  <summary className="faq__question">{item.q}</summary>
                  <div className="faq__answer">{item.a}</div>
                </details>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="section reviews" id="reviews" aria-labelledby="reviews-title">
        <div className="section__head">
          <h2 id="reviews-title">Отзывы</h2>
        </div>
        <div className="reviews__list">
          {REVIEWS.map((review, index) => (
            <Reveal key={review.author} delay={index * 100}>
              <article className={`card review-card${review.accent ? ' review-card--accent' : ''}`}>
                <header className="review-card__header">
                  <span className="review-card__avatar" aria-hidden="true">{review.author[0]}</span>
                  <div className="review-card__person">
                    <p className="review-card__author">{review.author}</p>
                    <p className="review-card__city">{review.city}</p>
                  </div>
                  <Stars value={review.rating} />
                </header>
                <p className="review-card__text">{review.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
