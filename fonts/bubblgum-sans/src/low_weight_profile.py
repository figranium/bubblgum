"""Low-weight optical outline corrections; sourced from perpendicular outline cuts."""
from math import hypot

# Displacements at the light end. They act on the inside walls rather
# than lowering cap height or changing the baseline. Taper through controls.
Y={
 ('C',0):{13:2,14:7,15:14,16:15,17:15,18:9,19:2,
          21:-2,22:-9,23:-15,24:-15,25:-14,26:-7,27:-2},
 ('G',0):{12:2,13:7,14:14,15:15,16:15,17:9,18:2,
          20:-2,21:-9,22:-15,23:-15,24:-14,25:-8,26:-2},
 ('S',0):{6:-2,7:-7,8:-15,9:-15,10:-14,11:-8,12:-2,
          29:4,30:10,31:14,32:14,33:12,34:7,35:2},
 ('J',0):{6:-3,7:-9,8:-14,9:-14,10:-14,11:-9,12:-3},
 ('s',0):{6:-2,7:-4,8:-7,9:-8,10:-8,11:-6,12:-3,
          29:2,30:4,31:7,32:8,33:8,34:3},
 ('r',0):{10:9,11:5,12:6,13:6,14:2},
 ('two',0):{9:4,10:11,11:13,12:13,13:7,30:-4,31:-4},
 ('three',0):{8:-2,9:-3,10:-2,24:2,25:5,26:6,27:5,28:2},
 ('six',0):{12:2,13:5,14:11,15:13,16:13,17:8,18:4},
 ('seven',0):{1:19,2:19},
 ('nine',0):{7:-3,8:-7,9:-8,10:-8,11:-5,12:-2},
 ('sterling',0):{2:-14,4:-5,5:5,6:5,25:5,26:5,27:-5,28:-5,29:-14,30:-17},
}

# Pin the exposed junction to the actual shrunken stem edge instead
# of allowing the normal miter to cross its opposite side at Extra Light.
STITCH={
    'b': ((3,4),(8,7)), 'd':((11,12),(16,15)),
    'p': ((3,2),(17,18)), 'q':((1,0),(15,16)),
    'g': ((11,10),(25,26)),
    'h': ((3,2),), 'n':((3,2),), 'm':((3,2),),
    'u': ((19,18),), 'r':((3,2),),
}

def adjust_low_outline(points, original, flags, glyph, contour, weight, strength):
    if weight!=200 or strength>=0:
        return points
    key=glyph.removesuffix('.lf')
    fade=.30
    p=[list(t) for t in points]
    for k,dy in Y.get((key,contour),{}).items():
        p[k][1]+=fade*dy
    if key in STITCH and contour==0:
        stitch=.80
        for i,ref in STITCH[key]:
            want_y=original[i][1]
            if key=='r':want_y+=4
            p[i][0]+=(p[ref][0]-p[i][0])*stitch
            p[i][1]+=(want_y-p[i][1])*stitch
        corrections={'m':{9:(p[9][0],original[9][1]+2),
                           10:(p[10][0],original[10][1]+8)},
                     'r':{4:(p[2][0]+12,397),5:(p[2][0]+47,441),6:(p[6][0],471)}}
        for i,(tx,ty) in corrections.get(key,{}).items():
            p[i][0]+=(tx-p[i][0])*stitch
            p[i][1]+=(ty-p[i][1])*stitch
        if key=='m':
            # The left shoulder has to clear the upward handle of the
            # inner return. The central stitching above fixes its other
            # arch; these four controls remove the tiny foldback left.
            for i,dy in {4:12,5:5.4,33:-7.8,34:-6}.items():
                p[i][1]+=dy*stitch
    if key in ('f','longs','r') and contour==0 and len(p)>11:
        # Generic normal offset can move a tip behind a collinear point
        # without moving that point at all. Bring the lateral controls
        # back onto both incoming rails, before terminal caps are added.
        for near,tip in [(8,9),(11,10)]:
            if p[near][0]>=p[tip][0]-1:
                p[near][0]=p[tip][0]-max(5,abs(original[near][0]-original[tip][0]))
            if key=='r':
                p[near][1]+=(p[tip][1]-p[near][1])*.65
    if key=='seven' and contour==0:
        # The bar thickness may move, but the long diagonal must not.
        sx,sy=points[0];ex,ey=points[1]
        p[1][0]+=(ex-sx)/(ey-sy)*19*fade
    if key=='at':
        # This symbol uses a fine ring even in Regular. The shared
        # offset can run the ring wall back through the other wall.
        # Use a gentler local offset while letting the letter inside
        # follow the rest of the Extra Light alphabet.
        ring_fade=.78
        for i,((ox,oy),(x,y)) in enumerate(zip(original,p)):
            if contour:
                ringness=.32
            elif i<=17 or i>=49:
                ringness=1
            elif 18<=i<=23:
                ringness=(24-i)/7
            elif 43<=i<=48:
                ringness=(i-42)/7
            else:
                ringness=.23
            mix=1-.66*ring_fade*ringness
            p[i]=(ox+(x-ox)*mix, oy+(y-oy)*mix)
    if key=='divide' and contour in (0,2) and len(p)==4:
        cx=sum(x for x,y in p)/4
        cy=sum(y for x,y in p)/4
        q=1-.18*fade
        p=[(cx+(x-cx)*q,cy+(y-cy)*q) for x,y in p]
    return [tuple(t) for t in p]
