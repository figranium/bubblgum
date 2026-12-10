"""Optical relief at the heavy end, not a new weight or spacing model."""
STEMS=set('AEFHIKLMNTUVWXYZ')
def ease_black_stroke(n,contour,w,strength):
    if w<=800:return strength
    effect=(w-800)/100
    if n in STEMS:return strength-4*effect
    if n in {'B','P','R'} and contour>0:return strength-5*effect
    return strength

def open_heavy(points,n,contour,w):
    if contour or w<=800:return points
    # Give the dark strokes air without moving the baseline or cut caps.
    s=(w-800)/100
    shifts={
       'c':{10:3,11:8,12:8,13:3,25:-3,26:-8,27:-8,28:-3},
       'e':{19:-2,20:-8,21:-12,22:-12,23:-5},
       'ae':{28:-2,29:-6,30:-9,31:-9,32:-4},
       'oe':{25:-2,26:-6,27:-9,28:-9,29:-4},
    }.get(n)
    if not shifts:return points
    return [(x,y+s*shifts.get(i,0)) for i,(x,y) in enumerate(points)]
