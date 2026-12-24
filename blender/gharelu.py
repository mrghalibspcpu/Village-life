"""1.0.5: everything an old Punjabi home needed. Small things stand on y=0; wall things have their back at z=0 and face +z."""
from prims import *
import shutil
WD=(.75,.62,.5);DK=(.45,.34,.27);RED=(.62,.12,.08);IRON=(.17,.16,.16);BRASS=(.82,.62,.25);CLAY=(.86,.50,.33);SIL=(.66,.67,.70);TIN=(.52,.55,.58);REED=(.88,.76,.5);ROPE=(.72,.6,.42);MUD=(1,.96,.9);COP=(.72,.38,.22)
pk=Pack();MO={}
def model(n):m=Model(n);MO[n]=m;return m
def soft(x0,y0,z0,x1,y1,z1,r=.05,n=9,e=0): # pillow / folded cloth (e: how thick the edge stays)
    a=np.linspace(-1,1,n);cx,cz=(x0+x1)/2,(z0+z1)/2;rx,rz=(x1-x0)/2,(z1-z0)/2;G=[]
    for s in(1,-1):
        P=np.array([[[cx+rx*u,(y0+y1)/2+s*(y1-y0)/2*(e+(1-e)*(1-abs(u)**6)**.4*(1-abs(v)**6)**.4),cz+rz*v] for u in a] for v in a]);q=grid(P)
        if (normals(q)[:,1]*s).sum()<0:q.F=q.F[:,::-1]
        G.append(q)
    if e: # the side of the fold
        L=[(-1,v) for v in a]+[(u,1) for u in a]+[(1,-v) for v in a]+[(-u,-1) for u in a];ym=(y0+y1)/2;h=(y1-y0)/2*e;G.append(out(grid(np.array([[[cx+rx*u*(1+k),ym+s*h,cz+rz*v*(1+k)] for u,v in L] for s,k in((-1,0),(0,.03),(1,0))]))))
    return join(G)
def fold(m,x0,y0,z0,x1,z1,cols,h=.09,mat='weave'):
    y=y0
    for c in cols:
        s=soft(x0,y,z0,x1,y+h*1.05,z1,e=.72);m.add(mat,s,c,uvs=1.3,noise=.05);y+=h
    return y
def sack(m,x,z,s=1,c=(.80,.66,.44),h=.72,r=.26):
    q=lathe([(0,0),(r*.9,.01),(r*1.08,h*.18),(r*1.04,h*.5),(r*.86,h*.78),(r*.34,h*.9),(r*.2,h*.93),(r*.42,h*1.04),(0,h*.98)],16).scale(s);q.V[:,[0,2]]*=(1+.16*(hsh(q.V+x*3,6.)-.5))[:,None];q.V[:,1]*=1+.05*np.sin(np.arctan2(q.V[:,0],q.V[:,2])*2+x);m.add('weave',q.move(x,0,z),c,uvs=3);m.add('cloth',lathe([(r*.24,h*.9),(r*.27,h*.92),(r*.24,h*.945)],10).scale(s).move(x,0,z),RED)
LEG=lambda h,k=1:lathe([(.028*k,0),(.038*k,.02),(.024*k,.06*h/.45),(.045*k,.14*h/.45),(.026*k,.2*h/.45),(.04*k,.27*h/.45),(.044*k,h),(0,h)],10)
P5=[(.72,.12,.13),(.92,.68,.14),(.12,.42,.32),(.74,.22,.46),(.14,.32,.58),(.88,.42,.14)]
# ---------- big furniture
m=model('palang') # painted, turned bed with a carved head board
for x in(-.62,.62):
    for z in(-.95,.95):m.add('wood',LEG(.46,1.5).move(x,0,z),(.80,.24,.12));m.add('wood',cyl((x,.46,z),(x,1.35 if z<0 else .82,z),.03,n=8),(.80,.24,.12));m.add('metal',lathe([(0,0),(.035,.01),(.045,.05),(.02,.09),(0,.1)],9).move(x,1.35 if z<0 else .82,z),BRASS)
m.add('wood',box(-.62,.36,-.98,.62,.46,-.92),RED,uvs=1);m.add('wood',box(-.62,.36,.92,.62,.46,.98),RED,uvs=1);m.add('wood',box(-.65,.36,-.95,-.59,.46,.95),RED,uvs=1);m.add('wood',box(.59,.36,-.95,.65,.46,.95),RED,uvs=1)
m.add('wood',box(-.6,.62,-.965,.6,1.12,-.935),(.62,.36,.22),uvs=1);m.add('wood',box(-.6,1.12,-.975,.6,1.2,-.925),RED,uvs=1);m.add('wood',box(-.6,.70,.935,.6,.76,.965),RED,uvs=1)
for x in np.linspace(-.42,.42,4):
    for k in range(6):a=k*np.pi/3;m.add('metal',lathe([(0,0),(.04,0),(0,.008)],7).rot('x',90).move(x+.055*np.cos(a),.88+.055*np.sin(a),-.934),[(.95,.8,.3),(.2,.5,.35)][k%2])
m.add('weave',soft(-.62,.42,-.95,.62,.58,.95),(.93,.88,.76),uvs=1.2);m.add('textile',soft(-.64,.50,-.30,.64,.625,.97),uvs=.5,noise=.05);m.add('cloth',soft(-.48,.56,-.86,-.04,.72,-.5),(.95,.92,.84));m.add('cloth',soft(.04,.56,-.86,.48,.72,-.5),(.88,.35,.38));m.coll(-.66,0,-1,.66,.6,1)
m=model('petti') # the big tin chest of the dowry, quilts on top
m.add('metal',box(-.78,.14,-.42,.78,.92,.42),(.30,.46,.52));m.add('metal',box(-.80,.92,-.44,.80,1.0,.44),(.26,.41,.47))
for x in(-.7,.7):
    for z in(-.34,.34):m.add('brick',box(x-.09,0,z-.07,x+.09,.14,z+.07),(.9,.8,.75),uvs=2)
for x in(-.78,-.26,.26,.78):m.add('metal',box(x-.022,.14,.42,x+.022,.92,.432),TIN)
for x in(-.52,0,.52):
    for k in range(8):a=k*np.pi/4;m.add('metal',lathe([(0,0),(.05,0),(0,.008)],7).rot('x',90).move(x+.09*np.cos(a),.52+.09*np.sin(a),.421),P5[(k%2)*1])
    m.add('metal',lathe([(0,0),(.045,0),(0,.01)],9).rot('x',90).move(x,.52,.422),(.95,.9,.7))
m.add('metal',box(-.04,.84,.44,.04,.98,.46),BRASS)
fold(m,-.72,1.0,-.38,.02,.38,[(.72,.16,.2),(.95,.9,.78),(.16,.36,.5),(.9,.62,.2)],.105);y=fold(m,.08,1.0,-.38,.72,.38,[(.2,.44,.34),(.86,.42,.5)],.115);m.add('textile',soft(.08,y,-.38,.72,y+.14,.38,e=.7),uvs=.6,noise=.05);m.coll(-.8,0,-.44,.8,1.45,.44)
m=model('bharola') # mud grain bin with a small door at the foot
s=lathe([(.0,.0),(.44,.0),(.47,.12),(.49,.7),(.47,1.25),(.38,1.46),(.22,1.55),(.2,1.6),(.27,1.63),(.25,1.68),(0,1.72)],20);s.V[:,[0,2]]*=(1+.05*(hsh(s.V,4.)-.5))[:,None];m.add('mud',s,MUD,uvs=.8);m.add('wood',box(-.09,.16,.455,.09,.34,.50),DK,uvs=2);m.add('metal',box(-.015,.24,.50,.015,.26,.525),IRON)
for y in(.62,1.05):
    for k in range(18):a=k*np.pi/9;m.add('mud',lathe([(0,0),(.035,.0),(0,.02)],7).rot('x',90).move(0,y,.482).rot('y',np.degrees(a)),(.94,.62,.45) if k%2 else (1.1,1.08,1.05))
m.coll(-.45,0,-.45,.45,1.7,.45)
m=model('almari') # food safe with wire-net doors
m.add('wood',box(-.5,.12,-.22,.5,1.52,-.18),DK,uvs=1);m.add('wood',box(-.5,.12,-.22,-.46,1.52,.22),(.62,.42,.3),uvs=1);m.add('wood',box(.46,.12,-.22,.5,1.52,.22),(.62,.42,.3),uvs=1);m.add('wood',box(-.54,1.5,-.25,.54,1.56,.26),(.55,.36,.26),uvs=1)
for y in(.12,.58,1.04):m.add('wood',box(-.46,y,-.2,.46,y+.03,.2),(.62,.42,.3),uvs=1)
for x in(-.46,.46):
    for z in(-.18,.18):m.add('wood',box(x-.03,0,z-.03,x+.03,.14,z+.03),DK)
for a,b in((-.46,-.005),(.005,.46)):
    for q in((a,.14,.2,a+.045,1.5,.225),(b-.045,.14,.2,b,1.5,.225),(a,.14,.2,b,.2,.225),(a,1.44,.2,b,1.5,.225),(a,.76,.2,b,.82,.225)):m.add('wood',box(*q),(.66,.45,.32),uvs=1)
    for i in range(1,9):x=a+.045+i*(b-a-.09)/9;m.add('metal',box(x-.0015,.2,.21,x+.0015,1.44,.213),TIN)
    for i in range(1,24):y=.2+i*1.24/24;m.add('metal',box(a+.04,y-.0015,.21,b-.04,y+.0015,.213),TIN)
for i,(x,y) in enumerate(((-.3,.61),(-.08,.61),(.2,.61),(-.25,1.07),(.05,1.07),(.3,1.07),(-.2,.15),(.18,.15))):m.add('metal' if i%3 else 'clay',lathe([(0,0),(.07,0),(.10,.05),(.095,.13),(.07,.16),(.08,.18),(0,.17)],12).move(x,y,0),[CLAY,BRASS,SIL][i%3])
m.coll(-.52,0,-.24,.52,1.56,.26)
m=model('paalna') # cradle in a frame, with a doll in it
for x in(-.5,.5):
    m.add('wood',bar((x,0,-.3),(x,.86,0),.04),RED);m.add('wood',bar((x,0,.3),(x,.86,0),.04),RED);m.add('wood',bar((x,.16,-.26),(x,.16,.26),.03),(.85,.6,.15))
m.add('wood',cyl((-.55,.86,0),(.55,.86,0),.022),(.85,.6,.15));m.add('wood',box(-.4,.3,-.2,.4,.33,.2),WD)
for z in(-.2,.2):
    for x in np.linspace(-.38,.38,8):m.add('wood',cyl((x,.32,z),(x,.52,z),.009,n=6),P5[int(x*20)%6])
    m.add('wood',cyl((-.4,.52,z),(.4,.52,z),.014,n=7),RED)
for x in(-.38,.38):
    m.add('wood',box(x-.015,.32,-.2,x+.015,.56,.2),(.85,.6,.15),uvs=1)
    for z in(-.16,.16):m.add('cloth',cyl((x,.54,z),(x*1.05,.86,0),.006,n=5),ROPE)
m.add('textile',soft(-.36,.33,-.18,.36,.42,.18),uvs=.8,noise=.05);m.add('cloth',soft(-.34,.39,-.12,-.16,.47,.12),(.95,.93,.86));m.coll(-.52,0,-.3,.52,.8,.3)
m=model('silai') # hand sewing machine on a low table
m.add('wood',box(-.42,.40,-.24,.42,.44,.24),WD,uvs=1)
for x in(-.38,.38):
    for z in(-.2,.2):m.add('wood',LEG(.4,.8).move(x,0,z),DK)
m.add('wood',box(-.24,.44,-.1,.24,.50,.1),(.6,.34,.2),uvs=2);m.add('metal',box(-.22,.50,-.075,.22,.515,.075),IRON);m.add('metal',tube([(.16,.51,0),(.165,.66,0),(.13,.73,0),(0,.745,0),(-.12,.735,0),(-.16,.70,0),(-.165,.58,0)],[.05,.038,.036,.03,.028,.026,.018],10),(.05,.05,.055));m.add('metal',cyl((-.165,.6,0),(-.165,.52,0),.006),SIL);m.add('metal',lathe([(.035,-.012),(.075,-.01),(.08,0),(.075,.01),(.035,.012)],18).rot('z',90).move(.225,.67,0),SIL);m.add('wood',cyl((.23,.72,0),(.30,.72,0),.012),RED);m.add('fruit',cyl((.05,.75,0),(.05,.81,0),.016),(.85,.15,.2))
m.add('metal',box(-.06,.735,-.031,.09,.75,.031),BRASS);m.add('textile',sheet(np.array([[[x,.518+(.0 if z<.1 else -(z-.1)*.55)+.008*np.sin(x*40),z] for x in np.linspace(-.34,-.06,10)] for z in(-.07,0,.1,.25,.34)])),uvs=1.4,noise=0);m.coll(-.42,0,-.24,.42,.7,.24)
m=model('mez') # small table, crocheted cloth, comb, surma, oil
m.add('wood',box(-.36,.58,-.24,.36,.62,.24),(.62,.42,.3),uvs=1)
for x in(-.31,.31):
    for z in(-.19,.19):m.add('wood',LEG(.58,.8).move(x,0,z),DK)
m.add('cloth',box(-.3,.62,-.2,.3,.626,.2),(.94,.92,.86));m.add('cloth',sheet(np.array([[[x,y-(.04*abs(np.sin(x*21)) if y<.6 else 0),.243] for x in np.linspace(-.3,.3,25)] for y in(.625,.54)])),(.94,.92,.86));m.add('metal',lathe([(0,0),(.018,0),(.026,.02),(.02,.05),(.008,.07),(.012,.09),(0,.12)],10).move(-.18,.626,.06),BRASS);m.add('glass',lathe([(0,0),(.028,0),(.028,.09),(.012,.11),(.014,.13),(0,.13)],10).move(-.08,.626,-.04),(.45,.6,.35));m.add('wood',box(.03,.626,.05,.17,.634,.09),(.5,.28,.14))
for i in range(12):m.add('wood',box(.035+i*.0112,.626,.09,.040+i*.0112,.632,.12),(.5,.28,.14))
m.add('metal',lathe([(0,0),(.05,0),(.055,.03),(.05,.05),(0,.055)],14).move(.2,.626,-.08),SIL);m.coll(-.36,0,-.24,.36,.62,.24)
m=model('moorha') # reed stool
for k in range(26):
    a=k*2*np.pi/26;b=a+.75;m.add('wood',cyl((.2*np.cos(a),0,.2*np.sin(a)),(.2*np.cos(b),.4,.2*np.sin(b)),.007,n=5),REED);m.add('wood',cyl((.2*np.cos(b),0,.2*np.sin(b)),(.2*np.cos(a),.4,.2*np.sin(a)),.007,n=5),REED)
for y in(.02,.4):m.add('weave',lathe([(.19,y-.02),(.215,y-.015),(.22,y),(.215,y+.015),(.19,y+.02)],22),P5[0] if y>.1 else REED,uvs=6)
m.add('weave',lathe([(.2,.41),(.12,.425),(0,.43)],20),(.9,.75,.4),uvs=5);m.add('cloth',lathe([(.075,.427),(.05,.434),(0,.436)],16),P5[4]);m.coll(-.2,0,-.2,.2,.42,.2)
# ---------- on the wall
m=model('parchhatti') # mud shelf with the good dishes
m.add('wood',box(-1.1,0,0,1.1,.045,.26),(.62,.44,.32),uvs=1);m.add('cloth',sheet(np.array([[[x,y-(.07*abs(((x*4)%1)-.5)*2 if y<0 else 0),.264] for x in np.linspace(-1.1,1.1,73)] for y in(.045,-.045)])),(.55,.07,.08))
for x in(-1,0,1):m.add('wood',bar((x,-.24,.01),(x,.0,.2),.035),DK)
for i,x in enumerate(np.linspace(-.98,.98,8)):m.add('metal',lathe([(0,0),(.10,.004),(.125,.02),(.13,.03),(.122,.026),(.1,.012),(0,.008)],20).rot('x',76).move(x,.17,.05),[BRASS,SIL,COP][i%3])
for i,x in enumerate(np.linspace(-.9,.9,11)):m.add('metal',lathe([(0,0),(.028,0),(.036,.10),(.032,.10),(0,.02)],10).move(x,.046,.2),[SIL,BRASS][i%2])
m=model('khoonti') # pegs with the day's clothes
m.add('wood',box(-.5,.0,0,.5,.08,.03),DK,uvs=1)
for i,x in enumerate((-.38,-.13,.13,.38)):
    m.add('wood',tube([(x,.04,.02),(x,.05,.09),(x,.08,.11)],.012,6),RED)
    if i!=2:
        L=[.62,.5,0,.7][i];w=[.17,.12,0,.14][i];s=sheet(np.array([[[x+u*w*(.35+.65*min(1,v*2.2)),.06-L*v,.075+.03*np.sin(u*7+i*2)*min(1,v*2)] for u in np.linspace(-1,1,13)] for v in np.linspace(0,1,8)]));m.add(['cloth','textile','','cloth'][i],s,[(.88,.86,.78),(1,1,1),0,(.25,.42,.45)][i],uvs=.9)
    else:m.add('cloth',tube([(x,.07,.1),(x+.05,-.1,.08),(x+.06,-.24,.07),(x+.02,-.34,.06)],[.02,.045,.05,.03],8),(.9,.55,.15))
m=model('aina') # mirror
m.add('wood',box(-.17,0,0,.17,.46,.025),RED,uvs=1);m.add('metal',box(-.13,.04,.02,.13,.40,.03),(.80,.88,.92));m.add('wood',lathe([(0,0),(.05,0),(.03,.03),(0,.04)],10).move(0,.46,.012),BRASS)
for k,(x,y) in enumerate([(-.15,.03),(.15,.03),(-.15,.43),(.15,.43),(-.15,.23),(.15,.23)]):m.add('metal',lathe([(0,0),(.013,0),(0,.006)],6).rot('x',90).move(x,y,.026),P5[1])
m=model('tasveer') # the family photograph
m.add('wood',box(-.2,0,0,.2,.52,.02),(.3,.18,.1),uvs=1);m.add('cloth',box(-.165,.035,.015,.165,.485,.024),(.82,.74,.58))
for x,h,c in((-.07,.27,(.42,.33,.22)),(.075,.23,(.55,.44,.30))):
    m.add('cloth',lathe([(0,0),(.075,0),(.07,h*.45),(.02,h*.6),(0,h*.6)],10).scale(1,1,.04).move(x,.04,.027),c);m.add('cloth',lathe([(0,0),(.03,.01),(.035,.045),(.02,.085),(0,.09)],10).scale(1,1,.06).move(x,.04+h*.6,.027),(.66,.52,.36));m.add('cloth',lathe([(.038,0),(.045,.02),(.03,.05),(0,.06)],10).scale(1,1,.07).move(x,.04+h*.6+.05,.029),(.3,.22,.15) if x>0 else (.9,.85,.72))
m=model('ghari') # pendulum clock
m.add('wood',box(-.15,0,0,.15,.56,.12),(.42,.24,.14),uvs=1);m.add('wood',lathe([(.16,0),(.18,.02),(.1,.07),(.02,.12),(0,.15)],4).rot('y',45).scale(1,1,.4).move(0,.56,.06),(.36,.2,.12));m.add('cloth',lathe([(0,0),(.115,0),(.115,.006),(0,.007)],22).rot('x',90).move(0,.38,.12),(.95,.92,.82));m.add('metal',lathe([(.112,0),(.125,.004),(.12,.014),(.112,.014)],22).rot('x',90).move(0,.38,.12),BRASS)
for k in range(12):a=k*np.pi/6;m.add('dark',box(-.004,.085,0,.004,.105,.002).rot('z',np.degrees(a)).move(0,.38,.128),(.05,.04,.04))
m.add('dark',box(-.005,0,0,.005,.055,.003).rot('z',55).move(0,.38,.129),(.05,.04,.04));m.add('dark',box(-.004,0,0,.004,.08,.003).rot('z',-60).move(0,.38,.129),(.05,.04,.04));m.add('dark',box(-.1,.04,.119,.1,.22,.121),(.10,.06,.04));m.add('metal',cyl((0,.22,.124),(.02,.1,.124),.003,n=5),BRASS);m.add('metal',lathe([(0,0),(.03,0),(0,.008)],12).rot('x',90).move(.022,.09,.124),BRASS)
m=model('chhikka') # hanging net for the milk pot; hangs from its origin
m.add('cloth',cyl((0,0,0),(0,-.4,0),.007,n=5),ROPE)
for k in range(4):a=k*np.pi/2+.4;m.add('cloth',tube([(0,-.4,0),(.17*np.cos(a),-.72,.17*np.sin(a)),(.16*np.cos(a),-.92,.16*np.sin(a)),(.05*np.cos(a),-1.03,.05*np.sin(a)),(0,-1.04,0)],.006,5),ROPE)
m.add('clay',lathe([(0,-1.02),(.09,-1.01),(.155,-.92),(.16,-.84),(.11,-.75),(.085,-.73),(.1,-.70),(.085,-.70),(0,-.74)],16),(.25,.18,.15));m.add('clay',lathe([(.1,-.7),(.05,-.685),(0,-.67)],12),CLAY)
# ---------- floor
m=model('dari');s=[]
for i in range(15):x=-.7+i*1.4/15;m.add('weave',box(x,.004,-1.05,x+1.4/15,.016,1.05),[(.72,.15,.14),(.93,.86,.7),(.13,.28,.46),(.93,.86,.7),(.85,.55,.14)][i%5],uvs=2)
for z in(-1.05,1.05):
    for x in np.linspace(-.68,.68,24):m.add('cloth',box(x-.006,.003,min(z,z*1.05),x+.006,.008,max(z,z*1.05)),(.93,.88,.74))
m=model('chatai');m.add('weave',box(-.55,.003,-.9,.55,.012,.9),(.92,.80,.52),uvs=3)
for z in(-.84,.84):m.add('weave',box(-.55,.004,z-.05,.55,.014,z+.05),(.62,.18,.22),uvs=3)
m=model('boriyan');sack(m,-.32,0);sack(m,.28,.06,.95,(.76,.6,.4));sack(m,-.02,-.36,1.02,(.84,.7,.5));m.coll(-.6,0,-.6,.55,.72,.32)
# ---------- pots, tools (most can be picked up)
m=model('hamam') # brass water boiler with a tap
m.add('metal',lathe([(0,.16),(.17,.17),(.2,.26),(.2,.56),(.15,.68),(.07,.72),(.07,.80),(.10,.82),(.05,.84),(0,.9)],22),BRASS);m.add('metal',lathe([(.203,.3),(.21,.31),(.203,.32)],22),COP);m.add('metal',tube([(0,.28,.19),(0,.28,.27),(0,.24,.29)],.014,7),SIL);m.add('metal',box(-.03,.30,.235,.03,.312,.25),SIL)
for k in range(3):a=k*2.094+.5;m.add('metal',tube([(.15*np.cos(a),.2,.15*np.sin(a)),(.2*np.cos(a),.1,.2*np.sin(a)),(.17*np.cos(a),0,.17*np.sin(a))],.014,6),IRON)
m.coll(-.2,0,-.2,.2,.8,.2)
m=model('surahi');m.add('clay',lathe([(0,0),(.08,0),(.13,.06),(.155,.14),(.13,.23),(.06,.29),(.035,.34),(.032,.44),(.05,.47),(.04,.48),(0,.46)],20),CLAY)
for y,r in((.10,.150),(.17,.153)):m.add('clay',lathe([(r-.004,y-.006),(r+.004,y),(r-.004,y+.006)],20),(.95,.88,.75))
m=model('piyala');m.add('clay',lathe([(0,.0),(.03,0),(.045,.02),(.058,.055),(.052,.055),(.035,.018),(0,.012)],14),CLAY)
m=model('parat');m.add('metal',lathe([(0,0),(.2,.0),(.25,.055),(.27,.06),(.245,.05),(.195,.008),(0,.008)],24),BRASS);d=lathe([(.13,.006),(.13,.05),(.08,.09),(0,.1)],14);d.V*=(1+.12*(hsh(d.V,9.)-.5))[:,None];m.add('fruit',d,(.93,.84,.66))
m=model('degcha');m.add('metal',lathe([(0,0),(.12,0),(.17,.05),(.18,.13),(.155,.19),(.19,.205),(.185,.215),(0,.21)],22),COP);m.add('metal',lathe([(.17,.215),(.1,.235),(.02,.245),(.02,.27),(0,.275)],18),SIL)
m=model('tawa');m.add('metal',lathe([(0,.0),(.12,.005),(.17,.02),(.165,.026),(.1,.012),(0,.01)],20),IRON);[m.add('metal',tube([(-.05+s*.004,.03,.03),(.1+s*.012,.034,.05),(.32,.03,.05)],.006,5),SIL) for s in(-1,1)]
m=model('chakla');m.add('wood',lathe([(0,.03),(.14,.03),(.145,.045),(.14,.06),(0,.06)],20),WD,uvs=3);[m.add('wood',cyl((.1*np.cos(a),0,.1*np.sin(a)),(.1*np.cos(a),.03,.1*np.sin(a)),.016,n=7),DK) for a in(0,2.1,4.2)];m.add('wood',tube([(-.17,.082,.0),(-.11,.082,.0),(-.10,.082,.0),(.10,.082,0),(.11,.082,0),(.17,.082,0)],[.009,.011,.021,.021,.011,.009],9),(.85,.55,.3))
m=model('hawan');m.add('metal',lathe([(0,0),(.07,0),(.05,.03),(.055,.05),(.075,.16),(.085,.165),(.07,.15),(0,.07)],16),BRASS);m.add('metal',tube([(.0,.08,0),(.02,.15,.01),(.05,.30,.02),(.053,.315,.022)],[.026,.012,.013,.02],8),BRASS)
m=model('dauri');m.add('clay',lathe([(0,0),(.10,0),(.17,.07),(.2,.11),(.185,.11),(.13,.045),(0,.025)],20),(.62,.36,.26));m.add('wood',tube([(.03,.045,0),(.1,.22,.03),(.17,.42,.05)],[.03,.02,.018],8),WD);m.add('green',lathe([(.08,.03),(.05,.045),(0,.05)],10),(.32,.52,.16))
m=model('martaban');m.add('lime',lathe([(0,0),(.09,0),(.12,.06),(.12,.2),(.08,.26),(.075,.28),(0,.28)],18),(1.2,1.15,1.0),uvs=3);m.add('fruit',lathe([(.121,.1),(.124,.14),(.121,.18)],18),(.55,.30,.10));m.add('cloth',lathe([(.105,.255),(.085,.29),(.05,.31),(0,.315)],14),(.8,.2,.2))
m=model('jharoo')
for k in range(34):a=k*2.4;r=.02+.055*((k*7)%11)/11;m.add('wood',tube([(0.012*np.cos(a),.0,.012*np.sin(a)),(.02*np.cos(a),.28,.02*np.sin(a)),(r*np.cos(a),.62,r*np.sin(a))][::-1],.0028,3),REED)
for m_ in[MO['jharoo']]:
    for p in m_.P:p[1].V[:,1]=.64-p[1].V[:,1]
m.add('cloth',cyl((0,.46,0),(0,.62,0),.026,n=8),P5[0])
m=model('baalti');m.add('metal',lathe([(0,.01),(.105,.0),(.15,.27),(.156,.275),(.146,.27),(.10,.02),(0,.02)],20),TIN);m.add('metal',tube([(.15*np.cos(a),.265+.0+.02*np.sin(a),.15*np.sin(a)) for a in np.linspace(0,np.pi,11)],.005,5),IRON);m.add('water',lathe([(.13,.2),(0,.201)],18),(.32,.42,.42))
m=model('istri');m.add('metal',lathe([(0,0),(.09,0),(.092,.02),(.085,.085),(0,.09)],14).scale(.68,1,1.35),IRON);m.add('metal',lathe([(0,.09),(.08,.09),(.03,.105),(0,.106)],12).scale(.68,1,1.35),BRASS)
for z in(-.08,.08):m.add('metal',cyl((0,.09,z),(0,.17,z*.8),.006),IRON)
m.add('wood',cyl((0,.175,-.085),(0,.175,.085),.017),DK)
m=model('chhaani');m.add('wood',lathe([(.17,0),(.175,0),(.175,.07),(.168,.07),(.168,0)],22),WD);m.add('weave',lathe([(.17,.012),(0,.013)],20),(.75,.75,.72),uvs=9)
m=model('thaali');m.add('metal',lathe([(0,0),(.13,0),(.155,.025),(.15,.025),(.127,.006),(0,.006)],20),SIL);m.add('metal',lathe([(0,.006),(.035,.006),(.045,.045),(.04,.045),(0,.02)],12).move(-.06,0,-.04),BRASS);m.add('fruit',lathe([(.041,.034),(0,.036)],12).move(-.06,0,-.04),(.78,.52,.12));m.add('roti',lathe([(0,.007),(.075,.008),(.07,.018),(0,.02)],16).move(.045,0,.03),(1,1,1),uvs=5)
m=model('tel_diya') # stand with an oil lamp
m.add('wood',lathe([(0,0),(.09,0),(.08,.03),(.02,.06),(.016,.3),(.03,.34),(.016,.38),(.02,.62),(.06,.65),(.065,.67),(0,.67)],14),(.72,.25,.12));m.add('clay',lathe([(0,.67),(.03,.67),(.05,.695),(.045,.697),(0,.68)],12),CLAY);m.add('glow',lathe([(0,.69),(.010,.705),(.006,.725),(0,.745)],7,(0,0,.03)),(1,.7,.25))
m=model('kitabein') # Quran Sharif wrapped in cloth on a high shelf
m.add('wood',box(-.2,0,0,.2,.03,.2),DK,uvs=1);m.add('cloth',soft(-.13,.03,.02,.13,.11,.19),(.10,.42,.28));m.add('metal',box(-.132,.066,.02,.132,.074,.192),BRASS)
for m in MO.values():m.write(pk,rays=14,ground=m.name not in('parchhatti','khoonti','aina','tasveer','ghari','chhikka','kitabein'))
pk.save(TOOLS+'/out_gharelu')
G=ROOT+'/../game/assets/models/'
for e in('.bin','.json'):shutil.copy(TOOLS+'/out_gharelu'+e,G+'gharelu'+e);shutil.copy(TOOLS+'/out_btest'+e,G+'ghar'+e)
