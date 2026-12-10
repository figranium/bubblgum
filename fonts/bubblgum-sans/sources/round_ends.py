"""Curve-to-cap construction for open bowls and hooks.

Unlike a corner fillet, it consumes part of each adjoining Bézier
segment and places a single round end on a measured perpendicular cut.
"""
from math import hypot,sqrt,cos,sin,radians

ENDS={'c':{11,26},'C':{12,27},'e':{21},'G':{11},'s':{4,28},'S':{4,27},
      'J':{4},'two':{14},'three':{4,29},'question':{14},
      'ae':{30},'oe':{27}}

def add(a,b,k=1):return (a[0]+k*b[0],a[1]+k*b[1])
def sub(a,b):return (a[0]-b[0],a[1]-b[1])
def dot(a,b):return a[0]*b[0]+a[1]*b[1]
def mix(a,b,t):return add(a,sub(b,a),t)
def unit(a):
    l=hypot(*a)
    return (a[0]/l,a[1]/l) if l else (0,0)

def qpoint(A,C,B,t):
    return mix(mix(A,C,t),mix(C,B,t),t)

def tangent(A,C,B,t):
    return sub(mix(C,B,t),mix(A,C,t))

def det(a,b):
    return a[0]*b[1]-a[1]*b[0]

def fitted_end(U,V,u,v,C0,d0,h0,r0,depth_ratio):
    """Solve both approach rails and the terminal as one shape.

    The two quadratic rails use a common station for their controls and
    the normal of the same terminal tangent. A sleeve is not fitted to
    a predetermined cap center. Each approach has one curvature sign,
    so there is no short independent curve in which a pinch can form.
    """
    cot=sqrt(2)-1
    best=None
    for step in range(-34,35):
        theta=radians(step)
        co,si=cos(theta),sin(theta)
        rot=lambda p:(co*p[0]-si*p[1],si*p[0]+co*p[1])
        d,h=rot(d0),rot(h0)
        du,dv=dot(u,d),dot(v,d)
        if min(du,dv)<.30:continue
        su,sv=dot(U,d),dot(V,d)
        lo=max(su+.09*r0*du,sv+.09*r0*dv)
        hi=min(su+1.12*r0*du,sv+1.12*r0*dv)
        if lo>=hi:continue
        outward=det(d,h)
        # The visible lip must turn in the direction of the cap, not
        # hook away from it. The opposite rail has a softer penalty.
        reverse=max(0.,-det(u,d)*outward)
        if reverse>.014:continue
        inner_reverse=max(0.,det(v,d)*outward)
        for j in range(29):
            z=lo+(hi-lo)*j/28
            L=add(U,u,(z-su)/du)
            R=add(V,v,(z-sv)/dv)
            rad=dot(sub(R,L),h)*.5
            if not .74*r0<=rad<=1.075*r0:continue
            cut=mix(L,R,.5)
            arm=min(.81*r0,max(.17*r0,dot(sub(C0,cut),d)))
            C=add(cut,d,arm)
            S,E=add(L,d,arm),add(R,d,arm)
            M=add(C,d,rad*depth_ratio)
            M0=add(C0,d0,r0*depth_ratio)
            shift=sub(C,C0)
            delta=sub(M,M0)
            taper=max(0,rad-dot(sub(V,U),h)*.5)
            score=(dot(shift,shift)*.65+dot(delta,delta)*.28+
                   (rad-r0*.91)**2*3.2+taper*taper*1.1+
                   r0*r0*(reverse*reverse*12+inner_reverse*inner_reverse*.1+
                          theta*theta*.19))
            if best is None or score<best[0]:best=(score,L,R,C,S,E,M,d,h,rad)
    if best is None:return None
    _,L,R,C,S,E,M,d,h,rad=best
    def split(A,B,C):
        return [add(qpoint(A,B,C,t),tangent(A,B,C,t),1/3) for t in (0.,1/3,2/3)]
    left=split(U,L,S)
    right=split(V,R,E)
    Lc,la,lb=left
    Rc,ra,rb=right
    depth=rad*depth_ratio
    path_l=[mix(Lc,la,.5),la,lb,S,add(S,d,depth*cot),add(M,h,-rad*cot),M]
    path_r=[M,add(M,h,rad*cot),add(E,d,depth*cot),E,rb,ra,mix(Rc,ra,.5)]
    return Lc,Rc,path_l,path_r

def replacements(p,flags,terminal_edges,r,weight,glyph=None):
    N=len(p); output={}
    for i in sorted(terminal_edges):
        j=(i+1)%N
        left=(i-1)%N;right=(j+1)%N
        L=(i-2)%N;R=(j+2)%N
        if flags[left]&1 or flags[right]&1:
            continue
        A,B=p[i],p[j];a,b=p[left],p[right]
        left_hint=not flags[L]&1;right_hint=not flags[R]&1
        U=mix(a,p[L],.5) if left_hint else p[L]
        V=mix(b,p[R],.5) if right_hint else p[R]
        k=.63
        n=unit(add(unit(tangent(A,a,U,k)),unit(tangent(B,b,V,k))))
        direction=unit(sub(B,A))
        if dot(n,n)<.1:n=(-direction[1],direction[0])
        match=glyph in {'S','s'} and weight>=400 and r>0
        def cross_section(axis, sample=.73):
            low=max(dot(A,axis),dot(B,axis))
            high=min(dot(U,axis),dot(V,axis))
            station=low+(max(low,high)-low)*sample
            def solve(a,b,c):
                if high-low<7:return .5
                lo,hi=0.05,.96
                for _ in range(24):
                    m=(lo+hi)/2
                    if dot(qpoint(a,b,c,m),axis)<station:lo=m
                    else:hi=m
                return (lo+hi)/2
            return low, high, station, solve(A,a,U), solve(B,b,V)
        low,high,station,t,u=cross_section(n)
        if match and high-low>=7:
            # On a tight S curve the inner and outer curve travel at
            # different rates. Iterate toward the spine tangent measured
            # at one physical cut, not equal parameter positions.
            original_axis=n
            for _ in range(4):
                actual=unit(add(unit(tangent(A,a,U,t)),unit(tangent(B,b,V,u))))
                if dot(actual,original_axis)<.985:break
                candidate=unit(mix(n,actual,.70))
                cc=cross_section(candidate)
                if cc[1]-cc[0]<7:break
                n=candidate
                low,high,station,t,u=cc
        h=(-n[1],n[0])
        if dot(sub(B,A),h)<0:h=(-h[0],-h[1])
        Lc,Rc=mix(a,U,t),mix(b,V,u)
        T,VV=qpoint(A,a,U,t),qpoint(B,b,V,u)
        a0,b0=mix(A,a,t),mix(B,b,u)
        Q1,Q2=mix(T,a0,.5),mix(a0,A,.5)
        Q3,Q4=mix(B,b0,.5),mix(b0,VV,.5)
        M=mix(A,B,.5)
        square_l=[T,Q1,Q2,A,mix(A,B,.125),mix(A,B,.375),M]
        square_r=[M,mix(A,B,.625),mix(A,B,.875),B,Q3,Q4,VV]
        new_l,new_r=square_l,square_r
        if r>0 and high-low>=7:
            rad=dot(sub(VV,T),h)/2
            mid=mix(T,VV,.5)
            depth=rad*min(1,r*1.22)
            travel=dot(sub(mid,mix(A,B,.5)),n)
            length=max(rad*.16,min(rad*.65,travel-depth+rad*.07))
            if rad>7 and abs(dot(sub(VV,T),n))<1.5 and depth+length-travel<rad*.62:
                C=add(mid,n,-length)
                cot=sqrt(2)-1
                limb=length*.35
                qa=unit(tangent(A,a,U,t));qb=unit(tangent(B,b,V,u))
                if weight>=750:
                    # Fair the two rails together as a single ribbon. Bound
                    # the control-polygon width, then make the cap slightly
                    # narrower than the upstream cross section, without
                    # changing its round, tangent-matched geometry.
                    strength={750:.55,800:.75,900:1.0}[weight]
                    # No positive flare is allowed in the downstream controls.
                    spread=max(.05,dot(sub(qa,qb),h))
                    limb=min(limb,length*.29,max(2,rad*.033/spread))
                    # Some flattened source curves have much greater turn on
                    # their inner rail. Keep the taper at least as large as a
                    # bounded fraction of this turn and clamp its magnitude.
                    swell=max(0,dot(sub(qa,qb),h))*limb/2
                    taper=min(rad*.17,max(rad*.11,swell*1.35))*strength
                    rad-=taper
                    depth=rad*min(1,r*1.22)
                    # Move the cap back by a small, optical setback. This
                    # brings tight open counters further apart at 750–900.
                    C=add(C,n,min(rad*.14, max(0,length-limb*2)) * strength)
                if match:
                    # Follow the center of the arm as it curves toward
                    # the cut. This small lateral offset keeps the cap
                    # centered visually without changing its diameter.
                    t0,u0=cross_section(n,.31)[3:]
                    m0=mix(qpoint(A,a,U,t0),qpoint(B,b,V,u0),.5)
                    estimate=dot(sub(m0,mid),h)
                    limit=min(6,rad*.105)
                    C=add(C,h,max(-limit,min(limit,estimate)))
                S,E=add(C,h,-rad),add(C,h,rad)
                M=add(C,n,-depth)
                new_l=[T,add(T,qa,-limb),add(S,n,limb),S,add(S,n,-depth*cot),add(M,h,-rad*cot),M]
                new_r=[M,add(M,h,rad*cot),add(E,n,-depth*cot),E,add(E,n,limb),add(VV,qb,-limb),VV]
                if match and left_hint and right_hint:
                    result=fitted_end(U,V,unit(sub(U,p[L])),unit(sub(V,p[R])),
                                      C,(-n[0],-n[1]),h,rad,min(1,r*1.22))
                    if result is not None:
                        Lc,Rc,new_l,new_r=result
        output[left]=([(U,1)] if left_hint else [])+[(Lc,0)]
        output[right]=[(Rc,0)]+([(V,1)] if right_hint else [])
        bits=(1,0,0,1,0,0,1)
        output[i]=list(zip(new_l,bits))
        output[j]=list(zip(new_r,bits))
    return output
