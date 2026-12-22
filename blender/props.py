from prims import *
WD=(.75,.62,.5);DK=(.55,.45,.38);IRON=(.17,.16,.16);BRASS=(.78,.58,.24);CLAY=(.86,.50,.33);ROPE=(.72,.6,.42)
pk=Pack();MO={}
def model(n): m=Model(n);MO[n]=m;return m
# ------- charpai: turned legs, frame, woven sagging bed; variants with khes/razai/pillow
def charpai(n,cloth=None,pillow=True,w=1.0,L=1.9):
    m=model(n);h=.46
    for x in(-w/2,w/2):
        for z in(-L/2,L/2): m.add('wood',lathe([(.0,0),(.032,0),(.04,.05),(.026,.1),(.045,.2),(.03,.27),(.048,.33),(.05,.52),(.03,.56),(0,.565)],10,(x,0,z)),(.95,.45,.25),uvs=2)
    for x in(-w/2,w/2):m.add('wood',cyl((x,h,-L/2),(x,h,L/2),.03,n=8),WD,uvs=2)
    for z in(-L/2,L/2):m.add('wood',cyl((-w/2,h,z),(w/2,h,z),.03,n=8),WD,uvs=2)
    u=np.linspace(-1,1,9);v=np.linspace(-1,1,13);sag=lambda x,z:h-.012-.055*(1-x*x)*(1-z*z)
    G=np.array([[[x*w/2,sag(x,z),z*L/2] for x in u] for z in v]);s=sheet(G);m.add('weave',s,uv=np.stack([s.V[:,0],s.V[:,2]],1)*2.2,noise=0)
    if cloth is not None:
        z0=np.linspace(-1.02,.98,14);x0=np.linspace(-1.22,1.22,15);G=np.array([[[np.clip(x,-1.05,1.05)*w/2,(sag(np.clip(x,-1,1),np.clip(z,-1,1))+.03 if abs(x)<=1 else h+.04-(abs(x)-1)*1.15+.01*np.sin(z*20)),z*L/2] for x in x0] for z in z0]);s=sheet(G);q=np.stack([(s.V[:,0]/w+.6)/1.2,(s.V[:,2]/L+.5)],1);q=np.clip(q,.02,.98)*.5+np.array([[0,.5],[.5,.5],[0,0],[.5,0]][cloth]);m.add('textile',s,uv=q,noise=0)
    if pillow:
        th=np.linspace(0,2*np.pi,12,endpoint=False);G=np.array([[[x,h+.085+.085*np.sin(t)*np.sqrt(max(0,1-(abs(x)/.36)**6)),-L/2+.22+.13*np.cos(t)*(1-.15*(abs(x)/.36)**4)] for t in th] for x in np.linspace(-.36,.36,9)]);p=out(grid(G,True));m.add('textile',p,uv=np.clip(np.stack([p.V[:,0]+.5,p.V[:,2]+1.2],1),.05,.9)*.5+[.5,0] if cloth!=3 else np.stack([p.V[:,0]+.5,p.V[:,2]+1.2],1)*.45+[.02,.52],noise=0)
    m.coll(-w/2,0,-L/2,w/2,h,L/2);return m
charpai('charpai');charpai('charpai_khes',2);charpai('charpai_ralli',3);charpai('charpai_ajrak',1);charpai('charpai_plain',None,False)
# ------- clay pots
def pot(s=1,c=CLAY,neck=.10,n=18): return lathe([(0,.0),(.10,.005),(.19,.07),(.235,.17),(.22,.27),(.15,.345),(neck,.375),(neck-.008,.41),(neck+.03,.44),(neck+.02,.45),(neck-.02,.41),(neck-.03,.3),(0,.25)][::1 if n>9 else 2],n).scale(s)
m=model('matka');m.add('clay',pot(),CLAY,uvs=2);r=lathe([(.236,.15),(.2385,.17),(.236,.19)],18);m.add('clay',r,(.95,.92,.85));m.add('clay',lathe([(.222,.255),(.219,.265)],18).scale(1.01),(.35,.12,.1))
m=model('gharwanji') # wooden stand with stacked matkas, brass glass
for x in(-.55,.55):
    for z in(-.2,.2):m.add('wood',bar((x,0,z),(x,.75,z),.06),WD,uvs=1)
for y in(.22,.72):
    for z in(-.2,.2):m.add('wood',bar((-.62,y,z),(.62,y,z),.06,.05),WD,uvs=1)
    for x in(-.55,.0,.55):m.add('wood',bar((x,y,-.2),(x,y,.2),.05,.04),WD,uvs=1)
for x,c,s in((-.33,CLAY,.95),(.3,(.75,.42,.28),1.)): m.add('clay',pot(s,c).move(x,.75,0),c,uvs=2);m.add('metal',lathe([(0,0),(.13,.0),(.14,.02),(.02,.035),(.02,.05),(0,.06)],14,(x,.75+.445*s,0)),BRASS)
m.add('metal',lathe([(0,0),(.03,0),(.042,.1),(.038,.1),(.028,.01)],12,(.3,.755+.5,0)),BRASS);m.coll(-.62,0,-.25,.62,1.1,.25)
# ------- hookah
m=model('hookah');m.add('metal',lathe([(0,0),(.12,0),(.13,.03),(.10,.05),(.12,.10),(.13,.16),(.10,.22),(.03,.26),(.03,.3)],16),BRASS);m.add('wood',lathe([(.018,.28),(.022,.35),(.03,.4),(.018,.45),(.024,.6),(.018,.66),(.03,.70),(.02,.74)],10),(.8,.35,.2));m.add('clay',lathe([(.02,.72),(.03,.76),(.075,.82),(.08,.88),(.07,.88),(.05,.82),(0,.80)],14),CLAY);m.add('ember',lathe([(0,.875),(.04,.88),(.06,.865)],10),(1,.35,.08));m.add('wood',tube([(0,.24,.08),(.02,.45,.32),(.0,.62,.62),(-.01,.68,.72)],[.014,.013,.012,.009],7),(.85,.6,.35))
# ------- chulha + utensils + fire
m=model('chulha');U=[]
for a in np.linspace(-2.3,2.3,13):U.append([.30*np.sin(a+np.pi)*1.,0,.30*np.cos(a+np.pi)+0])
U=np.array(U)[:, [0,1,2]];g=np.array([[ [p[0]*(1+.30*np.cos(t)),max(0,.24*np.sin(t)) if np.sin(t)>0 else 0,p[2]*(1+.30*np.cos(t))] for t in np.linspace(0,np.pi,7)] for p in U]);m.add('mud',out(grid(g)),(.9,.82,.75),uvs=1);m.add('clay',box(-.75,-.02,-.45,.75,.035,.6),(.8,.7,.6),uvs=1)
for i,(a,b) in enumerate((((-.03,.05,.55),(.04,.12,-.05)),((.1,.05,.5),(-.05,.1,-.1)),((-.12,.05,.45),(.03,.14,.0)))):m.add('bark',cyl(a,b,.026,.022,7),(.7,.55,.42),uvs=3);m.add('ember',cyl(np.array(b)+(np.array(a)-b)*.12,b,.028,.024,7),(1,.32,.06))
m.add('metal',lathe([(0,.26),(.10,.255),(.21,.28),(.24,.31),(.225,.31),(.1,.27),(0,.27)],16),(.12,.11,.11));m.add('metal',lathe([(0,.0),(.1,.0),(.14,.06),(.13,.14),(.1,.17),(.12,.185),(.1,.18)],14,(.55,.035,.15)),(.6,.58,.55));m.add('metal',tube([(.55,.2,.15),(.62,.33,.05)],.008,6),(.5,.48,.45));m.add('metal',lathe([(0,0),(.17,.0),(.22,.05),(.215,.055),(.165,.012),(0,.012)],16,(-.55,.035,.2)),BRASS)
m.add('clay',lathe([(0,.0),(.12,.015),(.13,.03),(0,.05)],12,(-.55,.045,.2)),(.95,.85,.65));m.coll(-.42,0,-.42,.42,.28,.35)
# ------- tandoor
m=model('tandoor');m.add('mud',lathe([(.62,0),(.60,.15),(.52,.5),(.42,.8),(.36,.86),(.30,.85),(.27,.78),(.30,.5),(.34,.2),(0,.15)],22),(.92,.8,.72),uvs=1);m.add('ember',lathe([(0,.24),(.15,.25),(.31,.22)],14),(1,.4,.1));m.add('metal',tube([(.55,.0,.45),(.35,.95,.25)],.012,6),IRON);m.coll(-.55,0,-.55,.55,.85,.55)
m=model('roti');s=lathe([(0,0),(.12,.0),(.135,.006),(.12,.016),(.05,.012),(0,.018)],18);m.add('roti',s,uv=np.stack([s.V[:,0],s.V[:,2]],1)/.28+.5,noise=0)
m=model('changair');m.add('weave',lathe([(0,0),(.16,.0),(.22,.05),(.21,.052),(.155,.012),(0,.012)],18),(1,.75,.45),uvs=4)
for i in range(4):
    s=lathe([(0,0),(.12,.0),(.135,.006),(.12,.016),(.05,.012),(0,.018)],16,(.01*np.sin(i*2),.015+.016*i,.01*np.cos(i*3)));m.add('roti',s,uv=np.stack([s.V[:,0],s.V[:,2]],1)/.3+.5,noise=0)
# ------- charkha
m=model('charkha');R=.34;yc=.44
for x in(-.045,.045):
    for i in range(8):a=i*np.pi/4;m.add('wood',bar((x,yc,0),(x,yc+R*np.cos(a),R*np.sin(a)),.03,.018),(.95,.35,.2),uvs=2)
MO['charkha'].P,wh=[],MO['charkha'].P
w=model('charkha_wheel')
for p in wh:p[1].V[:,1]-=yc;w.P.append(p)
th=np.linspace(0,2*np.pi,25)
for x in(-.045,.045):w.add('wood',tube(np.stack([np.full(25,x),R*np.cos(th),R*np.sin(th)],1),.014,6,False),(.2,.45,.3),uvs=2)
w.add('wood',cyl((-.12,0,0),(.12,0,0),.03),(.95,.6,.2),uvs=2);w.add('metal',tube([(.12,0,0),(.13,.12,0),(.20,.12,0)],.008,6),IRON)
m=MO['charkha'];m.add('wood',bar((0,.05,-.45),(0,.05,.75),.12,.06),(.95,.4,.22),uvs=1)
for z,l in((-.4,.5),(.7,.36)):m.add('wood',bar((-l/2,.03,z),(l/2,.03,z),.09,.06),(.95,.4,.22),uvs=1)
for x in(-.09,.09):m.add('wood',lathe([(.025,.06),(.03,.15),(.018,.22),(.03,.32),(.022,.5),(0,.51)],8,(x,0,0)),(.95,.65,.2),uvs=2)
for x in(-.06,.06):m.add('wood',lathe([(.018,.06),(.02,.15),(.012,.22),(0,.26)],8,(x,0,.66)),(.2,.45,.3),uvs=2)
m.add('metal',cyl((-.16,.2,.66),(.12,.2,.66),.005,n=5),IRON);m.add('cloth',lathe([(0,-.08),(.03,-.05),(.035,.0),(0,.09)],10).rot('z',90).move(-.1,.2,.66),(1,1,.97));m.coll(-.25,0,-.5,.25,.6,.8)
# ------- peerhi, manji stool, chakki, madhani, ukhli
m=model('peerhi')
for x in(-.2,.2):
    for z in(-.2,.2):m.add('wood',lathe([(0,0),(.022,0),(.03,.05),(.018,.1),(.03,.17),(.03,.24),(0,.245)],8,(x,0,z)),(.95,.4,.2),uvs=2)
for z in(-.2,.2):m.add('wood',cyl((-.2,.2,z),(.2,.2,z),.018,n=6),WD);
for x in(-.2,.2):m.add('wood',cyl((x,.2,-.2),(x,.2,.2),.018,n=6),WD)
s=sheet([[[x,.21,z] for x in np.linspace(-.2,.2,3)] for z in np.linspace(-.2,.2,3)]);m.add('weave',s,(1,.7,.5),uv=np.stack([s.V[:,0],s.V[:,2]],1)*2.5)
m=model('chakki');m.add('stone',lathe([(0,0),(.27,0),(.28,.03),(.28,.1),(0,.1)],18),(.8,.78,.74));m.add('stone',lathe([(0,.105),(.25,.105),(.255,.13),(.25,.19),(.05,.2),(0,.17)],18),(.9,.87,.82));m.add('wood',cyl((.2,.18,0),(.2,.34,0),.018),WD)
m=model('madhani');m.add('clay',pot(.95),(.8,.45,.3),uvs=2);m.add('wood',cyl((0,.2,0),(0,1.05,0),.018,n=7),(.95,.6,.3));m.add('wood',bar((-.28,.62,-.02),(.05,.62,-.02),.03),WD);m.add('wood',cyl((-.28,0,-.02),(-.28,1.0,-.02),.03,n=7),WD);m.add('cloth',tube([(0,.8,0),(.1,.79,.25),(.12,.8,.5)],.008,5),ROPE)
# ------- well: brick ring, posts, pulley, rope+bucket
m=model('well');m.add('brick',lathe([(1.25,0),(1.25,.72),(1.22,.78),(.95,.78),(.92,.72),(.92,-1.0)],30),(1,.95,.9),uv=None,uvs=.6)
q=m.P[-1];t=np.arctan2(q[1].V[:,0],q[1].V[:,2]);q[2]=np.stack([t/(2*np.pi)*5,q[1].V[:,1]*.62],1)
m.add('water',lathe([(0,-.55),(.6,-.55),(.93,-.55)],24),(.12,.2,.2));m.add('brick',lathe([(2.3,0),(2.3,.10),(2.25,.14),(1.2,.14)],30),(.9,.85,.8),uvs=.6)
for x in(-1.05,1.05):m.add('wood',bar((x,.1,0),(x*.98,2.35,0),.16),DK,uvs=1);m.coll(x-.1,0,-.1,x+.1,2.3,.1)
m.add('wood',cyl((-1.25,2.3,0),(1.25,2.3,0),.075),DK,uvs=1);m.add('wood',lathe([(.05,-.05),(.17,-.05),(.13,0),(.17,.05),(.05,.05)],16).rot('z',90).move(0,2.12,0),(.8,.5,.3));m.add('metal',tube([(.06,2.0,0),(.07,2.25,0),(-.07,2.25,0),(-.06,2.0,0)],.012,5),IRON)
m.add('cloth',tube([(0,2.10,.15),(.0,1.2,.16),(0,.95,.17)],.014,6),ROPE);m.add('cloth',tube([(0,2.10,-.15),(.2,1.0,-.6),(.5,.8,-1.1),(.6,.82,-1.2),(.8,.2,-1.4)],.014,6),ROPE);m.add('metal',lathe([(0,0),(.10,0),(.14,.24),(.13,.24),(.09,.02),(0,.02)],14,(0,.6,.17)),(.55,.52,.48))
th=np.linspace(0,2*np.pi,8,endpoint=False)
for i in range(8):a=i*np.pi/4;m.coll(1.0*np.sin(a)-.42,0,1.0*np.cos(a)-.42,1.0*np.sin(a)+.42,.78,1.0*np.cos(a)+.42)
m.coll(-1,0,-1,1,.78,1)
# ------- rahat (persian wheel): vertical pot-wheel over well & drive gear, pots separately rotating
m=model('rahat_base');m.add('brick',lathe([(1.5,0),(1.5,.45),(1.45,.5),(1.12,.5),(1.1,.4),(1.1,-1)],28),(1,.95,.9));q=m.P[-1];t=np.arctan2(q[1].V[:,0],q[1].V[:,2]);q[2]=np.stack([t/(2*np.pi)*6,q[1].V[:,1]*.62],1)
m.add('water',lathe([(0,-.4),(.6,-.4),(1.12,-.4)],24),(.12,.2,.2))
for x in(-.75,.75):
    for z in(-1.3,1.3):m.add('mud',box(x-.18,0,z-.2,x+.18,1.25,z+.2),(.95,.85,.75),uvs=.7);m.coll(x-.2,0,z-.2,x+.2,1.25,z+.2)
    m.add('wood',bar((x,1.3,-1.5),(x,1.3,1.5),.16),DK,uvs=1)
m.add('wood',box(-.12,.62,.75,.12,.68,3.6),DK,uvs=1)
for x in(-.15,.15):m.add('wood',box(x-.03,.6,.6,x+.03,.86,3.6),DK,uvs=1)
m.add('wood',cyl((.0,1.3,0),(3.0,.2,0),.07),DK,uvs=1);m.coll(-1.4,0,-1.4,1.4,.5,1.4)
m=model('rahat_wheel')
for x in(-.32,.32):
    th=np.linspace(0,2*np.pi,25);m.add('wood',tube(np.stack([np.full(25,x),1.05*np.cos(th),1.05*np.sin(th)],1),.045,6,False),WD,uvs=1)
    for i in range(6):a=i*np.pi/3;m.add('wood',bar((x,0,0),(x,1.03*np.cos(a),1.03*np.sin(a)),.07,.05),WD,uvs=1)
m.add('wood',cyl((-.85,0,0),(.85,0,0),.08),DK,uvs=1)
for i in range(14):
    a=i/14*2*np.pi;p=pot(.55,neck=.12,n=8).rot('x',90).move(0,0,-.05).rot('x',0);p.V=p.V-[0,0,.1];c,s=np.cos(a),np.sin(a);v=p.V.copy();p.V=np.stack([v[:,0],1.12*c+v[:,1]*c+v[:,2]*s,1.12*s+v[:,1]*s-v[:,2]*c],1);m.add('clay',p,CLAY,uvs=2);m.add('wood',bar((-.32,1.05*c,1.05*s),(.32,1.05*c,1.05*s),.04),WD)
m=model('rahat_drive') # horizontal gear with shaft and long sweep
m.add('wood',cyl((0,0,0),(0,2.1,0),.10),DK,uvs=1)
th=np.linspace(0,2*np.pi,25);m.add('wood',tube(np.stack([.95*np.cos(th),np.full(25,1.0),.95*np.sin(th)],1),.06,6,False),WD,uvs=1)
for i in range(4):a=i*np.pi/2;m.add('wood',bar((0,1,0),(.95*np.cos(a),1,.95*np.sin(a)),.09,.06),WD,uvs=1)
for i in range(20):a=i/20*2*np.pi;m.add('wood',cyl((.95*np.cos(a),.85,.95*np.sin(a)),(.95*np.cos(a),1.18,.95*np.sin(a)),.025,n=5),DK)
m.add('wood',tube([(0,1.75,0),(1.8,1.35,0),(3.6,1.15,0)],[.08,.07,.05],8),WD,uvs=1);m.add('wood',bar((3.4,1.35,-.55),(3.4,1.35,.55),.09),WD,uvs=1)
# ------- bail gaari
m=model('gaari');Y=1.0
for x in(-.62,.62):m.add('wood',bar((x,Y,-1.6),(x*.35,Y-.02,3.1),.10,.09),(.85,.45,.25),uvs=1)
for z in np.arange(-1.55,.95,.17):m.add('wood',box(-.72,Y+.04,z,.72,Y+.075,z+.15),WD,uvs=1,noise=.35)
for x in(-.74,.74):
    for z in np.linspace(-1.5,.9,6):m.add('wood',bar((x,Y,z),(x*1.12,Y+.62,z),.045),(.9,.35,.2),uvs=1)
    for y in(.35,.6):m.add('wood',bar((x*(1+.12*y/.62),Y+y,-1.6),(x*(1+.12*y/.62),Y+y,1.0),.05),(.25,.5,.35) if y>.5 else (.95,.65,.2),uvs=1)
m.add('wood',bar((-.95,.72,-.3),(.95,.72,-.3),.13),DK,uvs=1);m.add('wood',bar((-.25,Y-.1,-.3),(.25,Y-.1,-.3),.12,.3),DK)
m.add('wood',tube([(-1.05,1.42,3.05),(-.5,1.5,3.1),(0,1.42,3.1),(.5,1.5,3.1),(1.05,1.42,3.05)],.055,8),(.85,.45,.25),uvs=1);m.add('cloth',tube([(0,1.0,2.95),(0,1.42,3.1)],.04,6),ROPE)
for x in(-.85,-.3,.3,.85):m.add('wood',cyl((x,1.5,3.1),(x,1.02,3.05),.018,n=5),WD)
m.add('thatch',out(M(*(lambda q:(q.V,q.F))(lathe([(0,.55),(.35,.5),(.62,.25),(.7,0),(0,0)],12).scale(1,1,1.5))).move(0,Y+.08,-.45)),(1,.95,.85),uvs=1.2)
m=model('gaari_wheel');R=.72;th=np.linspace(0,2*np.pi,29)
for x in(-.04,.04):m.add('metal' if 0 else 'wood',tube(np.stack([np.full(29,x),R*np.cos(th),R*np.sin(th)],1),.045,6,False),WD,uvs=1)
m.add('metal',out(grid(np.array([[[x,(R+.05)*np.cos(t),(R+.05)*np.sin(t)] for t in th] for x in(-.05,.05)]),False),(0,0,0)),IRON)
for i in range(12):a=i/12*2*np.pi;m.add('wood',bar((0,0,0),(0,R*np.cos(a),R*np.sin(a)),.065,.05),(.9,.4,.22) if i%2 else (.95,.7,.25),uvs=1)
m.add('wood',lathe([(0,-.16),(.10,-.14),(.13,0),(.10,.14),(0,.16)],12).rot('z',90),DK,uvs=1)
# ------- hal (plough) & yoke
m=model('hal');m.add('wood',tube([(0,.05,-.2),(0,.35,-.55),(0,.95,-.85)],[.06,.05,.035],8),DK,uvs=1);m.add('wood',tube([(0,.25,-.45),(0,.55,.4),(0,1.15,2.6)],[.055,.05,.04],8),WD,uvs=1);m.add('wood',tube([(0,.1,-.25),(0,.02,.15)],[.07,.03],7),DK);m.add('metal',cyl((0,.04,.05),(0,-.08,.32),.035,.005,6),IRON);m.add('wood',tube([(-1.0,1.42,2.6),(-.5,1.5,2.62),(0,1.4,2.62),(.5,1.5,2.62),(1.,1.42,2.6)],.05,8),WD,uvs=1);m.add('cloth',tube([(0,1.1,2.5),(0,1.4,2.62)],.035,6),ROPE)
# ------- nalka (hand pump)
m=model('nalka');m.add('brick',box(-.8,0,-.6,.8,.1,1.0),(1,.95,.9),uvs=.7);m.add('metal',cyl((0,.1,0),(0,.62,0),.05),(.25,.38,.32));m.add('metal',cyl((0,.6,0),(0,1.12,0),.085),(.25,.42,.35));m.add('metal',tube([(0,.78,.05),(0,.78,.22),(0,.70,.30)],.035,8),(.25,.42,.35));m.add('metal',tube([(0,1.22,.06),(0,1.28,-.05),(0,1.15,-.4),(0,.78,-.62)],[.02,.022,.02,.025],7),(.3,.28,.26));m.add('metal',cyl((0,1.1,0),(0,1.24,0),.02),IRON);m.coll(-.1,0,-.1,.1,1.2,.1)
# ------- haystack (parali), upla, fodder, baskets
m=model('parali');s=lathe([(1.7,0),(1.85,.5),(1.75,1.3),(1.35,2.1),(.7,2.9),(.12,3.5),(0,3.55)],26);n=hsh(s.V,2.2);s.V[:,[0,2]]*=(1+.14*(n-.5))[:,None];t=np.arctan2(s.V[:,0],s.V[:,2]);m.add('thatch',s,(.98,.9,.75),uv=np.stack([t*2,s.V[:,1]*.6],1));m.add('wood',cyl((0,3.3,0),(0,4.1,0),.04),WD);m.coll(-1.4,0,-1.4,1.4,3,1.4)
def upla(c,r=.12,sq=1.): return lathe([(r,.0),(r*1.02,.02),(0,.045)],6).scale(1,1,sq).move(*c)
m=model('upla');rg=np.random.default_rng(2)
for l in range(9):
    R=.75-.075*l
    for i in range(int(R*2*np.pi/.23)+1):a=i/(int(R*2*np.pi/.23)+1)*2*np.pi+l;m.add('clay',upla((R*np.sin(a),l*.13,R*np.cos(a)),.13).copy(),(.47,.36,.25),uvs=3,noise=.5)
m.add('clay',lathe([(.75,0),(.55,.6),(.1,1.2),(0,1.22)],14),(.42,.32,.22));m.coll(-.75,0,-.75,.75,1.1,.75)
m=model('upla_wall')
for i in range(5):
    for j in range(3):m.add('clay',upla((0,0,0),.105).rot('x',90).move(i*.29+.03*rg.random(),j*.27+.12+.03*rg.random(),0),(.48,.36,.25),uvs=3,noise=.4)
def basket(n,fill,fc,top=.0):
    m=model(n);m.add('weave',lathe([(0,0),(.2,0),(.29,.2),(.31,.22),(.28,.215),(.2,.03),(0,.02)],18),(1,.8,.55),uvs=3)
    if fill:
        for i in range(26):
            a=i*2.4;r=.045*np.sqrt(i);m.add('fruit',lathe([(0,-.05),(.035,-.035),(.045,0),(.033,.035),(0,.045)],8).move(r*np.sin(a),.2+.05*(1-r/.25)+top,r*np.cos(a)),np.array(fc)*(.85+.3*rg.random()),noise=.2)
basket('tokri_aam',1,(.95,.68,.15));basket('tokri',0,None);basket('tokri_sabzi',1,(.55,.12,.2));basket('tokri_malta',1,(.95,.45,.05))
m=model('mirch') # drying chillies on cloth
s=sheet([[[x,.03+.01*np.sin(x*9+z*5),z] for x in np.linspace(-.8,.8,9)] for z in np.linspace(-.6,.6,7)]);m.add('cloth',s,(.93,.9,.82))
for i in range(420):x,z=rg.random()*1.3-.65,rg.random()*.9-.45;a=rg.random()*6.28;m.add('fruit',M([[x,.055,z],[x+.085*np.cos(a),.05,z+.085*np.sin(a)],[x+.02*np.sin(a),.085,z-.02*np.cos(a)]],[[0,1,2],[0,2,1]]),np.array((.75,.07,.04))*(.7+.5*rg.random()),noise=0)
# ------- laltain, radio, sandook, diya, samovar/chai, tyre, books
m=model('laltain');m.add('metal',lathe([(0,0),(.075,0),(.08,.02),(.07,.05),(.04,.065),(.035,.08)],14),(.35,.42,.38));m.add('glow',lathe([(.035,.08),(.055,.12),(.05,.17),(.03,.2),(0,.2)],12),(1,.75,.35));m.add('metal',lathe([(.05,.2),(.055,.215),(.03,.24),(.0,.26)],12),(.35,.42,.38));[m.add('metal',tube([(s*.07,.03,0),(s*.085,.12,0),(s*.05,.22,0)],.006,5),(.3,.35,.32)) for s in(1,-1)];m.add('metal',tube([(-.06,.2,0),(-.05,.33,0),(.05,.33,0),(.06,.2,0)],.004,5),(.3,.3,.3))
m=model('radio');m.add('wood',box(-.18,0,-.06,.18,.22,.06),(.9,.5,.3),uvs=2);m.add('weave',box(-.16,.09,.055,.05,.2,.064),(.9,.8,.55),uvs=6);m.add('metal',box(.06,.13,.055,.165,.2,.064),(.85,.8,.6));[m.add('metal',cyl((x,.05,.06),(x,.05,.08),.02),BRASS) for x in(-.11,0,.11)];m.add('metal',tube([(.15,.2,-.04),(.3,.62,-.1)],.004,4),(.7,.7,.7))
m=model('sandook');m.add('metal',box(-.55,0,-.32,.55,.42,.32),(.15,.42,.45));m.add('metal',box(-.57,.42,-.34,.57,.52,.34),(.72,.15,.12))
for x in(-.35,0,.35):
    for k in range(6):a=k*np.pi/3;m.add('metal',lathe([(0,0),(.035,0),(0,.006)],7).rot('x',90).move(x+.055*np.cos(a),.21+.055*np.sin(a),.322),(.95,.8,.25))
    m.add('metal',lathe([(0,0),(.03,0),(0,.008)],8).rot('x',90).move(x,.21,.324),(.85,.2,.25))
m.add('textile',box(-.5,.52,-.28,.5,.75,.28),uv=None,uvs=.45,noise=.05);m.coll(-.57,0,-.34,.57,.75,.34)
m=model('diya');m.add('clay',lathe([(0,0),(.035,0),(.055,.025),(.05,.028),(.03,.01),(0,.008)],12),CLAY);m.add('glow',lathe([(0,.02),(.01,.035),(.006,.055),(0,.075)],7,(0,0,.035)),(1,.7,.25))
m=model('chai');m.add('metal',lathe([(0,0),(.17,0),(.18,.015),(0,.012)],16),(.8,.78,.72))
for x,z in((-.07,.05),(.06,.07),(.0,-.08)):m.add('clay',lathe([(0,.015),(.025,.015),(.036,.06),(.032,.06),(.02,.045),(0,.045)],10,(x,0,z)),(.95,.93,.88));m.add('clay',lathe([(0,.052),(.03,.052)],10,(x,0,z)),(.62,.36,.18))
m=model('tyre');th=np.linspace(0,2*np.pi,21);m.add('metal',tube(np.stack([0*th,.3*np.cos(th),.3*np.sin(th)],1),.035,7,False),(.08,.08,.08))
m=model('danda');m.add('wood',cyl((0,0,0),(0,.62,0),.014,.02,8),WD,uvs=3)
m=model('gulli');m.add('wood',tube([(0,0,-.07),(0,0,-.03),(0,0,.03),(0,0,.07)],[.002,.016,.016,.002],8),(1,.8,.55),uvs=3)
m=model('kancha');m.add('glass',lathe([(0,-.02),(.012,-.016),(.02,0),(.012,.016),(0,.02)],12),(1,1,1))
# kite: diamond with bow + tail
m=model('patang');P=np.array([[0,.5,0],[.42,.05,-.05],[0,-.42,0],[-.42,.05,-.05],[0,.05,.02]]);k=M(P,[[4,0,1],[4,1,2],[4,2,3],[4,3,0]]);k2=k.copy();k2.F=k2.F[:,::-1];
for a,(q,c) in enumerate((([4,0,1],(.9,.12,.15)),([4,1,2],(1,.8,.1)),([4,2,3],(.9,.12,.15)),([4,3,0],(1,.8,.1)))):
    m.add('cloth',M(P[q],[[0,1,2]]),c,noise=0);m.add('cloth',M(P[q],[[0,2,1]]),c,noise=0)
m.add('wood',bar((0,-.42,.004),(0,.5,.004),.008),WD);m.add('wood',tube([(-.42,.05,-.05),(-.2,.13,.0),(0,.15,.01),(.2,.13,0),(.42,.05,-.05)],.004,4),WD);s=sheet([[[x*(1-.0*v),-.42-v*.28,.03*np.sin(v*5)] for x in(-.09,.09)] for v in np.linspace(0,1,4)]);m.add('cloth',s,(.15,.5,.3))
# peengh seat
m=model('peengh');m.add('wood',box(-.32,-.03,-.13,.32,.0,.13),(.95,.5,.3),uvs=1.5)
for x in(-.29,.29):m.add('cloth',cyl((x,0,0),(x,4.3,0),.016,n=6),(.85,.35,.25))
for x in(-.29,.29):
    for i in range(7):m.add('leafy',lathe([(0,-.05),(.05,0),(0,.05)],6).move(x,.5+i*.55,0),(1,.55,.05) if i%2 else (.95,.8,.1))
# khurli (manger), wood pile, fence, gate, bridge, ladder, clothesline, coop, boat? milk can
m=model('khurli');m.add('mud',lathe([(.62,0),(.66,.45),(.62,.58),(.5,.57),(.42,.35),(0,.3)],16).scale(1.8,1,.62),(.95,.85,.78),uvs=.8);s=lathe([(.45,.4),(.3,.56),(0,.62)],12).scale(1.8,1,.6);s.V[:,1]+=.06*hsh(s.V,9.);m.add('thatch',s,(.55,.75,.3),uvs=2);m.coll(-1.15,0,-.4,1.15,.6,.4)
m=model('lakri')
for l in range(4):
    for i in range(7-l):m.add('bark',cyl((-.7+.1*rg.random(),.09+l*.155,(i-(6-l)/2)*.18),(.7-.1*rg.random(),.09+l*.155,(i-(6-l)/2)*.18),.085,.08,8),(.85,.7,.55),uvs=1)
m.coll(-.7,0,-.6,.7,.65,.6)
m=model('baar') # bamboo/thorn fence 2m
for i in range(9):x=-1+i*.25;m.add('wood',cyl((x+.03*rg.random(),0,0),(x+.05*rg.random()-.02,1.05+.2*rg.random(),0),.022,.016,6),(1,.85,.6))
for y in(.35,.85):m.add('wood',cyl((-1.05,y,.02),(1.05,y+.03,.02),.018,n=6),(1,.85,.6))
m.coll(-1,0,-.08,1,1.1,.08)
m=model('pul') # canal bridge, brick arch with parapets  span along z 7m, width 3
W=1.6;zs=np.linspace(-4.2,4.2,21);top=lambda z:.55*(1-(z/4.2)**2)**1.0+.12
G=np.array([[[x,top(z),z] for x in(-W,0,W)] for z in zs]);g=grid(G)
if normals(g)[:,1].sum()<0:g.F=g.F[:,::-1]
m.add('dirt',g,uv=g.V[:,[0,2]]*.3)
for s in(-1,1):
    arch=lambda z:max(-1.6,-1.6+1.75*np.sqrt(max(0,1-(z/2.3)**2)))
    G=np.array([[[s*W,(arch(z) if v==0 else top(z)+.55 if v==1 else top(z)+.55),z] for v in(0,1)] for z in np.linspace(-4.2,4.2,41)]);
    for sx in(0,.26):
        q=grid(G.copy());q.V[:,0]+=s*sx; 
        if (normals(q)[:,0].mean()>0)!=((s>0)==(sx>0)):q.F=q.F[:,::-1]
        m.add('brick',q,(1,.94,.88),uv=q.V[:,[2,1]]*.6)
    G=np.array([[[s*(W+a),top(z)+.55,z] for a in(-.03,.29)] for z in zs]);q=grid(G)
    if normals(q)[:,1].sum()<0:q.F=q.F[:,::-1]
    m.add('brick',q,(1.,.97,.92),uv=q.V[:,[2,0]]*.6)
    m.coll(min(s*W,s*(W+.26)),-1,-4.2,max(s*W,s*(W+.26)),1.3,4.2)
G=np.array([[[x,max(-1.6,-1.6+1.75*np.sqrt(max(0,1-(z/2.3)**2))),z] for x in(-W-.26,W+.26)] for z in np.linspace(-2.3,2.3,25)]);q=grid(G)
if normals(q)[:,1].sum()>0:q.F=q.F[:,::-1]
m.add('brick',q,(.7,.65,.6),uv=q.V[:,[2,0]]*.6)
m=model('rassi') # clothes line with colourful cloth
for x in(-1.9,1.9):m.add('wood',cyl((x,0,0),(x,1.95,0),.035),WD,uvs=1);m.coll(x-.05,0,-.05,x+.05,1.9,.05)
ln=lambda x:1.85-.12*(1-(x/1.9)**2);m.add('cloth',tube([(x,ln(x),0) for x in np.linspace(-1.9,1.9,9)],.006,4),ROPE)
for i,(x,w,h,k) in enumerate(((-1.25,.8,1.05,0),(-.3,.75,.85,2),(.5,.6,1.1,1),(1.3,.8,.95,3))):
    G=np.array([[[x+(u-.5)*w,ln(x+(u-.5)*w)-v*h,.05*np.sin(u*9+i)*(.3+v)+(.012 if v>0 else 0)] for u in np.linspace(0,1,9)] for v in np.linspace(0,1,8)]);s=grid(G);uv=np.array([[u,1-v] for v in np.linspace(0,1,8) for u in np.linspace(0,1,9)])*.46+.02+np.array([[0,.5],[.5,.5],[0,0],[.5,0]][k]);b=s.copy();b.F=b.F[:,::-1];m.add('textile',s,uv=uv,noise=0);m.add('textile',b,uv=uv,noise=0)
m=model('darba');m.add('mud',box(-.7,0,-.45,.7,.65,.45),(.95,.88,.8),uvs=.8);m.add('thatch',bar((-.85,.68,0),(.85,.68,0),1.1,.1),(.9,.85,.75),uvs=1);m.add('dark',box(-.2,.05,.451,.2,.42,.455),(.05,.04,.03));m.coll(-.7,0,-.45,.7,.7,.45)
m=model('seerhi')
for x in(-.22,.22):m.add('wood',cyl((x,0,0),(x,3.4,-.9),.035,n=7),WD,uvs=1)
for i in range(9):t=(i+.7)/9.5;m.add('wood',cyl((-.24,3.4*t,-.9*t),(.24,3.4*t,-.9*t),.024,n=6),WD)
m=model('patthar');s=lathe([(0,-.1),(.3,.0),(.38,.12),(.3,.26),(.12,.33),(0,.34)],10);s.V*= (1+.35*(hsh(s.V,4.)-.5))[:,None];m.add('stone',s,(.85,.8,.72))
m=model('daanti');m.add('wood',cyl((0,-.12,0),(0,.02,0),.016),WD);m.add('metal',tube([(0,.02,0),(.06,.14,0),(.03,.26,0),(-.08,.32,0)],[.01,.012,.01,.003],5),(.6,.6,.62))
m=model('jhanda');m.add('wood',cyl((0,0,0),(0,3,0),.03),WD);s=sheet([[[x,2.95-v*.7*(1-x/1.3),.06*np.sin(x*7)] for x in np.linspace(0,1.2,8)] for v in(0,.5,1)]);m.add('cloth',s,(.1,.45,.2))
m=model('ghara_head');m.add('clay',pot(.75),(.9,.55,.38),uvs=2);m.add('cloth',lathe([(.05,-.0),(.10,.0),(.11,.025),(.07,.05),(.04,.03)],12).move(0,-.035,0),(.85,.15,.2))
for n in list(MO): MO[n].write(pk,rays=16 if n in('upla','mirch') else 22)
pk.save(TOOLS+'/out_props')
