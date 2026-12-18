# Bubblgum Web

React components for Figranium. The package stays private. From the repository root run `npm ci`, `npm test`, `npm run typecheck -w ui/web` and `npm run build`. Use `npm run dev -w ui/web` for the small development specimen. The full interactive catalog is a separate application in figranium-site/playground.

![Bubblgum Web: model benchmark controls, live training progress, and a shape-masked password field](documentation/specimen.png)

```jsx
import { Button, ChipGroup, BottomSheet } from '@bubblgum/ui-web'
import { IconPlus } from '@tabler/icons-react'

<Button icon={IconPlus} variant="primary" onClick={() => setOpen(true)}>Add model</Button>
<BottomSheet title="Inputs" open={open} onClose={() => setOpen(false)}>
  <ChipGroup label="Modalities" options={options} value={filters} onChange={setFilters}/>
  <Button onClick={() => setOpen(false)}>Apply</Button>
</BottomSheet>
```

Use a JSX-aware ESM bundler. The entry loads styles and both relative font assets. Preserve the monorepo paths and serve TTF and WOFF2 with the site. Apply `data-theme="dark"` to html for dark roles and optionally `data-motion="reduce"` to suppress motion in addition to the system preference. Apply `data-bubblgum-background` to the app container for sheet recession. The visual contract comes from Tokens, Shapes, Motion and Bubblgum Sans. Content, destinations, native attributes, handlers and semantic choices are the extension points. Use stock Tabler icons.

## Component reference

The [declarations](index.d.ts) list the exact types. Arrays are read-only inputs. Options have a unique value and label, with optional disabled state and icon. Actions have a label, optional id, icon, disabled and onClick. Use unique ids when labels repeat. The usual state pair is value and onChange, or defaultValue for local state. Dates, time, text, select and textarea use native change events. Supply descriptive text labels even where only icons are visible.

| Family | Anatomy and interaction |
| --- | --- |
| Button, IconButton, FloatingAction | Label with optional leading icon and endIcon. Primary, secondary, tertiary and destructive buttons come in small, standard and large. IconButton requires label and icon. FloatingAction accepts a circle or flower appearance and optional extended text. Space and Enter activate. Disabled controls suppress activation. |
| ButtonGroup, SplitButton, ToggleButton | Label a group of direct action children to connect their motion. SplitButton takes a primary onClick and secondary items. ToggleButton uses pressed or defaultPressed and emits a boolean. |
| Checkbox, Switch, RadioGroup | Native focus and Space. Use checked or defaultChecked for booleans, indeterminate for a mixed checkbox and options for a radio set. Arrows move through radios. |
| ChipGroup, SegmentedControl | Multiple string values or one selected value respectively. Tab between actions and use Space to select. Chips grow to 118%, segments to 110%. |
| Slider, RangeSlider, NumberInput | Provide label, min, max and positive step. Supply an ordered pair for the two range thumbs. Arrow keys adjust the focused thumb. Select a number to edit, Enter to commit or Escape to cancel. Increment and decrement stop at the bounds. |
| TextField, TextArea, PasswordField | Native editor, label, error and description. TextField and PasswordField also support success. Passwords use Bubblgum shape masks on native password inputs, with a reveal toggle and native dots as fallback. |
| SearchField, SelectField, Combobox | Enter or search action emits onSearch. SelectField uses a styled single-select picker with native change events and form submission. Multiple and explicitly sized selects retain their native list behavior. Combobox filters label text, skips disabled rows, arrows to a result, Enter commits and Escape reverts. |
| DatePicker, TimePicker, FileUpload, OTPInput | A Bubblgum calendar picks dates and a 24-hour panel sets times. Values use standard date and time strings and participate in native form submission. FileUpload accepts accept and multiple, returning local File objects only. OTPInput has one pasteable numeric field, length defaults to six and onComplete receives a string. |
| QRCode | Provide a nonempty text or URI value, optional size in CSS pixels (224 by default), error correction level L/M/Q/H (H by default), and an accessible label or title. Rounded connected modules retain a four-module quiet zone and the dark brand-tinted foreground on white used in Browsers. Encodes locally, including Unicode. Render a readable alternative alongside the code when appropriate; do not put secrets in its label. Empty or over-capacity values display an unavailable state. |
| Navigation, SiteHeader, MobileHeader, Dock, NavigationRail, Sidebar | Supply items, current value, label and onChange. An href creates a link. SiteHeader adapts to its container. Headers and sidebar accept brand and actions. Dock and SiteHeader offer inline or floating position. Use compact density for short labels. Escape closes mobile navigation. |
| Tabs, Stepper, Breadcrumbs, Pagination | Tabs provide content per item and support arrows, Home and End. Stepper marks the current step. Breadcrumbs accept label and optional href. Pagination uses one-based page, pages and onChange. |
| QuickActions, NestedActions | QuickActions requires icons for primary actions. Hover or tap the trigger, click again to suppress hover, or travel across the gap to More. More actions expand independently, vertically above three items. NestedActions also accepts open and onChange. Escape dismisses the deepest layer. |
| DropdownMenu, ContextMenu, Popover, Tooltip | Provide action items or Popover children. ContextMenu also responds to a secondary click. Tab, arrows and Escape navigate action popups. Tooltip describes a single focusable native element or Web action on hover and focus. |
| Dialog, AlertDialog, Drawer, BottomSheet, CommandPalette | Keep mounted and drive open and onClose. Provide title and direct child blocks to stagger. Optional actions form the footer. Native modal focus and Escape apply. AlertDialog ignores backdrop clicks. Drawer side is start or end. Drag the sheet handle to dismiss or use Close. CommandPalette filters enabled items and runs the highlighted command with Enter. |
| Toast, Snackbar, Banner, InlineAlert | Insert a live message with optional title and info, success, warning or error kind for alerts and banners. Toast, Snackbar and Banner support an action and onDismiss. The host determines visibility and duration. |
| Badge, Counter, StatusIndicator, AnimatedNumber | Badge wraps content. Counter animates value. StatusIndicator combines a status dot and text. AnimatedNumber accepts numbers or formatted decimal strings. Its accessible value changes immediately. |
| Spinner, MorphingSpinner, ProgressBar, CircularProgress | Spinner is the short name for MorphingSpinner. Give an accessible label and small, standard or large size. Progress controls clamp value against max and display percentages. |
| Skeleton, LoadingButton, EmptyState | Skeleton accepts 1–10 lines. LoadingButton disables the action and replaces its label when loading. EmptyState takes title, explanation and optional recovery action. |
| Accordion, Disclosure, Avatar, AvatarGroup | Accordion entries use id, label and content. Disclosure toggles children and supports defaultOpen. Avatar uses name and optional image src. Pass people to stack avatars. |
| List, Timeline, Divider, ContentSurface | Lists use label, detail, optional href and action per item. Set ordered for numbering. Timeline entries add time. Divider is a semantic rule. A surface accepts title, children and footer actions. |
| DataTable, ComparisonTable, BenchmarkTable | Caption, columns and rows form a scrollable semantic table. Column keys select values. Supply render for formatting. Activate a sortable header to change order. ComparisonTable and BenchmarkTable emphasize best values when a column specifies better as lower or higher. Provide source for benchmarks. |
| FilterBar, TreeView, Metric, KeyValueList | FilterBar passes query and filters to the host. TreeView needs globally unique node ids. Arrows traverse or expand, Home and End jump, Enter selects. Metric displays label, numeric value and unit. KeyValueList renders definition pairs. |
| BarChart, LineChart, AreaChart, ScatterChart, Sparkline | Supply ordered items with label and value, optionally x. Bar, Line, Area and Scatter are aliases. Focus or hover marks to inspect values, use Enter or Space for onSelect. View data exposes the complete series. |
| DonutChart, Histogram, Heatmap | Donut (also DonutChart) uses nonnegative values with positive total. Histogram accepts either counts or samples with optional bins. Heatmap takes row-major items and columns. All use the same accessible data view. |
| ModelComparison, ExperimentStatus, TrainingProgress | Supply models with id, name, values plus metrics with key and label. ExperimentStatus supports queued, running, paused, completed and failed. Pass step and total and optional epoch and loss to TrainingProgress. |
| ResourceMeter, LogViewer, CodeBlock, Citation | Meter uses value, max and unit. LogViewer limits visible lines and lets readers switch following off. CodeBlock takes code and language with a clipboard action. Cite a title and href with optional authors and year. |

## Motion and validation

SoftBody renders the capsule and aligns the label with it. ElasticChain operates in visual rows and vertical stacks. Keep room around each group for overshoot. Continuous loaders observe visibility and reduced motion. Animated numbers keep one native Bubblgum Sans glyph per place. Changed digits and nearby neighbors can pulse once at the start of a rapid sequence; subsequent values stay current without restarting animations. Separators stay fixed within their place-value runs. Unsupported formats, unavailable Web Animations and reduced motion render native text. Editing always uses a native input.

The playground includes browser checks in its own repository. Exercise mouse, touch, keyboard, dark roles, reduced motion and forced colors. Synthetic examples do not measure model performance. Browser automation does not substitute for assistive technology and physical device testing.

Web code is MIT. The font and its derivatives remain under the [SIL OFL](../../fonts/bubblgum-sans/OFL.txt). No audio or haptic effects are installed.
