// Form validation: plain functions over a values object, so the rules are
// testable and the components only render the resulting error messages.
import { PHONE_PATTERN } from './phone.js';
import { ISO_PATTERN } from './date.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MESSAGES = {
  required: 'Заполните это поле.',
  email: 'Введите e-mail в формате name@example.ru.',
  phone: 'Введите телефон в формате +7 (900) 000-00-00.',
  tooShort: 'Слишком коротко: нужно хотя бы 2 символа.',
  date: 'Выберите дату не раньше сегодняшней.',
  dateFormat: 'Введите дату в формате дд.мм.гггг, например 15.12.2026.',
  agreement: 'Нужно согласие на обработку данных.',
};

export function today() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

// rules: { field: ['required', 'email', 'phone', 'min2', 'futureDate', 'checked'] }
export function validate(values, rules) {
  const errors = {};
  Object.entries(rules).forEach(([name, list]) => {
    const value = values[name];
    const text = typeof value === 'string' ? value.trim() : value;
    for (const rule of list) {
      let message = '';
      if (rule === 'required' && !text) message = MESSAGES.required;
      if (rule === 'checked' && !value) message = MESSAGES.agreement;
      if (text && rule === 'email' && !EMAIL_PATTERN.test(text)) message = MESSAGES.email;
      if (text && rule === 'phone' && !PHONE_PATTERN.test(text)) message = MESSAGES.phone;
      if (text && rule === 'min2' && text.length < 2) message = MESSAGES.tooShort;
      // The date picker stores ISO for a real date and the raw text for anything else
      if (text && rule === 'futureDate') {
        if (!ISO_PATTERN.test(text)) message = MESSAGES.dateFormat;
        else if (text < today()) message = MESSAGES.date;
      }
      if (message) {
        errors[name] = message;
        break;
      }
    }
  });
  return errors;
}

// Simulated POST: the "server" answers in 0.9 s. Later this becomes fetch(url, { method: 'POST' }).
export function sendForm(data) {
  console.log('Отправка формы (имитация):', data);
  return new Promise((resolve) => {
    setTimeout(() => resolve({ ok: true, id: Date.now() }), 900);
  });
}
