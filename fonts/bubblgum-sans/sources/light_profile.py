"""Optical corrections measured on the lightweight masters only.

The main weight model uses a normal offset. Where a bowl has an open
contour or an outer horizontal is pinned, that leaves some horizontal
strokes substantially darker than their peers. These edits change the
inside boundary, preserving visible alignments and point topology.
"""
def adjust_light_outline(points, original, flags, glyph, contour, weight, strength):
    if weight >= 400 or strength >= 0:
        return points
    key = glyph.removesuffix('.lf')
    s = -strength / 12
    if key in {'i', 'j'} and contour == 0 and len(points) == 4:
        ys = [xy[1] for xy in points]
        xs = [xy[0] for xy in points]
        center = (min(ys) + max(ys)) / 2
        # Leave a small optical oversize, but not a vertical pill substantially
        # taller than the dot's other dimension in the Light families.
        ratio = min(1, (max(xs) - min(xs) + 5) / (max(ys) - min(ys)))
        ratio = 1 - (1 - ratio) * min(.92, s * .8)
        return [(x, center + (y - center) * ratio) for x, y in points]
    by_y = {
        ('B',1): {591:6,366:2.5},
        ('B',2): {71:-6,298:-2.5},
        ('E',0): {590:6,72:-6},
        ('F',0): {590:6},
        ('P',0): {236:-2},
        ('P',1): {591:6,306:1.5},
        ('R',0): {254:-2},
        ('R',1): {591:6,325:1.5},
        ('two',0): {72:-5},
    }.get((key,contour), {})
    notes = {
        # c's inner walls belong to its exterior contour; the global
        # counter correction therefore missed both. Keep the mouths wide.
        ('c',0): {13:3,14:6,15:7,16:7,17:4,18:1,20:-1,21:-4,22:-7,23:-7,24:-6,25:-3},
        ('e',0): {13:3.5,14:3.5,15:1,16:-2,17:-6,18:-7,19:-6,20:-3},
        ('e',1): {0:-3.5,1:-3.5,2:-1.5,6:-1.5},
        ('three',0): {7:-2,8:-4,9:-4,10:-4,11:-2,24:2,25:4,26:4,27:4,28:2},
        ('five',0): {8:-2,9:-4,10:-4,11:-4,12:-2,24:5,25:5},
    }.get((key,contour), {})
    if not by_y and not notes:
        return points
    def scale(oy, i):
        # The thinner styles have less stroke to redistribute. Those
        # bars saturate; the existing overweight c and e bottom do not.
        if key == 'e' and (contour == 1 or i in (13,14,15)):
            return min(s, 1.24)
        if key in {'B', 'P', 'R'} and oy in {366,298,236,306,254,325}:
            return min(s, 1.07)
        if key in {'B','E','F','P','R'}:
            return min(s, 1.29)
        return s
    return [(x, y + scale(oy, i) * (by_y.get(oy, 0) + notes.get(i, 0))) for i, ((x,y),(_,oy)) in enumerate(zip(points, original))]
