"""Keep marks independent when strong weights would otherwise join them."""
LIMIT={
 'quotesingle':20,'quotedbl':20,'quoteleft':22,
 'plusminus':29,'percent':27,'perthousand':27,
 'lessequal':24,'greaterequal':24,'braceleft':28,'braceright':28,
 'at':23,'registered':18,'copyright':25,'Euro':30,'germandbls':25,
}
def symbol_strength(glyph,strength):
    hi=LIMIT.get(glyph)
    if hi is not None and strength>hi:
        return hi
    # The thin offset folded the narrow section stroke through itself.
    if glyph=='section' and strength< -15:
        return -15
    return strength

def adjust_symbol(points,key,contour,w):
    fade=max(0.,min(1.,(w-650)/250))
    if not fade:return points
    if key=='plusminus':
        edits={0:24,11:24} if contour==0 else {1:-8,2:-8}
        return [(x,y+edits.get(i,0)*fade) for i,(x,y) in enumerate(points)]
    if key in {'lessequal','greaterequal'} and contour==1:
        return [(x,y-11*fade if i in (1,2) else y) for i,(x,y) in enumerate(points)]
    return points

def adjust_composite(n,g,w):
    if n=='approxequal':
        fade=max(0.,min(1.,(w-650)/250))
        for j,c in enumerate(g.components):
            if hasattr(c,'y'):c.y+=round(24*fade)*(1 if j else -1)
