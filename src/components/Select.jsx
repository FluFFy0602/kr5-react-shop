import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

// Custom dropdown in the site style (ported from js/select.js of the HTML version).
// WAI-ARIA "select-only combobox": the combobox keeps focus, the highlighted option
// is announced through aria-activedescendant.
//
// items: options { value, label, meta?, image?, disabled? } and/or groups { group, options: [...] }.
// Keyboard: arrows, Alt+arrows, Home/End, PageUp/PageDown, Enter/Space, Esc, Tab, type-ahead.
function flatten(items) {
  return items.flatMap((item) => (item.options ? item.options : [item]));
}

function OptionContent({ option }) {
  return (
    <>
      {option.image && (
        <img className="select__thumb" src={option.image} alt="" width="48" height="30" loading="lazy" />
      )}
      <span className="select__text">{option.label}</span>
      {option.meta && <span className="select__meta">{option.meta}</span>}
    </>
  );
}

export default function Select({
  id,
  name,
  value,
  onChange,
  items,
  inline = false,
  required = false,
  disabled = false,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}) {
  const autoId = useId();
  const baseId = id || `select-${autoId.replace(/:/g, '')}`;
  const labelId = `${baseId}-label`;
  const listboxId = `${baseId}-listbox`;

  const options = useMemo(() => flatten(items), [items]);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = options[selectedIndex];

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [up, setUp] = useState(false);
  const [maxHeight, setMaxHeight] = useState(320);
  const wrapperRef = useRef(null);
  const comboRef = useRef(null);
  const listRef = useRef(null);
  const typed = useRef({ text: '', timer: 0 });

  const isEnabled = useCallback((index) => Boolean(options[index] && !options[index].disabled), [options]);

  const step = useCallback((from, delta) => {
    let index = from;
    for (let i = 0; i < options.length; i += 1) {
      index += delta;
      if (index < 0 || index >= options.length) return from;
      if (isEnabled(index)) return index;
    }
    return from;
  }, [options, isEnabled]);

  const openList = () => {
    if (open || disabled) return;
    // Open upwards when there is no room below; inside a <dialog> its own box is the limit
    const box = comboRef.current.getBoundingClientRect();
    const frame = comboRef.current.closest('dialog')?.getBoundingClientRect() || { top: 0, bottom: window.innerHeight };
    const below = frame.bottom - box.bottom - 12;
    const above = box.top - frame.top - 12;
    const needed = Math.min(options.length * 44 + 12, 320);
    const goUp = below < needed && above > below;
    setUp(goUp);
    setMaxHeight(Math.max(160, Math.min(320, goUp ? above : below)));
    setActive(isEnabled(selectedIndex) ? selectedIndex : step(-1, 1));
    setOpen(true);
  };

  const closeList = () => {
    setOpen(false);
    setUp(false);
    setActive(-1);
  };

  const choose = (index) => {
    if (!isEnabled(index)) return;
    if (options[index].value !== value) onChange(options[index].value);
  };

  // Keep the highlighted option visible
  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector(`#${CSS.escape(`${baseId}-option-${active}`)}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, baseId]);

  // Click outside closes the list
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) closeList();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // The <label for=id> cannot focus a <div>: move focus to the combobox ourselves
  useEffect(() => {
    const label = document.querySelector(`label[for="${CSS.escape(baseId)}"]`);
    if (!label) return undefined;
    if (!label.id) label.id = labelId;
    const onClick = (event) => {
      event.preventDefault();
      comboRef.current?.focus();
    };
    label.addEventListener('click', onClick);
    return () => label.removeEventListener('click', onClick);
  }, [baseId, labelId]);

  useEffect(() => () => clearTimeout(typed.current.timer), []);

  // Type-ahead: letters jump to the first matching option, as in a native select
  const typeAhead = (char) => {
    const state = typed.current;
    clearTimeout(state.timer);
    state.text += char.toLowerCase();
    state.timer = setTimeout(() => { state.text = ''; }, 600);
    const start = open ? active : selectedIndex;
    const order = options.map((_, i) => (start + 1 + i) % options.length);
    const match = order.find((i) => isEnabled(i) && options[i].label.toLowerCase().startsWith(state.text));
    if (match === undefined) return;
    if (open) setActive(match);
    else choose(match);
  };

  const handleKeyDown = (event) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (!open) { openList(); return; }
        if (event.altKey) { choose(active); closeList(); return; }
        setActive(step(active, event.key === 'ArrowDown' ? 1 : -1));
        return;
      case 'Home':
      case 'End':
        event.preventDefault();
        if (!open) openList();
        setActive(event.key === 'Home' ? step(-1, 1) : step(options.length, -1));
        return;
      case 'PageDown':
      case 'PageUp': {
        if (!open) return;
        event.preventDefault();
        let next = active;
        for (let i = 0; i < 10; i += 1) next = step(next, event.key === 'PageDown' ? 1 : -1);
        setActive(next);
        return;
      }
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (event.key === ' ' && typed.current.text) { typeAhead(' '); return; }
        if (open) { choose(active); closeList(); } else { openList(); }
        return;
      case 'Escape':
        if (open) {
          event.preventDefault();
          event.stopPropagation(); // do not close the surrounding <dialog>
          closeList();
        }
        return;
      case 'Tab':
        if (open) { choose(active); closeList(); }
        return;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          event.stopPropagation(); // letters must not trigger the site hotkeys
          typeAhead(event.key);
        }
    }
  };

  let index = -1;
  const renderOption = (option) => {
    index += 1;
    const optionIndex = index;
    const classes = ['select__option'];
    if (!option.value) classes.push('select__option--placeholder');
    if (optionIndex === active) classes.push('is-active');
    return (
      <li
        key={`${option.value}-${optionIndex}`}
        id={`${baseId}-option-${optionIndex}`}
        className={classes.join(' ')}
        role="option"
        aria-selected={optionIndex === selectedIndex}
        aria-disabled={option.disabled || undefined}
        onMouseMove={() => {
          if (!option.disabled && optionIndex !== active) setActive(optionIndex);
        }}
        onClick={() => {
          if (option.disabled) return;
          choose(optionIndex);
          closeList();
          comboRef.current?.focus();
        }}
      >
        <span className="ico ico-check select__check" aria-hidden="true" />
        <OptionContent option={option} />
      </li>
    );
  };

  const wrapperClasses = ['select'];
  if (inline) wrapperClasses.push('select--inline');
  if (open) wrapperClasses.push('is-open');
  if (up) wrapperClasses.push('select--up');
  if (!value) wrapperClasses.push('select--placeholder');

  return (
    <div className={wrapperClasses.join(' ')} ref={wrapperRef}>
      <div
        ref={comboRef}
        id={baseId}
        data-name={name}
        className="select__combo order-form__select"
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={labelId}
        aria-activedescendant={open && active >= 0 ? `${baseId}-option-${active}` : undefined}
        aria-required={required || undefined}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        aria-disabled={disabled}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          if (!wrapperRef.current?.contains(event.relatedTarget)) closeList();
        }}
      >
        <span className="select__value">{selected && <OptionContent option={selected} />}</span>
      </div>

      <ul
        ref={listRef}
        id={listboxId}
        className="select__listbox"
        role="listbox"
        tabIndex={-1}
        aria-labelledby={labelId}
        hidden={!open}
        style={{ maxHeight }}
        // mousedown keeps focus on the combobox; click picks the option
        onMouseDown={(event) => event.preventDefault()}
      >
        {items.map((item, groupIndex) => (item.options ? (
          <li className="select__group" role="group" aria-labelledby={`${baseId}-group-${groupIndex}`} key={item.group}>
            <span className="select__group-label" id={`${baseId}-group-${groupIndex}`}>{item.group}</span>
            <ul role="none">{item.options.map(renderOption)}</ul>
          </li>
        ) : renderOption(item)))}
      </ul>
    </div>
  );
}
