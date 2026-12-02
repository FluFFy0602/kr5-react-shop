import { useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import FormField from '../components/FormField.jsx';
import { useToast } from '../components/Toast.jsx';
import { useForm } from '../hooks/useForm.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { sendForm } from '../utils/validation.js';

const CONTACTS = [
  { icon: 'phone', title: 'Телефон', value: '+7 (900) 000-00-00', href: 'tel:+79000000000' },
  { icon: 'mail', title: 'E-mail', value: 'info@orbita-market.ru', href: 'mailto:info@orbita-market.ru' },
  { icon: 'pin', title: 'Адрес', value: 'г. Москва, пр-т Вернадского, 78' },
  { icon: 'clock', title: 'Часы работы', value: 'Пн–Пт 9:00–20:00, Сб 10:00–18:00' },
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
        <p className="page-head__lead">Позвоните, напишите или оставьте сообщение через форму обратной связи.</p>
      </div>

      <ul className="contacts-grid">
        {CONTACTS.map((contact) => (
          <li key={contact.title}>
            <article className="card contact-card">
              <span className="adv-card__icon" aria-hidden="true"><span className={`ico ico-${contact.icon}`} /></span>
              <div>
                <h2 className="contact-card__title">{contact.title}</h2>
                <p className="contact-card__value">
                  {contact.href ? <a href={contact.href}>{contact.value}</a> : contact.value}
                </p>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <section className="section feedback-layout" id="feedback" aria-labelledby="feedback-title">
        <div>
          <h2 id="feedback-title">Обратная связь</h2>
          <p className="section__lead">
            Задайте вопрос о товаре, доставке или работе сайта. Чтобы заказать товар,
            нажмите «Заказать» в его карточке или откройте страницу заявки.
          </p>
        </div>

        <form className="card order-form" ref={formRef} onSubmit={handleSubmit} noValidate>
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
      </section>
    </>
  );
}
