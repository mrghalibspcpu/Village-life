"""Shared helpers: numpy meshes <-> Blender, preview renders, AO, binary model pack writer."""
import bpy, bmesh, numpy as np, math, json, struct, os
from mathutils.bvhtree import BVHTree
from mathutils import Vector

ROOT=os.path.dirname(os.path.abspath(__file__))
TOOLS=os.environ.get('VL_TOOLS','/home/user/tools')

class M:
    """Simple mesh: V (n,3) y-up, F list/array of tris, optional per-vertex attributes in dict A."""
    def __init__(s,V,F,**A):
        s.V=np.asarray(V,float).reshape(-1,3); s.F=np.asarray(F,int).reshape(-1,3); s.A={k:np.asarray(v) for k,v in A.items()}
    def copy(s): return M(s.V.copy(),s.F.copy(),**{k:v.copy() for k,v in s.A.items()})
    def move(s,x=0,y=0,z=0): s.V=s.V+np.array([x,y,z]); return s
    def scale(s,x,y=None,z=None):
        y=x if y is None else y; z=x if z is None else z
        s.V=s.V*np.array([x,y,z]); 
        if x*y*z<0: s.F=s.F[:,::-1]
        return s
    def rot(s,ax,deg):
        a=math.radians(deg);c,n=math.cos(a),math.sin(a)
        R={'x':[[1,0,0],[0,c,-n],[0,n,c]],'y':[[c,0,n],[0,1,0],[-n,0,c]],'z':[[c,-n,0],[n,c,0],[0,0,1]]}[ax]
        s.V=s.V@np.array(R).T; return s
def tri(F):
    o=[]
    for f in F:
        for i in range(1,len(f)-1): o.append((f[0],f[i],f[i+1]))
    return np.array(o,int).reshape(-1,3)
def join(ms):
    ms=[m for m in ms if len(m.V)]
    keys=set.intersection(*[set(m.A) for m in ms]); o=0;F=[]
    for m in ms: F.append(m.F+o); o+=len(m.V)
    return M(np.concatenate([m.V for m in ms]),np.concatenate(F),**{k:np.concatenate([m.A[k] for m in ms]) for k in keys})
def grid(P,closed_u=False):
    """P (nv,nu,3) -> mesh"""
    nv,nu=P.shape[:2]; F=[]
    for j in range(nv-1):
        for i in range(nu if closed_u else nu-1):
            a=j*nu+i;b=j*nu+(i+1)%nu;c=a+nu;d=b+nu; F+=[(a,b,d),(a,d,c)]
    return M(P.reshape(-1,3),F)
def normals(m):
    V,F=m.V,m.F; fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V)
    for i in range(3): np.add.at(N,F[:,i],fn)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def y2b(V): V=np.asarray(V); return np.stack([V[:,0],-V[:,2],V[:,1]],1)
def b2y(V): V=np.asarray(V); return np.stack([V[:,0],V[:,2],-V[:,1]],1)

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def to_obj(m,name='o',uv=None,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(y2b(m.V).tolist(),[],m.F.tolist()); me.update()
    if uv is not None:
        l=me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv',np.asarray(uv,np.float32)[m.F].reshape(-1))
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob); return ob
def from_obj(ob):
    dg=bpy.context.evaluated_depsgraph_get(); e=ob.evaluated_get(dg); me=e.to_mesh()
    me.calc_loop_triangles(); V=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',V)
    F=np.zeros(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('vertices',F)
    L=np.zeros(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',L)
    uv=None
    if me.uv_layers:
        uv=np.zeros(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)[L].reshape(-1,3,2)
    r=M(b2y(V.reshape(-1,3)),F.reshape(-1,3)); e.to_mesh_clear(); return r,uv
def rm(ob): 
    me=ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
def decimate(m,tris,uv=None):
    if len(m.F)<=tris: return (m,None if uv is None else uv[m.F])
    ob=to_obj(m,'d',uv); 
    bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bm.to_mesh(ob.data); bm.free()
    md=ob.modifiers.new('d','DECIMATE'); md.ratio=max(.001,min(1,tris/len(m.F))); r=from_obj(ob); rm(ob); return r
def weld_uv(m,fuv):
    """per-corner uv -> split verts"""
    key={};V=[];U=[];F=[]
    for f,cu in zip(m.F,fuv):
        t=[]
        for i,u in zip(f,cu):
            k=(int(i),round(float(u[0]),5),round(float(u[1]),5))
            if k not in key: key[k]=len(V);V.append(i);U.append(u)
            t.append(key[k])
        F.append(t)
    idx=np.array(V); return M(m.V[idx],F),np.array(U),idx

def ao(m,occ=None,rays=40,dist=1.0,bias=.004,N=None,seed=1):
    """cosine-weighted ambient occlusion per vertex. occ = list of occluder meshes"""
    occ=[m] if occ is None else occ
    j=join([M(o.V,o.F) for o in occ]); bv=BVHTree.FromPolygons(j.V.tolist(),j.F.tolist())
    N=normals(m) if N is None else N; r=np.random.default_rng(seed); out=np.zeros(len(m.V))
    u=r.random((rays,2)); ph=2*np.pi*u[:,0]; rr=np.sqrt(u[:,1]); L=np.stack([rr*np.cos(ph),rr*np.sin(ph),np.sqrt(1-u[:,1])],1)
    for i,(p,n) in enumerate(zip(m.V,N)):
        a=np.array([1,0,0]) if abs(n[0])<.9 else np.array([0,1,0]); t=np.cross(n,a); t/=np.linalg.norm(t)+1e-9; b=np.cross(n,t)
        D=L[:,:1]*t+L[:,1:2]*b+L[:,2:]*n; h=0; o=Vector(p+n*bias)
        for d in D:
            q=bv.ray_cast(o,Vector(d),dist)
            if q[0] is not None: h+=1-.6*q[3]/dist
        out[i]=1-h/rays
    return out

# ---------- preview rendering ----------
def mat(name,col=(.8,.8,.8),tex=None,vcol=False,rough=.9,alpha=False):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    b.inputs['Base Color'].default_value=(*col,1); lk=m.node_tree.links
    if tex:
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex) if isinstance(tex,str) else tex; lk.new(t.outputs['Color'],b.inputs['Base Color'])
        if alpha: lk.new(t.outputs['Alpha'],b.inputs['Alpha'])
    if vcol:
        a=n.new('ShaderNodeVertexColor'); a.layer_name='Col'; lk.new(a.outputs['Color'],b.inputs['Base Color'])
    return m
def set_vcol(ob,C):
    a=ob.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); C=np.asarray(C,np.float32); C=np.c_[C,np.ones(len(C),np.float32)]; a.data.foreach_set('color',C.reshape(-1))
def render(path,cam,target,size=(900,600),lens=50,samples=24,ortho=None,sun=3.0,sundir=(-.5,-.6,-.8),bg=(.55,.7,.95),bgs=.8,transparent=False,view='AgX'):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.device='CPU'
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co
    b=lambda p:Vector((p[0],-p[2],p[1])); co.location=b(cam); co.rotation_euler=(b(target)-b(cam)).to_track_quat('-Z','Y').to_euler(); c.lens=lens
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    if sun:
        l=bpy.data.lights.new('s','SUN'); l.energy=sun; l.angle=.03; lo=bpy.data.objects.new('s',l); sc.collection.objects.link(lo); lo.rotation_euler=b(sundir).to_track_quat('-Z','Y').to_euler()
    w=sc.world or bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*bg,1); w.node_tree.nodes['Background'].inputs[1].default_value=bgs
    sc.render.resolution_x,sc.render.resolution_y=size; sc.render.film_transparent=transparent; sc.render.filepath=path; sc.view_settings.view_transform=view
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA' if transparent else 'RGB'
    bpy.ops.render.render(write_still=True)

# ---------- pack writer ----------
class Pack:
    """models.bin: contiguous typed arrays, index in json."""
    def __init__(s): s.b=bytearray(); s.idx={}
    def arr(s,a,t):
        a=np.ascontiguousarray(a,dtype=t); 
        while len(s.b)%4: s.b.append(0)
        o=len(s.b); s.b+=a.tobytes(); return [o,int(a.size)]
    def part(s,model,mat,m,N=None,uv=None,col=None,uv2=None,joints=None,weights=None,ids=None,extra=None):
        N=normals(m) if N is None else N; n=len(m.V); p={'mat':mat,'n':n}
        p['p']=s.arr(m.V,'<f4'); q=np.zeros((n,4),np.int8); q[:,:3]=np.round(np.clip(N,-1,1)*127); p['nr']=s.arr(q,'i1')
        if uv is not None: p['uv']=s.arr(uv,'<f4')
        if uv2 is not None: p['uv2']=s.arr(np.clip(np.round(np.asarray(uv2)*65535),0,65535),'<u2')
        if col is not None:
            c=np.full((n,4),255,np.uint8); col=np.asarray(col,float); c[:,:3]=np.clip(np.round(col[:,:3]*255),0,255)
            if ids is not None: c[:,3]=ids
            p['c']=s.arr(c,'u1')
        if joints is not None: p['j']=s.arr(joints,'u1'); p['w']=s.arr(np.round(weights*255),'u1')
        p['i']=s.arr(m.F.reshape(-1),'<u2' if n<65536 else '<u4'); p['i32']=int(n>=65536)
        e=s.idx.setdefault(model,{'parts':[]}); e['parts'].append(p)
        if extra: e.update(extra)
    def save(s,base):
        open(base+'.bin','wb').write(s.b); json.dump(s.idx,open(base+'.json','w'),separators=(',',':'))
        print(base,len(s.b)//1024,'KB',len(s.idx),'models')
