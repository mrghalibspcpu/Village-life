"""Villagers: MakeHuman/MPFB CC0 base body + morph targets, dressed in shalwar kameez, dupatta, pagri, lungi. Units: dm -> m on export."""
from vb import *
import gzip, sys
from scipy.spatial import cKDTree
from skimage import measure
from PIL import Image, ImageFilter
D=TOOLS+'/mpfb2-master/src/mpfb/data/'
SK=TOOLS+'/skins/'; os.makedirs(SK,exist_ok=True)
V0=[];VT=[];FV=[];FT=[];FG=[];g=''
for l in open(D+'3dobjs/base.obj'):
    t=l.split()
    if not t: continue
    if t[0]=='v': V0.append([float(x) for x in t[1:4]])
    elif t[0]=='vt': VT.append([float(x) for x in t[1:3]])
    elif t[0]=='g': g=t[1]
    elif t[0]=='f': FV.append([int(p.split('/')[0])-1 for p in t[1:]]);FT.append([int(p.split('/')[1])-1 for p in t[1:]]);FG.append(g)
V0=np.array(V0);VT=np.array(VT);FG=np.array(FG)
def layer(n): return set(int(k) for k in json.load(gzip.open(D+'uv_layers/'+n+'.json.gz')))
LIPS,SCALP,FACE,LIDS=layer('lips_solid'),layer('scalp_solid'),layer('face_solid'),layer('eyelids_solid')
def vmask(faces,smooth=0):
    m=np.zeros(len(V0)); c=np.zeros(len(V0))
    for i,f in enumerate(FV):
        if FG[i]!='body': continue
        for v in f: c[v]+=1; m[v]+= i in faces
    return m/np.maximum(c,1)
ML,MS,MLID=vmask(LIPS),vmask(SCALP),vmask(LIDS)
def target(n):
    d=np.zeros_like(V0)
    for l in gzip.open(D+'targets/'+n+'.target.gz','rt'):
        t=l.split()
        if len(t)==4 and t[0][0]!='#': d[int(t[0])]=[float(x) for x in t[1:]]
    return d
W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
RIG=json.load(open(D+'rigs/standard/rig.game_engine.json'))
J=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r']
PAR=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,0,17,18]
merge={'ball':'foot','index':'hand','middle':'hand','pinky':'hand','ring':'hand','thumb':'hand'}
WM=np.zeros((len(V0),len(J)))
for k,v in W.items():
    b=k
    for a,c in merge.items():
        if k.startswith(a): b=c+k[-2:]
    if b in J:
        for i,w in v: WM[i,J.index(b)]+=w
WM/=np.maximum(WM.sum(1,keepdims=True),1e-9)
JC={}
for i,f in enumerate(FV):
    if FG[i].startswith('joint'): JC.setdefault(FG[i],set()).update(f)
def joints(V):
    out=[]
    for b in J:
        cn=RIG[b]['head'].get('cube_name'); 
        if cn is None: out.append(None); continue
        out.append(V[list(JC[cn])].mean(0))
    return np.array(out)
def morph(gender,age,race=(.45,.45,.1),muscle=.5,weight=.5,height=0,smile=.35,extra={}):
    V=V0.copy(); ages={'child':[('child',1.)],'kid':[('child',.95),('young',.05)],'young':[('young',1.)],'mid':[('young',.55),('old',.45)],'old':[('old',1.)]}[age]
    mu=[('averagemuscle',1-abs(muscle-.5)*2),('minmuscle' if muscle<.5 else 'maxmuscle',abs(muscle-.5)*2)]
    we=[('averageweight',1-abs(weight-.5)*2),('minweight' if weight<.5 else 'maxweight',abs(weight-.5)*2)]
    for a,aw in ages:
        for r,rw in zip(('caucasian','asian','african'),race): V+=target(f'macrodetails/{r}-{gender}-{a}')*aw*rw
        for m,mw in mu:
            for w,ww in we:
                if mw*ww>0:
                    V+=target(f'macrodetails/universal-{gender}-{a}-{m}-{w}')*aw*mw*ww
                    if height: V+=target(f'macrodetails/height/{gender}-{a}-{m}-{w}-{"max" if height>0 else "min"}height')*abs(height)*aw*mw*ww
    if smile:
        for r,rw in zip(('caucasian','asian','african'),race): V+=target(f'expression/units/{r}/mouth-corner-puller')*smile*rw
    for k,v in extra.items(): V+=target(k)*v
    return V
def hsh(p,s=1.):  # value noise
    p=np.asarray(p)*s; i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    def h(a): 
        n=(a[...,0]*374761393+a[...,1]*668265263+a[...,2]*2147483647%1000003)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
    for x in(0,1):
        for y in(0,1):
            for z in(0,1):
                r=r+h(i+np.array([x,y,z]))*np.where(x,f[...,0],1-f[...,0])*np.where(y,f[...,1],1-f[...,1])*np.where(z,f[...,2],1-f[...,2])
    return r
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))

EYE=[(1,np.array([.31,7.285,1.245])),(-1,np.array([-.31,7.285,1.245]))]
def skin_texture(name,V,beard=None,brow=(.07,.05,.04),age='young',female=False,S=768):
    """raster in UV space; painting done in undeformed base coordinates so features land correctly on every morph"""
    buf=np.zeros((S,S,3));cov=np.zeros((S,S),bool)
    body=[i for i in range(len(FV)) if FG[i]=='body']; Fb=tri([FV[i] for i in body])
    m=M(V,Fb); N=normals(m)
    # cavity: laplacian-based curvature => wrinkles & folds
    nb=np.zeros_like(V);ct=np.zeros(len(V))
    for a,b in((0,1),(1,2),(2,0)):
        np.add.at(nb,Fb[:,a],V[Fb[:,b]]);np.add.at(nb,Fb[:,b],V[Fb[:,a]]);np.add.at(ct,Fb[:,a],1);np.add.at(ct,Fb[:,b],1)
    lap=nb/np.maximum(ct,1)[:,None]-V; cav=(lap*N).sum(1)/np.maximum(np.sqrt(np.maximum((lap**2).sum(1),1e-12)),.02)*np.clip(np.sqrt((lap**2).sum(1))/.02,0,1)
    eyes=[i for i in range(len(FV)) if FG[i] in('helper-l-eye','helper-r-eye')]
    for fi in body+eyes:
        q=FV[fi];t=FT[fi]; ey=FG[fi]!='body'
        for k in range(1,len(q)-1):
            v=[q[0],q[k],q[k+1]]; u=VT[[t[0],t[k],t[k+1]]]*[S,S]; u[:,1]=S-u[:,1]
            x0,y0=np.floor(u.min(0)-1).astype(int);x1,y1=np.ceil(u.max(0)+1).astype(int)
            X,Y=np.meshgrid(np.arange(max(x0,0),min(x1+1,S)),np.arange(max(y0,0),min(y1+1,S)))
            d=(u[1,1]-u[2,1])*(u[0,0]-u[2,0])+(u[2,0]-u[1,0])*(u[0,1]-u[2,1])
            if abs(d)<1e-9: continue
            a=((u[1,1]-u[2,1])*(X+.5-u[2,0])+(u[2,0]-u[1,0])*(Y+.5-u[2,1]))/d; b=((u[2,1]-u[0,1])*(X+.5-u[2,0])+(u[0,0]-u[2,0])*(Y+.5-u[2,1]))/d; c=1-a-b
            e=.6/max(np.sqrt(abs(d)),.5); ok=(a>=-e)&(b>=-e)&(c>=-e)
            if not ok.any(): continue
            ba=np.stack([a[ok],b[ok],c[ok]],1); P=ba@V0[v]
            if ey:
                cen=V0[list(set(x for i in eyes if FG[i]==FG[fi] for x in FV[i]))].mean(0); dr=P-cen; ang=np.degrees(np.arccos(np.clip(dr[:,2]/np.linalg.norm(dr,axis=1),-1,1)))
                col=np.tile([.86,.82,.78],(len(P),1)); ir=ss(25.5,23.5,ang)[:,None]; an=np.arctan2(dr[:,1],dr[:,0])
                ic=np.array([.20,.10,.045])*(0.75+.5*hsh(np.stack([an*6,ang*.1,an*0],1)))[:,None]*np.where(ang>21,.45,1)[:,None]
                col=col*(1-ir)+ic*ir; pu=ss(11.5,9.5,ang)[:,None]; col=col*(1-pu)+.012*pu
                gl=np.exp(-((dr[:,0]-.035)**2+(dr[:,1]-.045)**2)/.00025)[:,None]*(dr[:,2:3]>0); col=col*(1-gl)+gl
            else:
                n1=hsh(P,3.);n2=hsh(P,14.);n3=hsh(P,40.)
                base=np.array([.72,.49,.355]); col=base*(0.93+.09*n1+.05*n2+.03*n3)[:,None]
                x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]
                front=ss(.6,1.,z)
                ck=np.exp(-(((x-.52)/.24)**2+((y-6.95)/.2)**2))*front; col+=ck[:,None]*np.array([.05,-.035,-.03])*(1.5 if female else .8)
                nz=np.exp(-((x/.16)**2+((y-6.98)/.12)**2))*ss(1.35,1.6,z); col+=nz[:,None]*np.array([.03,-.025,-.02])
                es=np.exp(-(((x-.31)/.2)**2+((y-7.27)/.12)**2))*front; col*=1-(.22 if age!='old' else .3)*es[:,None]
                lp=ss(.35,.75,ba@ML[v])[:,None]; lc=np.array([.60,.25,.22]) if female else np.array([.55,.32,.26]); col=col*(1-lp*.85)+lc*lp*.85*(.9+.2*n2)[:,None]
                ln=np.exp(-((y-6.655)/.018)**2)*(x<.27)*ss(1.2,1.4,z); col*=1-.55*ln[:,None]
                # eyebrow arc
                bx=np.clip((x-.10)/.48,0,1); by=7.525+.05*np.sin(bx*np.pi*.8)-.05*bx; th=(.052 if not female else .030)*(1-.55*bx)
                br=np.exp(-((y-by)/th)**2)*ss(.07,.13,x)*ss(.62,.52,x)*front*(.65+.5*n3); br=np.clip(br*1.15,0,.95)[:,None]; col=col*(1-br)+np.array(brow)*br
                # kohl / lash line
                dl=np.sqrt(((x-.31)/.165)**2+((y-7.285)/.075)**2); kl=np.exp(-((dl-1.0)/.16)**2)*front*(.8 if female else .4); col=col*(1-kl[:,None])+np.array([.06,.04,.035])*kl[:,None]
                sc=np.clip(ba@MS[v],0,1); sc=(ss(.35,.8,sc+.25*(n3-.5))*np.clip(ss(7.82,8.0,y+.1*(n3-.5))+ss(.8,.6,z),0,1))[:,None]*.93; col=col*(1-sc)+np.array(brow)*.8*sc
                if beard is not None or not female and age in('young','mid'):
                    jaw=(ss(6.95,6.6,y+.28*np.exp(-((x-.62)/.2)**2)-.3*ss(.5,.8,x))*ss(5.75,6.0,y)*ss(.25,.6,z)); mu=np.exp(-(((y-6.86)/.06)**2+(x/.3)**2))*front; b=np.clip(np.maximum(jaw,mu),0,1)*(1-lp[:,0])
                    k=(.8 if beard is not None else .22)*(.7+.5*n3); bc=np.array(beard if beard is not None else (.1,.08,.07)); b=np.clip(b*k,0,1)[:,None]; col=col*(1-b)+bc*b
                cv=ba@cav[v]; col*=np.clip(1-(.6 if age=='old' else .5)*np.clip(cv,-.25,.5),.6,1.12)[:,None]
                if age=='old':
                    wr=np.exp(-((((y-7.75)*9)%1-.5)/.12)**2)*ss(7.6,7.7,y)*ss(8.05,7.95,y)*(x<.6)*front; col*=1-.16*wr[:,None]
                nl=np.exp(-((hsh(np.stack([P[:,0]*0+x,y,z],1),1.)-.5)/.1)**2)*0; 
            yy,xx=Y[ok],X[ok]; buf[yy,xx]=col; cov[yy,xx]=True
    im=np.clip(buf,0,1)
    # dilate
    from scipy import ndimage
    idx=ndimage.distance_transform_edt(~cov,return_distances=False,return_indices=True); im=im[idx[0],idx[1]]
    Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).save(SK+name+'.png')

def support(P,y,th,h=.35):
    """convex support radius of cross-section |P.y-y|<h around own centre axis (0,zc)"""
    s=P[np.abs(P[:,1]-y)<h]
    if len(s)<3: return None
    d=np.stack([np.sin(th),np.cos(th)],1); return (s[:,[0,2]]@d.T).max(0)
def sup_radius(P,ys,th,zc,h=.35):
    R=[];last=None
    Q=P-np.array([0,0,0]); Q=Q.copy(); Q[:,2]-=zc
    for y in ys:
        r=support(Q,y,th,h); r=last if r is None else r; last=r; R.append(r)
    return np.array(R)
def drape_grid(P,ys,zc,n=56,ease=.25,fold=.12,folds=9,grow=.0,open_f=None,hang=True,seed=0,h=.3):
    th=np.linspace(-np.pi,np.pi,n,endpoint=open_f is not None); R=sup_radius(P,ys,th,zc,h)
    from scipy.ndimage import gaussian_filter1d
    R=gaussian_filter1d(R,1.2,axis=0)
    if hang: # cloth hangs: radius may only shrink slowly
        for j in range(1,len(ys)): R[j]=np.maximum(R[j],R[j-1]-abs(ys[j]-ys[j-1])*.22)
    t=np.linspace(0,1,len(ys))[:,None]; rng=np.random.default_rng(seed); ph=rng.random(3)*6.28
    rip=np.sin(th*folds+ph[0]+2*t)+.5*np.sin(th*(folds*1.7//1)+ph[1]-3*t); R=R+ease+grow*t+fold*t**.8*rip*.6
    G=np.stack([R*np.sin(th),np.repeat(np.asarray(ys)[:,None],n,1),R*np.cos(th)+zc],2); return G,th
def body_faces(fn):
    F=[FV[i] for i in range(len(FV)) if FG[i]=='body' and fn(i,FV[i])]; return tri(F)
def tube(path,rad,n=8,cap=True):
    path=np.asarray(path,float);rad=np.broadcast_to(rad,(len(path),)); T=np.gradient(path,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9
    a=np.array([0,1,0.]) if abs(T[0][1])<.9 else np.array([1,0,0.]); u=np.cross(T[0],a);u/=np.linalg.norm(u);R=[]
    for p,t,r in zip(path,T,rad):
        u=u-t*(u@t);u/=np.linalg.norm(u)+1e-9;v=np.cross(t,u);th=np.linspace(0,2*np.pi,n,endpoint=False);R.append(p+r*(np.cos(th)[:,None]*u+np.sin(th)[:,None]*v))
    m=grid(np.array(R),True)
    if cap:
        k=len(m.V);m.V=np.r_[m.V,[path[0]],[path[-1]]];L=(len(path)-1)*n
        m.F=np.r_[m.F,[(k,(i+1)%n,i) for i in range(n)],[(k+1,L+i,L+(i+1)%n) for i in range(n)]]
    if (normals(m)*(m.V-path[np.minimum(np.arange(len(m.V))//n,len(path)-1)])).sum()<0: m.F=m.F[:,::-1]
    # ensure outward
    c=path.mean(0); return m
def kameez(V,jp,hem,ease=.16,flare=.5,sleeve=.24,collar=True,sleeve_len=.93):
    P=V[:13380]; Nn=normals(M(V,tri([FV[i] for i in range(len(FV)) if FG[i]=='body'])))[:13380]
    zc=jp[0][2]; w=WM[:13380]
    arm=w[:,[7,8,11,12]].sum(1);hand=w[:,[9,13]].sum(1);leg=w[:,14:].sum(1);hd=w[:,5]
    neck=jp[4]; tors=(arm<.5)&(hand<.3)&(hd<.5)
    tree=cKDTree(P); sp=.16
    lo=np.array([P[:,0].min()-.4,hem-.2,P[:,2].min()-1.2]);hi=np.array([P[:,0].max()+.4,neck[1]+.75,P[:,2].max()+.9])
    ax=[np.arange(l,h,sp) for l,h in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
    d,i=tree.query(G,k=4); wt=1/(d+1e-3);wt/=wt.sum(1,keepdims=True); sd=((G[:,None]-P[i])*Nn[i]).sum(2); sd=(sd*wt).sum(1); far=d[:,0]>.7; sd=np.where(far,np.sign(sd)*d[:,0],sd)
    aw=(arm[i]*wt).sum(1); 
    # along-arm parameter
    la=np.where(G[:,0]>0,1,0)
    t=np.zeros(len(G)); perp=np.zeros((len(G),3))
    for side,(a,b) in((1,(jp[7],jp[9])),(0,(jp[11],jp[13]))):
        ab=b-a;q=((G-a)@ab)/(ab@ab); t=np.where(la==side,q,t)
    off=ease+aw*(sleeve-ease+.10*np.clip(t,0,1)**2)+.07*(hsh(G,1.3)-.5)+.06*np.sin(G[:,1]*4.6+G[:,0]*2.5+G[:,2]*2)*aw
    f=sd-off; f=np.maximum(f,np.where(aw>.35,(t-sleeve_len)*np.linalg.norm(jp[9]-jp[7]),-9))
    f=np.where(hand[i[:,0]]>.6,np.maximum(f,.2),f)
    # loft: chest -> hem
    ytop=jp[2][1]+.1; ys=np.arange(ytop,hem-.25,-.2); th=np.linspace(-np.pi,np.pi,64,endpoint=False)
    body=P[(arm+hand<.35)&(hd<.5)&(P[:,1]>jp[14][1]-2.4)]; R=sup_radius(body,ys,th,zc,.3)
    from scipy.ndimage import gaussian_filter1d
    R=gaussian_filter1d(R,2,axis=0)
    for j in range(1,len(ys)): R[j]=np.maximum(R[j],R[j-1]-.02)
    q=np.linspace(0,1,len(ys))[:,None]; R=R+ease+flare*q**1.3+(.24*q**1.1)*np.sin(th*9+1.3+q*2)*(.6+.4*np.sin(th*3))
    gx,gz=G[:,0],G[:,2]-zc; rr=np.hypot(gx,gz); a=np.arctan2(gx,gz); fi=(a+np.pi)/(2*np.pi)*64; i0=np.floor(fi).astype(int)%64;i1=(i0+1)%64;fr=fi-np.floor(fi)
    yi=np.clip((ytop-G[:,1])/.2,0,len(ys)-1.001);y0=yi.astype(int);yf=yi-y0
    rad=(R[y0,i0]*(1-fr)+R[y0,i1]*fr)*(1-yf)+(R[y0+1,i0]*(1-fr)+R[y0+1,i1]*fr)*yf
    lf=np.maximum(rr-rad,np.maximum(G[:,1]-ytop,hem-G[:,1]))
    k=.25;hh=np.clip(.5+.5*(lf-f)/k,0,1);bodyf=np.where(leg[i[:,0]]>.5,9,f);hh=np.clip(.5+.5*(lf-bodyf)/k,0,1);u=lf*(1-hh)+bodyf*hh-k*hh*(1-hh)
    u=np.maximum(u,hem-G[:,1]); u=np.maximum(u,G[:,1]-(neck[1]+.42+.25*(G[:,2]-neck[2])*-1))
    u=u.reshape([len(x) for x in ax]); from scipy.ndimage import gaussian_filter; u=gaussian_filter(u,.6)
    vv,ff,_,_=measure.marching_cubes(u,0,spacing=(sp,)*3); m=M(vv+lo,ff[:,::-1])
    if (normals(m)*(m.V-m.V.mean(0))).sum(1).mean()<0: m.F=m.F[:,::-1]
    # keep largest component
    return m
def nearW(V,Q,sel=None,k=5):
    idx=np.arange(13380) if sel is None else sel; d,i=cKDTree(V[idx]).query(Q,k=k); w=1/(d+.05);w/=w.sum(1,keepdims=True); return (WM[idx[i]]*w[:,:,None]).sum(1)
def skirtW(Q,jp,ytop,hem,mx=.8):
    t=ss(ytop,hem,Q[:,1])[:,None]*mx; s=ss(-.75,.75,Q[:,0])[:,None]; W_=np.zeros((len(Q),20)); W_[:,0]=1-t[:,0]; W_[:,14]=(t*s)[:,0]; W_[:,17]=(t*(1-s))[:,0]; return W_
IDS=dict(skin=0,hair=1,kameez=2,shalwar=3,dupatta=4,trim=5,shoe=6,beard=7)

def build(name,pk,gender,age,cloth,tris=1.0,skinargs={},preview=None,**mo):
    V=morph(gender,age,**mo); foot=V[:13380,1].min(); V[:,1]-=foot
    skin_texture(name,V,female=gender=='female',age='old' if age=='old' else 'young' if age!='mid' else 'mid',**skinargs)
    jp=joints(V); bodyT=tri([FV[i] for i in range(len(FV)) if FG[i]=='body']); BN=normals(M(V,bodyT)); H=V[:13380,1].max(); k=H/17.
    parts=[] # (mesh, id, uv(vertex) or corner uv, weights fn)
    def add(m,idn,n,wf,uvc=None,shade=None):
        if uvc is None:
            m,_=decimate(m,int(n*tris)); uv=np.stack([m.V[:,0]+.8*m.V[:,2],m.V[:,1]],1)*.1
        else:
            m,cu=decimate(m,int(n*tris),uvc); m,uv,_=weld_uv(m,cu)
        w=wf(m.V); parts.append([m,IDS[idn],uv,w])
    # ---- skin: head, hands, feet with original UVs
    cover_neck=jp[4][1]-.1
    hw=WM[:,5]+WM[:,4]; handw=WM[:,[9,13]].sum(1); fw=WM[:,[16,19,15,18]].sum(1); aw=WM[:,[8,12]].sum(1)
    def corner(sel,n):
        F=[];U=[];key={};vi=[]
        for i in range(len(FV)):
            if sel(i):
                t=[]
                for v,u in zip(FV[i],FT[i]):
                    if (v,u) not in key: key[(v,u)]=len(vi); vi.append((v,u))
                    t.append(key[(v,u)])
                F.append(t)
        vi=np.array(vi); m=M(V[vi[:,0]],tri(F)); uv=VT[vi[:,1]]; 
        # decimate must see welded geometry: blender merges doubles; uv per corner
        add(m,'skin',n,lambda Q:nearW(V,Q,k=3),uv)
    isb=FG=='body'
    corner(lambda i:isb[i] and np.mean([hw[v] for v in FV[i]])>.45 and min(V[v,1] for v in FV[i])>jp[4][1]-1.0*k and not(np.mean(V0[FV[i]],0)[2]<.95 and i in SCALP and False),2300)
    corner(lambda i:FG[i] in('helper-l-eye','helper-r-eye') and np.mean(V0[FV[i]],0)[2]>1.2,90)
    corner(lambda i:isb[i] and (np.mean([handw[v] for v in FV[i]])>.12 or np.mean([aw[v] for v in FV[i]])>.5),760)
    legc=cloth.get('legs','shalwar'); shin=jp[15][1]*.62 if legc!='short' else jp[15][1]*1.05
    corner(lambda i:isb[i] and np.mean([fw[v] for v in FV[i]])>.5 and np.mean([V[v,1] for v in FV[i]])<shin and (cloth.get('shoe') is None or np.mean([V[v,1] for v in FV[i]])>.45*k),520 if cloth.get('shoe') is None else 420)
    # ---- hair
    hl=cloth.get('hair','short')
    fs=[FV[i] for i in range(len(FV)) if FG[i]=='body' and i in SCALP and not(V0[FV[i]].mean(0)[2]>.75 and V0[FV[i]].mean(0)[1]<7.93)]; sv=np.unique(np.concatenate(fs)); mp={v:i for i,v in enumerate(sv)}
    hv=V[sv]; hn=BN[sv]; edge=ss(.3,1.,MS[sv]); thick=(.13 if hl=='short' else .05)*k*edge+.012
    hv=hv+hn*(thick*(1+.8*(hsh(hv,5.)-.4)))[:,None]; 
    if hl!='none': add(M(hv,tri([[mp[v] for v in f] for f in fs])),'hair',520,lambda Q:np.eye(20)[np.full(len(Q),5)])
    hc=V[list(JC['joint-head'])].mean(0) if 'joint-head' in JC else jp[5]
    backz=V[sv][:,2].min()
    if hl=='braids':
        for s in(1,-1):
            p0=np.array([s*.55*k,jp[5][1]+.75*k,backz+.55*k]); path=[p0+np.array([s*.35*t-s*.25*t*t,-3.6*k*t,-.35*np.sin(t*2.2)+.75*t*t]) for t in np.linspace(0,1,17)]
            add(tube(path,[.17*k*(1-.35*t)*(1+.28*abs(np.sin(t*22))) for t in np.linspace(0,1,17)],7),'hair',240,lambda Q:nearW(V,Q,k=8)*.0+np.eye(20)[np.full(len(Q),3)]*ss(jp[4][1]+.6,jp[4][1]-.5,Q[:,1])[:,None]+np.eye(20)[np.full(len(Q),5)]*(1-ss(jp[4][1]+.6,jp[4][1]-.5,Q[:,1])[:,None]))
            e=path[-1]; add(tube([e+np.array([0,.25,0])*k,e,e-[0,.35*k,0],e-[0,.7*k,0]],np.array([.17,.24,.2,.05])*k,8),'trim',60,lambda Q:np.eye(20)[np.full(len(Q),3)])
    # ---- beard
    if cloth.get('beard'):
        L=cloth['beard'];x,y,z=np.abs(V0[:,0]),V0[:,1],V0[:,2]
        jaw=ss(7.0,6.6,y+.28*np.exp(-((x-.62)/.2)**2)-.35*ss(.5,.8,x))*ss(5.8,6.1,y)*ss(.2,.5,z)*(1-ss(.1,.5,ML)); mu=np.exp(-(((y-6.87)/.07)**2+(x/.34)**4))*ss(.9,1.2,z)*(1-ss(.1,.5,ML))
        b=np.maximum(jaw,mu*.75)
        F=[FV[i] for i in range(len(FV)) if FG[i]=='body' and i in FACE|set() and np.mean(b[FV[i]])>.22 or FG[i]=='body' and i not in SCALP and np.mean(b[FV[i]])>.3 and V0[FV[i]].mean(0)[1]>5.9]
        vv=np.unique(np.concatenate(F));mp2={v:i for i,v in enumerate(vv)}; bb=np.maximum(b[vv]-.18,0); fr=ss(6.75,6.3,V0[vv,1])*ss(.5,1.2,V0[vv,2])
        Q=V[vv]+BN[vv]*(bb*.2*k-.012*k*(bb<.12))[:,None]+np.stack([-V0[vv,0]*.25*fr*L,-fr*1.0*L,fr*.25*L],1)*k*bb[:,None]+BN[vv]*(.07*k*(hsh(V0[vv]*[1,.35,1],9.)-.5))[:,None]*bb[:,None]
        add(M(Q,tri([[mp2[v] for v in f] for f in F])),'beard',480,lambda Q:np.eye(20)[np.full(len(Q),5)])
    # ---- kameez
    hem=jp[15][1]+cloth.get('hem',.4)*k
    ka=kameez(V,jp,hem,ease=cloth.get('ease',.12)*k,flare=cloth.get('flare',.55)*k,sleeve=.17*k,sleeve_len=cloth.get('sleeve',.93)); hip=jp[14][1]+.6*k
    def kw(Q):
        w=nearW(V,Q,np.where((WM[:13380,14:].sum(1)<.6))[0]); s=skirtW(Q,jp,hip,hem); t=ss(hip+.6*k,hip-.3*k,Q[:,1])[:,None]*(np.hypot(Q[:,0],Q[:,2]-jp[0][2])<3.2*k)[:,None]; armw=w[:,[7,8,9,11,12,13]].sum(1)[:,None]; t=t*(1-ss(.2,.5,armw)); return w*(1-t)+s*t
    add(ka,'kameez',cloth.get('kt',1900),kw)
    # collar / placket trims
    # ---- legs
    if legc in('shalwar','short'):
        for s,(a,b,c) in((1,(14,15,16)),(-1,(17,18,19))):
            hp,kn,an=jp[a],jp[b],jp[c]; bot=.12*k if legc=='shalwar' else kn[1]-an[1]-1.2*k; ys=[];path=[];rad=[]
            for t in np.linspace(0,1,24):
                y=hp[1]+.2*k+(an[1]+bot-hp[1]-.2*k)*t; q=(hp[1]-y)/(hp[1]-kn[1]) if y>kn[1] else 1+(kn[1]-y)/(kn[1]-an[1]); c0=hp+(kn-hp)*q if q<1 else kn+(an-kn)*(q-1)
                path.append([c0[0]+s*.05*k,y,c0[2]]); base=np.interp(t,[0,.3,.6,.85,.97,1],[.72,1.0,.98,.82,.62,.52])*k*cloth.get('legw',1.); rad.append(base)
            path=np.array(path);th=np.linspace(0,2*np.pi,26,endpoint=False);T=np.linspace(0,1,24)[:,None];rad=np.array(rad)[:,None]*(1+.07*np.sin(th*6+s+T*3)*T+.05*np.sin(T*34+np.sin(th*2)*1.5)*ss(.55,.95,T))
            G=np.stack([path[:,:1]+rad*np.sin(th),np.repeat(path[:,1:2],26,1),path[:,2:3]+rad*np.cos(th)],2); m=grid(G,True);m.F=m.F[:,::-1]
            c0=len(m.V);m.V=np.r_[m.V,[path[-1]+[0,.15,0]]];m.F=np.r_[m.F,[(c0,23*26+i,23*26+(i+1)%26) for i in range(26)]]
            def lw(Q,a=a,b=b,c=c,kn=kn,hp=hp):
                w=np.zeros((len(Q),20));t=ss(kn[1]+.7*k,kn[1]-.7*k,Q[:,1]);p=ss(hp[1]-.1*k,hp[1]+.9*k,Q[:,1])*.6;w[:,b]=t;w[:,a]=(1-t)*(1-p);w[:,0]=(1-t)*p;return w
            add(fixn(m),'shalwar',460,lw)
    elif legc=='lungi':
        P=V[:13380];sel=(WM[:13380,14:].sum(1)+WM[:13380,0]>.5);ys=np.arange(jp[14][1]-.2*k,.55*k,-.42*k);G,th=drape_grid(P[sel],ys,jp[0][2],44,ease=.06*k,fold=.2*k,folds=7,grow=.25*k,seed=4)
        G=G[:, :]; m=grid(G,True); 
        def lw(Q): 
            w=skirtW(Q,jp,hip,jp[15][1],.95);t=ss(jp[15][1]+.5*k,jp[15][1]-1.2*k,Q[:,1]);
            for a,b in((14,15),(17,18)): w[:,b]=w[:,a]*t;w[:,a]*=1-t
            return w
        add(fixn(m),'shalwar',900,lw)
    # ---- dupatta over head
    zc=jp[4][2]
    dp=cloth.get('dupatta')
    hs=V[:13380][(WM[:13380,[5,4,3,2]].sum(1)>.5)|((WM[:13380,[6,10]].sum(1)>.4))]; sl=np.concatenate([V[:13380][(WM[:13380,[7]].sum(1)>.4)&(V[:13380,1]>jp[7][1]-.9*k)],V[:13380][(WM[:13380,[11]].sum(1)>.4)&(V[:13380,1]>jp[7][1]-.9*k)]])
    sl=sl[np.abs(sl[:,0])<abs(jp[7][0])+.3*k]
    if dp:
        zh=(V[sv][:,2].max()+backz)/2-.1*k; PP=np.concatenate([hs,sl,hv]); top=hv[:,1].max(); 
        ys=np.concatenate([top+.16*k-np.array([0,.03,.12,.28,.5,.8,1.15,1.5])*k,np.linspace(top-1.75*k,jp[0][1]+1.6*k,22)]); n=66; th=np.linspace(-np.pi,np.pi,n)
        Pz=PP.copy(); R=sup_radius(Pz,ys,th,zh,.22*k)
        for j in range(4): R[j]=R[4]*[.02,.35,.62,.84][j]
        from scipy.ndimage import gaussian_filter1d
        for j in range(1,len(ys)): R[j]=np.maximum(R[j],R[j-1]-(ys[j-1]-ys[j])*.16)
        R=gaussian_filter1d(R,1.,axis=0); T=np.linspace(0,1,len(ys))[:,None]; R=R+.14*k+.1*k*T+.13*k*T**.7*(np.sin(th*7+T*5)+.5*np.sin(th*13-T*4))
        X=R*np.sin(th);Z=zh+R*np.cos(th);Y=np.repeat(ys[:,None],n,1)
        # diagonal sweep under chin: pull front rows toward the face opening; face opening ellipse
        eyeY=V[list(JC['joint-l-eye'])].mean(0)[1]; chin=eyeY-1.12*k; 
        Y=Y+(.0)
        # hem lower at the back, raised at sides
        hemd=ss(.55,1,T)*(-.9*k*(np.cos(th)<0)*np.abs(np.cos(th))+.7*k*np.abs(np.sin(th))**2+.35*k*np.sin(th)); Y=Y+hemd
        P3=np.stack([X,Y,Z],2); m=grid(P3); cen=m.V[m.F].mean(1); fy=(cen[:,1]-(eyeY-.05*k))/(1.27*k); fx=cen[:,0]/(.90*k); hole=(fx**2+fy**2<1)&(cen[:,2]>zh+.15*k)
        # snap border of the opening toward ellipse for clean edge
        m.F=m.F[~hole]; vx,vy=m.V[:,0]/(.90*k),(m.V[:,1]-(eyeY-.05*k))/(1.27*k); r=np.hypot(vx,vy); near=(m.V[:,2]>zh+.15*k)&(r<1.18)
        sc=np.where(near,np.maximum(1.0,1.0)/np.maximum(r,1e-6),1); m.V[near,0]*=sc[near]; m.V[near,1]=(m.V[near,1]-(eyeY-.05*k))*sc[near]+(eyeY-.05*k)
        used=np.unique(m.F); mp3=-np.ones(len(m.V),int);mp3[used]=np.arange(len(used)); m=M(m.V[used],mp3[m.F])
        def dw(Q):
            t=ss(jp[4][1]+.7*k,jp[4][1]-.6*k,Q[:,1]);t2=ss(jp[3][1]+.6*k,jp[2][1]-.4*k,Q[:,1]);w=np.zeros((len(Q),20));w[:,5]=1-t;w[:,3]=t*(1-t2);w[:,2]=t*t2;return w
        m=fixn(m); add(m,'dupatta',1500,dw)
    if cloth.get('chadar'):  # shoulder shawl
        PP=np.concatenate([hs[hs[:,1]<jp[4][1]+.35*k],sl]);ys=np.concatenate([[jp[4][1]-.12*k,jp[4][1]-.25*k],np.linspace(jp[4][1]-.42*k,jp[2][1]-.3*k,14)]);G,th=drape_grid(PP,ys,zc,54,ease=.17*k,fold=.16*k,folds=8,seed=3,h=.25*k)
        T=np.linspace(0,1,len(ys))[:,None];G[:,:,1]+=ss(.5,1,T)*k*(-1.0*np.sin(th)+.5*np.abs(np.sin(th)));add(fixn(grid(G,True)),'dupatta',900,lambda Q:nearW(V,Q,np.where(WM[:13380,[2,3,4]].sum(1)>.7)[0]))
    # ---- turban
    if cloth.get('pagri'):
        top=V[sv][:,1].max(); cz=(V[sv][:,2].max()+backz)/2+.02*k; wx=np.abs(V[sv][:,0]).max(); wz=(V[sv][:,2].max()-backz)/2; brow=V[list(JC['joint-l-eye'])].mean(0)[1]+.62*k; ms=[]
        for a in range(7):
            t=a/6; y=brow+(top-brow)*(.10+.82*t); fr=np.sqrt(max(0,1-(max(0,t-.25)/1.05)**2)); th=np.linspace(0,2*np.pi+.25,35)+a*.9; tilt=.22*k*np.sin(a*2.1); ph=a*1.3
            path=np.stack([(wx*fr+.16*k)*np.sin(th),y+tilt*np.cos(th+ph)+.05*k*np.sin(th*5+a)-.16*k*np.cos(th)*0+ .18*k*np.cos(th)*(1 if a<3 else .3),cz+(wz*fr+.10*k)*np.cos(th)],1)
            ms.append(tube(path,.27*k*(1+.10*np.sin(th*9+a))*(1-.18*t),9,False))
        dome=[(np.array([0,brow,cz]))]; th=np.linspace(0,2*np.pi,24,endpoint=False);rows=[]
        for t in np.linspace(0,1,7): rows.append(np.stack([(wx+.2*k)*np.cos(t*1.5708)*np.sin(th),np.full(24,brow+.3*k+(top+.28*k-brow-.3*k)*np.sin(t*1.5708)),cz+(wz+.15*k)*np.cos(t*1.5708)*np.cos(th)],1))
        ms.append(fixn(grid(np.array(rows),True)))
        if cloth['pagri']>1: # turra fan + tail
            fan=np.array([[[s*(.25+.75*v)*.55*k,top+.05*k+v*1.05*k,cz+wz*.3+.10*k*np.sin(s*9)] for s in np.linspace(-1,1,13)] for v in np.linspace(0,1,5)]); f=grid(fan);g2=f.copy();g2.F=g2.F[:,::-1];ms+=[f,g2]
        tl=np.array([[[s*.36*k+.25*k,jp[5][1]+.95*k-v*3.0*k,backz-.2*k-.4*k*np.sin(min(1,v*1.3)*1.6)+.07*k*np.sin(s*5+v*3)] for s in np.linspace(-1,1,7)] for v in np.linspace(0,1,9)]);f=grid(tl);g2=f.copy();g2.F=g2.F[:,::-1]
        add(join(ms),'dupatta',1500,lambda Q:np.eye(20)[np.full(len(Q),5)]); add(join([f,g2]),'dupatta',150,lambda Q:(1-ss(jp[4][1]+.8*k,jp[4][1]-.3*k,Q[:,1])[:,None])*np.eye(20)[np.full(len(Q),5)]+ss(jp[4][1]+.8*k,jp[4][1]-.3*k,Q[:,1])[:,None]*np.eye(20)[np.full(len(Q),3)])
    if cloth.get('topi'):
        top=V[sv][:,1].max();cz=(V[sv][:,2].max()+backz)/2;wx=np.abs(V[sv][:,0]).max();wz=(V[sv][:,2].max()-backz)/2;th=np.linspace(0,2*np.pi,30,endpoint=False);rows=[]
        for y,f in((top-.85*k,1.05),(top-.4*k,1.04),(top+.06*k,.95),(top+.2*k,.8),(top+.24*k,.4),(top+.25*k,.02)): rows.append(np.stack([(wx*f+.1*k)*np.sin(th),np.full(30,y),cz+(wz*f+.1*k)*np.cos(th)],1))
        add(fixn(grid(np.array(rows),True)),'dupatta',300,lambda Q:np.eye(20)[np.full(len(Q),5)])
    if cloth.get('shoe'):
        for s,a in((1,16),(-1,19)):
            fv=V[:13380][(WM[:13380,a]>.6)&(V[:13380,1]<1.0*k)]; x0,x1,z0,z1=fv[:,0].min(),fv[:,0].max(),fv[:,2].min(),fv[:,2].max();rows=[];L=16
            for j,(yy,gz) in enumerate(((-.02,.06),(.08,.09),(.2,.08),(.33,.0),(.38,-.12))):
                r=[]
                for t in np.linspace(0,2*np.pi,L,endpoint=False):
                    c,q=np.cos(t),np.sin(t); w=(x1-x0)/2*(.80+.2*c if c<0 else 1-.25*c**4); r.append([(x0+x1)/2+q*(w+gz*k)*(1 if j<4 else .7),yy*k+(.35*k*max(0,c)**8 if j>1 else 0)*(1 if j<4 else 0),(z0+z1)/2+c*((z1-z0)/2+gz*k+.1*k)*(1 if j<3 else .93 if j==3 else (.45 if c>0 else .85))])
                rows.append(r)
            m=fixn(grid(np.array(rows),True)); add(m,'shoe',170,lambda Q,a=a:np.eye(20)[np.full(len(Q),a)])
    # ---- finalize: AO, weights, merge
    occ=[p[0] for p in parts]; Vs=[];Fs=[];Ns=[];Us=[];Cs=[];Is=[];Ws=[];o=0
    for m,i,uv,w in parts:
        N=normals(m)
        if i==0:
            d,ix=cKDTree(V[:13380]).query(m.V); N=np.where((d<.02)[:,None],BN[ix],N)
        a=ao(M(m.V*.1,m.F),[M(q.V*.1,q.F) for q in occ],rays=28,dist=.35,N=N,bias=.006); a=np.clip(a*1.08,0,1)**(1.0 if i else .7)
        Vs.append(m.V*.1);Fs.append(m.F+o);o+=len(m.V);Ns.append(N);Us.append(uv);Cs.append(np.repeat(a[:,None],3,1));Is.append(np.full(len(m.V),i));Ws.append(w)
    m=M(np.concatenate(Vs),np.concatenate(Fs)); w=np.concatenate(Ws); ji=np.argsort(-w,1)[:,:4]; jw=np.take_along_axis(w,ji,1); jw/=np.maximum(jw.sum(1,keepdims=True),1e-9)
    N=np.concatenate(Ns);U=np.concatenate(Us);C=np.concatenate(Cs);I=np.concatenate(Is)
    if pk is not None: pk.part(name,'human',m,N=N,uv=U,col=C,ids=I,joints=ji,weights=jw,extra={'joints':(jp*.1).round(4).tolist(),'height':float(H*.1)})
    print(name,'H',round(H*.1,2),'tris',len(m.F),'verts',len(m.V),flush=True)
    return m,U,C,I
def fixn(m):
    N=normals(m); c=m.V.mean(0); d=(m.V-c)*[1,.0,1]
    if (N*d).sum()<0: m.F=m.F[:,::-1]
    return m
TYPES=dict(
 woman=dict(gender='female',age='young',weight=.5,race=(.6,.35,.05),cloth=dict(hair='long',dupatta=1,hem=.1,flare=.7,shoe=1),skinargs=dict(brow=(.05,.035,.03))),
 dadi=dict(gender='female',age='old',weight=.55,height=-.3,race=(.6,.35,.05),cloth=dict(hair='long',dupatta=1,hem=0,flare=.7,shoe=1),skinargs=dict(brow=(.5,.48,.46))),
 man=dict(gender='male',age='young',muscle=.6,weight=.45,race=(.65,.3,.05),cloth=dict(hair='short',hem=.4,shoe=1),skinargs=dict(brow=(.05,.035,.03),beard=(.09,.06,.05))),
 kisan=dict(gender='male',age='mid',muscle=.65,weight=.4,race=(.6,.3,.1),cloth=dict(hair='short',beard=.35,pagri=1,legs='lungi',hem=.7,shoe=1),skinargs=dict(brow=(.12,.1,.09),beard=(.2,.17,.15))),
 baba=dict(gender='male',age='old',muscle=.45,weight=.5,race=(.65,.3,.05),cloth=dict(hair='short',beard=1.,pagri=2,legs='lungi',hem=.5,shoe=1,chadar=1),skinargs=dict(brow=(.72,.7,.68),beard=(.8,.78,.75))),
 boy=dict(gender='male',age='kid',height=-.4,race=(.55,.35,.1),smile=.6,cloth=dict(hair='short',hem=.3,sleeve=.8,legw=.95),skinargs=dict(brow=(.05,.035,.03))),
 girl=dict(gender='female',age='kid',height=-.4,race=(.55,.4,.05),smile=.6,cloth=dict(hair='braids',hem=.1,flare=.9),skinargs=dict(brow=(.05,.035,.03))),
)
PREV=dict(woman=[(.62,.45,.3),(.05,.035,.03),(.75,.12,.25),(.95,.6,.1),(.95,.65,.08),(.9,.7,.2),(.35,.12,.06),(.1,.08,.07)],dadi=[(1,1,1),(.7,.7,.7),(.35,.45,.5),(.8,.8,.75),(.92,.9,.86),(.9,.7,.2),(.3,.15,.1),(.8,.8,.8)],man=[(1,1,1),(.04,.03,.03),(.55,.62,.6),(.55,.62,.6),(.9,.3,.1),(.9,.7,.2),(.3,.15,.1),(.05,.04,.04)],kisan=[(1,1,1),(.06,.05,.05),(.85,.82,.74),(.2,.35,.5),(.85,.35,.1),(.9,.7,.2),(.3,.15,.1),(.2,.18,.17)],baba=[(1,1,1),(.8,.8,.8),(.93,.91,.86),(.75,.78,.8),(.95,.93,.9),(.9,.7,.2),(.35,.15,.08),(.88,.87,.85)],boy=[(1,1,1),(.04,.03,.03),(.2,.5,.65),(.9,.88,.8),(.9,.3,.1),(.9,.7,.2),(.3,.15,.1),(.05,.04,.04)],girl=[(1,1,1),(.04,.03,.03),(.85,.25,.45),(.2,.6,.4),(.9,.3,.1),(.9,.2,.2),(.3,.15,.1),(.05,.04,.04)])
def preview(res,path,cam,tgt,lens=50,size=(1500,700),yaw=0):
    clear()
    for n,(name,(m,U,C,I)) in enumerate(res.items()):
        mt=mat('s'+name,tex=SK+name+'.png',rough=.6); vc=mat('v'+name,vcol=True)
        for k,(sel,mm) in enumerate(((I[m.F[:,0]]==0,mt),(I[m.F[:,0]]!=0,vc))):
            F=m.F[sel];u=np.unique(F);r=-np.ones(len(m.V),int);r[u]=np.arange(len(u)); q=M(m.V[u],r[F]).rot('y',yaw).move(n*1.05-(len(res)-1)*.525); ob=to_obj(q,'x',U[u]); ob.data.materials.append(mm); set_vcol(ob,(C[u]*np.array(PREV[name])[I[u]])**2.2)
    p=to_obj(M([[-20,0,-20],[20,0,-20],[20,0,20],[-20,0,20]],[[0,2,1],[0,3,2]])); p.data.materials.append(mat('g',(.45,.35,.22)))
    render(path,cam,tgt,size,lens,20)
if __name__=='__main__':
    which=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else list(TYPES)
    pk=Pack();res={}
    for n in which:
        a=dict(TYPES[n]);res[n]=build(n,pk,a.pop('gender'),a.pop('age'),a.pop('cloth'),**a)
    if len(sys.argv)>1 and sys.argv[1]=='all': pk.save(TOOLS+'/out_humans')
    preview(res,TOOLS+'/h1.png',(0,1.4,6.2),(0,.85,0),lens=50 if len(res)<6 else 35)
    preview(res,TOOLS+'/h2.png',(0,1.5,3.0),(0,1.4,0),lens=38,yaw=20)
