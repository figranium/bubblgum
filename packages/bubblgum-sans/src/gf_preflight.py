"""Standards cleanup applied to each compatible Bubblgum outline master."""
from math import sin, cos, pi
from pathlib import Path
from fontTools.misc.transform import Transform, Identity
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import newTable
from fontTools.ttLib.tables._g_l_y_f import GlyphComponent, GlyphCoordinates, Glyph
from fontTools.ttLib.tables.ttProgram import Program
from array import array
from fontTools.otlLib.builder import buildStatTable
from fontTools.varLib import models

WEIGHTS=[(200,"ExtraLight"),(300,"Light"),(400,"Regular"),(500,"Medium"),
         (600,"SemiBold"),(700,"Bold"),(800,"ExtraBold")]
LICENSE_URL="https://openfontlicense.org"
LICENSE_STRING=f"This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: {LICENSE_URL}"

def add(f,n,g,aw):
    order=f.getGlyphOrder()[:]
    f['glyf'][n]=g;g.recalcBounds(f['glyf'])
    f['hmtx'][n]=(aw,getattr(g,'xMin',0))
    f.setGlyphOrder(order+[n])

def component(f,name,transform):
    p=TTGlyphPen(f.getGlyphSet());p.addComponent(name,transform);return p.glyph()

def cmap(f,cp,n):
    for t in f['cmap'].tables:
        if t.isUnicode():t.cmap[cp]=n

def circle(p,cx,cy,r):
    count=8
    def point(a,r=r):return (round(cx+r*cos(a)),round(cy+r*sin(a)))
    p.moveTo(point(0))
    for i in range(count):
        a=-2*pi*i/count;b=-2*pi*(i+1)/count
        p.qCurveTo(point((a+b)/2,r/cos((b-a)/2)),point(b))
    p.closePath()

def ramshorn(f,name,sx,sy):
    # Original geometric construction: a closed loop, diagonal cross, and two hooked ends.
    p=TTGlyphPen(None)
    def pt(v):return (round(v[0]*sx),round(v[1]*sy))
    def m(a):p.moveTo(pt(a))
    def l(a):p.lineTo(pt(a))
    def q(*a):p.qCurveTo(*(pt(v) for v in a))
    m((55,484));q((85,525),(134,499));q((184,478),(226,410));l((282,331))
    l((341,410));q((386,478),(434,499));q((485,523),(510,482))
    q((533,450),(508,429));q((489,416),(471,439));q((452,456),(411,411))
    l((328,278));l((388,193));q((431,128),(400,60));q((365,-8),(284,-8))
    q((200,-8),(164,60));q((131,128),(175,193));l((236,278));l((152,411))
    q((111,456),(91,439));q((70,418),(53,432));q((29,451),(55,484));p.closePath()
    m((282,223));l((235,153));q((207,108),(232,74));q((249,53),(284,53))
    q((319,53),(337,74));q((360,109),(331,153));l((282,223));p.closePath()
    add(f,name,p.glyph(),round(565*sx))

def horizontal(p,x0,x1,y0,y1):
    p.moveTo((x0,y0));p.lineTo((x0,y1));p.lineTo((x1,y1));p.lineTo((x1,y0));p.closePath()

def add_latin_extensions(f):
    ramshorn(f,'uni0264',1,1)
    ramshorn(f,'uniA7CB',1.14,1.30)
    cmap(f,0x0264,'uni0264');cmap(f,0xa7cb,'uniA7CB')
    for cp,parent,x0,x1,y in [(0xa7c7,'D',48,459,331),(0xa7c8,'d',78,485,251)]:
        car=f'overlay{cp:X}'
        p=TTGlyphPen(None);horizontal(p,x0,x1,y-32,y+32)
        add(f,car,p.glyph(),f['hmtx'][parent][0])
        p=TTGlyphPen(f.getGlyphSet())
        p.addComponent(parent,(1,0,0,1,0,0));p.addComponent(car,(1,0,0,1,0,0))
        name=f'uni{cp:04X}'
        add(f,name,p.glyph(),f['hmtx'][parent][0]);cmap(f,cp,name)
    p=TTGlyphPen(None);horizontal(p,-226,226,-103,-53)
    add(f,'uni035F',p.glyph(),0);cmap(f,0x035f,'uni035F')

def add_coverage(f):
    # Format characters remain zero-width. Dotted circle gives isolated marks a base.
    cmap(f,0x2028,'uni200B');cmap(f,0x2029,'uni200B')
    p=TTGlyphPen(None)
    for i in range(12):
        a=2*pi*i/12
        circle(p,290+214*cos(a),250+214*sin(a),19)
    add(f,'uni25CC',p.glyph(),580);cmap(f,0x25cc,'uni25CC')
    p=TTGlyphPen(f.getGlyphSet())
    p.addComponent('uni019B',(1.11,0,0,.94,0,0))
    add(f,'uniA7DC',p.glyph(),666);cmap(f,0xa7dc,'uniA7DC')
    add_latin_extensions(f)

def glyph_pen(f,gn):
    gly=f['glyf']; coords=[];flags=[];ends=[]
    def visit(n,transform):
        g=gly[n]
        if g.isComposite():
            for c in g.components:
                name,tr=c.getComponentInfo();visit(name,transform.transform(Transform(*tr)))
            return
        if not g.numberOfContours:return
        x,ep,z=g.getCoordinates(gly)
        reflect=transform.xx*transform.yy-transform.xy*transform.yx<0
        start=0
        for end in ep:
            pts=list(zip(x[start:end+1],z[start:end+1]))
            if reflect:pts=pts[::-1]
            for pt,flag in pts:
                y=transform.transformPoint(pt);coords.append(tuple(round(v) for v in y));flags.append(flag&1)
            ends.append(len(coords)-1);start=end+1
    visit(gn,Identity)
    result=Glyph();result.numberOfContours=len(ends);result.coordinates=GlyphCoordinates(coords)
    result.endPtsOfContours=ends;result.flags=array('B',flags)
    result.program=Program();result.program.fromBytecode([])
    return result

def normalized_components(f):
    gly=f['glyf']; order=f.getGlyphOrder()
    def flat(n,transform=Identity):
        g=gly[n]
        if not g.isComposite():return [(n,transform)]
        out=[]
        for c in g.components:
            cn,a=c.getComponentInfo()
            out+=flat(cn,transform.transform(Transform(*a)))
        return out
    for n in order:
        g=gly[n]
        if not g.isComposite():continue
        leaves=flat(n)
        if any(tr[:4]!=(1,0,0,1) for _,tr in leaves):
            gly[n]=glyph_pen(f,n)
            continue
        cs=[]
        for cn,tr in leaves:
            c=GlyphComponent();c.glyphName=cn;c.x=round(tr.dx);c.y=round(tr.dy);c.flags=0;cs.append(c)
        g.components=cs
    for n in order:
        g=gly[n]
        if g.numberOfContours:
            g.recalcBounds(gly)
            f['hmtx'][n]=(f['hmtx'][n][0],g.xMin)

def prepare_master(f, strength):
    # Optional small caps were incomplete upstream; avoid advertising partial support.
    t=f['GSUB'].table
    rows=t.FeatureList.FeatureRecord
    keep=[i for i,r in enumerate(rows) if r.FeatureTag not in {'smcp','c2sc'}]
    mapping={k:i for i,k in enumerate(keep)}
    t.FeatureList.FeatureRecord=[rows[k] for k in keep]
    t.FeatureList.FeatureCount=len(keep)
    for sr in t.ScriptList.ScriptRecord:
        langs=[x.LangSys for x in sr.Script.LangSysRecord]
        if sr.Script.DefaultLangSys is not None:langs.append(sr.Script.DefaultLangSys)
        for l in langs:
            l.FeatureIndex=[mapping[k] for k in l.FeatureIndex if k in mapping]
            l.FeatureCount=len(l.FeatureIndex)
            l.ReqFeatureIndex=mapping.get(l.ReqFeatureIndex,0xffff)
    name=f['name']; name.removeNames(nameID=16); name.removeNames(nameID=17)
    for plat,encoding,lang in [(3,1,0x409),(1,0,0)]:
        name.setName(LICENSE_STRING,13,plat,encoding,lang)
        name.setName(LICENSE_URL,14,plat,encoding,lang)
    os2=f['OS/2'];hhea=f['hhea']
    os2.fsType=0
    os2.fsSelection|=0x80 # Use typographic vertical metrics.
    os2.fsSelection|=0x100 # The family/style names already follow weight-width-slope grouping.
    hhea.ascent=os2.sTypoAscender=920
    hhea.descent=os2.sTypoDescender=-280
    hhea.lineGap=os2.sTypoLineGap=0
    os2.usWinAscent=1150;os2.usWinDescent=500
    meta=newTable('meta');meta.data={'dlng':'Latn','slng':'Latn'};f['meta']=meta
    gasp=newTable('gasp');gasp.version=1;gasp.gaspRange={65535:0x0f};f['gasp']=gasp
    normalized_components(f)

def finish(f):
    labels=Path('overlap_glyphs.txt')
    if labels.exists():
        for n in labels.read_text().splitlines():
            g=f['glyf'][n]
            if g.isComposite():g.components[0].flags|=0x400
            elif g.numberOfContours>0:g.flags[0]|=0x40
    axes=[dict(tag='wght',name='Weight',ordering=0,values=[
        dict(value=w,name=n,**({'flags':2,'linkedValue':700} if w==400 else {})) for w,n in WEIGHTS]),
        dict(tag='ROND',name='Roundness',ordering=1,values=[dict(value=0,name='Default',flags=2)])]
    buildStatTable(f,axes,elidedFallbackName='Regular')
    if 'avar' not in f:
        av=newTable('avar')
        av.majorVersion=1;av.minorVersion=0
        av.segments={a.axisTag:{-1.0:-1.0,0.0:0.0,1.0:1.0} for a in f['fvar'].axes}
        f['avar']=av

def anchor(x,y):
    from fontTools.ttLib.tables import otTables
    a=otTables.Anchor();a.Format=1;a.XCoordinate=x;a.YCoordinate=y
    return a

def update_records(f,cov,array,key,rec,countkey):
    attr={'BaseCount':'BaseRecord','MarkCount':'MarkRecord','Mark2Count':'Mark2Record'}[countkey]
    records=dict(zip(cov.glyphs,getattr(array,attr)));records[key]=rec
    order=sorted(records,key=f.getGlyphID);cov.glyphs=order
    setattr(array,attr,[records[n] for n in order]);setattr(array,countkey,len(order))

def augment_marks(f):
    from fontTools.ttLib.tables import otTables as ot
    site=f['GPOS'].table.LookupList.Lookup[1].SubTable[0]
    mkmk=f['GPOS'].table.LookupList.Lookup[4].SubTable[0]
    def base(n,values):
        if n in site.BaseCoverage.glyphs:
            rec=site.BaseArray.BaseRecord[site.BaseCoverage.glyphs.index(n)]
        else:
            rec=ot.BaseRecord();rec.BaseAnchor=[None]*site.ClassCount
        for cls,x,y in values:rec.BaseAnchor[cls]=anchor(x,y)
        update_records(f,site.BaseCoverage,site.BaseArray,n,rec,'BaseCount')
    def mark(n,cls,x,y,st=site):
        rec=ot.MarkRecord();rec.Class=cls;rec.MarkAnchor=anchor(x,y)
        cv,ar=(st.MarkCoverage,st.MarkArray) if st==site else (st.Mark1Coverage,st.Mark1Array)
        update_records(f,cv,ar,n,rec,'MarkCount')
    def add_pair(name,parts,advance):
        pen=TTGlyphPen(f.getGlyphSet())
        for ng,dx,dy in parts:pen.addComponent(ng,(1,0,0,1,dx,dy))
        add(f,name,pen.glyph(),advance)
    add_pair('uni1ECB.dotless',[('dotlessi',0,0),('dotbelowcomb',59,0)],205)
    add_pair('iogonek.dotless',[('dotlessi',0,0),('uni0328',-33,-2)],205)
    add_pair('uni01F0',[('uni0237',0,0),('uni030C',-39,0)],205);cmap(f,0x01f0,'uni01F0')
    for cp,origin in {0x2071:'i',0x1d43:'a',0x1d58:'u',0x1da4:'uni0268',0x1d53:'uni0254',
                      0x1d49:'e',0x1db6:'uni0289',0x1d52:'o',0x1d4b:'uni025B',0x02b8:'y',0x02c1:'uni0295'}.items():
        if origin not in f['glyf']:continue
        n=f'uni{cp:04X}';g=component(f,origin,(.66,0,0,.66,0,505))
        add(f,n,g,round(f['hmtx'][origin][0]*.66));cmap(f,cp,n)
    mark('uni1DC6',0,58,500)
    mark('uni1DC6',0,58,500,mkmk)
    mark('uni032F',1,119,0)
    mark('uni0332',1,300,0)
    site.ClassCount+=1
    for record in site.BaseArray.BaseRecord:record.BaseAnchor.append(None)
    mark('uni035F',5,0,0)
    for ch in 'tThH':
        base(ch,[(5,f['hmtx'][ch][0]-6,-12)])
    base('uni25CC',[(5,290,0)])
    base('uni0264',[(0,282,510),(1,282,0)])
    base('uniA7CB',[(0,322,665),(1,322,0)])
    # Combine an upper tone mark with the lower tilde in decomposed sequences.
    rec=ot.Mark2Record();rec.Mark2Anchor=[anchor(157,500)]
    update_records(f,mkmk.Mark2Coverage,mkmk.Mark2Array,'uni0330',rec,'Mark2Count')
    markset=f['GDEF'].table.MarkGlyphSetsDef.Coverage[f['GPOS'].table.LookupList.Lookup[4].MarkFilteringSet]
    markset.glyphs=sorted(set(markset.glyphs+['uni0330','uni1DC6']),key=f.getGlyphID)
    base('oe',[(0,485,508),(1,485,0)])
    base('uni25CC',[(0,290,505),(1,290,-4),(2,482,480),(3,440,-4),(4,290,250)])
    base('uni1ECB.dotless',[(0,103,500),(1,104,-151)])
    base('iogonek.dotless',[(0,103,500),(1,103,-140)])
    f['GDEF'].table.GlyphClassDef.classDefs.update({n:1 for n in ['uni25CC','uni1ECB.dotless','iogonek.dotless','uni01F0','uni0264','uniA7CB','uniA7C7','uniA7C8']})
    # Missing marks had source outlines but weren't assigned GPOS attachment classes.
    f['GDEF'].table.GlyphClassDef.classDefs.update({n:3 for n in ['uni1DC6','uni032F','uni0332','uni035F']})

def softdot_lookup(f):
    from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
    from fontTools.ttLib import TTFont
    from fontTools.ttLib.tables import otTables
    feeder=TTFont();feeder.setGlyphOrder(f.getGlyphOrder())
    marks='acutecomb gravecomb uni0302 uni0304 uni0306 uni0308 uni030C uni030B uni030F tildecomb uni1DC5 uni1DC6 uni1DC7'
    addOpenTypeFeaturesFromString(feeder,f'''@TOP=[{marks}];
      feature ccmp {{ sub i' @TOP by dotlessi; sub i' uni0330 @TOP by dotlessi; sub j' @TOP by uni0237;
      sub uni1ECB' @TOP by uni1ECB.dotless; sub iogonek' @TOP by iogonek.dotless; }} ccmp;''')
    src=feeder['GSUB'].table; dst=f['GSUB'].table; offset=len(dst.LookupList.Lookup)
    seen=set()
    def shift(node):
        if id(node) in seen:return
        seen.add(id(node))
        if isinstance(node,otTables.SubstLookupRecord):node.LookupListIndex+=offset
        elif isinstance(node,(list,tuple)):
            for x in node:shift(x)
        elif hasattr(node,'__dict__'):
            for x in vars(node).values():shift(x)
    for lookup in src.LookupList.Lookup:shift(lookup)
    dst.LookupList.Lookup.extend(src.LookupList.Lookup)
    dst.LookupList.LookupCount=len(dst.LookupList.Lookup)
    indexes=[offset+i for i in src.FeatureList.FeatureRecord[0].Feature.LookupListIndex]
    for row in dst.FeatureList.FeatureRecord:
        if row.FeatureTag=='ccmp':
            row.Feature.LookupListIndex+=indexes
            row.Feature.LookupCount=len(row.Feature.LookupListIndex)
