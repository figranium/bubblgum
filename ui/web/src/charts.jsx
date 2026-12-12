import React, { useState, useId } from "react";
import { Disclosure } from "./index.jsx";
const colors = [
  "primary",
  "brand",
  "on-info",
  "on-success",
  "on-warning",
  "on-error",
];
function Plot({ kind, items, label = kind, onSelect, columns = 7 }) {
  const [active, set] = useState(null),
    id = useId();
  const points = items.filter((o) => Number.isFinite(o.value));
  if (!points.length) return <p role="status">{label} · No data</p>;
  const spark = kind === "Sparkline",
    donut = kind === "Donut",
    heat = kind === "Heatmap",
    bars = kind === "Bar" || kind === "Histogram";
  const values = points.map((o) => o.value),
    xs = points.map((o, i) => o.x ?? i),
    n = points.length;
  const bottom = Math.min(0, ...values),
    top = Math.max(0, ...values),
    range = top - bottom || 1;
  const left = Math.min(...xs),
    right = Math.max(...xs);
  const w = 400,
    h = spark ? 66 : 176,
    pad = 12,
    dx = (w - 2 * pad) / n;
  const x = (i) =>
    bars
      ? pad + dx * (i + 0.5)
      : right === left
        ? w / 2
        : pad + ((w - pad * 2) * (xs[i] - left)) / (right - left);
  const y = (v) => h - pad - ((h - pad * 2) * (v - bottom)) / range;
  const path = points
    .map((o, i) => (i ? "L" : "M") + x(i) + " " + y(o.value))
    .join(" ");
  const sum = values.reduce((s, v) => s + Math.max(0, v), 0);
  if (donut && (bottom < 0 || !sum))
    return (
      <p role="status">
        {label} requires nonnegative values and a positive total.
      </p>
    );
  let start = 0;
  const describe = (o) =>
    o.label + (o.x != null ? " (" + o.x + ")" : "") + ": " + o.value;
  const cols = Math.max(1, Math.floor(columns)),
    rows = Math.ceil(n / cols);
  return (
    <figure className={"bg-chart" + (spark ? " bg-spark" : "")}>
      <figcaption id={id}>
        {label}
        <output>
          {points[active]
            ? describe(points[active])
            : donut
              ? "Total " + sum
              : describe(points[n - 1])}
        </output>
      </figcaption>
      <svg viewBox={"0 0 " + w + " " + h} role="group" aria-labelledby={id}>
        {!donut && !heat && !spark && (
          <path className="bg-axis" d={"M8 " + y(0) + "H392"} />
        )}
        {["Area", "Line", "Sparkline"].includes(kind) && (
          <>
            {kind === "Area" && (
              <path
                d={
                  path +
                  "L" +
                  x(n - 1) +
                  " " +
                  y(0) +
                  "L" +
                  x(0) +
                  " " +
                  y(0) +
                  "Z"
                }
                opacity=".14"
              />
            )}
            <path
              d={path}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </>
        )}
        {points.map((o, i) => {
          const pos = x(i),
            v = o.value,
            t = y(v),
            bw = dx * (kind === "Histogram" ? 0.97 : 0.7),
            ratio = (100 * v) / (sum || 1),
            angle = start;
          start += ratio;
          const select = () => {
            set(i);
            onSelect?.(o);
          };
          let mark;
          if (donut)
            mark = (
              <circle
                cx="200"
                cy="88"
                r="66"
                fill="none"
                stroke={
                  "var(--bubblgum-role-" + colors[i % colors.length] + ")"
                }
                strokeWidth={active === i ? 36 : 30}
                transform="rotate(-90 200 88)"
                pathLength="100"
                strokeDasharray={
                  Math.max(0.001, ratio - Math.min(0.45, ratio * 0.1)) + " 100"
                }
                strokeDashoffset={-angle}
              />
            );
          else if (heat)
            mark = (
              <rect
                x={12 + ((i % cols) * 376) / cols}
                y={8 + (Math.floor(i / cols) * 160) / rows}
                width={Math.max(1, 376 / cols - 3)}
                height={Math.max(1, 160 / rows - 3)}
                fillOpacity={0.14 + (0.86 * (v - bottom)) / range}
              />
            );
          else if (bars)
            mark = (
              <rect
                x={pos - bw / 2}
                y={Math.min(t, y(0))}
                width={bw}
                height={Math.max(1, Math.abs(y(0) - t))}
                rx={kind === "Bar" ? bw / 2 : 0}
              />
            );
          else
            mark = (
              <>
                <circle cx={pos} cy={t} r={active === i ? 7 : spark ? 2 : 4} />
                <circle cx={pos} cy={t} r={11} fill="transparent" />
              </>
            );
          return (
            <g
              key={o.id ?? i}
              tabIndex="0"
              role={onSelect ? "button" : "img"}
              aria-label={describe(o)}
              data-active={active === i}
              onPointerEnter={() => set(i)}
              onFocus={() => set(i)}
              onClick={select}
              onKeyDown={(e) => {
                if (["Enter", " "].includes(e.key)) {
                  e.preventDefault();
                  select();
                }
              }}
            >
              <title>{describe(o)}</title>
              {mark}
            </g>
          );
        })}
      </svg>
      {!spark && !donut && !heat && (
        <div className="bg-ends">
          <span>{points[0].label}</span>
          <span>{points.at(-1).label}</span>
        </div>
      )}
      <Disclosure label="View data">
        <ul>
          {points.map((o, i) => (
            <li key={o.id ?? i}>
              {onSelect ? (
                <button
                  type="button"
                  onClick={() => {
                    set(i);
                    onSelect(o);
                  }}
                >
                  {describe(o)}
                </button>
              ) : (
                describe(o)
              )}
            </li>
          ))}
        </ul>
      </Disclosure>
    </figure>
  );
}
export function BarChart(props) {
  return <Plot {...props} kind="Bar" />;
}
export function AreaChart(props) {
  return <Plot {...props} kind="Area" />;
}
export function LineChart(props) {
  return <Plot {...props} kind="Line" />;
}
export function ScatterChart(props) {
  return <Plot {...props} kind="Scatter" />;
}
export function DonutChart(props) {
  return <Plot {...props} kind="Donut" />;
}
export function Sparkline(props) {
  return <Plot {...props} kind="Sparkline" />;
}
export function Heatmap(props) {
  return <Plot {...props} kind="Heatmap" />;
}
export function Histogram({ samples, bins = 8, ...props }) {
  if (!samples) return <Plot {...props} kind="Histogram" />;
  const values = samples.filter(Number.isFinite);
  if (!values.length) return <Plot {...props} items={[]} kind="Histogram" />;
  const lo = Math.min(...values),
    hi = Math.max(...values),
    count = hi === lo ? 1 : Math.max(1, Math.min(100, Math.round(bins))),
    width = (hi - lo) / count || 1;
  const items = Array.from({ length: count }, (_, i) => ({
    label: [lo + i * width, lo + (i + 1) * width]
      .map((n) => +n.toPrecision(4))
      .join("–"),
    value: 0,
  }));
  values.forEach(
    (v) => items[Math.min(count - 1, Math.floor((v - lo) / width))].value++,
  );
  return <Plot {...props} items={items} kind="Histogram" />;
}
export {
  BarChart as Bar,
  AreaChart as Area,
  LineChart as Line,
  ScatterChart as Scatter,
  DonutChart as Donut,
};
