"""Animals sculpted as smooth-blended capsule SDFs -> marching cubes -> decimated, skinned to a tiny rig."""
from vb import *
from scipy.spatial import cKDTree
from skimage import measure
import sys
def hsh(p,s=1.):
    p=np.asarray(p)*s; i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    def h(a): n=(a[...,0]*374761393+a[...,1]*668265263+a[...,2]*362437)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
    for x in(0,1):
        for y in(0,1):
            for z in(0,1): r=r+h(i+np.array([x,y,z]))*np.where(x,f[...,0],1-f[...,0])*np.where(y,f[...,1],1-f[...,1])*np.where(z,f[...,2],1-f[...,2])
    return r
JN=['body','neck','head','tail','fl','fl2','fr','fr2','bl','bl2','br','br2']; JP=[-1,0,1,0,0,4,0,6,0,8,0,10]
def cap(P,a,b,ra,rb,sq=None):
    a=np.array(a,float);b=np.array(b,float); ab=b-a; t=np.clip(((P-a)@ab)/max(ab@ab,1e-9),0,1); d=P-(a+t[:,None]*ab)
    if sq is not None: d=d/np.array(sq)
    return np.linalg.norm(d,axis=1)-(ra+(rb-ra)*t)
def mir(c): 
    o=[]
    for (j,a,b,ra,rb,tag,k,*sq) in c:
        o.append((j,a,b,ra,rb,tag,k,*sq))
        if a[0]!=0 or b[0]!=0:
            jm={'fl':'fr','fl2':'fr2','bl':'br','bl2':'br2'}.get(j,j); o.append((jm,(-a[0],*a[1:]),(-b[0],*b[1:]),ra,rb,tag,k,*sq))
    return o
def sculpt(caps,sp,tris):
    caps=mir(caps); pts=np.array([c[1] for c in caps]+[c[2] for c in caps]); lo=pts.min(0)-.5*0-max(c[3] for c in caps)-.05; hi=pts.max(0)+max(c[3] for c in caps)+.05
    ax=[np.arange(l,h+sp,sp) for l,h in zip(lo,hi)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3); u=np.full(len(G),9.)
    for (j,a,b,ra,rb,tag,k,*sq) in caps:
        d=cap(G,a,b,ra,rb,sq[0] if sq else None); h=np.clip(.5+.5*(d-u)/k,0,1); u=d*(1-h)+u*h-k*h*(1-h)
    vv,ff,_,_=measure.marching_cubes(u.reshape([len(x) for x in ax]),0,spacing=(sp,)*3); m=M(vv+lo,ff)
    if (normals(m)*(m.V-m.V.mean(0))).sum()<0:m.F=m.F[:,::-1]
    m,_=decimate(m,tris); D=np.stack([cap(m.V,c[1],c[2],c[3],c[4],c[7] if len(c)>7 else None) for c in caps],1)
    w=np.exp(-np.maximum(D-D.min(1,keepdims=True),0)/ (sp*1.3)); Wt=np.zeros((len(m.V),12))
    for i,c in enumerate(caps): Wt[:,JN.index(c[0])]+=w[:,i]
    Wt/=Wt.sum(1,keepdims=True); tag=[caps[i][5] for i in D.argmin(1)]
    return m,Wt,np.array(tag),caps
def sph(c,r,n=6):
    th=np.linspace(0,np.pi,n);ph=np.linspace(0,2*np.pi,n+2,endpoint=False);P=np.array([[[c[0]+r*np.sin(t)*np.sin(p),c[1]+r*np.cos(t),c[2]+r*np.sin(t)*np.cos(p)] for p in ph] for t in th]);m=grid(P,True)
    if (normals(m)*(m.V-np.array(c))).sum()<0:m.F=m.F[:,::-1]
    return m
def finish(pk,name,m,Wt,col,jpos,eyes,extra_parts=(),jn=JN,par=JP):
    ms=[M(m.V,m.F)];ws=[Wt];cs=[col]
    for (c,r,j) in eyes:
        for s in(1,-1):
            e=sph((c[0]*s,c[1],c[2]),r);ms.append(e);w=np.zeros((len(e.V),len(jn)));w[:,jn.index(j)]=1;ws.append(w);ec=np.tile([.02,.015,.01],(len(e.V),1));ec[normals(e)[:,1]>.6]=.55;cs.append(ec)
    for (e,j,c) in extra_parts:
        ms.append(e);w=np.zeros((len(e.V),len(jn)));w[:,jn.index(j)]=1;ws.append(w);cs.append(np.broadcast_to(c,(len(e.V),3)).copy())
    q=join(ms);W_=np.concatenate(ws);C=np.concatenate(cs); a=ao(q,rays=24,dist=.5); C=C*np.clip(a*1.1,.25,1)[:,None]
    ji=np.argsort(-W_,1)[:,:4];jw=np.take_along_axis(W_,ji,1);jw/=jw.sum(1,keepdims=True)
    pk.part(name,'animal',q,uv=np.stack([q.V[:,2]+q.V[:,0]*.7,q.V[:,1]],1)*2,col=C,joints=ji,weights=jw,extra={'joints':[list(map(float,p)) for p in jpos],'parents':par,'names':jn}); print(name,len(q.F))
    return q,C
def quad(kind,colf,scale=1.,sp=.032,tris=2300):
    k=.09
    if kind in('cow','buff'):
        B=kind=='buff'; f=1.12 if B else 1.
        C=[('body',(0,1.05,.42),(0,1.07,-.55),.33*f,.34*f,'b',.12),('body',(0,.93,.05),(0,.9,-.35),.33*f,.36*f,'b',.15),('body',(.14,1.02,.42),(.13,.9,.40),.2,.2,'b',.12),('body',(.17,1.17,-.66),(.15,1.0,-.66),.19,.2,'b',.12),('body',(0,1.36,-.2),(0,1.38,-.75),.06,.08,'b',.15),
        ('neck',(0,1.18,.6),(0,1.40,1.02),.23*f,.15*f,'b',.12),('neck',(0,1.02,.68),(0,1.18,1.05),.07,.05,'b',.1,(.45,1,1)),
        ('head',(0,1.49,1.10),(0,1.33,1.38),.135,.085,'h',.06),('head',(0,1.27,1.45),(0,1.25,1.49),.083,.075,'m',.05),('head',(.09,1.44,1.12),(.07,1.36,1.22),.07,.06,'h',.05),
        ('head',(.12,1.50,1.05),(.33,1.45,1.02),.03,.055,'h',.03,(1,1,.4)),
        ('fl',(.18,.98,.45),(.17,.52,.47),.14,.072,'b',.07),('fl2',(.17,.52,.47),(.17,.12,.46),.06,.05,'l',.03),('fl2',(.17,.07,.47),(.17,.035,.48),.062,.068,'o',.02),
        ('bl',(.19,1.02,-.68),(.19,.60,-.58),.2,.085,'b',.08),('bl2',(.19,.58,-.6),(.18,.42,-.74),.07,.055,'l',.05),('bl2',(.18,.42,-.74),(.18,.12,-.71),.05,.046,'l',.03),('bl2',(.18,.07,-.70),(.18,.035,-.69),.062,.068,'o',.02),
        ('tail',(0,1.30,-.98),(0,.72,-1.06),.035,.022,'b',.04),('tail',(0,.70,-1.06),(0,.45,-1.05),.045,.03,'t',.03),('body',(0,.62,-.45),(0,.6,-.4),.13,.12,'u',.06),('body',(.05,.52,-.42),(.05,.48,-.42),.025,.02,'u',.02)]
        if B: C+=[('head',(.10,1.60,1.03),(.24,1.63,.88),.045,.035,'n',.02),('head',(.24,1.63,.88),(.27,1.76,.80),.035,.022,'n',.02),('head',(.27,1.76,.80),(.17,1.82,.86),.022,.01,'n',.02)]
        else: C+=[('body',(0,1.42,.42),(0,1.44,.36),.15,.12,'b',.1),('head',(.08,1.60,1.05),(.19,1.70,1.02),.036,.03,'n',.02),('head',(.19,1.70,1.02),(.23,1.86,1.06),.03,.016,'n',.02)]
        J=[(0,1.05,0),(0,1.2,.6),(0,1.45,1.03),(0,1.3,-.98),(.18,1.0,.45),(.17,.52,.47),(-.18,1.0,.45),(-.17,.52,.47),(.19,1.05,-.68),(.19,.58,-.6),(-.19,1.05,-.68),(-.19,.58,-.6)]; E_=[((.118,1.46,1.17),.026,'head')]
    if kind in('goat','dog'):
        g=kind=='goat'; sp*=.5;k=.04
        C=[('body',(0,.60,.2),(0,.61,-.28),.145 if g else .125,.15 if g else .10,'b',.06),('body',(0,.55,0),(0,.54,-.18),.15 if g else .1,.17 if g else .09,'b',.07),('body',(.07,.62,-.32),(.07,.56,-.32),.09,.09,'b',.06),
        ('neck',(0,.68,.28),(0,.90,.46),.095,.065,'b',.05),('head',(0,.97,.5),(0,.90,.64),.065,.042,'h',.03),('head',(0,.88,.665),(0,.878,.68),.038,.032,'m',.02),
        ('fl',(.08,.58,.2),(.08,.32,.21),.065,.035,'b',.03),('fl2',(.08,.32,.21),(.08,.06,.21),.027,.023,'l',.02),('fl2',(.08,.03,.215),(.08,.02,.225),.03,.03,'o',.01),
        ('bl',(.08,.6,-.32),(.08,.36,-.26),.09,.04,'b',.04),('bl2',(.08,.36,-.27),(.08,.24,-.34),.033,.027,'l',.02),('bl2',(.08,.24,-.34),(.08,.06,-.32),.025,.023,'l',.02),('bl2',(.08,.03,-.315),(.08,.02,-.305),.03,.03,'o',.01)]
        if g: C+=[('head',(.055,.99,.49),(.12,.80,.50),.02,.032,'e',.015,(.5,1,1)),('head',(.03,1.03,.47),(.075,1.13,.38),.02,.014,'n',.01),('head',(.075,1.13,.38),(.12,1.18,.29),.014,.005,'n',.01),('head',(0,.84,.62),(0,.74,.61),.022,.006,'n',.015),('tail',(0,.72,-.42),(0,.80,-.5),.03,.018,'b',.03),('body',(0,.40,-.2),(0,.38,-.2),.07,.06,'u',.04)]
        else: C+=[('head',(.045,1.02,.48),(.065,1.09,.47),.028,.01,'e',.015,(1,1,.5)),('tail',(0,.66,-.4),(0,.80,-.56),.03,.024,'b',.03),('tail',(0,.80,-.56),(0,.90,-.48),.024,.012,'b',.03)]
        J=[(0,.6,0),(0,.68,.28),(0,.94,.48),(0,.7,-.41),(.08,.58,.2),(.08,.32,.21),(-.08,.58,.2),(-.08,.32,.21),(.08,.6,-.32),(.08,.36,-.27),(-.08,.6,-.32),(-.08,.36,-.27)];E_=[((.05,.965,.555),.013,'head')]
    if kind=='dog': # village dog: deep chest, short neck, broad skull, curled tail
        C=[('body',(0,.49,.18),(0,.51,-.26),.135,.092,'b',.06),('body',(0,.45,.14),(0,.48,-.05),.12,.10,'b',.06),('body',(.05,.52,-.30),(.055,.47,-.30),.085,.08,'b',.05),
        ('neck',(0,.55,.25),(0,.68,.38),.098,.075,'b',.06),('head',(0,.735,.415),(0,.735,.45),.076,.072,'h',.04),('head',(0,.700,.50),(0,.690,.585),.047,.036,'h',.03),('head',(0,.702,.612),(0,.700,.62),.022,.02,'m',.01),
        ('head',(.052,.79,.41),(.075,.865,.405),.032,.010,'e',.02,(1,1,.5)),
        ('fl',(.075,.49,.18),(.075,.27,.17),.062,.032,'b',.03),('fl2',(.075,.27,.17),(.075,.06,.18),.027,.024,'l',.02),('fl2',(.075,.026,.185),(.075,.022,.215),.030,.027,'o',.015),
        ('bl',(.075,.50,-.30),(.078,.30,-.24),.085,.042,'b',.04),('bl2',(.078,.30,-.25),(.075,.18,-.34),.033,.024,'l',.02),('bl2',(.075,.18,-.34),(.075,.05,-.31),.024,.023,'l',.02),('bl2',(.075,.026,-.30),(.075,.022,-.275),.029,.027,'o',.015),
        ('tail',(0,.57,-.36),(0,.70,-.47),.032,.028,'b',.03),('tail',(0,.70,-.47),(.02,.79,-.41),.028,.026,'b',.02),('tail',(.02,.79,-.41),(.04,.76,-.33),.026,.014,'b',.02)]
        J=[(0,.5,0),(0,.55,.25),(0,.72,.40),(0,.58,-.36),(.075,.49,.18),(.075,.27,.17),(-.075,.49,.18),(-.075,.27,.17),(.075,.50,-.30),(.078,.30,-.25),(-.075,.50,-.30),(-.078,.30,-.25)];E_=[((.043,.755,.497),.012,'head')]
    m,Wt,tag,caps=sculpt(C,sp,tris); col=colf(m.V,tag,normals(m)); return m,Wt,col,J,E_
def colour(base,patch=None,pt=.55,ps=2.2,horn=(.22,.19,.16),muzzle=(.12,.09,.08),udder=(.72,.48,.42),leg=None,ear=None,hoof=(.12,.1,.08)):
    def f(V,tag,N):
        n=hsh(V,ps);n2=hsh(V,16.);C=np.tile(np.array(base,float),(len(V),1))*(.88+.24*n2)[:,None]
        if patch is not None: s=np.clip((n-pt)*14,0,1)[:,None]; C=C*(1-s)+np.array(patch)*(.88+.24*n2)[:,None]*s
        C*=(1-.25*np.clip(-N[:,1],0,1))[:,None]
        for t,c in(('n',horn),('m',muzzle),('u',udder),('l',leg),('e',ear),('o',hoof),('t',(.06,.05,.045))):
            if c is not None: C[tag==t]=np.array(c)
        return C
    return f
def bird(pk,name,scale,body,wing,head,beak,leg,comb=False,tail=.5,fly=True,tris=420):
    s=scale;JNb=['body','neck','head','tail','wl','wr','ll','lr'];P_=[-1,0,1,0,0,0,0,0]
    C=[('body',(0,.30,.06),(0,.31,-.10),.105,.08,'b',.05),('body',(0,.33,-.12),(0,.40,-.24),.05,.02,'t',.05,(.6,1,1)),('neck',(0,.36,.10),(0,.47,.15),.062,.042,'h',.05),('head',(0,.50,.165),(0,.50,.175),.045,.042,'h',.03)]
    global JN; old=JN; import types
    caps=C; pts=np.array([c[1] for c in caps]+[c[2] for c in caps]);lo=pts.min(0)-.15;hi=pts.max(0)+.15;sp=.013
    ax=[np.arange(l,h+sp,sp) for l,h in zip(lo,hi)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3);u=np.full(len(G),9.)
    for (j,a,b,ra,rb,tag,k,*sq) in caps: d=cap(G,a,b,ra,rb,sq[0] if sq else None);h=np.clip(.5+.5*(d-u)/k,0,1);u=d*(1-h)+u*h-k*h*(1-h)
    vv,ff,_,_=measure.marching_cubes(u.reshape([len(x) for x in ax]),0,spacing=(sp,)*3);m=M(vv+lo,ff)
    if (normals(m)*(m.V-m.V.mean(0))).sum()<0:m.F=m.F[:,::-1]
    m,_=decimate(m,tris);D=np.stack([cap(m.V,c[1],c[2],c[3],c[4]) for c in caps],1);w=np.exp(-(D-D.min(1,keepdims=True))/.02);W_=np.zeros((len(m.V),8))
    for i,c in enumerate(caps):W_[:,JNb.index(c[0])]+=w[:,i]
    W_/=W_.sum(1,keepdims=True); n2=hsh(m.V,40.);t=np.array([caps[i][5] for i in D.argmin(1)]);col=np.tile(np.array(body,float),(len(m.V),1));hh=np.clip((m.V[:,1]-.36)/.06,0,1)[:,None]*(m.V[:,2:3]>0);col=col*(1-hh)+np.array(head)*hh;col*=(.75+.5*n2)[:,None]
    ex=[]
    def fan(pts,c,j): 
        e=M(pts,tri([list(range(len(pts)))]));e2=e.copy();e2.F=e2.F[:,::-1];ex.append((join([e,e2]),j,np.array(c)))
    for sd,j in((1,'wl'),(-1,'wr')):
        if fly: fan([(sd*.05,.36,.10),(sd*.30,.38,.08),(sd*.50,.38,-.02),(sd*.42,.37,-.10),(sd*.22,.36,-.14),(sd*.05,.35,-.12)],wing,j)
        else: fan([(sd*.085,.38,.10),(sd*.118,.31,.06),(sd*.115,.25,-.06),(sd*.09,.31,-.20),(sd*.07,.38,-.12)],wing,j)
    for i in range(5):
        a=(i-2)*.28; L=.16+.2*tail; fan([(0,.36,-.18),(np.sin(a-.13)*L*.8,.38+.55*tail*L*np.cos(a),-.18-L),(np.sin(a+.13)*L*.8,.38+.55*tail*L*np.cos(a)+.02,-.18-L)],np.array(wing)*(.7+.12*i),'tail')
    fan([(-.014,.495,.205),(.014,.495,.205),(0,.485,.25)],beak,'head')
    if comb: fan([(0,.53,.21),(0,.585,.20),(0,.56,.18),(0,.60,.165),(0,.56,.145),(0,.575,.12),(0,.53,.13)],(.75,.06,.04),'head');fan([(0,.47,.205),(0,.42,.21),(0,.44,.18)],(.75,.06,.04),'head')
    for sd,j in((1,'ll'),(-1,'lr')):
        fan([(sd*.045-.009,.24,.0),(sd*.045+.009,.24,0),(sd*.045+.007,.01,.01),(sd*.045-.007,.01,.01)],leg,j); fan([(sd*.045,.012,-.03),(sd*.045+.035,.008,.055),(sd*.045,.012,.03),(sd*.045-.035,.008,.055)],leg,j)
    J=[(0,.3,0),(0,.38,.1),(0,.48,.15),(0,.35,-.17),(.05,.36,0),(-.05,.36,0),(.045,.24,0),(-.045,.24,0)]
    m.V*=s
    for e in ex:e[0].V*=s
    return finish(pk,name,m,W_,col,np.array(J)*s,[((.036*s,.51*s,.185*s),.008*s,'head')],ex,JNb,P_)
if __name__=='__main__':
    pk=Pack();res=[]
    for n,kd,c in(('cow','cow',colour((.52,.24,.11),(.62,.34,.18),.6,udder=(.75,.5,.42))),('ox','cow',colour((.80,.76,.68),(.55,.5,.45),.72,leg=(.6,.56,.5))),('buffalo','buff',colour((.075,.065,.062),muzzle=(.05,.04,.04),udder=(.2,.14,.13),horn=(.1,.09,.08))),('goat','goat',colour((.10,.08,.07),(.78,.74,.68),.58,6.,ear=(.75,.7,.64))),('goat2','goat',colour((.50,.30,.17),(.85,.8,.72),.6,5.,ear=(.4,.22,.12))),('kid','goat',colour((.85,.8,.74),(.3,.2,.14),.6,7.)),('dog','dog',colour((.58,.42,.26),(.85,.8,.7),.62,5.,muzzle=(.05,.04,.04),hoof=(.5,.38,.25)))):
        m,Wt,col,J,E_=quad(kd,c)
        if n=='kid':
            for z in (m.V,): z*=.6
            J=[tuple(.6*x for x in p) for p in J];E_=[(tuple(.6*x for x in a),b*.7,j) for a,b,j in E_]
        if n in('ox','cow'): pass
        res.append((n,)+finish(pk,n,m,Wt,col,J,E_))
    res.append(('hen',)+bird(pk,'hen',.8,(.42,.20,.09),(.32,.13,.05),(.55,.3,.12),(.8,.6,.2),(.75,.55,.2),True,.55,False))
    res.append(('hen2',)+bird(pk,'hen2',.78,(.82,.78,.7),(.7,.66,.58),(.85,.82,.75),(.8,.6,.2),(.75,.55,.2),True,.55,False))
    res.append(('rooster',)+bird(pk,'rooster',1.,(.35,.07,.03),(.05,.12,.09),(.8,.42,.08),(.8,.6,.2),(.75,.55,.2),True,1.3,False))
    res.append(('chick',)+bird(pk,'chick',.33,(.9,.72,.25),(.8,.6,.2),(.95,.8,.35),(.8,.5,.2),(.75,.5,.2),False,.1,False,240))
    res.append(('crow',)+bird(pk,'crow',.75,(.05,.05,.06),(.03,.03,.04),(.13,.13,.14),(.05,.05,.05),(.05,.05,.05),False,.3,True,260))
    res.append(('dove',)+bird(pk,'dove',.6,(.55,.5,.48),(.45,.40,.38),(.6,.52,.52),(.1,.1,.1),(.6,.2,.2),False,.4,True,260))
    pk.save(TOOLS+'/out_animals'); clear(); x=-5.2
    for n,q,C in res:
        w={'cow':1.5,'ox':1.5,'buffalo':1.5}.get(n,.8); ob=to_obj(M(q.V,q.F).rot('y',55).move(x+w/2),n);set_vcol(ob,C**2.2 if False else C);ob.data.materials.append(mat(n,vcol=True));x+=w
    p=to_obj(M([[-20,0,-20],[20,0,-20],[20,0,20],[-20,0,20]],[[0,2,1],[0,3,2]]));p.data.materials.append(mat('g',(.45,.35,.22)));render(TOOLS+'/a1.png',(0,1.9,9),(0,.8,0),(1700,560),42,20)
