"""Optically drawn heavy bowls and shoulders. Coordinates are in the source topology."""
from math import cos,sin,pi
from string import ascii_letters

# Only the heavy end gets more sidebearing. Keep decimal widths fixed so
# existing tables and proportional numeral widths continue to work.
def heavy_air(name,w):
    level={750:.48,800:.70,900:1}.get(w,0)
    if not level:return 0,0
    if name in ascii_letters and len(name)==1:
        left,right={
            'c':(13,14),'e':(13,15),'s':(15,15),'r':(7,20),'v':(10,10),
            'f':(12,15),'t':(10,14),'C':(12,12),'S':(12,12),'G':(12,15),
            'L':(4,12),'J':(10,8),'x':(9,11),'y':(9,12),
        }.get(name,(7,7))
        return round(left*level),round(right*level)
    return 0,0

# Quadratic controls at intersections of evenly spaced ellipse tangents.
# Adjacent quadratics share the implied midpoint and a continuous tangent.
BOWLS={
    ('c',0):((0,4),(4,8)),('C',0):((0,4),(4,8)),('G',0):((0,4),(4,8)),
    ('e',0):((0,4),(4,8),(8,12)),
    ('o',0):((0,4),(4,8),(8,12),(12,16)),
    ('o',1):((0,4),(4,8),(8,12),(12,16)),
    ('O',0):((0,5),(5,10),(10,15),(15,20)),
    ('O',1):((0,4),(4,8),(8,12),(12,16)),
    ('b',0):((11,15),(15,19)),('p',1):((0,4),(4,8),(8,12),(12,16)),
    ('b',1):((0,4),(4,8),(8,12),(12,16)),
    ('d',0):((0,4),(4,8)),('q',0):((4,8),(8,12)),
    ('g',0):((14,18),(18,22)),('p',0):((6,10),(10,14)),
    **{(g,1):((0,4),(4,8),(8,12),(12,16)) for g in 'dgq'},
}
# Delta both sides of the mouth: offsets are tapered into the bowl.
EDITS={
    ('c',0):{10:(-8,5),11:(-14,13),12:(-11,13),13:(-6,4),
             25:(-6,-4),26:(-11,-13),27:(-14,-13),28:(-8,-5)},
    ('C',0):{11:(-7,4),12:(-8,10),13:(-8,10),14:(-4,4),
             26:(-4,-4),27:(-8,-10),28:(-8,-10),29:(-7,-4)},
    ('G',0):{10:(-8,4),11:(-12,10),12:(-11,10),13:(-5,5),33:(0,10),34:(-4,8)},
    ('e',0):{15:(5,6),16:(3,-5),17:(3,-4),18:(0,-4),19:(4,-4),
             20:(-7,-8),21:(-14,-10),22:(-15,-10),23:(-10,3)},
    ('s',0):{3:(0,-8),4:(5,-22),5:(5,-22),6:(0,-10),7:(-2,-3),
             10:(8,0),11:(3,-1),12:(-3,-1),17:(0,-7),18:(1,-6),19:(3,-5),
             26:(-3,3),27:(-2,9),28:(-4,21),29:(-4,21),30:(0,9),
             35:(0,-4),36:(-2,-3),37:(0,-2),38:(0,0),
             42:(-4,9),43:(-4,10)},
    ('S',0):{3:(0,-5),4:(4,-17),5:(4,-17),6:(0,-8),
             16:(0,-5),17:(0,-7),18:(0,-6),26:(0,9),27:(-3,17),
             28:(-3,17),29:(0,9),42:(-4,8),43:(-4,8)},
    ('r',0):{3:(0,-14),4:(-11,-19),5:(-1,-11),6:(1,-9),7:(-2,0),
             11:(0,-2),12:(-4,-7),13:(-8,-12)},
    ('n',0):{3:(-7,-22),4:(31,-10),5:(-15,0),14:(0,12),
             15:(0,7),16:(0,7),17:(0,7),18:(0,-4)},
    ('h',0):{3:(-7,-22),4:(31,-10),5:(-15,0),14:(0,12),
             15:(0,7),16:(0,7),17:(0,7),18:(0,-4)},
    ('m',0):{3:(-3,-24),4:(46,11),5:(-4,0),8:(-18,-2),9:(0,-14),
             10:(33,2),11:(1,-7),21:(0,8),22:(0,8),23:(0,8),24:(0,8),
             25:(0,-14),30:(0,-14),31:(0,8),32:(0,8),33:(0,8),34:(0,-13)},
    ('u',0):{8:(0,-8),9:(0,-8),10:(0,-8),11:(0,-8),
             12:(0,8),13:(0,9),19:(5,20),20:(-24,10),21:(7,0)},
    ('J',0):{7:(-2,-3),11:(4,-6),12:(14,1),13:(0,0),19:(16,6)},
    ('three',0):{39:(-4,10),40:(10,0),42:(-9,0),43:(-5,5),46:(10,3)},
}

def heavy_polish(p,q,g,contour,w):
    scale={750:.48,800:.72,900:1}.get(w,0)
    if not scale:return p
    key=(g,contour)
    p=list(p)
    if key in BOWLS:
        # Smooth the arc without moving its extrema or touching the cap.
        for a,b in BOWLS[key]:
            aa=p[a];bb=p[b%len(p)];count=b-a-1
            assert q[a]&1 and q[b%len(p)]&1 and not any(v&1 for v in q[a+1:b]),(g,contour,a,b)
            # Both adjacent quarters must use the same geometric extremum.
            if abs(aa[0]-bb[0])<30 or abs(aa[1]-bb[1])<30:continue
            # Endpoints are chosen extrema, with known horizontal/vertical tangents.
            # The first edge in each listed arc follows a horizontal tangent,
            # except for the alternating quarters and b's counter.
            horizontal=abs(p[a+1][1]-aa[1])<abs(p[a+1][0]-aa[0])
            dt=pi/(2*count)
            for j in range(count):
                z=(j+.5)*dt
                u,v=sin(z)/cos(dt/2),1-cos(z)/cos(dt/2)
                if not horizontal:u,v=v,u
                i=a+j+1
                x,y=p[i];tx=aa[0]+(bb[0]-aa[0])*u;ty=aa[1]+(bb[1]-aa[1])*v
                # Preserve the Questrial skeleton while damping the offset kinks.
                s=scale*(.9 if g in 'ceoCOG' else .64)
                p[i]=(x+s*(tx-x),y+s*(ty-y))
    adj=EDITS.get(key,{})
    return [(x+scale*adj.get(i,(0,0))[0],y+scale*adj.get(i,(0,0))[1]) for i,(x,y) in enumerate(p)]
