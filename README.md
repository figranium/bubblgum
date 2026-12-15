<p align="center">
  <img src="banner.png" alt="Bubblgum" width="100%">
</p>
<p align="center">
  <a href="https://www.npmjs.com/package/bubblgum" target="_blank"><img src="https://img.shields.io/npm/v/bubblgum.svg?style=for-the-badge&label=NPM&logo=npm&logoColor=white" alt="npm version"></a>
</p>
<p align="center">
  <a href="https://figranium.dev/design">Design</a> •
  <a href="https://figranium.dev/design/playground">Playground</a> •
  <a href="skills/">Agent skills</a> •
  <a href="LICENSE">Apache 2.0</a>
</p>
<p align="center">Figranium's expressive design system for research, engineering and everyday interfaces.</p>

---

## Overview

Bubblgum combines rounded variable typography, vibrant tonal colors, organic geometry and tactile motion. Reuse the design language, not necessarily the component. Build custom compositions when existing primitives do not fit.

| Internal module | Purpose |
| --- | --- |
| [Sans](fonts/bubblgum-sans/) | Variable weight and roundness |
| [Tokens](tokens/) | Semantic colors, typography and interaction values |
| [Shapes](shapes/) | Six canonical silhouettes |
| [Motion](motion/) | SoftBody physics, ElasticChain and morphing |
| [Web](ui/web/) | React controls, overlays, charts and research interfaces |
| [Skills](skills/) | Design and implementation guidance for agents |

## Typography

![Bubblgum Sans specimen](fonts/bubblgum-sans/documentation/specimen.svg)

Use weight 200–800 and roundness 0–100. Large display text favors full roundness; small technical text prioritizes legibility.

## Geometry

![Bubblgum Shapes specimen](shapes/documentation/specimen.svg)

Use circles, capsules and canonical organic silhouettes. Avoid ornamental icon containers and generic card grids.

## Motion and interfaces

Explore the [interactive playground](https://figranium.dev/design/playground) for live components, elastic interactions, loading, navigation, data visualization and research interfaces. Motion responds to interaction and respects reduced-motion preferences.

---

## Quickstart

```sh
git clone https://github.com/figranium/bubblgum.git
cd bubblgum
npm ci
npm run build
npm run dev -w ui/web
```

```jsx
import { Button } from 'bubblgum';
import 'bubblgum/css';

<Button variant="primary" onClick={runExperiment}>Run experiment</Button>
```

The planned public distribution is a single package: `npm install bubblgum` (available after publication). All components, fonts, tokens, shapes, motion and agent skills are included. Skills live in `node_modules/bubblgum/skills/` and do not enter the browser bundle. See [release instructions](NPM-RELEASE.md).

## Agent skills

Select skills according to the task; combine Web, Anti-slop and Review with relevant specialist guidance. Reuse the design language, not necessarily the component.

- [web](skills/bubblgum-web/SKILL.md)
- [review](skills/bubblgum-review/SKILL.md)
- [anti-slop](skills/bubblgum-anti-slop/SKILL.md)
- [art-direction](skills/bubblgum-art-direction/SKILL.md)
- [typography](skills/bubblgum-typography/SKILL.md)
- [color](skills/bubblgum-color/SKILL.md)
- [motion](skills/bubblgum-motion/SKILL.md)
- [composition](skills/bubblgum-composition/SKILL.md)
- [interaction](skills/bubblgum-interaction/SKILL.md)
- [accessibility](skills/bubblgum-accessibility/SKILL.md)
- [research-ui](skills/bubblgum-research-ui/SKILL.md)
- [ux-writing](skills/bubblgum-ux-writing/SKILL.md)
- [performance](skills/bubblgum-performance/SKILL.md)
- [component-engineering](skills/bubblgum-component-engineering/SKILL.md)
- [design-qa](skills/bubblgum-design-qa/SKILL.md)
- [design-handoff](skills/bubblgum-design-handoff/SKILL.md)
- [ux-research](skills/bubblgum-ux-research/SKILL.md)


## Development

```sh
npm test
npm run typecheck -w ui/web
npm run build
```

See [Contributing](CONTRIBUTING.md).

## License

Repository-owned code and documentation are licensed under [Apache 2.0](LICENSE). Bubblgum Sans remains under the [SIL Open Font License 1.1](fonts/bubblgum-sans/OFL.txt). Existing third-party license notices remain applicable.
