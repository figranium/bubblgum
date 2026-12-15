---
name: bubblgum-component-engineering
description: Engineer maintainable custom and reusable components.
---

Use with [Web](../bubblgum-web/SKILL.md), [Anti-slop](../bubblgum-anti-slop/SKILL.md) and [Review](../bubblgum-review/SKILL.md).

Use prebuilt components only when they genuinely fit. Otherwise create custom compositions with Sans, Tokens, Shapes and Motion. Define typed contracts, controlled state, semantic markup, focus behavior, cleanup and interruption-safe animations. Promote proven reusable patterns into the library. Test edge cases, document APIs and run root tests, typecheck and build.

Report decisions, evidence and unverified checks explicitly.

## Browser-native controls

Use shipped Bubblgum components or purpose-built Bubblgum-styled components for the vast majority of interactive UI. Do not expose default browser-styled buttons, inputs, selects, checkboxes, radios, sliders, date pickers, dialogs, menus or tooltips when a Bubblgum equivalent or accessible custom composition can serve the task. Prefer a shipped component when it fits; otherwise build a custom component using the design system’s typography, tokens, geometry and motion. Preserve native semantic HTML underneath custom styling wherever appropriate, including keyboard behavior, focus, form submission, validation and assistive technology support. Native platform interfaces may remain where security, accessibility, device integration or compatibility genuinely requires them (for example, the operating system file chooser). Do not replace ordinary semantic document elements merely to avoid native HTML. Review exposed native-looking controls as design defects unless their exception is justified.
