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
