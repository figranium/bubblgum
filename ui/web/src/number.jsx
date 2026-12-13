import React, { useLayoutEffect, useRef } from "react";
import { useReduced } from "./preference.js";

const digit = /^\d$/;
const numeric = (text) => Number(text.replace(/[, %]/g, "").replace("−", "-"));

// Key digits by decimal place so a carry preserves existing slots.
function places(text) {
  let place = (text.split(".")[0].match(/\d/g) || []).length;
  return [...text].map((char) => ({
    char,
    key: digit.test(char) ? "digit:" + --place : char + ":" + place,
  }));
}

export function AnimatedNumber({ value }) {
  const text = String(value);
  const quiet = useReduced();
  const root = useRef(null);
  const previous = useRef(text);
  const motions = useRef(new Map());
  const canAnimate =
    typeof Element !== "undefined" && typeof Element.prototype.animate === "function";
  const parts = places(text);
  const valid = /^[-+−]?\d+(?:[, ]\d{3})*(?:\.\d+)?%?$/.test(text);

  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = text;
    const host = root.current;
    if (!host || quiet || !valid || !canAnimate || old === text) return;

    const prior = new Map(places(old).map(({ key, char }) => [key, char]));
    const changed = parts.flatMap(({ key, char }, index) =>
      digit.test(char) && prior.get(key) !== char ? [index] : [],
    );
    const currentKeys = new Set(parts.map(({ key }) => key));
    const active = motions.current;
    for (const [key, animation] of active) {
      if (currentKeys.has(key)) continue;
      animation.cancel();
      active.delete(key);
    }
    if (!changed.length) return;

    const direction = numeric(text) >= numeric(old) ? 1 : -1;
    Array.from(host.children).forEach((slot, index) => {
      const { key, char } = parts[index];
      const glyph = slot.firstElementChild;
      if (!glyph || !digit.test(char)) return;
      const distance = Math.min(...changed.map((other) => Math.abs(other - index)));
      if (distance > 2) return;

      // Retarget the single, fully opaque glyph from its current pose. Never
      // stack outgoing glyphs or add displacement to an interrupted animation.
      const running = active.get(key);
      const start = running ? getComputedStyle(glyph).transform : "none";
      running?.cancel();
      const strength = Math.pow(0.42, distance);
      const animation = glyph.animate(
        [
          { transform: start },
          { transform: `translateY(${-direction * 0.07 * strength}em) scaleY(${1 + 0.1 * strength})`, offset: 0.28 },
          { transform: `translateY(${direction * 0.025 * strength}em) scaleY(${1 - 0.05 * strength})`, offset: 0.68 },
          { transform: "none" },
        ],
        { duration: 170, delay: running ? 0 : 12 * distance, easing: "ease-out", fill: "both" },
      );
      active.set(key, animation);
      animation.onfinish = () => {
        if (active.get(key) !== animation) return;
        active.delete(key);
        animation.cancel();
      };
    });
  }, [text, quiet, valid, canAnimate]);

  useLayoutEffect(
    () => () => {
      for (const animation of motions.current.values()) animation.cancel();
      motions.current.clear();
    },
    [quiet, valid, canAnimate],
  );

  if (quiet || !valid || !canAnimate)
    return <span className="bg-animated-number">{text}</span>;

  return (
    <span className="bg-animated-number">
      <span className="bg-sr">{text}</span>
      <span ref={root} aria-hidden="true" className="bg-digit-run">
        {parts.map(({ key, char }) => (
          <span className="bg-digit-slot" key={key}><span>{char}</span></span>
        ))}
      </span>
    </span>
  );
}
