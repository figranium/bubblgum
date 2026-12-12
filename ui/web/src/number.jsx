import React, {
  useLayoutEffect,
  useEffect,
  useId,
  useState,
  useRef,
} from "react";
import { prepareDigits, blend, places } from "./digits.js";
import { useReduced } from "./preference.js";

function Figure({ digit, paths }) {
  const id = useId(),
    path = useRef(),
    mask = useRef();
  const state = useRef({ shape: paths[digit], end: digit });
  useLayoutEffect(() => {
    const s = state.current;
    const paint = (shape) => {
      s.shape = shape;
      path.current.setAttribute("d", shape.filter(Boolean).join(" "));
      mask.current.setAttribute("d", shape[0]);
    };
    const target = paths[digit];
    if (s.end === digit) {
      paint(target);
      return;
    }
    let frame, interpolate;
    try {
      interpolate = blend(
        s.shape,
        target,
        s.end == null ? null : s.end + digit,
      );
    } catch {
      paint(target);
      s.end = digit;
      return;
    }
    s.end = null;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 150));
      paint(interpolate(t * t * (3 - 2 * t)));
      path.current.parentNode.style.transform =
        "scale(" + (1 + 0.07 * Math.sin(2 * Math.PI * t) * (1 - t)) + ")";
      if (t < 1) frame = requestAnimationFrame(tick);
      else s.end = digit;
    }
    tick(start);
    return () => cancelAnimationFrame(frame);
  }, [paths, digit]);
  return (
    <svg aria-hidden="true" className="bg-figure" viewBox="0 -32 26 40">
      <defs>
        <clipPath id={id}>
          <path ref={mask} />
        </clipPath>
      </defs>
      <path ref={path} fillRule="evenodd" clipPath={"url(#" + id + ")"} />
    </svg>
  );
}
export function AnimatedNumber({ value }) {
  const [paths, set] = useState(null),
    quiet = useReduced(),
    text = String(value);
  useEffect(() => {
    if (quiet) return;
    let alive = true;
    prepareDigits().then((data) => {
      if (alive) set(data);
    });
    return () => {
      alive = false;
    };
  }, [quiet]);
  if (quiet || !paths || !/^[-+−]?\d+(?:[, ]\d{3})*(?:\.\d+)?%?$/.test(text))
    return <span className="bg-animated-number">{text}</span>;
  return (
    <span className="bg-animated-number">
      <span className="bg-sr">{text}</span>
      <span aria-hidden="true">
        {places(text).map(({ char, key }) =>
          /\d/.test(char) ? (
            <Figure key={key} digit={char} paths={paths} />
          ) : (
            <span key={key}>{char}</span>
          ),
        )}
      </span>
    </span>
  );
}
