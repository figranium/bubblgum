import React, {
  useRef,
  useState,
  useLayoutEffect,
  useId,
  useEffect,
  cloneElement,
} from "react";
import {
  useFloating,
  autoUpdate,
  offset,
  flip,
  shift,
  size,
} from "@floating-ui/react-dom";
import {
  IconDots,
  IconX,
  IconPlus,
  IconChevronDown,
} from "@tabler/icons-react";
import { Button, IconButton } from "./index.jsx";
import { Cascade, usePresence } from "./cascade.jsx";
import { useReduced } from "./preference.js";

function usePopup(open, close, placement = "bottom") {
  const root = useRef(null),
    id = useId(),
    present = usePresence(open);
  const { refs, floatingStyles, isPositioned } = useFloating({
    open: present,
    placement,
    strategy: "fixed",
    transform: false,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8),
      flip({ padding: 12 }),
      shift({ padding: 12 }),
      size({
        padding: 12,
        apply({ availableHeight, elements }) {
          elements.floating.style.maxHeight =
            Math.max(60, availableHeight) + "px";
        },
      }),
    ],
  });
  useEffect(() => {
    if (!open) return;
    const dismiss = (e) => {
      if (!root.current?.contains(e.target)) close();
    };
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open, close]);
  function restore() {
    const reference = refs.reference.current?.contextElement ??
      refs.reference.current;
    const selector = "button:enabled,a[href],[tabindex]";
    (reference?.matches?.(selector)
      ? reference
      : reference?.querySelector?.(selector) ??
        root.current?.firstElementChild?.querySelector(selector)
    )?.focus({ preventScroll: true });
  }
  function keys(e) {
    if (!open) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      e.preventDefault();
      close();
      restore();
      return;
    }
    if (
      !["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key) ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
    )
      return;
    const items = Array.from(
      refs.floating.current?.querySelectorAll("button:enabled,a[href]") ?? [],
    ).filter((x) => !x.closest("[inert]"));
    if (!items.length) return;
    e.preventDefault();
    const i = items.indexOf(document.activeElement),
      n = items.length;
    items[
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? n - 1
          : i < 0
            ? (e.key === "ArrowDown" ? 0 : n - 1)
            : (i + n + (e.key === "ArrowDown" ? 1 : -1)) % n
    ]?.focus();
  }
  return {
    root,
    refs,
    restore,
    keys,
    present,
    id,
    panel: {
      ref: refs.setFloating,
      id,
      inert: !open || undefined,
      style: {
        ...floatingStyles,
        visibility: isPositioned ? "visible" : "hidden",
      },
    },
  };
}

export function NestedActions({
  label = "More actions",
  items,
  open: controlled,
  onChange,
}) {
  const [own, setOwn] = useState(false),
    open = controlled ?? own;
  function set(v) {
    setOwn(v);
    onChange?.(v);
  }
  const p = usePopup(open, () => set(false), "bottom-end");
  return (
    <div className="bg-nested" ref={p.root} data-more="" onKeyDown={p.keys}>
      <div ref={p.refs.setReference}>
        <IconButton
          label={open ? "Close more actions" : label}
          icon={open ? IconX : IconDots}
          expanded={open}
          controls={open ? p.id : undefined}
          pressed={open}
          onClick={() => set(!open)}
        />
      </div>
      {p.present && (
        <div
          {...p.panel}
          className="bg-pop bg-secondary"
          data-vertical={items.length > 3}
        >
          <Cascade open={open}>
            {items.map((a) => (
              <Button
                key={a.id ?? a.label}
                disabled={a.disabled}
                icon={a.icon}
                onClick={(e) => {
                  set(false);
                  p.restore();
                  a.onClick?.(e);
                }}
              >
                {a.label}
              </Button>
            ))}
          </Cascade>
        </div>
      )}
    </div>
  );
}
export function QuickActions({
  label = "Quick actions",
  actions,
  moreActions = [],
}) {
  const [open, set] = useState(false),
    [more, expand] = useState(false),
    timer = useRef(),
    suppressed = useRef(false);
  function close() {
    clearTimeout(timer.current);
    suppressed.current = true;
    expand(false);
    set(false);
  }
  const p = usePopup(open, close);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div
      className="bg-quick"
      ref={p.root}
      onPointerEnter={(e) => {
        clearTimeout(timer.current);
        suppressed.current = false;
        if (e.pointerType === "mouse" && e.target.closest("[data-trigger]"))
          set(true);
      }}
      onPointerLeave={(e) => {
        suppressed.current = false;
        if (
          e.pointerType === "mouse" &&
          !p.refs.floating.current?.contains(document.activeElement)
        )
          timer.current = setTimeout(() => {
            expand(false);
            set(false);
          }, 220);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && more) {
          e.stopPropagation();
          e.preventDefault();
          expand(false);
          p.root.current.querySelector("[data-more] button")?.focus();
          return;
        }
        p.keys(e);
      }}
    >
      <div
        data-trigger=""
        ref={p.refs.setReference}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && !suppressed.current) set(true);
        }}
      >
        <Button
          expanded={open}
          controls={open ? p.id : undefined}
          pressed={open}
          icon={open ? IconX : IconPlus}
          onClick={() => (open ? close() : set(true))}
        >
          {label}
        </Button>
      </div>
      {p.present && (
        <div {...p.panel} className="bg-pop bg-quick-row">
          <Cascade open={open}>
            {actions.map((a) => (
              <IconButton
                key={a.id ?? a.label}
                icon={a.icon}
                label={a.label}
                disabled={a.disabled}
                onClick={a.onClick}
              />
            ))}
          </Cascade>
          {!!moreActions.length && (
            <div className="bg-last" data-exiting={!open}>
              <NestedActions
                open={more}
                onChange={expand}
                items={moreActions}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
function Popup({ label, children, triggerIcon, disabled, items, context }) {
  const [open, set] = useState(false);
  const p = usePopup(open, () => set(false));
  const button = {
    disabled,
    pressed: open,
    expanded: open,
    controls: open ? p.id : undefined,
    onClick: () => {
      p.refs.setReference(p.root.current.firstElementChild);
      set(!open);
    },
  };
  return (
    <div
      ref={p.root}
      className="bg-dropdown"
      onKeyDown={p.keys}
      onContextMenu={
        context
          ? (e) => {
              e.preventDefault();
              if (e.clientX || e.clientY)
                p.refs.setReference({
                  getBoundingClientRect: () =>
                    new DOMRect(e.clientX, e.clientY, 0, 0),
                  contextElement: p.root.current,
                });
              else p.refs.setReference(p.root.current.firstElementChild);
              set(true);
            }
          : undefined
      }
    >
      <div ref={p.refs.setReference}>
        {triggerIcon ? (
          <IconButton {...button} icon={triggerIcon} label={label} />
        ) : (
          <Button {...button} endIcon={items ? IconChevronDown : undefined}>
            {label}
          </Button>
        )}
      </div>
      {p.present && (
        <div
          {...p.panel}
          className={"bg-pop " + (items ? "bg-menu" : "bg-popover")}
          role="group"
          aria-label={label}
        >
          <Cascade open={open}>
            {items
              ? items.map((a) => (
                  <Button
                    key={a.id ?? a.label}
                    icon={a.icon}
                    disabled={a.disabled}
                    onClick={(e) => {
                      set(false);
                      p.restore();
                      a.onClick?.(e);
                    }}
                  >
                    {a.label}
                  </Button>
                ))
              : children}
          </Cascade>
        </div>
      )}
    </div>
  );
}
export function DropdownMenu(props) {
  return <Popup {...props} />;
}
export function Popover(props) {
  return <Popup {...props} />;
}
export function ContextMenu(props) {
  return <Popup {...props} context />;
}
export function Tooltip({ children, label }) {
  const [open, set] = useState(false),
    p = usePopup(open, () => set(false), "top");
  useEffect(() => {
    if (!open) return;
    const esc = (e) => {
      if (e.key === "Escape") set(false);
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  return (
    <span
      className="bg-tooltip-host"
      ref={p.root}
      onKeyDown={p.keys}
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
    >
      <span ref={p.refs.setReference}>
        {cloneElement(
          children,
          typeof children.type === "string"
            ? { "aria-describedby": p.id }
            : { describedBy: p.id },
        )}
      </span>
      {p.present && (
        <span {...p.panel} role="tooltip" className="bg-tip">
          <span className="bg-arrival" data-exiting={!open}>
            {label}
          </span>
        </span>
      )}
    </span>
  );
}
function Modal({
  open,
  title,
  children,
  onClose,
  actions,
  kind = "dialog",
  side = "end",
}) {
  const ref = useRef(),
    drag = useRef(null),
    id = useId(),
    present = usePresence(open, 400),
    quiet = useReduced();
  useLayoutEffect(() => {
    const d = ref.current;
    if (!present) return;
    const previous = document.activeElement;
    d.showModal();
    d.querySelector("[data-initial-focus]")?.focus();
    return () => {
      d.close();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [present]);
  function finish(e, cancel) {
    const d = ref.current,
      r = drag.current;
    if (!r || r.id !== e.pointerId) return;
    const dy = e.clientY - r.start,
      velocity =
        e.timeStamp - r.time < 20 && r.velocity != null
          ? r.velocity
          : (e.clientY - r.y) / Math.max(1, e.timeStamp - r.time);
    drag.current = null;
    d.removeAttribute("data-drag");
    if (
      !cancel &&
      (dy > Math.min(130, d.offsetHeight * 0.34) ||
        (dy > 22 && velocity > 0.55))
    ) {
      onClose();
      return;
    }
    d.style.translate = "";
  }
  useLayoutEffect(() => {
    if (open) {
      ref.current.style.translate = "";
      ref.current.removeAttribute("data-drag");
      drag.current = null;
    }
  }, [open]);
  return (
    <dialog
      ref={ref}
      role={kind === "alert" ? "alertdialog" : undefined}
      className={"bg-dialog bg-" + kind + "-panel"}
      aria-labelledby={id}
      data-side={side}
      data-exiting={!open}
      onCancel={(e) => {
        e.stopPropagation();
        e.preventDefault();
        if (open) onClose();
      }}
      onClick={(e) => {
        if (e.target !== ref.current || kind === "alert") return;
        const r = e.target.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          onClose();
      }}
    >
      {kind === "sheet" && (
        <div
          className="bg-sheet-handle"
          aria-hidden="true"
          onPointerDown={(e) => {
            if (e.button || drag.current) return;
            drag.current = {
              id: e.pointerId,
              start: e.clientY,
              y: e.clientY,
              time: e.timeStamp,
            };
            ref.current.dataset.drag = "true";
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const r = drag.current;
            if (!r || r.id !== e.pointerId) return;
            const dy = e.clientY - r.start;
            if (e.timeStamp - r.time > 65) {
              r.velocity = (e.clientY - r.y) / (e.timeStamp - r.time);
              r.time = e.timeStamp;
              r.y = e.clientY;
            }
            if (!quiet)
              ref.current.style.translate =
                "0 " + (dy < 0 ? -Math.sqrt(-dy) * 2 : dy * 0.9) + "px";
          }}
          onPointerUp={(e) => finish(e, false)}
          onPointerCancel={(e) => finish(e, true)}
          onLostPointerCapture={(e) => finish(e, true)}
        />
      )}
      {present && (
        <Cascade open={open}>
          <div className="bg-heading">
            <h2 id={id}>{title}</h2>
            <IconButton label="Close" icon={IconX} onClick={onClose} />
          </div>
          {children}
          {actions && <div className="bg-modal-actions">{actions}</div>}
        </Cascade>
      )}
    </dialog>
  );
}
export function Dialog(props) {
  return <Modal {...props} />;
}
export function AlertDialog(props) {
  return <Modal {...props} kind="alert" />;
}
export function BottomSheet(props) {
  return <Modal {...props} kind="sheet" />;
}
export function Drawer(props) {
  return <Modal {...props} kind="drawer" />;
}
export function CommandPalette({ open, onClose, items, title = "Commands" }) {
  const [q, set] = useState(""),
    [index, highlight] = useState(0),
    search = useRef();
  useEffect(() => {
    search.current
      ?.closest("dialog")
      ?.querySelectorAll("[data-command]")
      [index]?.scrollIntoView({ block: "nearest" });
  }, [index]);
  const results = items.filter(
    (a) => !a.disabled && a.label.toLowerCase().includes(q.toLowerCase()),
  );
  useEffect(() => {
    if (!open) {
      set("");
      highlight(0);
    }
  }, [open]);
  function choose(a, e) {
    if (a) {
      onClose();
      a.onClick?.(e);
    }
  }
  return (
    <Dialog title={title} open={open} onClose={onClose}>
      <div className="bg-field-shell">
        <input
          type="search"
          ref={search}
          data-initial-focus=""
          aria-label="Find a command"
          value={q}
          onChange={(e) => {
            set(e.target.value);
            highlight(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.currentTarget
                .closest("dialog")
                .querySelectorAll("[data-command] button")
                [index]?.click();
            }
            if (["ArrowDown", "ArrowUp"].includes(e.key)) {
              e.preventDefault();
              const n = results.length || 1;
              highlight((index + n + (e.key === "ArrowDown" ? 1 : -1)) % n);
            }
          }}
        />
      </div>
      <span className="bg-sr" role="status">
        {results[index]?.label}
      </span>
      {results.map((a, i) => (
        <div key={a.id ?? a.label} data-command="">
          <Button
            icon={a.icon}
            variant={index === i ? "primary" : "secondary"}
            onClick={(e) => choose(a, e)}
          >
            {a.label}
          </Button>
        </div>
      ))}
      {!results.length && <p role="status">No commands found</p>}
    </Dialog>
  );
}
