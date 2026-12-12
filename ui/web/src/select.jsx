import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { IconCheck, IconChevronDown } from "@tabler/icons-react";
import { autoUpdate, flip, offset, shift, size, useFloating } from "@floating-ui/react-dom";
import { Cascade, usePresence } from "./cascade.jsx";

export function SingleSelect({ label, options, error, success, ...props }) {
  const id = useId(), list = id + "-options";
  const native = useRef(null), root = useRef(null), trigger = useRef(null);
  const search = useRef({ text: "", time: 0 });
  const [open, setOpen] = useState(false), [active, setActive] = useState("");
  const [value, setValue] = useState(() =>
    String(props.value ?? props.defaultValue ?? options.find((o) => !o.disabled)?.value ?? "")
  );
  const [invalid, setInvalid] = useState(false);
  const present = usePresence(open);
  const enabled = options.filter((o) => !o.disabled);
  const selected = options.find((o) => o.value === String(props.value ?? value));
  const activeIndex = options.findIndex((o) => o.value === active && !o.disabled);
  const { refs, floatingStyles, isPositioned } = useFloating({
    open: present,
    placement: "bottom-start",
    strategy: "fixed",
    transform: false,
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), flip(), shift({ padding: 8 }), size({
      padding: 8,
      apply({ availableWidth, availableHeight, rects, elements }) {
        elements.floating.style.width = Math.min(rects.reference.width, availableWidth) + "px";
        elements.floating.style.maxHeight = Math.max(0, availableHeight) + "px";
      },
    })],
  });
  const setReference = useCallback((node) => {
    trigger.current = node;
    refs.setReference(node);
  }, [refs.setReference]);
  useEffect(() => {
    if (!open) return;
    const option = document.getElementById(list + "-" + activeIndex);
    const panel = refs.floating.current;
    if (!option || !panel) return;
    const row = option.getBoundingClientRect(), viewport = panel.getBoundingClientRect();
    if (row.bottom > viewport.bottom) panel.scrollTop += row.bottom - viewport.bottom;
    if (row.top < viewport.top) panel.scrollTop -= viewport.top - row.top;
  }, [activeIndex, list, open, refs.floating]);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!root.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close, true);
    return () => document.removeEventListener("pointerdown", close, true);
  }, [open]);
  useEffect(() => {
    const select = native.current, form = select?.form;
    let task;
    const sync = () => {
      task = requestAnimationFrame(() => {
        setValue(select.value);
        setInvalid(false);
        setOpen(false);
      });
    };
    form?.addEventListener("reset", sync);
    return () => {
      cancelAnimationFrame(task);
      form?.removeEventListener("reset", sync);
    };
  }, [props.form]);
  useEffect(() => {
    if (props.disabled) setOpen(false);
  }, [props.disabled]);

  function show(fallback = enabled[0]) {
    setActive(selected && !selected.disabled ? selected.value : (fallback?.value ?? ""));
    setOpen(true);
  }
  function pick(option) {
    if (!option || option.disabled) return;
    const select = native.current;
    if (select.value !== option.value) {
      select.value = option.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
    setOpen(false);
  }
  function keys(e) {
    const { key } = e;
    if (key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      e.preventDefault();
      const n = enabled.length, i = enabled.findIndex((o) => o.value === active);
      const last = enabled[n - 1];
      if (key === "Home" || key === "End") {
        setOpen(true);
        setActive((key === "Home" ? enabled[0] : last)?.value ?? "");
      } else if (!open || i < 0) show(key === "ArrowUp" ? last : enabled[0]);
      else setActive(enabled[Math.min(n - 1, Math.max(0, i + (key === "ArrowDown" ? 1 : -1)))].value);
    } else if (open && (key === "Enter" || key === " ")) {
      e.preventDefault();
      pick(options[activeIndex]);
    } else if (key.length === 1 && key !== " " && !e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const now = Date.now(), char = key.toLocaleLowerCase(), prior = search.current;
      let text = now - prior.time < 550 && prior.text !== char ? prior.text + char : char;
      const i = enabled.findIndex((o) => o.value === (open ? active : selected?.value));
      const order = [...enabled.slice(i + 1), ...enabled.slice(0, i + 1)];
      let match = order.find((o) => o.label.toLocaleLowerCase().startsWith(text));
      if (!match && text.length > 1) {
        text = char;
        match = order.find((o) => o.label.toLocaleLowerCase().startsWith(text));
      }
      search.current = { text, time: now };
      if (match) {
        if (open) setActive(match.value);
        else pick(match);
      }
    }
  }
  const { tabIndex, autoFocus, title, onBlur, onFocus, onKeyDown, onClick, ...nativeProps } = props;
  const invalidState = !!error || invalid || !!props["aria-invalid"];
  return (
    <div className="bg-field bg-select-field" ref={root}>
      <label id={id + "-label"} htmlFor={id}>{label}</label>
      <button
        type="button"
        className="bg-select-trigger"
        ref={setReference}
        id={id}
        role="combobox"
        aria-labelledby={props["aria-labelledby"] ?? (props["aria-label"] ? undefined : id + "-label")}
        aria-label={props["aria-label"]}
        aria-describedby={[props["aria-describedby"], (error || invalid) && id + "-error"].filter(Boolean).join(" ") || undefined}
        aria-invalid={invalidState || undefined}
        aria-required={props.required || undefined}
        aria-expanded={open}
        aria-controls={present ? list : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? list + "-" + activeIndex : undefined}
        disabled={props.disabled}
        data-state={invalidState ? "error" : success ? "success" : undefined}
        tabIndex={tabIndex}
        autoFocus={autoFocus}
        title={title}
        onFocus={onFocus}
        onBlur={(e) => { setOpen(false); onBlur?.(e); }}
        onClick={(e) => { onClick?.(e); if (!e.defaultPrevented) open ? setOpen(false) : show(); }}
        onKeyDown={(e) => { onKeyDown?.(e); if (!e.defaultPrevented) keys(e); }}
      >
        <span>{selected?.label ?? "Choose an option"}</span>
        <IconChevronDown size={21} aria-hidden />
      </button>
      <select
        {...nativeProps}
        ref={native}
        className="bg-sr"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          setValue(e.currentTarget.value);
          setInvalid(!e.currentTarget.validity.valid);
          props.onChange?.(e);
        }}
        onInvalid={(e) => {
          props.onInvalid?.(e);
          if (!e.defaultPrevented) {
            e.preventDefault();
            setInvalid(true);
            trigger.current?.focus();
          }
        }}
      >
        {options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
      </select>
      {(error || invalid) && <small id={id + "-error"}>{error || "Choose an option."}</small>}
      {present && (
        <div
          id={list}
          ref={refs.setFloating}
          className="bg-select-options"
          role="listbox"
          aria-labelledby={id + "-label"}
          inert={!open || undefined}
          style={{ ...floatingStyles, visibility: isPositioned ? "visible" : "hidden" }}
          onMouseDown={(e) => e.preventDefault()}
        >
          <Cascade open={open}>
            {options.map((o, i) => (
              <div
                key={o.value}
                id={list + "-" + i}
                role="option"
                aria-selected={o.value === selected?.value}
                aria-disabled={o.disabled || undefined}
                data-active={i === activeIndex}
                onClick={() => pick(o)}
              >
                <span>{o.label}</span>
                {o.value === selected?.value && <IconCheck size={19} aria-hidden />}
              </div>
            ))}
          </Cascade>
        </div>
      )}
    </div>
  );
}
