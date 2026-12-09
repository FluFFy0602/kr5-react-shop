import { useEffect, useMemo, useState } from 'react';
import FormField from './FormField.jsx';
import Select from './Select.jsx';
import DatePicker from './DatePicker.jsx';
import { CATEGORIES } from '../hooks/useProducts.js';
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

const TOPICS = [
  { value: '', label: 'Выберите тему' },
  { value: 'product', label: 'Заказ товара' },
  { value: 'consultation', label: 'Консультация' },
  { value: 'delivery', label: 'Доставка' },
];

const EMPTY = { product: '', name: '', email: '', phone: '', date: '', topic: 'product', comment: '', agreement: false };

// Consent is never restored from a draft: the user confirms it again
const DRAFT_SKIP = ['agreement'];

// Order form shared by the modal dialog and the /order page.
// products — options for the product select; productId — preselected product;
// draftKey — localStorage key of the draft (only the /order page keeps one).
export default function OrderForm({ products = [], productId = '', idPrefix = 'order', draftKey = '', onSuccess, onCancel, onProductChange, autoFocus = false }) {
  const initial = useMemo(() => ({ ...EMPTY, product: productId }), [productId]);
  const {
    values, errors, handleChange, handlePhoneChange, validateAll, reset, field, formRef, setValue, draftRestored,
  } = useForm(initial, RULES, { draftKey, draftSkip: DRAFT_SKIP });
  const [sending, setSending] = useState(false);
  const showToast = useToast();

  // A new product was chosen outside the form (dialog reopened, ?product= changed).
  // An empty productId does not clear the product restored from the draft.
  useEffect(() => {
    if (productId) setValue('product', productId);
  }, [productId, setValue]);

  useEffect(() => {
    onProductChange?.(values.product);
  }, [values.product, onProductChange]);

  // Products grouped by category; unavailable ones stay visible but disabled
  const productItems = useMemo(() => [
    { value: '', label: 'Выберите товар' },
    ...CATEGORIES.map((category) => ({
      group: category,
      options: products.filter((item) => item.category === category).map((item) => ({
        value: item.id,
        label: item.title,
        meta: item.isAvailable ? formatPrice(finalPriceOf(item)) : 'нет в наличии',
        image: `images/products/${item.id}-480.webp`,
        disabled: !item.isAvailable,
      })),
    })).filter((group) => group.options.length),
  ], [products]);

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

      {draftRestored && (
        <p className="draft-note" role="status">
          <span className="ico ico-clipboard" aria-hidden="true" />
          Мы восстановили черновик заявки, который вы не отправили.
          <button className="draft-note__clear" type="button" onClick={reset}>Очистить форму</button>
        </p>
      )}

      <FormField id={`${idPrefix}-product`} label="Товар" required error={errors.product}>
        <Select
          {...field('product', idPrefix)}
          value={values.product}
          onChange={(next) => setValue('product', next)}
          items={productItems}
          required
        />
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
          <DatePicker
            {...field('date', idPrefix)}
            min={today()}
            value={values.date}
            onChange={(next) => setValue('date', next)}
          />
        </FormField>

        <FormField id={`${idPrefix}-topic`} label="Тема заявки" required error={errors.topic}>
          <Select
            {...field('topic', idPrefix)}
            value={values.topic}
            onChange={(next) => setValue('topic', next)}
            items={TOPICS}
            required
          />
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
