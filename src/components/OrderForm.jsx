import { useEffect, useMemo, useState } from 'react';
import FormField from './FormField.jsx';
import { useForm } from '../hooks/useForm.js';
import { useToast } from './Toast.jsx';
import { sendForm, today } from '../utils/validation.js';
import { finalPriceOf, formatPrice } from '../utils/price.js';

const RULES = {
  product: ['required'],
  name: ['required', 'min2'],
  email: ['required', 'email'],
  phone: ['required', 'phone'],
  date: ['futureDate'],
  topic: ['required'],
  agreement: ['checked'],
};

const EMPTY = { product: '', name: '', email: '', phone: '', date: '', topic: 'product', comment: '', agreement: false };

// Order form shared by the modal dialog and the /order page.
// products — options for the product select; productId — preselected product.
export default function OrderForm({ products = [], productId = '', idPrefix = 'order', onSuccess, onCancel, onProductChange, autoFocus = false }) {
  const initial = useMemo(() => ({ ...EMPTY, product: productId }), [productId]);
  const { values, errors, handleChange, handlePhoneChange, validateAll, reset, field, formRef, setValue } = useForm(initial, RULES);
  const [sending, setSending] = useState(false);
  const showToast = useToast();

  // A new product was chosen outside the form (dialog reopened, ?product= changed)
  useEffect(() => {
    setValue('product', productId);
  }, [productId, setValue]);

  useEffect(() => {
    onProductChange?.(values.product);
  }, [values.product, onProductChange]);

  const available = products.filter((item) => item.isAvailable);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending || !validateAll()) return;
    setSending(true);
    const response = await sendForm(values);
    setSending(false);
    if (response.ok) {
      const item = products.find((p) => p.id === values.product);
      reset();
      showToast(item ? `Заявка на «${item.title}» отправлена!` : 'Заявка успешно отправлена!');
      onSuccess?.(response);
    }
  };

  return (
    <form className="order-form" ref={formRef} onSubmit={handleSubmit} noValidate>
      <p className="order-form__note">
        Поля, отмеченные звёздочкой <span aria-hidden="true">(*)</span>, обязательны для заполнения.
      </p>

      <FormField id={`${idPrefix}-product`} label="Товар" required error={errors.product}>
        <select
          className="order-form__select"
          {...field('product', idPrefix)}
          value={values.product}
          onChange={handleChange}
          required
        >
          <option value="">Выберите товар</option>
          {available.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title} — {formatPrice(finalPriceOf(item))}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id={`${idPrefix}-name`} label="Имя" required error={errors.name}>
        <input
          className="order-form__input"
          {...field('name', idPrefix)}
          type="text"
          placeholder="Введите ваше имя"
          autoComplete="given-name"
          autoFocus={autoFocus}
          value={values.name}
          onChange={handleChange}
          required
          minLength={2}
        />
      </FormField>

      <div className="order-form__row">
        <FormField id={`${idPrefix}-email`} label="E-mail" required error={errors.email}>
          <input
            className="order-form__input"
            {...field('email', idPrefix)}
            type="email"
            placeholder="example@mail.ru"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            required
          />
        </FormField>

        <FormField id={`${idPrefix}-phone`} label="Телефон" required hint="Формат: +7 (900) 000-00-00" error={errors.phone}>
          <input
            className="order-form__input"
            {...field('phone', idPrefix, { hint: true })}
            type="tel"
            inputMode="tel"
            placeholder="+7 (900) 000-00-00"
            autoComplete="tel"
            maxLength={18}
            value={values.phone}
            onChange={handlePhoneChange}
            required
          />
        </FormField>
      </div>

      <div className="order-form__row">
        <FormField id={`${idPrefix}-date`} label="Дата связи" error={errors.date}>
          <input
            className="order-form__input"
            {...field('date', idPrefix)}
            type="date"
            min={today()}
            value={values.date}
            onChange={handleChange}
          />
        </FormField>

        <FormField id={`${idPrefix}-topic`} label="Тема заявки" required error={errors.topic}>
          <select
            className="order-form__select"
            {...field('topic', idPrefix)}
            value={values.topic}
            onChange={handleChange}
            required
          >
            <option value="">Выберите тему</option>
            <option value="product">Заказ товара</option>
            <option value="consultation">Консультация</option>
            <option value="delivery">Доставка</option>
          </select>
        </FormField>
      </div>

      <FormField id={`${idPrefix}-comment`} label="Комментарий">
        <textarea
          className="order-form__textarea"
          id={`${idPrefix}-comment`}
          name="comment"
          rows={4}
          placeholder="Укажите дополнительную информацию"
          value={values.comment}
          onChange={handleChange}
        />
      </FormField>

      <FormField id={`${idPrefix}-agreement`} label="Я согласен на обработку данных" required inline error={errors.agreement}>
        <input
          className="order-form__checkbox"
          {...field('agreement', idPrefix)}
          type="checkbox"
          checked={values.agreement}
          onChange={handleChange}
          required
        />
      </FormField>

      <div className="order-form__actions">
        {onCancel && (
          <button className="button button--secondary" type="button" onClick={onCancel}>
            Закрыть
          </button>
        )}
        <button
          className={`button button--primary${sending ? ' is-loading' : ''}`}
          type="submit"
          disabled={sending}
          aria-busy={sending}
        >
          {sending ? 'Отправляем…' : 'Отправить заявку'}
        </button>
      </div>
    </form>
  );
}
