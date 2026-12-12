import { useSyncExternalStore } from "react";
let query, observer;
const clients = new Set();
export function reduced() {
  return (
    typeof window === "undefined" ||
    (query ??= matchMedia("(prefers-reduced-motion: reduce)")).matches ||
    document.documentElement.dataset.motion === "reduce"
  );
}
function notify() {
  clients.forEach((fn) => fn());
}
export function subscribe(fn) {
  if (!clients.size) {
    reduced();
    query.addEventListener("change", notify);
    observer = new MutationObserver(notify);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-motion"],
    });
  }
  clients.add(fn);
  return () => {
    clients.delete(fn);
    if (!clients.size) {
      query.removeEventListener("change", notify);
      observer.disconnect();
    }
  };
}
export const useReduced = () =>
  useSyncExternalStore(subscribe, reduced, () => true);
