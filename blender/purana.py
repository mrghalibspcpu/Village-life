"""1.0.2: things of the old days: potter, smith, weaver, grain roaster, mela, wedding, dada's sandook ... plus a horse, egret and peacock."""
from prims import *
import shutil,sys
WD=(.75,.62,.5);DK=(.5,.40,.33);RED=(.62,.10,.07);IRON=(.17,.16,.16);BRASS=(.80,.60,.24);CLAY=(.86,.50,.33);ROPE=(.72,.6,.42);SIL=(.62,.63,.66)
P5=[(.78,.10,.12),(.95,.70,.10),(.10,.45,.30),(.80,.20,.50),(.12,.32,.62),(.93,.42,.10)]
pk=Pack();MO={}
def model(n): m=Model(n);MO[n]=m;return m
def ring(r,t,n=20,k=6,y=0): return grid(np.array([[[ (r+t*np.cos(b))*np.cos(a),y+t*np.sin(b),(r+t*np.cos(b))*np.sin(a)] for b in np.linspace(0,2*np.pi,k,endpoint=False)] for a in np.linspace(0,2*np.pi,n+1)]),True)
def wheelV(r,t,sp=8,col=WD,hub=.05,w=.05): # wheel in the y-z plane, axis x
    L=[(out(ring(r,t).rot('z',90)),col)]
    for i in range(sp):
        a=i*2*np.pi/sp;L.append((bar((0,0,0),(0,r*np.cos(a),r*np.sin(a)),w*.6,w*.45),col))
    L.append((cyl((-hub*1.6,0,0),(hub*1.6,0,0),hub,n=10),DK));return L
def pot(s=1,n=18): return lathe([(0,.0),(.10,.005),(.19,.07),(.235,.17),(.22,.27),(.15,.345),(.10,.375),(.092,.41),(.13,.44),(.12,.45),(.08,.41),(.07,.3),(0,.25)],n).scale(s)
# ---- kumhar
m=model('chaak');m.add('stone',lathe([(0,0),(.16,0),(.12,.12),(.05,.16),(0,.17)],14),(.7,.65,.58));m.add('mud',lathe([(.62,-.04),(.60,.03),(.42,.05),(.40,.0)],24),(.8,.7,.6));m.coll(-.4,0,-.4,.4,.3,.4)
m=model('chaak_top');m.add('stone',lathe([(0,.16),(.42,.17),(.44,.20),(.42,.235),(0,.24)],28),(.62,.55,.48));m.add('mud',lathe([(.0,.24),(.17,.24),(.16,.27),(0,.28)],16),(.55,.42,.33))
m=model('mitti');s=lathe([(.6,0),(.5,.2),(.32,.38),(.1,.46),(0,.47)],16);s.V*=(1+.3*(hsh(s.V,5.)-.5))[:,None];m.add('mud',s,(.6,.46,.36));m.coll(-.4,0,-.4,.4,.45,.4)
m=model('bartan')
for i,(x,z,s) in enumerate([(-.9,0,.8),(-.45,.1,.9),(0,-.05,1),(.5,.08,.75),(.9,-.05,.9),(-.7,.5,.6),(-.2,.5,.7),(.35,.55,.55),(.75,.5,.65)]): m.add('clay',pot(s,14).move(x,.0,z),np.array(CLAY)*(.8+.4*(i%3)/2),uvs=2)
for i in range(7): m.add('clay',lathe([(0,0),(.05,0),(.075,.03),(.06,.028),(0,.015)],9,(-1+.3*i,0,.95)),CLAY)
m.coll(-1.1,0,-.2,1.1,.45,.7)
m=model('shard');G=np.array([[[.235*np.sin(a)*r,.02+.05*v,.235*np.cos(a)*r-.2] for a in np.linspace(-.45,.45,4)] for v,r in((0,.9),(1,1.0),(2,.96))]);m.add('clay',sheet(G),CLAY,uvs=2)
# ---- lohar
m=model('ahran');m.add('bark',cyl((0,0,0),(0,.42,0),.21,.2,14),(.8,.7,.6),uvs=2);m.add('metal',box(-.20,.42,-.085,.17,.56,.085),IRON);m.add('metal',box(-.13,.52,-.07,.13,.60,.07),IRON);m.add('metal',cyl((.13,.56,0),(.36,.57,0),.055,.012,9),IRON);m.coll(-.2,0,-.2,.25,.6,.2)
m=model('bhatti_lohar');m.add('mud',lathe([(.62,0),(.58,.35),(.5,.55),(.42,.58),(.34,.5),(.32,.38),(0,.36)],20),(.75,.62,.52),uvs=1);m.add('ember',lathe([(0,.45),(.18,.43),(.32,.38)],12),(1,.35,.07));m.add('dark',lathe([(.33,.41),(.36,.47),(.30,.45)],12),(.08,.07,.07))
m.add('wood',bar((-.62,.25,-.9),(-.62,.95,-.9),.06),DK);m.add('wood',bar((-1.3,.9,-.9),(-.1,.9,-.9),.05),DK)
for k in range(5): m.add('cloth',lathe([(.24-.02*(k%2),0),(.27,.05),(.24,.1)],14).rot('x',90).move(-.62,.45,-.75+.1*k),(.30,.17,.10))
m.add('metal',cyl((-.62,.42,-.25),(-.35,.38,-.1),.03),IRON);m.coll(-.95,0,-.95,.6,.7,.6)
m=model('hathora');m.add('wood',cyl((0,-.16,0),(0,.20,0),.015),WD);m.add('metal',box(-.03,.18,-.065,.03,.24,.065),IRON)
m=model('sansi');m.add('metal',tube([(-.02,-.2,0),(.01,.05,0),(-.012,.3,0)],.008,5),IRON);m.add('metal',tube([(.02,-.2,0),(-.01,.05,0),(.012,.3,0)],.008,5),IRON);m.add('ember',box(-.012,.28,-.012,.012,.46,.012),(1,.4,.08))
# ---- khaddi (handloom)
m=model('khaddi')
for x in(-.75,.75):
    for z in(-.8,.75): m.add('wood',bar((x,0,z),(x,1.55 if z<0 else .8,z),.08),WD,uvs=1)
    m.add('wood',bar((x,.72,-.8),(x,.72,.75),.07),WD,uvs=1);m.add('wood',bar((x,1.5,-.8),(x,1.5,.1),.06),WD,uvs=1)
for z,y in((-.8,1.5),(.1,1.5),(-.8,.72),(.75,.72)): m.add('wood',cyl((-.8,y,z),(.8,y,z),.04,n=9),WD,uvs=1)
G=np.array([[[x,.76,z] for x in np.linspace(-.6,.6,7)] for z in np.linspace(-.05,.72,6)]);s=sheet(G);m.add('textile',s,uv=np.stack([(s.V[:,0]+.6)/1.2*.46+.02,(s.V[:,2]+.05)/.8*.46+.52],1),noise=0)
for i in range(22): m.add('cloth',cyl((-.58+i*.055,.76,-.05),(-.58+i*.055,.75,-.8),.004,n=3),(.95,.90,.78) if i%4 else (.75,.12,.1))
for z in(-.28,-.36): m.add('wood',bar((-.65,1.0,z),(.65,1.0,z),.03),DK);m.add('cloth',sheet(np.array([[[x,y,z] for x in np.linspace(-.6,.6,5)] for y in(.6,.98)])),(.82,.78,.66))
m.add('wood',bar((-.6,.42,1.1),(.6,.42,1.1),.28,.05),WD,uvs=1)
for x in(-.5,.5): m.add('wood',bar((x,0,1.1),(x,.42,1.1),.06),WD)
m.coll(-.8,0,-.85,.8,1.4,.8);m.coll(-.6,0,.96,.6,.44,1.24)
# ---- danay bhoonne wali bhatti
m=model('bhatti');m.add('mud',lathe([(.75,0),(.72,.3),(.62,.5),(.5,.54),(.44,.5),(.42,.42)],22),(.88,.76,.66),uvs=1);m.add('metal',lathe([(.44,.52),(.40,.42),(.2,.36),(0,.35),(.2,.37),(.42,.44),(.46,.53)],20),IRON);m.add('fruit',lathe([(0,.44),(.2,.43),(.33,.41)],14),(.86,.64,.30));m.add('ember',box(-.16,.06,.70,.16,.28,.735),(1,.38,.08));m.coll(-.6,0,-.6,.6,.55,.6)
m=model('karahi');m.add('mud',lathe([(.5,0),(.5,.3),(.42,.42),(.36,.42)],18),(.85,.74,.64),uvs=1);m.add('metal',lathe([(.42,.5),(.36,.42),(.2,.37),(0,.36),(.2,.375),(.36,.43),(.44,.51)],20),IRON);m.add('fruit',lathe([(0,.45),(.2,.45),(.37,.45)],16),(.72,.40,.10))
for i in range(5): a=i*1.25;m.add('fruit',ring(.055,.014,12,5).move(.2*np.cos(a),.465,.2*np.sin(a)),(.95,.48,.08))
m.coll(-.42,0,-.42,.42,.5,.42)
m=model('thaal');m.add('metal',lathe([(0,.0),(.20,.0),(.225,.03),(.215,.03),(.19,.012),(0,.012)],22),BRASS)
for i in range(12):
    a=i*2.4;r=.045*np.sqrt(i);m.add('fruit',lathe([(0,0),(.025,.006),(.034,.03),(.024,.054),(0,.062)],9,(r*np.cos(a),.012,r*np.sin(a))),(.95,.62,.14))
for i in range(4): a=i*1.57;m.add('fruit',lathe([(0,0),(.025,.006),(.034,.03),(.024,.054),(0,.062)],9,(.04*np.cos(a),.066,.04*np.sin(a))),(.95,.62,.14))
# ---- choorian stand, khilonay
m=model('choorian')
for x in(-.5,.5): m.add('wood',bar((x,0,-.12),(x,1.15,0),.045),WD);m.add('wood',bar((x,0,.18),(x,1.15,0),.045),WD)
for j,y in enumerate((.45,.75,1.05)):
    m.add('wood',cyl((-.55,y,0),(.55,y,0),.018),WD)
    for i in range(15): m.add('glass',ring(.075,.009,12,4).rot('z',90).rot('y',(i%3-1)*8).move(-.46+i*.066,y-.06,0),np.array(P5[(i//2+j)%6])*1.25)
m.coll(-.55,0,-.2,.55,1.15,.2)
def phirki(m,x,y,z,c,s=1):
    m.add('wood',cyl((x,y-.5*s,z),(x,y,z),.007),WD)
    for i in range(4):
        a=i*np.pi/2+.3;p=lambda r,b,d:(x+r*np.cos(a+b),y+r*np.sin(a+b),z+d);m.add('cloth',sheet(np.array([[p(0,0,.01),p(.13*s,0,.012)],[p(.10*s,.8,.05),p(.13*s,.5,.012)]])),P5[(c+i)%6])
m=model('khilonay');m.add('wood',box(-.7,.5,-.35,.7,.55,.35),WD,uvs=1)
for x in(-.62,.62):
    for z in(-.28,.28): m.add('wood',bar((x,0,z),(x,.5,z),.05),WD)
m.add('cloth',sheet(np.array([[[x,y,.355+.02*np.sin(x*18)] for x in np.linspace(-.72,.72,22)] for y in(.12,.54)])),(.75,.12,.14))
for i in range(6): phirki(m,-.55+i*.22,1.15+.08*(i%2),-.2,i)
for i in range(7):
    x=-.55+.18*i;c=P5[i%6]
    m.add('wood',lathe([(0,.55),(.05,.60),(.055,.66),(.02,.70),(.008,.74),(0,.74)],10,(x,0,.12)),c) if i%2 else m.add('wood',join([lathe([(0,.55),(.045,.55),(.03,.62),(.035,.66),(0,.69)],10,(x,0,.12)),lathe([(0,.67),(.03,.69),(.03,.73),(0,.75)],9,(x,0,.12))]),c)
m.coll(-.7,0,-.35,.7,.6,.35)
# ---- mela: chandol, shamiana, jhandiyan
m=model('chandol')
for s in(-.62,.62):
    for z in(-1.05,1.05): m.add('wood',bar((s,0,z),(s,2.25,0),.10),(.70,.22,.14),uvs=1)
    m.add('wood',bar((s,.7,-.72),(s,.7,.72),.07),WD,uvs=1);m.coll(s-.08,0,-1.1,s+.08,1.2,1.1)
m.add('metal',cyl((-.75,2.22,0),(.75,2.22,0),.04),IRON)
m=model('chandol_ghera')
for s in(-.45,.45):
    for i in range(4):
        a=i*np.pi/4;c=P5[i%6];m.add('wood',bar((s,-1.62*np.cos(a),-1.62*np.sin(a)),(s,1.62*np.cos(a),1.62*np.sin(a)),.07,.05),c)
    m.add('wood',out(ring(1.15,.028,28,5).rot('z',90)).move(s,0,0),(.92,.68,.15))
for i in range(8): a=i*np.pi/4;m.add('metal',cyl((-.46,1.58*np.cos(a),1.58*np.sin(a)),(.46,1.58*np.cos(a),1.58*np.sin(a)),.016,n=6),IRON)
m=model('chandol_seat')
for s in(-.36,.36): m.add('metal',tube([(s,0,0),(s,-.30,-.17),(s,-.62,-.19)],.012,5),IRON);m.add('metal',tube([(s,0,0),(s,-.35,.17),(s,-.62,.19)],.012,5),IRON)
m.add('wood',box(-.38,-.65,-.21,.38,-.61,.21),P5[1]);m.add('wood',box(-.38,-.62,-.21,.38,-.30,-.18),P5[0]);m.add('wood',box(-.38,-.62,.18,.38,-.48,.21),P5[4])
m=model('shamiana')
for x in(-1.6,1.6):
    for z in(-1.2,1.2): m.add('wood',cyl((x,0,z),(x,2.25,z),.035),(.75,.2,.15) if x*z>0 else (.9,.7,.2));m.coll(x-.06,0,z-.06,x+.06,2,z+.06)
us=np.linspace(-1,1,17)
for k in range(8):
    x0,x1=-1.7+k*.425,-1.7+(k+1)*.425;G=np.array([[[x,2.22+.55*(1-abs(z)/1.3)-.06*np.sin(np.pi*abs(z)/1.3)-.05*(1-(x/1.7)**2)*0,z] for x in np.linspace(x0,x1,3)] for z in np.linspace(-1.3,1.3,9)]);m.add('cloth',sheet(G),P5[0] if k%2 else (.96,.90,.74))
for sz in(-1.3,1.3): m.add('cloth',sheet(np.array([[[x,2.24-v*(.16+.08*abs(np.sin(x*7.4))),sz] for x in np.linspace(-1.7,1.7,29)] for v in(0,1)])),P5[1])
m=model('jhandiyan') # 1 m long unit along x, sagging handled by placement
m.add('cloth',cyl((0,0,0),(1,0,0),.006,n=4),ROPE)
for i in range(4): x=.05+i*.25;m.add('cloth',sheet(np.array([[(x,0,0),(x+.18,0,0)],[(x+.09,-.24,.02),(x+.095,-.24,.02)]])),P5[i%6])
# ---- music, wedding
m=model('dhol');G=lathe([(0,-.27),(.15,-.27),(.165,-.22),(.20,-.08),(.205,0),(.20,.08),(.165,.22),(.15,.27),(0,.27)],20).rot('z',90);m.add('wood',G,(.62,.24,.12),uvs=1)
for s in(-1,1): m.add('cloth',lathe([(0,.0),(.155,.0),(.16,-.02),(.165,-.03)],20).rot('z',-90*s).move(s*.278,0,0),(.92,.86,.72))
for i in range(10): a=i*.628;m.add('cloth',cyl((-.26,.165*np.cos(a),.165*np.sin(a)),(.26,.165*np.cos(a+.314),.165*np.sin(a+.314)),.006,n=3),(.93,.75,.25) if i%2 else RED)
m=model('gramophone');m.add('wood',box(-.2,0,-.2,.2,.18,.2),(.6,.28,.15),uvs=1);m.add('dark',lathe([(0,.185),(.16,.185),(.16,.195),(0,.197)],22),(.03,.03,.03));m.add('metal',tube([(.0,.21,.12),(.08,.26,-.05),(.12,.36,-.16),(.06,.50,-.14)],[.012,.016,.024,.04],8),BRASS);m.add('metal',(lambda q:q.rot('x',58).move(.05,.50,-.12))(sheet(np.array([[[r*np.cos(a),h,r*np.sin(a)] for a in np.linspace(0,2*np.pi,17)] for r,h in((.035,0),(.06,.12),(.12,.24),(.21,.31),(.235,.315))]))),BRASS)
m=model('doli');m.add('wood',box(-.55,.18,-.4,.55,.26,.4),RED)
for x in(-.52,.52):
    for z in(-.37,.37): m.add('wood',cyl((x,.2,z),(x,1.12,z),.025),(.9,.65,.15))
m.add('cloth',lathe([(.78,1.1),(.6,1.22),(.3,1.36),(0,1.42)],4).rot('y',45).scale(1,1,.74),(.75,.08,.14));m.add('wood',cyl((-1.5,1.28,0),(1.5,1.28,0),.04),(.85,.6,.2))
for z in(-.39,.39): m.add('cloth',sheet(np.array([[[x,y,z+.025*np.sin(x*25)] for x in np.linspace(-.54,.54,20)] for y in(.28,1.12)])),(.85,.12,.22) if z<0 else (.93,.62,.12))
m.coll(-.55,0,-.4,.55,1.2,.4)
# ---- ghar ki cheezein
m=model('okhli');m.add('wood',lathe([(.20,0),(.15,.18),(.17,.36),(.20,.44),(.16,.45),(.12,.34),(0,.3)],16),(.68,.5,.36),uvs=2);m.coll(-.18,0,-.18,.18,.45,.18)
m=model('moosal');m.add('wood',cyl((0,0,0),(0,1.25,0),.032,n=8),(.62,.45,.32));m.add('metal',lathe([(.036,0),(.037,.08),(.033,.09)],10),IRON)
m=model('chhaj');G=np.array([[[x,.02+.16*max(0,-z*2.2)**2+.05*abs(x*2.4)**3,z] for x in np.linspace(-.26,.26,8)] for z in np.linspace(-.28,.28,7)]);s=sheet(G);m.add('weave',s,(.9,.78,.5),uv=np.stack([s.V[:,0],s.V[:,2]],1)*4);m.add('fruit',lathe([(.17,.03),(.1,.045),(0,.055)],12),(.88,.68,.34))
m=model('silbatta');s=box(-.16,0,-.24,.16,.07,.24);m.add('stone',s,(.55,.52,.5),uvs=2);m.add('stone',cyl((-.15,.10,.03),(.15,.10,.03),.04,n=10),(.5,.47,.45));m.add('green',lathe([(0,.075),(.05,.075),(.03,.09),(0,.095)],8,(0,0,-.12)),(.25,.5,.12))
m=model('pankhi');m.add('wood',cyl((0,-.2,0),(0,.0,0),.011),RED);s=sheet(np.array([[[r*np.cos(a),.16+r*np.sin(a),0] for a in np.linspace(0,2*np.pi,19)] for r in(.01,.1,.16)]));m.add('textile',s,uv=np.stack([s.V[:,0]+.25,s.V[:,1]+.1],1)*.9,noise=0)
m=model('lota');m.add('metal',lathe([(0,0),(.06,.0),(.10,.05),(.10,.10),(.055,.15),(.055,.18),(.08,.205),(.07,.20),(.045,.16),(0,.12)],16),BRASS)
m=model('takhti');m.add('wood',box(-.13,0,-.008,.13,.34,.008),(.93,.88,.74),uvs=1);m.add('wood',box(-.025,.34,-.008,.025,.42,.008),(.93,.88,.74))
for i in range(4): m.add('dark',box(-.10,.06+i*.065,.0085,.08-.03*(i%2),.075+i*.065,.0095),(.06,.05,.07))
m=model('pinjra');m.add('metal',lathe([(.14,0),(.145,.015),(.14,.02)],16),IRON)
for i in range(12): a=i*.5236;m.add('metal',tube([(.14*np.cos(a),0,.14*np.sin(a)),(.14*np.cos(a),.24,.14*np.sin(a)),(.08*np.cos(a),.33,.08*np.sin(a)),(0,.37,0)],.004,4),IRON)
m.add('green',lathe([(0,.09),(.03,.12),(.035,.17),(.025,.21),(.03,.24),(0,.27)],10),(.15,.62,.18));m.add('fruit',lathe([(0,.24),(.012,.245),(0,.26)],6,(0,0,.032)),(.9,.12,.08));m.add('metal',cyl((0,.37,0),(0,.5,0),.004,n=4),IRON)
# ---- games
m=model('gend');m.add('textile',lathe([(0,-.09),(.05,-.075),(.08,-.04),(.09,0),(.08,.04),(.05,.075),(0,.09)],14),uvs=2.2,noise=0)
m=model('latoo');m.add('wood',lathe([(0,0),(.008,.01),(.035,.045),(.045,.07),(.035,.095),(.012,.105),(.012,.12),(0,.12)],14),(.85,.2,.12));m.add('wood',lathe([(.0445,.066),(.046,.071),(.0445,.076)],14),(.95,.8,.2))
for i in range(4):
    m=model('pithu%d'%i);s=lathe([(0,0),(.11-.01*i,.0),(.125-.012*i,.02),(.115-.012*i,.042),(0,.045)],10);s.V[:,[0,2]]*=(1+.22*(hsh(s.V+i*3.1,8.)-.5))[:,None];m.add('stone',s,[(.75,.66,.55),(.62,.5,.42),(.8,.72,.62),(.58,.55,.52)][i])
m=model('rassi_kood');t=np.linspace(0,np.pi,17);m.add('cloth',tube(np.stack([.42*np.cos(t),-.78*np.sin(t),0*t],1),.011,5),(.85,.2,.2))
# ---- cycle of the daakiya
m=model('cycle')
for z in(-.52,.52): [m.add('metal' if i else 'dark',q.move(0,.34,z),(.05,.05,.05) if i==0 else SIL) for i,(q,c) in enumerate(wheelV(.33,.016,10,w=.008,hub=.02))]
F=[((0,.34,-.52),(0,.72,-.18)),((0,.34,-.52),(0,.32,-.05)),((0,.32,-.05),(0,.80,-.20)),((0,.32,-.05),(0,.72,.34)),((0,.74,-.18),(0,.76,.34)),((0,.34,.52),(0,.94,.32))]
for a,b in F: m.add('metal',cyl(a,b,.017,n=7),(.08,.12,.10))
m.add('metal',tube([(-.28,.92,.18),(-.2,.98,.30),(0,.95,.32),(.2,.98,.30),(.28,.92,.18)],.012,6),SIL);m.add('dark',lathe([(0,0),(.09,.0),(.10,.03),(0,.06)],10).scale(.8,1,1.3).move(0,.82,-.22),(.18,.09,.05));m.add('metal',bar((-.09,.68,-.55),(.09,.68,-.55),.34,.015),IRON);m.add('cloth',box(-.17,.42,-.70,-.08,.70,-.34),(.42,.36,.2));m.add('cloth',box(.08,.42,-.70,.17,.70,-.34),(.42,.36,.2));m.coll(-.2,0,-.85,.2,.9,.85)
# ---- tonga (wheels separate: gaari_wheel)
m=model('tonga');Y=.98
m.add('wood',box(-.62,Y-.06,-.75,.62,Y,.75),(.55,.2,.12),uvs=1);m.add('wood',box(-.62,Y,-.06,.62,Y+.34,.0),(.72,.2,.12),uvs=1);m.add('cloth',box(-.6,Y+.02,.05,.6,Y+.14,.55),(.75,.12,.12));m.add('cloth',box(-.6,Y+.02,-.58,.6,Y+.14,-.10),(.75,.12,.12))
for x in(-.62,.62):
    m.add('wood',box(x-.02,Y,-.75,x+.02,Y+.26,.75),(.80,.58,.16),uvs=1);m.add('wood',cyl((x*.72,Y-.05,.7),(x*.56,1.02,2.6),.032),(.72,.45,.2))
    for z in(-.7,.62): m.add('metal',cyl((x,Y,z),(x,2.05,z),.014,n=6),BRASS)
G=np.array([[[x,2.04+.22*np.cos(x*1.75)-.02,z] for x in np.linspace(-.72,.72,9)] for z in np.linspace(-.86,.80,5)]);m.add('cloth',sheet(G),(.93,.88,.72));m.add('cloth',sheet(np.array([[[x,2.02+.22*np.cos(x*1.75)-v*(.1+.05*abs(np.sin(x*14))),.81] for x in np.linspace(-.72,.72,25)] for v in(0,1)])),RED)
m.add('metal',cyl((-.72,.56,-.05),(.72,.56,-.05),.03),IRON);m.add('metal',lathe([(0,0),(.05,0),(.06,.1),(.02,.14),(0,.15)],10,(.66,Y+.3,.72)),BRASS)
# ---- gurr: ganne ka belna and its karah
m=model('belna');m.add('wood',box(-.5,0,-.35,.5,.35,.35),WD,uvs=1);m.add('wood',box(-.5,.95,-.3,.5,1.1,.3),WD,uvs=1)
for x in(-.45,.45): m.add('wood',box(x-.06,.3,-.25,x+.06,1.0,.25),DK,uvs=1)
for x in(-.24,0,.24): m.add('metal',cyl((x,.35,0),(x,.95,0),.105,n=14),(.36,.33,.31))
m.coll(-.5,0,-.4,.5,1.1,.4)
m=model('belna_drive');m.add('wood',cyl((0,.9,0),(0,1.55,0),.08),DK);m.add('wood',tube([(0,1.45,0),(1.8,1.55,0),(3.6,1.05,0)],[.07,.06,.045],8),WD,uvs=1)
m=model('gurr_karah');m.add('mud',lathe([(1.0,0),(1.0,.35),(.85,.5),(.75,.5)],24),(.82,.7,.6),uvs=1);m.add('metal',lathe([(.9,.62),(.82,.5),(.6,.42),(0,.4),(.6,.43),(.82,.52),(.92,.62)],26),IRON);m.add('fruit',lathe([(0,.54),(.5,.54),(.83,.54)],22),(.50,.26,.07));m.add('ember',box(-.22,.05,.95,.22,.3,1.0),(1,.38,.08));m.coll(-.85,0,-.85,.85,.6,.85)
# ---- kahani: sandook, chaabi, khat
m=model('dada_sandook');m.add('wood',box(-.48,.06,-.28,.48,.50,.28),(.50,.20,.12),uvs=1.4)
for x in(-.42,0,.42): m.add('metal',box(x-.03,.05,.281,x+.03,.50,.29),BRASS)
for y in(.10,.44): m.add('metal',box(-.48,y-.02,.281,.48,y+.02,.288),BRASS)
for x in(-.44,.44):
    for z in(-.24,.24): m.add('wood',box(x-.04,0,z-.04,x+.04,.07,z+.04),DK)
m.add('dark',box(-.44,.47,-.24,.44,.503,.24),(.09,.05,.04));m.add('metal',box(-.05,.34,.29,.05,.46,.32),BRASS);m.coll(-.48,0,-.28,.48,.6,.28)
m=model('dada_lid');th=np.linspace(0,np.pi,9);G=np.array([[[x,.02+.13*np.sin(t),.28-.28*np.cos(t)-.28+.28] for t in th] for x in np.linspace(-.48,.48,7)]);s=sheet(G);m.add('wood',s,(.52,.21,.13),uvs=1.4)
for x in(-.48,.48): m.add('wood',M([[x,.02,0],[x,.02,.56],*[[x,.02+.13*np.sin(t),.28-.28*np.cos(t)] for t in th]],[[1,2+i,3+i] for i in range(8)]+[[1,3+i,2+i] for i in range(8)]),(.45,.18,.1))
for x in(-.42,0,.42): m.add('metal',sheet(np.array([[[x+u,.026+.13*np.sin(t),.28-.284*np.cos(t)] for t in th] for u in(-.03,.03)])),BRASS)
m=model('chaabi');m.add('metal',out(ring(.035,.008,12,5)).rot('x',90).move(0,.0,0),BRASS);m.add('metal',cyl((0,-.035,0),(0,-.15,0),.008),BRASS);m.add('metal',box(0,-.15,-.004,.035,-.125,.004),BRASS)
m=model('chitthi');s=sheet(np.array([[[x,.01+.012*np.sin(z*30),z] for x in np.linspace(-.08,.08,3)] for z in np.linspace(-.11,.11,7)]));m.add('cloth',s,(.95,.88,.70))
for i in range(6): m.add('dark',box(-.06,.026,-.085+i*.03,.06-.03*(i%2),.028,-.079+i*.03),(.12,.1,.2))
m=model('aynak')
for x in(-.035,.035): m.add('metal',out(ring(.028,.0035,14,5)).rot('x',90).move(x,.03,0),BRASS)
m.add('metal',cyl((-.008,.035,0),(.008,.035,0),.003,n=4),BRASS)
for x in(-.063,.063): m.add('metal',cyl((x,.035,0),(x,.03,-.12),.003,n=4),BRASS)
m=model('chhappar_chhota') # craftsman's shade
for x in(-1.5,1.5):
    for z,h in((-1.2,1.95),(1.2,2.45)): m.add('bark',cyl((x,0,z),(x,h,z),.06,n=8),(.8,.7,.6),uvs=2);m.coll(x-.08,0,z-.08,x+.08,2,z+.08)
for z,h in((-1.2,1.95),(1.2,2.45)): m.add('bark',cyl((-1.7,h,z),(1.7,h,z),.05,n=7),(.75,.65,.55),uvs=2)
rg=np.random.default_rng(4);top=np.array([[[x,1.92+.52*(v)+.10+.05*rg.random(),-1.55+3.1*v+(.1*rg.random() if v in(0,1) else 0)] for x in np.linspace(-1.95,1.95,14)] for v in np.linspace(0,1,7)]);s=grid(top)
if normals(s)[:,1].sum()<0:s.F=s.F[:,::-1]
b=M(top.reshape(-1,3)-[0,.13,0],s.F[:,::-1]);m.add('thatch',s,(1,.96,.88),uv=s.V[:,[0,2]]*.55);m.add('thatch',b,(.6,.54,.48),uv=b.V[:,[0,2]]*.55)
for e in(top[0],top[-1],top[:,0],top[:,-1]): m.add('thatch',sheet(np.array([e,e-[0,.13,0]])),(.8,.74,.66),uvs=1)
only=[a for a in sys.argv[1:] if a in MO]
for n in(only or list(MO)): MO[n].write(pk,rays=14 if n in('choorian','khilonay','khaddi') else 18)
pk.save(TOOLS+'/out_purana')
if not only:
    for e in('.bin','.json'): shutil.copy(TOOLS+'/out_purana'+e,ROOT+'/../game/assets/models/purana'+e)
