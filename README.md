# Bubblgum

Figranium’s design-system monorepo.

- [Bubblgum Sans](fonts/bubblgum-sans/): variable typeface, web and desktop font files, and build source.
- [Bubblgum Tokens](tokens/): shared design values, themes, typography, motion and interaction specifications.
- [Bubblgum Shapes](shapes/): six canonical organic silhouettes and visual specimen.
- [Bubblgum Motion](motion/): tactile interaction physics, elastic chains and morphing.

- [Bubblgum Web](ui/web/): React controls, navigation, overlays, feedback, charts and research interfaces.

## Font license

The root [SIL Open Font License](OFL.txt) applies only to Bubblgum Sans under [`fonts/bubblgum-sans/`](fonts/bubblgum-sans/), not to the other projects in this repository.

## Development

Install from the root with `npm ci`. Run `npm test`, `npm run typecheck -w ui/web` and `npm run build`. See [contributing](CONTRIBUTING.md), [Web implementation](skills/bubblgum-web/SKILL.md) and [interaction review](skills/bubblgum-review/SKILL.md), and [anti-slop design](skills/bubblgum-anti-slop/SKILL.md). The [playground](https://figranium.dev/design/playground/) is maintained separately from the component packages.
