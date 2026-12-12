import React, { useRef, useState, useId, useEffect } from "react";
import {
  IconMenu2,
  IconX,
  IconChevronRight,
  IconChevronLeft,
} from "@tabler/icons-react";
import { Button, IconButton } from "./index.jsx";
import { connectGroup } from "./runtime.js";
import { useValue } from "./selection.jsx";
import { Reveal } from "./cascade.jsx";

function Track({
  items,
  value,
  onChange,
  label = "Navigation",
  layout = "horizontal",
  density = "standard",
  step = false,
}) {
  const ref = useRef(null),
    vertical = layout === "vertical";
  useEffect(() => connectGroup(ref.current, vertical), [vertical]);
  return (
    <nav className="bg-nav" aria-label={label}>
      <div ref={ref} className={vertical ? "bg-nav-stack" : "bg-chain"}>
        {items.map((item) => (
          <Button
            key={item.value}
            size={density === "compact" ? "small" : "standard"}
            href={item.href}
            icon={item.icon}
            current={value === item.value ? (step ? "step" : "page") : false}
            pressed={value === item.value}
            disabled={item.disabled}
            onClick={() => onChange?.(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </nav>
  );
}
export function Navigation(props) {
  return <Track {...props} />;
}
export function Dock({ position = "inline", ...props }) {
  return (
    <div className="bg-dock" data-position={position}>
      <Track {...props} />
    </div>
  );
}
export function NavigationRail(props) {
  return (
    <div className="bg-rail">
      <Track {...props} layout="vertical" />
    </div>
  );
}
export function Sidebar({ brand, actions, ...props }) {
  return (
    <aside className="bg-side">
      {brand}
      <NavigationRail {...props} />
      {actions}
    </aside>
  );
}
export function SiteHeader({ brand, actions, position = "inline", ...props }) {
  const [compact, set] = useState(false),
    box = useRef();
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => {
      set(
        e.contentRect.width <
          Math.max(
            720,
            380 +
              props.items.reduce(
                (s, o) => s + o.label.length * 9 + (o.icon ? 72 : 42),
                0,
              ),
          ),
      );
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [props.items]);
  return (
    <div ref={box} className="bg-header-holder" data-position={position}>
      {compact ? (
        <MobileHeader brand={brand} actions={actions} {...props} />
      ) : (
        <header className="bg-site-header">
          <div>{brand}</div>
          <Track {...props} />
          <div>{actions}</div>
        </header>
      )}
    </div>
  );
}
export function MobileHeader({ brand, actions, ...props }) {
  const [open, set] = useState(false),
    root = useRef(),
    trigger = useRef(),
    id = useId();
  const focusTrigger = () =>
    trigger.current?.firstElementChild?.focus({ preventScroll: true });
  useEffect(() => {
    if (!open) return;
    const outside = (e) => {
      if (!root.current?.contains(e.target)) set(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <header
      ref={root}
      className="bg-mobile-header"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          set(false);
          focusTrigger();
        }
      }}
    >
      <div>
        <div>{brand}</div>
        <div className="bg-utilities">
          {actions}
          <div ref={trigger} className="bg-mobile-trigger">
            <IconButton
              icon={open ? IconX : IconMenu2}
              label={open ? "Close navigation" : "Open navigation"}
              pressed={open}
              expanded={open}
              controls={open ? id : undefined}
              onClick={() => set((wasOpen) => !wasOpen)}
            />
          </div>
        </div>
      </div>
      <Reveal id={id} open={open} as="nav" label={props.label ?? "Navigation"}>
        {props.items.map((o) => (
          <Button
            key={o.value}
            icon={o.icon}
            disabled={o.disabled}
            current={props.value === o.value ? "page" : false}
            pressed={props.value === o.value}
            href={o.href}
            onClick={() => {
              props.onChange?.(o.value);
              set(false);
              focusTrigger();
            }}
          >
            {o.label}
          </Button>
        ))}
      </Reveal>
    </header>
  );
}
export function Tabs({ items, label = "Tabs", value, defaultValue, onChange }) {
  const [v, set] = useValue(
      value,
      defaultValue ?? items.find((o) => !o.disabled)?.value,
      onChange,
    ),
    id = useId(),
    group = useRef();
  useEffect(() => connectGroup(group.current), []);
  const selected = items.findIndex((o) => o.value === v && !o.disabled),
    active = selected < 0 ? items.findIndex((o) => !o.disabled) : selected;
  function key(e) {
    const tabs = Array.from(group.current.querySelectorAll("button:enabled")),
      i = tabs.indexOf(e.currentTarget);
    const next = {
      ArrowLeft: i - 1,
      ArrowRight: i + 1,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (next == null) return;
    e.preventDefault();
    const button = tabs[(next + tabs.length) % tabs.length];
    button?.focus();
    button?.click();
  }
  return (
    <div>
      <div role="tablist" ref={group} className="bg-chain" aria-label={label}>
        {items.map((o, i) => (
          <Button
            role="tab"
            key={o.value}
            ariaSelected={i === active}
            pressed={i === active}
            id={id + i}
            controls={id + "panel" + i}
            tabIndex={i === active ? 0 : -1}
            onKeyDown={key}
            disabled={o.disabled}
            onClick={() => set(o.value)}
            icon={o.icon}
          >
            {o.label}
          </Button>
        ))}
      </div>
      {items.map((o, i) => (
        <div
          role="tabpanel"
          key={o.value}
          id={id + "panel" + i}
          aria-labelledby={id + i}
          tabIndex={0}
          hidden={i !== active}
        >
          {i === active && <Reveal open>{o.content}</Reveal>}
        </div>
      ))}
    </div>
  );
}
export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="bg-breadcrumbs">
        {items.map((a, i) => (
          <li
            key={i}
            aria-current={i === items.length - 1 ? "page" : undefined}
          >
            {i > 0 && <IconChevronRight size={16} aria-hidden />}
            {a.href ? <a href={a.href}>{a.label}</a> : a.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export function Stepper(props) {
  return (
    <Track
      label="Steps"
      {...props}
      step
      items={props.items.map((o, i) => ({
        ...o,
        label: i + 1 + ". " + o.label,
      }))}
    />
  );
}
export function Pagination({ page, pages, onChange }) {
  const start = Math.max(1, Math.min(page - 1, pages - 2));
  return (
    <nav className="bg-pages" aria-label="Pagination">
      <IconButton
        label="Previous page"
        disabled={page <= 1}
        icon={IconChevronLeft}
        onClick={() => onChange?.(page - 1)}
      />
      {Array.from({ length: Math.min(3, pages) }, (_, i) => start + i).map(
        (n) => (
          <Button
            key={n}
            pressed={page === n}
            current={page === n ? "page" : false}
            label={"Page " + n + " of " + pages}
            onClick={() => onChange?.(n)}
          >
            {n}
          </Button>
        ),
      )}
      <IconButton
        label="Next page"
        disabled={page >= pages}
        icon={IconChevronRight}
        onClick={() => onChange?.(page + 1)}
      />
    </nav>
  );
}
