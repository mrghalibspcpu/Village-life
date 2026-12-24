"""Mud houses etc. Walls are rounded SDF boxes (hand-plastered look); AO+grime baked with Cycles into one lightmap per building."""
from prims import *
from skimage import measure
from scipy.ndimage import gaussian_filter
from PIL import Image
import sys
AOD=os.path.join(ROOT,'../game/assets/tex/');pk=Pack();WD=(.75,.6,.48);DK=(.5,.4,.33)
class House(Model):
    def __init__(s,n): super().__init__(n);s.solid=[];s.motifs=[];s.lights=[]
    def b(s,x0,y0,z0,x1,y1,z1,mat='mud',col=True):
        s.solid.append((mat,x0,y0,z0,x1,y1,z1)); 
        if col:s.coll(x0,y0,z0,x1,y1,z1)
        return s
    def wall(s,ax,c,a0,a1,h,t=.3,op=(),y0=0,mat='mud'):
        """ax 'x': wall runs along x at z=c ; openings (centre,width,bottom,top)"""
        def q(u0,u1,v0,v1):
            if u1-u0<.01 or v1-v0<.01:return
            s.b(*((u0,v0,c-t/2,u1,v1,c+t/2) if ax=='x' else (c-t/2,v0,u0,c+t/2,v1,u1)),mat=mat)
        u=a0
        for (o,w,b,tp) in sorted(op):
            q(u,o-w/2,y0,h);q(o-w/2,o+w/2,y0,b);q(o-w/2,o+w/2,tp,h);u=o+w/2
        q(u,a1,y0,h);return s
    def door(s,ax,c,o,w=1.1,h=2.05,face=1,open_=0):
        d=.05
        for k in(0,1):
            m=box(0,0.03,-.025,w/2,h,.025);uv=np.stack([m.V[:,0]/w+.5*0,m.V[:,1]/h],1);
            if k:m.V[:,0]=-m.V[:,0];m.F=m.F[:,::-1];uv=np.stack([.5-(-m.V[:,0])/w*1.,m.V[:,1]/h],1)
            else:uv=np.stack([.5+m.V[:,0]/w,m.V[:,1]/h],1)
            # hinge at jamb
            m.V[:,0]-= (w/2 if not k else -w/2);a=open_*(1 if k else -1);m.rot('y',a*face if ax=='x' else a*face);m.V[:,0]+=(w/2 if not k else -w/2)
            if ax=='z':m.rot('y',90)
            m.move(*((o,0,c) if ax=='x' else (c,0,o)));s.add('door',m,uv=uv,noise=0)
        for e in(-1,1):
            p=(o+e*(w/2+.05));s.add('wood',box(p-.06,0,c-.19,p+.06,h+.1,c+.19) if ax=='x' else box(c-.19,0,p-.06,c+.19,h+.1,p+.06),DK,uvs=1)
        s.add('wood',box(o-w/2-.2,h+.03,c-.2,o+w/2+.2,h+.17,c+.2) if ax=='x' else box(c-.2,h+.03,o-w/2-.2,c+.2,h+.17,o+w/2+.2),DK,uvs=1)
        if not open_:s.coll(*((o-w/2,0,c-.08,o+w/2,h,c+.08) if ax=='x' else (c-.08,0,o-w/2,c+.08,h,o+w/2)))
    def window(s,ax,c,o,y0,y1,w=.8,col=(.30,.55,.52)):
        f=lambda u0,v0,u1,v1,t=.05:box(u0,v0,c-t,u1,v1,c+t) if ax=='x' else box(c-t,v0,u0,c+t,v1,u1)
        for u0,v0,u1,v1 in((o-w/2,y0,o-w/2+.07,y1),(o+w/2-.07,y0,o+w/2,y1),(o-w/2,y0,o+w/2,y0+.07),(o-w/2,y1-.07,o+w/2,y1)):s.add('wood',f(u0,v0,u1,v1,.09),col,uvs=1)
        for i in range(1,6):u=o-w/2+i*w/6;s.add('metal',cyl((u,y0,c),(u,y1,c),.011,n=5) if ax=='x' else cyl((c,y0,u),(c,y1,u),.011,n=5),(.12,.11,.11))
        s.coll(*((o-w/2,y0,c-.08,o+w/2,y1,c+.08) if ax=='x' else (c-.08,y0,o-w/2,c+.08,y1,o+w/2)))
    def beams(s,x0,x1,y,z0,z1,step=.75,r=.075):
        x=x0
        while x<=x1+.01:s.add('wood',tube([(x,y,z0),(x+.02,y-.01,(z0+z1)/2),(x,y,z1)],[r,r*.95,r*.9],7),DK,uvs=1);x+=step
    def motif(s,ax,c,u0,u1,y0,h,face=1,rep=None):
        """decal strip; rep = tiles of the 2:1 texture"""
        rep=rep or max(.5,round((u1-u0)/(2*h)*2)/2);nu=max(3,int((u1-u0)/.35)+1);nv=5
        G=np.array([[[u,y0+h*v,c] if ax=='x' else [c,y0+h*v,u] for u in np.linspace(u0,u1,nu)] for v in np.linspace(0,1,nv)]);m=grid(G);n=normals(m)[0]
        if (n[2] if ax=='x' else n[0])*face<0:m.F=m.F[:,::-1]
        s.add('motif',m,uv=np.array([[u*rep,v] for v in np.linspace(0,1,nv) for u in np.linspace(0,1,nu)]),noise=0);s.motifs.append((m,ax,face))
    def thatch(s,x0,x1,z0,y0,z1,y1,t=.16,nx=14):
        """sloping thatch slab with ragged edge, from (z0,y0) low to (z1,y1) high"""
        us=np.linspace(0,1,nx);vs=np.linspace(0,1,7);rg=np.random.default_rng(int(abs(x0*7+z0*13))+3)
        top=np.array([[[x0+(x1-x0)*u+.05*rg.random(),y0+(y1-y0)*v+t+.05*rg.random()-(.05 if v==0 else 0),z0+(z1-z0)*v-(.12*rg.random()*np.sign(z1-z0) if v==0 else 0)] for u in us] for v in vs]);bot=top-[0,t,0];L=np.hypot(z1-z0,y1-y0)
        a=grid(top);
        if normals(a)[:,1].sum()<0:a.F=a.F[:,::-1]
        b=grid(bot);
        if normals(b)[:,1].sum()>0:b.F=b.F[:,::-1]
        uv=np.array([[x0+(x1-x0)*u,v*L] for v in vs for u in us])*.55;s.add('thatch',a,(1,.97,.9),uv=uv);s.add('thatch',b,(.62,.56,.5),uv=uv)
        for e in((top[0],bot[0]),(top[-1],bot[-1]),(top[:,0],bot[:,0]),(top[:,-1],bot[:,-1])):
            q=sheet(np.stack(e));l=len(e[0]);u=np.tile(np.linspace(0,2,l),4)*.8;v=np.concatenate([np.full(l,.3),np.zeros(l)]*2);s.add('thatch',q,(.9,.85,.75),uv=np.stack([u,v],1))
    def cook(s,tris=6500,voxel=.085,res=512,rnd=.10,rough=.05):
        out={};
        for mt in dict.fromkeys(x[0] for x in s.solid):
            B=[np.array(x[1:]).reshape(2,3) for x in s.solid if x[0]==mt];lo=np.min([b[0] for b in B],0)-.4;hi=np.max([b[1] for b in B],0)+.4;ax=[np.arange(l,h,voxel) for l,h in zip(lo,hi)];sh=[len(a) for a in ax];u=np.full(sh,9.,np.float32)
            for b in B:
                b=b.copy();b[0,1]-= .3 if b[0,1]<=.01 else 0 # sink into ground
                i0=[max(0,int((b[0,k]-.35-lo[k])/voxel)) for k in range(3)];i1=[min(sh[k],int((b[1,k]+.35-lo[k])/voxel)+2) for k in range(3)]
                g=np.meshgrid(*[ax[k][i0[k]:i1[k]] for k in range(3)],indexing='ij');c=b.mean(0);h=(b[1]-b[0])/2;q=[np.abs(g[k]-c[k])-h[k] for k in range(3)];d=np.sqrt(sum(np.maximum(x,0)**2 for x in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0);sl=tuple(slice(a,b_) for a,b_ in zip(i0,i1));u[sl]=np.minimum(u[sl],d)
            u=np.minimum(u,.5);u=gaussian_filter(u,rnd/voxel*.9);G=np.stack(np.meshgrid(*ax,indexing='ij'),-1);u=u+rough*(hsh(G,1.1)-.5)*1.3+rough*.35*(hsh(G,4.)-.5) if rough else u
            vv,ff,_,_=measure.marching_cubes(u,0,spacing=(voxel,)*3);m=M(vv+lo,ff);
            if ((normals(m)*np.array(m.V-m.V.mean(0))).sum())<0:m.F=m.F[:,::-1]
            n=int(tris*(1 if mt!='brick' else 1));m,_=decimate(m,n);
            keep=~(m.V[m.F][:,:,1].max(1)<-.03);F=m.F[keep];us=np.unique(F);r=-np.ones(len(m.V),int);r[us]=range(len(us));m=M(m.V[us],r[F]);out[mt]=m
        J_=join([M(q.V,q.F) for q in out.values()]);bv=BVHTree.FromPolygons(J_.V.tolist(),J_.F.tolist())
        for m,ax_m,face in s.motifs:
            d=np.array([0,0,-face] if ax_m=='x' else [-face,0,0],float)
            for i in range(len(m.V)):
                r=bv.ray_cast(Vector(m.V[i]-d*.45),Vector(d),.9)
                if r[0] is not None:m.V[i]=np.array(r[0])-d*.022
        # bake AO + grime for solids into atlas
        clear();sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=48;sc.world=bpy.data.worlds.new('w');sc.world.light_settings.distance=2.2
        ms=list(out);j=[];o=0
        obs=[to_obj(out[k],k) for k in ms]
        occ=[p[1] for p in s.P if p[0] not in('motif',)]
        if occ:to_obj(join([M(q.V,q.F) for q in occ]),'occ')
        to_obj(M([[-40,0,-40],[40,0,-40],[40,0,40],[-40,0,40]],[[0,2,1],[0,3,2]]),'g')
        for ob in bpy.context.view_layer.objects:ob.select_set(False)
        for ob in obs:ob.select_set(True)
        bpy.context.view_layer.objects.active=obs[0]
        if len(obs)>1:bpy.ops.object.join()
        ob=bpy.context.view_layer.objects.active;ob.data.uv_layers.new(name='lm');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.006,area_weight=.3);bpy.ops.object.mode_set(mode='OBJECT')
        im=bpy.data.images.new('ao',res,res,float_buffer=True);mt=bpy.data.materials.new('b');mt.use_nodes=True;n=mt.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;mt.node_tree.nodes.active=n;ob.data.materials.clear();ob.data.materials.append(mt);ob.data.polygons.foreach_set('material_index',[0]*len(ob.data.polygons));sc.render.bake.margin=6
        bpy.ops.object.bake(type='AO');A=np.array(im.pixels[:]).reshape(res,res,4)[::-1,:,0]
        q=[];me=ob.data;me.calc_loop_triangles();nl=len(me.loops);uv=np.zeros(nl*2);me.uv_layers['lm'].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);V=np.zeros(len(me.vertices)*3);me.vertices.foreach_get('co',V);V=b2y(V.reshape(-1,3));T=np.array([t.vertices[:] for t in me.loop_triangles]);L=np.array([t.loops[:] for t in me.loop_triangles])
        # height map in uv-space for grime
        H=np.full((res,res),np.nan);X=np.zeros((res,res,3))
        for t,l in zip(T,L):
            u=uv[l]*[res,res];u[:,1]=res-u[:,1];x0,y0=np.floor(u.min(0)-1).astype(int);x1,y1=np.ceil(u.max(0)+1).astype(int);gx,gy=np.meshgrid(np.arange(max(0,x0),min(res,x1+1)),np.arange(max(0,y0),min(res,y1+1)));d=(u[1,1]-u[2,1])*(u[0,0]-u[2,0])+(u[2,0]-u[1,0])*(u[0,1]-u[2,1])
            if abs(d)<1e-9:continue
            a=((u[1,1]-u[2,1])*(gx+.5-u[2,0])+(u[2,0]-u[1,0])*(gy+.5-u[2,1]))/d;b=((u[2,1]-u[0,1])*(gx+.5-u[2,0])+(u[0,0]-u[2,0])*(gy+.5-u[2,1]))/d;c=1-a-b;ok=(a>-.3)&(b>-.3)&(c>-.3)
            if ok.any():P=a[ok][:,None]*V[t[0]]+b[ok][:,None]*V[t[1]]+c[ok][:,None]*V[t[2]];X[gy[ok],gx[ok]]=P;H[gy[ok],gx[ok]]=P[:,1]
        Y=np.nan_to_num(H,nan=1.5);n1=hsh(X,.9);n2=hsh(X,3.5);n3=hsh(X*[2.5,.35,2.5],1.6);damp=np.clip(1-(Y+.25*(n2-.5))/.55,0,1)**1.2
        top=max(p[1:][4] for p in s.solid);C=np.clip(A*1.12,.12,1)[...,None]*(np.ones(3)*(.84+.22*n1+.10*n2)[...,None]);C=C*(1-damp[...,None]*np.array([.30,.33,.36]));st=np.clip((n3-.60)*4,0,1)*np.clip(Y/2.2,0,1);C=C*(1-st[...,None]*(.20 if 'lime' not in out else .08));C=C if 'lime' not in out else C*.55+.42*np.clip(A*1.15,.1,1)[...,None]
        Image.fromarray((np.clip(C*.92,0,1)*255).astype(np.uint8)).save(AOD+'lm_'+s.name+'.jpg',quality=82)
        # write parts
        o=0;cnt=0
        idx0=np.cumsum([0]+[len(out[k].V) for k in ms])
        for i,k in enumerate(ms):
            sel=(T[:,0]>=idx0[i])&(T[:,0]<idx0[i+1]);t=T[sel];l=L[sel];m=M(V,t);full=M(V,T);N=normals(full);fn=np.cross(V[t[:,1]]-V[t[:,0]],V[t[:,2]]-V[t[:,0]]);ax_=np.abs(fn*[1,1.1,1]).argmax(1);key={};vi=[];ui=[];axs=[];F=[]
            for f,g,a in zip(t,l,ax_):
                r=[]
                for v,w in zip(f,g):
                    kk=(int(v),round(uv[w][0],5),round(uv[w][1],5),int(a))
                    if kk not in key:key[kk]=len(vi);vi.append(v);ui.append(uv[w]);axs.append(a)
                    r.append(key[kk])
                F.append(r)
            vi=np.array(vi);axs=np.array(axs);Q=V[vi];sc_={'mud':.42,'brick':.62,'lime':.35}[k];U=np.stack([np.where(axs==0,Q[:,2],Q[:,0]),np.where(axs==1,Q[:,2],Q[:,1])],1)*sc_
            pk.part(s.name,'lm:'+k,M(Q,F),N=N[vi],uv=U,uv2=np.clip(np.array(ui),0,1));cnt+=len(F)
        s.extra={'lights':s.lights};s.write(pk,aod=1.2,rays=18);print('   solid',cnt,flush=True);return s
def house(n,W=12,D=11,room=8.6,rd=3.4,stairs=1,gate=0,decor=1,ver=1,courtH=1.75):
    """courtyard house: front +z. room at back, stairs to roof on the right, veranda with thatch in front of the room"""
    h=House(n);X=W/2;Z=D/2;R=3.05;xr=-X+room;zb=-Z;zf=-Z+rd
    h.wall('x',Z,-X,X,courtH,op=[(gate,1.7,0,9)]);h.wall('z',-X,-Z,Z,courtH);h.wall('z',X,-Z,Z,courtH);h.wall('x',-Z,xr,X,courtH)
    for e in(-1,1):h.b(gate+e*1.05-.24,0,Z-.24,gate+e*1.05+.24,2.35,Z+.24)
    h.b(gate-1.35,2.3,Z-.22,gate+1.35,2.62,Z+.22)
    # rooms
    d1,d2=-X+room*.27,-X+room*.74;h.wall('x',zf,-X,xr,R,t=.36,op=[(d1,1.1,0,2.05),(d2,1.1,0,2.05),(-X+room*.5,.8,.95,1.75)]);h.wall('x',zb,-X,xr,R,t=.36,op=[(d1,.7,1.3,1.9)]);h.wall('z',-X,zb,zf,R,t=.36);h.wall('z',xr,zb,zf,R,t=.36);h.wall('z',-X+room*.5+.0,zb,zf,R,t=.25) if 0 else None
    h.b(-X-.12,R-.02,zb-.12,xr+.12,R+.22,zf+.12) # roof
    for a in(('x',zb,-X,xr),('x',zf,-X,xr if not stairs else xr),('z',-X,zb,zf)):h.wall(a[0],a[1],a[2],a[3],R+.62,t=.2,y0=R+.2)
    h.wall('z',xr,zf-1.3 if stairs else zb,zf,R+.62,t=.2,y0=R+.2);
    h.door('x',zf,d1,open_=72,face=1);h.door('x',zf,d2,open_=0);h.window('x',zf,-X+room*.5,.95,1.75);h.beams(-X+.5,xr-.4,R-.12,zb-.32,zf+.38)
    h.b(-X+.2,0,zf,xr,.16,zf+2.1) # platform
    if ver:
        for x in np.linspace(-X+.45,xr-.25,4):h.add('wood',tube([(x,.1,zf+1.9),(x+.03,1.2,zf+1.92),(x,2.25,zf+1.9)],[.075,.06,.07],8),WD,uvs=1);h.coll(x-.08,0,zf+1.82,x+.08,2.2,zf+1.98)
        h.add('wood',cyl((-X+.2,2.28,zf+1.9),(xr,2.28,zf+1.9),.07),DK,uvs=1);h.thatch(-X+.1,xr+.15,zf+2.35,2.22,zf+.1,2.74)
        for x in np.linspace(-X+.6,xr-.4,8):h.add('wood',cyl((x,2.2,zf+2.2),(x,2.70,zf+.15),.035,n=6),WD,uvs=1)
    if stairs:
        n_=11;z0=zf+3.2;x0,x1=xr+.18,min(xr+1.35,X-.1)
        for i in range(n_):h.b(x0,0,z0-(i+1)*.42,x1,(i+1)*(R+.2)/n_,z0-i*.42 if i else z0)
        zt=z0-n_*.42;h.b(x0-.2,0,zt-1.2,x1,R+.2,zt+.02)
        
    if decor:
        h.motif('x',zf+.18,-X+.3,d1-.75,.35,1.25);h.motif('x',zf+.18,d1+.75,-X+room*.5-.5,.35,1.25,rep=.5);h.motif('x',zf+.18,-X+room*.5+.5,d2-.75,.35,1.25,rep=.5);h.motif('x',Z+.15,-X+.35,gate-1.5,.45,.95);h.motif('x',Z+.15,gate+1.5,X-.35,.45,.95)
    h.lights=[[d1+.8,1.9,zf+.35]];return h
which=sys.argv[1:] 
def want(n):return not which or n in which
if want('ghar1'):
    h=house('ghar1',12.5,12);h.b(4.9,0,3.7,6.1,.35,5.7);h.cook(7000)
if want('ghar2'):
    h=house('ghar2',10.5,10.5,room=7.0,rd=3.2,gate=1.6,ver=1);h.cook(6000)
if want('ghar3'): # smaller, open yard with low walls, no stairs, thatched kitchen corner
    h=house('ghar3',11,10,room=6.2,rd=3.1,stairs=0,gate=-1.5,ver=0,courtH=1.15)
    for x,z in((2.2,-4.4),(5.0,-4.4),(2.2,-1.9),(5.0,-1.9)):h.add('wood',cyl((x,0,z),(x,2.1,z),.07),WD,uvs=1);h.coll(x-.08,0,z-.08,x+.08,2.1,z+.08)
    h.thatch(1.8,5.4,-1.5,1.95,-4.8,2.55);h.cook(5000)
if want('jhonpri'):
    h=House('jhonpri');h.wall('x',2.1,-2.8,2.8,2.0,op=[(0,1.1,0,1.95)]);h.wall('x',-2.1,-2.8,2.8,2.0);h.wall('z',-2.8,-2.1,2.1,2.0);h.wall('z',2.8,-2.1,2.1,2.0);h.b(-3.3,0,2.1,3.3,.14,3.3)
    for s in(-1,1):h.wall('z',s*2.8,-1.25,1.25,2.75,y0=1.9);h.wall('z',s*2.8,-.6,.6,3.2,y0=2.6)
    h.door('x',2.1,0,open_=80);h.thatch(-3.4,3.4,2.95,1.9,-.02,3.75,t=.22);h.thatch(-3.4,3.4,-2.9,1.9,.02,3.75,t=.22);h.add('thatch',tube([(-3.45,3.95,0),(0,3.92,0),(3.45,3.95,0)],.17,8),(.9,.85,.75),uvs=1);h.motif('x',2.25,-2.6,-.8,.35,1.0);h.motif('x',2.25,.8,2.6,.35,1.0);h.lights=[[.8,1.8,2.4]];h.cook(3000)
def arch(h,ax,c,o,w,y0,y1,t,mat='brick',n=7):
    for i in range(n): # stepped arch infill
        a0=np.pi*i/n;u0=-np.cos(a0)*w/2;u1=-np.cos(np.pi*(i+1)/n)*w/2;um=max(abs(u0),abs(u1)) if 0 else (abs(u0)+abs(u1))/2;yb=y0+np.sqrt(max(0,1-(um/(w/2))**2))*(w/2);yb=min(yb,y1-.05)
        h.b(*((o+u0,yb,c-t/2,o+u1,y1,c+t/2) if ax=='x' else (c-t/2,yb,o+u0,c+t/2,y1,o+u1)),mat=mat,col=False)
# ---- 1.0.5: four more plans, so that no two neighbours live in the same house
def girdle(h,X,Z,H,gate,skip=(),mat='mud'):
    """courtyard wall with a gate in front; skip: sides that are house walls"""
    h.wall('x',Z,-X,X,H,op=[(gate,1.7,0,9)],mat=mat)
    if 'l' not in skip:h.wall('z',-X,-Z,Z,H,mat=mat)
    if 'r' not in skip:h.wall('z',X,-Z,Z,H,mat=mat)
    if 'b' not in skip:h.wall('x',-Z,-X,X,H,mat=mat)
    for e in(-1,1):h.b(gate+e*1.05-.24,0,Z-.24,gate+e*1.05+.24,2.35,Z+.24,mat=mat)
    h.b(gate-1.35,2.3,Z-.22,gate+1.35,2.62,Z+.22,mat=mat)
def roof(h,x0,x1,z0,z1,R,par=.45,mat='mud',eave=.12):
    h.b(x0-eave,R-.02,z0-eave,x1+eave,R+.2,z1+eave,mat=mat)
    if par:
        for a in(('x',z0,x0,x1),('x',z1,x0,x1),('z',x0,z0,z1),('z',x1,z0,z1)):h.wall(a[0],a[1],a[2],a[3],R+.18+par,t=.2,y0=R+.15,mat=mat)
def posts(h,xs,z,y):
    for x in xs:h.add('wood',tube([(x,.05,z),(x+.03,y*.5,z+.02),(x,y,z)],[.075,.06,.07],8),WD,uvs=1);h.coll(x-.08,0,z-.08,x+.08,y,z+.08)
if want('ghar4'): # L plan: the family room across the back, a long baithak down the left side
    X=Z=5.25;R=3.05;R2=2.72;h=House('ghar4');girdle(h,X,Z,1.7,1.2,('l','b'));px=-2.2;zf=-2.0;zs=1.4
    h.wall('x',-Z,-X,X,R,t=.36,op=[(1.4,.7,1.3,1.9)]);h.wall('z',X,-Z,zf,R,t=.36);h.wall('x',zf,px,X,R,t=.36,op=[(-.6,1.1,0,2.05),(2.0,.8,.95,1.75)])
    h.wall('z',-X,-Z,Z,1.7);h.wall('z',-X,-Z,zs,R2,t=.36);h.wall('x',zs,-X,px,R2,t=.36,op=[(-3.7,.8,.95,1.75)]);h.wall('z',px,-Z,zs,R,t=.34,op=[(-3.7,.95,0,2.0),(-.2,1.1,0,2.05)])
    roof(h,px,X,-Z,zf,R);roof(h,-X,px-.05,-Z,zs,R2,.3)
    h.door('x',zf,-.6,open_=74);h.door('z',px,-.2,open_=74);h.window('x',zf,2.0,.95,1.75);h.window('x',zs,-3.7,.95,1.75,.8,(.62,.28,.16))
    h.beams(px+.5,X-.4,R-.12,-Z-.3,zf+.36);h.b(px,0,zf,X,.16,zf+1.9);posts(h,(-.9,1.4,3.4,5.0),zf+1.75,2.2);h.add('wood',cyl((px+.2,2.24,zf+1.75),(X,2.24,zf+1.75),.07),DK,uvs=1);h.thatch(px+.1,X+.1,zf+2.2,2.16,zf+.1,2.72)
    h.motif('x',zf+.18,.25,1.4,.35,1.25,rep=.5);h.motif('x',zf+.18,2.7,4.9,.35,1.25);h.motif('z',px+.17,.6,1.25,.35,1.2,rep=.5);h.motif('x',Z+.15,-4.9,-.3,.45,.95);h.motif('x',Z+.15,2.7,4.9,.45,.95)
    h.lights=[[.4,1.9,zf+.35],[px+.35,1.9,.6]];h.cook(7000)
if want('ghar5'): # two storeys: a chaubara stands on the roof
    h=house('ghar5',12.5,12);h.b(4.9,0,3.7,6.1,.35,5.7);R=3.25;T=R+2.45;x0,x1,z0,z1=-6.25,-1.9,-6.0,-2.6
    h.wall('x',z0,x0,x1,T,t=.32,y0=R-.1,op=[(-4,.8,R+1.0,R+1.8)]);h.wall('x',z1,x0,x1,T,t=.32,y0=R-.1,op=[(-4.0,1.0,R+.9,R+1.8)]);h.wall('z',x0,z0,z1,T,t=.32,y0=R-.1);h.wall('z',x1,z0,z1,T,t=.32,y0=R-.1,op=[(-4.2,1.05,R,R+2.0)])
    roof(h,x0,x1,z0,z1,T,.3);h.beams(x0+.5,x1-.3,T-.12,z0-.28,z1+.34);h.window('x',z1,-4.0,R+.9,R+1.8,1.0,(.20,.42,.55))
    for u in(-4.78,-3.62):h.add('wood',box(x1-.17,R,u-.05,x1+.17,R+2.1,u+.05),DK,uvs=1)
    h.add('wood',box(x1-.19,R+2.02,-4.95,x1+.19,R+2.15,-3.45),DK,uvs=1);h.motif('x',z1+.16,-6.0,-4.75,R+.5,1.1,rep=.5);h.motif('x',z1+.16,-3.25,-2.1,R+.5,1.1,rep=.5);h.cook(8500)
if want('ghar6'): # pakka house of small red bricks: plinth, two rooms, a dalaan of three arches
    h=House('ghar6');X=Z=5.25;mt='brick';Y=.3;R=3.35;zf=-1.9;girdle(h,X,Z,1.45,0,('b',),mat=mt);h.b(-X,0,-Z,X,Y,.35,mat=mt);h.b(-1.2,0,.35,1.2,.15,.8,mat=mt)
    h.wall('x',-Z,-X,X,R,t=.36,y0=Y,mat=mt,op=[(-2.6,.8,1.6,2.2),(2.6,.8,1.6,2.2)]);h.wall('z',-X,-Z,.2,R,t=.36,y0=Y,mat=mt);h.wall('z',X,-Z,.2,R,t=.36,y0=Y,mat=mt);h.wall('z',0,-Z,zf,R,t=.3,y0=Y,mat=mt)
    h.wall('x',zf,-X,X,R,t=.36,y0=Y,mat=mt,op=[(-1.6,1.1,Y,2.4),(1.6,1.1,Y,2.4),(-3.9,.9,1.1,2.1),(3.9,.9,1.1,2.1)])
    m0=len(h.P);h.door('x',zf,-1.6,open_=76);h.door('x',zf,1.6,open_=76)
    for p in h.P[m0:]:p[1].V[:,1]+=Y
    for o in(-3.9,3.9):h.window('x',zf,o,1.1,2.1,.9,(.16,.42,.36))
    xs=[-5.05,-1.72,1.72,5.05]
    for x in xs:h.b(x-.2,Y,-.12,x+.2,R,.28,mat=mt);h.b(x-.26,Y,-.18,x+.26,Y+.2,.34,mat=mt,col=False)
    for a,b in zip(xs[:-1],xs[1:]):arch(h,'x',.08,(a+b)/2,b-a-.4,1.75,R-.05,.34)
    h.b(-X-.14,R-.03,-Z-.14,X+.14,R+.2,.45,mat=mt)
    for a in(('x',-Z,-X,X),('x',.3,-X,X),('z',-X,-Z,.3),('z',X,-Z,.3)):h.wall(a[0],a[1],a[2],a[3],R+.62,t=.18,y0=R+.15,mat=mt)
    for x in np.linspace(-X,X,8):h.b(x-.13,R+.55,.17,x+.13,R+.85,.43,mat=mt,col=False)
    h.beams(-X+.5,X-.4,R-.1,zf,.25,.8,.06);h.lights=[[0,2.3,-1.4]];h.cook(8500,rnd=.045,rough=.02)
if want('ghar7'): # two kothas that face each other over the yard, an open chhappar between them
    h=House('ghar7');X=5.5;Z=5.0;R=2.95;girdle(h,X,Z,1.15,.8,('b',));h.wall('x',-Z,-X,X,1.9)
    xl=-2.4;zl=2.4;h.wall('x',-Z,-X,xl,R,t=.36,op=[(-4.0,.7,1.3,1.9)]);h.wall('z',-X,-Z,zl,R,t=.36,op=[(-1.6,.7,1.3,1.9)]);h.wall('x',zl,-X,xl,R,t=.36,op=[(-4.0,.8,.95,1.75)]);h.wall('z',xl,-Z,zl,R,t=.36,op=[(-.6,1.1,0,2.05)]);roof(h,-X,xl,-Z,zl,R);h.door('z',xl,-.6,open_=74);h.window('x',zl,-4.0,.95,1.75,.8,(.55,.24,.16))
    xr=3.0;zr=-.9;h.wall('x',-Z,xr,X,2.5,t=.34);h.wall('z',X,-Z,zr,2.5,t=.34,op=[(-2.8,.6,1.3,1.8)]);h.wall('x',zr,xr,X,2.5,t=.34);h.wall('z',xr,-Z,zr,2.5,t=.34,op=[(-2.6,1.0,0,1.95)]);roof(h,xr,X,-Z,zr,2.5,.25);h.door('z',xr,-2.6,w=1.0,h=1.95,open_=-74,face=1)
    posts(h,(-1.9,.3,2.5),-2.3,2.0);h.add('wood',cyl((xl,2.04,-2.3),(xr,2.04,-2.3),.07),DK,uvs=1);h.thatch(xl+.1,xr-.1,-1.95,1.95,-Z-.1,2.5)
    for x in np.linspace(xl+.5,xr-.4,6):h.add('wood',cyl((x,1.95,-2.1),(x,2.42,-Z),.035,n=6),WD,uvs=1)
    h.beams(-X+.4,xl-.2,R-.12,zl-.4,zl+.3);h.motif('z',xl+.18,.2,2.1,.35,1.2,rep=1);h.motif('z',xl+.18,-4.4,-1.5,.35,1.2);h.motif('x',Z+.15,-5.1,-.8,.2,.8);h.motif('x',Z+.15,2.4,5.1,.2,.8);h.lights=[[xl+.35,1.9,.3]];h.cook(6500)
if want('haveli'): # brick baithak: raised plinth, 5 arch verandah, big carved door, roof stairs
    h=House('haveli');X=7;h.b(-X,0,-4.6,X,.45,3.9,mat='brick');h.b(-1.3,0,3.9,1.3,.3,4.35,mat='brick');h.b(-1.6,0,4.35,1.6,.15,4.8,mat='brick');Y=.45;R=4.0
    h.wall('x',-4.4,-X,X,R,t=.4,y0=Y,mat='brick');h.wall('z',-X+.2,-4.4,.6,R,t=.4,y0=Y,mat='brick');h.wall('z',X-.2,-4.4,.6,R,t=.4,y0=Y,mat='brick');h.wall('x',.6,-X,X,R,t=.4,y0=Y,mat='brick',op=[(0,1.7,Y,3.05),(-4.4,1,1.35,2.75),(4.4,1,1.35,2.75)])
    m0=len(h.P);h.door('x',.6,0,w=1.7,h=2.6,open_=0)
    for p in h.P[m0:]:p[1].V[:,1]+=Y
    h.col[-1]=[-.85,Y,.5,.85,3.05,.7]
    for o in(-4.4,4.4):h.window('x',.6,o,1.35,2.75,1.0,(.25,.5,.5))
    xs=np.linspace(-X+.3,X-.3,6)
    for x in xs:h.b(x-.24,Y,3.3,x+.24,2.55,3.75,mat='brick');h.b(x-.31,Y,3.24,x+.31,Y+.22,3.81,mat='brick',col=False);h.b(x-.31,2.4,3.24,x+.31,2.58,3.81,mat='brick',col=False)
    for a,b in zip(xs[:-1],xs[1:]):arch(h,'x',3.52,(a+b)/2,b-a-.44,2.5,3.95,.4)
    for x in xs:h.b(x-.24,2.5,3.32,x+.24,3.95,3.72,mat='brick',col=False)
    for sx in(-1,1):h.wall('z',sx*(X-.25),.6,3.5,R,t=.35,y0=Y,mat='brick',op=[(2.0,1.6,Y,2.9)])
    h.b(-X-.15,R-.05,-4.75,X+.15,R+.25,4.0,mat='brick');h.beams(-X+.6,X-.5,R-.12,.7,3.6,.85,.07)
    for a in(('x',-4.6,-X,X),('x',3.8,-X,X),('z',-X,-4.6,3.8),('z',X,-4.6,3.8)):h.wall(a[0],a[1],a[2],a[3],R+.95,t=.22,y0=R+.2,mat='brick')
    for x in np.linspace(-X,X,9):h.b(x-.16,R+.9,3.62,x+.16,R+1.25,3.98,mat='brick',col=False)
    h.motif('x',.81,-3.6,-1.2,.7+Y,1.3);h.motif('x',.81,1.2,3.6,.7+Y,1.3);h.lights=[[-2.2,2.6,3.3],[2.2,2.6,3.3]];h.cook(9500,voxel=.085,rnd=.04,rough=.02)
if want('masjid'):
    h=House('masjid');mt='lime';h.b(-4.2,0,-3.4,4.2,.35,4.6,mat=mt);h.b(-1.2,0,4.6,1.2,.18,5.0,mat=mt);Y=.35;h.wall('x',-3.2,-3.8,3.8,3.7,t=.4,y0=Y,mat=mt);h.wall('z',-3.7,-3.2,.8,3.7,t=.4,y0=Y,mat=mt);h.wall('z',3.7,-3.2,.8,3.7,t=.4,y0=Y,mat=mt)
    xs=[-3.7,-1.25,1.25,3.7]
    for x in xs:h.b(x-.28,Y,.6,x+.28,3.7,1.05,mat=mt)
    for a,b in zip(xs[:-1],xs[1:]):arch(h,'x',.82,(a+b)/2,b-a-.5,2.1,3.6,.4,mat=mt)
    h.b(-4.05,3.6,-3.5,4.05,3.9,1.2,mat=mt);
    for a in(('x',1.05,-4,4),('x',-3.35,-4,4),('z',-3.9,-3.35,1.05),('z',3.9,-3.35,1.05)):h.wall(a[0],a[1],a[2],a[3],4.45,t=.2,y0=3.85,mat=mt)
    dome=lathe([(1.35,3.85),(1.38,4.2),(1.5,4.6),(1.42,5.1),(1.05,5.65),(.5,6.05),(.12,6.25),(.05,6.35)],24,(0,0,-1.2));h.add('plaster',dome,(.93,.92,.86));h.add('metal',lathe([(.05,6.3),(.09,6.45),(.03,6.55),(.07,6.68),(.02,6.8),(.0,7.1)],10,(0,0,-1.2)),(.75,.58,.2))
    for x in(-3.8,3.8):
        h.add('plaster',lathe([(.42,0),(.42,.5),(.34,.6),(.32,4.6),(.45,4.75),(.45,4.9),(.30,4.95),(.28,6.0),(.42,6.1),(.42,6.2),(.30,6.3),(.34,6.6),(.24,6.95),(.06,7.2),(0,7.4)],14,(x,0,1.15)),(.93,.92,.86));h.coll(x-.4,0,.75,x+.4,6,1.55);h.add('metal',lathe([(.03,7.35),(.06,7.45),(0,7.75)],8,(x,0,1.15)),(.75,.58,.2))
    h.b(-4.2,.3,-3.3,-4.0,.9,4.5,mat=mt);h.b(4.0,.3,-3.3,4.2,.9,4.5,mat=mt);h.add('green',box(-1.0,2.2,-2.98,1.0,3.2,-2.97),(.12,.4,.25));h.b(-.75,Y,-3.02,.75,2.4,-2.95,mat=mt,col=False);h.lights=[[0,2.6,-.3]]
    s=sheet([[[x,Y+.02,z] for x in(-3.3,3.3)] for z in(-2.9,.4)]);h.add('weave',s,(1,.85,.6),uv=np.stack([s.V[:,0],s.V[:,2]],1)*1.2);h.cook(6500,rnd=.05,rough=.02)
if want('hatti'):
    h=House('hatti');h.wall('x',-2.0,-2.6,2.6,2.8);h.wall('z',-2.6,-2.0,1.4,2.8);h.wall('z',2.6,-2.0,1.4,2.8);h.wall('x',1.4,-2.6,2.6,2.8,op=[(.3,3.2,.8,2.3)]);h.b(-2.8,2.75,-2.2,2.8,2.98,1.6);h.wall('x',1.4,-2.7,2.7,3.35,t=.2,y0=2.9);h.b(-2.7,0,1.4,2.7,.22,2.5);h.beams(-2.2,2.3,2.62,-2.3,1.85,.7)
    h.add('wood',box(-1.4,.78,1.1,2.0,.86,1.95),WD,uvs=1);h.coll(-1.4,.3,1.1,2.0,.86,1.95)
    for y in(1.15,1.6,2.05):h.add('wood',box(-2.3,y,-1.75,2.3,y+.04,-1.4),WD,uvs=1)
    rg=np.random.default_rng(3)
    for y in(1.19,1.64,2.09):
        for x in np.arange(-2.15,2.2,.3):c=[(.8,.2,.15),(.9,.7,.2),(.25,.5,.3),(.9,.85,.75),(.3,.35,.6),(.85,.45,.15)][rg.integers(6)];h.add('fruit',lathe([(0,0),(.09,0),(.095,.03),(.09,.17),(.05,.2),(.055,.23),(0,.24)],9,(x+.03*rg.random(),y,-1.57)),c)
    for i,x in enumerate((-1.1,-.65,-.2,1.2,1.6)):h.add('glass',lathe([(0,.86),(.1,.86),(.11,.9),(.11,1.1),(.07,1.14)],12,(x,0,1.62)),[(.95,.5,.5),(.98,.8,.35),(.6,.8,.5),(.95,.95,.9),(.9,.55,.2)][i]);h.add('metal',lathe([(.08,1.14),(.08,1.18),(0,1.185)],10,(x,0,1.62)),(.7,.15,.12))
    for x in(-2.3,2.35):h.add('wood',cyl((x,.2,2.9),(x,2.15,2.9),.05),WD,uvs=1);h.coll(x-.06,0,2.84,x+.06,2.1,2.96)
    h.thatch(-2.6,2.65,3.15,2.05,1.5,2.62);h.motif('x',1.56,-2.55,-1.4,.3,.5,rep=1);h.motif('x',1.56,1.95,2.6,.3,.5,rep=.5);h.lights=[[-1.7,1.9,1.9]];h.cook(3500)
if want('chappar'): # cattle shed: back wall, posts, thatch
    h=House('chappar');h.wall('x',-2.4,-5,5,2.3);h.wall('z',-5,-2.4,-.6,2.0);h.wall('z',5,-2.4,-.6,2.0)
    for x in np.linspace(-4.7,4.7,5):h.add('wood',tube([(x,0,2.2),(x+.05,1.0,2.18),(x,1.95,2.2),(x+.12,2.2,2.2)],[.09,.075,.07,.05],7),WD,uvs=1);h.coll(x-.09,0,2.1,x+.09,2,2.3);h.add('wood',cyl((x,1.95,2.6),(x,2.6,-2.6),.05,n=7),DK,uvs=1)
    h.add('wood',cyl((-5.2,1.98,2.2),(5.2,1.98,2.2),.07),DK,uvs=1);h.thatch(-5.4,5.4,2.8,1.95,-2.8,2.66,t=.2,nx=20);h.cook(2000,res=256)
if want('deewar'): # free wall piece 5 m, with upla patties
    h=House('deewar');h.wall('x',0,-2.5,2.5,1.5);h.cook(500,res=256)
    
pk.save(TOOLS+('/out_buildings' if not which else '/out_btest'))
