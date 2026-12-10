# Bubblgum Web — Actions, Selection and Input

Opinionated React components. No public theme, className, style, shape or physics overrides. Semantic variants, fixed sizes and selected state are supported. Icons are stock Tabler components. The local font is referenced from the monorepo; this package is private until bundling/publishing is established.

## Run the specimen

`cd ui/web && npm install && npm run dev`

## Components

- Button: primary, secondary, tertiary, destructive; 36/48/60px visual heights.
- IconButton: circular 48px target; accessible label required.
- FloatingAction: circular or canonical flower silhouette, 64px; extended when text is present.
- SegmentedControl: controlled or uncontrolled single selection, 4px gap, persistent 110% selected size, 420 weight and 25 roundness.

The SVG capsule and circle use Motion SoftBody; chains use ElasticChain. The canonical flower uses Motion's overall scaling, translation and content response, not contour-specific deformation. Active interactions receive higher stacking priority. Touch uses the restrained profile and yields to vertical scrolling; reduced motion retains static selected geometry. Native buttons supply keyboard activation and disabled semantics. Compact touch targets are at least 48px high.

No sound or haptics. Initial implementation: browser validation, accessibility audit, chain collision/layout refinement, packaging and production build verification are outstanding. The actual expansion target may exceed available layout space; containers should allow overflow.

## Selection and Input

Switch, Checkbox, RadioGroup, Slider, ChipGroup, TextField, TextArea, SearchField, SelectField and NumberInput. Selected chips use the full Actions engine and 118% target resting scale. Switches and other selection indicators use lightweight native controls and CSS motion; canonical switch morphs and fully physical slider tracks remain follow-up work. Text fields use regular geometry and stable text. NumberInput updates immediately, supports direct editing and uses a 230ms bounce. An optional idle-loaded OpenType/Flubber path performs a maximum 100ms morph for single-contour actual glyphs; compound glyphs, multi-digit changes, unavailable assets and reduced motion safely fall back to native text. No synthetic numeral outlines. Native select is used for accessibility; expressive popup, connected input collision physics and full specimen validation remain outstanding.
