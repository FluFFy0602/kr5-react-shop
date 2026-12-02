// Russian phone mask: "7" becomes "+7", brackets, space and dashes are inserted
// only between digits, so Backspace never gets stuck on the mask.
export function formatRuPhone(raw) {
  if (/[^\d\s()+\-.]/.test(raw)) return raw;

  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';

  const hasCountryCode = digits[0] === '7' || digits[0] === '8';
  const national = hasCountryCode ? digits.slice(1) : digits;
  if (national.length > 10) return raw;
  if (!national.length) return '+7';

  let result = `+7 (${national.slice(0, 3)}`;
  if (national.length > 3) result += `) ${national.slice(3, 6)}`;
  if (national.length > 6) result += `-${national.slice(6, 8)}`;
  if (national.length > 8) result += `-${national.slice(8, 10)}`;
  return result;
}

// Caret stays after the same digit it was after before formatting
export function caretAfterDigits(formatted, digitsBefore) {
  if (digitsBefore <= 0) return formatted.search(/\d/) + 1 || formatted.length;
  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (/\d/.test(formatted[i])) {
      seen += 1;
      if (seen === digitsBefore) return i + 1;
    }
  }
  return formatted.length;
}

export const PHONE_PATTERN = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
