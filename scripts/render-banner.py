from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from xml.sax.saxutils import escape

root = Path(__file__).resolve().parents[1]
font = instantiateVariableFont(TTFont(root / "fonts/bubblgum-sans/fonts/variable/BubblgumSans-Variable.ttf"), {"wght": 400, "ROND": 100})
glyphs = font.getGlyphSet()
cmap = font.getBestCmap()
word = "Bubblgum"
width = sum(font["hmtx"][cmap[ord(c)]][0] for c in word)
scale = 720 / width
x = 240
paths = []
for c in word:
    name = cmap[ord(c)]
    pen = SVGPathPen(glyphs)
    glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, 285)))
    paths.append('<path d="' + pen.getCommands() + '"/>')
    x += font["hmtx"][name][0] * scale
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 450"><title>Bubblgum</title><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#F68BCC"/><stop offset="1" stop-color="#FFECFE"/></linearGradient></defs><rect width="1200" height="450" fill="url(#g)"/><g fill="#371B32">' + ''.join(paths) + '</g></svg>'
(root / "banner.svg").write_text(svg)
