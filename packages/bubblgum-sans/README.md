# Bubblgum Sans

A variable sans for Figranium, derived from [Questrial](https://github.com/googlefonts/questrial). The upstream attribution and the SIL Open Font License are in [OFL.txt](OFL.txt).

- **Weight (`wght`):** 200–800, default 400.
- **Roundness (`ROND`):** 0–100, default 0.
- **Figures:** proportional by default, with tabular figures and a slashed zero available through OpenType features.

Use the [TTF](fonts/BubblgumSans-Variable.ttf) for desktop or the [WOFF2](fonts/BubblgumSans-Variable.woff2) for the web. The [CSS](fonts.css) declares the full weight range.

```css
.example {
  font-family: "Bubblgum Sans", sans-serif;
  font-weight: 700;
  font-variation-settings: "ROND" 75;
}
```

## Build

With Python 3 and the dependencies in `requirements.txt` installed, run from this directory:

```sh
cd src
python build.py
cp BubblgumSans-Variable.ttf ../fonts/
fonttools ttLib.woff2 compress BubblgumSans-Variable.ttf -o ../fonts/BubblgumSans-Variable.woff2
```
