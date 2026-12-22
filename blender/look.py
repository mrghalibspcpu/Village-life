"""contact-sheet render of a pack: python look.py out_props a,b,c out.png [cols]"""
import sys;from prims import *
import sys as _s;CAM=_s.argv[6:] ;base,names,outp=sys.argv[1:4];gap=float(sys.argv[4]) if len(sys.argv)>4 else 2.4;cols=int(sys.argv[5]) if len(sys.argv)>5 else 8
idx=json.load(open(TOOLS+'/'+base+'.json'));B=open(TOOLS+'/'+base+'.bin','rb').read();names=list(idx) if names=='all' else names.split(',')
T='/home/user/Village-life/game/assets/tex/';mats={}
def tex(mt):
    for e in('.jpg','.png','.webp'):
        if os.path.exists(T+mt+e):return T+mt+e
clear()
def getm(mt,model=''):
    if mt.startswith('lm:'):
        k=mt+model
        if k in mats:return mats[k]
        m=bpy.data.materials.new(k);m.use_nodes=True;n=m.node_tree.nodes;L=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=.95
        i=n.new('ShaderNodeTexImage');i.image=bpy.data.images.load(tex(mt[3:]));l=n.new('ShaderNodeTexImage');l.image=bpy.data.images.load(T+'lm_'+model+'.jpg');u=n.new('ShaderNodeUVMap');u.uv_map='uv2';L.new(u.outputs[0],l.inputs[0]);x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(i.outputs[0],x.inputs[6]);L.new(l.outputs[0],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color']);mats[k]=m;return m
    if mt in mats:return mats[mt]
    m=bpy.data.materials.new(mt);m.use_nodes=True;n=m.node_tree.nodes;L=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=.9;a=n.new('ShaderNodeVertexColor');a.layer_name='Col';t=tex(mt)
    if t:
        i=n.new('ShaderNodeTexImage');i.image=bpy.data.images.load(t);x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(i.outputs[0],x.inputs[6]);L.new(a.outputs[0],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color'])
        if t.endswith(('png','webp')):L.new(i.outputs['Alpha'],b.inputs['Alpha'])
    else:L.new(a.outputs[0],b.inputs['Base Color'])
    if mt in('ember','glow'):b.inputs['Emission Strength'].default_value=2;L.new(a.outputs[0],b.inputs['Emission Color'])
    mats[mt]=m;return m
rows=(len(names)+cols-1)//cols
for k,nm in enumerate(names):
    ox=((k%cols)-(min(cols,len(names))-1)/2)*gap;oz=(k//cols)*gap*1.15
    for p in idx[nm]['parts']:
        g=lambda key,t:np.frombuffer(B,t,p[key][1],p[key][0]);V=g('p','<f4').reshape(-1,3);F=g('i','<u4' if p['i32'] else '<u2').reshape(-1,3);C=g('c','u1').reshape(-1,4)[:,:3]/255 if 'c' in p else np.ones((len(V),3));uv=g('uv','<f4').reshape(-1,2)
        ob=to_obj(M(V,F).move(ox,0,oz),nm,uv,False);set_vcol(ob,C**1.6);ob.data.materials.append(getm(p['mat'],nm))
        if 'uv2' in p:
            l=ob.data.uv_layers.new(name='uv2');l.data.foreach_set('uv',(g('uv2','<u2').reshape(-1,2)/65535.)[F].astype(np.float32).reshape(-1))
        N=g('nr','i1').reshape(-1,4)[:,:3]/127.;ob.data.polygons.foreach_set('use_smooth',[True]*len(ob.data.polygons));ob.data.normals_split_custom_set_from_vertices(y2b(N).tolist())
g=to_obj(M([[-90,0,-90],[90,0,-90],[90,0,90],[-90,0,90]],[[0,2,1],[0,3,2]]));g.data.materials.append(mat('g',(.42,.33,.2)))
W=gap*min(cols,len(names));H=rows*gap*1.15;D=max(W*1.15,H*1.8);cz=H/2-gap*.5
if CAM:c=[float(v) for v in CAM];render(outp,c[:3],c[3:6],(1600,850),32,24,sundir=(-.6,-.7,-.6));sys.exit()
render(outp,(D*.12,D*.62,cz+D*.85),(0,gap*.12,cz),(1600,max(500,int(1600*min(1,(H*.85+gap*.4)/W)))),48,20,sundir=(-.6,-.8,-.5))
