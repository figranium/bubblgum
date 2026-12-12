import React, { useEffect, useState, Children } from "react";
import { useReduced } from "./preference.js";
export function usePresence(open, delay = 320) {
  const [retained, set] = useState(open),
    quiet = useReduced();
  useEffect(() => {
    if (open) {
      set(true);
      return;
    }
    const id = setTimeout(() => set(false), quiet ? 0 : delay);
    return () => clearTimeout(id);
  }, [open, quiet, delay]);
  return open || (!quiet && retained);
}
export function Cascade({ open, children }) {
  const list = Children.toArray(children);
  return list.map((child, i) => (
    <div
      key={child.key ?? i}
      className="bg-arrival"
      data-exiting={!open}
      style={{
        animationDelay:
          (open ? Math.min(i, 7) * 32 : Math.min(list.length - 1 - i, 7) * 17) +
          "ms",
      }}
    >
      {child}
    </div>
  ));
}
export function Reveal({ open, children, id, as: Tag = "div", label }) {
  const present = usePresence(open);
  return present ? (
    <Tag id={id} aria-label={label} className="bg-reveal" inert={!open || undefined}>
      <Cascade open={open}>{children}</Cascade>
    </Tag>
  ) : null;
}
