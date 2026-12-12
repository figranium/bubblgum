import { reduced, subscribe } from "./preference.js";
import { SoftBody, ElasticChain, spring } from "@bubblgum/motion/core";
import { shapes } from "@bubblgum/shapes";
const controllers = new Map(),
  groups = new Map();
let raf = 0,
  previous = 0;

const wake = () => {
  if (!raf) {
    previous = performance.now();
    raf = requestAnimationFrame(frame);
  }
};
function frame(now) {
  raf = 0;
  const dt = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  let busy = false;
  for (const c of controllers.values()) {
    if (!c.body || !c.active) continue;
    c.dirty = true;
    c.body.reduced = reduced() || c.el.disabled;
    c.f = c.body.step(dt);
    const target =
      c.el.getAttribute("data-selected") === "true"
        ? c.el.closest(".bg-chips")
          ? 1.18
          : 1.1
        : 1;
    if (c.body.reduced) {
      c.selection.x = target;
      c.selection.v = 0;
    } else spring(c.selection, target, 0.12, 0.78);
    c.active =
      !c.body.reduced &&
      (c.tail > 0 ||
        Math.abs(c.selection.x - target) > 0.0001 ||
        Math.abs(c.selection.v) > 0.0001);
    c.tail = Math.max(0, c.tail - dt);
    busy ||= c.active;
  }
  for (const [el, g] of groups) {
    if (
      !g.moving &&
      !g.changed &&
      !Array.from(el.children).some((e) => controllers.get(e)?.dirty)
    )
      continue;
    g.moving = g.changed = false;
    const rows = new Map();
    for (const e of el.children) {
      const c = controllers.get(e);
      if (!c?.f) continue;
      const key = g.vertical ? 0 : e.offsetTop + e.offsetHeight / 2;
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push(c);
    }
    const next = new Map();
    for (const list of rows.values()) {
      const first = list[0];
      let chain = g.rows?.get(first);
      if (chain?.items.length !== list.length)
        chain = new ElasticChain(list.length);
      next.set(first, chain);
      chain.reduced = reduced();
      const out = chain.step(
        list.map((c) => ({
          scale: c.el.disabled ? 1 : c.f.scale * c.selection.x,
          width: g.vertical ? c.body.height : c.body.width,
          releaseAge: c.el.disabled ? Infinity : c.body.releaseAge,
          priority: c.f.priority,
        })),
        dt,
      );
      list.forEach((c, i) => {
        const o = out[i],
          old = c.chain;
        c.chain = g.vertical
          ? {
              ...o,
              y: o.x,
              x: 0,
              widthScale: o.heightScale,
              heightScale: o.widthScale,
            }
          : o;
        c.dirty = true;
        if (
          !old ||
          chain.items[i].x.v ** 2 +
            chain.items[i].w.v ** 2 +
            chain.items[i].h.v ** 2 >
            1e-8 ||
          ["x", "y", "widthScale", "heightScale"].some(
            (k) => Math.abs(old[k] - c.chain[k]) > 0.0001,
          )
        )
          g.moving = true;
      });
    }
    g.rows = next;
    busy ||= g.moving;
  }
  for (const c of controllers.values())
    if (c.dirty && c.f) {
      draw(c);
      c.dirty = false;
    }
  if (busy) raf = requestAnimationFrame(frame);
}
function draw(c) {
  const { el, f, selection } = c,
    active = el.getAttribute("data-selected") === "true",
    chain = c.chain ?? { x: 0, widthScale: 1, heightScale: 1 };
  const s = selection.x,
    disabled = el.disabled;
  c.visual.style.transform =
    "translate(" +
    (disabled ? 0 : f.x + chain.x) +
    "px," +
    (disabled ? 0 : f.y + (chain.y || 0)) +
    "px) scale(" +
    s * (disabled ? 1 : chain.widthScale) +
    "," +
    s * (disabled ? 1 : chain.heightScale) +
    ")";
  c.path.setAttribute("d", c.flower ? shapes.flower.path : f.path);
  if (c.flower)
    c.path.setAttribute(
      "transform",
      "scale(" + (f.scale * c.body.height) / 100 + ") translate(-50 -50)",
    );
  else c.path.removeAttribute("transform");
  c.label.style.transform =
    "translate(" +
    f.contentX +
    "px," +
    f.contentY +
    "px) scale(" +
    f.contentScale +
    ")";
  c.label.style.fontVariationSettings =
    '"wght" ' +
    Math.min(800, f.weight + (active ? 20 : 0)) +
    ', "ROND" ' +
    Math.min(100, f.roundness + (active ? 25 : 0));
  el.style.zIndex = String(f.priority ? 3 + f.priority : active ? 2 : 1);
}
export function connectGroup(el, vertical = false) {
  const g = { changed: true, vertical };
  groups.set(el, g);
  const observer = new ResizeObserver(() => {
    g.changed = true;
    wake();
  });
  observer.observe(el);
  wake();
  return () => {
    observer.disconnect();
    groups.delete(el);
    for (const c of controllers.values())
      if (c.el.parentElement === el) c.chain = null;
  };
}
export function connectButton(el, { flower = false } = {}) {
  const c = {
    el,
    flower,
    visual: el.querySelector(".bg-visual"),
    path: el.querySelector(".bg-skin path"),
    label: el.querySelector(".bg-content"),
    selection: {
      x:
        el.getAttribute("data-selected") === "true"
          ? el.closest(".bg-chips")
            ? 1.18
            : 1.1
          : 1,
      v: 0,
    },
    tail: 0,
  };
  controllers.set(el, c);
  const activate = () => {
    c.active = true;
    c.tail = 1.3;
    wake();
  };
  const resize = () => {
    const w = el.offsetWidth,
      h = Number(el.dataset.height);
    if (!w || !h) return;
    if (c.body?.width === Math.max(w, h) && c.body?.height === h) return;
    c.body = new SoftBody({
      width: Math.max(w, h),
      height: h,
      reduced: reduced(),
    });
    c.visual
      .querySelector("svg")
      .setAttribute(
        "viewBox",
        [-Math.max(w, h) / 2, -h / 2, Math.max(w, h), h].join(" "),
      );
    c.f = c.body.snapshot();
    draw(c);
    c.dirty = true;
    wake();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  resize();
  const point = (e) => {
    const r = el.getBoundingClientRect();
    c.body?.setPointer(
      e.clientX - r.left - r.width / 2,
      e.clientY - r.top - r.height / 2,
    );
  };
  const touch = (e) => e.pointerType === "touch";
  let pointer = null,
    blocked = false,
    keyboard = false;
  const listen = (n, fn) => {
    el.addEventListener(n, fn);
    return () => el.removeEventListener(n, fn);
  };
  const cancel = () => {
    c.body?.cancel();
    c.body?.leave();
    pointer = null;
    keyboard = false;
    activate();
  };
  const cleanup = [
    listen("pointerenter", (e) => {
      if (el.disabled || touch(e) || pointer !== null) return;
      c.body?.setInput("mouse");
      point(e);
      activate();
    }),
    listen("pointermove", (e) => {
      if (el.disabled || !c.body) return;
      if (pointer !== null && pointer !== e.pointerId) return;
      if (touch(e) && pointer === null) return;
      point(e);
      if (c.body.yielded && pointer !== null) {
        blocked = true;
        cancel();
      }
      activate();
    }),
    listen("pointerleave", () => {
      if (pointer === null) {
        c.body?.leave();
        activate();
      }
    }),
    listen("pointerdown", (e) => {
      if (el.disabled || !c.body || pointer !== null || e.button !== 0) return;
      blocked = false;
      pointer = e.pointerId;
      c.body.setInput(touch(e) ? "touch" : "mouse");
      point(e);
      c.body.pressDown();
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      activate();
    }),
    listen("pointerup", (e) => {
      if (pointer !== e.pointerId) return;
      pointer = null;
      c.body?.release();
      if (touch(e) || !el.matches(":hover")) c.body?.leave();
      activate();
    }),
    listen("pointercancel", () => {
      blocked = true;
      cancel();
    }),
    listen("lostpointercapture", () => {
      if (pointer !== null) {
        blocked = true;
        cancel();
      }
    }),
    listen("keydown", (e) => {
      if (el.disabled || e.repeat || ![" ", "Enter"].includes(e.key)) return;
      blocked = false;
      keyboard = true;
      c.body?.leave();
      c.body?.pressDown();
      activate();
    }),
    listen("keyup", (e) => {
      if (keyboard && [" ", "Enter"].includes(e.key)) {
        keyboard = false;
        c.body?.release();
        activate();
      }
    }),
    listen("blur", () => {
      if (keyboard) cancel();
    }),
  ];
  const guard = (e) => {
    if (blocked && e.detail !== 0) {
      e.preventDefault();
      e.stopImmediatePropagation();
      blocked = false;
    }
  };
  el.addEventListener("click", guard, true);
  const attrs = new MutationObserver(() => {
    if (el.disabled) cancel();
    activate();
  });
  attrs.observe(el, {
    attributes: true,
    attributeFilter: ["data-selected", "disabled"],
  });
  const unsubscribe = subscribe(activate);
  return () => {
    observer.disconnect();
    attrs.disconnect();
    unsubscribe();
    cleanup.forEach((f) => f());
    el.removeEventListener("click", guard, true);
    controllers.delete(el);
  };
}
