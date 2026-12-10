"""Restore deliberate smooth joins after heavy outline expansion."""
from collections import defaultdict
from math import hypot

def normalize(x,y):
    length=hypot(x,y)
    return (x/length,y/length) if length else (0.,0.)

def settle_curves(points,raw,q,glyph,contour,w):
    # The middle and light masters already have their own optical edits.
    if w<=750 or not glyph:
        return points
    n=len(points)
    if n<5:return points
    edits=defaultdict(list)
    fade=.33 if w==800 else .93
    for i,(x,y) in enumerate(raw):
        if not q[i]&1:continue
        j=(i-1)%n;k=(i+1)%n
        off_j=not(q[j]&1);off_k=not(q[k]&1)
        if not (off_j or off_k):continue
        u=(raw[j][0]-x,raw[j][1]-y);v=(raw[k][0]-x,raw[k][1]-y)
        if min(hypot(*u),hypot(*v))<10:continue
        u=normalize(*u);v=normalize(*v)
        # Leave deliberate square corners and cusps alone.
        if u[0]*v[0]+u[1]*v[1]>-.987:continue
        ax,ay=points[i]
        prev=(points[j][0]-ax,points[j][1]-ay)
        nextp=(points[k][0]-ax,points[k][1]-ay)
        if min(hypot(*prev),hypot(*nextp))<9:continue
        if not off_j:
            tx,ty=normalize(-prev[0],-prev[1])
        elif not off_k:
            tx,ty=normalize(*nextp)
        elif abs(v[0])>.998:
            tx,ty=(1 if v[0]>0 else -1),0
        elif abs(v[1])>.998:
            tx,ty=0,(1 if v[1]>0 else -1)
        else:
            a=normalize(*prev);b=normalize(*nextp)
            tx,ty=normalize(b[0]-a[0],b[1]-a[1])
        for index,off,vec,side in ((j,off_j,prev,-1),(k,off_k,nextp,1)):
            if not off:continue
            distance=tx*vec[0]+ty*vec[1]
            if distance*side<6:continue
            rx=tx*distance-vec[0];ry=ty*distance-vec[1]
            if hypot(rx,ry)>31:continue
            edits[index].append((rx,ry))
    result=[]
    for i,(x,y) in enumerate(points):
        if i in edits:
            vv=edits[i]
            x+=fade*sum(dx for dx,dy in vv)/len(vv)
            y+=fade*sum(dy for dx,dy in vv)/len(vv)
        result.append((x,y))
    return result
