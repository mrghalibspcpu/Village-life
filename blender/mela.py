"""1.0.3: the big mela (wheel, carousel, boat swing, well of death, circus tent, food carts), masjid and madrasa things, farm things."""
from prims import *
import shutil,sys
WD=(.75,.62,.5);DK=(.5,.40,.33);RED=(.72,.10,.08);IRON=(.17,.16,.16);BRASS=(.80,.60,.24);ROPE=(.72,.6,.42);SIL=(.62,.63,.66);WHT=(.95,.92,.82);GRN=(.08,.42,.26);BLU=(.10,.30,.58);YEL=(.95,.70,.10);PNK=(.84,.20,.46)
P6=[RED,YEL,GRN,PNK,BLU,(.93,.42,.10)]
pk=Pack();MO={};PI=np.pi
def model(n): m=Model(n);MO[n]=m;return m
_add=Model.add
def add_(self,mat,mesh,col=(1,1,1),**k): # painted wood is a coat of paint, not dark grain
    if mat=='wood' and ((max(col)-min(col))/max(col)>.62 or min(col)>.78): mat='plaster';col=tuple(min(1,c*1.12+.02) for c in col)
    return _add(self,mat,mesh,col,**k)
Model.add=add_
def ring(r,t,n=20,k=6,y=0): return out2(grid(np.array([[[(r+t*np.cos(b))*np.cos(a),y+t*np.sin(b),(r+t*np.cos(b))*np.sin(a)] for b in np.linspace(0,2*PI,k,endpoint=False)] for a in np.linspace(0,2*PI,n+1)]),True),r)
def out2(m,r):
    c=m.V.copy();h=np.hypot(c[:,0],c[:,2])[:,None]+1e-9;c=np.stack([m.V[:,0]/h[:,0]*r,0*h[:,0],m.V[:,2]/h[:,0]*r],1)
    if (normals(m)*(m.V-c)).sum()<0:m.F=m.F[:,::-1]
    return m
def ringx(r,t,n=28,k=6): m=ring(r,t,n,k);return m.rot('z',90)   # in the y-z plane
def bulbs(m,P,c=(1,.85,.45),r=.045):
    for p in P: m.add('glow',lathe([(0,-r),(r,0),(0,r)],5,p),c,noise=0)
# ---------------- aasmani jhoola (big wheel), hub 7.2 m, radius 6
R=6.0;H=7.2
m=model('jhoola_stand')
for s in(-1.15,1.15):
    for z in(-3.4,3.4): m.add('metal',bar((s*1.25,0,z),(s,H,0),.17,.17),(.16,.32,.52))
    for y,f in((2.2,.70),(4.6,.36)): m.add('metal',bar((s*(1+.25*f),y,-3.4*f),(s*(1+.25*f),y,3.4*f),.09),(.70,.16,.12))
    m.coll(s*1.25-.15,0,-3.5,s*1.25+.15,2,-3.2);m.coll(s*1.25-.15,0,3.2,s*1.25+.15,2,3.5)
m.add('metal',cyl((-1.4,H,0),(1.4,H,0),.13,n=12),IRON);m.add('wood',box(-1.5,0,-1.3,1.5,.45,1.3),(.62,.22,.14),uvs=1);m.add('wood',box(-1.5,0,1.3,1.5,.22,1.75),(.70,.5,.3),uvs=1)
m.coll(-1.5,0,-1.3,1.5,.45,1.3);m.coll(-1.5,0,1.3,1.5,.22,1.75)
for x in np.linspace(-4.4,4.4,9):
    for z in(-4.6,4.6):
        if z>0 and abs(x)<1.3: continue
        m.add('wood',bar((x,0,z),(x,.95,z),.06),P6[int(x*3)%6]);
for z in(-4.6,):m.add('wood',bar((-4.4,.85,z),(4.4,.85,z),.05),WHT);m.coll(-4.4,0,z-.05,4.4,.95,z+.05)
for s in(-1,1):m.add('wood',bar((s*1.4,.85,4.6),(s*4.4,.85,4.6),.05),WHT);m.coll(min(s*1.4,s*4.4),0,4.55,max(s*1.4,s*4.4),.95,4.65);m.add('wood',bar((s*4.4,.85,-4.6),(s*4.4,.85,4.6),.05),WHT);m.coll(s*4.4-.05,0,-4.6,s*4.4+.05,.95,4.6)
m=model('jhoola_ghera')
for s in(-.78,.78):
    for i in range(10):
        a=i*PI/5;m.add('metal',bar((s,.2*np.cos(a),.2*np.sin(a)),(s,R*np.cos(a),R*np.sin(a)),.07,.05),P6[i%6]);b=a+PI/5
        m.add('metal',bar((s,R*np.cos(a),R*np.sin(a)),(s,R*np.cos(b),R*np.sin(b)),.07,.05),WHT if i%2 else RED);m.add('metal',bar((s,3.4*np.cos(a),3.4*np.sin(a)),(s,3.4*np.cos(b),3.4*np.sin(b)),.05,.04),YEL)
    bulbs(m,[(s*1.07,q*np.cos(i*PI/5+o),q*np.sin(i*PI/5+o)) for i in range(10) for q,o in((R*.985,PI/10),(3.4,0),(4.7,0))],r=.06)
    m.add('metal',lathe([(0,-.1),(.5,-.1),(.5,.1),(0,.1)],14).rot('z',90).move(s,0,0),RED)
for i in range(10): a=i*PI/5;m.add('metal',cyl((-.8,R*np.cos(a),R*np.sin(a)),(.8,R*np.cos(a),R*np.sin(a)),.035,n=6),IRON)
for k,(c,d) in enumerate(((RED,YEL),(BLU,WHT))):
    m=model('jhoola_dabba%d'%k)   # hangs from y=0; seat at -1.35, floor at -1.8
    for x in(-.62,.62): m.add('metal',tube([(x,0,0),(x,-.45,-.42),(x,-.95,-.46)],.018,5),IRON);m.add('metal',tube([(x,0,0),(x,-.45,.42),(x,-.95,.46)],.018,5),IRON)
    m.add('wood',box(-.66,-1.82,-.5,.66,-1.77,.5),DK);m.add('wood',box(-.66,-1.40,-.5,.66,-1.35,-.12),d)
    m.add('wood',box(-.68,-1.82,-.52,.68,-.90,-.47),c);m.add('wood',box(-.68,-1.82,.47,.68,-1.15,.52),c)
    for x in(-.68,.63): m.add('wood',box(x,-1.82,-.5,x+.05,-1.1,.5),d)
    m.add('cloth',sheet(np.array([[[x,-.02-.22*abs(z)*1.6+.03*np.cos(x*9),z] for z in np.linspace(-.6,.6,5)] for x in np.linspace(-.72,.72,5)])),c)
# ---------------- chakkar (carousel)
m=model('chakkar_base');m.add('wood',lathe([(3.5,0),(3.5,.28),(3.3,.30),(0,.30)],28),(.66,.26,.16),uvs=1);m.add('metal',cyl((0,.3,0),(0,3.9,0),.16,n=12),(.9,.75,.3))
for i in range(14): a=i*PI/7;m.coll(3.1*np.cos(a)-.7,0,3.1*np.sin(a)-.7,3.1*np.cos(a)+.7,.30,3.1*np.sin(a)+.7)
m.coll(-2.7,0,-2.7,2.7,.30,2.7);m.coll(-.35,0,-.35,.35,2.5,.35)
m=model('chakkar_top');m.add('wood',lathe([(3.25,.30),(3.25,.36),(0,.361)],28),(.80,.62,.38),uvs=1)
for i in range(16):
    a0=i*PI/8;a1=a0+PI/8;G=np.array([[[r*np.cos(a),y,r*np.sin(a)] for a in np.linspace(a0,a1,3)] for r,y in((3.55,2.95),(2.6,3.18),(1.4,3.52),(.15,4.1))]);m.add('cloth',sheet(G),P6[i%2*4] if i%2 else WHT)
    m.add('cloth',sheet(np.array([[[3.55*np.cos(a),2.95-v*(.2+.1*np.sin((a-a0)*8)),3.55*np.sin(a)] for a in np.linspace(a0,a1,5)] for v in(0,1)])),YEL if i%2 else RED)
bulbs(m,[(3.5*np.cos(i*PI/12),3.0,3.5*np.sin(i*PI/12)) for i in range(24)],r=.055)
for i in range(8):
    a=i*PI/4;m.add('metal',cyl((2.5*np.cos(a),.35,2.5*np.sin(a)),(2.5*np.cos(a),3.2,2.5*np.sin(a)),.028,n=6),BRASS)
m.add('wood',lathe([(.5,.36),(.62,.5),(.42,1.1),(.55,1.8),(.40,2.4),(.6,3.3)],12),(.75,.15,.12))
for k,c in enumerate((WHT,(.28,.16,.10),(.93,.74,.36))):
    m=model('lakri_ghora%d'%k)   # wooden horse, saddle at y .95, faces +z
    b=tube([(0,.78,-.42),(0,.80,-.15),(0,.78,.15),(0,.84,.36)],[.13,.17,.16,.13],9);m.add('wood',b,c)
    m.add('wood',tube([(0,.86,.34),(0,1.12,.50),(0,1.26,.56)],[.12,.085,.075],8),c);m.add('wood',tube([(0,1.27,.54),(0,1.20,.70),(0,1.12,.82)],[.085,.07,.05],7),c)
    for x in(-.04,.04): m.add('wood',cyl((x,1.32,.52),(x*1.2,1.42,.53),.022,.006,6),c)
    for x,z,q in((-.09,.32,.62),(.09,.32,.44),(-.1,-.40,-.62),(.1,-.40,-.46)): m.add('wood',tube([(x,.74,z),(x,.50,(z+q)/2+.03),(x,.24,q)],[.06,.04,.032],6),c);m.add('wood',cyl((x,.18,q),(x,.25,q),.045,n=6),IRON)
    m.add('cloth',tube([(0,.84,-.54),(0,.72,-.70),(0,.45,-.70)],[.03,.055,.02],5),YEL);m.add('cloth',lathe([(0,0),(.19,.0),(.20,.05),(0,.07)],10).scale(.95,1,1.3).move(0,.93,-.05),RED if k!=0 else BLU)
    m.add('cloth',sheet(np.array([[[.175*np.sin(t),.80+.175*np.cos(t),z] for t in np.linspace(-1.9,1.9,9)] for z in(-.28,.18)])),P6[k+2]);m.add('metal',tube([(0,1.0,.42),(0,1.05,.46)],.10,8),YEL)
    m.add('metal',cyl((0,.95,.16),(0,2.2,.16),.02,n=6),BRASS)
# ---------------- kashti jhoola (boat swing), pivot 4.6
m=model('kashti_stand')
for x in(-1.25,1.25):
    for z in(-1.9,1.9): m.add('metal',bar((x,0,z),(x,4.7,0),.14),(.62,.14,.10));m.coll(x-.1,0,z-.12,x+.1,2.2,z+.12)
    m.add('metal',bar((x,1.6,-1.25),(x,1.6,1.25),.07),YEL)
m.add('metal',cyl((-1.4,4.65,0),(1.4,4.65,0),.09),IRON);bulbs(m,[(x,4.9,0) for x in np.linspace(-1.2,1.2,7)],r=.06)
m=model('kashti')  # origin at the pivot, keel at -3.9
U=np.linspace(-1,1,15)
def hull(v): return np.array([[(v*.78*(1-.72*abs(u)**2.6)),-3.72+.95*abs(u)**2.4+(0 if v==0 else .62+.35*abs(u)**2),u*2.35*(1 if v==0 else 1.10)] for u in U])
for s in(-1,1):
    a=hull(0);b=hull(s);md=(a+b)/2+np.array([s*.20,-.10,0])*(1-U[:,None]**2);m.add('wood',sheet(np.array([a,md,b])),(.12,.36,.62),uvs=1);m.add('wood',tube(b,.045,6),YEL)
m.add('wood',sheet(np.array([[[x*(1-.6*abs(u)**2.4),-3.52+.7*abs(u)**2.4,u*2.1] for x in(-.5,.5)] for u in U])),(.7,.5,.32),uvs=1)
for z in(-1.35,-.45,.45,1.35): y=-3.52+.7*abs(z/2.1)**2.4;m.add('wood',box(-.62,y+.38,z-.16,.62,y+.43,z+.16),RED)
for x in(-.95,.95):
    for z in(-1.3,1.3): m.add('metal',cyl((x,0,0),(x*.78,-2.95,z),.03,n=6),IRON)
for s in(-1,1): m.add('wood',tube([(0,-2.62,s*2.45),(0,-2.15,s*2.75),(0,-1.85,s*2.62)],[.11,.09,.03],7),YEL)
# ---------------- maut ka kuan
RI=3.7;TY=4.4;N=28
m=model('maut_kuan')
def pl(a,r,y): return (r*np.sin(a),y,r*np.cos(a))
for i in range(N*2):
    a0=i*PI/N;a1=a0+PI/N*.97;c=(.62+.12*(i%3)/2,.46+.10*((i*7)%3)/2,.32);q=grid(np.array([[pl(a,RI-.45*(1-y/TY)**2,y) for a in(a0,a1)] for y in np.linspace(.0,TY+.35,7)]));k=grid(np.array([[pl(a,RI+.07,y) for a in(a0,a1)] for y in(0,TY+.35)]))
    if (normals(q)*q.V*[1,0,1]).sum()>0:q.F=q.F[:,::-1]
    if (normals(k)*k.V*[1,0,1]).sum()<0:k.F=k.F[:,::-1]
    m.add('wood',q,c,uvs=.8);m.add('plaster',k,[(.16,.42,.52),(.86,.60,.16),(.70,.16,.14),(.88,.84,.74)][i//4%4],uvs=.8)
m.add('cloth',ring(RI-.02,.05,56,5,TY+.35),RED);m.add('cloth',ring(RI-.03,.045,56,5,2.6),WHT)
for i in range(N):
    a0=i*2*PI/N;a1=a0+2*PI/N;d=grid(np.array([[pl(a,r,TY) for a in(a0,a1)] for r in(RI+.05,5.2)]));
    if normals(d)[:,1].sum()<0:d.F=d.F[:,::-1]
    m.add('wood',d,(.70,.54,.40),uvs=1);u=d.copy();u.V=u.V-[0,.1,0];u.F=u.F[:,::-1];m.add('wood',u,DK,uvs=1)
    am=(a0+a1)/2;p=pl(am,(RI+5.2)/2,0);m.coll(p[0]-.72,TY-.15,p[2]-.72,p[0]+.72,TY,p[2]+.72)
    w=pl(am,RI,0);m.coll(w[0]-.30,0,w[2]-.30,w[0]+.30,TY+.95,w[2]+.30)
    if i%2==0: m.add('wood',cyl(pl(a0,5.1,0),pl(a0,5.1,TY+1.0),.05,n=6),P6[i//2%6]);q=pl(a0,5.1,0);m.coll(q[0]-.07,0,q[2]-.07,q[0]+.07,2.2,q[2]+.07);m.add('wood',bar(pl(a0,5.1,.2),pl(a0,RI+.1,TY-.2),.06),DK)
    st=abs(((am-PI/2+PI)%(2*PI))-PI)<.17
    if not st:
        m.add('wood',bar(pl(a0,5.12,TY+.95),pl(a1,5.12,TY+.95),.05),WHT);m.add('wood',bar(pl(a0,5.12,TY+.5),pl(a1,5.12,TY+.5),.035),WHT);q=pl(am,5.15,0);m.coll(q[0]-.42,TY,q[2]-.42,q[0]+.42,TY+1,q[2]+.42) if 0 else None
        for f in(.25,.75): q=pl(a0+(a1-a0)*f,5.22,0);m.coll(q[0]-.2,TY,q[2]-.2,q[0]+.2,TY+1.0,q[2]+.2)
    m.add('cloth',sheet(np.array([[pl(a,5.24,TY-.05-v*(.42+.10*np.sin((a-a0)*14*2))) for a in np.linspace(a0,a1,4)] for v in(0,1)])),P6[i%2*3] if i%2 else YEL)
ns=16 # stairs on +x side going up towards the deck, running along -z..; start at z=+4.6 climb to deck at x 5.2..6.3
for i in range(ns):
    y=TY*(i+1)/ns;z=5.6-(i+.5)*.30;m.add('wood',box(5.25,y-.06,z-.17,6.35,y,z+.17),(.74,.58,.42),uvs=1);m.coll(5.25,y-.28,z-.17,6.35,y,z+.17)
zt=5.6-ns*.30;m.add('wood',box(5.0,TY-.08,zt-1.25,6.35,TY,zt+.05),(.74,.58,.42),uvs=1);m.coll(4.9,TY-.15,zt-1.25,6.35,TY,zt+.05)
for x in(5.28,6.32): m.add('wood',bar((x,0,5.65),(x,TY-.1,zt),.07,.16),DK);m.add('wood',bar((x,.95,5.55),(x,TY+.95,zt),.05),WHT)
m.coll(6.33,0,zt,6.4,TY+1,zt+2.4);m.coll(6.33,TY,zt-1.25,6.4,TY+1,zt+.05);m.coll(5.0,TY,zt-1.32,6.4,TY+1,zt-1.25);m.add('wood',bar((6.34,TY+.95,zt),(6.34,TY+.95,zt-1.25),.05),WHT);m.add('wood',bar((5.1,TY+.95,zt-1.25),(6.34,TY+.95,zt-1.25),.05),WHT)
for y in(0,): m.add('wood',cyl((6.3,0,zt-1.2),(6.3,TY,zt-1.2),.06,n=6),DK)
bulbs(m,[pl(i*2*PI/28,5.1,TY+1.08) for i in range(28)],r=.06)
m=model('motor')  # old motorcycle, faces +z
for z in(-.62,.62):
    m.add('dark',ringx(.29,.05,18,6).move(0,.33,z),(.05,.05,.05));m.add('metal',ringx(.24,.012,16,4).move(0,.33,z),SIL)
    for i in range(6): a=i*PI/3;m.add('metal',cyl((0,.33,z),(0,.33+.24*np.cos(a),z+.24*np.sin(a)),.006,n=3),SIL)
m.add('metal',tube([(0,.86,-.12),(0,.90,.08),(0,.88,.30)],[.09,.145,.08],10),RED);m.add('dark',tube([(0,.80,-.56),(0,.83,-.35),(0,.84,-.12)],[.07,.13,.11],8),(.08,.06,.05))
m.add('metal',lathe([(.10,0),(.13,.05),(.13,.10),(.10,.15),(.13,.18),(.10,.24),(0,.27)],12,(0,.36,.02)),SIL);m.add('metal',cyl((-.12,.36,.02),(.12,.36,.02),.12,n=12),(.4,.4,.42))
for x in(-.075,.075): m.add('metal',cyl((x,.33,.62),(x,.98,.36),.022,n=6),SIL);m.add('metal',cyl((x,.33,-.62),(x,.72,-.40),.02,n=6),IRON)
m.add('metal',tube([(-.36,.98,.20),(-.22,1.06,.34),(0,1.02,.36),(.22,1.06,.34),(.36,.98,.20)],.016,6),SIL);m.add('metal',lathe([(0,0),(.09,.02),(.10,.08),(0,.12)],10).rot('x',90).move(0,.92,.42),SIL);m.add('metal',tube([(.12,.34,.05),(.16,.26,-.2),(.16,.30,-.85)],[.025,.03,.045],7),SIL)
m.add('metal',bar((0,.42,-.6),(0,.62,.35),.05),IRON);m.add('metal',sheet(np.array([[[x,.33+.36*np.sin(t),-.62+.36*np.cos(t)] for t in np.linspace(.3,2.9,8)] for x in(-.07,.07)])),RED)
# ---------------- circus tent
CR=10.5
m=model('circus');NG=32
for i in range(NG):
    a0=i*2*PI/NG;a1=a0+2*PI/NG;am=(a0+a1)/2;door=abs(((am+PI)%(2*PI))-PI)<.20;c=RED if i%2 else WHT
    prof=[(CR+.35,2.75),(CR-.6,3.05),(7.2,4.15),(4.2,5.55),(1.7,7.2),(.35,8.3)]
    m.add('cloth',sheet(np.array([[(r*np.sin(a),y-.10*np.sin((a-a0)/(a1-a0)*PI),r*np.cos(a)) for a in np.linspace(a0,a1,3)] for r,y in prof])),c)
    m.add('cloth',sheet(np.array([[((CR+.38)*np.sin(a),2.78-v*(.34+.12*np.sin((a-a0)/(a1-a0)*2*PI)),(CR+.38)*np.cos(a)) for a in np.linspace(a0,a1,5)] for v in(0,1)])),YEL if i%2 else BLU)
    if not door:
        m.add('cloth',sheet(np.array([[((CR+.05*np.sin(k*2.1+y))*np.sin(a),y,CR*np.cos(a)) for k,a in enumerate(np.linspace(a0,a1,4))] for y in(0,1.4,2.8)])),c)
        p=(CR*np.sin(am),CR*np.cos(am));[m.coll(CR*np.sin(b)-.35,0,CR*np.cos(b)-.35,CR*np.sin(b)+.35,2.8,CR*np.cos(b)+.35) for b in(a0+(a1-a0)*.2,am,a0+(a1-a0)*.8)]
    if i%4==2: m.add('wood',cyl((CR*np.sin(a0),0,CR*np.cos(a0)),(CR*np.sin(a0),2.9,CR*np.cos(a0)),.06,n=6),WD);m.add('cloth',cyl((CR*np.sin(a0),2.8,CR*np.cos(a0)),((CR+3)*np.sin(a0),0,(CR+3)*np.cos(a0)),.015,n=4),ROPE)
for x in(-4.6,4.6): m.add('wood',cyl((x,0,0),(x,5.6,0),.10,n=9),(.72,.2,.14));m.coll(x-.14,0,-.14,x+.14,3,.14);m.add('wood',box(x-.45,3.30,-.45,x+.45,3.38,.45),YEL);[m.add('wood',bar((x+.1,y,-.2),(x+.1,y,.2),.035),WHT) for y in np.arange(.4,3.3,.4)]
m.add('metal',cyl((-4.6,3.42,0),(4.6,3.42,0),.018,n=5),(.85,.8,.7));m.add('cloth',lathe([(0,8.2),(.35,8.3),(.10,8.6),(.02,9.6),(0,9.6)],8),YEL);m.add('cloth',sheet(np.array([[(0,9.55,0),(1.1,9.42,.08)],[(0,9.1,0),(1.0,9.15,-.05)]])),GRN)
for i in range(24): a0=i*PI/12;a1=a0+PI/12;m.add('wood',bar((3.9*np.sin(a0),.17,3.9*np.cos(a0)),(3.9*np.sin(a1),.17,3.9*np.cos(a1)),.26,.34),RED if i%2 else WHT)
m.add('dirt',lathe([(3.9,.03),(0,.035)],24),(.95,.80,.58),uvs=.4)
for t,(r,y) in enumerate(((6.0,.42),(7.3,.78),(8.6,1.14))):
    for i in range(20):
        a0=.55+i*(2*PI-1.1)/20;a1=a0+(2*PI-1.1)/20
        if abs((a0+a1)/2-PI)<.24:continue
        m.add('wood',bar((r*np.sin(a0),y,r*np.cos(a0)),(r*np.sin(a1),y,r*np.cos(a1)),.42,.07),(.70,.52,.36),uvs=1);m.add('wood',bar((r*np.sin(a0),0,r*np.cos(a0)),(r*np.sin(a0),y,r*np.cos(a0)),.08),DK)
        for f in(.25,.75): b=a0+(a1-a0)*f;m.coll(r*np.sin(b)-.28,0,r*np.cos(b)-.28,r*np.sin(b)+.28,y+.03,r*np.cos(b)+.28)
bulbs(m,[(CR*.99*np.sin(i*2*PI/32),2.9,CR*.99*np.cos(i*2*PI/32)) for i in range(32)],r=.07)
m=model('mudgar');m.add('wood',lathe([(0,0),(.018,.02),(.014,.16),(.045,.30),(.045,.40),(.02,.46),(0,.47)],9),YEL);m.add('wood',lathe([(.0455,.30),(.047,.36),(.0455,.40)],9),RED)
m=model('aag_ghera');m.add('metal',ringx(.72,.03,24,6).rot('y',90).move(0,1.5,0),IRON);m.add('metal',cyl((0,.0,0),(0,.8,0),.04),IRON);m.add('metal',lathe([(.35,0),(.3,.05),(0,.06)],10),IRON)
for i in range(22): a=i*2*PI/22;m.add('ember',lathe([(0,-.04),(.06,.03),(.03,.14),(0,.22)],5,(.74*np.cos(a),1.5+.74*np.sin(a),0)),(1,.42+.2*(i%2),.06),noise=0)
m=model('stool_c');m.add('wood',lathe([(.36,0),(.24,.45),(.30,.47),(.30,.52),(0,.53)],12),RED);m.add('wood',ring(.29,.025,16,5,.12),YEL);m.coll(-.3,0,-.3,.3,.52,.3)
# ---------------- mela gate
m=model('mela_gate')
for x in(-2.7,2.7): m.add('plaster',box(x-.32,0,-.32,x+.32,4.0,.32),(.72,.10,.08),uvs=1);[m.add('plaster',box(x-.335,y,-.335,x+.335,y+.16,.335),c,uvs=1) for y,c in((.9,(.88,.84,.74)),(1.5,(.12,.46,.44)),(2.1,(.88,.84,.74)),(2.7,(.12,.46,.44)),(3.2,(.88,.84,.74)))];m.add('wood',box(x-.38,0,-.38,x+.38,.4,.38),YEL,uvs=1);m.add('wood',box(x-.38,3.6,-.38,x+.38,4.05,.38),YEL,uvs=1);m.coll(x-.36,0,-.36,x+.36,4,.36);m.add('metal',lathe([(.3,4.05),(.36,4.3),(.2,4.6),(.04,4.75),(0,5.0)],12,(x,0,0)),BRASS)
m.add('wood',box(-2.4,3.05,-.14,2.4,4.15,.14),(.10,.34,.24),uvs=1);G=np.linspace(-2.4,2.4,25)
m.add('wood',sheet(np.array([[(x,3.05-.0*x,.12) for x in G],[(x,2.98-.55*(abs(x)/2.4)**2-.05*abs(np.sin(x*6)),.12) for x in G]])),YEL)
bulbs(m,[(x,4.25,.12) for x in np.linspace(-2.3,2.3,15)]+[(x,y,.36) for x in(-2.7,2.7) for y in np.arange(.7,3.6,.5)],r=.06)
# ---------------- food carts
def thela(n,c,c2):
    m=model(n);m.add('wood',box(-.95,.72,-.5,.95,.80,.5),WD,uvs=1);m.add('wood',box(-.97,.50,-.52,.97,.72,-.48),c);m.add('wood',box(-.97,.50,.48,.97,.72,.52),c)
    for x in(-.97,.94): m.add('wood',box(x,.50,-.5,x+.03,.72,.5),c)
    for x,z in((-.62,-.42),(-.62,.42),(.62,-.42),(.62,.42)):
        m.add('dark',ringx(.25,.03,14,5).rot('y',0).move(x*1.55 if 0 else x,.28,z),(.07,.06,.06)) if 0 else m.add('dark',ring(.25,.03,14,5).rot('x',90).move(x,.28,z),(.07,.06,.06))
        for i in range(4): a=i*PI/4;m.add('wood',bar((x-.25*np.cos(a),.28-.25*np.sin(a),z),(x+.25*np.cos(a),.28+.25*np.sin(a),z),.025),c2)
    for x in(-.9,.9):
        for z in(-.45,.45): m.add('wood',cyl((x,.8,z),(x,2.1,z),.022,n=6),c2)
    for i in range(8):
        x0=-1.1+i*.275;m.add('cloth',sheet(np.array([[(x,2.12+.26*(1-(z/.72)**2),z) for z in np.linspace(-.72,.72,5)] for x in(x0,x0+.275)])),c if i%2 else WHT);[m.add('cloth',sheet(np.array([[(x,2.12-v*(.13+.05*np.sin((x-x0)*23)),z) for x in np.linspace(x0,x0+.275,4)] for v in(0,1)])),c2 if i%2 else c) for z in(-.72,.72)]
    m.coll(-1,0,-.55,1,.85,.55);return m
bowl=lambda x,z,r,h=.10:lathe([(0,.80),(r*.7,.80),(r,.80+h),(r*.93,.80+h),(r*.65,.82),(0,.82)],14,(x,0,z))
rg=np.random.default_rng(5)
def heap(m,x,z,r,n,s,c,y=.82,j=.1,mt='fruit'):
    for i in range(n): q=r*np.sqrt((i+.5)/n);a=i*2.4;h=y+(r-q)*.75;v=s*(.9+.2*rg.random());m.add(mt,lathe([(v*.9,-v*.35),(v*.9,v*.35),(0,v*.8)],6,(x+q*np.cos(a),h+v*.6,z+q*np.sin(a))),np.array(c)*(1-j+2*j*rg.random()),noise=0)
m=thela('thela_golgappa',BLU,YEL);heap(m,-.5,.05,.26,34,.045,(.93,.72,.36));m.add('metal',bowl(.12,.12,.17,.2),SIL);m.add('green',lathe([(0,.94),(.15,.95)],12,(.12,0,.12)),(.35,.45,.12));m.add('metal',bowl(.5,.15,.14),SIL);heap(m,.5,.15,.1,12,.025,(.88,.78,.5),.84);m.add('clay',lathe([(0,.80),(.16,.82),(.2,1.0),(.12,1.16),(.14,1.2),(.1,1.2),(0,1.1)],14,(.62,0,-.22)),(.86,.5,.33))
m=thela('thela_chaat',PNK,GRN)
for i,(x,z,c) in enumerate(((-.62,.15,(.92,.80,.5)),(-.25,.15,(.95,.93,.85)),(.12,.15,(.75,.16,.12)),(.5,.15,(.45,.65,.2)),(-.45,-.22,(.62,.38,.2)),(0,-.22,(.93,.62,.15)),(.45,-.22,(.35,.18,.10)))): m.add('metal',bowl(x,z,.155),SIL);heap(m,x,z,.11,11,.032,c,.83)
m=thela('thela_kulfi',GRN,PNK);m.add('wood',box(-.6,.8,-.3,.2,1.28,.3),WHT);m.add('metal',lathe([(.12,1.28),(.12,1.33),(0,1.36)],12,(-.2,0,0)),SIL);
for i in range(6): m.add('metal',lathe([(0,.80),(.02,.80),(.035,1.0),(0,1.0)],8,(.36+.13*(i%3),0,-.12+.24*(i//3))),SIL);m.add('fruit',lathe([(0,1.0),(.034,1.0),(.026,1.08),(0,1.10)],8,(.36+.13*(i%3),0,-.12+.24*(i//3))),(.95,.88,.70) if i%2 else (.72,.85,.55))
m=thela('thela_kabab',RED,YEL);m.add('metal',box(-.75,.8,-.2,.35,.98,.18),IRON);m.add('ember',box(-.72,.95,-.17,.32,.97,.15),(1,.36,.07),noise=0)
for i in range(8): x=-.65+i*.13;m.add('metal',cyl((x,1.0,-.32),(x,1.0,.34),.006,n=4),SIL);m.add('fruit',cyl((x,1.0,-.14),(x,1.0,.16),.028,n=7),(.45,.20,.10))
m.add('metal',bowl(.62,.12,.17),SIL);heap(m,.62,.12,.12,9,.06,(.9,.74,.45),.82);m.add('metal',bowl(.62,-.25,.12),SIL);m.add('green',lathe([(0,.87),(.11,.88)],10,(.62,0,-.25)),(.25,.5,.15))
m=thela('thela_ganna',GRN,RED);m.add('metal',box(-.2,.8,-.22,.3,1.5,.22),(.2,.36,.3));
for y in(1.0,1.28): m.add('metal',cyl((-.16,y,.23),(.26,y,.23),.10,n=14),SIL)
m.add('metal',ring(.34,.022,20,5).rot('z',90).move(.36,1.2,0),RED);[m.add('metal',cyl((.36,1.2,0),(.36,1.2+.33*np.cos(a),.33*np.sin(a)),.012,n=4),RED) for a in(0,1.05,2.1,3.14,4.2,5.2)]
for i in range(9): m.add('wood',cyl((-.82+.05*(i%4),.83+.05*(i//4),-.42),(-.78+.05*(i%4),.86+.05*(i//4),1.0-.2*(i%2)),.022,n=6),(.62,.66,.28))
for i in range(4): m.add('glass',lathe([(0,.8),(.035,.8),(.042,.93),(0,.92)],9,(.55+.1*(i%2),0,.1+.14*(i//2))),(.72,.78,.35))
m=thela('thela_jalebi',(.93,.42,.10),BLU);m.add('metal',lathe([(.36,.98),(.3,.88),(0,.82),(.3,.89),(.38,.99)],18,(-.45,0,0)),IRON);m.add('fruit',lathe([(0,.93),(.31,.93)],14,(-.45,0,0)),(.72,.42,.12))
for i in range(5): a=i*1.25;m.add('fruit',ring(.06,.014,11,5,.95).move(-.45+.18*np.cos(a),0,.18*np.sin(a)),(.95,.48,.08))
m.add('metal',lathe([(0,.80),(.3,.80),(.32,.84),(0,.815)],18,(.42,0,0)),BRASS)
for i in range(16): a=i*2.4;q=.055*np.sqrt(i);m.add('fruit',ring(.055,.014,10,5,.84+.03*(i//6)).move(.42+q*np.cos(a),0,q*np.sin(a)),(.96,.52,.08))
m=thela('thela_sabzi',(.45,.28,.12),GRN)
for x,z,c,s in((-.7,.2,(.85,.16,.10),.05),(-.35,.2,(.36,.13,.42),.055),(0,.2,(.78,.62,.40),.05),(.35,.2,(.92,.44,.12),.04),(.7,.2,(.35,.55,.18),.05),(-.55,-.22,(.75,.30,.42),.045),(-.1,-.22,(.94,.92,.84),.05),(.35,-.22,(.25,.48,.14),.045),(.72,-.22,(.94,.80,.25),.05)): heap(m,x,z,.16,13,s,c)
# balloon man's bunch
m=model('ghubare')
for i in range(13):
    a=i*2.4;r=.10*np.sqrt(i);p=(r*np.cos(a),1.35+.5*(1-r*1.6)+.12*(i%3),r*np.sin(a));m.add('glass',lathe([(0,-.17),(.06,-.12),(.115,0),(.10,.08),(0,.14)],10,p),np.array(P6[i%6])*1.15,noise=0);m.add('cloth',cyl((0,0,0),(p[0],p[1]-.17,p[2]),.0025,n=3),WHT)
# putli stage
m=model('putli_stage');m.add('wood',box(-1.3,0,-.5,1.3,.7,.5),(.62,.2,.14),uvs=1);[m.add('wood',cyl((x,0,z),(x,2.3,z),.04,n=7),YEL) for x in(-1.3,1.3) for z in(-.5,.5)];m.coll(-1.3,0,-.5,1.3,.72,.5)
m.add('cloth',sheet(np.array([[(x,y,-.45+.04*np.sin(x*14)) for x in np.linspace(-1.3,1.3,20)] for y in(.7,2.3)])),(.16,.12,.30))
for s in(-1,1): m.add('cloth',sheet(np.array([[(s*x,y,.5+.04*np.sin(x*22)) for x in np.linspace(.92-.25*(y>1.5)*.8,1.3,8)] for y in(.7,1.5,2.3)])),RED)
m.add('cloth',sheet(np.array([[(x,2.36-v*(.3+.08*abs(np.sin(x*4))),.53) for x in np.linspace(-1.35,1.35,27)] for v in(0,1)])),YEL)
for k,(c,d) in enumerate(((RED,YEL),(GRN,WHT))):
    m=model('putli%d'%k);m.add('cloth',lathe([(.17,0),(.13,.12),(.07,.27),(.05,.32)],10),c);m.add('cloth',ring(.165,.014,14,4,.02),d);m.add('fruit',lathe([(0,.31),(.05,.34),(.055,.40),(.03,.45),(0,.46)],10),(.72,.48,.32));m.add('cloth',lathe([(.06,.42),(.075,.45),(.05,.5),(0,.52)],9),d if k==0 else (.1,.08,.08))
    for s in(-1,1): m.add('cloth',cyl((s*.05,.28,0),(s*.17,.18,.05),.022,.014,6),c);m.add('dark',lathe([(0,-.008),(.008,0),(0,.008)],5,(s*.02,.40,.052)),(.03,.02,.02));m.add('cloth',cyl((s*.17,.18,.05),(s*.1,1.4,0),.002,n=3),WHT)
# ---------------- masjid and madrasa
m=model('hauz')
for a in((-1.9,-.95,1.9,-.75),(-1.9,.75,1.9,.95),(-1.9,-.75,-1.7,.75),(1.7,-.75,1.9,.75)): m.add('lime',box(a[0],0,a[1],a[2],.48,a[3]),(.96,.95,.90),uvs=.6);m.coll(a[0],0,a[1],a[2],.48,a[3])
m.add('farsh',box(-1.7,.0,-.75,1.7,.08,.75),(.7,.85,.9),uvs=.6);m.add('glass',box(-1.7,.36,-.75,1.7,.37,.75),(.35,.62,.68),noise=0);m.coll(-1.7,0,-.75,1.7,.40,.75)
for x in(-1.35,-.45,.45,1.35): m.add('metal',tube([(x,.42,.95),(x,.42,1.05),(x,.36,1.07)],.018,6),BRASS);m.add('stone',lathe([(0,0),(.17,0),(.16,.20),(0,.21)],12,(x,0,1.62)),(.8,.76,.70));m.coll(x-.15,0,1.47,x+.15,.21,1.77)
m.add('farsh',box(-2.0,0,.95,2.0,.03,1.95),(.95,.92,.86),uvs=.6)
m=model('rehal')
for s in(-1,1): m.add('wood',bar((s*.10,0,0),(-s*.11,.24,0),.26,.012).rot('y',0),(.46,.24,.12),uvs=2)
q=join([sheet(np.array([[(s*x,.235+.02*np.sin(x*22),z) for x in(0,.03,.07,.105)] for z in(-.125,.125)])) for s in(-1,1)]);m.add('cloth',q,(.97,.94,.84),noise=0)
for s in(-1,1):
    for i in range(6): m.add('dark',box(min(s*.02,s*.09),.262,-.10+i*.036,max(s*.02,s*.09),.263,-.094+i*.036),(.12,.10,.10),noise=0)
m=model('saf');s=sheet(np.array([[[x,.012,z] for x in np.linspace(-3.3,3.3,12)] for z in(-.42,.42)]));m.add('weave',s,(.95,.82,.58),uv=np.stack([s.V[:,0],s.V[:,2]],1)*1.4)
for z in(-.40,.40): m.add('cloth',box(-3.3,.010,z-.018,3.3,.016,z+.018),(.55,.12,.10))
m=model('jaenamaz');s=sheet(np.array([[[x,.014,z] for x in(-.34,.34)] for z in(-.58,.58)]));m.add('cloth',s,(.10,.34,.26),noise=.05)
m.add('cloth',box(-.27,.014,-.50,.27,.019,.50),(.72,.58,.30));m.add('cloth',box(-.24,.018,-.47,.24,.022,.47),(.12,.38,.30));A=np.linspace(0,PI,11);m.add('cloth',M([[0,.024,.1]]+[[.19*np.cos(a),.024,.10+.26*np.sin(a)] for a in A]+[[-.19,.024,-.42],[.19,.024,-.42]],[[0,i+2,i+1] for i in range(10)]+[[0,12,11],[0,13,12],[0,1,13]]),(.80,.68,.40),noise=0)
m=model('mimbar')
for i in range(3): m.add('wood',box(-.42,0,-.35-.32*i,.42,.25*(i+1),-.03-.32*i),(.48,.26,.14),uvs=1);m.coll(-.42,0,-.35-.32*i,.42,.25*(i+1),-.03-.32*i)
m.add('wood',box(-.42,.75,-1.03,.42,1.55,-.98),(.42,.22,.12),uvs=1);[m.add('wood',cyl((x,.0,-.02),(x,1.0,-.02),.03),BRASS) for x in(-.42,.42)]
m=model('takhta');m.add('wood',box(-.75,.75,-.03,.75,1.65,.0),(.10,.12,.11));m.add('wood',box(-.80,.70,-.045,.80,.76,.03),WD);m.add('wood',box(-.80,1.64,-.045,.80,1.70,.03),WD);[m.add('wood',bar((x,0,z),(x*.8,1.7,-.03),.05),WD) for x in(-.75,.75) for z in(.25,-.45)];m.coll(-.8,0,-.4,.8,1.7,.25)
m=model('chappal')
for s in(-1,1): m.add('dark',lathe([(0,0),(.05,0),(.052,.022),(0,.026)],10).scale(.85,1,2.1).move(s*.075,0,0),(.32,.17,.09));m.add('dark',tube([(s*.075-.042,.024,.01),(s*.075,.062,.035),(s*.075+.042,.024,.01)],.012,5),(.45,.22,.10))
# ---------------- farm and garden
m=model('bijuka');m.add('wood',cyl((0,0,0),(0,1.75,0),.035,n=7),WD);m.add('wood',cyl((-.75,1.35,0),(.75,1.38,0),.028,n=6),WD);m.add('cloth',lathe([(.34,.62),(.26,.95),(.21,1.42),(.08,1.50)],10).scale(1,1,.6),(.62,.32,.18));[m.add('cloth',cyl((s*.15,1.38,0),(s*.66,1.36,0),.085,.10,7),(.62,.32,.18)) for s in(-1,1)]
m.add('clay',lathe([(0,1.50),(.10,1.53),(.15,1.65),(.13,1.78),(0,1.86)],12),(.86,.62,.42));m.add('cloth',lathe([(.17,1.74),(.19,1.79),(.12,1.90),(0,1.93)],10),RED);[m.add('dark',lathe([(0,-.02),(.02,0),(0,.02)],6,(s*.055,1.70,.135)),(.03,.02,.02)) for s in(-1,1)];m.add('thatch',cyl((.62,1.36,0),(.9,1.34,0),.05,.09,6),(.9,.8,.5));m.add('thatch',cyl((-.62,1.35,0),(-.9,1.30,0),.05,.09,6),(.9,.8,.5));m.coll(-.12,0,-.12,.12,1.7,.12)
m=model('takhti_nishan');m.add('wood',cyl((0,0,0),(0,1.25,0),.035,n=7),DK);m.add('wood',box(-.42,.88,.03,.42,1.22,.06),(.86,.72,.48),uvs=1);m.coll(-.06,0,-.06,.06,1.2,.06)
m=model('phatak')
for x in(-1.7,1.7): m.add('brick',box(x-.26,0,-.26,x+.26,2.4,.26),(1,.92,.86),uvs=.7);m.add('lime',box(x-.31,2.4,-.31,x+.31,2.55,.31),(.96,.94,.88));m.coll(x-.28,0,-.28,x+.28,2.5,.28)
m.add('wood',box(-1.5,2.55,-.05,1.5,3.15,.05),(.16,.36,.22),uvs=1);m.add('leafy',join([lathe([(0,-.16),(.17,-.05),(.15,.10),(0,.17)],7,(x,3.2+.10*np.sin(x*5),.02)) for x in np.linspace(-1.9,1.9,15)]),(.20,.42,.13))
for i in range(12): m.add('fruit',lathe([(0,-.05),(.05,0),(0,.05)],6,(-1.8+i*.33,3.18+.14*np.sin(i*2.1),.18)),PNK if i%2 else (.95,.9,.9))
m=model('machan')
for x in(-.9,.9):
    for z in(-.7,.7): m.add('bark',cyl((x*1.15,0,z*1.15),(x,2.0,z),.05,n=7),(.8,.7,.6),uvs=2);m.add('bark',cyl((x,2.0,z),(x*.9,3.2,z*.9),.04,n=6),(.8,.7,.6),uvs=2);m.coll(x*1.1-.08,0,z*1.1-.08,x*1.1+.08,1.8,z*1.1+.08)
m.add('wood',box(-1.05,2.0,-.85,1.05,2.08,.85),WD,uvs=1);G=np.array([[(x,3.25+.42*(1-abs(z)/1.05),z) for x in np.linspace(-1.2,1.2,8)] for z in np.linspace(-1.05,1.05,5)]);m.add('thatch',sheet(G),(1,.95,.85),uvs=.8);[m.add('bark',cyl((-.25+.5*k,0,1.35),(-.25+.5*k,2.05,.85),.03,n=6),WD) for k in(0,1)];[m.add('bark',cyl((-.25,y,1.35-.245*y),(.25,y,1.35-.245*y),.022,n=5),WD) for y in np.arange(.35,2,.35)]
m=model('petticrate');[m.add('wood',box(-.32,.02+.11*i,z,.32,.10+.11*i,z+.02),WD,uvs=2) for i in range(3) for z in(-.22,.20)];[m.add('wood',box(x,.02+.11*i,-.2,x+.02,.10+.11*i,.2),WD,uvs=2) for i in range(3) for x in(-.32,.30)];m.add('wood',box(-.3,.0,-.2,.3,.03,.2),DK);m.coll(-.32,0,-.22,.32,.34,.22)
m=model('khurpa');m.add('wood',cyl((0,-.02,0),(0,.13,0),.014,n=6),WD);m.add('metal',M([[-.035,.0,.13],[.035,0,.13],[.03,0,.26],[-.03,0,.26]],[[0,1,2],[0,2,3],[0,2,1],[0,3,2]]).rot('x',-90),SIL)
m=model('phavra');m.add('wood',cyl((0,0,0),(0,1.15,0),.018,n=7),WD);m.add('metal',sheet(np.array([[(x,.02-.02*abs(x),z) for x in(-.13,.13)] for z in(.03,.30)])),IRON)
m=model('mashk');m.add('dark',tube([(-.32,.0,0),(-.15,.05,0),(.1,.04,0),(.28,.0,0),(.36,.03,0)],[.06,.15,.16,.09,.03],9),(.30,.18,.10))
m=model('bench');m.add('wood',box(-.8,.42,-.18,.8,.47,.18),WD,uvs=1);[m.add('wood',box(x-.04,0,-.15,x+.04,.42,.15),DK) for x in(-.65,.65)];m.coll(-.8,0,-.2,.8,.47,.2)
m=model('phuljhari');m.add('metal',cyl((0,0,0),(0,.32,0),.004,n=4),SIL);m.add('dark',cyl((0,.12,0),(0,.32,0),.007,n=5),(.3,.3,.3))
only=[a for a in sys.argv[1:] if a in MO]
for n in(only or list(MO)): MO[n].write(pk,rays=10 if n in('circus','maut_kuan') else 14)
pk.save(TOOLS+('/out_mela' if not only else '/out_mtest'))
if not only:
    for e in('.bin','.json'): shutil.copy(TOOLS+'/out_mela'+e,ROOT+'/../game/assets/models/mela'+e)
