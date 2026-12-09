import { useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import FormField from '../components/FormField.jsx';
import { useToast } from '../components/Toast.jsx';
import { useForm } from '../hooks/useForm.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { sendForm } from '../utils/validation.js';
import { MAP_EMBED_URL, ROUTE_URL, SHOP } from '../data/shopInfo.js';

const CONTACTS = [
  { icon: 'phone', title: 'Телефон', value: SHOP.phone, href: SHOP.phoneHref, note: 'Звонки ежедневно, 9:00–21:00' },
  { icon: 'mail', title: 'Почта', value: SHOP.email, href: `mailto:${SHOP.email}`, note: 'Ответим в течение рабочего дня' },
  { icon: 'pin', title: 'Пункт выдачи', value: SHOP.address, note: `${SHOP.city}, ${SHOP.metro}` },
  { icon: 'clock', title: 'Режим работы', value: 'Пн–Сб 10:00–20:00', note: 'Вс 11:00–18:00', accent: true },
];

const RULES = {
  name: ['required', 'min2'],
  email: ['required', 'email'],
  message: ['required', 'min2'],
  agreement: ['checked'],
};
const EMPTY = { name: '', email: '', message: '', agreement: false };

export default function ContactsPage() {
  useDocumentTitle('Контакты');
  const { values, errors, handleChange, validateAll, reset, field, formRef } = useForm(EMPTY, RULES);
  const [sending, setSending] = useState(false);
  const showToast = useToast();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending || !validateAll()) return;
    setSending(true);
    const response = await sendForm(values);
    setSending(false);
    if (response.ok) {
      reset();
      showToast('Сообщение отправлено, мы ответим в течение дня!');
    }
  };

  return (
    <>
      <Breadcrumbs items={[{ to: '/', label: 'Главная' }, { label: 'Контакты' }]} />
      <div className="page-head">
        <h1>Контакты</h1>
        <p className="page-head__lead">Позвоните, напишите или оставьте сообщение через форму — ответим в течение рабочего дня.</p>
      </div>

      <ul className="contacts-grid" aria-label="Контактная информация">
        {CONTACTS.map((contact) => (
          <li key={contact.title}>
            <article className={`card contact-card${contact.accent ? ' adv-card--accent' : ''}`}>
              <span className="adv-card__icon" aria-hidden="true"><span className={`ico ico-${contact.icon}`} /></span>
              <div>
                <h2 className="contact-card__title">{contact.title}</h2>
                <p className="contact-card__value">
                  {contact.href ? <a href={contact.href}>{contact.value}</a> : contact.value}
                </p>
                <p className="contact-card__note">{contact.note}</p>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <section className="section" id="map" aria-labelledby="map-title">
        <div className="section__head">
          <h2 id="map-title">Как нас найти</h2>
        </div>
        <div className="map-layout">
          <div className="map-frame">
            <iframe
              src={MAP_EMBED_URL}
              title={`Карта: пункт выдачи Орбита Маркет, ${SHOP.city}, ${SHOP.address}`}
              loading="lazy"
              allowFullScreen
            />
          </div>
          <div className="card map-info">
            <h3>Пункт выдачи</h3>
            <p className="map-info__address">{SHOP.city}, {SHOP.address}</p>
            <p>Метро «Юго-Западная», около 10 минут пешком.</p>
            <p>{SHOP.openHours}.</p>
            <p>Заказ хранится 7 дней. Для получения назовите номер заявки или телефон.</p>
            <a className="button button--secondary" href={ROUTE_URL} target="_blank" rel="noopener noreferrer">
              Построить маршрут
            </a>
          </div>
        </div>
      </section>

      <section className="section feedback-layout" id="feedback" aria-labelledby="feedback-title">
        <div className="card">
          <h2 id="feedback-title">Обратная связь</h2>
          <p className="section__lead">
            Вопрос о товаре, доставке или гарантии — напишите, и мы ответим на e-mail.
          </p>
          <form className="order-form" ref={formRef} onSubmit={handleSubmit} noValidate>
            <FormField id="feedback-name" label="Имя" required error={errors.name}>
              <input
                className="order-form__input"
                {...field('name', 'feedback')}
                type="text"
                autoComplete="given-name"
                placeholder="Введите ваше имя"
                value={values.name}
                onChange={handleChange}
                required
              />
            </FormField>
            <FormField id="feedback-email" label="E-mail" required error={errors.email}>
              <input
                className="order-form__input"
                {...field('email', 'feedback')}
                type="email"
                autoComplete="email"
                placeholder="example@mail.ru"
                value={values.email}
                onChange={handleChange}
                required
              />
            </FormField>
            <FormField id="feedback-message" label="Сообщение" required error={errors.message}>
              <textarea
                className="order-form__textarea"
                {...field('message', 'feedback')}
                rows={4}
                placeholder="Ваш вопрос"
                value={values.message}
                onChange={handleChange}
                required
              />
            </FormField>
            <FormField id="feedback-agreement" label="Я согласен на обработку данных" required inline error={errors.agreement}>
              <input
                className="order-form__checkbox"
                {...field('agreement', 'feedback')}
                type="checkbox"
                checked={values.agreement}
                onChange={handleChange}
                required
              />
            </FormField>
            <div className="order-form__actions">
              <button className={`button button--primary${sending ? ' is-loading' : ''}`} type="submit" disabled={sending} aria-busy={sending}>
                {sending ? 'Отправляем…' : 'Отправить сообщение'}
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h2>Хотите заказать товар?</h2>
          <p>
            Оформите заявку на отдельной странице или нажмите «Купить в 1 клик» в карточке
            товара — выбранный товар подставится в форму автоматически.
          </p>
          <Link className="button button--primary" to="/order">Перейти к заявке</Link>
        </div>
      </section>
    </>
  );
}
