# Bubblgum Motion

Framework-independent soft-body SVG physics, weighted morph loading and elastic chains. Tokens define the approved values; Shapes supplies the canonical contours. Flubber handles arbitrary path interpolation. Jelly.js is available as a separate canvas adapter; it is not the solver for interactive SVG controls (its velocity-driven repulsion and own animation loop do not reproduce the approved localized attraction).

![Bubblgum Motion: connected capsules compress and rebound beside the spinning shape loader](documentation/specimen.gif)

## Develop

From this directory, run `npm install`, `npm test`, then `npm run dev`. The example uses the local Bubblgum Sans font. No external font CDN is required. Local file dependencies are intended for monorepo development; publishing requires normal registry dependency versions.

```js
import { SoftBody, ElasticChain, MorphLoader, organicFrame } from '@bubblgum/motion';
const button = new SoftBody({width:240,height:68,context:'standard'});
button.setPointer(100,-25); // local coordinates relative to resting center
button.pressDown();
button.release();
const frame = button.step(1/60); // elapsed seconds, fixed internal 60Hz steps
```

Render the path, translation and text transforms from each frame. The caller owns DOM events, focus, native button semantics, hit targets, stacking and layout. Apply the highest priority to the active/expanding element, keeping it above neighbors until settling. Chain returns neighbor offsets, width/height multipliers and stacking priority; a layout adapter must apply those transforms and resolve collisions. Use the same coordinate system for the label and shape. Disable selection on interactive content.

MorphLoader uses a weighted bag: one appearance of every enabled shape per run, with no immediate repeat across runs when possible. Weight changes ordering, not total frequency. Rotation, pulse and overshoot are separate from Flubber interpolation. Organic has continuously varying idle geometry; consumers pass seconds and normalized pull/pressure.

Reduced motion disables spatial and variable-font reactions. The loader becomes stationary; the UI can communicate progress using text or opacity. Watch matchMedia changes in the consumer. Stock Tabler icons require no custom adapter.

The standard hover and release parameters are approved. Chain numerical values were proposed defaults; Organic idle amplitude/speed were chosen as conservative starting values. The engine is an initial implementation, not a performance-validated UI runtime. Tests are provided for core behavior.

## Touch input — restrained preset

Use `new SoftBody({input:'touch'})` or `setInput('touch')` for finger interactions. On hybrid devices, choose the profile per pointer event rather than by screen width. Touch does not produce hover feedback. Call `setPointer` before `pressDown` and during movement; vertical movement over 14px with a 1.2 directional ratio cancels the interaction, and `yielded` indicates this to the renderer. Use native `touch-action: pan-y` and cancel on pointercancel; never suppress native scrolling. On successful release the pointer clears and the 20% expansion target replaces desktop's 35%. Call `cancel` for interrupted gestures. The 18px drag limit is a target displacement limit (spring overshoot may briefly exceed it). Context multipliers still apply. Connected controls should use touch-profile SoftBody instances; chain transfer settings remain unchanged. No haptics or audio are enabled by this change.
