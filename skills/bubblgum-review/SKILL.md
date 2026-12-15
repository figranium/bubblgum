---
name: bubblgum-review
description: Review Bubblgum Web changes for accessibility, motion correctness, responsive layout and research readability.
---

Start from the root README checks. Compare the changed component with ui/web/COMPONENT-SPEC.md and its declaration. Use the separate site playground to exercise actual package code.

- Inspect 320 px, 390 px and desktop layouts. Check baseline, focus ring, long labels, selected scale, overshoot room and table scrolling. Repeat with dark roles, forced colors and reduced motion.
- Activate with keyboard and touch. Confirm scroll yield and disabled state. Follow chain reactions from center to edge. Inspect a rapid 8 to 6 to 9 carry with a decimal separator and verify intermediate SVG contours and final accessible text.
- Hover QuickActions, click closed, wait while hovered, leave and reenter. Open More, press Escape twice and check focus. Open a dialog inside another. Test a short pull and a dismissal flick on the sheet.
- Check loader rotation and contour changes independently. Scroll away and hide the page. Confirm offscreen work stops and reduced motion uses a static label.
- Inspect table headers, sort order, chart data alternatives, clipboard failure and log follow controls. Report the browser, observed failures and remaining manual checks. Keep package release separate.

## Mandatory visual and anti-slop audit

Review actual rendered screens, not just source. Compare against the Web skill and existing design language. Inspect default, hover, focus, pressed, selected, disabled, loading, empty, error and success states where relevant.

- Typography: large display text uses pronounced ROND (typically 80–100); smaller text remains readable. Check actual variable-font loading, weights, line height, baseline alignment, numeric alignment and wrapping. Reject decorative all-caps, tracked eyebrows and indiscriminate bolding; preserve acronyms and identifiers.
- Icons: verify stock Tabler usage, optical alignment and accessible names for icon-only controls. Reject decorative icons inside visible outlines, tinted tiles, circles or pills without functional meaning. Distinguish functional icon buttons from ornament.
- Composition: reject gratuitous cards, nested panels, decorative borders, gradients, generic SaaS layouts, excessive badges, meaningless charts, fake metrics, sparkle motifs and filler copy. Prefer tonal grouping, clear hierarchy and purposeful whitespace. Every element must earn its space.
- Geometry and color: check canonical shapes, circles and capsules; reject squircles and puzzle-like geometry. Verify semantic tints, dark theme, contrast and constrained palette customization. Check selected expansion does not shift or obscure unrelated content.
- Layout: inspect dialog title/body/action alignment, consistent padding, icon/text baselines, wrapping, overflow, safe areas, scroll containers, long labels, zoom and narrow screens. Check nested dialogs, popovers, sheets and floating navigation for clipping and stacking.
- Motion: verify tactile response, decaying neighbor propagation, staggered reveal and reverse exit. Test rapid input, repeated toggles, pointer exit, interrupted animations, nested dismissal and reduced motion. Confirm glyph morphs use real outlines and stable separators; check CPU usage and offscreen suspension.
- Functionality: activate every changed control with pointer, touch and keyboard. Verify focus order/restoration, accessible names, state announcements, contrast, hit targets, real destinations, error recovery and truthful research data. Reject inert affordances and fabricated functionality.

## Review evidence and release gate

Record viewport, browser, theme, interaction, expected behavior, observed behavior and severity for each defect. Prioritize broken functionality, accessibility, clipping and performance over cosmetic preferences. Fix systemic causes in shared primitives when appropriate rather than patching every consumer. Recheck affected neighboring components.

Run npm test, npm run typecheck -w ui/web and npm run build from the root. Verify the playground against the changed source, not a stale deployed package. Explicitly distinguish automated checks, observed visual checks and remaining manual checks. Do not declare a pass for checks not performed. Treat regressions in functionality, accessibility, layout or canonical motion as release blockers.

## Custom composition and component selection

Reuse the design language, not necessarily the component. Prefer existing components only when their semantics, interaction and visual composition genuinely fit. Do not force specialized interfaces into generic cards, controls or layouts. When no perfect match exists, compose or implement a custom component using Bubblgum Sans, Tokens, Shapes and Motion (including SoftBody, ElasticChain and Cascade where meaningful). Preserve accessibility, responsive behavior, semantic colors and interruption-safe physics. Avoid both excessive prebuilt component reuse and needless reinvention. Promote proven reusable patterns into the library with typed contracts, tests and documentation. Review custom implementations against the same standards as shipped components.

## Status presentation

Do not use decorative colored icons, tinted icon tiles, outlined icon containers or redundant pictograms for ordinary states such as Running, Queued, Completed, Paused and Failed. Prefer plain sentence-case status text, optionally a small semantic dot or a genuinely functional activity indicator. Do not combine multiple redundant status ornaments. Color must communicate meaning, never be the sole state cue. Apply this rule to experiment rows, training panels, badges, tables and documentation specimens. Functional error or warning icons are acceptable when they materially improve comprehension, without decorative containers.

## Browser-native controls

Use shipped Bubblgum components or purpose-built Bubblgum-styled components for the vast majority of interactive UI. Do not expose default browser-styled buttons, inputs, selects, checkboxes, radios, sliders, date pickers, dialogs, menus or tooltips when a Bubblgum equivalent or accessible custom composition can serve the task. Prefer a shipped component when it fits; otherwise build a custom component using the design system’s typography, tokens, geometry and motion. Preserve native semantic HTML underneath custom styling wherever appropriate, including keyboard behavior, focus, form submission, validation and assistive technology support. Native platform interfaces may remain where security, accessibility, device integration or compatibility genuinely requires them (for example, the operating system file chooser). Do not replace ordinary semantic document elements merely to avoid native HTML. Review exposed native-looking controls as design defects unless their exception is justified.
