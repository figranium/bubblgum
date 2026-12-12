import { interpolate } from "./flubber.js";
let promise;
export function prepareDigits() {
  return (promise ??= Promise.all([
    import("opentype.js"),
    fetch(
      new URL(
        "../../../fonts/bubblgum-sans/fonts/variable/BubblgumSans-Variable.ttf",
        import.meta.url,
      ),
    ).then((r) => {
      if (!r.ok) throw Error("Font unavailable");
      return r.arrayBuffer();
    }),
  ])
    .then(([ot, buffer]) => outlines((ot.default ?? ot).parse(buffer)))
    .catch(() => null));
}
// Fixed advance of 26 in a 40 unit em. The font source orders exterior first.
// Keep upper and lower counters in separate slots across interruptions.
export function outlines(font) {
  return Array.from("0123456789", (digit) => {
    const g = font.charToGlyph(digit);
    const path = g.getPath(13 - (20 * g.advanceWidth) / font.unitsPerEm, 0, 40);
    // The font has degenerate quadratic segments at some master-compatible
    // corners. Their locus is a straight line. Normalize them before Flubber's
    // non-DOM SVG length sampler encounters a zero tangent.
    const same = (a, x, y) => a?.x === x && a?.y === y;
    path.commands = path.commands.flatMap((c, i, all) => {
      const prev = all[i - 1];
      if (
        c.type === "Q" &&
        Math.abs(
          (c.x - prev.x) * (c.y1 - prev.y) - (c.y - prev.y) * (c.x1 - prev.x),
        ) < 1e-8 &&
        (c.x1 - c.x) * (c.x1 - prev.x) + (c.y1 - c.y) * (c.y1 - prev.y) <= 0
      )
        c = { type: "L", x: c.x, y: c.y };
      return c.type === "L" && same(prev, c.x, c.y) ? [] : [c];
    });
    const paths = path.toPathData(3).match(/M[^M]+/g);
    if (!g.index || paths?.length !== [2, 1, 1, 1, 2, 1, 2, 1, 3, 2][digit])
      throw Error("Unexpected figure contours");
    return [
      paths[0],
      digit === "6" ? null : paths[1],
      digit === "6" ? paths[1] : paths[2],
    ];
  });
}
const seed = (i) => "M13 " + (i === 2 ? -8 : -18) + "l.01 0 0 .01Z";
const cache = new Map();
export function blend(from, to, key) {
  if (key && cache.has(key)) return cache.get(key);
  const pairs = from.map((a, i) =>
    a || to[i]
      ? interpolate(a || seed(i), to[i] || seed(i), { maxSegmentLength: 1.6 })
      : () => null,
  );
  const at = (t) => (t === 1 ? to : t === 0 ? from : pairs.map((fn) => fn(t)));
  // Only cache complete endpoints. Intermediate geometry belongs to one frame.
  if (key) {
    if (cache.size >= 90) cache.delete(cache.keys().next().value);
    cache.set(key, at);
  }
  return at;
}
export function places(text) {
  const dot = text.indexOf(".");
  let place = [...text.slice(0, dot < 0 ? undefined : dot)].filter((c) =>
    /\d/.test(c),
  ).length;
  return [...text].map((char, i) => ({
    char,
    key: /\d/.test(char)
      ? String(--place)
      : char + ":" + place + ":" + (i > dot && dot >= 0),
  }));
}
