"""Corner coverage for roundness, organized by shared character design."""
from math import hypot
CAP_ENDS={
 'quotesingle':{0:[1,3]},'quoteleft':{0:[1,3]},'quotedbl':{0:[1,3],1:[1,3]},
 'bar':{0:[1,3]},'brokenbar':{0:[1,3],1:[1,3]},
 'backslash':{0:[1,3]},'fraction':{0:[1,3]},
 'equal':{0:[0,2],1:[0,2]},'plusminus':{0:[2,5,8,11],1:[0,2]},
 'underscore':{0:[0,2]},'endash':{0:[0,2]},'emdash':{0:[0,2]},'figuredash':{0:[0,2]},
 'percent':{0:[1,3]},'divide':{0:[0,1,2,3],1:[0,2],2:[0,1,2,3]},
 'multiply':{0:[0,3,6,9]},'asciitilde':{0:[14,29]},
 'thorn':{0:[1,18]},'ae':{0:[30]},'oe':{0:[27]},
 'eth':{0:[15,20,24]},'Euro':{0:[5,14,23,32,41,50]},
 'sterling':{0:[4,15,26,30]},'yen':{0:[2,7,10,13,16,21,24]},
 'dollar':{0:[0,6,20,26]},'cent':{0:[10,15,23,28]},
 'numbersign':{0:[2,6,9,13,16,20,23,27]},
}
ELBOWS={
 'e':{0:{13:.41},1:{0:.11,1:.13}},
 'ae':{0:{22:.39,23:.10},2:{0:.12,1:.12}}, 'oe':{0:{19:.39,20:.10},2:{0:.12,1:.12}},
 'A':{0:{5:.13,6:.13},1:{0:.12,1:.12,2:.09}}, 'B':{0:{9:.21},1:{0:.12,10:.12},2:{0:.12,8:.12}},
 'D':{1:{0:.13,10:.13}}, 'E':{0:{4:.19,5:.15,8:.15,9:.19}},
 'F':{0:{4:.16,5:.15,8:.15}},'G':{0:{27:.14,30:.35,31:.46,32:.33,33:.10}},
 'H':{0:{3:.16,4:.16,9:.16,10:.16}},'L':{0:{3:.19}},
 'M':{0:{3:.15,8:.11,9:.31,10:.11}}, 'N':{0:{3:.13,8:.13}},
 'P':{0:{9:.18},1:{0:.13,8:.13}}, 'Q':{0:{4:.14,22:.14}},
 'R':{0:{9:.15,12:.11,13:.13},1:{0:.13,9:.13}},
 'T':{0:{1:.18,6:.18}},'V':{0:{3:.16}},'W':{0:{3:.16,6:.16,11:.16}},
 'X':{0:{1:.15,4:.16,7:.15,10:.16}},'Y':{0:{1:.14,4:.18,7:.14}},
 'Z':{0:{2:.15,7:.18}},
 'one':{0:{1:.15,4:.25}},'two':{0:{30:.16}},'three':{0:{41:.13}},
 'four':{0:{1:.13,4:.25,5:.29,6:.15,9:.15},1:{0:.09,1:.10,2:.08}},
 'five':{0:{20:.26,21:.25,22:.24,25:.15,26:.13}},
 'seven':{0:{1:.10,4:.29}},'eight':{0:{6:.15,20:.15}},
 
 'bracketleft':{0:{0:.35,5:.14,4:.14,1:.35}},
 'bracketright':{0:{2:.14,3:.14,6:.35,7:.35}},
 'ampersand':{0:{18:.28,19:.28,29:.13,30:.28,31:.28,32:.12,33:.28,34:.28,35:.12}},
 'less':{0:{0:.29,1:.29,2:.29,3:.29,4:.27,5:.11,6:.27}},
 'greater':{0:{0:.29,1:.27,2:.11,3:.27,4:.29,5:.29,6:.29}},
 'plus':{0:{1:.13,4:.13,7:.13,10:.13}},'multiply':{0:{2:.11,5:.11,8:.11,11:.11}},
 'sterling':{0:{0:.20,1:.16}},
 'at':{0:{37:.10,38:.24,39:.24,68:.24,69:.24}},
}
# These simple visible symbols weren't built from letter components.
# Apply modest fillets to their convex corners, not their functional
# diagonal or acute arrowheads. Accents/combining marks stay intact.
SYMBOLS={'asciicircum','asterisk','braceleft','braceright','copyright','registered','logicalnot',
         'perthousand','notequal','lessequal','greaterequal','section','paragraph',
         'degree','trademark','plusminus','lozenge','dagger','daggerdbl',
         'approxequal','radical','partialdiff','integral','infinity'}
EXTENDED={'AE','OE','Eth','Thorn','Dcroat','dcroat','Lslash','lslash','Oslash','oslash',
          'hbar','eng','Eng','Tbar','tbar','germandbls','uni1E9E','uni023A',
          'uni026C','uni0192','uni0247','uni20A6','uni20B1','uni20A9','uni20A1'}

def auto_outer(raw,q,used,glyph,contour):
    if glyph not in SYMBOLS and glyph not in EXTENDED:return {}
    found={};n=len(raw)
    for i,(x,y) in enumerate(raw):
        if i in used or not q[i]&1:continue
        a=raw[i-1];b=raw[(i+1)%n]
        u=(a[0]-x,a[1]-y);v=(b[0]-x,b[1]-y);U=hypot(*u);V=hypot(*v)
        if min(U,V)<18:continue
        cross=(u[0]*v[1]-u[1]*v[0])/(U*V)
        dot=(u[0]*v[0]+u[1]*v[1])/(U*V)
        if cross>.64 and -.65<dot<.62:found[i]=.22
    return found
