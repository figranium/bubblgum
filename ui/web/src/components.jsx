import React, { useEffect, useRef, useState, useId } from "react";
import { interpolate } from "./flubber.js";
import { shapes } from "@bubblgum/shapes";
import { shapeWeights as weights } from "@bubblgum/motion/core";
import { useReduced } from "./preference.js";
import { IconX, IconChevronDown } from "@tabler/icons-react";
import { Button, IconButton, AnimatedNumber } from "./index.jsx";
import { Reveal } from "./cascade.jsx";
const morphs = new Map();
export function MorphingSpinner({ label = "Loading", size = "standard" }) {
  const quiet = useReduced(),
    ref = useRef(null),
    path = useRef(null),
    group = useRef(null);
  useEffect(() => {
    let visible = false,
      raf = 0,
      last = 0,
      elapsed = 0,
      angle = 0,
      current = "flower",
      next,
      interp;
    function choose() {
      const pool = Object.keys(weights).filter(
        (k) => k !== current && shapes[k],
      );
      let n = Math.random() * pool.reduce((s, k) => s + weights[k], 0);
      next = pool.find((k) => (n -= weights[k]) < 0) || pool.at(-1);
      const key = current + ":" + next;
      if (!morphs.has(key))
        morphs.set(
          key,
          interpolate(shapes[current].path, shapes[next].path, {
            maxSegmentLength: 4,
          }),
        );
      interp = morphs.get(key);
    }
    function tick(now) {
      raf = 0;
      const dt = last ? Math.min(40, now - last) : 0;
      last = now;
      elapsed += dt;
      angle = (angle + dt * 0.25) % 360;
      const t = Math.min(1, elapsed / 550);
      path.current.setAttribute("d", interp(t * t * (3 - 2 * t)));
      group.current.setAttribute("transform", "rotate(" + angle + " 50 50)");
      if (t === 1) {
        current = next;
        elapsed = 0;
        choose();
      }
      raf = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      if (visible && !document.hidden && !quiet) {
        if (!interp) choose();
        raf = requestAnimationFrame(tick);
      } else if (quiet) {
        path.current.setAttribute("d", shapes[current].path);
        group.current.removeAttribute("transform");
        elapsed = 0;
        angle = 0;
      }
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(ref.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [quiet]);
  return (
    <span
      ref={ref}
      className="bg-spinner"
      data-size={size}
      role="status"
      aria-label={label}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g ref={group}>
          <path ref={path} d={shapes.flower.path} />
        </g>
      </svg>
    </span>
  );
}
export function ProgressBar({ value, max = 100, label = "Progress" }) {
  const v = Math.max(0, Math.min(100, Number.isFinite(value) && Number.isFinite(max) && max > 0 ? (value / max) * 100 : 0));
  return (
    <div className="bg-progress">
      <div className="bg-progress-label">
        {label}
        <AnimatedNumber value={Math.round(v) + "%"} />
      </div>
      <div
        className="bg-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={v}
      >
        <div style={{ width: v + "%" }} />
      </div>
    </div>
  );
}
export function Badge({ children }) {
  return <span className="bg-badge">{children}</span>;
}
export function Counter({ value }) {
  return (
    <Badge>
      <AnimatedNumber value={value} />
    </Badge>
  );
}
export function StatusIndicator({ children, status = "neutral" }) {
  return (
    <span className="bg-status" data-status={status}>
      <i />
      {children}
    </span>
  );
}
export function Skeleton({ lines = 3 }) {
  const ref = useRef(),
    [visible, set] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      data-active={visible}
      className="bg-skeleton"
      role="status"
      aria-label="Loading content"
    >
      {Array.from({ length: Math.max(1, Math.min(10, lines)) }, (_, i) => (
        <i key={i} style={{ width: i === lines - 1 ? "65%" : "100%" }} />
      ))}
    </div>
  );
}
export function EmptyState({ title, children, action }) {
  return (
    <section className="bg-empty">
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </section>
  );
}
export function InlineAlert({ children, title, kind = "info" }) {
  return (
    <div
      className="bg-alert"
      data-kind={kind}
      role={kind === "error" ? "alert" : "status"}
    >
      {title && <strong>{title}</strong>}
      {children}
    </div>
  );
}
export function Toast({ children, onDismiss, action }) {
  return (
    <div className="bg-toast" role="status">
      <span>{children}</span>
      {action}
      {onDismiss && (
        <IconButton icon={IconX} label="Dismiss" onClick={onDismiss} />
      )}
    </div>
  );
}
export function Disclosure({ label, children, defaultOpen = false }) {
  const [open, set] = useState(defaultOpen),
    id = useId();
  return (
    <div className="bg-disclosure">
      <Button
        endIcon={IconChevronDown}
        pressed={open}
        expanded={open}
        controls={open ? id : undefined}
        onClick={() => set(!open)}
      >
        {label}
      </Button>
      <Reveal open={open} id={id}>
        {children}
      </Reveal>
    </div>
  );
}
export function Accordion({ items }) {
  return (
    <div className="bg-accordion">
      {items.map((item) => (
        <Disclosure key={item.id} label={item.label}>
          {item.content}
        </Disclosure>
      ))}
    </div>
  );
}
export function Avatar({ name, src }) {
  return (
    <span className="bg-avatar" role="img" aria-label={name}>
      {src ? (
        <img src={src} alt="" />
      ) : (
        name
          .split(/\s+/)
          .slice(0, 2)
          .map((s) => s[0])
          .join("")
          .toUpperCase()
      )}
    </span>
  );
}
export function AvatarGroup({ people }) {
  return (
    <div className="bg-avatars">
      {people.map((p, i) => (
        <Avatar key={i} {...p} />
      ))}
    </div>
  );
}
export function Metric({ label, value, unit }) {
  return (
    <div className="bg-metric">
      <span>{label}</span>
      <strong>
        <AnimatedNumber value={value} />
        {unit}
      </strong>
    </div>
  );
}
export const Spinner = MorphingSpinner;
export function CircularProgress({ value, max = 100, label = "Progress" }) {
  const pct = Math.min(100, Math.max(0, Number.isFinite(value) && Number.isFinite(max) && max > 0 ? (100 * value) / max : 0));
  return (
    <div
      className="bg-ring"
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
    >
      <svg aria-hidden viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="42" />
        <circle
          cx="50"
          cy="50"
          r="42"
          pathLength="100"
          strokeDasharray={pct + " 100"}
        />
      </svg>
      <AnimatedNumber value={Math.round(pct) + "%"} />
    </div>
  );
}
export function Banner({ kind, title, children, onDismiss, action }) {
  return (
    <InlineAlert kind={kind} title={title}>
      <div className="bg-banner">
        {children}
        {action}
        {onDismiss && (
          <IconButton icon={IconX} label="Dismiss" onClick={onDismiss} />
        )}
      </div>
    </InlineAlert>
  );
}
export function Snackbar(props) {
  return <Toast {...props} />;
}
export function ContentSurface({ title, children, actions }) {
  return (
    <section className="bg-surface">
      {title && <h3>{title}</h3>}
      {children}
      {actions && <footer>{actions}</footer>}
    </section>
  );
}
export function Divider() {
  return <hr className="bg-divider" />;
}
export function List({ items, label, ordered = false }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className="bg-list" aria-label={label}>
      {items.map((item, i) => (
        <li key={item.id ?? i}>
          {item.href ? <a href={item.href}>{item.label}</a> : item.label}
          {item.detail && <div>{item.detail}</div>}
          {item.action}
        </li>
      ))}
    </Tag>
  );
}
export function Timeline({ items, label }) {
  return (
    <ol className="bg-timeline" aria-label={label}>
      {items.map((item, i) => (
        <li key={item.id ?? i}>
          {item.time && <time>{item.time}</time>}
          <strong>{item.label}</strong>
          {item.detail && <div>{item.detail}</div>}
        </li>
      ))}
    </ol>
  );
}
