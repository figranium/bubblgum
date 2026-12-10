# Bubblgum Shapes

Six canonical organic silhouettes for Figranium's design system.

![Bubblgum Shapes specimen](documentation/specimen.svg)

| Shape | Symmetry | Intended use |
| --- | --- | --- |
| Circle | Radial | Icon buttons and avatars |
| Soft triangle | Threefold | Directional accents |
| Organic | Intentionally asymmetrical | Expressive surfaces |
| Capsule | Bilateral | Buttons and navigation |
| 4-sided cookie | Fourfold (45° orientation) | Featured actions |
| Flower | Sixfold | Loading and celebration |

Every shape uses the same 100 × 100 viewBox, centered contours, consistent winding, and comparable filled area (subject to preserving margins and aspect ratio). Each path has 120 cubic segments and a matching start direction. Capsule width and height intentionally differ; equal optical size does not mean stretching every silhouette into a square. Use the paths at uniform scale. The specimen uses even spacing without individual background boxes and the exact asset paths. Organic is a near-circular, gently irregular blob; the cookie has diagonally oriented lobes.

```js
import { shapes } from '@bubblgum/shapes';
const { path, viewBox } = shapes['cookie-4'];
```

The [JSON definitions](src/shapes.json) are canonical. Standalone [SVG files](svg/) use currentColor. Animation belongs to Bubblgum Motion; the shapes are closed single contours suitable for morphing. Flubber integration has not yet been tested.

Run `npm run build` to regenerate assets and `npm test` to check their consistency.
