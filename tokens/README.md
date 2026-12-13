# Bubblgum Tokens

Central design values for Figranium's Bubblgum system. The nine brand colors and fluid display typography are based on figranium.dev (app/globals.css and app/lab.module.css). The tinted dark theme, functional colors, spacing, geometry, motion and sound numbers are initial proposals, not calibrated production specifications.

![Bubblgum Tokens: light and dark roles, five accent presets, and four status colors](documentation/specimen.png)

## Usage

```css
@import "@bubblgum/tokens/css";
body { background: var(--bubblgum-role-background); color: var(--bubblgum-role-text); font-family: var(--bubblgum-typography-family-sans); }
h1 { font-size: var(--bubblgum-typography-hero-size); font-weight: var(--bubblgum-typography-hero-weight); line-height: var(--bubblgum-typography-hero-line-height); letter-spacing: var(--bubblgum-typography-hero-tracking); font-variation-settings: "ROND" var(--bubblgum-typography-hero-roundness); }
```

Set `data-theme="dark"` on the root for the tinted dark theme. Load Bubblgum Sans and Space Mono separately. Import the resolved flat token map from the package in JavaScript or use the JSON export. The source uses DTCG-style typed tokens and aliases; CSS-specific fluid sizes and policy values use a project-specific string type. No animation or audio runtime is included. Motion intensity is context-dependent; clamp reactive font axes to their supported ranges. Honor reduced-motion settings and keep sounds opt-in. No decorative all-caps, gradients, square-derived G1/G2 silhouettes, or shadow-based elevation. Functional colors and role pairings require accessibility testing in actual components.

## Accent colors

Pink is the default. Set `data-accent` on `<html>` to `pink`, `coral`, `lilac`, `blue` or `mint`. These presets change the brand, interaction and tinted surface colors together in both themes. Status colors, shapes and motion do not change. Import `accentPresets` for the allowed choices and swatches.

Run `npm run build` and `npm test` in this directory to regenerate and check committed outputs. No build dependencies are required.
