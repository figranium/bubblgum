import type {
  JSX,
  ReactElement,
  ReactNode,
  MouseEvent,
  ComponentType,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  SelectHTMLAttributes,
} from "react";
export type Icon = ComponentType<{ size?: number; stroke?: number }>;
export type Size = "small" | "standard" | "large";
export type Kind = "info" | "warning" | "success" | "error";
export type Option = {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: Icon;
};
export type ActionItem = {
  id?: string;
  label: string;
  disabled?: boolean;
  icon?: Icon;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
};
type Control<T> = {
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
};
type Children = { children?: ReactNode };
type Common = {
  variant?: "primary" | "secondary" | "tertiary" | "destructive";
  size?: Size;
  disabled?: boolean;
  onClick?: ActionItem["onClick"];
  type?: "button" | "submit" | "reset";
  name?: string;
  value?: string;
  id?: string;
  title?: string;
  pressed?: boolean;
};
type ButtonProps = Common & {
  children: ReactNode;
  icon?: Icon;
  endIcon?: Icon;
  label?: string;
};
export declare function Button(props: ButtonProps): JSX.Element;
export declare function IconButton(
  props: Common & { label: string; icon: Icon },
): JSX.Element;
export declare function FloatingAction(
  props: Omit<Common, "variant" | "size"> &
    Children & { label: string; icon: Icon; appearance?: "circle" | "flower" },
): JSX.Element;
export declare function ButtonGroup(
  props: Children & { label: string },
): JSX.Element;
export declare function ToggleButton(
  props: ButtonProps & {
    defaultPressed?: boolean;
    onChange?: (pressed: boolean) => void;
  },
): JSX.Element;
type Menu = { label: string; items: readonly ActionItem[]; disabled?: boolean };
export declare function SplitButton(
  props: Menu & Pick<ActionItem, "icon" | "onClick">,
): JSX.Element;
export declare function LoadingButton(
  props: ButtonProps & { loading?: boolean; loadingLabel?: string },
): JSX.Element;
type ToggleProps = {
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (value: boolean) => void;
  disabled?: boolean;
};
export declare function Switch(props: ToggleProps): JSX.Element;
export declare function Checkbox(
  props: ToggleProps & { indeterminate?: boolean },
): JSX.Element;
type Options = { label: string; options: readonly Option[] };
export declare function RadioGroup(
  props: Options & Control<string>,
): JSX.Element;
export declare function ChipGroup(
  props: Options & Control<string[]>,
): JSX.Element;
export declare function SegmentedControl(
  props: Omit<Options, "label"> & { label?: string } & Control<string>,
): JSX.Element;
type Numeric<T = number> = Control<T> & {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
};
export declare function Slider(props: Numeric): JSX.Element;
export declare function RangeSlider(
  props: Numeric<[number, number]>,
): JSX.Element;
export declare function NumberInput(props: Numeric): JSX.Element;
type Native<T> = Omit<
  T,
  "style" | "className" | "id" | "size" | "children" | "dangerouslySetInnerHTML"
>;
type Field = { label: string; error?: string; success?: boolean };
type Input = Native<InputHTMLAttributes<HTMLInputElement>>;
export declare function TextField(props: Field & Input): JSX.Element;
export declare function TextArea(
  props: Omit<Field, "success"> &
    Native<TextareaHTMLAttributes<HTMLTextAreaElement>>,
): JSX.Element;
export declare function SearchField(
  props: Omit<Input, "type" | "onSearch"> & {
    label?: string;
    onSearch?: (value: string) => void;
  },
): JSX.Element;
export declare function SelectField(
  props: Options & Field & Native<SelectHTMLAttributes<HTMLSelectElement>>,
): JSX.Element;
export declare function PasswordField(
  props: Field & Omit<Input, "type">,
): JSX.Element;
export declare const DatePicker: typeof PasswordField,
  TimePicker: typeof PasswordField;
export declare function Combobox(
  props: Options &
    Control<string> & { disabled?: boolean; placeholder?: string },
): JSX.Element;
export declare function FileUpload(props: {
  label: string;
  accept?: string;
  multiple?: boolean;
  name?: string;
  disabled?: boolean;
  onChange?: (files: File[]) => void;
}): JSX.Element;
export declare function OTPInput(
  props: Control<string> & {
    label?: string;
    name?: string;
    disabled?: boolean;
    length?: number;
    onComplete?: (code: string) => void;
  },
): JSX.Element;
export type NavigationItem = Option & { href?: string };
export type NavigationProps = {
  items: readonly NavigationItem[];
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  layout?: "horizontal" | "vertical";
  density?: "standard" | "compact";
};
type Position = { position?: "inline" | "floating" };
type Header = NavigationProps & { brand: ReactNode; actions?: ReactNode };
export declare function SiteHeader(props: Header & Position): JSX.Element;
export declare function MobileHeader(props: Header): JSX.Element;
export declare function Navigation(props: NavigationProps): JSX.Element;
export declare function Dock(props: NavigationProps & Position): JSX.Element;
export declare const NavigationRail: typeof Navigation,
  Stepper: typeof Navigation;
export declare function Sidebar(
  props: NavigationProps & Partial<Pick<Header, "brand" | "actions">>,
): JSX.Element;
export declare function Tabs(
  props: Control<string> & {
    label?: string;
    items: readonly (Option & { content: ReactNode })[];
  },
): JSX.Element;
export declare function Pagination(props: {
  page: number;
  pages: number;
  onChange?: (page: number) => void;
}): JSX.Element;
export declare function Breadcrumbs(props: {
  items: readonly { label: string; href?: string }[];
}): JSX.Element;
export type DialogProps = Children & {
  open: boolean;
  onClose: () => void;
  title: string;
  actions?: ReactNode;
};
export declare function Dialog(props: DialogProps): JSX.Element;
export declare const AlertDialog: typeof Dialog, BottomSheet: typeof Dialog;
export declare function Drawer(
  props: DialogProps & { side?: "start" | "end" },
): JSX.Element;
export declare function CommandPalette(
  props: Pick<DialogProps, "open" | "onClose"> & {
    title?: string;
    items: readonly ActionItem[];
  },
): JSX.Element;
export declare function Popover(
  props: Children & { label: string; disabled?: boolean },
): JSX.Element;
export declare function DropdownMenu(props: Menu): JSX.Element;
export declare const ContextMenu: typeof DropdownMenu;
export declare function QuickActions(props: {
  label?: string;
  actions: readonly (ActionItem & { icon: Icon })[];
  moreActions?: readonly ActionItem[];
}): JSX.Element;
export declare function NestedActions(props: {
  label?: string;
  items: readonly ActionItem[];
  open?: boolean;
  onChange?: (v: boolean) => void;
}): JSX.Element;
export declare function Tooltip(props: {
  label: string;
  children: ReactElement;
}): JSX.Element;
type Notice = Children & { action?: ReactNode; onDismiss?: () => void };
type Alert = Children & { kind?: Kind; title?: string };
export declare function Toast(props: Notice): JSX.Element;
export declare const Snackbar: typeof Toast;
export declare function InlineAlert(props: Alert): JSX.Element;
export declare function Banner(props: Alert & Notice): JSX.Element;
export declare function Badge(props: Children): JSX.Element;
export declare function Counter(props: { value: number }): JSX.Element;
export declare function StatusIndicator(
  props: Children & { status?: Kind | "neutral" },
): JSX.Element;
export declare function MorphingSpinner(props: {
  label?: string;
  size?: Size;
}): JSX.Element;
export declare const Spinner: typeof MorphingSpinner;
export declare function AnimatedNumber(props: {
  value: number | string;
}): JSX.Element;
export declare function ProgressBar(props: {
  value: number;
  max?: number;
  label?: string;
}): JSX.Element;
export declare const CircularProgress: typeof ProgressBar;
export declare function Skeleton(props: { lines?: number }): JSX.Element;
export declare function EmptyState(
  props: Children & { title: string; action?: ReactNode },
): JSX.Element;
export declare function ContentSurface(
  props: Children & { title?: string; actions?: ReactNode },
): JSX.Element;
export declare function Disclosure(
  props: Children & { label: string; defaultOpen?: boolean },
): JSX.Element;
export declare function Accordion(props: {
  items: readonly { id: string; label: string; content: ReactNode }[];
}): JSX.Element;
type AvatarProps = { name: string; src?: string };
export declare function Avatar(props: AvatarProps): JSX.Element;
export declare function AvatarGroup(props: {
  people: readonly AvatarProps[];
}): JSX.Element;
type Entry = { id?: string; label: string; detail?: ReactNode };
export declare function List(props: {
  items: readonly (Entry & { action?: ReactNode; href?: string })[];
  label?: string;
  ordered?: boolean;
}): JSX.Element;
export declare function Timeline(props: {
  items: readonly (Entry & { time?: string })[];
  label?: string;
}): JSX.Element;
export declare function Divider(): JSX.Element;
export declare function Metric(props: {
  label: string;
  value: number | string;
  unit?: string;
}): JSX.Element;
export type Column<T> = {
  key: keyof T & string;
  label: string;
  sortable?: boolean;
  better?: "lower" | "higher";
  render?: (value: T[keyof T], row: T) => ReactNode;
};
export type TableProps<T> = {
  columns: readonly Column<T>[];
  rows: readonly T[];
  caption?: string;
  sortable?: boolean;
  highlightBest?: boolean;
};
export declare function DataTable<T extends object>(
  props: TableProps<T>,
): JSX.Element;
export declare const ComparisonTable: typeof DataTable;
export declare function BenchmarkTable<T extends object>(
  props: TableProps<T> & { source?: ReactNode },
): JSX.Element;
export type TreeNode = {
  id: string;
  label: string;
  children?: readonly TreeNode[];
};
export declare function TreeView(props: {
  items: readonly TreeNode[];
  label?: string;
  onSelect?: (node: TreeNode) => void;
}): JSX.Element;
export type Filters = { query: string; filters: string[] };
export declare function FilterBar(
  props: Control<Filters> & { label?: string; options: readonly Option[] },
): JSX.Element;
export declare function KeyValueList(props: {
  items: readonly { label: string; value: ReactNode }[];
}): JSX.Element;
export type ChartItem = {
  id?: string;
  label: string;
  value: number;
  x?: number;
};
export type PlotProps = {
  items: readonly ChartItem[];
  label?: string;
  onSelect?: (item: ChartItem) => void;
};
export declare function BarChart(props: PlotProps): JSX.Element;
export declare const LineChart: typeof BarChart,
  AreaChart: typeof BarChart,
  ScatterChart: typeof BarChart,
  DonutChart: typeof BarChart,
  Sparkline: typeof BarChart;
export {
  BarChart as Bar,
  LineChart as Line,
  AreaChart as Area,
  ScatterChart as Scatter,
  DonutChart as Donut,
};
export declare function Histogram(
  props:
    | PlotProps
    | (Omit<PlotProps, "items"> & {
        samples: readonly number[];
        bins?: number;
      }),
): JSX.Element;
export declare function Heatmap(
  props: PlotProps & { columns?: number },
): JSX.Element;
export declare function ModelComparison(props: {
  caption?: string;
  models: readonly {
    id: string;
    name: string;
    values: Record<string, ReactNode>;
  }[];
  metrics: readonly { key: string; label: string }[];
}): JSX.Element;
export declare function ExperimentStatus(props: {
  name?: string;
  status: "queued" | "running" | "paused" | "completed" | "failed";
}): JSX.Element;
export declare function TrainingProgress(props: {
  step: number;
  total: number;
  epoch?: number;
  loss?: number;
  label?: string;
}): JSX.Element;
export declare function ResourceMeter(props: {
  label: string;
  value: number;
  max?: number;
  unit?: string;
}): JSX.Element;
export declare function LogViewer(props: {
  lines: readonly string[];
  label?: string;
  limit?: number;
}): JSX.Element;
export declare function CodeBlock(props: {
  code: string;
  language?: string;
}): JSX.Element;
export declare function Citation(props: {
  title: string;
  href: string;
  year?: number;
  authors?: string;
}): JSX.Element;

export type QRCodeProps = {
  /** Text or URI to encode locally. */
  value: string;
  /** Preferred side length in CSS pixels; shrinks to fit its container. */
  size?: number;
  /** Reed–Solomon error correction, default H. */
  level?: "L" | "M" | "Q" | "H";
  /** Accessible image name (do not expose sensitive payloads here). */
  label?: string;
  /** Accessible image title, equivalent to label (Browsers compatibility). */
  title?: string;
};
export declare function QRCode(props: QRCodeProps): JSX.Element;
