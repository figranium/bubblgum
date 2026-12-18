import React, {
  useEffect,
  useRef,
  useState,
  useContext,
  createContext,
} from "react";
import { connectButton, connectGroup } from "./runtime.js";
import "./styles.css";
import "./components.css";
import "./system.css";
const GroupContext = createContext(null);
const heights = { small: 36, standard: 48, large: 60 };
function Action({
  children,
  icon: Icon,
  endIcon: EndIcon,
  variant = "secondary",
  size = "standard",
  disabled = false,
  onClick,
  label,
  type = "button",
  name,
  value,
  pressed,
  flower = false,
  kind = "button",
  id,
  title,
  href,
  expanded,
  controls,
  current,
  describedBy,
  tabIndex,
  role,
  ariaSelected,
  onKeyDown,
  hasPopup,
  busy,
  leading,
}) {
  const ref = useRef(null),
    group = useContext(GroupContext);
  const selected = group ? group.value === value : pressed;
  const height =
    kind === "fab" ? 64 : kind === "icon" ? 48 : (heights[size] ?? 48);
  useEffect(
    () => connectButton(ref.current, { flower }),
    [flower, height, href, disabled],
  );
  const click = (e) => {
    if (group && value !== undefined) group.select(value);
    onClick?.(e);
  };
  const iconSize = kind === "fab" ? 28 : 21;
  const Tag = href && !disabled ? "a" : "button";
  return (
    <Tag
      href={Tag === "a" ? href : undefined}
      aria-describedby={describedBy}
      aria-haspopup={hasPopup}
      aria-expanded={expanded}
      aria-controls={controls}
      aria-current={current}
      aria-busy={busy}
      role={role}
      aria-selected={ariaSelected}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      ref={ref}
      id={id}
      title={title}
      type={Tag === "a" ? undefined : type}
      name={name}
      value={value}
      disabled={disabled}
      aria-label={label}
      data-selected={selected}
      aria-pressed={
        href || role || expanded !== undefined || current !== undefined
          ? undefined
          : selected
      }
      onClick={click}
      data-height={height}
      data-variant={variant}
      data-kind={kind}
      data-size={size}
      className="bg-action"
    >
      <span className="bg-visual" aria-hidden="true">
        <svg
          className="bg-skin"
          viewBox={`-${height / 2} -${height / 2} ${height} ${height}`}
        >
          <path />
        </svg>
        <span className="bg-content">
          {leading}
          {Icon && <Icon size={iconSize} stroke={2} />}
          <span>{children}</span>
          {EndIcon && <EndIcon size={iconSize} stroke={2} />}
        </span>
      </span>
      {children != null && (
        <span className="bg-measure" aria-hidden="true">
          {leading && <i style={{ width: 24 }} />}
          {Icon && <Icon size={iconSize} stroke={2} />}
          <span>{children}</span>
          {EndIcon && <EndIcon size={iconSize} stroke={2} />}
        </span>
      )}
      <span className="bg-sr">{label ?? children}</span>
    </Tag>
  );
}
export function Button(props) {
  return <Action {...props} kind="button" flower={false} />;
}
export function IconButton({ label, icon, ...props }) {
  return (
    <Action
      {...props}
      label={label}
      icon={icon}
      kind="icon"
      size="standard"
      flower={false}
    />
  );
}
export function FloatingAction({
  label,
  icon,
  children,
  appearance = "circle",
  ...props
}) {
  return (
    <Action
      {...props}
      label={label}
      icon={icon}
      kind="fab"
      variant="primary"
      flower={appearance === "flower" && !children}
    >
      {children}
    </Action>
  );
}
export function SegmentedControl({
  options,
  value,
  onChange,
  defaultValue,
  label = "Options",
}) {
  const [local, setLocal] = useState(
    defaultValue ?? options.find((o) => !o.disabled)?.value,
  );
  const selected = value === undefined ? local : value;
  const ref = useRef(null);
  useEffect(() => connectGroup(ref.current), []);
  function select(v) {
    if (value === undefined) setLocal(v);
    if (v !== selected) onChange?.(v);
  }
  return (
    <GroupContext.Provider value={{ value: selected, select }}>
      <div ref={ref} className="bg-chain" role="group" aria-label={label}>
        {options.map((o) => (
          <Button
            key={o.value}
            value={o.value}
            disabled={o.disabled}
            icon={o.icon}
          >
            {o.label}
          </Button>
        ))}
      </div>
    </GroupContext.Provider>
  );
}

export {
  Slider,
  ChipGroup,
  RadioGroup,
  Checkbox,
  Switch,
} from "./selection.jsx";
export {
  NumberInput,
  TextField,
  TextArea,
  SearchField,
  SelectField,
} from "./input.jsx";

export * from "./components.jsx";

export { AnimatedNumber } from "./number.jsx";
export * from "./controls.jsx";
export * from "./navigation.jsx";
export * from "./layers.jsx";
export * from "./data.jsx";
export * from "./charts.jsx";
export * from "./research.jsx";

export { QRCode } from "./qr.jsx";
