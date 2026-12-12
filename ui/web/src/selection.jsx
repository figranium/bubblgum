import React, { useState, useRef, useEffect, useId } from "react";
import { IconCheck, IconMinus } from "@tabler/icons-react";
import { AnimatedNumber } from "./number.jsx";
import { Button } from "./index.jsx";
import { connectGroup } from "./runtime.js";
export function useValue(value, initial, onChange) {
  const [local, setLocal] = useState(initial);
  return [
    value ?? local,
    (next) => {
      if (value === undefined) setLocal(next);
      onChange?.(next);
    },
  ];
}
export function Switch({
  label,
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
}) {
  const [on, set] = useValue(checked, defaultChecked, onChange);
  return (
    <label className="bg-select-row">
      <span>{label}</span>
      <span className="bg-switch">
        <input
          type="checkbox"
          role="switch"
          checked={on}
          disabled={disabled}
          onChange={(e) => set(e.target.checked)}
        />
        <span className="bg-switch-track">
          <span className="bg-switch-thumb" />
        </span>
      </span>
    </label>
  );
}
export function Checkbox({
  label,
  checked,
  defaultChecked = false,
  indeterminate = false,
  onChange,
  disabled = false,
}) {
  const [on, set] = useValue(checked, defaultChecked, onChange),
    ref = useRef(null);
  useEffect(() => {
    ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className="bg-select-row bg-check">
      <input
        ref={ref}
        type="checkbox"
        checked={on}
        disabled={disabled}
        onChange={(e) => set(e.target.checked)}
      />
      <span className="bg-indicator">
        {indeterminate ? (
          <IconMinus size={18} />
        ) : on ? (
          <IconCheck size={18} />
        ) : null}
      </span>
      <span>{label}</span>
    </label>
  );
}
export function RadioGroup({ label, options, value, defaultValue, onChange }) {
  const [v, set] = useValue(
      value,
      defaultValue ?? options.find((o) => !o.disabled)?.value,
      onChange,
    ),
    id = useId();
  return (
    <fieldset className="bg-radio-group">
      <legend>{label}</legend>
      {options.map((o) => (
        <label className="bg-select-row bg-radio" key={o.value}>
          <input
            type="radio"
            name={id}
            value={o.value}
            checked={v === o.value}
            disabled={o.disabled}
            onChange={() => set(o.value)}
          />
          <span className="bg-indicator">
            <span />
          </span>
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}
export function ChipGroup({
  label,
  options,
  value,
  defaultValue = [],
  onChange,
}) {
  const [selected, set] = useValue(value, defaultValue, onChange),
    ref = useRef(null);
  useEffect(() => connectGroup(ref.current), []);
  return (
    <div
      className="bg-chain bg-chips"
      role="group"
      aria-label={label}
      ref={ref}
    >
      {options.map((o) => (
        <Button
          key={o.value}
          size="small"
          icon={o.icon}
          pressed={selected.includes(o.value)}
          disabled={o.disabled}
          onClick={() =>
            set(
              selected.includes(o.value)
                ? selected.filter((x) => x !== o.value)
                : [...selected, o.value],
            )
          }
        >
          {o.label}
        </Button>
      ))}
    </div>
  );
}
export function Slider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = min,
  onChange,
  disabled = false,
}) {
  const [v, set] = useValue(value, defaultValue, onChange),
    id = useId(),
    [drag, setDrag] = useState(false);
  const p = Math.max(0, Math.min(1, (v - min) / (max - min || 1)));
  return (
    <div className="bg-slider">
      <label htmlFor={id}>
        {label}
        <output>
          <AnimatedNumber value={v} />
        </output>
      </label>
      <div className="bg-slider-body" data-drag={drag}>
        <svg viewBox="0 0 320 48" preserveAspectRatio="none" aria-hidden="true">
          <path fill="var(--bubblgum-role-surface)" d={track(p, drag)} />
          <path
            fill="var(--bubblgum-color-pink)"
            d={track(p, drag, 16 + p * 288)}
          />
        </svg>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={v}
          disabled={disabled}
          onChange={(e) => set(e.target.valueAsNumber)}
          onPointerDown={() => setDrag(true)}
          onPointerUp={() => setDrag(false)}
          onPointerCancel={() => setDrag(false)}
          onBlur={() => setDrag(false)}
        />
      </div>
    </div>
  );
}
function track(p, drag, end = 304) {
  const x = 16 + p * 288,
    pts = Array.from({ length: 33 }, (_, i) => {
      const a = 16 + ((end - 16) * i) / 32;
      return [a, 5 + (drag ? 8 : 3) * Math.exp(-0.5 * ((a - x) / 30) ** 2)];
    });
  return (
    "M" +
    pts.map(([a, b]) => a + " " + (24 - b)).join("L") +
    "Q" +
    (end + 5) +
    " 24 " +
    end +
    " " +
    (24 + pts.at(-1)[1]) +
    "L" +
    pts
      .slice()
      .reverse()
      .map(([a, b]) => a + " " + (24 + b))
      .join("L") +
    "Q11 24 16 " +
    (24 - pts[0][1]) +
    "Z"
  );
}
