"""Export the production build's outline masters as reviewable UFOs."""
from collections import defaultdict
from pathlib import Path
from types import SimpleNamespace
from tempfile import TemporaryDirectory
from os import replace
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from fontTools.designspaceLib import DesignSpaceDocument
from fontTools.pens.recordingPen import RecordingPointPen
from fontTools.ufoLib import UFOReader, UFOWriter

from build import make_designspace


def write_ufo(path, font, source_name):
    cmap = defaultdict(list)
    for cp, name in sorted(font.getBestCmap().items()):
        cmap[name].append(cp)
    metrics = font["OS/2"]
    head = font["head"]
    glyphs = font.getGlyphSet()
    info = SimpleNamespace(
        familyName="Bubblgum Sans", styleName=source_name,
        unitsPerEm=head.unitsPerEm, ascender=metrics.sTypoAscender,
        descender=metrics.sTypoDescender, xHeight=metrics.sxHeight,
        capHeight=metrics.sCapHeight, openTypeOS2WeightClass=metrics.usWeightClass,
        openTypeHheaAscender=font["hhea"].ascent,
        openTypeHheaDescender=font["hhea"].descent,
        openTypeHheaLineGap=font["hhea"].lineGap,
    )
    with TemporaryDirectory(dir=path.parent) as scratch:
        root = Path(scratch) / (path.stem + ".ufo")
        with UFOWriter(root, formatVersion=3) as writer:
            writer.writeInfo(info)
            writer.writeLib({"public.glyphOrder": font.getGlyphOrder()})
            layer = writer.getGlyphSet()
            for name in font.getGlyphOrder():
                glyph = glyphs[name]
                data = SimpleNamespace(width=glyph.width, unicodes=cmap[name])
                layer.writeGlyph(name, data, glyph.drawPoints)
            layer.writeContents()
            writer.writeLayerContents()

        # Fix ZIP timestamps and sort entries for deterministic exports.
        tmp = Path(scratch) / path.name
        with ZipFile(tmp, "w", ZIP_DEFLATED) as stable:
            for file in sorted(root.rglob("*")):
                if not file.is_file():
                    continue
                archive_name = root.name + "/" + file.relative_to(root).as_posix()
                entry = ZipInfo(archive_name, (1980, 1, 1, 0, 0, 0))
                entry.compress_type = ZIP_DEFLATED
                entry.external_attr = 0o100644 << 16
                stable.writestr(entry, file.read_bytes())
        replace(tmp, path)

    # Check every archive, mapped character, and advance against the master.
    with UFOReader(path) as reader:
        layer = reader.getGlyphSet()
        assert set(layer.keys()) == set(font.getGlyphOrder()), path
        for name in font.getGlyphOrder():
            data = SimpleNamespace()
            decoded = RecordingPointPen()
            encoded = RecordingPointPen()
            layer.readGlyph(name, data, pointPen=decoded)
            glyphs[name].drawPoints(encoded)
            assert decoded.value == encoded.value, (path, name, "outline")
            assert getattr(data, "width", 0) == glyphs[name].width, (path, name)
            assert (getattr(data, "unicodes", []) or []) == cmap[name], (path, name)


def main():
    out = Path("masters")
    out.mkdir(exist_ok=True)
    designspace = make_designspace()
    for source in designspace.sources:
        path = out / f"{source.name}.ufoz"
        write_ufo(path, source.font, source.name)
        source.font = None
        source.path = str(path.resolve())
    location = Path("BubblgumSans.designspace")
    designspace.write(location)
    check = DesignSpaceDocument.fromfile(location)
    assert len(check.sources) == 15 and all(Path(s.path).is_file() for s in check.sources)
    print(f"Verified {len(check.sources)} UFO masters and {location}.")


if __name__ == "__main__":
    main()
