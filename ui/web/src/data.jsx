import React, { useState, useRef, useId } from "react";
import {
  IconArrowDown,
  IconArrowUp,
  IconChevronRight,
  IconChevronDown,
} from "@tabler/icons-react";
import { ChipGroup, TextField } from "./index.jsx";
import { useValue } from "./selection.jsx";
import { Reveal } from "./cascade.jsx";

export function DataTable({
  columns,
  rows,
  caption,
  sortable = true,
  highlightBest = false,
}) {
  const [sort, set] = useState(null);
  const sorted = sort
    ? [...rows].sort((a, b) => {
        const x = a[sort.key],
          y = b[sort.key];
        return (
          (typeof x === "number" && typeof y === "number"
            ? x - y
            : String(x).localeCompare(String(y), undefined, {
                numeric: true,
              })) * sort.dir
        );
      })
    : rows;
  const best = columns.map((c) =>
    highlightBest && c.better
      ? rows.reduce(
          (acc, row) =>
            typeof row[c.key] === "number"
              ? (c.better === "lower" ? Math.min : Math.max)(acc, row[c.key])
              : acc,
          c.better === "lower" ? Infinity : -Infinity,
        )
      : null,
  );
  return (
    <div
      className="bg-table-wrap"
      tabIndex={0}
      role="region"
      aria-label={caption || "Table"}
    >
      <table className="bg-table">
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                scope="col"
                key={c.key}
                aria-sort={
                  sort?.key === c.key
                    ? sort.dir === 1
                      ? "ascending"
                      : "descending"
                    : undefined
                }
              >
                {sortable && c.sortable !== false ? (
                  <button
                    type="button"
                    onClick={() =>
                      set({
                        key: c.key,
                        dir: sort?.key === c.key ? -sort.dir : 1,
                      })
                    }
                  >
                    {c.label}
                    {sort?.key === c.key &&
                      (sort.dir === 1 ? (
                        <IconArrowUp size={14} />
                      ) : (
                        <IconArrowDown size={14} />
                      ))}
                  </button>
                ) : (
                  c.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, i) => (
            <tr key={r.id ?? i}>
              {columns.map((c, j) => {
                const Tag = j ? "td" : "th",
                  winner = best[j] != null && best[j] === r[c.key];
                return (
                  <Tag
                    scope={j ? undefined : "row"}
                    data-best={winner}
                    key={c.key}
                  >
                    {winner && <span className="bg-sr">Best </span>}
                    {c.render ? c.render(r[c.key], r) : r[c.key]}
                  </Tag>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p role="status">No rows</p>}
    </div>
  );
}
export function ComparisonTable(props) {
  return <DataTable sortable={false} {...props} highlightBest />;
}
export function KeyValueList({ items }) {
  return (
    <dl className="bg-kv">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function FilterBar({
  options,
  value,
  defaultValue = { query: "", filters: [] },
  onChange,
  label = "Filter",
}) {
  const [state, set] = useValue(value, defaultValue, onChange);
  return (
    <div>
      <TextField
        label={label}
        type="search"
        value={state.query}
        onChange={(e) => set({ ...state, query: e.target.value })}
      />
      <ChipGroup
        label={label + " tags"}
        options={options}
        value={state.filters}
        onChange={(filters) => set({ ...state, filters })}
      />
    </div>
  );
}
export function TreeView({ items, label = "Files", onSelect }) {
  const [expanded, update] = useState([]),
    [focused, focus] = useState(items[0]?.id),
    [chosen, select] = useState(),
    tree = useRef(),
    prefix = useId();
  const visible = [];
  function draw(nodes, parent) {
    return nodes.map((n) => {
      const open = expanded.includes(n.id),
        branch = !!n.children?.length;
      visible.push(n.id);
      const toggle = () =>
        update(open ? expanded.filter((x) => x !== n.id) : [...expanded, n.id]);
      function activate() {
        if (branch) toggle();
        select(n.id);
        onSelect?.(n);
      }
      function key(e) {
        e.stopPropagation();
        const i = visible.indexOf(n.id);
        let next;
        switch (e.key) {
          case "ArrowRight":
            if (branch && !open) toggle();
            else next = n.children?.[0]?.id;
            break;
          case "ArrowLeft":
            if (open) toggle();
            else next = parent;
            break;
          case "ArrowDown":
            next = visible[i + 1];
            break;
          case "ArrowUp":
            next = visible[i - 1];
            break;
          case "Home":
            next = visible[0];
            break;
          case "End":
            next = visible.at(-1);
            break;
          case "Enter":
          case " ":
            activate();
            break;
          default:
            return;
        }
        e.preventDefault();
        if (next != null) document.getElementById(prefix + next)?.focus();
      }
      return (
        <li
          key={n.id}
          role="treeitem"
          id={prefix + n.id}
          tabIndex={focused === n.id ? 0 : -1}
          aria-label={n.label}
          aria-selected={chosen === n.id}
          aria-expanded={branch ? open : undefined}
          onFocus={(e) => {
            e.stopPropagation();
            focus(n.id);
          }}
          onKeyDown={key}
        >
          <div
            onClick={(e) => {
              e.currentTarget.parentNode.focus();
              activate();
            }}
          >
            {branch &&
              (open ? (
                <IconChevronDown size={16} />
              ) : (
                <IconChevronRight size={16} />
              ))}
            {n.label}
          </div>
          {branch && (
            <Reveal open={open}>
              <ul role="group">{open ? draw(n.children, n.id) : null}</ul>
            </Reveal>
          )}
        </li>
      );
    });
  }
  return (
    <ul ref={tree} role="tree" aria-label={label} className="bg-tree">
      {draw(items)}
    </ul>
  );
}
