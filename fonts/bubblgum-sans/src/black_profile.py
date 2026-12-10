"""Control-polygon repairs in the heavier outline masters.

The global outline expansion reversed a few handles next to sharp turns,
creating folds or momentary thickening. Corrections are local; extrema,
advances, contour topology, and Regular are left alone.
"""

# Coordinates are BLACK master deltas, attenuated for intermediate masters.
BLACK_TURNS = {
    ('R',0): {8:(44,23), 9:(4,2)},
    ('Q',0): {23:(31,-24), 24:(32,-15), 25:(11,-3)},
    ('three',0): {40:(48,43), 41:(3,0), 42:(29,-31)},
    ('five',0): {27:(63,15), 28:(6,0)},
    ('six',0): {18:(-3,35), 19:(15,-36), 20:(63,20)},
    ('eight',0): {5:(1,-41),6:(27,1),7:(-50,42),
                   19:(50,42),20:(-27,0),21:(-2,-41)},
    ('nine',0): {12:(1,-23),13:(-15,36),14:(-63,-21)},
}

def adjust_black_outline(points, original, flags, glyph, contour, weight, strength):
    if weight <= 400:
        return points
    tweaks = BLACK_TURNS.get((glyph.removesuffix('.lf'), contour))
    if tweaks is None:
        return points
    t = ((weight-400)/500)**1.45
    return [(x + t*tweaks.get(i,(0,0))[0], y + t*tweaks.get(i,(0,0))[1])
            for i,(x,y) in enumerate(points)]
