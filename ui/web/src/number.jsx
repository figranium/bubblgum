import React, { useLayoutEffect, useRef } from "react";
import { useReduced } from "./preference.js";

function places(text) {
  let place = (text.split(".")[0].match(/\d/g) || []).length;
  return [...text].map(char => ({char, key: /\d/.test(char) ? "digit:" + --place : char + ":" + place}));
}

export function AnimatedNumber({ value }) {
  const text = String(value), quiet = useReduced(), root = useRef(null);
  const previous = useRef(text), motions = useRef(new Map());
  const canAnimate = typeof Element !== "undefined" && typeof Element.prototype.animate === "function";
  const parts = places(text);
  const valid = /^[-+−]?\d+(?:[, ]\d{3})*(?:\.\d+)?%?$/.test(text);
  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = text;
    const host = root.current;
    if (!host || quiet || !valid || !canAnimate || old === text) return;
    const prior = new Map(places(old).map(p => [p.key,p.char]));
    const changed = parts.map((p,i) => /^digit:/.test(p.key) && prior.get(p.key) !== p.char ? i : -1).filter(i => i >= 0);
    const numeric = s => Number(s.replace(/[, %]/g,"").replace("−","-"));
    const direction = numeric(text) >= numeric(old) ? 1 : -1;
    const intensity = Math.min(1, .65 + changed.length * .08);
    const active = motions.current;
    for (const [key, animation] of active) if (!parts.some(p => p.key === key)) { animation.cancel(); active.delete(key); }
    Array.from(host.children).forEach((slot,i) => {
      const p = parts[i], glyph = slot.firstElementChild;
      if (!p || !glyph || !/^digit:/.test(p.key)) return;
      const distance = Math.min(...changed.map(j => Math.abs(j-i)));
      if (!Number.isFinite(distance)) return;
      const current = getComputedStyle(glyph).transform;
      active.get(p.key)?.cancel();
      slot.querySelectorAll(".bg-digit-exit").forEach(n => n.remove());
      const a = intensity * Math.pow(.48,distance);
      if (distance === 0 && prior.has(p.key)) {
        const exit = document.createElement("span");
        exit.className = "bg-digit-exit";
        exit.textContent = prior.get(p.key);
        slot.append(exit);
        const animation = exit.animate([{transform:current,opacity:1},{transform:`translate(${-direction*.12}em,${direction*.45}em) rotate(${-direction*15}deg) scale(.55,1.15)`,opacity:0}],{duration:145,easing:"ease-in",fill:"forwards"});
        animation.onfinish = () => exit.remove();
      }
      const start = distance === 0 ? `translate(${direction*.13}em,${-direction*.42}em) rotate(${direction*12}deg) scale(.65,1.2)` : current;
      const animation = glyph.animate([
        {transform:start,opacity:distance===0?.25:1},
        {transform:`translateY(${direction*.055*a}em) scale(${1+.19*a},${1-.18*a})`,opacity:1,offset:.42},
        {transform:`translateY(${-direction*.035*a}em) scale(${1-.075*a},${1+.09*a})`,offset:.69},
        {transform:"none",opacity:1}
      ],{duration:260,delay:Math.min(64,distance*16),easing:"cubic-bezier(.2,.7,.3,1)",fill:"both"});
      active.set(p.key,animation);
      animation.onfinish = () => { if(active.get(p.key)===animation){active.delete(p.key);animation.cancel();} };
    });
  },[text,quiet,valid,canAnimate]);
  useLayoutEffect(() => () => { for(const a of motions.current.values()) a.cancel(); motions.current.clear(); },[quiet,valid,canAnimate]);
  if (quiet || !valid || !canAnimate) return <span className="bg-animated-number">{text}</span>;
  return <span className="bg-animated-number"><span className="bg-sr">{text}</span><span ref={root} aria-hidden="true" className="bg-digit-run">{parts.map(p=><span className="bg-digit-slot" key={p.key}><span>{p.char}</span></span>)}</span></span>;
}
