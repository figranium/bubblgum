import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { autoUpdate, flip, offset, shift, size, useFloating } from "@floating-ui/react-dom";
import { IconCalendar, IconChevronLeft, IconChevronRight, IconClock } from "@tabler/icons-react";
import { Button, IconButton } from "./index.jsx";
import { Field } from "./input.jsx";

const DAY = 86400000;
const pad = (value) => String(value).padStart(2, "0");
const localToday = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};
const dateKey = (day) => new Date(day).toISOString().slice(0, 10);
const numberDate = (value) => value ? Date.parse(value + "T00:00:00Z") : NaN;
const utc = (y, m, d) => {
  const date = new Date(0);
  date.setUTCFullYear(y, m, d);
  return date.valueOf();
};
const parts = (day) => {
  const d = new Date(day);
  return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCDay()];
};
const monthShift = (day, delta) => {
  const [y, m, d] = parts(day);
  return utc(y, m + delta, Math.min(d, new Date(utc(y, m + delta + 1, 0)).getUTCDate()));
};
const dateFormat = (options) => new Intl.DateTimeFormat(undefined, { ...options, timeZone: "UTC" });
const monthLabel = dateFormat({ month: "long", year: "numeric" });
const dayLabel = dateFormat({ dateStyle: "full" });
const dateLabel = dateFormat({ dateStyle: "medium" });
const weekdays = [0, 1, 2, 3, 4, 5, 6].map(n => Date.UTC(2024, 0, 7 + n));
const longWeekday = dateFormat({ weekday: "long" });
const shortWeekday = dateFormat({ weekday: "short" });

function Calendar({ value, min, max, choose }) {
  const today = localToday();
  const lower = numberDate(min), upper = numberDate(max), chosen = numberDate(value);
  const clamp = (day) => Math.max(Number.isFinite(lower) ? lower : -Infinity,
    Math.min(Number.isFinite(upper) ? upper : Infinity, day));
  const [active, moveTo] = useState(() => clamp(Number.isFinite(chosen) ? chosen : today));
  const focusDate = useRef(true);
  const activeButton = useRef(null);
  const [y, m] = parts(active);
  const first = utc(y, m, 1);
  const start = first - parts(first)[3] * DAY;
  const move = (day, focus = true) => {
    focusDate.current = focus;
    moveTo(clamp(day));
  };
  useLayoutEffect(() => {
    if (focusDate.current) activeButton.current?.focus({ preventScroll: true });
  }, [active]);
  function keyboard(event) {
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const dayOfWeek = parts(active)[3];
    let next;
    if (event.key in offsets) next = active + DAY * offsets[event.key];
    else if (event.key === "Home") next = active - DAY * dayOfWeek;
    else if (event.key === "End") next = active + DAY * (6 - dayOfWeek);
    else if (event.key === "PageUp") next = monthShift(active, event.shiftKey ? -12 : -1);
    else if (event.key === "PageDown") next = monthShift(active, event.shiftKey ? 12 : 1);
    else return;
    event.preventDefault();
    move(next);
  }
  return <>
    <div className="bg-picker-heading">
      <IconButton label="Previous month" icon={IconChevronLeft}
        disabled={clamp(first - DAY) >= first}
        onClick={() => move(monthShift(active, -1), false)} />
      <strong aria-live="polite">{monthLabel.format(active)}</strong>
      <IconButton label="Next month" icon={IconChevronRight}
        disabled={clamp(utc(y, m + 1, 1)) < utc(y, m + 1, 1)}
        onClick={() => move(monthShift(active, 1), false)} />
    </div>
    <table className="bg-calendar" role="grid" aria-label={monthLabel.format(active)}>
      <thead><tr>{weekdays.map(d => <th key={d} scope="col" aria-label={longWeekday.format(d)}>{shortWeekday.format(d)}</th>)}</tr></thead>
      <tbody>{Array.from({ length: 6 }, (_, row) => <tr key={row}>
        {Array.from({ length: 7 }, (_, col) => {
          const day = start + (row * 7 + col) * DAY;
          const key = dateKey(day);
          return <td key={day} aria-selected={key === value}>
            <button type="button" disabled={clamp(day) !== day}
              data-outside={parts(day)[1] !== m || undefined}
              data-today={day === today || undefined}
              ref={day === active ? activeButton : null} tabIndex={day === active ? 0 : -1}
              aria-label={dayLabel.format(day)} aria-current={day === today ? "date" : undefined}
              onKeyDown={keyboard} onClick={() => choose(key)}>{parts(day)[2]}</button>
          </td>;
        })}
      </tr>)}</tbody>
    </table>
    <div className="bg-picker-actions">
      <Button size="small" variant="tertiary" disabled={!value} onClick={() => choose("")}>Clear</Button>
      <Button size="small" disabled={clamp(today) !== today} onClick={() => choose(dateKey(today))}>Today</Button>
    </div>
  </>;
}

function Clock({ value, min, max, step, choose, input }) {
  const [draft, setDraft] = useState(() => {
    if (value) return value;
    if (min) return min;
    const now = new Date();
    return pad(now.getHours()) + ":" + pad(now.getMinutes());
  });
  const [hour = "", minute = "", second = "00"] = draft.split(":");
  const withSeconds = (step !== "any" && Number(step) > 0 && Number(step) % 60 !== 0) ||
    [value, min, max].some(v => v?.split(":").length > 2);
  const [error, setError] = useState("");
  const hourRef = useRef(null);
  useLayoutEffect(() => { hourRef.current?.focus({ preventScroll: true }); }, []);
  function update(index, value) {
    const next = [hour, minute, second];
    next[index] = value.replace(/\D/g, "").slice(0, 2);
    setDraft(next.join(":"));
    setError("");
  }
  function apply() {
    const values = [hour, minute, ...(withSeconds ? [second] : [])];
    if (values.some((v, i) => !v || +v < 0 || +v > (i === 0 ? 23 : 59))) {
      setError("Enter a valid 24-hour time.");
      return;
    }
    const next = values.map(pad).join(":");
    const validator = input.current.cloneNode(false);
    validator.value = next;
    if (!validator.validity.valid) {
      setError(validator.validationMessage || "Choose a time within the allowed range.");
      return;
    }
    choose(next);
  }
  return <>
    <p className="bg-picker-caption">24-hour time</p>
    <div className="bg-clock" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } }}>
      {[["Hour", hour], ["Minute", minute], ...(withSeconds ? [["Second", second]] : [])].map(([label, value], i) =>
        <label key={label}>{label}
          <input ref={i === 0 ? hourRef : undefined} inputMode="numeric" autoComplete="off"
            value={value} onChange={e => update(i, e.target.value)} />
        </label>
      )}
    </div>
    {error && <p role="alert" className="bg-picker-caption">{error}</p>}
    <div className="bg-picker-actions">
      <Button size="small" variant="tertiary" disabled={!value} onClick={() => choose("")}>Clear</Button>
      <Button size="small" variant="primary" onClick={apply}>Set time</Button>
    </div>
  </>;
}

function Picker({ type, label, error, success, value, defaultValue = "", disabled, readOnly, min, max,
  step, id: _id, style: _style, className: _class, children: _children, dangerouslySetInnerHTML: _html,
  placeholder, onInvalid, ...native }) {
  const [local, setLocal] = useState(String(defaultValue ?? ""));
  const selected = String(value ?? local);
  const [open, setOpen] = useState(false);
  const [invalid, setInvalid] = useState("");
  const input = useRef(null), trigger = useRef(null);
  const panelId = useId();
  const expanded = open && !disabled && !readOnly;
  const { refs, floatingStyles } = useFloating({ open: expanded, strategy: "fixed",
    placement: "bottom-start", whileElementsMounted: autoUpdate,
    middleware: [offset(8), flip({ padding: 10 }), shift({ padding: 10 }),
      size({ padding: 10, apply({ availableHeight, elements }) {
        elements.floating.style.maxHeight = Math.max(0, availableHeight) + "px";
      } })],
  });
  const setReference = useCallback((node) => {
    trigger.current = node;
    refs.setReference(node);
  }, [refs.setReference]);
  useEffect(() => {
    const node = input.current;
    const form = node?.form;
    const reset = () => { setLocal(String(defaultValue ?? "")); setInvalid(""); setOpen(false); };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue, native.form]);
  useEffect(() => {
    if (!expanded) return;
    const outside = (e) => {
      if (!trigger.current?.contains(e.target) && !refs.floating.current?.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [expanded, refs.floating]);
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function choose(next) {
    if (next !== selected) {
      const node = input.current;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(node, next);
      if (value === undefined) setLocal(next);
      setInvalid("");
      node.dispatchEvent(new Event("input", { bubbles: true }));
      node.dispatchEvent(new Event("change", { bubbles: true }));
    }
    close();
  }
  const Icon = type === "date" ? IconCalendar : IconClock;
  const display = type === "date" && Number.isFinite(numberDate(selected)) ?
    dateLabel.format(numberDate(selected)) : selected;
  const prompt = placeholder || (type === "date" ? "Choose a date" : "Choose a time");
  const portal = expanded && trigger.current?.ownerDocument;
  return <Field label={label} error={error || invalid} success={success}>
    {(id, err) => <>
      <input {...native} type={type} ref={input} min={min} max={max} step={step} value={selected}
        onChange={native.onChange ?? (() => {})} disabled={disabled} readOnly={readOnly}
        className="bg-picker-native" tabIndex={-1} aria-hidden="true"
        onInvalid={e => {
          onInvalid?.(e);
          if (e.defaultPrevented) return;
          e.preventDefault();
          setInvalid(e.currentTarget.validationMessage);
          if (e.currentTarget.form?.querySelector(":invalid") === e.currentTarget) trigger.current?.focus();
        }} />
      <button type="button" id={id} ref={setReference}
        className="bg-picker-trigger" disabled={disabled || readOnly} aria-label={label + ": " + (display || prompt)}
        aria-invalid={!!(error || invalid)} aria-describedby={err || native["aria-describedby"]}
        aria-haspopup="dialog" aria-expanded={expanded} aria-controls={expanded ? panelId : undefined}
        onClick={() => expanded ? close() : setOpen(true)}
        onKeyDown={e => { if (e.key === "ArrowDown" && !expanded) { e.preventDefault(); setOpen(true); } }}>
        <span data-placeholder={!display || undefined}>{display || prompt}</span>
        <Icon size={21} aria-hidden="true" />
      </button>
      {portal && createPortal(
        <div className="bg-picker-popup" id={panelId} role="dialog" aria-label={label}
          ref={refs.setFloating} style={floatingStyles}
          onKeyDown={e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } }}>
          {type === "date" ?
            <Calendar value={selected} min={min} max={max} choose={choose} /> :
            <Clock value={selected} min={min} max={max} step={step} choose={choose} input={input} />}
        </div>,
        trigger.current.closest("dialog[open]") || portal.body)}
    </>}
  </Field>;
}
export const DatePicker = (props) => <Picker {...props} type="date" />;
export const TimePicker = (props) => <Picker {...props} type="time" />;
