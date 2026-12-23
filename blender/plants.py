"""Alpha cards rendered in Blender from real geometry (wheat, sarson, sugarcane, grass, flowers, peepal, palm) + tree models + far billboards."""
from prims import *
import sys
from PIL import Image
TX=os.path.join(ROOT,'../game/assets/tex/')
rg=np.random.default_rng(11)
def blade(p0,h,w,lean,az,curl=1.,n=5,flat=.3):
    """tapered bent leaf strip; returns mesh"""
    d=np.array([np.cos(az),0,np.sin(az)]);sd=np.array([-np.sin(az),0,np.cos(az)])*(1-flat)+np.array([1,0,0])*flat;sd/=np.linalg.norm(sd);L=[]
    for t in np.linspace(0,1,n):
        y=h*(t-.35*curl*lean*t*t);c=np.array(p0)+[0,y,0]+d*h*lean*t**1.7;ww=w*np.sin(np.pi*min(1,.18+.82*t))**.8 if t<1 else .001;L.append([c-sd*ww/2,c+sd*ww/2])
    m=grid(np.array(L));
    if flat>=1:
        if normals(m)[:,2].sum()<0:m.F=m.F[:,::-1]
        return m
    return sheet(np.array(L))
def leafshape(kind,c,ln,w,az,tilt,roll=0.):
    P={'heart':[(0,0),(.32,.05),(.50,.25),(.44,.5),(.22,.75),(.05,.92),(0,1.15),(-.05,.92),(-.22,.75),(-.44,.5),(-.50,.25),(-.32,.05)],'oval':[(0,0),(.2,.15),(.34,.4),(.28,.7),(0,1),(-.28,.7),(-.34,.4),(-.2,.15)]}[kind]
    P=np.array(P)*[w,ln];z=.12*ln*np.abs(P[:,0]/w)*1.0;V=np.stack([P[:,0],P[:,1],z],1);V=np.r_[V,[[0,ln*.45,-.02*ln]]];n=len(P);m=M(V,[[n,(i+1)%n,i] for i in range(n)]).rot('y',math.degrees(roll)).rot('x',math.degrees(tilt)).rot('z',math.degrees(az)).move(*c);k=m.copy();k.F=k.F[:,::-1];return join([m,k])
def card(name,parts,W,H,res,sun=2.2,oy=None,amb=1.15,dirn=(-.35,-1,-.7)):
    """orthographic front render with alpha -> dilated rgba png. frame: x in [-W/2,W/2], y in [0,H]"""
    clear();col={}
    for i,(m,c) in enumerate(parts):
        key=tuple(np.round(c,2));col.setdefault(key,[]).append(m)
    for k,ms in col.items():
        ob=to_obj(join(ms),'c');mt=bpy.data.materials.new('m');mt.use_nodes=True;b=mt.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*[x**2.2 for x in k],1);b.inputs['Roughness'].default_value=.75;b.inputs['Specular IOR Level'].default_value=.2
        t=mt.node_tree;tr=t.nodes.new('ShaderNodeBsdfTranslucent');tr.inputs[0].default_value=(*[min(1,x**2.0*1.3) for x in k],1);mx=t.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.35;t.links.new(b.outputs[0],mx.inputs[1]);t.links.new(tr.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],t.nodes['Material Output'].inputs[0]);ob.data.materials.append(mt)
    r=(res,int(res*H/W));p='/tmp/%s.png'%name;render(p,(0,H/2,8),(0,H/2,0),r,ortho=max(W,H),samples=40,sun=sun,sundir=dirn,bg=(1,1,1),bgs=amb,transparent=True,view='Standard')
    a=np.asarray(Image.open(p)).astype(float);al=a[...,3];from scipy import ndimage as nd
    ix=nd.distance_transform_edt(al<128,return_distances=False,return_indices=True);a[...,:3]=a[...,:3][ix[0],ix[1]];Image.fromarray(a.astype(np.uint8)).save(TX+name+'.png',optimize=True);print(name,r,round((al>128).mean(),2),flush=True)
v=lambda c,s=.12:tuple(np.clip(np.array(c)*(1+s*(rg.random()*2-1)),0,1))
def pal(c,s=.12,n=5):return [v(c,s) for _ in range(n)]
pick=lambda L:L[rg.integers(len(L))]
def cards(which=None):
    f=lambda n:which is None or n in which
    if f('wheat'):
        P=[];st=pal((.80,.66,.34));ear=pal((.88,.70,.34));lf=pal((.72,.62,.32));gr=pal((.58,.60,.26))
        for i in range(46):
            x=rg.uniform(-.48,.48);z=rg.uniform(-.2,.2);h=rg.uniform(.72,.92);ln=rg.uniform(-.10,.10);p=lambda t:np.array([x+ln*t*t,h*t,z]);P.append((tube([p(t) for t in np.linspace(0,1,5)],.0045,4,False),pick(st)))
            top=p(1);dx=np.array([ln*1.5+rg.uniform(-.03,.03),.115,0]);P.append((tube([top,top+dx*.3,top+dx*.7,top+dx],[.007,.0145,.013,.004],6),pick(ear)))
            for k in range(9):t=k/9;q=top+dx*t;s=(-1)**k;P.append((blade(q,.12,.004,.35,0 if s>0 else np.pi,flat=1.,n=3),pick(ear)))
            for k in range(2):P.append((blade(p(rg.uniform(.2,.75)),rg.uniform(.16,.3),.014,rg.uniform(.5,.9),rg.uniform(0,6.28),1.6),pick(lf+gr)))
        card('wheat',P,1,1.02,512)
    if f('sarson'):
        P=[];st=pal((.42,.58,.24));lf=pal((.30,.50,.20));fl=pal((.90,.74,.10),.08);bud=pal((.72,.76,.22))
        for i in range(17):
            x=rg.uniform(-.44,.44);z=rg.uniform(-.2,.2);h=rg.uniform(.72,.92);ln=rg.uniform(-.08,.08);p=lambda t:np.array([x+ln*t*t,h*t,z]);P.append((tube([p(t) for t in np.linspace(0,1,5)],.0065,5,False),pick(st)));tips=[p(1)]
            for k in range(4):
                t=rg.uniform(.5,.85);a=rg.uniform(0,6.28);q=p(t);e=q+np.array([.13*np.cos(a),rg.uniform(.10,.2),.08*np.sin(a)]);P.append((tube([q,(q+e)/2+[0,-.02,0],e],.004,4,False),pick(st)));tips.append(e)
            for k in range(7):P.append((leafshape('oval',p(rg.uniform(.03,.6)),rg.uniform(.12,.24),rg.uniform(.10,.16),rg.uniform(.9,2.3)*(1 if rg.random()<.5 else -1),rg.uniform(-.5,.5)),pick(lf)))
            for e in tips:
                for k in range(15):
                    a=rg.uniform(0,6.28);r=.042*np.sqrt(rg.random());c=e+np.array([r*np.cos(a),rg.uniform(-.075,.025),r*np.sin(a)+.02])
                    for q in range(4):P.append((leafshape('oval',c,.021,.030,q*1.571+a,rg.uniform(-.4,.4)),pick(fl)))
                P.append((lathe([(0,0),(.012,.01),(0,.028)],5,tuple(e)),pick(bud)))
        card('sarson',P,1,1.02,512)
    if f('ganna'):
        P=[];st=pal((.52,.56,.26));lf=pal((.36,.54,.20),.16);dry=pal((.68,.60,.34))
        for i in range(9):
            x=rg.uniform(-.8,.8);z=rg.uniform(-.3,.3);h=rg.uniform(1.7,2.2);ln=rg.uniform(-.12,.12);p=lambda t:np.array([x+ln*t*t,h*t,z]);n=9
            for k in range(n):P.append((cyl(p(k/n),p((k+.94)/n),.021,.019,7),pick(st)));P.append((cyl(p((k+.94)/n),p((k+1)/n),.024,.024,7),pick(dry)))
            for k in range(13):P.append((blade(p(rg.uniform(.35,1.)),rg.uniform(.7,1.15),.045,rg.uniform(.35,.95),rg.uniform(0,6.28),1.5,7),pick(lf)))
            for k in range(4):P.append((blade(p(rg.uniform(.1,.5)),rg.uniform(.4,.6),.03,.9,rg.uniform(0,6.28),2.2),pick(dry)))
        card('ganna',P,2,2.9,512)
    if f('ghaas'):
        P=[];lf=pal((.40,.56,.20),.2,8)+pal((.62,.60,.30),.1,2)
        for i in range(120):P.append((blade((rg.normal(0,.17),0,rg.uniform(-.1,.1)),rg.uniform(.3,.86),.022,rg.uniform(.05,.75),rg.choice([0,np.pi])+rg.uniform(-.6,.6),1.1,6,.8),pick(lf)))
        card('ghaas',P,1,.9,256)
    if f('phool'):
        ims=[]
        def bush(leafc,ln,w,n,R=.40,yc=.42):
            P=[];lf=pal(leafc,.18,6)
            for i in range(n):
                a=rg.uniform(0,6.28);u=rg.uniform(-.8,1);r=R*(.45+.55*rg.random());c=(r*np.sqrt(1-u*u*.9)*np.cos(a)*1.05,max(.05,yc+r*u*.95),r*np.sin(a)*.6);P.append((leafshape('oval',c,ln,w,rg.uniform(-2.6,2.6),rg.uniform(-.9,.9)),pick(lf)))
            for i in range(6):P.append((tube([(rg.uniform(-.03,.03),0,0),(rg.uniform(-.2,.2),.4,0)],.008,5),(.35,.30,.18)))
            return P
        def rosette(P,c,r,cols,layers=4,n=7,sharp=1.):
            for l in range(layers):
                q=1-l/layers
                for i in range(n):a=i/n*6.283+l*.6;d=np.array([np.cos(a),np.sin(a)*.92,0]);P.append((leafshape('oval',np.array(c)+d*r*.12*q+[0,0,.02*l+.02],r*q*.95+.008,r*q*sharp+.006,a-1.571,.45-.6*(l/layers)),pick(cols)))
        P=bush((.20,.38,.15),.085,.075,420);red=pal((.80,.07,.13),.16);
        for i in range(17):a=rg.uniform(0,6.28);r=.36*np.sqrt(rg.random());rosette(P,(r*np.cos(a),.44+r*np.sin(a)*.95,.32),rg.uniform(.05,.068),red)
        card('ph0',P,1,1,256)
        P=bush((.25,.44,.17),.08,.03,560,.38,.38);og=pal((.98,.52,.04),.09)+pal((.99,.74,.08),.06,2)
        for i in range(22):a=rg.uniform(0,6.28);r=.36*np.sqrt(rg.random());rosette(P,(r*np.cos(a),.46+r*np.sin(a)*.8,.32),rg.uniform(.045,.06),og,5,11,.5)
        card('ph1',P,1,1,256)
        P=[];lf=pal((.28,.46,.16));ye=pal((.98,.78,.08),.07)
        for x,h in((-.26,.70),(.05,.80),(.30,.62)):
            P.append((tube([(x*.7,0,0),(x*.9,h*.5,0),(x,h,0)],.013,6),(.36,.5,.2)))
            for k in range(8):P.append((leafshape('heart',(x*(.7+.3*k/8),h*(.1+.8*k/8),.02),.19,.15,(1.2 if k%2 else -1.2)+rg.uniform(-.3,.3),.3),pick(lf)))
            rosette(P,(x,h,.1),.15,ye,2,17,.32);P.append((lathe([(0,-.02),(.068,0),(.05,.03),(0,.04)],16).rot('x',90).move(x,h,.22),(.28,.16,.07)))
        card('ph2',P,1,1,256)
        P=bush((.17,.36,.15),.085,.05,460);wh=pal((.97,.96,.90),.03)
        for i in range(34):a=rg.uniform(0,6.28);r=.38*np.sqrt(rg.random());rosette(P,(r*np.cos(a),.44+r*np.sin(a)*.95,.32),rg.uniform(.026,.036),wh,2,6,.6)
        card('ph3',P,1,1,256)
        A=Image.new('RGBA',(512,512))
        for i in range(4):A.paste(Image.open(TX+f'ph{i}.png'),((i%2)*256,(i//2)*256));os.remove(TX+f'ph{i}.png')
        A.save(TX+'phool.png',optimize=True)
    if f('leaf_peepal'):
        P=[];lf=pal((.34,.52,.20),.2,8)+[(.55,.62,.28)]
        for b in range(9):
            a=b/9*6.283+rg.uniform(-.2,.2);L=rg.uniform(.25,.38);d=np.array([np.cos(a),np.sin(a),0]);P.append((tube([(0,0,0),d*L*.5+[0,.02,0],d*L],.006,4),(.45,.38,.25)))
            for k in range(9):t=.25+.85*k/8;P.append((leafshape('heart',d*L*t+[0,0,rg.uniform(-.05,.05)],rg.uniform(.10,.15),rg.uniform(.10,.14),a-1.571+rg.uniform(-1.3,1.3),rg.uniform(-.6,.6)),pick(lf)))
        card('leaf_peepal',[(m.move(0,.5,0),c) for m,c in P],1,1,512)
    if f('leaf_sheesham'):
        P=[];lf=pal((.42,.56,.22),.2,8)
        for b in range(13):
            a=b/13*6.283+rg.uniform(-.25,.25);L=rg.uniform(.28,.42);d=np.array([np.cos(a),np.sin(a),0]);P.append((tube([(0,0,0),d*L*.5+[0,.015,0],d*L],.004,4),(.42,.36,.24)))
            for k in range(12):t=.2+.85*k/11;P.append((leafshape('oval',d*L*t+[0,0,rg.uniform(-.05,.05)],rg.uniform(.055,.085),rg.uniform(.07,.10),a-1.571+rg.uniform(-1.4,1.4),rg.uniform(-.6,.6)),pick(lf)))
        card('leaf_sheesham',[(m.move(0,.5,0),c) for m,c in P],1,1,512)
    if f('frond'):
        P=[];lf=pal((.36,.48,.24),.16,8);P.append((tube([(0,0,0),(0,.5,0),(0,.99,0)],[.016,.011,.003],6),(.55,.55,.3)))
        for i in range(62):
            t=.10+.88*i/62;s=1 if i%2 else -1;L=.22*np.sin(np.pi*min(1,.22+.75*t))**.7;P.append((blade((0,t,0),.001+L,.014,0,0,n=4,flat=1).rot('z',0),pick(lf)));m=P[-1][0];m.V=m.V-[0,t,0];m.rot('z',-s*58+s*22*t);m.move(0,t,0)
        card('frond',P,.5,1,256)
    if f('banana'):
        P=[];lf=pal((.40,.58,.20),.1,4)
        G=np.array([[[x*(.21*np.sin(np.pi*min(1,.08+.9*t))**.6)*(1-.12*(int(t*26)%3==0)*(abs(x)>.8)),t,-.03*abs(x)] for x in np.linspace(-1,1,7)] for t in np.linspace(.04,1,40)]);P.append((sheet(G),lf[0]));P.append((tube([(0,0,.01),(0,.5,.012),(0,1,.01)],[.013,.010,.002],6),(.66,.70,.36)))
        for i in range(34):t=.08+.88*i/34;w=.21*np.sin(np.pi*min(1,.08+.9*t))**.6;[P.append((tube([(0,t,.004),(s*w*.95,t+.035,-.022)],.0018,3,False),lf[1+i%3])) for s in(1,-1)]
        card('banana',P,.5,1,256)
# ------------ trees ------------
class Tree:
    def __init__(s,seed):s.r=np.random.default_rng(seed);s.wood=[];s.tips=[]
    def grow(s,p,d,L,r,lvl,maxl,n=(3,4),spread=.7,up=.15,wob=.18,shrink=.68,seg=None):
        q=s.r;pts=[np.array(p,float)];dd=np.array(d,float);k=5
        for i in range(k-1):dd=dd+q.normal(0,wob,3)+np.array([0,up*(.4 if lvl==0 else 1),0]);dd/=np.linalg.norm(dd);pts.append(pts[-1]+dd*L/(k-1))
        rr=np.linspace(r,r*.62,k);
        if lvl==0:rr[0]=r*1.35
        s.wood.append((pts,rr,max(4,(9,6,5,4,4)[min(lvl,4)])))
        if lvl>=maxl-1:s.tips+= [(pts[i],lvl) for i in range(2 if lvl==maxl-1 else 1,k)]
        if lvl==maxl:return
        m=q.integers(n[0],n[1]+1);a0=q.uniform(0,6.28)
        for i in range(m):
            t=q.uniform(.5,1.) if i<m-1 else 1.;b=pts[min(k-1,int(round(t*(k-1))))];a=a0+i*6.283/m+q.uniform(-.4,.4);u=np.cross(dd,[.3,.2,.9]);u/=np.linalg.norm(u);v_=np.cross(dd,u);e=dd*(1-spread*.55)+(u*np.cos(a)+v_*np.sin(a))*spread;e/=np.linalg.norm(e);s.grow(b,e,L*shrink*q.uniform(.8,1.15),r*.58,lvl+1,maxl,n,spread,up,wob,shrink)
def leafcards(pts,cen,size,tex,rng_,per=1,flat=.0,tint=(1,1,1),two=True,jit=.35):
    V=[];F=[];N=[];U=[];C=[];cen=np.array(cen);Rm=max(np.linalg.norm(p-cen) for p in pts)
    for p in pts:
        for k in range(per):
            c=p+rng_.normal(0,jit,3)*size*.5;s=size*rng_.uniform(.75,1.2);n=(c-cen)/np.linalg.norm(c-cen+1e-6);a=rng_.normal(0,1,3);u=np.cross(a,[0,1,0]);u/=np.linalg.norm(u);w=np.cross(u,a/np.linalg.norm(a));w/=np.linalg.norm(w)
            if flat:w=w*(1-flat)+np.array([0,1,0])*flat
            b=len(V);q=[c-u*s/2-w*s/2,c+u*s/2-w*s/2,c+u*s/2+w*s/2,c-u*s/2+w*s/2];V+=q;F+=[(b,b+1,b+2),(b,b+2,b+3)];U+=[(0,0),(1,0),(1,1),(0,1)]
            dep=np.clip(np.linalg.norm(c-cen)/Rm,0,1);sh=(.42+.58*dep**1.3)*(.80+.2*np.clip((c[1]-cen[1])/Rm+.5,0,1));sh*=rng_.uniform(.86,1.12)
            for x in q:nn=(x-cen)/np.linalg.norm(x-cen)*.8+n*.2+np.array([0,.25,0]);N.append(nn/np.linalg.norm(nn));C.append(np.array(tint)*sh)
    return M(V,F),np.array(N),np.array(U,float),np.clip(np.array(C),0,1)
def save_tree(pk,name,wood,leaves,extra=None,fruit=None,trunkcol=(1,1,1),bark='bark',rays=14):
    ms=[];U=[];NN=[]
    for pts,rr,n in wood:
        m=tube(pts,rr,n,False);k=len(pts);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];Nm=normals(m).reshape(k,n,3);G=m.V.reshape(k,n,3)
        # one extra column so the bark wraps without a smeared strip
        G=np.concatenate([G,G[:,:1]],1);Nm=np.concatenate([Nm,Nm[:,:1]],1);q=grid(G)
        if (normals(q)*Nm.reshape(-1,3)).sum()<0:q.F=q.F[:,::-1]
        u=np.tile(np.arange(n+1)/n,k)*max(1,round(rr[0]*6.28/.7));ms.append(q);NN.append(Nm.reshape(-1,3));U.append(np.stack([u,np.repeat(L,n+1)*.6],1))
    w=join(ms);U=np.concatenate(U);h=w.V[:,1];top=max(1,h.max());c=np.tile(np.array(trunkcol,float),(len(w.V),1))*np.clip(1.05-.45*(h/top),.5,1)[:,None]*np.clip(.55+h/.8,.55,1)[:,None]
    pk.part(name,bark,w,N=np.concatenate(NN),uv=U,col=c,extra=extra or {});t=len(w.F)
    for tex,(m,N,uv,cc) in leaves:pk.part(name,tex,m,N=N,uv=uv,col=cc);t+=len(m.F)
    if fruit is not None:pk.part(name,'fruit',fruit[0],col=fruit[1],uv=fruit[0].V[:,:2]);t+=len(fruit[0].F)
    print(name,t,flush=True)
def fruits(pts,n,r,col,rng_,drop=.35,el=1.2):
    ms=[];cs=[]
    for i in rng_.choice(len(pts),n):
        p=pts[i]+rng_.normal(0,.25,3)-[0,drop,0];m=lathe([(0,-r*el),(r*.8,-r*.5),(r,0),(r*.7,r*.7),(0,r*el*.9)],7,tuple(p));ms.append(m);cs.append(np.tile(np.array(col)*rng_.uniform(.8,1.15),(len(m.V),1)))
    return join(ms),np.clip(np.concatenate(cs),0,1)
def trees():
    pk=Pack()
    # BOHAR (great banyan): thick fused trunk, wide limbs, aerial roots
    T=Tree(5);r=T.r
    for i in range(6):a=i/6*6.28;T.wood.append(([np.array([.75*np.cos(a)*1.9,-.1,.75*np.sin(a)*1.9]),np.array([.62*np.cos(a),.55,.62*np.sin(a)]),np.array([.40*np.cos(a),1.6,.40*np.sin(a)]),np.array([.25*np.cos(a+.5),3.2,.25*np.sin(a+.5)])],[.30,.42,.46,.42],8))
    for i in range(9):a=i/9*6.283+r.uniform(-.2,.2);T.grow((.3*np.cos(a),2.6+.2*(i%3),.3*np.sin(a)),(np.cos(a),.42+.3*(i%3),np.sin(a)),4.0,.34,1,3,(3,4),.75,.10,.16,.70)
    tp=[p for p,l in T.tips];tp=[p for p in tp if p[1]>2.8]
    for i in range(22):
        a=r.uniform(0,6.28);R=r.uniform(1.8,5.5);y=r.uniform(3.4,4.6);x,z=R*np.cos(a),R*np.sin(a);b=0 if i<0 else r.uniform(1.4,2.6);T.wood.append(([np.array([x,y,z]),np.array([x+.06,(y+b)/2,z+.05]),np.array([x+.02,b-.05,z])],[.028 if b==0 else .014,.02 if b==0 else .009,.05 if b==0 else .003],5 if b==0 else 3))
    print('tips',len(tp));idx=r.permutation(len(tp))[:560];save_tree(pk,'bohar',T.wood,[('leaf_peepal',leafcards([tp[i] for i in idx],(0,3.9,0),1.9,'x',r,2))],extra={'limb':[2.9,4.55,1.2]})
    for nm,sd in(('aam',3),('aam2',8)):
        T=Tree(sd);T.grow((0,-.1,0),(0,1,.02),1.7,.24,0,3,(4,5),.80,.10,.13,.92);tp=[p for p,l in T.tips if p[1]>1.5];cy=np.mean([p[1] for p in tp]);idx=T.r.permutation(len(tp))[:250];L=leafcards([tp[i] for i in idx],(0,cy-.6,0),1.5,'x',T.r,1);print(nm,len(tp),cy);save_tree(pk,nm,T.wood,[('leaf_mango',L)],fruit=fruits([p for p in tp if p[1]<cy+.3],34,.052,(.80,.62,.16),T.r))
    T=Tree(21);T.grow((0,-.1,0),(0,1,.02),1.1,.13,0,3,(3,4),.75,.10,.13,.85);tp=[p for p,l in T.tips if p[1]>.9];cy=np.mean([p[1] for p in tp]);save_tree(pk,'malta',T.wood,[('leaf_mango',leafcards(tp[:120],(0,cy-.3,0),.95,'x',T.r,1,tint=(1.0,1,.8)))],fruit=fruits(tp,40,.055,(.98,.50,.06),T.r,.15,1.))
    for nm,sd in(('sheesham',4),('sheesham2',13)):
        T=Tree(sd);T.grow((0,-.1,0),(.05,1,0),2.6,.19,0,3,(3,4),.62,.22,.14,.80);tp=[p for p,l in T.tips if p[1]>2.2];cy=np.mean([p[1] for p in tp]);idx=T.r.permutation(len(tp))[:210];save_tree(pk,nm,T.wood,[('leaf_sheesham',leafcards([tp[i] for i in idx],(0,cy-.8,0),1.7,'x',T.r,1))])
    # khajoor (date palm)
    for nm,sd,H in(('khajoor',7,6.6),('khajoor2',9,5.0)):
        r=np.random.default_rng(sd);bx=r.uniform(-.5,.5);pts=[np.array([bx*(t**2),H*t-.1,.2*t*t]) for t in np.linspace(0,1,12)];rr=.17+.02*np.sin(np.arange(12)*2.1);rr[0]=.27;wood=[(pts,rr,9)];top=pts[-1];V=[];F=[];U=[];N=[];C=[]
        for i in range(34):
            a=i*2.4;el=1.25-1.55*(i/34);L=2.5+.35*r.random();d=np.array([np.cos(a),0,np.sin(a)]);sd_=np.array([-np.sin(a),0,np.cos(a)]);b=len(V);n=6
            for k in range(n):
                t=k/(n-1);p=top+[0,.1,0]+d*L*(np.cos(el)*t+.12*t*t)+np.array([0,1,0])*L*(np.sin(el)*t-(.42+.18*(i/34))*t*t);
                for s in(-1,1):V.append(p+sd_*s*.52+[0,-.12*abs(s)*(1-t*.3),0]);U.append(((s+1)/2,t));nn=d*np.sin(-el)*.0+np.array([0,1,0])+d*.35;N.append(nn/np.linalg.norm(nn));C.append(np.array([1,1,.95])*(.55+.45*t)*(1 if i<24 else .82))
                if k:F+=[(b+2*k-2,b+2*k-1,b+2*k+1),(b+2*k-2,b+2*k+1,b+2*k)]
        save_tree(pk,nm,wood,[('frond',(M(V,F),np.array(N),np.array(U),np.clip(np.array(C),0,1)))],fruit=fruits([top-[0,.3,0]+.42*np.array([np.cos(a),0,np.sin(a)]) for a in np.arange(0,6.28,.35)],42,.034,(.62,.30,.08),r,.1,1.3))
    r=np.random.default_rng(3);wood=[];V=[];F=[];U=[];N=[];C=[]
    for s_ in range(3):
        o=np.array([[0,0,0],[.5,0,.25],[-.3,0,.45]][s_]);H=[1.7,1.2,.9][s_];wood.append(([o,o+[.03,H*.5,0],o+[.05,H,0]],[.12,.10,.075],8));top=o+[.05,H,0]
        for i in range(8):
            a=i*2.4+s_;el=1.35-.14*i;L=H*.95+.35;d=np.array([np.cos(a),0,np.sin(a)]);sd_=np.array([-np.sin(a),0,np.cos(a)]);b=len(V)
            for k in range(6):
                t=k/5;p=top+d*L*(np.cos(el)*t+.22*t*t)+np.array([0,1,0])*L*(np.sin(el)*t-.62*t*t)
                for s in(-1,1):V.append(p+sd_*s*.42);U.append(((s+1)/2,t));N.append(np.array([0,.9,0])+d*.4);C.append(np.array([1,1,1])*(.6+.4*t))
                if k:F+=[(b+2*k-2,b+2*k-1,b+2*k+1),(b+2*k-2,b+2*k+1,b+2*k)]
    save_tree(pk,'kela',wood,[('banana',(M(V,F),np.array(N),np.array(U),np.clip(np.array(C),0,1)))],trunkcol=(.8,1.0,.55))
    pk.save(TOOLS+'/out_trees')
if __name__=='__main__':
    if len(sys.argv)<2 or 'cards' in sys.argv:cards()
    elif sys.argv[1]!='trees':cards(sys.argv[1:])
    if len(sys.argv)<2 or 'trees' in sys.argv:trees()
