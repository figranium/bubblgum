import React, { useRef, useState, useEffect, useId } from "react";
import { IconChevronDown, IconUpload } from "@tabler/icons-react";
import {
  Button,
  TextField,
  Slider,
  DropdownMenu,
  AnimatedNumber,
  MorphingSpinner,
} from "./index.jsx";
import { Field } from "./input.jsx";
import { useValue } from "./selection.jsx";
import { connectGroup } from "./runtime.js";
import { Reveal } from "./cascade.jsx";

export function ButtonGroup({ label, children }) {
  const group = useRef(null);
  useEffect(() => connectGroup(group.current), []);
  return (
    <div
      className="bg-chain bg-buttons"
      ref={group}
      role="group"
      aria-label={label}
    >
      {children}
    </div>
  );
}
export function ToggleButton({
  pressed,
  defaultPressed = false,
  onChange,
  onClick,
  ...button
}) {
  const [active, set] = useValue(pressed, defaultPressed, onChange);
  return (
    <Button
      {...button}
      pressed={active}
      onClick={(e) => {
        set(!active);
        onClick?.(e);
      }}
    />
  );
}
export function SplitButton({ label, items, onClick, icon, disabled }) {
  return (
    <div className="bg-split">
      <Button
        icon={icon}
        disabled={disabled}
        variant="primary"
        onClick={onClick}
      >
        {label}
      </Button>
      <DropdownMenu
        label={"More " + label + " options"}
        triggerIcon={IconChevronDown}
        disabled={disabled}
        items={items}
      />
    </div>
  );
}
export function LoadingButton({
  loading = false,
  loadingLabel = "Loading",
  children,
  disabled,
  ...props
}) {
  return (
    <Button
      {...props}
      disabled={disabled || loading}
      busy={loading}
      leading={
        loading ? <MorphingSpinner size="small" label={loadingLabel} /> : null
      }
    >
      {loading ? loadingLabel : children}
    </Button>
  );
}
export function PasswordField(props) {
  return <TextField {...props} type="password" />;
}
export function DatePicker(props) {
  return <TextField {...props} type="date" />;
}
export function TimePicker(props) {
  return <TextField {...props} type="time" />;
}
export function RangeSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = [min, max],
  onChange,
  disabled,
}) {
  const [[low, high], set] = useValue(value, defaultValue, onChange);
  const pct = (v) => (100 * (v - min)) / (max - min || 1) + "%";
  return (
    <fieldset className="bg-range">
      <legend>{label}</legend>
      <output>
        <AnimatedNumber value={low} /> – <AnimatedNumber value={high} />
      </output>
      <div className="bg-slider bg-dual">
        <div>
          <i style={{ left: pct(low), right: pct(max - high + min) }} />
        </div>
        {[low, high].map((v, i) => (
          <input
            key={i}
            type="range"
            aria-label={label + (i ? " maximum" : " minimum")}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            value={v}
            onChange={(e) => {
              const n = e.target.valueAsNumber;
              set(i ? [low, Math.max(low, n)] : [Math.min(high, n), high]);
            }}
          />
        ))}
      </div>
    </fieldset>
  );
}
export function OTPInput({
  length = 6,
  label = "Verification code",
  value,
  defaultValue = "",
  onChange,
  onComplete,
  disabled,
  name,
}) {
  const [code, set] = useValue(value, defaultValue, onChange);
  return (
    <Field label={label}>
      {(id) => (
        <input
          className="bg-otp"
          id={id}
          name={name}
          disabled={disabled}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern={"[0-9]{" + length + "}"}
          value={code}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "").slice(0, length);
            set(next);
            if (next.length === length && next !== code) onComplete?.(next);
          }}
        />
      )}
    </Field>
  );
}
export function FileUpload({
  label,
  accept,
  multiple = false,
  disabled,
  onChange,
  name,
}) {
  const [files, set] = useState([]);
  return (
    <div className="bg-upload">
      <label>
        <IconUpload aria-hidden />
        {label}
        <input
          name={name}
          type="file"
          multiple={multiple}
          disabled={disabled}
          accept={accept}
          onChange={(e) => {
            let list = Array.from(e.target.files);
            set(list);
            onChange?.(list);
          }}
        />
      </label>
      <output>{files.map((f) => f.name).join(", ")}</output>
    </div>
  );
}
export function Combobox({
  label,
  options,
  value,
  defaultValue,
  onChange,
  disabled,
  placeholder,
}) {
  const [chosen, select] = useValue(value, defaultValue, onChange);
  const [query, setQuery] = useState(null),
    [active, setActive] = useState(0),
    [open, set] = useState(false),
    id = useId(),
    list = id + "-list";
  const results = options.filter((o) =>
    o.label.toLowerCase().includes((query ?? "").toLowerCase()),
  );
  const enabled = results.filter((o) => !o.disabled);
  const pick = (o) => {
    if (o && !o.disabled) {
      select(o.value);
      close();
    }
  };
  function close() {
    set(false);
    setQuery(null);
    setActive(0);
  }
  useEffect(() => {
    if (open)
      document
        .getElementById(list + "-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, open, list]);
  return (
    <div className="bg-combo">
      <Field label={label}>
        {(input) => (
          <input
            id={input}
            role="combobox"
            autoComplete="off"
            placeholder={placeholder}
            aria-autocomplete="list"
            aria-controls={open ? list : undefined}
            aria-expanded={open}
            aria-activedescendant={
              open && enabled[active] ? list + "-" + active : undefined
            }
            disabled={disabled}
            value={
              query ?? options.find((o) => o.value === chosen)?.label ?? ""
            }
            onFocus={(e) => {
              set(true);
              e.target.select();
            }}
            onClick={() => set(true)}
            onBlur={close}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              set(true);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Escape" && open) {
                e.preventDefault();
                e.stopPropagation();
                close();
              }
              if (e.key === "Enter" && open) {
                e.preventDefault();
                pick(enabled[active]);
              }
              if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                set(true);
                const n = enabled.length || 1;
                setActive(
                  open ? (active + n + (e.key === "ArrowUp" ? -1 : 1)) % n : 0,
                );
              }
            }}
          />
        )}
      </Field>
      <Reveal open={open}>
        <div
          role="listbox"
          aria-label={label}
          id={list}
          onMouseDown={(e) => e.preventDefault()}
        >
          {results.map((o) => {
            const i = enabled.indexOf(o);
            return (
              <div
                role="option"
                key={o.value}
                id={i < 0 ? undefined : list + "-" + i}
                aria-disabled={o.disabled}
                aria-selected={i === active}
                onClick={() => pick(o)}
              >
                {o.label}
              </div>
            );
          })}
          {!results.length && <span role="status">No results</span>}
        </div>
      </Reveal>
    </div>
  );
}
