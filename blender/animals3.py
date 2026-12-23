"""Pets, farm and circus animals, more birds. python animals3.py [names]; without names the pack goes into the game."""
import animals as A,sys,shutil
from animals import *
pk=Pack();colour=A.colour
want=sys.argv[1:]
def four(name,h,L,r,neck,hd,mz,col,ear=(),tail=(),extra=(),leg=(.5,.24),foot=1.,sp=.02,tris=2000,belly=1.,hip=1.,scale=1.,eye=None,er=.012,k=.05,w=None,toe=.7,lw=.82):
    """h hip/shoulder height, L half length, r body radius, neck end (y,z), hd/mz head and muzzle (y,z,r); legs thickness as part of r"""
    if want and name not in want:return
    w=w or r*.58;kn=h*.52;a,b=leg[0]*r,leg[1]*r;by=h+r*.12
    C=[('body',(0,by,L*.72),(0,by+r*.05,-L*.72),r,r*1.02*hip,'b',k*1.6),('body',(0,by-r*.28*belly,L*.25),(0,by-r*.28*belly,-L*.4),r*.95,r*.98*belly,'b',k*2),
     ('neck',(0,by+r*.25,L*.85),(0,neck[0],neck[1]),r*.68,r*.42,'b',k*1.4),
     ('head',(0,hd[0],hd[1]),(0,(hd[0]*2+mz[0])/3,(hd[1]*2+mz[1])/3),hd[2],hd[2]*.92,'h',k*.7),('head',(0,(hd[0]+mz[0])/2,(hd[1]+mz[1])/2),(0,mz[0],mz[1]),(hd[2]+mz[2])/2,mz[2],'h',k*.6),('head',(0,mz[0]+mz[2]*.25,mz[1]+mz[2]*.75),(0,mz[0]+mz[2]*.2,mz[1]+mz[2]*.8),mz[2]*.45,mz[2]*.4,'m',k*.2),
     ('fl',(w,h*.95,L*.72),(w*.95,kn,L*.74),a,b*1.1,'b',k*.8),('fl2',(w*.95,kn,L*.74),(w*.95,h*.09,L*.73),b,b*lw,'l',k*.4),('fl2',(w*.95,b*.7*foot,L*.74),(w*.95,b*.62*foot,L*.74+b*toe),b*1.12*foot,b*foot,'o',k*.25),
     ('bl',(w,h*1.0,-L*.78),(w,kn*1.08,-L*.62),a*1.25*hip,b*1.4,'b',k),('bl2',(w,kn*1.05,-L*.64),(w*.95,h*.36,-L*.9),b*1.2,b*.92,'l',k*.4),('bl2',(w*.95,h*.36,-L*.9),(w*.95,h*.09,-L*.84),b*.9,b*(lw-.02),'l',k*.3),('bl2',(w*.95,b*.7*foot,-L*.83),(w*.95,b*.62*foot,-L*.83+b*toe),b*1.12*foot,b*foot,'o',k*.25)]
    C+=list(ear)+list(tail)+list(extra)
    tj=tail[0][1] if tail else (0,by+r*.4,-L)
    J=[(0,by,0),(0,by+r*.3,L*.8),(0,(neck[0]+hd[0])/2,(neck[1]+hd[1])/2),tj,(w,h*.95,L*.72),(w*.95,kn,L*.74),(-w,h*.95,L*.72),(-w*.95,kn,L*.74),(w,h,-L*.78),(w,kn*1.05,-L*.64),(-w,h,-L*.78),(-w,kn*1.05,-L*.64)]
    m,Wt,tag,_=sculpt(C,sp,tris);c=col(m.V,tag,normals(m))
    ey=eye or(hd[2]*.72,hd[0]+hd[2]*.3,hd[1]+hd[2]*.55)
    if scale!=1:m.V=m.V*scale;J=[tuple(scale*x for x in p) for p in J];ey=tuple(scale*x for x in ey);er*=scale
    return finish(pk,name,m,Wt,c,J,[(ey,er,'head')])
def wool(base,face,legc):
    f=colour(base,leg=legc,muzzle=tuple(x*.5 for x in face),hoof=(.1,.08,.07),ear=face)
    def g(V,t,N):
        c=f(V,t,N);n=hsh(V,28.);c[t=='b']*=(.62+.6*n[t=='b'])[:,None];c[t=='h']=np.array(face)*(.9+.2*n[t=='h'])[:,None];return c
    return g
def stripes(base,st,w=30,**kw):
    f=colour(base,**kw)
    def g(V,t,N):
        c=f(V,t,N);s=np.clip((np.sin(V[:,2]*w+hsh(V,9)*3+V[:,1]*4)-.25)*3,0,1)[:,None]*np.isin(t,['b','t','l','h'])[:,None]*.75;wh=np.clip(-N[:,1]*2-.4,0,1)[:,None];c=c*(1-s)+np.array(st)*s;return c*(1-wh*.6)+np.array([.9,.86,.8])*wh*.6
    return g
# bher (sheep) and her lamb
def sheep(n,c,s=1.):
    four(n,.60,.40,.215,(.92,.50),(.98,.56,.082),(.90,.70,.05),c,ear=[('head',(.06,1.0,.52),(.16,.90,.52),.03,.026,'e',.015,(.6,1,1))],tail=[('tail',(0,.72,-.50),(0,.48,-.56),.055,.04,'b',.05)],leg=(.42,.15),sp=.02,tris=2400,belly=1.05,scale=s,er=.014)
sheep('bher',wool((.86,.80,.70),(.12,.09,.07),(.14,.10,.08)));sheep('bher2',wool((.74,.66,.55),(.80,.74,.66),(.72,.65,.56)));sheep('memna2',wool((.92,.88,.80),(.88,.83,.76),(.85,.8,.72)),.5)
# gadha (donkey)
four('gadha',.80,.50,.235,(1.24,.76),(1.30,.82,.095),(1.10,1.04,.062),colour((.40,.36,.33),muzzle=(.75,.70,.64),hoof=(.1,.08,.07),leg=(.46,.42,.38),ear=(.30,.26,.24)),ear=[('head',(.05,1.38,.78),(.085,1.60,.75),.046,.026,'e',.02,(1,1,.75))],tail=[('tail',(0,.94,-.62),(0,.66,-.72),.022,.016,'b',.03),('tail',(0,.64,-.72),(0,.46,-.72),.03,.02,'t',.02)],extra=[('neck',(0,1.12,.58),(0,1.36,.72),.03,.03,'t',.02,(.5,1,1))],leg=(.44,.19),tris=2400,sp=.024,er=.018)
# oont (camel)
four('oont',1.32,.62,.34,(1.72,1.28),(2.10,1.36,.115),(2.02,1.64,.068),colour((.66,.47,.27),leg=(.60,.42,.24),muzzle=(.30,.2,.13),hoof=(.35,.24,.15),ear=(.5,.34,.2)),ear=[('head',(.07,2.22,1.32),(.11,2.28,1.29),.028,.014,'e',.02)],tail=[('tail',(0,1.48,-.86),(0,.98,-.98),.03,.022,'b',.03),('tail',(0,.96,-.98),(0,.78,-.98),.045,.02,'t',.02)],
 extra=[('body',(0,1.66,-.02),(0,1.92,-.05),.27,.11,'b',.22),('neck',(0,1.38,.62),(0,1.36,1.02),.21,.15,'b',.14),('neck',(0,1.36,1.02),(0,1.74,1.28),.14,.105,'b',.1),('neck',(0,1.70,1.27),(0,2.08,1.33),.105,.085,'b',.08)],leg=(.42,.20),foot=1.25,sp=.034,tris=3000,er=.026,k=.07)
# billi, two coats
def cat(n,c): four(n,.21,.155,.072,(.315,.19),(.335,.225,.047),(.318,.265,.022),c,ear=[('head',(.026,.375,.215),(.034,.405,.21),.017,.004,'e',.008,(1,1,.6))],tail=[('tail',(0,.235,-.18),(0,.27,-.30),.016,.015,'b',.015),('tail',(0,.27,-.30),(.02,.39,-.35),.015,.014,'b',.012),('tail',(.02,.39,-.35),(.05,.44,-.33),.014,.010,'b',.01)],leg=(.42,.24),foot=1.1,sp=.009,tris=1700,k=.02,er=.0085)
cat('billi',stripes((.72,.42,.16),(.42,.20,.06),70,muzzle=(.7,.35,.3),hoof=(.92,.88,.82),leg=(.74,.46,.2),ear=(.6,.32,.14)));cat('billi2',colour((.93,.90,.85),(.10,.09,.09),.56,9.,muzzle=(.7,.4,.38),hoof=(.92,.9,.86),ear=(.12,.1,.1)))
# khargosh
def rab(n,c): four(n,.115,.085,.068,(.19,.105),(.205,.135,.038),(.192,.165,.02),c,ear=[('head',(.018,.235,.12),(.03,.33,.095),.013,.008,'e',.008,(1,1,.5))],tail=[('tail',(0,.15,-.145),(0,.16,-.155),.026,.022,'e',.01)],leg=(.42,.26),foot=1.2,sp=.0075,tris=1400,k=.02,belly=1.1,hip=1.12,er=.008)
rab('khargosh',colour((.94,.92,.88),muzzle=(.85,.55,.52),hoof=(.9,.88,.84),ear=(.92,.78,.74)));rab('khargosh2',colour((.46,.34,.22),(.80,.74,.66),.62,10.,muzzle=(.4,.25,.2),hoof=(.7,.62,.52),ear=(.55,.42,.3)))
# haathi for the circus
four('haathi',1.72,.80,.68,(2.30,1.22),(2.46,1.42,.36),(2.12,1.68,.2),colour((.30,.28,.27),(.36,.32,.30),.6,1.5,muzzle=(.28,.26,.25),hoof=(.42,.38,.33),leg=(.27,.25,.24),ear=(.33,.28,.27),horn=(.92,.88,.78)),ear=[('head',(.30,2.58,1.26),(.58,2.22,1.10),.26,.24,'e',.06,(1,1,.22))],tail=[('tail',(0,1.95,-1.18),(0,1.18,-1.36),.045,.03,'b',.04),('tail',(0,1.16,-1.36),(0,.98,-1.36),.05,.02,'t',.02)],
 extra=[('head',(0,2.12,1.70),(0,1.45,1.90),.19,.125,'h',.10),('head',(0,1.45,1.90),(0,.80,1.88),.125,.085,'h',.06),('head',(0,.80,1.88),(0,.50,2.04),.085,.065,'h',.05),('head',(.15,2.04,1.66),(.21,1.80,2.02),.055,.04,'n',.02),('head',(.21,1.80,2.02),(.20,1.88,2.28),.04,.012,'n',.02)],leg=(.42,.29),foot=.93,toe=.10,lw=.97,sp=.055,tris=3400,k=.13,er=.032,eye=(.285,2.52,1.62))
# sher (lion)
four('sher',.86,.60,.255,(1.16,.80),(1.24,.93,.15),(1.17,1.10,.082),colour((.74,.52,.27),muzzle=(.12,.07,.05),hoof=(.70,.52,.3),leg=(.76,.56,.32),horn=(.36,.19,.08),ear=(.5,.32,.15)),ear=[('head',(.10,1.38,.88),(.13,1.42,.87),.04,.028,'e',.02)],tail=[('tail',(0,.98,-.64),(0,.62,-1.0),.04,.03,'b',.03),('tail',(0,.62,-1.0),(0,.52,-1.22),.032,.028,'b',.02),('tail',(0,.53,-1.24),(0,.56,-1.32),.045,.03,'n',.02)],
 extra=[('neck',(0,1.20,.74),(0,1.10,.66),.27,.25,'n',.06),('neck',(0,.96,.70),(0,.88,.62),.19,.16,'n',.06)],leg=(.44,.25),foot=1.2,sp=.028,tris=2800,k=.06,er=.018,eye=(.075,1.295,1.045))
# reechh (bear)
four('reechh',.72,.46,.30,(1.04,.66),(1.10,.80,.15),(1.02,1.0,.07),colour((.085,.06,.05),muzzle=(.03,.02,.02),hoof=(.1,.08,.07),ear=(.09,.06,.05),horn=(.40,.28,.17)),ear=[('head',(.10,1.23,.76),(.12,1.26,.75),.045,.035,'e',.02)],tail=[('tail',(0,.80,-.74),(0,.78,-.80),.05,.04,'b',.03)],leg=(.48,.33),foot=.92,toe=1.15,lw=.98,sp=.03,tris=2600,k=.08,er=.016)
# bandar (monkey), madari's partner
four('bandar',.33,.17,.10,(.52,.22),(.565,.25,.062),(.545,.305,.034),colour((.46,.34,.21),muzzle=(.55,.30,.24),hoof=(.45,.28,.22),leg=(.44,.33,.2),ear=(.62,.36,.29),horn=(.70,.42,.34)),ear=[('head',(.058,.575,.245),(.07,.58,.24),.018,.013,'e',.006,(.5,1,1))],tail=[('tail',(0,.38,-.22),(0,.50,-.36),.018,.016,'b',.015),('tail',(0,.50,-.36),(0,.68,-.36),.016,.012,'b',.012)],extra=[('head',(0,.565,.292),(0,.55,.306),.042,.034,'n',.01)],leg=(.36,.22),foot=1.15,sp=.012,tris=1700,k=.025,er=.009,eye=(.022,.585,.330))
# bachhra (calf): the cow, small and long legged
if not want or 'bachhra' in want:
    m,Wt,col,J,E_=quad('cow',colour((.60,.30,.15),(.85,.78,.68),.62,udder=(.6,.32,.17),horn=(.6,.32,.17)),tris=1600)
    for q in(m.V,):q*=.56
    q=m.V;q[:,1]*=1.08;finish(pk,'bachhra',m,Wt,col,[(a*.56,b*.605,c*.56) for a,b,c in J],[((.118*.56,1.46*.605,1.17*.56),.018,'head')])
# ---- birds: rounded bodies, layered feathers, folded or spread wings
def bird3(name,s,body,wing,head,beak,leg,L=.17,r=.095,h=.22,nk=(.13,.10),hr=.042,bill=(.05,.014,.014),tail=.2,tw=.06,up=0.,fly=False,comb=None,ring=None,belly=None,sick=0,tris=600,train=0,crest=0):
    if want and name not in want:return
    JNb=['body','neck','head','tail','wl','wr','ll','lr'];P_=[-1,0,1,0,0,0,0,0];y=h+r
    nx=(y+nk[0],L*.55+nk[1]);C=[('body',(0,y,L*.35),(0,y+.01+up*.1,-L*.55),r,r*.72,'b',.04),('body',(0,y-.012,L*.1),(0,y-.01,-L*.1),r*1.02,r,'b',.05),('body',(0,y+up*.12,-L*.6),(0,y+.02+up*.25,-L*1.15),r*.62,r*.22,'t',.04,(1,.7,1)),('neck',(0,y+.03,L*.5),(0,nx[0]-.02,nx[1]-.01),r*.66,hr*.85,'h',.035),('head',(0,nx[0],nx[1]),(0,nx[0],nx[1]+hr*.35),hr,hr*.9,'h',.02)]
    m,Wt,tag,caps=(None,)*4;pts=np.array([c[1] for c in C]+[c[2] for c in C]);lo=pts.min(0)-r-.04;hi=pts.max(0)+r+.04;sp=.011
    ax=[np.arange(l,q+sp,sp) for l,q in zip(lo,hi)];Gd=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3);u=np.full(len(Gd),9.)
    for (j,a,b,ra,rb,t,k,*sq) in C: d=cap(Gd,a,b,ra,rb,sq[0] if sq else None);q=np.clip(.5+.5*(d-u)/k,0,1);u=d*(1-q)+u*q-k*q*(1-q)
    vv,ff,_,_=measure.marching_cubes(u.reshape([len(x) for x in ax]),0,spacing=(sp,)*3);m=M(vv+lo,ff)
    if (normals(m)*(m.V-m.V.mean(0))).sum()<0:m.F=m.F[:,::-1]
    m,_=decimate(m,tris);D=np.stack([cap(m.V,c[1],c[2],c[3],c[4]) for c in C],1);w=np.exp(-(D-D.min(1,keepdims=True))/.02);W=np.zeros((len(m.V),8))
    for i,c in enumerate(C):W[:,JNb.index(c[0])]+=w[:,i]
    W/=W.sum(1,keepdims=True);V=m.V;N=normals(m);n2=hsh(V,55.);col=np.tile(np.array(body,float),(len(V),1))
    if belly:b_=np.clip(-N[:,1]*1.8+.2,0,1)[:,None];col=col*(1-b_)+np.array(belly)*b_
    d0=np.array([0,y+.03,L*.5]);dn=np.array([0,nx[0]-y-.03,nx[1]-L*.5]);ln=np.linalg.norm(dn);t=((V-d0)@dn)/ln/ln;hh=np.clip((t-.25)/.3,0,1)[:,None]*(V[:,2:3]>L*.2);col=col*(1-hh)+np.array(head)*hh
    if ring:g=np.exp(-((t-.45)/.13)**2)[:,None]*(V[:,2:3]>L*.2);col=col*(1-g)+np.array(ring)*g
    col*=(.74+.5*n2)[:,None];ex=[]
    def sh(P,c,j):
        P=np.array(P,float);e=grid(P);e2=e.copy();e2.F=e2.F[:,::-1];ex.append((join([e,e2]),j,np.clip(np.array(c),0,1)))
    def feather(o,d,up_,l,wd,c,j,droop=0.):
        o=np.array(o,float);d=np.array(d,float);d/=np.linalg.norm(d);u_=np.array(up_,float);sd=np.cross(d,u_);sd/=np.linalg.norm(sd);R_=[]
        for i,q in enumerate(np.linspace(0,1,5)):
            w_=wd*np.array([.55,.95,1,.8,.12])[i];p=o+d*l*q-np.array([0,1,0])*droop*q*q;R_.append([p-sd*w_/2,p+u_*wd*.12,p+sd*w_/2])
        sh(R_,c,j)
    W0=np.array(wing,float)
    for sd,j in((1,'wl'),(-1,'wr')):
        if fly:
            sp_=L*2.4
            sh([[(sd*r*.6,y+.03,L*.55),(sd*r*.6,y+.045,L*.1),(sd*r*.5,y+.02,-L*.45)],[(sd*(r+sp_*.35),y+.06,L*.6),(sd*(r+sp_*.33),y+.07,L*.1),(sd*(r+sp_*.3),y+.05,-L*.5)],[(sd*(r+sp_*.7),y+.06,L*.38),(sd*(r+sp_*.7),y+.06,L*.02),(sd*(r+sp_*.62),y+.05,-L*.5)]],W0,j)
            for i in range(6):a=-.15-.26*i;feather((sd*(r+sp_*(.68-.09*i)),y+.058,L*(.12-.05*i)),(sd*np.cos(a),0,np.sin(a)),(0,1,0),sp_*(.52-.03*i),L*.30,W0*(.55+.06*i),j)
        else:
            sh([[(sd*r*.55,y+r*.72,L*.45),(sd*r*.98,y+r*.25,L*.48),(sd*r*.9,y-r*.35,L*.35)],[(sd*r*.55,y+r*.8,0),(sd*r*1.1,y+r*.25,0),(sd*r*1.02,y-r*.45,-.01)],[(sd*r*.35,y+r*.72,-L*.5),(sd*r*.85,y+r*.3,-L*.55),(sd*r*.7,y-r*.15,-L*.5)],[(sd*r*.12,y+r*.5,-L*1.05),(sd*r*.35,y+r*.3,-L*1.15),(sd*r*.3,y+r*.1,-L*1.0)]],W0,j)
            for i in range(4):feather((sd*r*1.04,y+r*(.35-.22*i),-L*.12),(-sd*.28,.03,-1),(sd,.3,0),L*(1.15-.12*i),r*.42,W0*(.55+.12*i),j)
    n=7
    for i in range(n):
        a=(i-(n-1)/2)/((n-1)/2);feather((a*r*.2,y+.02+up*.25,-L*.95),(a*tw*4,up*(1-.25*abs(a)),-1),(0,1,.0) if up<.8 else(0,.5,-1),tail*(1-.12*abs(a)),tw,W0*(.62+.07*(i%3)),'tail')
    for i in range(sick):
        a=(i-(sick-1)/2)*.028;c=np.array([.03,.10+.02*(i%3),.07]);P=[]
        for q in np.linspace(0,1,7):an=q*2.3+.2;R1=tail*(1.05-.06*(i%4));P.append([(a-.012*(1-q*.8),y+.15+R1*np.sin(an)*.8,-L*.95-R1*(1-np.cos(an))*.62),(a+.012*(1-q*.8),y+.15+R1*np.sin(an)*.8,-L*.95-R1*(1-np.cos(an))*.62)])
        sh(P,c,'tail')
    if train: # the peacock's train: long loose feathers, each with its eye
        for i in range(train):
            a=(i-(train-1)/2)/((train-1)/2);lay=i%3;l_=L*(7.6-1.0*lay-1.3*abs(a)**2);o=np.array([a*r*.55,y+.045-.012*lay,-L*.85]);d=np.array([a*.44,-.05,-1.]);d/=np.linalg.norm(d);sd=np.array([d[2],0,-d[0]])*-1
            def at(q):return o+d*l_*q-np.array([0,1,0])*((y+.02)*q**1.6*.93-.012*lay)+np.array([0,.035*np.sin(q*3.1),0])
            G_=[(.02,.10),(.12,.10),(.09,.24)][lay];qs=np.linspace(0,1,6);sh([[at(q)-sd*w_,at(q)+np.array([0,.006,0]),at(q)+sd*w_] for q,w_ in zip(qs,np.array([.012,.020,.024,.028,.030,.012])*(L/.17))],np.array([[.05,.30,.13],[.10,.36,.12],[.04,.26,.20]][lay])*(.8+.3*((i*7)%5)/4),'tail')
            for R1,c,up2 in((.034,(.42,.36,.08),.008),(.024,(.02,.42,.50),.011),(.013,(.03,.05,.30),.014)):
                p=at(.93)+np.array([0,up2,0]);sh([[p-sd*R1*L/.17*np.sin(t)+d*R1*1.25*L/.17*np.cos(t),p+sd*R1*L/.17*np.sin(t)+d*R1*1.25*L/.17*np.cos(t)] for t in np.linspace(.02,3.12,6)],c,'tail')
    if crest:
        for i in range(crest):
            a=(i-(crest-1)/2)/((crest-1)/2);hy_,hz_=nx;p=np.array([0,hy_+hr*.8,hz_+hr*.1]);q=p+np.array([a*.022,.062-.01*abs(a),-.012-.02*abs(a)]);sh([[p-[.0012,0,0],p+[.0012,0,0]],[q-[.0014,0,0],q+[.0014,0,0]]],np.array(head)*.8,'head');sh([[q+[-.007,.0,0],q+[.007,0,0]],[q+[-.008,.012,0],q+[.008,.012,0]],[q+[-.002,.020,0],q+[.002,.020,0]]],np.array(head)*1.2,'head')
    hy,hz=nx;bl,bw,bh=bill
    for sg,c in((1,1.),(-1,.8)):
        sh([[(-bw,hy-.004,hz+hr*.95),(0,hy-.004+sg*bh,hz+hr*.95),(bw,hy-.004,hz+hr*.95)],[(-bw*.75,hy-.008,hz+hr+bl*.55),(0,hy-.008+sg*bh*.7,hz+hr+bl*.55),(bw*.75,hy-.008,hz+hr+bl*.55)],[(-bw*.12,hy-.013,hz+hr+bl),(0,hy-.012,hz+hr+bl),(bw*.12,hy-.013,hz+hr+bl)]] if name[:6]!='batakh' else [[(-bw*.8,hy-.004,hz+hr*.9),(0,hy+sg*bh,hz+hr*.9),(bw*.8,hy-.004,hz+hr*.9)],[(-bw*.9,hy-.016,hz+hr+bl*.6),(0,hy-.014+sg*bh*.5,hz+hr+bl*.6),(bw*.9,hy-.016,hz+hr+bl*.6)],[(-bw*.8,hy-.018,hz+hr+bl),(0,hy-.016,hz+hr+bl*1.12),(bw*.8,hy-.018,hz+hr+bl)]],np.array(beak)*c,'head')
    if comb:
        zz=np.linspace(hz+hr*.9,hz-hr*1.0,9);yy=hy+hr*.75;P=[[(x,yy-.004,z) for x in(-.006,0,.006)][:1]+[(0,yy+comb*(.55+.45*((i%2)==0))*np.sin((i+1.5)/10*3.1),z-.004*i/4)]+[(.006,yy-.004,z)] for i,z in enumerate(zz)];sh(P,(.72,.05,.03),'head')
        for sd in(-1,1):sh([[(sd*.006,hy-hr*.55,hz+hr*.8),(sd*.02,hy-hr*.5,hz+hr*.55)],[(sd*.008,hy-hr*.55-comb*.7,hz+hr*.85),(sd*.022,hy-hr*.5-comb*.7,hz+hr*.6)],[(sd*.012,hy-hr*.55-comb*.95,hz+hr*.8),(sd*.016,hy-hr*.5-comb*.95,hz+hr*.72)]],(.70,.05,.03),'head')
    for sd,j in((1,'ll'),(-1,'lr')):
        x=sd*r*.42;q=[]
        for yy,rr in((h+.02,r*.26),(h*.55,r*.12),(h*.45,r*.085),(.012,r*.075)):q.append([(x+rr*np.sin(a),yy,.0+rr*np.cos(a)) for a in np.linspace(0,2*np.pi,6)])
        e=grid(np.array(q))
        if (normals(e)*(e.V-np.array([x,h/2,0]))*[1,0,1]).sum()<0:e.F=e.F[:,::-1]
        ex.append((e,j,np.array(leg)))
        for a in(-.5,0,.5,np.pi):feather((x,.010,0),(np.sin(a),0,np.cos(a)),(0,1,0),r*(.5 if a<3 else .28),r*.13,leg,j)
    J=np.array([(0,y,0),(0,y+.03,L*.45),(0,nx[0]-.02,nx[1]-.02),(0,y+.02+up*.2,-L*.9),(r*.6,y+.04,0),(-r*.6,y+.04,0),(r*.42,h,0),(-r*.42,h,0)])*s
    m.V*=s
    for e in ex:e[0].V*=s
    return finish(pk,name,m,W,col,J,[((hr*.88*s,(nx[0]+hr*.22)*s,(nx[1]+hr*.42)*s),hr*.17*s,'head')],ex,JNb,P_)
yl=(.80,.58,.18)
bird3('mornar',1.55,(.02,.16,.34),(.46,.38,.24),(.02,.12,.46),(.42,.38,.30),(.34,.29,.24),L=.19,r=.105,h=.25,nk=(.25,.11),hr=.036,bill=(.035,.010,.010),tail=.18,tw=.05,up=.1,ring=(.02,.30,.34),tris=900,train=27,crest=7)
bird3('morni',1.25,(.42,.32,.21),(.36,.27,.17),(.44,.34,.24),(.42,.38,.30),(.34,.29,.24),L=.18,r=.10,h=.23,nk=(.22,.10),hr=.036,bill=(.033,.010,.010),tail=.24,tw=.05,up=.1,ring=(.10,.34,.20),belly=(.80,.74,.62),tris=700,crest=5)
bird3('murgha',1.06,(.30,.06,.03),(.48,.12,.03),(.86,.42,.07),(.75,.6,.3),yl,L=.17,r=.105,h=.23,nk=(.21,.10),hr=.038,bill=(.035,.012,.012),tail=.30,tw=.05,up=1.0,comb=.055,sick=9,tris=900)
bird3('murghi',.92,(.48,.24,.10),(.36,.16,.06),(.60,.34,.14),(.75,.6,.3),yl,L=.165,r=.108,h=.17,nk=(.15,.09),hr=.036,bill=(.03,.011,.011),tail=.15,tw=.06,up=.9,comb=.022,belly=(.62,.38,.2),tris=800)
bird3('murghi2',.9,(.90,.86,.78),(.80,.75,.66),(.92,.88,.80),(.75,.6,.3),yl,L=.165,r=.108,h=.17,nk=(.15,.09),hr=.036,bill=(.03,.011,.011),tail=.15,tw=.06,up=.9,comb=.024,tris=800)
bird3('chooza',.34,(.92,.74,.28),(.84,.64,.22),(.95,.80,.36),(.8,.5,.2),(.8,.5,.2),L=.13,r=.11,h=.14,nk=(.12,.06),hr=.056,bill=(.028,.012,.012),tail=.03,tw=.03,up=.4,tris=420)
for n,b,w,hd,rg in(('batakh',(.92,.90,.85),(.86,.83,.77),(.95,.93,.88),None),('batakh2',(.52,.47,.42),(.40,.34,.29),(.03,.26,.14),(.95,.95,.92))):bird3(n,1.05,b,w,hd,(.88,.52,.08),(.88,.45,.08),L=.22,r=.105,h=.10,nk=(.19,.13),hr=.043,bill=(.07,.026,.014),tail=.10,tw=.05,up=.45,ring=rg,tris=800)
G1=(.42,.46,.52)
for f in(0,1):
    u='_u' if f else ''
    bird3('kabootar'+u,.78,G1,(.52,.55,.60),(.16,.30,.30),(.15,.13,.12),(.75,.22,.2),L=.17,r=.085,h=.10,nk=(.12,.08),hr=.038,bill=(.03,.008,.008),tail=.17,tw=.045,fly=bool(f),ring=(.34,.16,.38),tris=560)
    bird3('tota'+u,.70,(.22,.62,.12),(.12,.50,.10),(.30,.70,.16),(.80,.10,.06),(.45,.42,.38),L=.15,r=.075,h=.07,nk=(.11,.06),hr=.044,bill=(.030,.014,.020),tail=.36,tw=.024,fly=bool(f),ring=(.85,.25,.35) if 1 else None,tris=560)
    bird3('chirya'+u,.36,(.50,.36,.22),(.34,.21,.11),(.42,.30,.22),(.2,.16,.13),(.6,.42,.34),L=.14,r=.095,h=.09,nk=(.10,.07),hr=.052,bill=(.028,.012,.012),tail=.13,tw=.04,up=.15,fly=bool(f),belly=(.80,.73,.64),tris=380)
bird3('maina',.52,(.26,.15,.10),(.18,.10,.07),(.04,.04,.045),(.92,.70,.10),(.92,.70,.10),L=.16,r=.085,h=.13,nk=(.11,.08),hr=.042,bill=(.045,.010,.010),tail=.16,tw=.04,up=.05,belly=(.55,.40,.32),tris=460)
bird3('teetar',.75,(.40,.30,.19),(.36,.25,.15),(.62,.42,.22),(.2,.16,.13),(.72,.32,.2),L=.16,r=.105,h=.13,nk=(.13,.08),hr=.04,bill=(.028,.010,.010),tail=.09,tw=.05,up=.1,belly=(.62,.50,.34),ring=(.25,.13,.06),tris=520)
bird3('baaz_u',1.35,(.28,.19,.12),(.24,.16,.10),(.34,.24,.16),(.75,.62,.2),(.75,.6,.2),L=.20,r=.075,h=.10,nk=(.07,.10),hr=.042,bill=(.035,.012,.014),tail=.22,tw=.07,fly=True,tris=480)
if want:pk.save(TOOLS+'/out_jtest')
else:
    pk.save(TOOLS+'/out_paltu')
    for x in('.bin','.json'):shutil.copy(TOOLS+'/out_paltu'+x,ROOT+'/../game/assets/models/paltu'+x)
