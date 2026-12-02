import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ISO_PATTERN,
  MONTHS,
  WEEKDAYS,
  addDays,
  fromISO,
  fromRu,
  longLabel,
  maskRu,
  sameDay,
  shiftMonths,
  toISO,
  toRu,
} from '../utils/date.js';

// Russian date picker (ported from js/datepicker.js of the HTML version).
// WAI-ARIA "Date Picker Dialog": a text field дд.мм.гггг with automatic dots plus
// a calendar button that opens a non-modal dialog with a Monday-first date grid.
//
// value: ISO yyyy-mm-dd for a real date, '' when empty, or the raw typed text when it
// is not a valid date — the form validator turns that into a format error.
export default function DatePicker({
  id,
  name,
  value,
  onChange,
  min,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}) {
  const isISO = ISO_PATTERN.test(value || '');
  const selected = isISO ? fromISO(value) : null;
  const shownText = isISO ? toRu(selected) : (value || '');

  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [view, setView] = useState(() => new Date());
  const [focused, setFocused] = useState(null);
  const focusDayRef = useRef(false);

  const wrapperRef = useRef(null);
  const fieldRef = useRef(null);
  const popupRef = useRef(null);
  const gridRef = useRef(null);
  const textRef = useRef(null);
  const toggleRef = useRef(null);

  const minDate = fromISO(min);
  const isBeforeMin = (date) => Boolean(minDate) && toISO(date) < toISO(minDate);

  const focusDay = (date) => {
    focusDayRef.current = true;
    setFocused(date);
    if (date.getMonth() !== view.getMonth() || date.getFullYear() !== view.getFullYear()) {
      setView(new Date(date.getFullYear(), date.getMonth(), 1));
    }
  };

  // Move DOM focus to the focused day after it has been rendered
  useEffect(() => {
    if (!open || !focused || !focusDayRef.current) return;
    focusDayRef.current = false;
    gridRef.current?.querySelector(`[data-date="${toISO(focused)}"]`)?.focus();
  }, [open, focused, view]);

  const openCalendar = () => {
    if (open) return;
    let start = selected || new Date();
    if (minDate && toISO(start) < toISO(minDate)) start = minDate;
    setView(new Date(start.getFullYear(), start.getMonth(), 1));
    setUp(false);
    setOpen(true);
    focusDay(start);
  };

  // Open upwards when there is no room below; inside a <dialog> its own box is the limit
  useLayoutEffect(() => {
    if (!open) return;
    const box = fieldRef.current.getBoundingClientRect();
    const frame = wrapperRef.current.closest('dialog')?.getBoundingClientRect() || { top: 0, bottom: window.innerHeight };
    const below = frame.bottom - box.bottom;
    setUp(below < popupRef.current.offsetHeight + 16 && box.top - frame.top > below);
  }, [open]);

  const closeCalendar = (restoreFocus = true) => {
    setOpen(false);
    setUp(false);
    if (restoreFocus) toggleRef.current?.focus();
  };

  const choose = (date) => {
    if (isBeforeMin(date)) return;
    onChange(date ? toISO(date) : '');
    closeCalendar(false);
    textRef.current?.focus();
  };

  // Click outside closes the calendar
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) closeCalendar(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // ---- Text field ----
  // Dots are added while typing at the end; a complete valid date is stored as ISO,
  // anything else is stored as typed so the validator can report the format error.
  const handleInput = (event) => {
    const input = event.target;
    const atEnd = input.selectionStart === input.value.length;
    const typed = atEnd ? maskRu(input.value) : input.value;
    const date = fromRu(typed);
    onChange(date ? toISO(date) : typed.trim() ? typed : '');
  };

  // ---- Grid ----
  const handleGridKeyDown = (event, current) => {
    const weekday = (current.getDay() + 6) % 7;
    const moves = {
      ArrowLeft: () => addDays(current, -1),
      ArrowRight: () => addDays(current, 1),
      ArrowUp: () => addDays(current, -7),
      ArrowDown: () => addDays(current, 7),
      Home: () => addDays(current, -weekday),
      End: () => addDays(current, 6 - weekday),
      PageUp: () => shiftMonths(current, event.shiftKey ? -12 : -1),
      PageDown: () => shiftMonths(current, event.shiftKey ? 12 : 1),
    };
    if (moves[event.key]) {
      event.preventDefault();
      focusDay(moves[event.key]());
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(current);
    }
  };

  const handlePopupKeyDown = (event) => {
    if (event.key === 'Escape') {
      // Esc closes the calendar but not the surrounding <dialog>
      event.preventDefault();
      event.stopPropagation();
      closeCalendar();
    } else if (event.key.length === 1) {
      event.stopPropagation(); // letters must not trigger the site hotkeys
    }
  };

  const changeMonth = (delta) => {
    setView(new Date(view.getFullYear(), view.getMonth() + delta, 1));
    setFocused((prev) => shiftMonths(prev || view, delta));
  };

  // 6 weeks starting from the Monday on or before the 1st of the shown month
  const start = new Date(view.getFullYear(), view.getMonth(), 1);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const today = new Date();
  const prevDisabled = Boolean(minDate) && new Date(view.getFullYear(), view.getMonth(), 0) < minDate;
  const titleId = `${id}-calendar-title`;
  const popupId = `${id}-calendar`;

  return (
    <div
      className={`datepicker${open ? ' is-open' : ''}${up ? ' datepicker--up' : ''}`}
      ref={wrapperRef}
      onBlur={(event) => {
        if (open && !wrapperRef.current.contains(event.relatedTarget)) closeCalendar(false);
      }}
    >
      <div className="datepicker__field" ref={fieldRef}>
        <input
          ref={textRef}
          className="order-form__input datepicker__input"
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="дд.мм.гггг"
          maxLength={10}
          value={shownText}
          onChange={handleInput}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' && event.altKey) {
              event.preventDefault();
              openCalendar();
            }
          }}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
        />
        <button
          ref={toggleRef}
          className="datepicker__toggle"
          type="button"
          aria-label="Выбрать дату в календаре"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={popupId}
          onClick={() => (open ? closeCalendar() : openCalendar())}
        >
          <span className="ico ico-calendar" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={popupRef}
        className="datepicker__popup"
        id={popupId}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        hidden={!open}
        onKeyDown={handlePopupKeyDown}
      >
        <div className="datepicker__head">
          <button className="datepicker__nav" type="button" aria-label="Предыдущий месяц" disabled={prevDisabled} onClick={() => changeMonth(-1)}>
            <span className="ico ico-chevron-left" aria-hidden="true" />
          </button>
          <h2 className="datepicker__title" id={titleId} aria-live="polite">
            {MONTHS[view.getMonth()]} {view.getFullYear()}
          </h2>
          <button className="datepicker__nav" type="button" aria-label="Следующий месяц" onClick={() => changeMonth(1)}>
            <span className="ico ico-chevron-right" aria-hidden="true" />
          </button>
        </div>

        <table className="datepicker__grid" role="grid" aria-labelledby={titleId} ref={gridRef}>
          <thead>
            <tr>
              {WEEKDAYS.map(([short, full], index) => (
                <th
                  key={short}
                  scope="col"
                  abbr={full}
                  className={`datepicker__weekday${index > 4 ? ' datepicker__weekday--weekend' : ''}`}
                >
                  {short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }, (_, week) => (
              <tr key={week}>
                {Array.from({ length: 7 }, (__, day) => {
                  const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + week * 7 + day);
                  const classes = ['datepicker__day'];
                  if (date.getMonth() !== view.getMonth()) classes.push('is-outside');
                  if (day > 4) classes.push('is-weekend');
                  const isToday = sameDay(date, today);
                  if (isToday) classes.push('is-today');
                  const isSelected = sameDay(date, selected);
                  if (isSelected) classes.push('is-selected');
                  const disabled = isBeforeMin(date);
                  return (
                    <td key={day} aria-selected={isSelected || undefined}>
                      <button
                        className={classes.join(' ')}
                        type="button"
                        tabIndex={sameDay(date, focused) ? 0 : -1}
                        data-date={toISO(date)}
                        aria-label={longLabel(date)}
                        aria-current={isToday ? 'date' : undefined}
                        aria-disabled={disabled || undefined}
                        onClick={() => !disabled && choose(date)}
                        onKeyDown={(event) => handleGridKeyDown(event, date)}
                      >
                        {date.getDate()}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="datepicker__foot">
          <button className="datepicker__action" type="button" onClick={() => choose(new Date())}>Сегодня</button>
          <button className="datepicker__action" type="button" onClick={() => choose(null)}>Очистить</button>
        </div>
      </div>
    </div>
  );
}
