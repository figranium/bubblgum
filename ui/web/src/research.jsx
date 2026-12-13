import React, { useState, useEffect, useRef } from "react";
import { IconCopy, IconCheck } from "@tabler/icons-react";
import {
  StatusIndicator,
  ProgressBar,
  DataTable,
  KeyValueList,
  ComparisonTable,
  IconButton,
  AnimatedNumber,
} from "./index.jsx";
export function BenchmarkTable({ source, ...props }) {
  return (
    <div className="bg-benchmark">
      <DataTable {...props} highlightBest />
      {source && <small>{source}</small>}
    </div>
  );
}
export function ModelComparison({
  models,
  metrics,
  caption = "Model comparison",
}) {
  const columns = [
    { key: "metric", label: "Metric" },
    ...models.map((m) => ({ key: m.id, label: m.name })),
  ];
  const rows = metrics.map((m) => ({
    metric: m.label,
    ...Object.fromEntries(
      models.map((model) => [model.id, model.values[m.key] ?? "—"]),
    ),
  }));
  return <ComparisonTable columns={columns} rows={rows} caption={caption} />;
}
export function ExperimentStatus({ status, name }) {
  return (
    <StatusIndicator
      status={
        {
          completed: "success",
          failed: "error",
          running: "info",
          paused: "warning",
        }[status]
      }
    >
      {name && name + " · "}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </StatusIndicator>
  );
}
export function TrainingProgress({
  step,
  total,
  epoch,
  loss,
  label = "Training",
}) {
  return (
    <section className="bg-training">
      <ProgressBar label={label} value={step} max={total} />
      <KeyValueList
        items={[
          {
            label: "Step",
            value: (
              <>
                <AnimatedNumber value={step} /> / {total}
              </>
            ),
          },
          ...(epoch != null ? [{ label: "Epoch", value: epoch }] : []),
          ...(loss != null ? [{ label: "Loss", value: loss }] : []),
        ]}
      />
    </section>
  );
}
export function ResourceMeter({ label, value, max = 100, unit = "%" }) {
  return (
    <label className="bg-meter">
      <span>{label}</span>
      <meter min={0} value={value} max={max} />
      <span>
        {value} {unit}
      </span>
    </label>
  );
}
export function LogViewer({ lines, label = "Logs", limit = 500 }) {
  const [follow, set] = useState(true),
    box = useRef();
  useEffect(() => {
    if (follow) box.current.scrollTop = box.current.scrollHeight;
  }, [follow, lines]);
  return (
    <div className="bg-log">
      <label>
        <input
          type="checkbox"
          checked={follow}
          onChange={(e) => set(e.target.checked)}
        />{" "}
        Follow {label}
      </label>
      <pre
        ref={box}
        role="log"
        aria-live={follow ? "polite" : "off"}
        aria-label={label}
        tabIndex={0}
      >
        {lines.slice(-Math.max(1, limit)).map((line, i) => (
          <span key={Math.max(0, lines.length - limit) + i}>
            {line}
            {"\n"}
          </span>
        ))}
      </pre>
    </div>
  );
}
export function CodeBlock({ code, language = "Code" }) {
  const [state, set] = useState("Copy code");
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      set("Copied");
    } catch {
      set("Select the code to copy");
    }
  }
  return (
    <figure className="bg-code">
      <figcaption>
        {language}
        <span role="status">{state !== "Copy code" && state}</span>
        <IconButton
          label="Copy code"
          icon={state === "Copied" ? IconCheck : IconCopy}
          onClick={copy}
        />
      </figcaption>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </figure>
  );
}
export function Citation({ title, href, authors, year }) {
  return (
    <cite className="bg-citation">
      {authors && authors + ". "}
      <a href={href}>{title}</a>
      {year && " (" + year + ")"}
    </cite>
  );
}
