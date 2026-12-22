from vb import *
def hsh(p,s=1.):
    p=np.asarray(p,float)*s; i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    def h(a): n=(a[...,0]*374761393+a[...,1]*668265263+a[...,2]*362437)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
    for x in(0,1):
        for y in(0,1):
            for z in(0,1): r=r+h(i+np.array([x,y,z]))*np.where(x,f[...,0],1-f[...,0])*np.where(y,f[...,1],1-f[...,1])*np.where(z,f[...,2],1-f[...,2])
    return r
def out(m,c=None):
    c=m.V.mean(0) if c is None else np.array(c)
    if (normals(m)*(m.V-c)).sum()<0: m.F=m.F[:,::-1]
    return m
def box(x0,y0,z0,x1,y1,z1):
    """flat shaded box, 24 verts"""
    V=[];F=[]
    P=np.array([[x0,y0,z0],[x1,y1,z1]],float)
    for ax in range(3):
        for s in(0,1):
            a,b=[i for i in range(3) if i!=ax];q=[]
            for u,v in((0,0),(1,0),(1,1),(0,1)):
                p=[0,0,0];p[ax]=P[s,ax];p[a]=P[u,a];p[b]=P[v,b];q.append(p)
            n=np.cross(np.array(q[1])-q[0],np.array(q[2])-q[0]); 
            if n[ax]*(1 if s else -1)<0:q=q[::-1]
            k=len(V);V+=q;F+=[(k,k+1,k+2),(k,k+2,k+3)]
    return M(V,F)
def bar(a,b,w,h=None):
    """box-section beam from a to b"""
    a=np.array(a,float);b=np.array(b,float);h=h or w;L=np.linalg.norm(b-a);m=box(-w/2,-h/2,0,w/2,h/2,L);t=(b-a)/L;up=np.array([0,1.,0]) if abs(t[1])<.95 else np.array([1.,0,0]);r=np.cross(up,t);r/=np.linalg.norm(r);u=np.cross(t,r);m.V=a+m.V[:,:1]*r+m.V[:,1:2]*u+m.V[:,2:]*t;return m
def tube(path,rad,n=8,cap=True):
    path=np.asarray(path,float);rad=np.broadcast_to(rad,(len(path),));T=np.gradient(path,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9
    a=np.array([0,1,0.]) if abs(T[0][1])<.9 else np.array([1,0,0.]);u=np.cross(T[0],a);u/=np.linalg.norm(u);R=[]
    for p,t,r in zip(path,T,rad):
        u=u-t*(u@t);u/=np.linalg.norm(u)+1e-9;v=np.cross(t,u);th=np.linspace(0,2*np.pi,n,endpoint=False);R.append(p+r*(np.cos(th)[:,None]*u+np.sin(th)[:,None]*v))
    m=grid(np.array(R),True);k=len(m.V);L=(len(path)-1)*n
    if cap: m.V=np.r_[m.V,[path[0]],[path[-1]]];m.F=np.r_[m.F,[(k,(i+1)%n,i) for i in range(n)],[(k+1,L+i,L+(i+1)%n) for i in range(n)]]
    c=path[np.minimum(np.arange(len(m.V))//n,len(path)-1)]
    if (normals(m)*(m.V-c)).sum()<0:m.F=m.F[:,::-1]
    return m
def cyl(a,b,r,r2=None,n=10): return tube([a,(np.array(a,float)+b)/2,b],[r,((r2 if r2 is not None else r)+r)/2,r if r2 is None else r2],n)
def lathe(prof,n=20,c=(0,0,0)):
    th=np.linspace(0,2*np.pi,n,endpoint=False);G=np.array([[[r*np.sin(t),y,r*np.cos(t)] for t in th] for r,y in prof]);m=grid(G,True)
    p=np.array(prof);d=np.gradient(p,axis=0);nr=np.stack([d[:,1],-d[:,0]],1)  # outward for profile going up
    N=normals(m);e=np.repeat(nr[:,0],n)*np.hypot(m.V[:,0],m.V[:,2])
    if (np.einsum('ij,ij->i',N[:,[0,2]],m.V[:,[0,2]])*np.sign(np.repeat(nr[:,0],n))).sum()<0:m.F=m.F[:,::-1]
    return m.move(*c)
def sheet(P): # double sided
    m=grid(np.asarray(P,float));k=m.copy();k.F=k.F[:,::-1];return join([m,k])
def boxuv(m,s=.5,N=None):
    N=normals(m) if N is None else N;a=np.abs(N);V=m.V;ax=a.argmax(1);u=np.where(ax==0,V[:,2],V[:,0]);v=np.where(ax==1,V[:,2],V[:,1]);return np.stack([u,v],1)*s
def split_boxuv(m,s=.5):
    """split verts per dominant face axis so tiling uv never smears"""
    fn=np.cross(m.V[m.F[:,1]]-m.V[m.F[:,0]],m.V[m.F[:,2]]-m.V[m.F[:,0]]);ax=np.abs(fn*[1,1.05,1]).argmax(1);N=normals(m);key={};idx=[];axs=[];F=[]
    for f,a in zip(m.F,ax):
        t=[]
        for i in f:
            k=(int(i),int(a))
            if k not in key:key[k]=len(idx);idx.append(i);axs.append(a)
            t.append(key[k])
        F.append(t)
    idx=np.array(idx);axs=np.array(axs);V=m.V[idx];u=np.where(axs==0,V[:,2],V[:,0]);v=np.where(axs==1,V[:,2],V[:,1]);return M(V,F),N[idx],np.stack([u,v],1)*s,idx
class Model:
    def __init__(s,name): s.name=name;s.P=[];s.col=[];s.extra={}
    def add(s,mat,m,color=(1,1,1),uv=None,uvs=.5,N=None,rot=False,noise=.12):
        if uv is None: uv=boxuv(m,uvs)
        if rot: uv=uv[:,::-1]
        c=np.broadcast_to(np.array(color,float),(len(m.V),3))*(1-noise/2+noise*hsh(m.V+3.3,7.))[:,None]; s.P.append([mat,m,uv,c,N]);return s
    def coll(s,*b): s.col.append([round(float(x),3) for x in b]);return s
    def write(s,pk,aod=.9,rays=20,ground=True):
        occ=[p[1] for p in s.P]; 
        if ground: occ=occ+[M([[-30,-.01,-30],[30,-.01,-30],[30,-.01,30],[-30,-.01,30]],[[0,2,1],[0,3,2]])]
        by={}
        for mat_,m,uv,c,N in s.P:
            N=normals(m) if N is None else N;a=np.clip(ao(m,occ,rays=rays,dist=aod,N=N)*1.12,.18,1)[:,None];by.setdefault(mat_,[]).append((m,uv,c*a,N))
        t=0
        for k,L in by.items():
            q=join([l[0] for l in L]);t+=len(q.F);pk.part(s.name,k,q,N=np.concatenate([l[3] for l in L]),uv=np.concatenate([l[1] for l in L]),col=np.concatenate([l[2] for l in L]),extra={**s.extra,**({'col':s.col} if s.col else {})})
        print(s.name,t);return s
