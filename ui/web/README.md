# Bubblgum Web — Actions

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
