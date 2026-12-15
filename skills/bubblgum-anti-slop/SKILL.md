---
name: bubblgum-anti-slop
description: Prevent and remove generic AI-generated interface patterns, decorative clutter, weak hierarchy and misleading content in Bubblgum designs.
---

Use alongside bubblgum-web and bubblgum-review. These are original Bubblgum-specific rules, not imported third-party skills.

## Diagnose before redesigning

Identify the user's task, primary action, information hierarchy, content density and actual data. Inspect the existing interface and shared components. Do not replace a coherent product with a generic dashboard template.

## Visual rules

- Use heavily rounded Bubblgum Sans display typography (ROND 80–100 starting point), restrained rounding for dense text, sentence case, meaningful weight contrast and consistent baselines. Preserve genuine acronyms and technical identifiers.
- Reject decorative all-caps, tracked eyebrows, generic hero badges, gratuitous gradients, glass, shadows, outlines and nested cards.
- Never enclose decorative icons in visible tiles, circles, outlines or pills. Use stock Tabler icons without ornament; reserve containers for actual controls or meaningful state.
- Prefer open layouts and tonal separation. Group by task rather than forcing every section into a card. Use canonical shapes and capsules for appropriate controls, not as decoration everywhere.
- Use vibrant curated colors and related tints with semantic purpose and sufficient contrast. Do not introduce arbitrary accents.
- Avoid repetitive feature grids, enormous empty heroes, generic dashboard compositions, unnecessary badges and fake AI sparkle motifs.
- Maintain optical alignment, intentional whitespace, readable line lengths and responsive composition. Do not solve overflow by clipping text or shrinking all type.

## Content and behavior

- Replace vague marketing copy with concrete product capabilities. Remove duplicate labels and filler. Use real data, honest placeholders and useful empty states.
- Never fabricate metrics, charts, customer logos, testimonials or functionality. Do not show actions that do nothing.
- Preserve meaningful Bubblgum motion: tactile SoftBody, decaying ElasticChain, staggered reveal and reverse dismissal. Avoid ornamental motion, layout collisions and animation queues.
- Verify keyboard, touch, focus, reduced motion, contrast and narrow screens.

## Remediation procedure

1. Remove redundant decoration and containers before adding anything.
2. Establish a clear primary action and reading order; retain necessary secondary actions.
3. Apply shared typography, spacing, semantic colors, shapes and components.
4. Verify actual behavior and realistic content across states and viewport sizes.
5. Run the Bubblgum review skill. Report observed defects and unverified checks; never claim visual or functional verification without evidence.

A distinctive interface is not an excuse for inaccessible controls, and minimalism is not an excuse for removing useful information.

## Custom composition and component selection

Reuse the design language, not necessarily the component. Prefer existing components only when their semantics, interaction and visual composition genuinely fit. Do not force specialized interfaces into generic cards, controls or layouts. When no perfect match exists, compose or implement a custom component using Bubblgum Sans, Tokens, Shapes and Motion (including SoftBody, ElasticChain and Cascade where meaningful). Preserve accessibility, responsive behavior, semantic colors and interruption-safe physics. Avoid both excessive prebuilt component reuse and needless reinvention. Promote proven reusable patterns into the library with typed contracts, tests and documentation. Review custom implementations against the same standards as shipped components.

## Status presentation

Do not use decorative colored icons, tinted icon tiles, outlined icon containers or redundant pictograms for ordinary states such as Running, Queued, Completed, Paused and Failed. Prefer plain sentence-case status text, optionally a small semantic dot or a genuinely functional activity indicator. Do not combine multiple redundant status ornaments. Color must communicate meaning, never be the sole state cue. Apply this rule to experiment rows, training panels, badges, tables and documentation specimens. Functional error or warning icons are acceptable when they materially improve comprehension, without decorative containers.

## Browser-native controls

Use shipped Bubblgum components or purpose-built Bubblgum-styled components for the vast majority of interactive UI. Do not expose default browser-styled buttons, inputs, selects, checkboxes, radios, sliders, date pickers, dialogs, menus or tooltips when a Bubblgum equivalent or accessible custom composition can serve the task. Prefer a shipped component when it fits; otherwise build a custom component using the design system’s typography, tokens, geometry and motion. Preserve native semantic HTML underneath custom styling wherever appropriate, including keyboard behavior, focus, form submission, validation and assistive technology support. Native platform interfaces may remain where security, accessibility, device integration or compatibility genuinely requires them (for example, the operating system file chooser). Do not replace ordinary semantic document elements merely to avoid native HTML. Review exposed native-looking controls as design defects unless their exception is justified.
