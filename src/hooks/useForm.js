import { useCallback, useRef, useState } from 'react';
import { validate } from '../utils/validation.js';
import { caretAfterDigits, formatRuPhone } from '../utils/phone.js';

// Controlled form state with validation rules (see utils/validation.js).
// An error disappears as soon as the field value becomes valid.
export function useForm(initialValues, rules) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);

  const setValue = useCallback((name, value) => {
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      setErrors((prevErrors) => {
        if (!prevErrors[name]) return prevErrors;
        const fieldErrors = validate(next, { [name]: rules[name] || [] });
        const copy = { ...prevErrors };
        if (fieldErrors[name]) copy[name] = fieldErrors[name];
        else delete copy[name];
        return copy;
      });
      return next;
    });
  }, [rules]);

  const handleChange = useCallback((event) => {
    const { name, type, checked, value } = event.target;
    setValue(name, type === 'checkbox' ? checked : value);
  }, [setValue]);

  // Phone mask with caret preservation
  const handlePhoneChange = useCallback((event) => {
    const input = event.target;
    const typed = input.value;
    const caret = input.selectionStart ?? typed.length;
    const digitsBefore = typed.slice(0, caret).replace(/\D/g, '').length;
    const formatted = formatRuPhone(typed);
    setValue(input.name, formatted);
    // Typing at the end: React puts the caret at the end itself. Editing in the
    // middle: restore the caret after the same digit once the new value is rendered.
    if (formatted !== typed && caret < typed.length) {
      const position = caretAfterDigits(formatted, digitsBefore);
      requestAnimationFrame(() => {
        if (input.value === formatted) input.setSelectionRange(position, position);
      });
    }
  }, [setValue]);

  // Validates everything, focuses the first invalid field, returns true when valid
  const validateAll = useCallback(() => {
    const found = validate(values, rules);
    setErrors(found);
    const firstInvalid = Object.keys(rules).find((name) => found[name]);
    // Custom dropdowns are not form elements: they carry data-name instead of name
    if (firstInvalid) {
      formRef.current
        ?.querySelector(`[name="${firstInvalid}"], [data-name="${firstInvalid}"]`)
        ?.focus();
    }
    return !firstInvalid;
  }, [values, rules]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
  }, [initialValues]);

  // Props for an input: value, handlers and aria attributes for the error message
  const field = useCallback((name, idPrefix, { hint = false } = {}) => {
    const id = `${idPrefix}-${name}`;
    const describedBy = [hint && `${id}-hint`, errors[name] && `${id}-error`].filter(Boolean).join(' ');
    return {
      id,
      name,
      'aria-invalid': errors[name] ? 'true' : undefined,
      'aria-describedby': describedBy || undefined,
    };
  }, [errors]);

  return { values, errors, setValue, handleChange, handlePhoneChange, validateAll, reset, field, formRef };
}
