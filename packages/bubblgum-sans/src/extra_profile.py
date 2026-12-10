"""Optical endpoint balancing for the Extra Light master (200)."""
from low_weight_profile import Y as _THIN_CUTS

# Additional application of the published inside-wall tapers. The 200
# master already takes 30% of the corrections in low_weight_profile.
_SWEEP = {'C': .55, 'G': .55, 'J': .60, 'S': .58, 's': .42,
          'two': .53, 'three': .70, 'six': .59, 'nine': .85,
          'seven': .74, 'sterling': .38}

# Restoring ink only at the top and bottom of the round lowercase
# counters avoids making the adjoining stem/bowl joins darker.
_COUNTER = {0:5, 1:5, 2:2, 6:-2, 7:-5, 8:-5, 9:-5,
            10:-2, 14:2, 15:5}
_G_DESCENDER = {5:-2,6:-6,7:-7,8:-6,9:-2}

def adjust_extra_outline(points, original, flags, glyph, contour, weight, strength):
    if weight != 200:
        return points
    key = glyph.removesuffix('.lf')
    portion = _SWEEP.get(key, 0)
    inner = _THIN_CUTS.get((key, contour), {})
    if key in {'o','b','d','p','q','g'} and contour == 1 and len(points) == 16:
        return [(x, y + _COUNTER.get(i, 0)) for i, (x,y) in enumerate(points)]
    if key == 'g' and contour == 0:
        return [(x, y + _G_DESCENDER.get(i, 0)) for i, (x,y) in enumerate(points)]
    if not portion or not inner:
        return points
    out = [(x, y + portion*inner.get(i, 0)) for i, (x,y) in enumerate(points)]
    if key == 'seven' and contour == 0:
        # Keep the diagonal continuous where it joins the raised bar.
        sx,sy = points[0]
        ex,ey = points[1]
        x,y = out[1]
        out[1] = (x + (ex-sx)/(ey-sy)*(y-ey), y)
    return out
