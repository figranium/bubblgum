---
name: bubblgum-web
description: Build or extend React interfaces with Figranium’s Bubblgum components, font, tokens, Tabler icons and interaction patterns.
---

Read ui/web/README.md and index.d.ts for the shipped contract. Use COMPONENT-SPEC.md for interaction targets. Install workspaces from the repository root.

1. Choose the existing semantic component before adding one. Give buttons visible labels or an accessible icon label. Supply href for destinations and handlers for actions. Control app state through typed props.
2. Use the package entry and both font assets. Respect the 200–800 weight and 0–100 ROND axes. Use semantic roles and the dark theme attribute. Keep 4 px connected gaps, circles and capsules. Leave room for selection and rebound.
3. Connect direct tactile children through the runtime. Use Cascade and presence for revealed content. Keep popups mounted through exit. Supply one child per staggered step. Use AnimatedNumber for changing labels and plain numeric table cells for dense comparisons.
4. Keep research values traceable. Label sample data. Do not add sound, haptics, arbitrary style props or custom motion settings.
5. Update typed exports, reference, tests and changelog. Exercise the separate site playground with BUBBLGUM_SOURCE pointing to this checkout. Follow the interaction review before committing.

## Design direction and anti-slop rules

- Design for the actual task, not a generic SaaS dashboard. Start with information hierarchy, primary action, reading order and realistic content. Prefer open composition and whitespace over nested cards.
- Use Bubblgum Sans throughout. Large display text should be heavily rounded (ROND 80–100 as a starting point); reduce rounding for small, dense or technical text where legibility requires it. Use weight deliberately, not bold everywhere. Use Space Mono for genuinely monospaced technical content. Never simulate roundness with CSS effects.
- Use sentence case for headings, labels, buttons, badges and navigation. Preserve genuine acronyms and case-sensitive identifiers; never use all-caps as decoration or tiny tracked uppercase eyebrows.
- Use stock Tabler icons, with the established opacity treatment. Icons should communicate an action, object or status. Never put a decorative icon inside a visible circle, square, pill, outline or tinted tile merely to fill space. Functional icon buttons and meaningful selection/status treatments are exceptions. Do not add redundant icons to every heading or card.
- Default to borderless surfaces with tonal separation. No decorative outlines, gradients, glass effects, gratuitous shadows, generic rounded-rectangle card grids, squircles or puzzle geometry. Use canonical shapes and capsules where appropriate; do not turn every text block into a pill.
- Use curated vibrant semantic colors and related tints; customization must preserve the palette character and accessible contrast. Do not introduce arbitrary accent colors or use color alone to communicate state.
- Avoid template clichés: hero badges, fake metrics, decorative dashboards, repetitive three-column feature cards, excessive eyebrow labels, meaningless charts, oversized empty hero regions, generic AI sparkle icons and filler copy. Do not invent data, endorsements or functionality.
- Prefer direct, specific, concise copy. Avoid hype, buzzwords, redundant subtitles and repeated explanations. Make empty states useful and errors actionable.
- Align text baselines, optical icon centers, field labels and dialog actions. Use consistent spacing and intentional grouping. Allow wrapping, zoom, long names, localization and narrow screens without clipping or overlap.
- Keep selected controls visibly larger, with reserved space for expansion. Preserve SoftBody response and ElasticChain decay across direct neighbors; no arbitrary bouncing of unrelated elements. Use cursor-aware response where supported and restrained touch motion.
- Cascade meaningful revealed content in reading order; reverse on dismissal, including nested overlays. Respect focus restoration, Escape, outside clicks and scroll locking. Quick Actions opens on hover and closes on click without immediately reopening; More remains a secondary action.
- Use actual glyph-outline interpolation for changing numbers where supported, preserving separators, multi-contour digits and accessible final values. Retarget rapidly without queues or runaway animation. Keep loaders rotating independently of randomized canonical shape morphs. Stop work when hidden or offscreen; respect reduced motion.
- Prefer existing tokens, components and runtime primitives over bespoke CSS or duplicate implementations. Do not add dependencies or invent APIs without checking the shipped contract. Keep controls functional, keyboard accessible and appropriately labeled; never ship a visual-only mock as a working interface.

## Delivery workflow

1. Inspect the existing page, component contract, tokens and nearby patterns before editing. Identify the actual user task and constraints.
2. Compose the smallest coherent interface; reuse semantic components and verify real content, loading, empty, error, success and disabled states.
3. Check responsive layout, typography axes, color roles, icon purpose, focus, touch and motion interruption. Run the review skill before declaring completion.
4. Run root tests, web typecheck and build; inspect the separate playground against the actual checkout. Report failures and untested states explicitly. Do not claim deployment or visual verification without evidence.

## Custom composition and component selection

Reuse the design language, not necessarily the component. Prefer existing components only when their semantics, interaction and visual composition genuinely fit. Do not force specialized interfaces into generic cards, controls or layouts. When no perfect match exists, compose or implement a custom component using Bubblgum Sans, Tokens, Shapes and Motion (including SoftBody, ElasticChain and Cascade where meaningful). Preserve accessibility, responsive behavior, semantic colors and interruption-safe physics. Avoid both excessive prebuilt component reuse and needless reinvention. Promote proven reusable patterns into the library with typed contracts, tests and documentation. Review custom implementations against the same standards as shipped components.

## Status presentation

Do not use decorative colored icons, tinted icon tiles, outlined icon containers or redundant pictograms for ordinary states such as Running, Queued, Completed, Paused and Failed. Prefer plain sentence-case status text, optionally a small semantic dot or a genuinely functional activity indicator. Do not combine multiple redundant status ornaments. Color must communicate meaning, never be the sole state cue. Apply this rule to experiment rows, training panels, badges, tables and documentation specimens. Functional error or warning icons are acceptable when they materially improve comprehension, without decorative containers.

## Browser-native controls

Use shipped Bubblgum components or purpose-built Bubblgum-styled components for the vast majority of interactive UI. Do not expose default browser-styled buttons, inputs, selects, checkboxes, radios, sliders, date pickers, dialogs, menus or tooltips when a Bubblgum equivalent or accessible custom composition can serve the task. Prefer a shipped component when it fits; otherwise build a custom component using the design system’s typography, tokens, geometry and motion. Preserve native semantic HTML underneath custom styling wherever appropriate, including keyboard behavior, focus, form submission, validation and assistive technology support. Native platform interfaces may remain where security, accessibility, device integration or compatibility genuinely requires them (for example, the operating system file chooser). Do not replace ordinary semantic document elements merely to avoid native HTML. Review exposed native-looking controls as design defects unless their exception is justified.
