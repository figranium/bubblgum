# Bubblgum Web component specification

Status: Web acceptance criteria. See README.md for implemented APIs and CHANGELOG.md for version status.

## Foundations
Calm technology. Use the existing semantic tokens, Bubblgum Sans variable weight and ROND, stock Tabler icons, canonical Shapes and Motion SoftBody/ElasticChain. No public arbitrary theme, CSS, shape or physics overrides. Customize content, composition, semantic variants, supported sizes, controlled state and callbacks. Prefer circles and capsules for navigation/actions; avoid puzzle geometry and squircles. Large content surfaces prioritize readable layout. No default shadows or borders on actions. Sound/haptics deferred.

## Motion
Preserve existing 36/48/60px action sizes, 48px icon target, 64px FAB, 4px connected gap, 110% selected action scale and 118% selected chip target. Use real motion engine for tactile controls. Neighbor reactions are spatially ordered, interruptible and independent of puzzle connections. Cascading Motion overlaps parent emergence with staggered child emergence; reverse on dismissal where appropriate. Touch yields to scrolling and uses restrained physics. Reduced motion retains static state. Suspend continuous animation offscreen. Numeric values update immediately; elastic glyph exchange where supported, with native text fallback.

## Approved navigation
Generic floating site header (not Figranium-specific), mobile header/menu, dock, vertical rail, segmented navigation, pagination, breadcrumbs, stepper and sidebar. Custom items, labels, icons, destinations, branding, utility actions, supported density and positioning. Keep center alignment independent of side content where space permits; adapt at narrow widths without clipping. Use real links for destinations and buttons for actions; current page semantics.

## Approved overlays
Dropdown with independent staggered capsule actions; tooltip on hover/focus; QuickActions with circular actions, hover opening, click toggling even while hovered, suppression until pointer leaves/reenters or explicit click, touch tap, keyboard access, grace period for pointer travel, outside dismissal. More is click-triggered secondary expansion from ellipsis; expanded circle grows and icon becomes close; Escape dismisses deepest layer first; parent dismissal closes both. Large secondary collections use vertical overflow menu. Dialog with cascading content, native focus management. BottomSheet with background recession, drag handle, velocity-sensitive dismissal, elastic recovery and independently animated children. Overlay positioning, collision handling, focus return, scroll management and accessible names required.

## Inventory
Existing components must be retained and refined, not replaced with CSS-only approximations.
- Actions: Button, IconButton, FloatingAction, SplitButton, ButtonGroup, ToggleButton.
- Selection: Checkbox, RadioGroup, Switch, ChipGroup, SegmentedControl, Slider, RangeSlider.
- Input: TextField, TextArea, NumberInput, SearchField, SelectField, Combobox, PasswordField, DatePicker, TimePicker, FileUpload, OTPInput.
- Navigation: SiteHeader, MobileHeader, Dock, NavigationRail, Sidebar, Tabs, Breadcrumbs, Pagination, Stepper, CommandPalette.
- Overlays: Dialog, AlertDialog, Popover, QuickActions, NestedActions, DropdownMenu, ContextMenu, Tooltip, BottomSheet, Drawer.
- Feedback: Toast, Snackbar, Banner, InlineAlert, Badge, Counter, StatusIndicator.
- Loading: Spinner, ProgressBar, CircularProgress, Skeleton, LoadingButton, EmptyState.
- Content: Accordion, Disclosure, Avatar, AvatarGroup, List, Timeline, Divider, ContentSurface, QRCode.
- Data: DataTable, TreeView, FilterBar, Metric, ComparisonTable, KeyValueList.
- Charts: Bar, Line, Area, Scatter, Donut, Histogram, Heatmap, Sparkline.
- Research: BenchmarkTable, ModelComparison, ExperimentStatus, TrainingProgress, ResourceMeter, LogViewer, CodeBlock, Citation.

## QR code
QR codes display accurate, locally encoded values with rounded connected modules and a dark brand-tinted foreground on white, matching Browsers. Preserve the four-module quiet zone, square aspect ratio, high positive contrast in every theme, and sufficient module size for scanning. Keep the image static while being scanned, offer a descriptive accessible label and retain a separate readable alternative when appropriate. Never send encoded values to a remote image service.

## Acceptance
Each component needs implementation, typed exports, documented anatomy/props/states, specimen, keyboard and screen reader behavior, responsive and touch checks, reduced-motion and forced-colors checks, visual regression and build validation. Use semantic HTML, real data semantics, no fictional production benchmark values. Dense tables remain restrained; motion must not obscure values. Maintain independent versioning, changelog, contribution guidance and AI design skills. Keep fonts under OFL; do not apply font license to unrelated packages. Native kits and Figma library follow web foundations. No publication until packaging and QA are established.

## Required motion animations
### MorphingSpinner
Use Flubber SVG path interpolation between canonical Shapes, not CSS border-radius interpolation or crossfades. Continuous independent rotation, weighted randomized shape selection with no immediate repeats, seamless transition endpoints. Cache interpolators where practical; suspend offscreen and on hidden documents, cancel on unmount, static reduced-motion alternative with accessible loading label. Keep spinner size stable.
### AnimatedNumber
Use native Bubblgum Sans glyphs with tabular advances and place-value keys. Changed digits exchange with directional displacement, squash and stretch, and decaying neighbor reactions. Keep separators stationary, semantic text current and native editing intact. Interrupt existing animations on updates; reduced motion uses static text. Validate rapid updates and alignment before release.
