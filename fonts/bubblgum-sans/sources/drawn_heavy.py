"""Heavy curves drawn as a single band around a tangent-continuous spine."""
from math import cos,sin,pi,hypot

# These open bowls are modeled around a shared near-elliptical centerline.
# Segment assignments retain the old source's TrueType point order.
OPEN={
 'c':((0,4,8,11),(12,15,19,23,26,27), (284,250,226,204,73,55,31)),
 'C':((0,4,8,12),(13,16,20,24,27,28), (363,331,288,285,74,60,26)),
}

def bowl_draw(points,g,w):
    if g not in OPEN or w<=400:return points
    (b,l,t,end),(first,it,il,ib,last,outer),(cx,cy,rx,ry,sx,sy,theta)=OPEN[g]
    N=len(points); out=list(points)
    th=theta*pi/180
    # Support the ring near the sides, and gently taper down to its ends.
    # Both the inner and outer outline are sampled from the same centerline.
    def curve(a,flank):
        X,Y=cos(a),sin(a)
        nx,ny=X/rx,Y/ry
        norm=hypot(nx,ny)
        cross=sx*X*X+sy*Y*Y
        taper=max(0,min(1,(.91-X)/.73))
        taper=taper*taper*(3-2*taper)
        half=(.73+.27*taper)*cross
        return (cx+rx*X+flank*half*nx/norm,cy+ry*Y+flank*half*ny/norm)
    def tang(a,k):
        x,y=curve(a-1e-4,k);xx,yy=curve(a+1e-4,k)
        return ((xx-x)*5000,(yy-y)*5000)
    def intersection(A,B,U,V):
        det=U[0]*V[1]-U[1]*V[0]
        if abs(det)<.0001:return ((A[0]+B[0])/2,(A[1]+B[1])/2)
        u=((B[0]-A[0])*V[1]-(B[1]-A[1])*V[0])/det
        return (A[0]+u*U[0],A[1]+u*U[1])
    def part(i,j,a,b,k):
        n=j-i-1
        out[i%N]=curve(a,k);out[j%N]=curve(b,k)
        steps=[a+(b-a)*p/n for p in range(n+1)]
        for z,(L,R) in enumerate(zip(steps,steps[1:]),start=i+1):
            out[z%N]=intersection(curve(L,k),curve(R,k),tang(L,k),tang(R,k))
    part(b,l,3*pi/2,pi,1);part(l,t,pi,pi/2,1);part(t,end,pi/2,th,1)
    part(first,it,th,pi/2,-1);part(it,il,pi/2,pi,-1);part(il,ib,pi,3*pi/2,-1)
    part(ib,last,3*pi/2,2*pi-th,-1);part(outer,N,2*pi-th,3*pi/2,1)
    # Heavy-master design only. The open-bowl silhouette at Regular and
    # lighter masters stays exactly as approved.
    blend={750:.40,800:.70,900:1.0}[w]
    return [(x+blend*(X-x),y+blend*(Y-y)) for (x,y),(X,Y) in zip(points,out)]

def restrained_ends(p,raw,g,i,w):
    if not w>=750 or i:return p
    factor={750:.52,800:.72,900:1}[w]
    # Smaller crossbars stay proportionate to the main stem, especially on f/t.
    # Those bars had grown as thick as the stem, making their compact ends
    # look like dots stuck to the sides.
    if g in {'fi','f_j','f_f','f_f_i','f_f_l','longs'}:
        return [(x,y+32*factor if oy==434 else y) for (x,y),(ox,oy) in zip(p,raw)]
    deltas={
     't':{1:(0,32),2:(0,32),5:(0,-19),6:(0,-19),9:(0,32),10:(0,32)},
     'f':{1:(0,32),2:(0,32),6:(0,-10),7:(0,-28),8:(0,-29),9:(-3,-29),10:(-3,13),
          11:(0,13),12:(0,13),13:(0,2),17:(0,32),18:(0,32)},
     's':{5:(7,-8),6:(5,-8),16:(0,-4),19:(0,-4),26:(-4,-2),
          27:(-6,4),28:(-7,6),29:(-5,6),31:(-4,0),38:(0,4),40:(0,5)},
     'S':{5:(7,-7),6:(5,-6),16:(0,-4),19:(0,-4),26:(-3,2),27:(-8,4),
          28:(-6,4),29:(-6,5),41:(0,5)},
    }.get(g,{})
    return [(x+factor*deltas.get(j,(0,0))[0],y+factor*deltas.get(j,(0,0))[1]) for j,(x,y) in enumerate(p)]
