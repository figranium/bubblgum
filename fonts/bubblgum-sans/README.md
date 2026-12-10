# Bubblgum Sans

A variable sans for Figranium, derived from [Questrial](https://github.com/googlefonts/questrial). Upstream attribution and licensing are in [OFL.txt](OFL.txt). See [contributors](CONTRIBUTORS.txt) for the AI-use disclosure.

![Bubblgum Sans at rounded and square settings](documentation/specimen.svg)

- **Weight (`wght`):** 200–800, default 400.
- **Roundness (`ROND`):** 0–100, default 0.
- **Figures:** proportional by default, with tabular figures and a slashed zero available through OpenType features.

Use the [TTF](fonts/variable/BubblgumSans-Variable.ttf) for desktop or the [WOFF2](fonts/webfonts/BubblgumSans-Variable.woff2) for the web. The [CSS entry point](fonts.css) declares the full weight range.

```css
.example {
  font-family: "Bubblgum Sans", sans-serif;
  font-weight: 700;
  font-variation-settings: "ROND" 75;
}
```

## Sources and build

The Python sources in [sources](sources/) are authoritative. [BubblgumSans.designspace](sources/BubblgumSans.designspace) links the compressed UFO masters, which can be opened to inspect the outlines and advances at the master positions. The production build also generates OpenType layout tables in Python, so compiling the inspection UFOs alone is not a substitute for the build below.

With Python 3 installed, run from this directory:

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
bash sources/build.sh
```

This exports the UFO masters and builds the TTF and WOFF2. The build does not require network access once dependencies are installed.
