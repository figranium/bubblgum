"""Compile the private Bubblgum Sans prototype from the pinned Questrial TTF."""
from hashlib import sha256
import json
from functools import lru_cache
from math import hypot, sqrt
from pathlib import Path
from array import array
from copy import deepcopy,copy
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.otlLib import builder as otb
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
import gf_preflight as gf
from light_profile import adjust_light_outline
from low_weight_profile import adjust_low_outline
from extra_profile import adjust_extra_outline
from black_profile import adjust_black_outline
from symbol_profile import symbol_strength,adjust_symbol,adjust_composite
from heavy_shape import ease_black_stroke,open_heavy
from steady_black import settle_curves
from optical_heavy import heavy_air, heavy_polish
from drawn_heavy import bowl_draw, restrained_ends
from round_ends import ENDS as CURVE_ENDS, replacements as curved_replacements
from corner_profile import CAP_ENDS, ELBOWS, auto_outer
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates, Glyph, GlyphComponent
from fontTools.designspaceLib import DesignSpaceDocument, AxisDescriptor, SourceDescriptor, InstanceDescriptor
from fontTools.varLib import build
from fontTools.ttLib.tables.ttProgram import Program

SOURCE=Path("Questrial-Regular.ttf")
DEST=Path("BubblgumSans-Variable.ttf")
SPACE_PROFILES=json.loads(Path("spacing-profile.json").read_text())
HEAVY_SPACE_PROFILES=json.loads(Path("heavy-spacing.json").read_text())
ACCENT_PROFILES=json.loads(Path("accent-profile.json").read_text())
assert sha256(SOURCE.read_bytes()).hexdigest()=="0ee7f2debabb13773fd38468b31820e11fca202a8f98c4d80b6ffcb796899b6f"
# Each number names the start of a terminal edge in the pinned contour.
CAPS={
'I.tech':[(0,[1,5,7,11])],'l.tech':[(0,[0,5])],
'period':[(0,[0,1,2,3])],'colon':[(0,[0,1,2,3]),(1,[0,1,2,3])],
'comma':[(0,[1,3])],'semicolon':[(0,[0,1,2,3]),(1,[1,3])],
'minus':[(0,[0,2])],'plus':[(0,[2,5,8,11])],'hyphen':[(0,[0,2])],'slash':[(0,[1,3])],
'parenleft':[(0,[6,13])],'parenright':[(0,[6,13])],
'bracketleft':[(0,[2,6])],'bracketright':[(0,[0,4])],
'fi':[(0,[2,9,18,22]),(1,[0,1,2,3])],
'f_j':[(0,[3,6,13,21]),(1,[0,1,2,3])],
'f_f':[(0,[2,9,21,28,31,35])],
'f_f_i':[(0,[2,9,21,29,33,37]),(1,[0,1,2,3])],
'f_f_l':[(0,[2,9,21,28,31,35]),(1,[1,3])],
'W':[(0,[1,4,7,9,12])],'b':[(0,[4,6])],'g':[(0,[3,26])],
'p':[(0,[1,18])],'q':[(0,[16,18])],'x':[(0,[2,5,8,11])],
'A':[(0,[1,3,7])],'C':[(0,[12,27])],'E':[(0,[2,6,10])],'F':[(0,[2,6,9])],
'G':[(0,[11,28])],'H':[(0,[1,5,7,11])],'I':[(0,[1,3])],'J':[(0,[4,15])],
'K':[(0,[1,4,7,11])],'L':[(0,[1,4])],'M':[(0,[1,4,6,11])],'N':[(0,[1,4,6,9])],
'P':[(0,[10])],'Q':[(0,[29])],'R':[(0,[10,14])],'S':[(0,[4,27])],
'T':[(0,[2,4,7])],'U':[(0,[5,16])],'V':[(0,[1,4,6])],'X':[(0,[2,5,8,11])],
'Y':[(0,[2,5,8])],'Z':[(0,[0,3,5,8])],
'a':[(0,[12,14])],'c':[(0,[11,26])],'d':[(0,[12,14])],'e':[(0,[21])],
'f':[(0,[2,9,16,19])],'longs':[(0,[2,9,15])],'h':[(0,[1,11,21])],'i':[(0,[0,1,2,3]),(1,[1,3])],
'j':[(0,[0,1,2,3]),(1,[1,3])],'k':[(0,[1,4,7,11])],'l':[(0,[1,3])],
'm':[(0,[1,18,27,36])],'n':[(0,[1,11,21])],'r':[(0,[1,9,16])],
's':[(0,[4,28])],'t':[(0,[2,5,8,11])],'u':[(0,[5,15,17])],
'v':[(0,[1,4,6])],'w':[(0,[1,4,7,9,12])],'y':[(0,[2,5,7])],'z':[(0,[0,3,5,8])],
'one':[(0,[2,5])],'two':[(0,[14,31])],'three':[(0,[4,17,29])],
'four':[(0,[2,7,10])],'five':[(0,[5,23])],'six':[(0,[10])],
'seven':[(0,[2,6])],'nine':[(0,[4])],
'exclam':[(0,[1,3]),(1,[0,1,2,3])],'question':[(0,[14,29]),(1,[0,1,2,3])],
}

def unit(x,y):
    d=hypot(x,y); return (x/d,y/d) if d else (0,0)

# Bars whose outer edges are pinned to cap height, x-height, or baseline:
# the inner edge absorbs the thickness change from both sides.
PIN_INNER={
    'I.tech':{590,72}, 'E':{590,72}, 'F':{590}, 'L':{72}, 'T':{591},
    'B':{591,71}, 'P':{591}, 'R':{591}, 'Z':{592,70}, 'z':{431,70},
    **{n:{434} for n in ('f','t','fi','f_j','f_f','f_f_i','f_f_l')},
}
OPEN_BARS={
    'E':{368,295}, 'F':{360,287}, 'H':{368,295}, 'A':{261,192},
    'e':{220,290}, 'G':{284,352}, 'B':{366,298}, 'P':{236,306}, 'R':{254,325},
}

TOP_SPACING_MARKS={'acute','grave','breve','circumflex','caron','dieresis','ring',
                   'macron','tilde','dotaccent','hungarumlaut','hookabovecomb'}
def move_contour(p, q, strength, is_mark, glyph):
    n=len(p)
    b=[(max(v[0] for v in p)-min(v[0] for v in p)),(max(v[1] for v in p)-min(v[1] for v in p))]
    # Narrow dots/diacritics must not gain the full main-stem expansion.
    if is_mark or glyph in {'tilde','asciitilde'}:
        strength=max(-13,min(28,strength))
    if glyph in TOP_SPACING_MARKS and strength>0:
        strength*=.40
    if glyph=='uni25CC':
        strength=max(-8,min(9,strength))
    gain=strength * (0.72 if is_mark else (0.78 if min(b)<114 and max(b)<150 else 1))
    flat_rows={p[i][1] for i in range(len(p)) if q[i]&1 and q[(i+1)%len(p)]&1 and p[i][1]==p[(i+1)%len(p)][1]}
    out=[]
    for i,(x,y) in enumerate(p):
        j=(i-1)%n; k=(i+1)%n
        while j!=i and p[j]==p[i]:j=(j-1)%n
        while k!=i and p[k]==p[i]:k=(k+1)%n
        xp,yp=p[j]; xn,yn=p[k]
        # TrueType outline winding puts white space to the left of the drawing direction.
        a=unit(yp-y,x-xp); b=unit(y-yn,xn-x)
        nx,ny=unit(a[0]+b[0],a[1]+b[1])
        dot=nx*a[0]+ny*a[1]
        miter=min(2.0,1/max(0.28,dot))
        dx=nx*gain*miter
        dy=ny*gain*(.73 if is_mark else .90)*miter
        if y in PIN_INNER.get(glyph,()):
            dy+=ny*(gain*(.68 if glyph[0].isupper() else .85)+(-1 if glyph[0].isupper() else 4))*miter
        if y in OPEN_BARS.get(glyph,()):
            if glyph[0].isupper():
                dy=ny*(gain*.83-(3.8 if strength<0 else 1.5))*miter
            else:
                dy+=ny*2.5*miter
        if not is_mark and y in (0,500,662,700,-198) and y in flat_rows:
            dy=0
        out.append((x+dx,y+dy))
    return out

# Hand-shaped junction relief; anchor silhouette and straight stems stay put.
# Paired handle edits keep the relief gradual as the curve leads into the stem.
JUNCTIONS={
    ('b',0): {2:(0,5),3:(0,11),8:(0,-11),9:(0,-5)},
    ('b',1): {10:(-5,8),11:(-2,4),13:(-2,-4),14:(-5,-8)},
    ('g',0): {11:(0,11),12:(0,5),24:(0,-5),25:(0,-11)},
    ('g',1): {2:(5,-8),3:(2,-4),5:(2,4),6:(5,8)},
    ('d',0): {10:(0,-5),11:(0,-11),16:(0,11),17:(0,5)},
    ('d',1): {2:(5,-8),3:(2,-4),5:(2,4),6:(5,8)},
    ('p',0): {3:(0,-11),4:(0,-5),16:(0,5),17:(0,11)},
    ('p',1): {10:(-5,8),11:(-2,4),13:(-2,-4),14:(-5,-8)},
    ('q',0): {1:(0,11),2:(0,5),14:(0,-5),15:(0,-11)},
    ('q',1): {2:(5,-8),3:(2,-4),5:(2,4),6:(5,8)},
    ('h',0): {3:(0,-8),4:(0,-4),18:(0,8),19:(0,6)},
    ('n',0): {3:(0,-8),4:(0,-4),18:(0,8),19:(0,6)},
    ('u',0): {12:(0,-8),13:(0,-6),19:(0,8),20:(0,4)},
    ('m',0): {3:(0,-9),4:(0,-5),8:(0,-4),9:(0,-9),10:(0,-6),
              25:(0,16),30:(0,16),33:(0,4),34:(0,16)},
}

def relieve_junctions(points,glyph,contour,strength):
    edits=JUNCTIONS.get((glyph,contour),{})
    factor=1+strength*.020
    return [(x+edits.get(i,(0,0))[0]*factor,y+edits.get(i,(0,0))[1]*factor)
            for i,(x,y) in enumerate(points)] if edits else points

# Cut back selected corners by a fraction of local stroke width.
# These points are joins, not terminal corners, so a small radius is
# enough. Square-end masters retain visually square joins.
SOFT_JOINS = {
 'a':{11:.18,16:.18}, 'b':{3:.21,8:.21}, 'd':{11:.21,16:.18},
 'g':{11:.14,25:.18}, 'p':{3:.19,17:.20}, 'q':{1:.20,15:.19},
 'h':{3:.22}, 'n':{3:.22}, 'r':{3:.24}, 'u':{19:.22},
 'k':{3:.24,6:.25,9:.22,10:.18}, 'v':{3:.31}, 'w':{3:.28,6:.28,11:.24},
 'x':{1:.26,4:.26,7:.26,10:.26}, 'y':{1:.22,4:.28},
 'z':{2:.22,7:.22}, 't':{1:.17,4:.17,7:.17,10:.17},
 'f':{1:.16,4:.16,15:.16,18:.16}, 'e':{14:.14},
}

# Explicit semicircles for diagonal stroke ends. The regular two
# corner fillets work for straight stems, but can pinch on slants.
DIAGONAL_ENDS={'x':{2,5,8,11},'X':{2,5,8,11},
               'k':{4,7},'K':{4,7},'y':{2,5,7},'Y':{2,5}}
def diagonal_caps(p,edges,chosen,rounding):
    out={};N=len(p)
    def add(p,u,t):
        return (p[0]+u[0]*t,p[1]+u[1]*t)
    def mid(a,b):
        return ((a[0]+b[0])*.5,(a[1]+b[1])*.5)
    def dot(a,b):return a[0]*b[0]+a[1]*b[1]
    for i in sorted(set(edges)&chosen):
        j=(i+1)%N
        a,b=p[i],p[j];L=p[(i-1)%N];R=p[(j+1)%N]
        if abs(a[1]-b[1])>1:continue
        u=unit(L[0]-a[0],L[1]-a[1]);v=unit(R[0]-b[0],R[1]-b[1])
        n=unit(u[0]+v[0],u[1]+v[1])
        nx,ny=n
        if abs(ny)<.49:continue
        h=(-ny,nx)
        baseline=mid(a,b)[1]
        if dot(b,h)<dot(a,h):h=(-h[0],-h[1])
        radius_probe=(dot(b,h)-dot(a,h))*.5
        depth_fraction=min(1.,rounding*1.24)
        estimate=dot(mid(a,b),n)+hypot(h[1]*radius_probe,ny*depth_fraction*radius_probe)/abs(ny)
        end=min(dot(L,n),dot(R,n))
        # Position a common, perpendicular section inside both stem rails;
        # do not read the thickness off the previously mitered tip.
        available=end-estimate
        if available<8:continue
        station=estimate+min(radius_probe*.80,available*.57)
        TA=add(a,u,(station-dot(a,n))/dot(u,n))
        TB=add(b,v,(station-dot(b,n))/dot(v,n))
        radius=(dot(TB,h)-dot(TA,h))*.5
        if radius<=0:continue
        depth=radius*depth_fraction
        extent=hypot(h[1]*radius,ny*depth)
        center=mid(TA,TB)
        distance=(center[1]-baseline-(extent if ny>0 else -extent))/ny
        if distance<1:continue
        C=add(center,n,-distance)
        S=add(C,h,-radius);E=add(C,h,radius);M=add(C,n,-depth)
        arc=depth*(sqrt(2)-1);side=radius*(sqrt(2)-1)
        # TA/TB and S/E have exactly the same spacing. Transition controls
        # match the incoming rail at TA/TB and the cap tangent at S/E.
        neck=min(distance*.29,abs(dot(L,n)-station)*.36,abs(dot(R,n)-station)*.36)
        out[i]=[TA,add(TA,u,-neck),add(S,n,distance*.32),
                S,add(S,n,-arc),add(M,h,-side),M]
        out[j]=[M,add(M,h,side),add(E,n,-arc),E,
                add(E,n,distance*.32),add(TB,v,-neck),TB]
    return out

def caps(points,q,edges,rounding,corner_radii=None,join_radii=None,diagonal=None,curved=None,weight=400,design_name=None):
    # Two tangent quadratic arcs per corner, converging at a true half-stroke cap.
    n=len(points); p=points[:]; trims={i:r*(rounding if rounding else .14) for i,r in (corner_radii or {}).items()}
    curved=set(curved or ())
    # The curved approach needs an off-curve Bézier handle on both sides.
    curved={i for i in curved if i in edges and not q[i-1]&1 and not q[(i+2)%n]&1}
    edges=[i for i in edges if i not in curved]
    for i in edges:
        j=(i+1)%n
        assert q[i]&1 and q[j]&1
        a,b=p[i],p[j]
        radius=(rounding if rounding else .14)*hypot(a[0]-b[0],a[1]-b[1])*.50
        trims[i]=max(trims.get(i,0),radius)
        trims[j]=max(trims.get(j,0),radius)
    for i,r in trims.items():
        if not rounding: continue
        for step in [-1,1]:
            j=(i+step)%n; k=(i+step*2)%n
            if j in trims or not q[j]&1 or q[k]&1: continue
            x,y=p[i]; a,b=p[j]
            dx,dy=a-x,b-y; length=hypot(dx,dy)
            if not 0<length<r*.82:continue
            u,v=unit(dx,dy); nextx,nexty=p[k][0]-x,p[k][1]-y
            ahead=nextx*u+nexty*v; off=abs(nextx*v-nexty*u)
            if ahead>r*1.12 and off<ahead*.2:
                p[j]=(x+u*r*1.05,y+v*r*1.05)
    for i,r in (join_radii or {}).items():
        assert q[i]&1
        if i not in trims:trims[i]=max(3.,r*rounding)
    special=diagonal_caps(p,edges,diagonal,rounding) if rounding and diagonal else {}
    side_kinds={}
    for start in set(edges)&set(diagonal or ()):
        side_kinds[start]=-1;side_kinds[(start+1)%n]=1
    def collinear(a,b,t):return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
    def emit(i,seg):
        if i in side_kinds:
            sign=side_kinds[i]; neighbor=p[(i+sign)%n]
            if sign<0:
                tie=collinear(seg[0],neighbor,.22)
                out.extend([tie,collinear(tie,seg[0],1/3),collinear(tie,seg[0],2/3)]+seg)
            else:
                tie=collinear(seg[-1],neighbor,.22)
                out.extend(seg+[collinear(seg[-1],tie,1/3),collinear(seg[-1],tie,2/3),tie])
            flags.extend([1,0,0,1,0,0,1])
        else:
            out.extend(seg);flags.extend([1,0,0,1])
    curve=curved_replacements(p,q,curved,rounding,weight,design_name)
    out=[]; flags=[]
    for i,(x,y) in enumerate(p):
        if i in curve:
            for coord,flag in curve[i]:out.append(coord);flags.append(flag)
            continue
        if i in special:
            out.extend(special[i]);flags.extend([1,0,0,1,0,0,1]);continue
        if i not in trims:
            out.append((x,y));flags.append(q[i]&1);continue
        cut=[]; tangent=[]
        for j in [(i-1)%n,(i+1)%n]:
            dx,dy=p[j][0]-x,p[j][1]-y; L=hypot(dx,dy)
            d=min(trims[i],L*(.50 if j in trims else .94))
            ux,uy=unit(dx,dy)
            cut.append((ux*d,uy*d));tangent.append((ux,uy))
        u,v=tangent; dot=max(-1,min(1,u[0]*v[0]+u[1]*v[1]))
        a=1/(1+sqrt((1-dot)*.5))
        l,r=cut
        if not rounding:
            emit(i,[(x+l[0],y+l[1]),(x,y),(x,y),(x+r[0],y+r[1])])
            continue
        emit(i,[
            (x+l[0],y+l[1]),
            (x+a*l[0],y+a*l[1]),
            (x+a*r[0],y+a*r[1]),
            (x+r[0],y+r[1]),
        ])
    return out,flags

DIGITS=('zero','one','two','three','four','five','six','seven','eight','nine')

def add_technical_symbols(f):
    gly=f['glyf']; order=f.getGlyphOrder()[:]
    for n,y in [('uni207B',480),('uni208B',-110)]:
        g=Glyph();g.numberOfContours=-1
        component=GlyphComponent()
        component.glyphName='minus';component.x=0;component.y=y
        component.transform=[[.68,0],[0,.68]]
        component.flags=0
        g.components=[component]
        gly[n]=g;order.append(n)
        f['hmtx'][n]=(374,34)
    f.setGlyphOrder(order)
    for table in f['cmap'].tables:
        if table.isUnicode():
            table.cmap.update({0x03bc:'uni00B5',0x202f:'uni2009',0x207b:'uni207B',0x208b:'uni208B'})

def add_features(f):
    gly=f['glyf']; h=f['hmtx']; order=f.getGlyphOrder()[:]
    p=TTGlyphPen(None)
    p.moveTo((65,700)); p.lineTo((140,700)); p.lineTo((140,132))
    p.qCurveTo((140,62),(210,62)); p.lineTo((251,62)); p.lineTo((251,-8))
    p.lineTo((198,-8)); p.qCurveTo((65,-8),(65,130)); p.closePath()
    gly['l.tech']=p.glyph();h['l.tech']=(310,65)
    p=TTGlyphPen(None)
    points=[(58,662),(373,662),(373,590),(252,590),(252,72),(373,72),
            (373,0),(58,0),(58,72),(179,72),(179,590),(58,590)]
    p.moveTo(points[0])
    for xy in points[1:]: p.lineTo(xy)
    p.closePath(); gly['I.tech']=p.glyph(); h['I.tech']=(431,58)
    gly['zero.propSlashed']=deepcopy(gly['zero.zero']);h['zero.propSlashed']=h['zero.zero']
    f.setGlyphOrder(order+['l.tech','I.tech','zero.propSlashed'])

    table=f['GSUB'].table
    feature={r.FeatureTag:r.Feature for r in table.FeatureList.FeatureRecord}
    def mapping(tag):
        fs=feature[tag].LookupListIndex
        assert len(fs)==1
        return table.LookupList.Lookup[fs[0]].SubTable[0].mapping
    # Cmap keeps its canonical names (so inherited fractions, ordinals and superiors
    # still run). Internal .lf slots now carry the tabular outlines and metrics.
    for tag,pairs in [('tnum',{n:n+'.lf' for n in DIGITS}),('pnum',{n+'.lf':n for n in DIGITS})]:
        m=mapping(tag);m.clear();m.update(pairs)
    m=mapping('zero');m.clear()
    m.update({'zero':'zero.propSlashed','zero.lf':'zero.zero'})
    for n in DIGITS: mapping('case').pop(n,None)
    look=otb.buildLookup([otb.buildSingleSubstSubtable({'I':'I.tech','l':'l.tech'})],table='GSUB')
    ll=table.LookupList; lidx=len(ll.Lookup);ll.Lookup.append(look);ll.LookupCount=len(ll.Lookup)
    rec=otTables.FeatureRecord();rec.FeatureTag='ss01';rec.Feature=otTables.Feature()
    rec.Feature.LookupListIndex=[lidx];rec.Feature.LookupCount=1
    param=otTables.FeatureParamsStylisticSet();param.Version=0
    param.UINameID=f['name'].addName('Technical Letterforms')
    rec.Feature.FeatureParams=param
    fl=table.FeatureList;rows=fl.FeatureRecord+[rec];idx=len(rows)-1
    indices=sorted(range(len(rows)),key=lambda k:rows[k].FeatureTag)
    newidx={n:i for i,n in enumerate(indices)}
    fl.FeatureRecord=[rows[k] for k in indices];fl.FeatureCount=len(rows)
    for script in table.ScriptList.ScriptRecord:
        langs=[x.LangSys for x in script.Script.LangSysRecord]
        if script.Script.DefaultLangSys is not None:langs.append(script.Script.DefaultLangSys)
        for lang in langs:
            lang.FeatureIndex=sorted(newidx[k] for k in lang.FeatureIndex+[idx])
            lang.FeatureCount=len(lang.FeatureIndex)
            if lang.ReqFeatureIndex!=0xFFFF: lang.ReqFeatureIndex=newidx[lang.ReqFeatureIndex]

def contextual_fractions(f):
    # Existing Questrial frac raises unrelated digits too. Require a contextual
    # slash and scope numerator/denominator substitutions to that fraction.
    feeder=TTFont()
    feeder.setGlyphOrder(f.getGlyphOrder())
    both=[*DIGITS,*[n+'.lf' for n in DIGITS]]
    num=[n+'.numr' for n in DIGITS]
    den=[n+'.dnom' for n in DIGITS]
    D=' '.join(both); N=' '.join(num); M=' '.join(den)
    defs=f"@D=[{D}]; @N=[{N}]; @M=[{M}];"
    a="lookup NUM { "+' '.join(f"sub {n} by {DIGITS[i%10]}.numr;" for i,n in enumerate(both))+" } NUM;"
    b="lookup DEN { "+' '.join(f"sub {n} by {DIGITS[i%10]}.dnom;" for i,n in enumerate(both))+" } DEN;"
    nums=' '.join("sub @D' lookup NUM "+"@D "*i+"fraction @D;" for i in range(7,-1,-1))
    dens=' '.join("sub fraction "+"@M "*i+"@D' lookup DEN;" for i in range(7,-1,-1))
    rules=("lookup BAR { sub @D slash' @D by fraction; } BAR; "
           f"lookup TOP {{ {nums} }} TOP; lookup BOTTOM {{ {dens} }} BOTTOM; "
           "feature frac { lookup BAR; lookup TOP; lookup BOTTOM; } frac;")
    addOpenTypeFeaturesFromString(feeder,defs+a+b+rules)
    source=feeder['GSUB'].table
    dest=f['GSUB'].table
    offset=len(dest.LookupList.Lookup)
    seen=set()
    def reindex(node):
        if id(node) in seen:return
        seen.add(id(node))
        if isinstance(node,otTables.SubstLookupRecord):
            node.LookupListIndex+=offset
        elif isinstance(node,(tuple,list)):
            for item in node:reindex(item)
        elif hasattr(node,'__dict__'):
            for item in vars(node).values():reindex(item)
    for look in source.LookupList.Lookup:reindex(look)
    dest.LookupList.Lookup.extend(source.LookupList.Lookup)
    dest.LookupList.LookupCount=len(dest.LookupList.Lookup)
    fs=source.FeatureList.FeatureRecord[0].Feature.LookupListIndex
    for rec in dest.FeatureList.FeatureRecord:
        if rec.FeatureTag=='frac':
            rec.Feature.LookupListIndex=[offset+i for i in fs]
            rec.Feature.LookupCount=len(fs)

def apply_headline_kerning(f,strength):
    # Restrained additions to inherited kerning, with a little more space as ink grows.
    # Values are design units per 1000, and never depend on ROND.
    base={('B','u'):-7,('b','b'):-6,('b','l'):-10,('l','g'):-9,('g','u'):-6,
          ('S','a'):-9,('T','o'):-10,('W','a'):-7,('Y','o'):-8,
          ('F','i'):-3,('F','o'):-6,('V','e'):-6,
          ('A','V'):-4,('A','W'):-4,('L','T'):-5}
    values={k:(otb.buildValue({'XAdvance':v+round(max(0,strength)*.13)}),None) for k,v in base.items()}
    table=f['GPOS'].table
    lookup=otb.buildLookup(otb.buildPairPosGlyphs(values,f.getReverseGlyphMap()),table='GPOS')
    ll=table.LookupList;index=len(ll.Lookup);ll.Lookup.append(lookup);ll.LookupCount=len(ll.Lookup)
    for row in table.FeatureList.FeatureRecord:
        if row.FeatureTag=='kern':
            row.Feature.LookupListIndex.append(index)
            row.Feature.LookupCount=len(row.Feature.LookupListIndex)

def is_counter(points):
    return sum(x*v-u*y for (x,y),(u,v) in zip(points,points[1:]+points[:1]))>0

# Questrial's baseline and heights are design alignments, not targets
# for isotropic expansion. Preserve curved overshoot while moving weight
# to the inner side of bowls. Keep the approved Regular exactly unchanged.
BOWL_GUIDES = {
  **{g:(0,500) for g in 'acemosunr'},
  **{g:(0,500,700) for g in 'bdh'},
  **{g:(0,500,-198) for g in 'gpqy'},
  **{g:(0,662) for g in 'BCDGJOPQRSU'},
  **{g:(0,662) for g in ('zero','two','three','five','six','eight','nine','zeroSlashed','zero.propSlashed')},
}
WIDEN_BLACK=set('ABCDGJMOPQRSUVWabdegmnopqrsuw')
TIGHTEN_LIGHT=set('ABCDGJMOPQRSUVWabdegmnopqrsuw')
CAP_SMOOTH=set('abdeghmnopqru')

def reprofile(orig, moved, glyph, contour, strength):
    if strength==0:return moved
    key=glyph.split('.')[0] if glyph!='zero.propSlashed' else glyph
    guides=BOWL_GUIDES.get(key,())
    # All terminal extrema remain on their design lines. Curved extrema are
    # allowed just a few units' weight-linked overshoot beyond the Regular.
    out=[]
    interior=is_counter(orig) if guides else False
    for i,((ox,oy),(x,y)) in enumerate(zip(orig,moved)):
        if guides:
            match=min(guides,key=lambda item:abs(item-oy))
            d=abs(match-oy)
            if d<=12:
                y=oy+(y-oy)*.095
            # At an interior wall add a controlled share of the weight
            # returned by the silhouette, but do not choke Black counters.
            elif d<160 and key not in {'B','P','R'}:
                if key in {'m','n','h','u'} and contour==0:
                    share=.15 if strength>0 else .34
                else:
                    share=.18 if strength>0 else .42
                bell=max(0,1-abs(d-75)/85)
                y+=(y-oy)*share*bell
                # Transfer the outer-wall displacement to the counter in
                # round bowls: Light keeps thinner cross-strokes; Black
                # keeps weight without swinging into extreme contrast.
                if interior and (key!='e' or strength<0):
                    ridge=max(0,min(1,(d-32)/28,(120-d)/28))
                    y+=strength*(.47 if strength>0 else .72)*(1 if oy>match else -1)*ridge
        if key=='m' and strength>0 and contour==0:
            # Preserve the dip between the two black shoulders, and open
            # the two inside corners rather than cutting straight stems.
            fade=max(0,strength-14)/29
            y+=fade*{8:-5,9:-12,10:-5,22:3,23:4,24:4,31:4,32:4,33:3}.get(i,0)
        if key=='exclam' and strength>0:
            if contour==0 and oy==183:y+=strength*.33
            if contour==1 and oy==102:y-=strength*.18
        out.append((x,y))
    return out

# Separate the rectangular stem, crown, and join instead of applying
# one global weight offset. This keeps shoulder ink even across sizes.
ARCH_PROFILE={200:10,300:6,400:0,750:-10,800:-13,900:-21}
ARCH_POINTS={
    'm':{22:1,23:1,24:1,31:1,32:1,33:1,21:.16,25:.12,30:.16,34:.12},
    'n':{15:1,16:1,17:1,14:.17,18:.15,19:.06},
    'h':{15:1,16:1,17:1,14:.17,18:.15,19:.06},
    'u':{9:-1,10:-1,11:-1,8:-.17,12:-.15,13:-.06},
    'r':{11:.76,12:.70,13:.25,14:.13},
}
BOWL_SIDE={
    'b':{10:.30,11:.74,12:1,13:.74,14:.30},
    'p':{10:.30,11:.74,12:1,13:.74,14:.30},
    'd':{2:.30,3:.74,4:1,5:.74,6:.30},
    'q':{2:.30,3:.74,4:1,5:.74,6:.30},
    'a':{2:.30,3:.74,4:1,5:.74,6:.30},
    'g':{2:.30,3:.74,4:1,5:.74,6:.30},
}
BOWL_PROFILE={200:5,300:4,400:3,750:5,800:6,900:6}

# Leave actual straight room for semicircular caps at thick weights.
# The old normal offset folded the curve back into the stem: on Black
# a, for example, the upper join moved from y419 to y498 on a 500 stem.
JOIN_GEOMETRY={
    'a':[(11,10,12,13,-1,1,500),(16,17,15,14,-1,-1,0)],
    'd':[(11,10,12,13,-1,1,500),(16,17,15,14,-1,-1,0)],
    'q':[(15,14,16,17,-1,1,500),(1,2,0,18,-1,-1,0)],
    'b':[(8,9,7,6,1,1,500),(3,2,4,5,1,-1,0)],
    'p':[(3,4,2,1,1,1,500),(17,16,18,0,1,-1,0)],
    'g':[(25,24,26,27,-1,1,500),(11,12,10,28,-1,-1,0)],
    'r':[(3,4,2,1,1,1,500)],
}
def restore_bowl_joins(points,n,w):
    fade=max(0,min(1,(w-400)/330))
    if not fade or n not in JOIN_GEOMETRY:return points
    result=points[:]
    for node,ctrl,near,far,direction,upper,guide in JOIN_GEOMETRY[n]:
        sx=points[near][0]
        thickness=abs(sx-points[far][0])
        x,y=points[node]; qx,qy=points[ctrl]
        if upper>0:
            # Carry the silhouette's x-height into the adjoining bowl.
            target=min(y,guide-max(67,thickness*(.68 if n=='r' else .54)))
            control_y=max(target+15,min(qy,target+43))
        else:
            target=max(y,guide+max(67,thickness*.54))
            control_y=min(target-15,max(qy,target-43))
        control_x=sx+direction*max(21,min(42,thickness*.22))
        mix=lambda a,b:a+(b-a)*fade
        result[node]=(mix(x,sx),mix(y,target))
        result[ctrl]=(mix(qx,control_x),mix(qy,control_y))
    return result

def lowercase_strokes(points,n,i,w):
    if i==0:points=restore_bowl_joins(points,n,w)
    if i==0 and n=='e' and w>600:
        # Reopen Black e: its mouth had only two units at ROND 0.
        t=(w-600)/300
        parts={19:(-2,-9),20:(-6,-28),21:(-6,-36),22:(-7,-36),23:(-4,-19)}
        points=[(x+t*parts.get(k,(0,0))[0],y+t*parts.get(k,(0,0))[1]) for k,(x,y) in enumerate(points)]
    if i==0 and n in ARCH_POINTS:
        offset=ARCH_PROFILE[w]
        blend=max(0,w-500)/400
        # Pull ink away from crowded left starts of the shoulders;
        # smooth into the stem, without moving the cap endpoints.
        inner={ 'm':{25:5,30:3,34:4,33:2},
                'n':{18:4,19:4},'h':{18:4,19:4},
                'u':{12:-4,13:-4},'r':{13:3,14:4}}[n]
        return [(x,y+offset*ARCH_POINTS[n].get(k,0)+blend*inner.get(k,0)) for k,(x,y) in enumerate(points)]
    if i==1 and n in BOWL_SIDE:
        # Match the long stem to the outside of the bowl. Move the
        # inside contour's upright only; hold the outside and terminals.
        offset=BOWL_PROFILE[w]*(1 if n in {'b','p'} else -1)
        return [(x+offset*BOWL_SIDE[n].get(k,0),y) for k,(x,y) in enumerate(points)]
    return points

def redesign(w,r):
    f=TTFont(SOURCE,recalcTimestamp=False)
    f['glyf'].ensureDecompiled()
    gly=f["glyf"]
    wrong=gly['uni1E0F.sc'].components[1]
    assert wrong.glyphName=='llinebelowcomb'
    wrong.glyphName='uni0331';wrong.x=173
    add_technical_symbols(f)
    add_features(f)
    contextual_fractions(f)
    gf.add_coverage(f)
    gf.augment_marks(f)
    gf.softdot_lookup(f)
    gly['I.tech'].recalcBounds(gly);gly['l.tech'].recalcBounds(gly)
    family="Bubblgum Sans"
    style={200:"ExtraLight",300:"Light",400:"Regular",750:"DisplayBold",800:"ExtraBold",900:"Black"}[w] + (" Rounded" if r else "")
    names=f['name']
    for nid in (1,2,3,4,5,6,7,8,9,11,16,17,18,20,21,22,25):
        names.removeNames(nameID=nid)
    for nid,s in {1:family,2:style,3:'1.000;FIGR;BubblgumSans-'+style.replace(' ',''),
                  4:family+' '+style,5:'Version 1.000',6:'BubblgumSans-'+style.replace(' ',''),
                  8:'Figranium',9:'Derived from Questrial by Joe Prince and Laura Meseguer',
                  16:family,17:style,25:'BubblgumSans'}.items():
        names.setName(s,nid,3,1,0x409);names.setName(s,nid,1,0,0)
    f['head'].fontRevision=1.0
    f['OS/2'].usWeightClass=w
    for tag in ['fpgm','prep','cvt ','DSIG','gasp']:
        if tag in f: del f[tag]
    # Issue #35: ị has a bottom mark anchor but no top one in the source.
    # It is dotted even with an added tone mark; center that mark over the dot.
    for lookup in f['GPOS'].table.LookupList.Lookup:
        if lookup.LookupType!=4:continue
        for sub in lookup.SubTable:
            if 'uni1ECB' in sub.BaseCoverage.glyphs and 'acutecomb' in sub.MarkCoverage.glyphs:
                mc=sub.MarkArray.MarkRecord[sub.MarkCoverage.glyphs.index('acutecomb')].Class
                anchor=otTables.Anchor();anchor.Format=1
                anchor.XCoordinate=103
                anchor.YCoordinate=707
                sub.BaseArray.BaseRecord[sub.BaseCoverage.glyphs.index('uni1ECB')].BaseAnchor[mc]=anchor
    strength={200:-19,300:-12,400:0,750:29,800:34,900:43}[w]
    apply_headline_kerning(f,strength)
    increments={}
    spaces={}
    @lru_cache(None)
    def inherited_space(name):
        if f['hmtx'][name][0]==0:return (0,0)
        q=gly[name]
        if q.isComposite():
            # Carry sidebearings through accented letters with unscaled bases.
            root,tr=q.components[0].getComponentInfo()
            if tr[:4]==(1,0,0,1):return inherited_space(root)
        base=SPACE_PROFILES[str(w)].get(name,(0,0))
        extra=HEAVY_SPACE_PROFILES[str(w)].get(name,(0,0))
        air=heavy_air(name,w)
        return base[0]+extra[0]+air[0],base[1]+extra[1]+air[1]
    for name in f.getGlyphOrder():spaces[name]=inherited_space(name)
    pnum_shift={n: (62-gly[n].xMin, gly[n].xMax-gly[n].xMin+124-550) for n in DIGITS}
    pnum_shift['zero.propSlashed']=pnum_shift['zero']
    extra_sidebearing={'F': round(max(strength,0)*.82),'logicalnot':-43}
    for n in f.getGlyphOrder():
        g=gly[n]
        g.removeHinting()
        advance,lsb=f['hmtx'][n]
        # Adjust advance without squeezing interior spacing. Preserve tabular metrics.
        inc=round(strength*1.03/2)*2 if advance>0 and n not in ['.notdef'] else 0
        key=n.split('.')[0]
        if advance>0 and key in WIDEN_BLACK and strength>0:inc+=2*round(max(0,strength-16)*.30)
        if advance>0 and key in TIGHTEN_LIGHT and strength<0:inc+=2*round(strength*.12)
        increments[n]=inc
        if g.isComposite():continue
        if g.numberOfContours<1:continue
        xy,ends,q=g.getCoordinates(gly)
        out=[]; flags=[]; ends2=[]; o=0
        for i,end in enumerate(ends):
            p=list(xy[o:end+1]); q0=list(q[o:end+1])
            # Guard enclosed apertures against the final broadening beyond 800.
            contour_strength=(min(strength,30+(strength-30)*.15) if strength>34 and is_counter(p)
                              and n.split('.')[0] in {'a','b','d','e','g','o','p','q','A','B','D','O','P','Q','R','zero','six','eight','nine','uni0264','uniA7CB'}
                              else strength)
            rescue={'uni023A':{1,2},'uni023E':{1},'colonmonetary':{2},'uni0247':{2,3},
                    'uni0246':{2},'uni026C':{1},'uni20A6':{1,4},'uni20B1':{1,2,3},'uni2C66':{1},'uni20A9':{1,2,3}}
            if i in rescue.get(n,()) and strength>0:
                contour_strength=min(contour_strength,{'uni2C66':3,'uni026C':8}.get(n,15))
            if n=='asterisk' and strength<0:
                contour_strength=max(-15,contour_strength)
            if n=='uni1EE1' and i==0 and strength<0:
                contour_strength=max(contour_strength,-14)
            original=p
            outline_strength=contour_strength
            if strength>0 and n in ARCH_POINTS:
                outline_strength-=max(0,strength-19)*.16
            if strength>0 and n in CAP_SMOOTH:
                outline_strength-=max(0,strength-16)*.14
            outline_strength=ease_black_stroke(n,i,w,outline_strength)
            p=move_contour(p,q0,symbol_strength(n,outline_strength),advance==0,n)
            p=reprofile(original,p,n,i,strength)
            p=relieve_junctions(p,n,i,strength)
            p=lowercase_strokes(p,n,i,w)
            p=adjust_light_outline(p,original,q0,n,i,w,strength)
            p=adjust_low_outline(p,original,q0,n,i,w,strength)
            p=adjust_extra_outline(p,original,q0,n,i,w,strength)
            design_n=n.removesuffix('.lf')
            if design_n in {'ae','oe'} and i==0 and w>600:
                # The e-shaped half needs the same open mouth as plain e.
                t=(w-600)/300
                k=30 if design_n=='ae' else 27
                d={k-2:-8,k-1:-27,k:-41,k+1:-41,k+2:-25}
                p=[(x-(5*t if z in (k,k+1) else 0),y+t*d.get(z,0)) for z,(x,y) in enumerate(p)]
            if design_n=='two' and i==0 and w>600:
                # Preserve the bowl's crest and move the lower control
                # back above the foot instead of folding under its join.
                t=(w-600)/300
                changes={17:(12,-34),18:(10,-1),20:(-10,-1),21:(-8,-30),
                         10:(-4,-5),12:(5,-4),28:(12,13),29:(39,52),30:(11,0)}
                p=[(x+t*changes.get(k,(0,0))[0],y+t*changes.get(k,(0,0))[1]) for k,(x,y) in enumerate(p)]
            p=adjust_black_outline(p,original,q0,n,i,w,strength)
            p=adjust_symbol(p,design_n,i,w)
            p=open_heavy(p,design_n,i,w)
            if i==0 and design_n=='r' and w>600:
                # The Black outer shoulder used to reverse from x207
                # to x138, leaving a false pinhole in the neck.
                t=(w-600)/300
                y10=p[10][1]
                join=min(p[2][1]-24,p[3][1]+48)
                limits={3:(p[3][0],join),
                        4:(p[4][0],max(p[4][1],join+14)),
                        5:(max(p[5][0],p[4][0]+5),max(p[5][1],join+27)),
                        6:(max(p[6][0],p[4][0]+25),p[6][1]),
                        11:(p[11][0],y10+(p[11][1]-y10)*.22),
                        12:(p[12][0],y10+(p[12][1]-y10)*.62)}
                p=[(x+(limits[k][0]-x)*t,y+(limits[k][1]-y)*t) if k in limits else (x,y) for k,(x,y) in enumerate(p)]
            # Settle intended continuities before terminal and elbow radii.
            # A curve already purposefully sharp is not a smoothing candidate.
            if design_n.isalpha() or design_n in DIGITS:
                p=settle_curves(p,original,q0,design_n,i,w)
            p=heavy_polish(p,q0,design_n,i,w)
            if i==0 and w>=750:
                p=bowl_draw(p,design_n,w)
                p=restrained_ends(p,original,design_n,i,w)
            edges=sorted(set(dict(CAPS.get(design_n,[])).get(i,[])) | set(CAP_ENDS.get(design_n,{}).get(i,[])))
            corner_points={'B':(0,1),'D':(0,1),'E':(0,1),'F':(1,),'L':(0,),'P':(1,),'R':(1,)}
            corners={k:38+max(0,strength)*.18 for k in corner_points.get(n,())} if i==0 else None
            # A long baseline stroke is not an exposed stem tip. Round
            # its outside corner, without drooping the entire horizontal.
            lower_elbows={'B':(0,.47),'D':(0,.47),'E':(0,.49),'L':(0,.48),
                          'Z':(0,.45),'z':(0,.45),'two':(0,.40)}
            if i==0 and design_n in lower_elbows:
                k,gain=lower_elbows[design_n]
                corners=dict(corners or {})
                reference_width=max(32,72+1.8*strength)
                corners[k]=gain*reference_width
            known=dict(SOFT_JOINS.get(design_n,{})) if i==0 else {}
            known.update(ELBOWS.get(design_n,{}).get(i,{}))
            used={k for e in edges for k in (e,(e+1)%len(p))}|set(known)|set(corners or {})
            known.update(auto_outer(original,q0,used,design_n,i))
            joins={k:max(28,75+2*strength)*v for k,v in known.items()}
            if edges or corners or joins:
                p,q0=caps(p,q0,edges,r/100,corners,joins,DIAGONAL_ENDS.get(design_n),CURVE_ENDS.get(design_n) if i==0 else None,w,design_n)
            out.extend((round(x+inc/2+spaces[n][0]+pnum_shift.get(n,(0,0))[0]-(21 if n=='logicalnot' else 0)),round(y)) for x,y in p); flags.extend(x&1 for x in q0); ends2.append(len(out)-1)
            o=end+1
        g.coordinates=GlyphCoordinates(out);g.endPtsOfContours=ends2;g.flags=array('B',flags)
        g.program=Program();g.program.fromBytecode([])
    for n in f.getGlyphOrder():
        g=gly[n]; inc=increments[n]
        if g.isComposite():
            adjust_composite(n,g,w)
            # Each component already picked up its own advance-dependent translation.
            for component in g.components:
                if hasattr(component,'x'):
                    component.x+=round((inc-increments[component.glyphName])/2)+spaces[n][0]-spaces[component.glyphName][0]
        if g.numberOfContours:
            g.recalcBounds(gly)
            f['hmtx'][n]=(f['hmtx'][n][0]+inc+sum(spaces[n])+extra_sidebearing.get(n,0)+pnum_shift.get(n,(0,0))[1],g.xMin)
    # Shift mark-to-base and kerning-box anchors with the advancing outlines.
    # Keep geometry anchored horizontally to the original center, not the side bearing.
    seen=set()
    for lookup in f['GPOS'].table.LookupList.Lookup:
        if lookup.LookupType!=4:continue
        for sub in lookup.SubTable:
            for gn,rec in zip(sub.BaseCoverage.glyphs,sub.BaseArray.BaseRecord):
                for a in rec.BaseAnchor:
                    if a and id(a) not in seen:
                        a.XCoordinate+=increments[gn]//2+spaces[gn][0]
                        seen.add(id(a))
    gf.prepare_master(f,strength)
    # Adjust the last tone mark in a few Black Vietnamese stacks.
    for name,profile in ACCENT_PROFILES[str(w)].items():
        g=gly[name]
        assert g.isComposite()
        for idx,dx,dy in profile:
            comp=g.components[idx];comp.x+=dx;comp.y+=dy
        g.recalcBounds(gly)
    return f

def middle_roundness(w,lo,hi):
    # A compatible 60% master for the rotated ends only. Every other
    # outline is sampled from the prior linear roundness interpolation.
    out=deepcopy(lo); desired=redesign(w,60)
    g=out['glyf']; left=lo['glyf']; right=hi['glyf']; target=desired['glyf']
    interp=lambda a,b:round(a+(b-a)*.60)
    for n in out.getGlyphOrder():
        q=g[n];a=left[n];b=right[n]
        if n.removesuffix('.lf') in set(DIAGONAL_ENDS)|set(CURVE_ENDS):
            g[n]=deepcopy(target[n]);continue
        if q.isComposite():
            for c,ca,cb in zip(q.components,a.components,b.components):
                assert c.glyphName==ca.glyphName==cb.glyphName
                c.x=interp(ca.x,cb.x);c.y=interp(ca.y,cb.y)
        elif q.numberOfContours>0:
            assert len(a.coordinates)==len(b.coordinates),(w,n)
            q.coordinates=GlyphCoordinates([(interp(x,X),interp(y,Y)) for (x,y),(X,Y) in zip(a.coordinates,b.coordinates)])
    for n in out.getGlyphOrder():
        q=g[n]
        if q.numberOfContours:
            q.recalcBounds(g);out['hmtx'][n]=(out['hmtx'][n][0],q.xMin)
    return out

def make_designspace():
    ds=DesignSpaceDocument()
    for tag,name,mi,df,ma in [('wght','Weight',200,400,800),('ROND','Roundness',0,0,100)]:
        ax=AxisDescriptor();ax.tag=tag;ax.name=name;ax.minimum=mi;ax.default=df;ax.maximum=ma;ds.addAxis(ax)
    for w in (200,300,400,750,800):
        lo=redesign(w,0);hi=redesign(w,100)
        for r,master in [(0,lo),(60,middle_roundness(w,lo,hi)),(100,hi)]:
            s=SourceDescriptor();s.name=f'W{w}-R{r}';s.location={'Weight':w,'Roundness':r}
            s.familyName='Bubblgum Sans';s.styleName=s.name
            s.font=master; ds.addSource(s)
    for w,style in gf.WEIGHTS:
        s=InstanceDescriptor();s.name=style;s.familyName='Bubblgum Sans';s.styleName=style;s.postScriptFontName='BubblgumSans-'+style
        s.location={'Weight':w,'Roundness':0};ds.addInstance(s)
    return ds

def main():
    ds=make_designspace()
    mid_space=copy(ds);ds.sources=[s for s in ds.sources if s.location['Roundness']!=60]
    vf,_,_=build(ds)
    vm,_,_=build(mid_space,exclude=['HVAR','MVAR','STAT','GSUB','GPOS','avar','VVAR'])
    for n in vf.getGlyphOrder():
        if n.removesuffix('.lf') in set(DIAGONAL_ENDS)|set(CURVE_ENDS):
            vf['gvar'].variations[n]=vm['gvar'].variations[n]
    gf.finish(vf); vf.save(DEST)

if __name__=='__main__': main()
