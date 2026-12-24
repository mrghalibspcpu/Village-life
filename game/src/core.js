import * as THREE from 'three';
export {THREE};
export const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const dampAng=(a,b,k,dt)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*(1-Math.exp(-k*dt))};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function noise2(x,y){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return lerp(lerp(h2(i,j),h2(i+1,j),f),lerp(h2(i,j+1),h2(i+1,j+1),f),g)}
// ---- quality presets
export const QUAL={// low and med are only used by the tests; the game itself offers high and ultra
 low:{dpr:1,shadow:1024,shR:20,shEvery:3,grass:1300,grassR:18,crop:.5,treeN:26,treeCast:false,normal:false,npcFar:45,far:300,ps:.6,an:4,st:95},
 med:{dpr:1.6,shadow:2048,shR:26,shEvery:2,grass:3400,grassR:25,crop:.8,treeN:36,treeCast:true,normal:true,npcFar:60,far:420,ps:1,an:8,st:135},
 high:{dpr:2,shadow:2560,shR:30,shEvery:2,grass:9000,grassR:30,crop:1,treeN:44,treeCast:true,normal:true,npcFar:75,far:520,ps:1,an:8,st:170,ao:1},
 ultra:{dpr:3,shadow:4096,shR:38,shEvery:1,grass:16000,grassR:38,crop:1,treeN:64,treeCast:true,normal:true,npcFar:100,far:640,ps:1,an:16,st:230,ao:1}};
export const S={q:'med',Q:QUAL.med,lang:'ro',sound:true};
// ---- shared uniforms
export const G={uTime:{value:0},uSun:{value:V3(0,1,0)},uSunCol:{value:new THREE.Color()},uFogSun:{value:new THREE.Color()},uWind:{value:1},uWet:{value:0},uPl:{value:V3()},uSplat:{value:null},uHeight:{value:null},uNoise:{value:null},uNight:{value:0},uGrain:{value:null}};
// ---- assets
export const tex={},packs={},M={};
const TL=new THREE.TextureLoader();
export function loadTex(n,url,srgb=true,rep=true){return new Promise((ok,no)=>TL.load(url,t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=S.Q.an;tex[n]=t;ok(t)},undefined,()=>no(new Error('tex '+url))))}
/** double sided sheets came out of the baker with no normal (two faces cancel) and so with almost no light: give them back both */
function mend(g){const N=g.attributes.normal,p=g.attributes.position,c=g.attributes.color,I=g.index;if(!N||!I)return 0;const a=N.array,bad=i=>Math.abs(a[i*3])+Math.abs(a[i*3+1])+Math.abs(a[i*3+2])<24;let any=0;for(let i=0;i<N.count&&!any;i++)any=bad(i);if(!any)return 0;const X=V3(),Y=V3(),Z=V3(),B=new Map();for(let t=0;t<I.count;t+=3){const q=[I.getX(t),I.getX(t+1),I.getX(t+2)];if(!q.some(i=>B.has(i)||bad(i)))continue;X.fromBufferAttribute(p,q[0]);Y.fromBufferAttribute(p,q[1]).sub(X);Z.fromBufferAttribute(p,q[2]).sub(X);Y.cross(Z);if(Y.lengthSq()<1e-16)continue;Y.normalize();for(const i of q)if(B.has(i)||bad(i)){const o=B.get(i);if(!o)B.set(i,Y.clone());else if(o.dot(Y)<-.5){if(Y.y>o.y)o.copy(Y)}else o.add(Y)}}
  for(const [i,o] of B){o.normalize();a[i*3]=o.x*127;a[i*3+1]=o.y*127;a[i*3+2]=o.z*127;if(c){const h=c.array,s=c.itemSize;for(let k=0;k<3;k++)h[i*s+k]=Math.min(255,h[i*s+k]*(p.count===1260?1.9:4.2))}}return B.size}
export async function loadPack(n){
  const [j,b]=await Promise.all([fetch('assets/models/'+n+'.json').then(r=>r.json()),fetch('assets/models/'+n+'.bin').then(r=>r.arrayBuffer())]);
  const T={p:[Float32Array,3],nr:[Int8Array,4,1],uv:[Float32Array,2],uv2:[Uint16Array,2,1],c:[Uint8Array,4,1],j:[Uint8Array,4],w:[Uint8Array,4,1]};
  const A={p:'position',nr:'normal',uv:'uv',uv2:'uv1',c:'color',j:'skinIndex',w:'skinWeight'};
  for(const [name,m] of Object.entries(j)){
    m.geos=m.parts.map(p=>{const g=new THREE.BufferGeometry();
      for(const k in T)if(p[k]){const [C,sz,nm]=T[k];let a=new C(b,p[k][0],p[k][1]);
        if(k==='nr'){const q=new Int8Array(a.length/4*3);for(let i=0,o=0;i<a.length;i+=4){q[o++]=a[i];q[o++]=a[i+1];q[o++]=a[i+2]}g.setAttribute('normal',new THREE.BufferAttribute(q,3,true));continue}
        const at=new THREE.BufferAttribute(a,sz,!!nm);g.setAttribute(A[k],at);}
      const I=p.i32?Uint32Array:Uint16Array;g.setIndex(new THREE.BufferAttribute(new I(b,p.i[0],p.i[1]),1));g.userData.mat=p.mat;if(!p.j){const k=mend(g);if(k)(S.mend=S.mend||{})[name+'.'+p.mat]=[k,g.attributes.position.count]}return g});
    M[name]=m;
  }
}
// ---- materials
const FOGP=`#ifdef USE_FOG
 varying vec3 vWPos;
#endif`;
export const mats={};
export function patch(m,key,{vs='',vsPre='',fs='',fsPre='',repl=[]}={},uni={}){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,G,uni,m.userData.u||{});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;uniform float uTime,uWind;uniform vec3 uPl;\n'+vsPre)
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+vs)
      .replace('#include <fog_vertex>',`#include <fog_vertex>
       {vec4 wp_=vec4(transformed,1.);
       #ifdef USE_INSTANCING
        wp_=instanceMatrix*wp_;
       #endif
       vWPos=(modelMatrix*wp_).xyz;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;uniform float uTime,uWet,uNight;uniform vec3 uSun,uFogSun,uSunCol;uniform sampler2D uGrain;\n'+fsPre)
      .replace('#include <map_fragment>','#include <map_fragment>\n'+fs)
      .replace('#include <fog_fragment>',`#ifdef USE_FOG
        {float fd=vFogDepth;float ff=1.-exp(-fogDensity*fogDensity*fd*fd);
        ff=max(ff,(1.-exp(-fd*fogDensity*.42))*exp(-max(vWPos.y,0.)*.09)*.8);
        vec3 vd=normalize(vWPos-cameraPosition);float sg=pow(max(dot(vd,uSun),0.),6.);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uFogSun*sg,clamp(ff,0.,1.));}
        #endif`);
    for(const [a,b,v] of repl){const k=v?'vertexShader':'fragmentShader';if(!s[k].includes(a))console.warn('patch miss',key,a);s[k]=s[k].replace(a,b)}
  };
  m.customProgramCacheKey=()=>key+(m.normalMap?'n':'');return m}
// fine grain close to the eye, so that walls, wood and cloth stay sharp when you stand next to them
export const GRAIN='{float gd_=smoothstep(8.,1.2,length(vWPos-cameraPosition));if(gd_>.01)diffuseColor.rgb*=mix(vec3(1.),texture2D(uGrain,vMapUv*6.7).rgb*2.,gd_*.62);}';
const WET=`diffuseColor.rgb*=mix(1.,.62,uWet);`;
export const WINDV=`
#ifdef USE_INSTANCING
 vec3 ip_=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
#else
 vec3 ip_=vec3(0.);
#endif
`;
export const FOLNORM=['#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'];
export function mkMats(){
  const L=o=>new THREE.MeshLambertMaterial(o),nm=n=>S.Q.normal&&tex[n+'_n']?{normalMap:tex[n+'_n'],normalScale:new THREE.Vector2(1,1)}:{};
  const std=(n,t=n,o={})=>mats[n]=patch(L({map:tex[t]||null,vertexColors:true,...nm(t),...o}),'std'+(tex[t]?'t':'c'),{fs:(tex[t]&&S.q!=='low'?GRAIN:'')+WET});
  for(const n of['thatch','wood','brick','bark','dirt','door','weave','textile','roti'])std(n);mats.brick.color.setRGB(.80,.98,1.02);
  mats.bark=patch(L({map:tex.bark,vertexColors:true,...nm('bark')}),'bark',{fs:'{float nd_=length(vWPos-cameraPosition);if(nd_<3.2&&fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>(nd_-1.2)/2.)discard;}'+WET});
  std('mud');std('clay');std('stone');std('lime');std('plaster','lime');std('farsh');
  for(const n of['metal','cloth','fruit','green','dark','glass'])std(n,'_');
  mats.metal=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.55,envMapIntensity:1}),'metal',{fs:WET});
  mats.water=patch(L({vertexColors:true}),'pw');
  for(const n of['ember','glow'])mats[n]=patch(new THREE.MeshBasicMaterial({vertexColors:true}),'emb',{fs:n==='ember'?'diffuseColor.rgb*=1.1+.5*sin(uTime*9.+vWPos.x*40.)*sin(uTime*5.3+vWPos.z*30.);':'diffuseColor.rgb*=mix(.75,1.9+.15*sin(uTime*11.),uNight);'});
  mats.leafy=patch(L({vertexColors:true}),'std c2');
  mats.motif=patch(L({map:tex.motif,vertexColors:true,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false}),'motif',{fs:WET});
  // foliage
  const lod='{vec2 d_=fwidth(vMapUv)*512.;diffuseColor.a*=1.+.28*max(0.,log2(max(d_.x,d_.y)));}';
  const back='#include <lights_fragment_end>\n{float b_=pow(max(dot(-normalize(vViewPosition),(viewMatrix*vec4(uSun,0.)).xyz),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*uSunCol*(b_*.30+.07);}';
  const wind=WINDV+`float wp1=uTime*1.35+ip_.x*.35+ip_.z*.27;float sw=max(0.,transformed.y-1.2)*.012*uWind;
   transformed.x+=sin(wp1)*sw*2.+sin(uTime*3.1+position.x*3.+position.y*2.)*.022*uWind;transformed.z+=cos(wp1*.83)*sw*1.5+cos(uTime*2.7+position.z*3.)*.022*uWind;`;
  for(const n of['leaf_mango','leaf_peepal','leaf_sheesham','frond','banana'])
    mats[n]=patch(L({map:tex[n],vertexColors:true,alphaTest:.42,side:THREE.DoubleSide}),'leaf',{vs:wind,fs:'{float nd_=length(vWPos-cameraPosition);if(nd_<3.4&&fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>(nd_-1.3)/2.1)discard;}'+lod+'diffuseColor.rgb*='+(n==='leaf_mango'?'vec3(1.25,1.3,1.05)':n==='frond'?'vec3(.72,.74,.62)':n==='banana'?'vec3(.85,.86,.7)':'vec3(1.05)')+';'+WET,repl:[FOLNORM,['#include <lights_fragment_end>',back]]}),mats[n].customProgramCacheKey=()=>'leaf'+({leaf_mango:1,frond:2,banana:3}[n]||0);
  // crops / grass cards
  const cw=WINDV+`float hh_=uv.y;float g1=sin(uTime*1.1+ip_.x*.22+ip_.z*.13)*.6+sin(uTime*2.3+ip_.x*.7)*.3;transformed.x+=hh_*hh_*(.13*g1+.05)*uWind;transformed.z+=hh_*hh_*.07*cos(uTime*1.7+ip_.z*.5)*uWind;
   {vec2 dp=ip_.xz-uPl.xz;float d_=length(dp);float ps_=(1.-smoothstep(.35,1.25,d_))*hh_;transformed.xz+=dp/max(d_,.05)*ps_*.55;transformed.y-=ps_*.28;}`;
  for(const n of['wheat','sarson','ganna','phool'])
    mats[n]=patch(L({map:tex[n],alphaTest:.4,side:THREE.DoubleSide}),'crop'+n,{vsPre:'attribute vec4 aC;varying vec4 vC;',vs:cw+'vC=aC;'+(n==='phool'?'':'') ,fsPre:'varying vec4 vC;',fs:lod+'diffuseColor.rgb*=vC.rgb*mix(.42,1.08,smoothstep(0.,.75,vC.a));'+WET,
      repl:[FOLNORM,['#include <lights_fragment_end>',back],['vC=aC;','vC=vec4(aC.rgb,'+(n==='phool'?'fract(uv.y*2.)':'uv.y')+');',1],['#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(.12,1.,.18));',1],['#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*objectNormal;',1]]});
}
export function lmMat(model,kind,tint){if(tint&&!/mud|lime|clay|plaster/.test(kind))tint=null;const k='lm:'+kind+':'+model+(tint||'');if(mats[k])return mats[k];
  const m=new THREE.MeshLambertMaterial({map:tex[kind],color:tint?new THREE.Color(...tint.split(',').map(Number)):kind==='brick'?new THREE.Color(.80,.98,1.02):0xffffff,...(S.Q.normal&&tex[kind+'_n']?{normalMap:tex[kind+'_n'],normalScale:new THREE.Vector2(1.1,1.1)}:{})});
  return mats[k]=patch(m,'lm',{vsPre:'attribute vec2 uv1;varying vec2 vL;',vs:'vL=uv1;',fsPre:'varying vec2 vL;uniform sampler2D tL;',fs:(kind==='lime'?'{vec3 l_=texture2D(tL,vec2(vL.x,vL.y)).rgb*1.12;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.333))),vec3(.80,.78,.73),.62)*mix(vec3(.62,.60,.58),vec3(1.),l_);}':'diffuseColor.rgb*=texture2D(tL,vec2(vL.x,vL.y)).rgb*1.12;')+(S.q!=='low'?GRAIN:'')+WET},{tL:{value:tex['lm_'+model]}})}
// ---- mesh from model parts (dynamic objects)
export function inst(name,{cast=true,recv=true,skip=[]}={}){const g=new THREE.Group();const m=M[name];if(!m)throw Error('model '+name);
  for(const geo of m.geos){const k=geo.userData.mat;if(skip.includes(k))continue;const q=new THREE.Mesh(geo,k.startsWith('lm:')?lmMat(name,k.slice(3)):mats[k]);if(!q.material)throw Error('mat '+k);q.castShadow=cast&&k!=='motif'&&k!=='glow'&&k!=='ember';q.receiveShadow=recv;g.add(q)}
  return g}
// ---- static batching by material and cell
const buckets=new Map(),_m=new THREE.Matrix4(),_v=V3(),_n=new THREE.Matrix3();
const radOf=m=>{if(m.rad)return m.rad;let r=0;for(const g of m.geos){if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;r=Math.max(r,b.max.y-b.min.y,b.max.x-b.min.x,b.max.z-b.min.z)}return m.rad=r/2};
export function place(name,x,z,ry=0,s=1,y=0,cell=44,tint=null,ref=null,room=''){
  const m=M[name];if(!m)throw Error('model '+name);const rd=radOf(m)*s,cl=rd<.5?'a':rd<1.5?'b':'c';const mx=new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),ry),V3(s,s,s));
  const lms=[];
  for(const geo of m.geos){const k=geo.userData.mat;
    if(k.startsWith('lm:')){const q=new THREE.Mesh(geo,lmMat(name,k.slice(3),tint));q.matrixAutoUpdate=false;q.matrix.copy(mx);q.castShadow=q.receiveShadow=true;lms.push(q);continue}
    const key=room?k+'|'+room+'|i':k+'|'+Math.floor(x/cell)+'|'+Math.floor(z/cell)+'|'+(k==='fruit'||k==='glass'||k==='motif'?'a':cl);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push([geo,mx,ref])}
  return lms}
export function flushStatic(scene){
  for(const [key,L] of buckets){const k=key.split('|')[0];let nv=0,ni=0;for(const [g] of L){nv+=g.attributes.position.count;ni+=g.index.count}
    const P=new Float32Array(nv*3),N=new Int8Array(nv*3),U=new Float32Array(nv*2),C=new Uint8Array(nv*4).fill(255),I=new(nv>65535?Uint32Array:Uint16Array)(ni);let o=0,io=0;const RF=[];
    for(const [g,mx,ref] of L){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=g.attributes.color,ct=p.count;_n.getNormalMatrix(mx);
      for(let i=0;i<ct;i++){_v.fromBufferAttribute(p,i).applyMatrix4(mx);P[(o+i)*3]=_v.x;P[(o+i)*3+1]=_v.y;P[(o+i)*3+2]=_v.z;_v.fromBufferAttribute(n,i).applyMatrix3(_n).normalize();N[(o+i)*3]=_v.x*127;N[(o+i)*3+1]=_v.y*127;N[(o+i)*3+2]=_v.z*127}
      if(u)U.set(u.array,o*2);if(c)C.set(c.array,o*4);const ix=g.index.array;for(let i=0;i<ix.length;i++)I[io+i]=ix[i]+o;io+=ix.length;if(ref)RF.push([ref,o,ct]);o+=ct}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('color',new THREE.BufferAttribute(C,4,true));g.setIndex(new THREE.BufferAttribute(I,1));
    const q=new THREE.Mesh(g,mats[k]);q.matrixAutoUpdate=false;q.receiveShadow=true;q.castShadow=!['motif','glow','ember','water','dirt'].includes(k);if(k==='motif')q.renderOrder=1;q.userData.sz={a:.42,b:1.2,c:9,i:.1}[key.slice(-1)];if(key.endsWith('|i'))q.castShadow=false;for(const [r,o,n] of RF)r.push([q,o,n]);scene.add(q)}
  buckets.clear()}

/** a small thing leaves the merged mesh when someone picks it up */
export function unplace(ref){for(const [q,o,n] of ref){const a=q.geometry.attributes.position;a.array.fill(-40,o*3,(o+n)*3);a.clearUpdateRanges&&a.clearUpdateRanges();a.addUpdateRange&&a.addUpdateRange(o*3,n*3);a.needsUpdate=true}ref.length=0}
// ---- things too small on the screen to be seen are not drawn (shadows neither); far cells of the village cost nothing
const FINE={low:95,med:150,high:240,ultra:330},LT=[];let li=0,lt=0;const _b=new THREE.Box3(),_sc=new THREE.Sphere();
export function hideFar(scene,cam,dt,skip){lt-=dt;if(lt<0){lt=2.5;LT.length=0;for(const o of scene.children){if(o.isLight||o.isInstancedMesh||o.isPoints||o.isSprite||o.frustumCulled===false||skip.has(o))continue;let u=o.userData.far;if(!u){if(o.isMesh){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();_sc.copy(g.boundingSphere).applyMatrix4(o.matrix)}else{_b.setFromObject(o);if(_b.isEmpty())continue;_b.getBoundingSphere(_sc)}const M_=[];o.traverse(q=>{if(q.isMesh||q.isPoints)M_.push(q)});if(!M_.length||M_.some(q=>q.frustumCulled===false))continue;u=o.userData.far={c:o.isMesh&&!o.matrixAutoUpdate?_sc.center.clone():null,r:_sc.radius,sz:o.userData.sz??_sc.radius,M:M_,on:1}}else if(!o.isMesh){u.M.length=0;o.traverse(q=>{if(q.isMesh||q.isPoints)u.M.push(q)});for(const q of u.M)q.layers.mask=u.on}LT.push(o)}}
  const F=FINE[S.q]||150,c=cam.position;for(let n=Math.min(LT.length,60);n--;){const o=LT[li=(li+1)%LT.length],u=o.userData.far,p=u.c||o.position,d=Math.hypot(p.x-c.x,p.z-c.z)-(u.c?u.r*.8:0),on=d<u.sz*F*(u.on?1.06:1)?1:0;if(on!==u.on){u.on=on;for(const q of u.M)q.layers.mask=on}}}
