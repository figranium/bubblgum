import React, { useState, useLayoutEffect, useRef, useId } from "react";
import {
  IconPlus,
  IconMinus,
  IconSearch,
  IconEye,
  IconEyeOff,
} from "@tabler/icons-react";
import { IconButton } from "./index.jsx";
import { useValue } from "./selection.jsx";
import { AnimatedNumber } from "./number.jsx";
import { SingleSelect } from "./select.jsx";
import { reduced } from "./preference.js";
export function Field({ label, children, error, success = false }) {
  const id = useId();
  return (
    <div className="bg-field">
      <label htmlFor={id}>{label}</label>
      <div
        className="bg-field-shell"
        data-state={error ? "error" : success ? "success" : undefined}
      >
        {children(id, error ? id + "-error" : undefined)}
      </div>
      {error && <small id={id + "-error"}>{error}</small>}
    </div>
  );
}
// Native attributes stay available without opening up the visual contract.
function attributes({
  style,
  className,
  dangerouslySetInnerHTML,
  children,
  size,
  ...props
}) {
  return props;
}
export function TextField({ label, error, success, type = "text", onInput, ...props }) {
  const [show, setShow] = useState(false);
  const echo = useRef(null), frame = useRef(0), pulse = useRef(null);
  const masked = type === "password" && !show;
  useLayoutEffect(() => () => {
    if (frame.current) cancelAnimationFrame(frame.current);
    pulse.current?.cancel();
  }, [masked]);

  function inputMask(event) {
    const input = event.currentTarget;
    const { inputType, data, isComposing } = event.nativeEvent;
    onInput?.(event);
    // Only echo ordinary typing. Autofill, bulk insertion, and deletion stay quiet.
    if (!masked || inputType !== "insertText" || !data || [...data].length !== 1
        || isComposing || reduced()) return;
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const dot = echo.current;
      const caret = input.selectionEnd;
      if (!dot?.animate || input.type !== "password" || !caret || reduced()
          || document.activeElement !== input) return;
      const style = getComputedStyle(input);
      if (!style.fontFamily.includes("Bubblgum Password Mask")
          || !document.fonts?.check('16px "Bubblgum Password Mask"', "•")) return;
      // The masking font has a fixed 1em advance. Follow the insertion point,
      // even after a selection edit or when the native input has scrolled.
      const advance = parseFloat(style.fontSize);
      const left = parseFloat(style.paddingLeft);
      const right = input.clientWidth - parseFloat(style.paddingRight);
      const distance = (caret - .5) * advance;
      const x = (style.direction === "rtl" ? right - distance : left + distance)
        - input.scrollLeft;
      if (x - advance / 2 < left || x + advance / 2 > right) return;
      dot.style.left = input.offsetLeft + x + "px";
      dot.style.width = dot.style.height = advance + "px";
      pulse.current?.cancel();
      pulse.current = dot.animate([
        { transform: "translate(-50%, -50%) scale(.58)", opacity: .58 },
        { transform: "translate(-50%, -50%) scale(1.38)", opacity: 0 },
      ], { duration: 150, easing: "cubic-bezier(.16, .8, .3, 1)" });
    });
  }

  return (
    <Field label={label} error={error} success={success}>
      {(id, err) => (
        <>
          <input
            {...attributes(props)}
            id={id}
            type={type === "password" && show ? "text" : type}
            onInput={masked ? inputMask : onInput}
            aria-invalid={!!error}
            aria-describedby={err}
          />
          {masked && <span ref={echo} className="bg-password-echo" aria-hidden="true" />}
          {type === "password" && (
            <IconButton
              disabled={props.disabled}
              icon={show ? IconEyeOff : IconEye}
              label={show ? "Hide password" : "Show password"}
              onClick={() => setShow(!show)}
            />
          )}
        </>
      )}
    </Field>
  );
}
export function TextArea({ label, error, ...props }) {
  return (
    <Field label={label} error={error}>
      {(id, err) => (
        <textarea
          {...attributes(props)}
          id={id}
          aria-invalid={!!error}
          aria-describedby={err}
        />
      )}
    </Field>
  );
}
export function SearchField({
  label = "Search",
  onSearch,
  disabled,
  ...props
}) {
  const ref = useRef(null),
    id = useId();
  return (
    <div className="bg-field">
      <label htmlFor={id}>{label}</label>
      <div className="bg-input-chain">
        <div className="bg-field-shell">
          <input
            {...attributes(props)}
            ref={ref}
            disabled={disabled}
            id={id}
            type="search"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onSearch?.(e.currentTarget.value);
              }
            }}
          />
        </div>
        <IconButton
          disabled={disabled}
          icon={IconSearch}
          label="Search"
          variant="primary"
          onClick={() => onSearch?.(ref.current.value)}
        />
      </div>
    </div>
  );
}
export function SelectField({ label, options, error, success, ...props }) {
  if (!props.multiple && !(props.size > 1)) {
    return <SingleSelect {...attributes(props)} {...{ label, options, error, success }} />;
  }
  return (
    <Field label={label} error={error} success={success}>
      {(id, err) => (
        <select
          {...attributes(props)}
          size={props.size}
          aria-invalid={!!error}
          aria-describedby={err}
          id={id}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
export function NumberInput({
  label,
  min = 0,
  max = 99,
  step = 1,
  value,
  defaultValue = min,
  onChange,
  disabled = false,
}) {
  const [n, set] = useValue(value, defaultValue, onChange),
    [editing, setEditing] = useState(false),
    [draft, setDraft] = useState(""),
    ref = useRef(null),
    display = useRef(null),
    restoreFocus = useRef(false),
    finished = useRef(false),
    id = useId();
  const bound = (v) => Math.min(max, Math.max(min, Number(v.toFixed(10))));
  const update = (v) => {
    if (Number.isFinite(v)) set(bound(v));
  };
  function edit() {
    finished.current = false;
    setDraft(String(n));
    setEditing(true);
  }
  useLayoutEffect(() => {
    if (editing) {
      ref.current?.focus({ preventScroll: true });
      ref.current?.select();
    } else if (restoreFocus.current) {
      restoreFocus.current = false;
      display.current?.focus({ preventScroll: true });
    }
  }, [editing]);
  function finish(input, commit, returnFocus) {
    if (finished.current) return;
    finished.current = true;
    if (commit && !disabled) update(input.valueAsNumber);
    restoreFocus.current = returnFocus;
    setEditing(false);
  }
  return (
    <div className="bg-number">
      <span id={id}>{label}</span>
      <div className="bg-input-chain">
        <IconButton
          icon={IconMinus}
          variant="primary"
          label={"Decrease " + label}
          disabled={disabled || n <= min}
          onClick={() => update(n - step)}
        />
        <div className="bg-number-vessel">
          {editing ? (
            <input
              ref={ref}
              type="number"
              aria-labelledby={id}
              min={min}
              max={max}
              step={step}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={disabled}
              onBlur={(e) => finish(e.currentTarget, true, false)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" && e.key !== "Escape") return;
                e.preventDefault();
                e.stopPropagation();
                finish(e.currentTarget, e.key === "Enter", true);
              }}
            />
          ) : (
            <button
              ref={display}
              className="bg-number-value"
              type="button"
              disabled={disabled}
              onClick={edit}
              aria-label={label + ": " + n + ". Edit value"}
            >
              <AnimatedNumber value={n} />
            </button>
          )}
          <span className="bg-sr" aria-live="polite">
            {n}
          </span>
        </div>
        <IconButton
          icon={IconPlus}
          variant="primary"
          label={"Increase " + label}
          disabled={disabled || n >= max}
          onClick={() => update(n + step)}
        />
      </div>
    </div>
  );
}
