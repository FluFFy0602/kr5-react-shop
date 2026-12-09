import { useCallback, useEffect, useRef, useState } from 'react';
import { validate } from '../utils/validation.js';
import { caretAfterDigits, formatRuPhone } from '../utils/phone.js';

function readDraft(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : null;
  } catch {
    return null;
  }
}

// Only fields of the form with the same type as in initialValues are restored,
// so a tampered or outdated draft cannot inject unexpected values
function pickDraft(draft, initialValues, skip) {
  const picked = {};
  Object.keys(initialValues).forEach((name) => {
    if (!skip.includes(name) && draft && typeof draft[name] === typeof initialValues[name]) {
      picked[name] = draft[name];
    }
  });
  return picked;
}

const sameValues = (a, b, skip) => Object.keys(b).every((name) => skip.includes(name) || a[name] === b[name]);

// Stable default, so the save effect does not rerun on every render
const NO_SKIP = [];

// Controlled form state with validation rules (see utils/validation.js).
// An error disappears as soon as the field value becomes valid.
// draftKey: the values are kept in localStorage as a draft and restored on the next
// visit; reset() (after a successful submit) removes the draft. draftSkip: fields
// that are never saved (consent must be given again).
export function useForm(initialValues, rules, { draftKey = '', draftSkip = NO_SKIP } = {}) {
  const [draftRestored, setDraftRestored] = useState(() => {
    if (!draftKey) return false;
    return Object.keys(pickDraft(readDraft(draftKey), initialValues, draftSkip)).length > 0;
  });
  const [values, setValues] = useState(() => (
    draftKey ? { ...initialValues, ...pickDraft(readDraft(draftKey), initialValues, draftSkip) } : initialValues
  ));
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);

  // Save the draft on every change; an untouched form leaves no draft behind
  useEffect(() => {
    if (!draftKey) return;
    try {
      if (sameValues(values, initialValues, draftSkip)) {
        localStorage.removeItem(draftKey);
      } else {
        const draft = { ...values };
        draftSkip.forEach((name) => delete draft[name]);
        localStorage.setItem(draftKey, JSON.stringify(draft));
      }
    } catch {
      // storage is unavailable: the form still works, just without a draft
    }
  }, [values, initialValues, draftKey, draftSkip]);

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

  // Back to the initial values; the save effect then removes the draft
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setDraftRestored(false);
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

  return { values, errors, setValue, handleChange, handlePhoneChange, validateAll, reset, field, formRef, draftRestored };
}
