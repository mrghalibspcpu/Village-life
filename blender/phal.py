"""1.0.3: the fruit garden (a tree, bush, vine or bed for the fruits of Pakistan) and the vegetable farm (a plant for every sabzi), plus the loose fruit and vegetables for hand and basket."""
import sys
from plants import *
import shutil
WD=(.75,.62,.5);DK=(.5,.40,.33)
only=set(sys.argv[1:])
def ok(n): return not only or n in only
def shp(kind,r,n=8):
    P={'gol':[(0,-1),(.7,-.72),(1,0),(.72,.7),(0,.94)],'aam':[(0,-1.35),(.6,-1.0),(1,-.1),(.8,.8),(.2,1.15),(0,1.1)],'nash':[(0,-1.05),(.8,-.8),(1,-.1),(.6,.75),(.35,1.3),(0,1.35)],'lamba':[(0,-1.6),(.75,-1.1),(.9,0),(.7,1.1),(0,1.55)],'anaar':[(0,-1.32),(.32,-1.3),(.22,-1.0),(.75,-.72),(1,0),(.7,.72),(0,.9)],'seb':[(0,-.82),(.5,-.92),(.98,-.2),(.95,.35),(.5,.86),(0,.68)],'stra':[(0,-1.3),(.55,-.7),(.95,.2),(.8,.7),(0,.8)]}[kind]
    return lathe([(a*r,b*r) for a,b in P],n)
# name: seed, trunk length, trunk radius, levels(n), spread, wobble, shrink, leaf texture, card size, cards, tint, fruit(shape, r, colour, count, drop)
S={
 'kinnow':(31,1.0,.12,(3,4),.75,.12,.85,'leaf_mango',.85,120,(.95,1,.75),('seb',.052,(.98,.45,.05),46,.12)),
 'nimbu':(32,.7,.08,(3,4),.85,.14,.82,'leaf_sheesham',.8,110,(.85,1,.75),('stra',.030,(.93,.86,.16),54,.08)),
 'chakotra':(33,1.1,.13,(3,4),.75,.12,.86,'leaf_mango',.95,120,(.85,.95,.72),('seb',.085,(.95,.82,.28),24,.16)),
 'amrood':(34,.8,.11,(3,4),.80,.17,.86,'leaf_peepal',.95,110,(.88,1,.8),('nash',.046,(.72,.80,.34),40,.1)),
 'anaar':(35,.45,.07,(4,5),.80,.15,.92,'leaf_sheesham',.72,120,(.9,1,.7),('anaar',.056,(.82,.16,.13),30,.1)),
 'jamun':(36,1.9,.20,(4,4),.68,.12,.80,'leaf_mango',1.35,170,(.70,.88,.72),('stra',.026,(.16,.05,.18),130,.16)),
 'seb':(37,1.0,.12,(3,4),.78,.13,.84,'leaf_peepal',.9,110,(.80,.95,.75),('seb',.054,(.82,.10,.09),44,.1)),
 'nashpati':(38,1.3,.12,(3,4),.62,.10,.84,'leaf_peepal',.9,110,(.85,1,.75),('nash',.050,(.80,.80,.32),38,.12)),
 'aaroo':(39,.8,.10,(3,4),.85,.13,.86,'leaf_mango',.8,115,(1,1,.72),('gol',.046,(.98,.56,.34),44,.08)),
 'aloobukhara':(40,.8,.10,(3,4),.80,.13,.86,'leaf_peepal',.8,110,(.82,.75,.70),('gol',.036,(.45,.08,.20),64,.08)),
 'khubani':(41,.9,.11,(3,4),.85,.13,.86,'leaf_peepal',.85,110,(.9,1,.7),('gol',.036,(.98,.66,.20),70,.08)),
 'litchi':(42,1.0,.14,(4,4),.80,.12,.84,'leaf_mango',1.0,140,(.78,.92,.72),('gol',.030,(.86,.24,.24),120,.18)),
 'loquat':(43,.9,.11,(3,4),.78,.12,.86,'leaf_mango',1.05,120,(.88,.96,.85),('nash',.032,(.98,.72,.18),70,.05)),
 'ber':(44,.9,.12,(3,4),.95,.20,.86,'leaf_sheesham',.9,120,(.95,1,.72),('gol',.024,(.86,.62,.22),110,.1)),
 'shehtoot':(45,1.2,.15,(4,4),.80,.14,.82,'leaf_peepal',1.0,140,(.95,1,.72),('lamba',.017,(.20,.04,.12),130,.12)),
 'cheeku':(46,1.0,.13,(3,4),.78,.12,.86,'leaf_mango',.95,125,(.75,.9,.7),('gol',.046,(.62,.44,.27),44,.1)),
 'sharifa':(47,.6,.08,(3,4),.88,.15,.88,'leaf_sheesham',.95,105,(.85,1,.75),('gol',.056,(.62,.76,.42),26,.08)),
 'injeer':(48,.5,.09,(4,5),.85,.15,.90,'leaf_peepal',1.0,105,(.85,1,.7),('nash',.034,(.40,.20,.34),48,.04)),
 'cherry':(49,1.0,.11,(3,4),.72,.11,.84,'leaf_peepal',.85,110,(.86,.98,.72),('gol',.020,(.78,.04,.08),130,.14)),
 'falsa':(50,.25,.05,(5,6),.85,.16,1.0,'leaf_peepal',.85,85,(.95,1,.75),('gol',.016,(.36,.08,.22),120,.04)),
 'imli':(51,1.9,.22,(4,4),.75,.13,.80,'leaf_sheesham',1.3,170,(.88,1,.8),('lamba',.024,(.50,.33,.20),70,.2)),
}
def shift(pk): pass
def fruit_mesh(pts,spec,r_):
    k,r,c,n,drop=spec;ms=[];cs=[]
    for i in r_.choice(len(pts),n):
        m=shp(k,r*r_.uniform(.88,1.1),7);p=pts[i]+r_.normal(0,.14,3)-[0,drop,0];m=m.rot('y',r_.uniform(0,360)).rot('z',r_.uniform(-14,14)).move(*p);cc=np.tile(np.array(c)*r_.uniform(.86,1.12),(len(m.V),1));cc=cc*(1+.18*(m.V[:,1:2]-p[1])/r);ms.append(m);cs.append(cc)
    return join(ms),np.clip(np.concatenate(cs),0,1)
def frondtree(pk,name,H,n,L,seed,leaf='frond',w=.52,fruit=None,rad=.17,trunk=(1,1,1),bend=.3,droop=.42):
    r=np.random.default_rng(seed);bx=r.uniform(-bend,bend);pts=[np.array([bx*(t**2),H*t-.1,.2*t*t]) for t in np.linspace(0,1,10)];rr=rad*np.linspace(1.25,.8,10);top=pts[-1];V=[];F=[];U=[];N=[];C=[]
    for i in range(n):
        a=i*2.4;el=1.2-1.4*(i/n);l=L*(1+.15*r.random());d=np.array([np.cos(a),0,np.sin(a)]);s_=np.array([-np.sin(a),0,np.cos(a)]);b=len(V)
        for k in range(6):
            t=k/5;p=top+d*l*(np.cos(el)*t+.12*t*t)+np.array([0,1,0])*l*(np.sin(el)*t-(droop+.18*(i/n))*t*t)
            for s in(-1,1):V.append(p+s_*s*w*(1 if leaf!='leaf_peepal' else t));U.append(((s+1)/2,t));nn=np.array([0,1,0])+d*.35;N.append(nn/np.linalg.norm(nn));C.append(np.array([1,1,.95])*(.6+.4*t))
            if k:F+=[(b+2*k-2,b+2*k-1,b+2*k+1),(b+2*k-2,b+2*k+1,b+2*k)]
    fr=None
    if fruit:
        k,fr_r,c,m,dr=fruit;P=[top+np.array([np.cos(a)*(rad+fr_r*1.1),-.12-dr*(i%4)/3,np.sin(a)*(rad+fr_r*1.1)]) for i,a in enumerate(np.arange(m)*2.4)];ms=[shp(k,fr_r,8).move(*p) for p in P];cs=[np.tile(np.array(c)*r.uniform(.8,1.15),(len(q.V),1)) for q in ms];fr=(join(ms),np.clip(np.concatenate(cs),0,1))
    save_tree(pk,name,[(pts,rr,9)],[(leaf,(M(V,F),np.array(N),np.array(U),np.clip(np.array(C),0,1)))],fruit=fr,trunkcol=trunk)
def ptree(pk):
    for n,(sd,L,rad,nn,sp,wb,sh,lf,cs,cards,tint,fr) in S.items():
        if not ok(n): continue
        T=Tree(sd);T.grow((0,-.1,0),(.03,1,.02),L,rad,0,3,nn,sp,.10,wb,sh);tp=[p for p,l in T.tips if p[1]>L*.55];cy=np.mean([p[1] for p in tp]);idx=T.r.permutation(len(tp))[:cards]
        save_tree(pk,n,T.wood,[(lf,leafcards([tp[i] for i in idx],(0,cy-.35,0),cs,'x',T.r,1 if len(tp)>=cards else 2,tint=tint))],fruit=fruit_mesh([p for p in tp if p[1]<cy+.7],fr,T.r),rays=10)
    if ok('papita'):frondtree(pk,'papita',2.5,13,1.15,5,'leaf_peepal',.55,('nash',.085,(.78,.66,.18),13,.34),.085,(.9,1,.75),.12,.30)
    if ok('nariyal'):frondtree(pk,'nariyal',7.2,24,2.7,6,'frond',.55,('gol',.12,(.42,.52,.20),9,.2),.17,(1,.95,.88),1.3,.46)
    if ok('angoor'): # grape arbour, 4.2 x 3
        r=np.random.default_rng(8);wood=[];P=[]
        for x in(-2,0,2):
            for z in(-1.4,1.4):wood.append(([np.array([x,-.1,z]),np.array([x,1.1,z]),np.array([x,2.15,z])],[.055,.05,.045],6))
        for z in(-1.4,-.47,.47,1.4):wood.append(([np.array([-2.2,2.15,z]),np.array([0,2.17,z]),np.array([2.2,2.15,z])],[.03,.03,.03],5))
        for x,z in((-1.9,1.25),(.1,-1.25),(1.9,1.25)):
            p=[np.array([x,-.05,z])]
            for k in range(6):p.append(p[-1]+np.array([r.normal(0,.08),.38,r.normal(0,.05)-.02*np.sign(z)]))
            wood.append((p,np.linspace(.045,.02,7),5))
        tp=[np.array([r.uniform(-2.3,2.3),r.uniform(2.05,2.3),r.uniform(-1.6,1.6)]) for _ in range(120)];ms=[];cs=[]
        for i in range(26):
            c=np.array([r.uniform(-2,2),1.98,r.uniform(-1.3,1.3)]);g=(.30,.10,.32) if i%2 else (.66,.78,.30)
            for k in range(11):
                t=k/11;q=shp('gol',.021,5).move(*(c+[r.normal(0,.030*(1-t)),-.24*t,r.normal(0,.030*(1-t))]));ms.append(q);cs.append(np.tile(np.array(g)*r.uniform(.8,1.2),(len(q.V),1)))
        save_tree(pk,'angoor',wood,[('leaf_peepal',leafcards(tp,(0,1.2,0),.75,'x',r,1,.0,(.95,1,.72)))],fruit=(join(ms),np.clip(np.concatenate(cs),0,1)),trunkcol=(1,.9,.8));
def ground_bed(pk,name,leaf,n,tint,fr,cs=.55,h=.16,span=(1.7,1.3)):
    if not ok(name):return
    r=np.random.default_rng(len(name));tp=[np.array([r.uniform(-span[0],span[0]),h*r.uniform(.6,1.4),r.uniform(-span[1],span[1])]) for _ in range(n)];L=leafcards(tp,(0,-1.2,0),cs,'x',r,1,.0,tint,jit=.1)
    wood=[([np.array([-span[0]+.3,.02,z]),np.array([0,.05,z+.1]),np.array([span[0]-.3,.02,z-.1])],[.014,.014,.01],4) for z in np.linspace(-span[1]+.2,span[1]-.2,4)];k,rd,c,m,_=fr;ms=[];cc=[]
    for i in range(m):
        x,z=r.uniform(-span[0],span[0])*.9,r.uniform(-span[1],span[1])*.9;q=shp(k,rd*r.uniform(.8,1.12),12).rot('z',r.uniform(60,110) if k=='lamba' else r.uniform(-20,20)).rot('y',r.uniform(0,360));q.move(x,rd*.86,z);col=np.tile(np.array(c)*r.uniform(.9,1.1),(len(q.V),1))
        if name=='tarbooz':a=np.arctan2(q.V[:,2]-z,q.V[:,0]-x);col=col*(1-.45*(np.sin(a*9)>.2))[:,None]
        ms.append(q);cc.append(col)
    save_tree(pk,name,wood,[(leaf,L)],fruit=(join(ms),np.clip(np.concatenate(cc),0,1)),trunkcol=(.6,.8,.4))
# ------------------------------------------------------------------ vegetables
G1=(.30,.50,.17);G2=(.38,.60,.22);G3=(.22,.40,.14);G4=(.52,.68,.30);LEAF=None
def lf(kind,c,ln,w,az,tilt,roll=0.): return leafshape(kind,c,ln,w,az,tilt,roll)
class V_(Model):pass
SV={}
def veg(n,mid=None): m=Model('s_'+n);SV['s_'+n]=m;return m
def rosette(m,n,ln,w,h,cols,r,kind='oval',up=.6,layers=1,c=(0,0,0)):
    for l in range(layers):
        for i in range(n):
            a=i/n*360+l*33+r.uniform(-9,9);q=1-.28*l;u=np.clip(up+.32*l+r.uniform(-.1,.1),0,1.3);b=blade((0,0,0),ln*q*np.sin(u)+h*.2,w*q,.95*np.cos(u),0,.9,5,0.);b=b.rot('y',a).move(*c);m.add('leafy',b,np.array(cols[(i+l)%len(cols)])*r.uniform(.85,1.15))
def leafy(m,r,n,h,spread,ln,w,cols,kind='oval',stems=5,stemc=(.36,.52,.2),base=.05):
    tips=[]
    for i in range(stems):
        a=i/stems*6.283+r.uniform(-.3,.3);e=np.array([np.cos(a)*spread*r.uniform(.4,1),h*r.uniform(.75,1),np.sin(a)*spread*r.uniform(.4,1)]);p=[np.array([0,0,0]),e*[.35,.55,.35],e];m.add('leafy',tube(p,[.011,.009,.005],4,False),stemc);tips.append(p)
    for i in range(n):
        p=tips[i%stems];t=r.uniform(.25,1);c=p[0]*(1-t)**2+2*t*(1-t)*p[1]+t*t*p[2];a=r.uniform(0,360);q=lf(kind,(0,0,0),ln*r.uniform(.8,1.2),w*r.uniform(.8,1.2),0,r.uniform(.5,1.25)).rot('y',a).move(*c);m.add('leafy',q,np.array(cols[i%len(cols)])*r.uniform(.82,1.18))
    return tips
def hang(m,r,tips,n,shape,rad,c,drop=.05,el=None,seg=7):
    for i in range(n):
        p=tips[i%len(tips)];t=r.uniform(.45,.95);q=p[0]*(1-t)**2+2*t*(1-t)*p[1]+t*t*p[2];s=shp(shape,rad*r.uniform(.85,1.12),seg)
        if el:s.scale(1,el,1)
        y=max(q[1]-drop,rad*(el or 1)*1.05);m.add('fruit',s.rot('z',r.uniform(-12,12)).move(q[0]*1.08,y,q[2]*1.08),np.array(c)*r.uniform(.88,1.1),noise=.05)
def vegs():
    R=np.random.default_rng(12)
    m=veg('aloo');leafy(m,R,26,.34,.22,.12,.075,[G1,G3]);[m.add('fruit',shp('gol',.04,7).scale(1.25,.85,1).move(*p),(.74,.56,.34)) for p in((.16,.03,.08),(-.12,.03,.14),(.05,.03,-.17))]
    m=veg('pyaaz');m.add('fruit',lathe([(0,-.02),(.045,.01),(.05,.04),(.02,.075),(.008,.10)],10),(.66,.20,.34));[m.add('leafy',tube([(0,.08,0),(np.cos(a)*.05,.26,np.sin(a)*.05),(np.cos(a)*.14,.40+.05*(i%2),np.sin(a)*.14)],[.011,.010,.002],5,False),G2) for i,a in enumerate(np.arange(7)*.9)]
    m=veg('lehsan');m.add('fruit',lathe([(0,-.02),(.032,.0),(.034,.03),(.012,.06),(.007,.09)],9),(.93,.90,.84));[m.add('leafy',blade((0,.05,0),.40,.022,.35,a,1.2,5,.0),G4) for a in np.arange(6)*1.05]
    m=veg('adrak');[m.add('leafy',tube([(x,0,z),(x*1.3,.35,z*1.3),(x*1.7,.62,z*1.7)],[.010,.008,.004],4,False),G2) for x,z in((.03,.02),(-.05,.03),(.02,-.05))];[m.add('leafy',blade((x,h,z),.18,.035,.8,a,1.2,4,.0),G1) for i,(x,z) in enumerate(((.04,.03),(-.06,.04),(.03,-.06))) for h,a in((.14,i),(.24,i+3.1),(.34,i+.3),(.44,i+3.4),(.52,i+.8))];m.add('fruit',tube([(-.07,.015,.05),(-.02,.03,.08),(.05,.02,.07),(.09,.03,.03)],[.018,.026,.022,.014],6),(.80,.66,.42))
    m=veg('tamatar');m.add('wood',cyl((0,0,0),(0,.95,0),.013,n=5),WD);t=leafy(m,R,40,.82,.22,.13,.085,[G1,G2],stems=6);hang(m,R,t,11,'seb',.036,(.86,.12,.07));hang(m,R,t,4,'seb',.030,(.55,.68,.2))
    m=veg('baingan');t=leafy(m,R,26,.62,.26,.18,.13,[G1,(.32,.46,.24)],stemc=(.30,.24,.30),stems=5);hang(m,R,t,6,'nash',.045,(.20,.06,.24),.14,1.35)
    m=veg('bhindi');m.add('leafy',tube([(0,0,0),(.02,.5,0),(0,.98,.02)],[.018,.014,.007],6,False),(.42,.5,.22));[m.add('leafy',lf('heart',(0,0,0),.20,.18,0,1.0).rot('y',i*137.5).move(0,.18+.075*i,0),np.array(G1)*(.9+.03*i)) for i in range(10)];[m.add('fruit',lathe([(0,0),(.013,.01),(.012,.05),(.004,.11),(0,.12)],6).rot('z',-24).rot('y',i*100).move(.02*np.cos(i),.40+.07*i,.02*np.sin(i)),(.42,.62,.24)) for i in range(7)]
    for n,cc in(('gobi',(.95,.92,.82)),('bandgobi',(.66,.80,.46))):
        m=veg(n);rosette(m,9,.34,.17,.1,[(.36,.54,.36),(.42,.60,.40)],R,up=.55);rosette(m,7,.24,.17,.1,[(.46,.64,.42)],R,up=.95)
        if n=='gobi':[m.add('fruit',lathe([(0,-.02),(.042,.0),(.045,.03),(.02,.055),(0,.06)],8).move(.07*np.cos(a)*q,.12+.045*(1-q),.07*np.sin(a)*q),cc,noise=.25) for q,k in((0,1),(1,6)) for a in np.arange(k)*1.047]
        else:m.add('fruit',shp('gol',.115,12).move(0,.13,0),cc,noise=.3);[m.add('leafy',lf('heart',(0,0,0),.19,.17,0,.42).move(0,.035,.105).rot('y',a),(.56,.74,.40)) for a in(0,72,144,216,288)]
    for n,cc,sh in(('gajar',(.93,.36,.08),.026),('mooli',(.95,.94,.90),.030),('shaljam',(.80,.42,.60),.055),('chukandar',(.46,.07,.18),.05)):
        m=veg(n);feath=n=='gajar'
        for i in range(12 if feath else 9):
            a=i*2.4;u=.95+.3*(i%3)/3;m.add('leafy',blade((0,.03,0),.34,.030 if feath else .07,.42,a,1.1,5,.0),[G2,G1,G4][i%3] if n!='chukandar' else [(.36,.30,.20),(.30,.46,.18)][i%2])
            if feath:[m.add('leafy',blade((np.cos(a)*.05*k,.10+.07*k,np.sin(a)*.05*k),.10,.012,.7,a+s,1,3,.0),G2) for k in(1,2) for s in(-.9,.9)]
        m.add('fruit',lathe([(0,-.03),(sh,-.02),(sh*1.05,.015),(sh*.6,.04),(0,.042)],9),cc)
    m=veg('matar');[m.add('wood',cyl((x,0,0),(x*.8,.95,0),.009,n=4),WD) for x in(-.16,0,.16)];t=leafy(m,R,44,.88,.18,.075,.06,[G4,G2],'heart',6);hang(m,R,t,14,'lamba',.012,(.46,.70,.26),.05,2.2,5)
    m=veg('phaliyan');[m.add('wood',cyl((x,0,0),(x*.6,1.1,0),.010,n=4),WD) for x in(-.18,.18)];t=leafy(m,R,38,1.0,.18,.10,.085,[G1,G2],'heart',6);hang(m,R,t,16,'lamba',.009,(.36,.60,.22),.10,6.0,5)
    m=veg('mirch');t=leafy(m,R,34,.46,.2,.085,.05,[G3,G1]);hang(m,R,t,14,'lamba',.010,(.30,.60,.16),.05,3.0,5);hang(m,R,t,6,'lamba',.010,(.80,.08,.05),.05,3.0,5)
    m=veg('shimla');t=leafy(m,R,30,.48,.2,.12,.075,[G3,G1]);hang(m,R,t,6,'seb',.045,(.26,.55,.14),.05,1.15)
    m=veg('palak');rosette(m,9,.26,.12,.1,[G3,G1],R,up=.85,layers=2)
    m=veg('saag');rosette(m,8,.34,.15,.1,[G2,G1],R,up=1.0,layers=2);m.add('leafy',tube([(0,.1,0),(.01,.55,0)],[.012,.006],5,False),G4);[m.add('fruit',lathe([(0,-.012),(.012,0),(0,.012)],5).move(.03*np.cos(a),.55+.03*(i%3),.03*np.sin(a)),(.95,.82,.12)) for i,a in enumerate(np.arange(9)*.7)]
    m=veg('methi');leafy(m,R,60,.24,.16,.05,.05,[G2,G4],'heart',9)
    m=veg('dhania');leafy(m,R,64,.22,.14,.045,.05,[G2,G1],'heart',10)
    m=veg('podina');leafy(m,R,60,.20,.18,.05,.035,[(.24,.50,.24),(.30,.56,.28)],'oval',10)
    m=veg('arvi');[ (m.add('leafy',tube([(0,0,0),(np.cos(a)*.06,.3,np.sin(a)*.06),(np.cos(a)*.17,.52+.06*(i%2),np.sin(a)*.17)],[.013,.010,.007],5,False),G4),m.add('leafy',lf('heart',(0,0,0),.34,.30,0,1.75).rot('y',90-np.degrees(a)).move(np.cos(a)*.13,.56+.06*(i%2),np.sin(a)*.13),np.array(G1)*(.9+.05*i))) for i,a in enumerate(np.arange(6)*1.05)]
    m=veg('shakarqandi');leafy(m,R,34,.10,.40,.12,.11,[G2,G1],'heart',9);[m.add('fruit',shp('lamba',.032,7).rot('z',80).move(*p),(.72,.30,.32)) for p in((.2,.03,.1),(-.18,.03,-.08))]
    # climbers on a small frame
    def frame(m):
        for x in(-.34,.34):[m.add('wood',cyl((x,0,z),(x*.94,1.45,0),.016,n=5),WD) for z in(-.22,.22)]
        m.add('wood',cyl((-.36,1.45,0),(.36,1.45,0),.015,n=5),WD);[m.add('wood',cyl((-.35,y,z),(.35,y,z),.006,n=4),(.8,.7,.5)) for y,z in((.5,.145),(1.0,.07),(.5,-.145),(1.0,-.07))]
        P=[]
        for i in range(8):
            x=-.32+.09*i;s=1 if i%2 else -1;P.append([np.array([x,0,.24*s]),np.array([x+.06,.8,.15*s]),np.array([x-.02,1.46,.02*s])]);m.add('leafy',tube(P[-1],[.009,.007,.004],4,False),G2)
        return P
    for n,sh,rd,cc,el,k,lk in(('karela','lamba',.022,(.36,.58,.20),1.7,9,'heart'),('kaddu','nash',.062,(.62,.76,.40),1.5,5,'heart'),('tori','lamba',.021,(.34,.56,.22),3.0,8,'heart'),('kheera','lamba',.024,(.26,.48,.16),1.8,8,'heart')):
        m=veg(n);P=frame(m)
        for i in range(52):
            p=P[i%8];t=R.uniform(.1,1);c=p[0]*(1-t)**2+2*t*(1-t)*p[1]+t*t*p[2];s=1 if i%2 else -1;m.add('leafy',lf('heart',(0,0,0),R.uniform(.11,.17),R.uniform(.11,.17),R.uniform(-.8,.8),R.uniform(.1,.5)).rot('y',0 if s>0 else 180).move(c[0]+R.uniform(-.06,.06),c[1],c[2]+.03*s),np.array([G1,G2,G4][i%3])*R.uniform(.85,1.12))
        hang(m,R,P,k,sh,rd,cc,.10,el,8)
        m.coll(-.36,0,-.2,.36,1.3,.2)
    m=veg('tinda');leafy(m,R,30,.12,.38,.13,.13,[G2,G1],'heart',8);[m.add('fruit',shp('seb',.045,9).move(*p),(.62,.78,.36)) for p in((.2,.05,.12),(-.22,.05,.05),(.02,.05,-.25),(.0,.05,.24))]
    m=veg('petha');leafy(m,R,30,.18,.46,.20,.20,[G1,G3],'heart',8);[m.add('fruit',(lambda s:(setattr(s,'V',s.V*(1+.06*np.cos(np.arctan2(s.V[:,2],s.V[:,0])*9))[:,None]*[1,.7,1]),s)[1])(shp('gol',q,18)).move(*p),(.90,.50,.13)) for q,p in((.15,(.22,.10,.12)),(.12,(-.24,.08,-.12)))]
# ------------------------------------------------------------------ loose fruit and vegetables: one small mesh each, for the hand and the basket
LOOSE={}
def loose():
    fr={n:v[-1][:3] for n,v in S.items()};fr.update(aam=('aam',.05,(.95,.70,.14)),malta=('seb',.05,(.98,.52,.08)),papita=('nash',.085,(.86,.66,.18)),nariyal=('gol',.10,(.45,.30,.18)),tarbooz=('gol',.15,(.20,.42,.14)),kharbooza=('gol',.10,(.90,.74,.30)),strawberry=('stra',.022,(.86,.08,.10)))
    for n,(k,r,c) in fr.items():
        m=Model('p_'+n);q=shp(k,r,12);col=np.array(c)
        if n=='tarbooz':a=np.arctan2(q.V[:,2],q.V[:,0]);col=np.outer(1-.45*(np.sin(a*9)>.2),col)
        m.P.append(['fruit',q,boxuv(q,1),np.clip(np.broadcast_to(col,(len(q.V),3))*1.,0,1),None]);m.add('leafy',cyl((0,r*.7,0),(.004,r*1.25,0),.0035,n=4),(.35,.28,.15))
        if r>.03 and n not in('tarbooz','nariyal','kharbooza'):m.add('leafy',lf('oval',(0,0,0),r*1.2,r*.9,-1.2,.9).move(.003,r*1.1,0),G1)
        LOOSE['p_'+n]=m
    for n,c in(('angoor',(.40,.16,.40)),('khajoor',(.52,.24,.08)),('kela',(.96,.82,.22))):
        m=Model('p_'+n)
        if n=='kela':[m.add('fruit',tube([(0,.05,0),(.045,.02,.012*s),(.07,-.05,.022*s),(.055,-.12,.03*s)],[.007,.018,.019,.006],7),c) for s in(-1,.1,1.1)]
        else:[m.add('fruit',shp('gol' if n=='angoor' else 'lamba',.017,6).move(.03*(1-i/14)*np.cos(i*2.4),.05-.012*i,.03*(1-i/14)*np.sin(i*2.4)),np.array(c)*(.85+.3*(i%3)/2)) for i in range(14)]
        LOOSE['p_'+n]=m
    V=dict(aloo=('gol',.045,(.76,.58,.36),(1.25,.85,1)),pyaaz=('gol',.042,(.68,.22,.36),(1,.9,1)),lehsan=('gol',.030,(.94,.91,.85),(1,.95,1)),adrak=('lamba',.030,(.82,.68,.44),(1.2,1,1)),tamatar=('seb',.042,(.87,.13,.08),(1,1,1)),baingan=('nash',.050,(.20,.06,.24),(1,1.3,1)),bhindi=('lamba',.013,(.42,.62,.24),(1,3,1)),gobi=('gol',.085,(.95,.92,.82),(1,.75,1)),bandgobi=('gol',.10,(.66,.80,.46),(1,.92,1)),gajar=('stra',.030,(.93,.36,.08),(1,2.6,1)),mooli=('stra',.034,(.95,.94,.90),(1,3.2,1)),shaljam=('seb',.055,(.86,.50,.66),(1,1,1)),chukandar=('stra',.05,(.46,.07,.18),(1,1,1)),matar=('lamba',.014,(.46,.70,.26),(1,2,1)),phaliyan=('lamba',.010,(.36,.60,.22),(1,6,1)),mirch=('lamba',.011,(.30,.60,.16),(1,3,1)),shimla=('seb',.05,(.26,.55,.14),(1,1.15,1)),arvi=('stra',.036,(.52,.38,.26),(1,1.3,1)),shakarqandi=('lamba',.036,(.72,.30,.32),(1,1.2,1)),karela=('lamba',.024,(.36,.58,.20),(1,1.7,1)),kaddu=('nash',.075,(.62,.76,.40),(1,1.5,1)),tori=('lamba',.024,(.34,.56,.22),(1,3,1)),kheera=('lamba',.027,(.26,.48,.16),(1,1.8,1)),tinda=('seb',.048,(.62,.78,.36),(1,1,1)),petha=('gol',.13,(.90,.50,.13),(1,.7,1)))
    for n,(k,r,c,sc) in V.items():
        m=Model('v_'+n);m.add('fruit',shp(k,r,10).scale(*sc),c,noise=.06)
        if n in('baingan','tamatar','gajar','mooli','shaljam','chukandar','shimla','tinda'):[m.add('leafy',blade((0,r*.8*sc[1],0),r*1.5,r*.5,.6,a,1,3,.0),G1) for a in np.arange(5)*1.256]
        LOOSE['v_'+n]=m
    for n,c in(('palak',G3),('saag',G2),('methi',G4),('dhania',G2),('podina',(.26,.52,.26))):
        m=Model('v_'+n);[m.add('leafy',blade((0,-.08,0),.22,.05,.35+.1*(i%3),i*.8,1,4,.0),np.array(c)*(.85+.1*(i%4))) for i in range(9)];m.add('leafy',cyl((0,-.10,0),(0,0,0),.02,n=6),G4);LOOSE['v_'+n]=m
if __name__=='__main__':
    pk=Pack();ptree(pk);ground_bed(pk,'strawberry','leaf_peepal',90,(.9,1,.72),('stra',.021,(.86,.08,.10),60,0),.30,.12);ground_bed(pk,'tarbooz','leaf_peepal',75,(.85,1,.75),('gol',.15,(.24,.46,.16),9,0),.50,.13);ground_bed(pk,'kharbooza','leaf_peepal',75,(.9,1,.7),('gol',.10,(.92,.76,.32),13,0),.46,.12)
    pk.save(TOOLS+'/out_phal');qk=Pack();vegs();loose()
    for n in{**SV,**LOOSE}:
        if ok(n):(SV.get(n) or LOOSE[n]).write(qk,rays=10,aod=.35)
    qk.save(TOOLS+'/out_sabzi')
    if not only:
        for n in('phal','sabzi'):
            for e in('.bin','.json'):shutil.copy(TOOLS+'/out_'+n+e,ROOT+'/../game/assets/models/'+n+e)
