import {THREE,V3,clamp,lerp,ss,rng,noise2,S,G,tex,M,mats,patch,place,flushStatic,inst,damp,WINDV} from './core.js';
export const scene=new THREE.Scene();
export const ROADX=14;
export const canalZ=x=>-43+2.2*Math.sin(x*.035);
/** bridges over the canal: the old road, and the way from the mela to the fruit garden */
/** the pond of the buffaloes: x, z, radius */
export const POND=[119,67,6];
export const BRIDGES=[ROADX,92];const bridge=x=>Math.min(...BRIDGES.map(b=>Math.abs(x-b)));
const rc=(x,z,a,b,c,d)=>Math.max(a-x,x-b,c-z,z-d);
const vill=(x,z)=>ss(0,14,Math.min(rc(x,z,-54,66,-33,38),rc(x,z,70,122,-32,8),rc(x,z,-100,-62,18,43),rc(x,z,-54,74,36,46),rc(x,z,18,68,44,72),rc(x,z,-8,46,98,128)));
export function hgt(x,z){ // terrain height
  const v=vill(x,z);let h=v*(noise2(x*.05+9,z*.05+4)-.5)*.55+(noise2(x*.35,z*.35)-.5)*.05;
  const far=ss(130,300,Math.hypot(x,z));h+=far*(noise2(x*.012,z*.012)-.4)*5;
  const d=Math.abs(z-canalZ(x)),rm=ss(1.6,5,bridge(x));
  h+=.55*ss(3,4.6,d)*ss(9.5,6,d)*rm;const c=1-ss(1.7,3.7,d);h=lerp(h,-1.55,c);
  if(bridge(x)<3&&d<9&&d>4)h=Math.min(h,.1);
  const j=Math.hypot(x-POND[0],z-POND[1]);if(j<POND[2]+4){h=lerp(h,-.05,ss(POND[2]+4,POND[2]+1,j));h=lerp(h,-1.25,ss(POND[2]+.8,POND[2]-2.6,j))}
  return h}
const SZ=320; // splat extents
export const FIELDS=[
 {k:'wheat',x0:-58,x1:9,z0:47,z1:92,s:1.15},{k:'sarson',x0:19.5,x1:72,z0:73,z1:98,s:1.2},{k:'ganna',x0:78,x1:104,z0:8,z1:70,s:1.9},
 {k:'sarson',x0:-62,x1:5,z0:-88,z1:-58,s:1.15},{k:'wheat',x0:-108,x1:-66,z0:-30,z1:14,s:1.15}];
export const PLOW={x0:-104,x1:-64,z0:46,z1:86};
const paths=[[[ROADX,-150],[ROADX,-50],[ROADX,-36],[13,-26],[14,-8],[14,12],[14,40],[14,150]],[[-62,13],[-40,13.5],[-18,12.5],[0,13],[14,12],[30,13],[46,12],[60,13],[76,4],[150,2]],[[0,12],[0,-14]],[[14,-10],[24,-12],[24,2],[14,8]],[[-12,12],[-13,3]],[[-22,-12],[-8,-14],[0,-14],[13,-14]],[[-62,13],[-62,45],[-63,95]],[[40,-12],[24,-12]],[[ROADX,-52],[26,-62],[40,-66]],[[-40,13],[-42,40]],[[46,12],[53,2]],[[-46,12],[-50,8]],[[56,14],[60,28]],
 [[76,4],[92,4.6],[122,4]],[[92,4],[92,-20],[92,-36],[92,-52]],[[86,-20],[80,-17],[80,-6]],[[92,-6],[106,-7],[113,-7]],[[ROADX,-53],[26,-56.5],[66,-57],[92,-56.6],[113,-57]],[[90,-57],[90,-99]],[[72,-80],[112,-80]],[[-62,30.5],[-101,30.5]],[[-82,18],[-82,43]],[[-46,14],[-55,15],[-62,22]],
 [[-26,45.6],[-19,45.4],[-5,45.8],[14,45.2],[30,45.4],[44,44.6],[52,40],[56,30]],[[-12,31.6],[-12,45.4]],[[34.6,13],[35.6,30],[36,45]],[[14,58],[24,57.5],[40,57.5],[60,57]],[[52,-12],[52,-6]],[[104,-15.4],[104,-7]],[[117.5,-17],[113,-7]],[[74,15.6],[73,6]],[[-38,-20],[-34,-20],[-22,-18]],[[-52,-12],[-40,-12],[-38,-6]],[[-24,-22.6],[-22,-12]],[[14,107],[8,107]],[[14,121],[7,121]],[[14,107],[21,107]],[[14,121],[21,121]],[[21,113],[38,113]],
 [[24.5,-22],[24,-12]],[[44,-32],[40,-29],[40,-12]],[[60,-28.5],[58.5,-14],[56,-4],[53,2]],[[60.8,45.5],[52,40]],[[63,59],[60,57]],[[63,71],[60,57]],[[-36,-30],[-38,-20]],[[-47,19.5],[-46,14]],[[-44.5,42],[-42,40]],[[113,24],[112,4]],[[119,12.4],[119,4]],[[132,12.4],[132,3]],[[112,24],[126,25.6],[140,25.6]],[[119,39.4],[125,40],[126,25.6]],[[113,48],[112,24]],[[14,-31],[2,-31.2],[-10,-31.4]],[[-63,95],[-36,95.4],[-20,96],[14,97]],[[-76,95.6],[-63,95]],[[88,77.6],[102,77.6],[112,70],[112,24]],[[14,97],[60,100],[88,77.6]]];
export const PATHS=paths;
function buildSplat(){ // R dirt, G tilled soil, B occlusion/dark, A unused
  const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});const X=x=>(x/SZ+.5)*N,W=w=>w/SZ*N;
  g.fillStyle='#000';g.fillRect(0,0,N,N);g.globalCompositeOperation='lighter';
  const blob=(x,z,r,col,a=1)=>{const q=g.createRadialGradient(X(x),X(z),0,X(x),X(z),W(r));q.addColorStop(0,col+a+')');q.addColorStop(.62,col+a*.9+')');q.addColorStop(1,col+'0)');g.fillStyle=q;g.beginPath();g.arc(X(x),X(z),W(r),0,7);g.fill()};
  const R='rgba(255,0,0,',B='rgba(0,0,255,';
  // village ground
  for(const [x,z,r,a] of[[0,0,19,1],[0,-14,14,1],[-14,4,12,1],[14,-10,12,1],[50,-14,20,1],[-26,-12,13,1],[-34,20,15,.9],[30,-12,13,.9],[38,6,11,1],[14,14,10,1],[-3,12,14,1],[-20,24,13,1],[0,26,11,1],[27,24,12,1],[-42,42,7,1],[-50,7,8,1],[24,-3,6,1],[53,-2,10,1],[61,28,7,.95],[29,15,6,1],[21,-13,5,1],[80,-10,9,1],[80,-25,9,.95],[92,-14,12,1],[103,-3,9,1],[106,-20,14,1],[72,-8,9,1],[73,-20,9,.9],[114,-4,8,1],[92,2,12,1],[84,1,10,1],[52,-14,9,1],[60,-20,9,.95],[60,-29,6,.9],[74,14,7,.95],[-40,-18,8,1],[-51,-11,7,.95],[-24,-21,6,1],[-19,46,6,.95],[-5,46,6,.95],[8,43,6,.95],[30,46,7,1],[43,45,7,1],[27,52,7,1],[38,52,7,.95],[50,52,8,1],[27,64,8,1],[40,65,8,.95],[53,65,9,1],[60,58,7,.9],[7,107,8,1],[7,121,8,1],[21,107,8,1],[21,121,8,1],[36,113,7,.95],[119,67,9.5,.9],[-57.6,-1.2,5,1],[19,42.6,5.5,1],[-31,39.4,5,1],[66,46,6,.9],[63,60,5,.9]])blob(x,z,r,R,a);
  // swept, trodden earth in every yard and room
  for(const id in HOMES){const h=HOMES[id],q=FP[h.n];if(id==='haveli'||id==='masjid')continue;g.save();g.translate(X(h.x),X(h.z));g.rotate(-h.ry);for(const [e,a] of[[1.1,.35],[.5,.4],[0,1]]){g.fillStyle=R+a+')';g.fillRect(-W(q[0]/2+e),-W(q[1]/2+e),W(q[0]+2*e),W(q[1]+2*e))}g.restore()}
  g.lineCap=g.lineJoin='round';
  for(const p of paths)for(const [w,a] of[[6.4,.25],[5,.4],[3.8,.8]]){g.strokeStyle=R+a+')';g.lineWidth=W(w);g.beginPath();p.forEach(([x,z],i)=>i?g.lineTo(X(x),X(z)):g.moveTo(X(x),X(z)));g.stroke()}
  g.fillStyle='rgba(0,255,0,1)';for(const f of[...FIELDS,PLOW,...BEDS])g.fillRect(X(f.x0-.5),X(f.z0-.5),W(f.x1-f.x0+1),W(f.z1-f.z0+1));
  // canal damp banks
  g.strokeStyle='rgba(255,0,60,.8)';g.lineWidth=W(8);g.beginPath();for(let x=-160;x<=160;x+=4)g[x>-160?'lineTo':'moveTo'](X(x),X(canalZ(x)));g.stroke();
  // contact shade
  for(const o of occl){g.save();g.translate(X(o[0]),X(o[1]));g.rotate(-o[4]);for(const [e,a] of[[1.5,.16],[.8,.22],[.25,.3]]){g.fillStyle=B+a+')';g.fillRect(-W(o[2]/2+e),-W(o[3]/2+e),W(o[2]+2*e),W(o[3]+2*e))}g.restore()}
  for(const o of occr)blob(o[0],o[1],o[2],B,o[3]);
  const d=g.getImageData(0,0,N,N),a=new Uint8Array(N*N*4);a.set(d.data);S.splatData=a;S.splatN=N;
  const t=new THREE.DataTexture(a,N,N,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;G.uSplat.value=t}
export const BEDS=[];const occl=[],occr=[];
export function splatAt(x,z){const N=S.splatN,i=clamp(Math.floor((x/SZ+.5)*N),0,N-1),j=clamp(Math.floor((z/SZ+.5)*N),0,N-1),o=(j*N+i)*4;return[S.splatData[o]/255,S.splatData[o+1]/255]}
function terrain(){
  const xs=[],zs=[];for(let x=-126;x<=126;x+=2.8)xs.push(x);for(let z=-126;z<=-52;z+=3)zs.push(z);for(let z=-51.2;z<=-34;z+=.62)zs.push(z);for(let z=-32;z<=126;z+=3)zs.push(z);
  for(const a of[xs,zs]){const l=[...a];let s=6,e=a[0];while(e>-900){e-=s;s*=1.35;l.unshift(e)}s=6;e=a[a.length-1];while(e<900){e+=s;s*=1.35;l.push(e)}a.length=0;a.push(...l)}
  const nx=xs.length,nz=zs.length,P=new Float32Array(nx*nz*3),I=[];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=xs[i];let z=zs[j];if(Math.abs(z+43)<9)z+=(canalZ(x)+43)*(1-ss(4,9,Math.abs(z+43)));const o=(j*nx+i)*3;P[o]=x;P[o+1]=hgt(x,z);P[o+2]=z;
    if(i<nx-1&&j<nz-1){const a=j*nx+i;I.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const n=S.Q.normal;const m=patch(new THREE.MeshLambertMaterial(),'terrain'+n,{fsPre:`uniform sampler2D uSplat,tG,tD,tS,tN,tDn;`+(n?'':''),
   fs:`vec2 w_=vWPos.xz;if(length(w_-vec2(-13.,3.2))<.93||length(w_-vec2(-44.,42.))<1.1)discard;vec2 suv=w_/${SZ}.+.5;vec4 sp=texture2D(uSplat,suv);float inn=step(max(abs(suv.x-.5),abs(suv.y-.5)),.499);sp*=inn;
    vec3 nz=texture2D(tN,w_*.021).rgb,nf=texture2D(tN,w_*.17).rgb;
    float dm=smoothstep(.30,.62,sp.r+(nf.r-.5)*.55+(nz.g-.5)*.35);float sm=smoothstep(.4,.6,sp.g+(nf.g-.5)*.4);
    vec3 cg=texture2D(tG,w_*.27).rgb*.62+texture2D(tG,w_.yx*.083+.3).rgb*.5;cg*=mix(vec3(.78,.86,.70),vec3(1.26,1.12,.86),nz.r);cg=mix(cg,vec3(.44,.36,.19)*(.7+.6*nf.b),smoothstep(.60,.86,nz.b)*.6);
    vec3 cd=texture2D(tD,w_*.31).rgb*.55+texture2D(tD,w_.yx*.095+.5).rgb*.5;cd*=.84+.34*nz.r;
    float rut=0.;
    vec3 cs=texture2D(tS,w_*vec2(.19,.19)).rgb*(.8+.4*nz.g);
    float dist_=length(w_);vec2 pl=floor(w_/vec2(34.,27.));float ph=fract(sin(dot(pl,vec2(12.98,78.2)))*43758.5);
    vec3 cf=ph<.3?vec3(.62,.53,.12):ph<.55?vec3(.55,.45,.22):ph<.8?vec3(.22,.36,.10):vec3(.34,.25,.15);vec2 pe=abs(fract(w_/vec2(34.,27.))-.5);cf=mix(cf*(.75+.5*nf.r),vec3(.17,.27,.08),smoothstep(.455,.48,max(pe.x,pe.y)));
    cg=mix(cg,cf,smoothstep(108.,132.,max(abs(w_.x),abs(w_.y))));
    vec3 cc=mix(cg,cs,sm);cc=mix(cc,cd,dm*(1.-sm));cc*=1.-sp.b*.85;{float gd_=smoothstep(11.,1.,length(vWPos-cameraPosition));if(gd_>.01)cc*=mix(vec3(1.),texture2D(uGrain,w_*1.9).rgb*texture2D(uGrain,w_.yx*.71).rgb*4.,gd_*.6);}
    float ud=smoothstep(-.1,-.9,vWPos.y);cc=mix(cc,vec3(.16,.14,.09),ud);
    diffuseColor.rgb=cc*mix(1.,.58,uWet*(1.-.3*sm));`,
   repl:n?[['#include <normal_fragment_maps>',`{float vw=smoothstep(34.,6.,length(vViewPosition));if(vw>.01){vec3 q=texture2D(tDn,vWPos.xz*.31).xyz*2.-1.;normal=normalize(normal+(viewMatrix*vec4(q.x,0.,-q.y,0.)).xyz*vw*.75*max(dm,sm));}}`]]:[]},
   {tG:{value:tex.grass},tD:{value:tex.dirt},tS:{value:tex.soil},tN:{value:tex.noise},tDn:{value:tex.dirt_n||tex.noise}});
  const q=new THREE.Mesh(g,m);q.receiveShadow=true;q.matrixAutoUpdate=false;scene.add(q);
  // height texture for grass shader
  const N=256,H=new Uint16Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=THREE.DataUtils.toHalfFloat(hgt(((i+.5)/N-.5)*SZ,((j+.5)/N-.5)*SZ));
  const t=new THREE.DataTexture(H,N,N,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;G.uHeight.value=t}
// ---- colliders
export const cols=[];const hash=new Map();
export const blockers=[],BIG=[];const still=new Map();export const STILL=[];
/** once the world stands, trees and poles go into a grid; only living things stay in the list */
export function settleBlockers(){for(let i=blockers.length-1;i>=0;i--){const b=blockers[i];if(b.live)continue;blockers.splice(i,1);STILL.push(b);for(let a=Math.floor((b.x-b.r-1)/8);a<=Math.floor((b.x+b.r+1)/8);a++)for(let c=Math.floor((b.z-b.r-1)/8);c<=Math.floor((b.z+b.r+1)/8);c++){const k=a*1000+c;if(!still.has(k))still.set(k,[]);still.get(k).push(b)}}}
const NONE=[];
export function addCol(boxes,x,z,ry,y=0,s=1){let r=0;for(const b of boxes)r=Math.max(r,Math.hypot(Math.max(Math.abs(b[0]),Math.abs(b[3])),Math.max(Math.abs(b[2]),Math.abs(b[5]))));
  const c={x,z,y,c:Math.cos(ry),s:Math.sin(ry),b:boxes.map(b=>b.map(v=>v*s)),r:r*s};cols.push(c);for(let i=Math.floor((x-c.r-1)/8);i<=Math.floor((x+c.r+1)/8);i++)for(let j=Math.floor((z-c.r-1)/8);j<=Math.floor((z+c.r+1)/8);j++){const k=i*1000+j;if(!hash.has(k))hash.set(k,[]);hash.get(k).push(c)}return c}
const near=(x,z)=>hash.get(Math.floor(x/8)*1000+Math.floor(z/8))||[];
const STEP=.42;
export function groundAt(x,z,y=99){let g=hgt(x,z);for(const b of BRIDGES){const dz=z-canalZ(b);if(Math.abs(x-b)<1.75&&Math.abs(dz)<4.3)g=Math.max(g,.55*(1-(dz/4.2)**2)+.12)}
  for(const c of near(x,z)){const dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;for(const b of c.b)if(lx>b[0]-.12&&lx<b[3]+.12&&lz>b[2]-.12&&lz<b[5]+.12){const t=c.y+b[4];if(t<=y+STEP&&t>g)g=t}}return g}
/** a roof over the head at this place */
export function roofed(x,z,y){for(const c of near(x,z)){const dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;for(const b of c.b)if(b[1]+c.y>y+1.7&&b[4]-b[1]<.6&&b[3]-b[0]>2&&b[5]-b[2]>2&&lx>b[0]&&lx<b[3]&&lz>b[2]&&lz<b[5])return true}return false}
export function collide(p,r,h=1.1,self=null,solid=true){ // push p out of walls
  if(solid)for(let it=0;it<2;it++)for(const c of near(p.x,p.z)){const dx=p.x-c.x,dz=p.z-c.z;let lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c,m=false;
    for(const b of c.b){if(c.y+b[4]<=p.y+STEP||c.y+b[1]>=p.y+h)continue;const qx=clamp(lx,b[0],b[3]),qz=clamp(lz,b[2],b[5]);let ex=lx-qx,ez=lz-qz,d=Math.hypot(ex,ez);if(d>=r)continue;
      if(d>1e-4){lx=qx+ex/d*r;lz=qz+ez/d*r}else{const o=[lx-b[0],b[3]-lx,lz-b[2],b[5]-lz],k=o.indexOf(Math.min(...o));if(k===0)lx=b[0]-r;else if(k===1)lx=b[3]+r;else if(k===2)lz=b[2]-r;else lz=b[5]+r}m=true}
    if(m){p.x=c.x+lx*c.c+lz*c.s;p.z=c.z-lx*c.s+lz*c.c}}
  for(const L of self===0?[still.get(Math.floor(p.x/8)*1000+Math.floor(p.z/8))||NONE]:[still.get(Math.floor(p.x/8)*1000+Math.floor(p.z/8))||NONE,blockers])for(const b of L){if(b===self||b.r<=0)continue;const dx=p.x-b.x,dz=p.z-b.z,R=b.r+r;if(dx>R||dx<-R||dz>R||dz<-R)continue;const d=Math.hypot(dx,dz);if(d<R&&d>1e-4&&Math.abs(p.y-(b.y||0))<1.6){p.x=b.x+dx/d*R;p.z=b.z+dz/d*R}}}
export const colAt=(x,z,R)=>[...near(x,z)].map(c=>['box',c.x,c.z,c.b.length]).concat([...(still.get(Math.floor(x/8)*1000+Math.floor(z/8))||NONE),...blockers].filter(b=>Math.hypot(b.x-x,b.z-z)<b.r+R).map(b=>['c',b.x,b.z,b.r]));
export function rayHit(o,d,L){ // camera obstruction
  let t=L;for(let s=.4;s<L;s+=.22){const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(y<hgt(x,z)+.18)return s;if(y<3.4)for(const b of BIG){if(Math.hypot(x-b.x,z-b.z)<b.r+.25)return Math.max(.35,s-.3)}for(const c of near(x,z)){const dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;for(const b of c.b)if(lx>b[0]-.12&&lx<b[3]+.12&&lz>b[2]-.12&&lz<b[5]+.12&&y>c.y+b[1]-.05&&y<c.y+b[4]+.12&&b[4]-b[1]>.5)return Math.max(.35,s-.3)}}return t}
// ---- placement
export const HOMES={},PLACED=[];
/** small things that a hand can lift: half size, weight, what they are made of */
export const UTHA={lota:[.09,.1,.09,.7,'loha'],piyala:[.05,.03,.05,.2,'mitti'],surahi:[.13,.23,.13,1.4,'mitti'],parat:[.24,.045,.24,1.6,'loha'],degcha:[.16,.13,.16,1.8,'loha'],tawa:[.16,.02,.16,1.2,'loha'],chakla:[.14,.045,.14,.9,'lakri'],hawan:[.08,.12,.08,1.6,'loha'],dauri:[.17,.08,.17,1.8,'mitti'],martaban:[.11,.15,.11,1.4,'mitti'],jharoo:[.05,.31,.05,.3,'naram'],baalti:[.14,.14,.14,1.4,'loha'],istri:[.07,.09,.12,2.4,'loha'],chhaani:[.17,.035,.17,.4,'lakri'],thaali:[.14,.02,.14,.6,'loha'],chhaj:[.25,.05,.27,.5,'naram'],peerhi:[.22,.13,.22,1.8,'lakri'],matka:[.2,.22,.2,2.2,'mitti'],laltain:[.07,.13,.07,.6,'loha'],diya:[.05,.03,.05,.1,'mitti'],tokri:[.2,.12,.2,.8,'naram'],tokri_sabzi:[.24,.16,.24,2.4,'naram'],tokri_malta:[.24,.16,.24,2.4,'naram'],tokri_aam:[.24,.16,.24,2.4,'naram'],daanti:[.16,.02,.12,.4,'loha'],silbatta:[.16,.06,.24,4,'patthar'],khurpa:[.14,.03,.05,.4,'loha'],hathora:[.12,.05,.05,1,'loha']};
let ROOM='';
export function put(n,x,z,ry=0,s=1,y=null,tint=null){y=y??(M[n].geos.some(g=>g.userData.mat.startsWith('lm:'))?0:hgt(x,z));const ref=UTHA[n]?[]:null;for(const q of place(n,x,z,ry,s,y,44,tint,ref,ROOM))scene.add(q);if(M[n].col)addCol(M[n].col,x,z,ry,y,s);PLACED.push({n,x,z,ry,y,s,ref});return{x,z,ry,y,w:(lx,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry)]}}
const FP={ghar1:[12.5,12],ghar2:[10.5,10.5],ghar3:[11,10],ghar4:[10.5,10.5],ghar5:[12.5,12],ghar6:[10.5,10.5],ghar7:[11,10],jhonpri:[6.6,5.2],haveli:[14,9],masjid:[8.4,8],hatti:[5.4,4.4],chappar:[10,5],deewar:[5,.3]};
function bld(id,n,x,z,ry,tint){const h=put(n,x,z,ry,1,null,tint);h.n=n;HOMES[id]=h;const f=FP[n],inner=n.startsWith('ghar');if(!inner)occl.push([x,z,f[0],f[1],ry]);else{const e=.4;for(const [a,b,w,d] of[[0,f[1]/2,f[0],e],[0,-f[1]/2,f[0],e],[f[0]/2,0,e,f[1]],[-f[0]/2,0,e,f[1]]]){const p=h.w(a,b);occl.push([p[0],p[1],w,d,ry])}}return h}
const PI=Math.PI,H2=PI/2;
/** each plan: so = where they sleep behind the door, c = the hearth, in = what stands in the rooms [thing,x,z,turn,height], yard = places to sit */
export const PLAN={
 ghar1:{so:[-3.95,-3.5],r:[[-6.2,-5.9,2.3,-2.6]],c:[4.2,3.5],l:[-.7,-4.2],in:[['palang',-5.38,-4.78],['mez',-4.3,-5.52],['tasveer',-5.4,-5.8,0,1.5],['khoonti',-6.05,-3.5,H2,1.75],['kitabein',-6.05,-5.1,H2,1.95],['aina',-5.2,-2.8,PI,1.35],['dari',-3.35,-3.95],['petti',-2.2,-5.36],['sandook',-.72,-5.44],['parchhatti',-1.6,-5.8,0,1.78],['almari',.45,-5.56],['ghari',.45,-5.8,0,1.72],['bharola',1.62,-5.3],['boriyan',1.5,-3.9,-H2],['silai',-1.95,-3.1,PI],['moorha',-1.95,-3.72],['paalna',-.5,-4.15,.1],['chhikka',1.05,-4.6,0,2.86],['pankhi',-5.1,-4.2,1.3,.66],['istri',-.35,-3.2,.4],['tel_diya',.35,-3.15]]},
 ghar2:{so:[-3.36,-3.0],r:[[-5.2,-5.2,1.7,-2.05]],c:[3.9,3.4],l:[-.4,-3.6],in:[['palang',-4.4,-4.04],['tasveer',-4.4,-5.06,0,1.5],['khoonti',-5.06,-2.7,H2,1.75],['kitabein',-5.06,-4.3,H2,1.95],['dari',-2.55,-3.62],['petti',-2.75,-4.62],['sandook',-1.28,-4.7],['parchhatti',-1.88,-5.06,0,1.78],['almari',-.16,-4.8],['ghari',-.16,-5.06,0,1.72],['bharola',1.05,-4.55],['boriyan',.95,-3.05,-H2],['silai',-1.72,-2.52,PI],['moorha',-1.72,-3.14],['aina',-2.5,-2.24,PI,1.4],['chhikka',.5,-3.9,0,2.86],['tel_diya',.2,-2.55],['istri',-.5,-2.6,.4]]},
 ghar3:{so:[-3.7,-2.9],r:[[-5.4,-4.9,.7,-1.9]],c:[3.6,-3.3],l:[-1.4,-3.4],in:[['charpai_khes',-4.82,-3.78],['tasveer',-4.82,-4.82,0,1.4],['khoonti',-5.32,-2.9,H2,1.75],['petti',-2.5,-4.37],['sandook',-1.02,-4.46],['parchhatti',-1.85,-4.82,0,1.78],['bharola',.02,-4.32],['dari',-2.35,-3.1,H2],['almari',.27,-3.2,-H2],['ghari',.52,-3.2,-H2,1.72],['aina',-3.03,-2.1,PI,1.4],['paalna',-.95,-3.35,.2],['moorha',-1.8,-2.5],['chhikka',-.3,-2.8,0,2.86],['tel_diya',-3.3,-4.5]]},
 ghar4:{so:[-.6,-3.0],r:[[-5.2,-5.2,-2.2,1.35],[-2.2,-5.2,5.2,-2]],c:[3.9,3.2],l:[1.2,-3.4],in:[['palang',4.38,-4.04],['tasveer',4.38,-5.06,0,1.5],['mez',3.36,-4.8],['petti',2.2,-4.62],['ghari',2.55,-5.06,0,1.78],['sandook',.62,-4.72],['bharola',-.48,-4.55],['almari',-1.48,-4.8],['parchhatti',-.15,-5.06,0,1.84],['silai',2.0,-2.47,PI],['moorha',2.0,-3.1],['dari',1.0,-3.5,H2],['paalna',3.3,-3.05,H2],['khoonti',5.06,-2.9,-H2,1.75],['kitabein',5.06,-4.3,-H2,1.95],['aina',.68,-2.2,PI,1.4],['chhikka',-1.4,-3.0,0,2.86],
   ['charpai_ajrak',-4.55,-3.98],['charpai_plain',-4.55,-1.6],['hookah',-3.6,-2.6],['moorha',-3.1,-1.7],['moorha',-3.0,-3.3],['mez',-4.75,.6,H2],['radio',-4.75,.6,H2,.625],['chatai',-3.35,-3.7],['tasveer',-5.06,-2.8,H2,1.5],['khoonti',-5.06,-.9,H2,1.7],['surahi',-2.75,.9]]},
 ghar6:{so:[-1.6,-2.9],c:[-4.0,3.4],l:[-2.6,-3.6],y:.3,in:[['palang',-4.4,-4.04],['tasveer',-4.4,-5.06,0,1.5],['petti',-2.7,-4.62],['almari',-.76,-4.82],['ghari',-1.5,-5.06,0,1.8],['dari',-2.5,-3.35,H2],['silai',-3.9,-2.4,PI],['moorha',-3.2,-2.62],['aina',-2.6,-2.1,PI,1.45],['khoonti',-5.06,-2.8,H2,1.8],['kitabein',-5.06,-4.3,H2,1.95],
   ['bharola',4.52,-4.5],['bharola',3.5,-4.5],['boriyan',4.5,-3.1,-H2],['sandook',2.15,-4.72],['parchhatti',.17,-3.5,H2,1.8],['paalna',1.0,-4.55],['chhikka',3.3,-3.2,0,3.1],['dari',2.3,-3.35],['tel_diya',.5,-2.5],['charpai_khes',-3.7,-.95,H2],['gharwanji',4.7,-.9,-H2],['moorha',3.4,-.6],['hamam',3.2,-1.45],['surahi',.55,-1.5]]},
 ghar7:{so:[-3.4,-.7],r:[[-5.4,-4.9,-2.4,2.35],[3.05,-4.9,5.4,-.95],[-2.4,-4.9,3.05,-2.1]],c:[4.1,2.3],l:[-3.7,-1.2],in:[['palang',-4.62,-3.78],['tasveer',-5.32,-3.8,H2,1.5],['sandook',-3.16,-4.45],['dari',-3.65,-1.75],['petti',-4.88,.1,H2],['parchhatti',-2.6,-2.75,-H2,1.8],['bharola',-4.84,1.7],['almari',-2.84,1.25,-H2],['silai',-3.75,1.95,PI],['moorha',-3.75,1.32],['aina',-2.6,.35,-H2,1.4],['khoonti',-5.32,-.7,H2,1.75],['ghari',-5.32,.3,H2,1.8],['chhikka',-3.2,-3.4,0,2.76],
   ['bharola',4.82,-4.3],['boriyan',4.7,-1.75,-H2],['sandook',3.78,-4.46],['chhikka',4.2,-2.8,0,2.32],['charpai_ralli',.1,-3.95,H2],['chakki',2.1,-3.7],['charkha',-1.3,-2.9,.6],['gharwanji',2.3,-4.7],['hamam',-1.95,-4.6]]}};
PLAN.ghar5={...PLAN.ghar1,in:[...PLAN.ghar1.in,['charpai_ajrak',-5.5,-4.35,0,3.27],['mez',-4.3,-5.5,0,3.27],['radio',-4.3,-5.5,0,3.895],['tasveer',-5.3,-5.83,0,4.75],['chatai',-3.95,-3.9,0,3.27],['moorha',-2.9,-3.2,0,3.27],['khoonti',-6.08,-3.6,H2,5.0],['surahi',-2.4,-5.5,0,3.27]]};
/** kitchen things round a hearth, all of them can be picked up */
const RASOI=[['tawa',.62,.42,.5],['chakla',-.58,.5,.3],['parat',-.5,.98],['degcha',.72,-.12],['thaali',.12,1.02,1],['dauri',-.95,.42],['hawan',.98,.3],['martaban',.92,-.45],['chhaani',-.98,.92],['piyala',.46,.86],['piyala',.58,.98]];
export const LAMPS=[],EYE={v:0};
// id, model, x, z, turn, colour of the plaster (whitewash, neel, pink, bare mud)
export const BASTI=[['b1','ghar7',-19,38.7,0,'1.12,1.02,.86'],['b2','ghar4',-5,39,0,'.86,1.02,1.16'],['b3','jhonpri',6.8,38.6,PI/2,null],['b4','ghar6',29.6,38.4,0,'1.18,.96,.88'],['b5','ghar3',43.4,37.4,0,'.98,1.06,.9'],
 ['b6','ghar6',52,-18.6,0,'1.2,1.14,1.02'],['b7','ghar5',104,-22,0,'1.0,.92,.8'],['b8','ghar3',119,-22.5,0,'.9,1.06,1.12'],['b9','ghar4',72.2,22.4,PI,'1.16,1.08,.84'],
 ['b10','ghar5',-46,-20.4,PI/2,'1.14,1.1,1.02'],['b11','ghar7',-58.6,-12.4,PI/2,'1.14,.94,.9'],['b12','ghar6',-24.5,-28.6,0,'.9,1.0,.92'],
 ['c1','ghar4',2,107,PI/2,'1.1,1,.9'],['c2','ghar3',1,121,PI/2,'.92,1.04,1.1'],['c3','ghar5',28,107,-PI/2,null],['c4','ghar7',28,121,-PI/2,'1.2,1.12,1'],['c5','jhonpri',42,113,-PI/2,null],
 ['d1','ghar1',-134,-24,PI/2,null],['d2','ghar7',-131,-9,PI/2,'1.15,1.1,1'],['d3','ghar6',-133,58,PI/2,'1.1,.95,.9'],['d4','ghar5',142,-13,-PI/2,null],['d5','ghar4',140,-29,-PI/2,'.9,1,1.1'],['d6','ghar6',142,46,-PI/2,'1.15,1.1,1'],['d7','ghar5',-56,122,PI,null],['d8','ghar7',-30,-118,0,'1.1,1,.9'],['d9','ghar4',62,-128,0,null]];
/** 1.0.6: two more mohallas and houses in the gaps, so that the village looks lived in from every side */
const N0=BASTI.length;BASTI.push(['b13','ghar4',118,86,PI,'1.12,1.0,.84'],['b14','ghar6',49.5,-32,-PI/2,'1.0,1.08,1.14'],['b15','ghar4',66,-28.5,-PI/2,'1.18,1.04,.9'],['b16','ghar7',134.5,66,-PI/2,'.9,1.04,1.1'],['b17','ghar6',66.5,45.5,-PI/2,'1.16,1.1,.96'],['b18','ghar4',68.5,59,-PI/2,'1.06,.98,.84'],['b19','ghar7',68.5,71,-PI/2,'.92,1.06,.94'],['b20','ghar4',-36,-35.6,0,'1.1,1.06,1'],['b21','ghar3',-47,25,PI,'1.14,1.02,.86'],['b22','jhonpri',-48.5,42,PI/2,null],
 ['e1','ghar4',119,18.5,PI,'1.12,1.06,.92'],['e2','ghar6',132,18.5,PI,'.9,1.02,1.14'],['e3','ghar5',119,33,0,'1.16,1.1,1'],['e4','ghar3',133,33,0,'1.1,.98,.86'],['e5','ghar7',119,48,-PI/2,'1.0,1.08,.92'],
 ['e6','ghar6',-50,101.5,PI,'1.14,1.0,.86'],['e7','ghar4',-36,102,PI,'.94,1.04,1.12'],['e8','ghar7',-76,102,PI,'1.12,1.08,1'],['e9','jhonpri',-22,103,PI,null],
 ['e10','ghar4',88,84,PI,'1.1,1.02,.88'],['e11','ghar6',102,84,PI,'1.18,1.12,1.02']);
export const GHAR=BASTI.map(b=>b[0]).filter(i=>i[0]==='b');
/** what stands in and before each of those houses */
function basti(at,yard,R,LS=BASTI.slice(0,N0)){const pk=a=>a[Math.floor(R()*a.length)];for(const b of LS){const [id,n]=b,h=HOMES[id];const big=n==='ghar1'||n==='ghar5',hut=n==='jhonpri';
   if(hut){at(h,'charpai_khes',-1.4,3.9,PI/2);at(h,'lakri',4.2,.3,PI/2);at(h,'matka',2.6,2.8,0,1,.14);at(h,'chulha',1.9,4.6,.3);const p=h.w(1.9,4.6);PTS.fires.push([p[0],.2,p[1],1]);continue}
   if(n==='ghar4'||n==='ghar6'||n==='ghar7'){at(h,'lakri',n==='ghar7'?2.4:n==='ghar6'?4.7:4.8,n==='ghar7'?4.2:n==='ghar6'?1.8:-.0,PI/2,.75);at(h,pk(['charpai_ajrak','charpai_ralli','charpai_khes']),n==='ghar7'?-1.2:n==='ghar6'?1.4:.6,n==='ghar7'?2.2:2.0,n==='ghar7'?0:PI/2+.1);if(n==='ghar4')at(h,'gharwanji',-1.75,-1.3,PI/2,1,.16)}else if(n==='ghar3'){at(h,'gharwanji',4.9,-1.6,PI/2);at(h,pk(['charpai_ajrak','charpai_ralli']),-3.4,1.6,.5);at(h,'peerhi',2.6,-2.6)}else yard(h,big?1:2);
   const c=PLAN[n].c;at(h,'chulha',c[0],c[1],pk([.3,-.6,0]));const p=h.w(...c);PTS.fires.push([p[0],.2,p[1],1]);
   at(h,pk(['tokri_sabzi','tokri_malta','tokri_aam']),c[0]+(c[0]<0?1.25:-1.2),c[1]-.9);at(h,pk(['chakki','silbatta','okhli']),big?-.6:n==='ghar6'?-1.6:-1.0,big?4.4:n==='ghar7'?.6:3.6,R()*3);if(R()<.6&&n!=='ghar6'&&n!=='ghar7')at(h,'darba',big?-4.9:-3.9,big?4.9:3.9,0);if(R()<.5&&(big||n==='ghar2'||n==='ghar3'))at(h,'charkha',.4,1.9,R()*2);
   // before the door: a cot for the evening, firewood, a trough, dung cakes drying on the wall
   const f=big?6:n==='ghar3'||n==='ghar7'?5:5.25;const s=R()<.5?1:-1;at(h,pk(['charpai_plain','charpai','charpai_khes']),s*3.2,f+1.25,R()*.2-.1);at(h,pk(id==='b11'?['lakri','upla']:['lakri','parali','upla','khurli']),-s*(big?4.6:3.9),f+(id==='b11'?.72:1.3),PI/2,.7);if(R()<.7)at(h,'matka',s*1.5,f+.5,R()*3)}}
const TREES=[];
export const tree=(k,x,z,s=1,r=Math.random()*6)=>{for(const id in HOMES){const h=HOMES[id],q=FP[h.n],c=Math.cos(h.ry),e=Math.sin(h.ry),dx=x-h.x,dz=z-h.z;if(Math.abs(dx*c-dz*e)<q[0]/2+.9&&Math.abs(dx*e+dz*c)<q[1]/2+.9)return}TREES.push({k,x,z,s,r,y:hgt(x,z)-.05});occr.push([x,z,k==='bohar'?3.4:1.7*s,k==='bohar'?.5:.4]);if(k!=='kela')blockers.push({x,z,r:k==='bohar'?1.25:.26*s,y:0})};
const PTD=11;
export const lamp=(x,y,z,k)=>{const v=V3(x,y,z);v.k=k;LAMPS.push(v)};
export const PTS={};
export function layout(more){
  const R=rng(7);for(const n of['well','rahat_base'])M[n].geos=M[n].geos.filter(g=>!(n==='well'?['cloth','metal','water']:['water']).includes(g.userData.mat));for(const g of M.well.geos)if(g.userData.mat==='brick'){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++)if(n.getY(i)>.55){const a=Math.atan2(p.getX(i),p.getZ(i)),r=Math.hypot(p.getX(i),p.getZ(i));if(r<1.3)u.setXY(i,p.getX(i)*.62,p.getZ(i)*.62)}}
  bld('home','ghar1',-19,25,PI);bld('g2','ghar2',0,25.5,PI);bld('g3','ghar3',28,25,PI);bld('g4','ghar1',37,-8.5,-PI/2);bld('g5','ghar2',35,-25,-PI/2);bld('jh','jhonpri',46,24,PI);bld('jh2','jhonpri',-46,-6,PI/2);
  bld('haveli','haveli',0,-23,0);bld('masjid','masjid',-28,-13,PI/2);bld('hatti','hatti',16,-15.5,-.5);bld('chappar','chappar',-40,24,PI/2);
  // the mohallas around: every wall in the colour its own family gave it
  for(const [id,n,x,z,r,t] of BASTI)bld(id,n,x,z,r,t);
  for(const [x,z,r] of[[-8.2,31.5,0],[8.5,31.5,0],[-12,-28,.1],[12,-26,-.05]])bld('d'+x,'deewar',x,z,r);
  for(const id in HOMES){const h=HOMES[id];for(const l of (M[h.n]||{}).lights||[]){const p=h.w(l[0],l[2]);place('laltain',p[0],p[1],0,1,l[1]-.35);lamp(p[0],l[1]-.2,p[1])}}
  const at=(h,n,lx,lz,r=0,s=1,y=0)=>{const p=h.w(lx,lz);return put(n,p[0],p[1],h.ry+r,s,y)};
  // ghar interiors & courtyards
  const yard=(h,k)=>{const big=k===1,L=big?0:-.9;
    at(h,'gharwanji',big?-5.55:-4.6,1.3,PI/2);at(h,'charpai_khes',big?-2.6:-2.2,2.6,.2);at(h,'lakri',big?5.2:4.3,-1.4,PI/2,.8);
    if(h.n!=='ghar5')at(h,'charpai_ajrak',big?-3.2:-2.8,big?-4.2:-3.7,PI/2,1,3.27);if(big)at(h,'mirch',.9,-3.9,0,1,3.28)};
  yard(HOMES.home,1);yard(HOMES.g4,1);yard(HOMES.g2,2);yard(HOMES.g5,2);
  // the rooms: nothing a family needed is missing
  for(const id in HOMES){const h=HOMES[id],p=PLAN[h.n];if(!p)continue;const far=id[0]==='d'||id[0]==='e',Y=p.y||0;ROOM=id;for(const [n,x,z,r=0,y=0] of p.in)at(h,n,x,z,r,1,y+(y<3.2?Y:0));at(h,'laltain',p.l[0]+.3,p.l[1]+.9,0,1,Y);{const q=h.w(...p.l);lamp(q[0],1.7+Y,q[1])}
    ROOM='';if(id==='home'){for(const [n,x,z,r=0] of[['tawa',4.75,3.75,.5],['chakla',4.15,4.1,.3],['parat',4.0,5.0],['degcha',5.35,3.45],['thaali',3.7,4.55,1],['dauri',3.35,5.2],['hawan',5.75,3.4],['martaban',5.9,2.9],['chhaani',3.2,4.7],['piyala',4.3,5.35]])at(h,n,x,z,r,1,x>4.9&&z>3.7?.35:0)}else if(!far)for(const [n,x,z,r=0] of RASOI)at(h,n,p.c[0]+x*.95,p.c[1]+z*.95,r);
    const v=h.n==='ghar4'?[4.6,-1.3,.16]:h.n==='ghar6'?[-4.6,.75,0]:h.n==='ghar7'?[2.3,-1.7,0]:h.n==='ghar3'?[-5,-1.4,.16]:h.n==='ghar2'?[-4.7,-1.6,.16]:[-5.75,-1.9,.16];at(h,'baalti',v[0],v[1],.6,1,v[2]);at(h,'jharoo',v[0]+.42,v[1]-.1,0,1,v[2]);if(h.n!=='ghar6'&&h.n!=='ghar7'&&!far)at(h,'hamam',v[0]+(h.n==='ghar4'?-.8:.95),v[1]-.1,0,1,v[2])}
  // floors of the rooms: beaten, plastered earth
  {const P=[],U=[],C=[],I=[];for(const id in HOMES){const h=HOMES[id],p=PLAN[h.n];for(const [x0,z0,x1,z1] of p&&p.r||[]){const nx=Math.ceil((x1-x0)/.5),nz=Math.ceil((z1-z0)/.5),o=P.length/3;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=lerp(x0,x1,i/nx),z=lerp(z0,z1,j/nz),q=h.w(x,z),e=Math.min(x-x0,x1-x,z-z0,z1-z);P.push(q[0],hgt(q[0],q[1])+.022,q[1]);U.push(x*.42,z*.42);const c=.55+.30*ss(0,.8,e);C.push(c,c*.97,c*.92);if(i<nx&&j<nz){const a=o+j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const q=new THREE.Mesh(g,mats.mud);q.receiveShadow=true;q.matrixAutoUpdate=false;scene.add(q)}
  const hm=HOMES.home;at(hm,'chulha',5.5,4.6,-PI/2,1,.35);at(hm,'tandoor',4.6,2.1);at(hm,'peerhi',4.55,4.55,0,1,.0);at(hm,'chakki',-.6,4.9);at(hm,'darba',-4.9,4.9,0);at(hm,'madhani',.9,-1.6,0,1,.16);at(hm,'rassi',-1.8,.75,.04,.85);
  let p=hm.w(5.5,4.6);PTS.fires=[[p[0],.55,p[1],1]];
  const g2=HOMES.g2;at(g2,'chulha',3.9,3.4,-.6);p=g2.w(3.9,3.4);PTS.fires.push([p[0],.2,p[1],1]);at(g2,'tokri_sabzi',2.9,2.4);at(g2,'charpai',-3.2,1.1,PI/2);
  const g3=HOMES.g3;at(g3,'chulha',3.6,-3.3,0);p=g3.w(3.6,-3.3);PTS.fires.push([p[0],.2,p[1],1]);at(g3,'gharwanji',4.9,-1.6,PI/2);at(g3,'charpai_ajrak',-3.4,1.6,.5);at(g3,'tokri_malta',1.6,1.8);at(g3,'peerhi',2.6,-2.6);
  at(HOMES.g4,'chulha',4.2,3.5,.3);p=HOMES.g4.w(4.2,3.5);PTS.fires.push([p[0],.2,p[1],1]);at(HOMES.g4,'charpai',1,3.4,1.3);basti(at,yard,R);basti(at,yard,rng(77),BASTI.slice(N0));
  at(HOMES.jh,'charpai_khes',-1.4,3.9,PI/2);at(HOMES.jh,'lakri',4.2,.3,PI/2);at(HOMES.jh2,'charpai_ralli',1.2,4.2,PI/2);at(HOMES.jh2,'matka',2.6,2.8,0,1,.14);
  // chowk under the bohar
  tree('bohar',0,0,1.18,.4+PI);BIG.push(blockers[blockers.length-1]);
  PTS.manji=[[4.6,1.6,-.45,'charpai_khes'],[2.0,5.0,.95,'charpai_plain'],[-3.2,4.4,-.75,'charpai_ajrak'],[4.4,-2.6,.5,'charpai']];
  for(const [x,z,r,n] of PTS.manji)put(n,x,z,r);
  put('hookah',3.15,3.35,2.2);put('chai',4.55,1.95,.4,1,.40);put('radio',-3.55,4.0,.5,1,.41);
  // well (women's corner), washing, kela grove
  PTS.well=[-13,3.2];put('well',-13,3.2,.4);put('matka',-10.9,4.6);put('matka',-10.6,2.6,1,.9);put('patthar',-15.2,5.2,1,1.5,-.12);put('rassi',-17.5,-.6,1.2);
  for(const [x,z] of[[-17.6,5.6],[-18.6,7.2],[-9.6,-2.2],[-30.4,22.5],[41,17.5]])tree('kela',x,z,1.25);
  put('nalka',9.2,9.0,PI);
  // hatti surroundings
  p=HOMES.hatti.w(1.9,3.7);put('charpai_plain',p[0],p[1],-.5+PI/2);p=HOMES.hatti.w(-1.6,3.2);put('tokri_aam',p[0],p[1]);p=HOMES.hatti.w(-2.3,2.6);put('tokri_malta',p[0],p[1]);
  // cattle yard
  const ch=HOMES.chappar;at(ch,'khurli',-2.6,-1.2);at(ch,'khurli',2.4,-1.2);put('parali',-49,33,0);put('parali',-45,37,1,.8);put('upla',-32,31,0);put('upla',-33.8,29.6,1,.8);put('lakri',-30.5,17,0);
  for(const [h,lx,n] of[[HOMES.g2,3.2,1],[HOMES.g3,-4.2,1]]){}
  for(const [x,z,r,y] of[[-8.7,31.33,PI,.25],[8,31.33,PI,.25]])put('upla_wall',x,z,r,1,y);
  // fences & garden
  PTS.garden={x0:-37,x1:-22.5,z0:-3.5,z1:7};for(let x=-36;x<-23;x+=2.05){put('baar',x,7.2,0);if(Math.abs(x+29.8)>1.2)put('baar',x,-3.8,0)}for(let z=-2.6;z<7;z+=2.05){put('baar',-37.2,z,PI/2);if(z>1.8||z<-.8)put('baar',-22.4,z,PI/2)}
  // canal
  for(const b of BRIDGES)put('pul',b,canalZ(b),0,1,0);put('patthar',8,-37.5,0,2,-.2);put('patthar',20.5,-38,1,1.6,-.2);
  // rahat
  PTS.rahat=[-44,42];put('rahat_base',-44,42,0);put('gaari',26,4.8,.5);for(const sd of[1,-1]){const c=Math.cos(.5),s=Math.sin(.5);const w=[26+sd*.95*c-.3*s,4.8-sd*.95*s-.3*c];place('gaari_wheel',w[0],w[1],.5,1,.74)}
  addCol([[-.8,0,-1.7,.8,1.6,1.1]],26,4.8,.5);
  put('parali',58,-34,0,.9);put('parali',69,33.5,2,.95);put('parali',52,34,0,.7);put('seerhi',13.4,-26.3,PI*.03,1.05);
  put('jhanda',-19.5,-19.5,.6);
  // trees
  tree('sheesham',9.5,-3.5,1.15);tree('aam',-8.5,14.4,.0+1.05);tree('sheesham2',22,15.8,1.2);tree('aam2',-23,2.2,1.15);tree('sheesham',-31,31.5,1.2);tree('aam',39,2.4,1.1);tree('sheesham2',56,18,1.2);tree('aam2',9.3,20.5,.95);tree('sheesham',-9,-13,1.05);
  tree('khajoor',-20.5,-6.2,1.1);tree('khajoor2',-22,-20.5,1.05);tree('khajoor',-36,-20,1.2);tree('khajoor2',21.8,-20,1);tree('khajoor',62,-8,1.1);tree('khajoor2',63.5,-4,1.);tree('khajoor',-52,14.8,1.1);tree('malta',-36,9.7,1);tree('malta',22.6,33,1);
  for(let x=-120;x<=124;x+=8.5){if(Math.abs(x-ROADX)<7)continue;const k=R();if(k<.8){const a=[k<.32?'sheesham':k<.55?'sheesham2':'khajoor'+(k<.68?'':'2'),x+R()*4,canalZ(x)+(R()<.5?-1:1)*(7.3+R()*2.5),1+R()*.4,R()*6];if(Math.abs(a[1]-92)>4)tree(...a)}}
  for(let z=48;z<125;z+=10)for(const s of[-1,1])if(R()<.8)tree(R()<.5?'sheesham':'sheesham2',ROADX+s*4.2,z+R()*4,1+R()*.35,R()*6);
  PTS.baagh=[];for(let i=0;i<6;i++)for(let j=0;j<5;j++){const x=27+i*7.4+R()*1.6,z=-59-j*7.2+R()*1.6;const m=(i+j)%4===3;tree(m?'malta':R()<.5?'aam':'aam2',x,z,m?1.05:1.05+R()*.3,R()*6);PTS.baagh.push([x,z])}
  for(let i=0;i<115;i++){const a=R()*6.28,r=128+R()*130;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x-ROADX)<6||Math.abs(z-canalZ(x))<5||rc(x,z,64,120,-106,12)<0)continue;TREES.push({k:['sheesham','aam','sheesham2','aam2','khajoor'][Math.floor(R()*5)],x,z,s:1.1+R()*.8,r:R()*6,y:hgt(x,z)-.1})}
  {const q=rng(41);for(let c=0;c<46;c++){const a=q()*6.28,r=165+q()*150,X=Math.cos(a)*r,Z=Math.sin(a)*r,n=4+Math.floor(q()*9),L=8+q()*26,b=q()*3.1,k=['aam','sheesham','aam2','sheesham2'][Math.floor(q()*4)];for(let i=0;i<n;i++){const u=(i/n-.5)*L+q()*3,v=(q()-.5)*7,x=X+Math.cos(b)*u-Math.sin(b)*v,z=Z+Math.sin(b)*u+Math.cos(b)*v;if(Math.abs(x-ROADX)<7||Math.abs(z-canalZ(x))<6||Math.hypot(x,z)<150)continue;TREES.push({k:q()<.8?k:'khajoor',x,z,s:1.0+q()*.9,r:q()*6,y:hgt(x,z)-.1})}}}
  for(const f of FIELDS)for(const [x,z] of[[f.x0-1.5,f.z0-1.5],[f.x1+1.5,f.z1+1.5]])if(Math.abs(x-ROADX)>4&&R()<.8)tree(R()<.5?'sheesham':'sheesham2',x,z,1.1,R()*6);
  for(const p of [[4,2],[-13,3.2]])occr.push([p[0],p[1],3,.12]);
  if(more)more();
  buildSplat();terrain();
}
export const flush=()=>flushStatic(scene);
export {place};
// ---- trees with impostor LOD
const TL={};let impMesh;
export const PHAL='kinnow nimbu chakotra amrood anaar jamun seb nashpati aaroo aloobukhara khubani litchi loquat ber shehtoot cheeku sharifa injeer cherry falsa imli papita nariyal'.split(' ');
const KIND=['sheesham','sheesham2','aam','aam2','malta','khajoor','khajoor2','bohar',...PHAL],KX=8,KY=4;// impostor sheet
export function buildTrees(ren){
  const C=S.q==='low'?192:256;const rt=new THREE.WebGLRenderTarget(C*KX,C*KY,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x9a9a80,2.6));const d=new THREE.DirectionalLight(0xffffff,1.2);d.position.set(.3,1,.6);sc.add(d);const pc=ren.getClearColor(new THREE.Color()),pa=ren.getClearAlpha(),tm=ren.toneMapping;ren.toneMapping=THREE.NoToneMapping;
  ren.setRenderTarget(rt);ren.setClearColor(0x2c3d16,0);ren.clear();ren.autoClear=false;const sd=ren.shadowMap.enabled;ren.shadowMap.enabled=false;const wd=G.uWind.value;G.uWind.value=0;const su=G.uSunCol.value.clone();G.uSunCol.value.setRGB(0,0,0);
  const info=[];KIND.forEach((k,i)=>{const g=inst(k);const b=new THREE.Box3().setFromObject(g),h=b.max.y,w=Math.max(-b.min.x,b.max.x,-b.min.z,b.max.z)*2,s=Math.max(h,w);info.push([s]);const c=new THREE.OrthographicCamera(-s/2,s/2,s,0,-30,30);c.position.set(0,0,0);c.updateMatrixWorld();sc.add(g);rt.viewport.set((i%KX)*C,Math.floor(i/KX)*C,C,C);rt.scissor.set((i%KX)*C,Math.floor(i/KX)*C,C,C);rt.scissorTest=true;ren.setRenderTarget(rt);ren.render(sc,c);sc.remove(g)});
  rt.scissorTest=false;rt.viewport.set(0,0,C*KX,C*KY);ren.setRenderTarget(null);ren.autoClear=true;ren.setClearColor(pc,pa);ren.toneMapping=tm;ren.shadowMap.enabled=sd;G.uWind.value=wd;G.uSunCol.value.copy(su);
  // full trees
  for(const k of[...KIND,'kela']){const L=TREES.filter(t=>t.k===k);TL[k]=M[k].geos.map(g=>{const q=new THREE.InstancedMesh(g,mats[g.userData.mat],Math.min(L.length,k==='bohar'?1:40));q.count=0;q.frustumCulled=false;q.castShadow=S.Q.treeCast||k==='bohar';q.receiveShadow=g.userData.mat==='bark'||k==='bohar';scene.add(q);return q})}
  // impostors: camera facing (cylindrical)
  const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);const m=patch(new THREE.MeshLambertMaterial({map:rt.texture,alphaTest:.4}),'imp',{vsPre:'attribute vec4 aI;varying vec2 vI;',vs:`
     vec3 ip_=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 tc=normalize(vec3(cameraPosition.x-ip_.x,0.,cameraPosition.z-ip_.z)+1e-4);float s_=aI.z;transformed=(vec3(tc.z,0.,-tc.x)*position.x+vec3(0.,position.y,0.))*s_;vI=aI.xy+uv*vec2(${1/KX},${1/KY})*.992+.001;`,fsPre:'varying vec2 vI;',repl:[['#include <map_fragment>','vec4 q_=texture2D(map,vI);float ra_=q_.a;q_.a*=1.35+min(2.4,length(vWPos-cameraPosition)*.011);q_.rgb/=max(ra_,.35);diffuseColor=q_;diffuseColor.rgb*=.92;'],['#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(.1,1.,.1));',1],['#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*objectNormal;',1]]});
  impMesh=new THREE.InstancedMesh(g,m,TREES.length);impMesh.frustumCulled=false;const a=new THREE.InstancedBufferAttribute(new Float32Array(TREES.length*4),4);g.setAttribute('aI',a);impMesh.userData={a,info};scene.add(impMesh);
  for(const t of TREES)t.m=new THREE.Matrix4().compose(V3(t.x,t.y,t.z),new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),t.r),V3(t.s,t.s,t.s));
}
let treeT=0;const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sp=new THREE.Sphere();
export function updTrees(cam,dt){treeT-=dt;if(treeT>0)return;treeT=.12;
  _pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);
  const cnt={};let im=0;const {a,info}=impMesh.userData;for(const k in TL)cnt[k]=0;
  for(const t of TREES)t.d=Math.hypot(t.x-cam.position.x,t.z-cam.position.z);
  const R=S.Q.treeN;
  for(const t of TREES){const big=t.k==='bohar';_sp.center.set(t.x,3*t.s,t.z);_sp.radius=big?10:5*t.s;const vis=_fr.intersectsSphere(_sp);if(!vis&&t.d>S.Q.shR*.7+4)continue;
    if(t.d<(big?95:R)||t.k==='kela'){if(t.d>70&&!big)continue;const L=TL[t.k],i=cnt[t.k];if(i>=L[0].instanceMatrix.count)continue;for(const q of L)q.setMatrixAt(i,t.m);cnt[t.k]++}
    else if(vis){const k=KIND.indexOf(t.k);impMesh.setMatrixAt(im,t.m);a.setXYZW(im,(k%KX)/KX,Math.floor(k/KX)/KY,info[k][0],0);im++}}
  for(const k in TL)for(const q of TL[k]){q.count=cnt[k];q.instanceMatrix.needsUpdate=true;q.visible=cnt[k]>0}impMesh.count=im;impMesh.instanceMatrix.needsUpdate=true;a.needsUpdate=true}
export {TREES};
// ---- grass that follows the player
export function buildGrass(){
  const N=S.Q.grass,R=S.Q.grassR,r=rng(3);const b=new THREE.PlaneGeometry(1,1);b.translate(0,.5,0);const b2=b.clone();b2.rotateY(PI/2);
  const P=new Float32Array([...b.attributes.position.array,...b2.attributes.position.array]),U=new Float32Array([...b.attributes.uv.array,...b2.attributes.uv.array]);const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(P.length).map((_,i)=>i%3===1?1:0),3));g.setIndex([0,2,1,2,3,1,4,6,5,6,7,5]);
  const o=new Float32Array(N*4);for(let i=0;i<N;i++){o[i*4]=r()*2*R;o[i*4+1]=r()*2*R;o[i*4+2]=.5+r()*.8;o[i*4+3]=r()*6.28}g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,4));g.instanceCount=N;
  const m=patch(new THREE.MeshLambertMaterial({map:tex.ghaas,alphaTest:.38,side:THREE.DoubleSide}),'grass'+R,{vsPre:`attribute vec4 aO;varying vec4 vG;uniform sampler2D uSplat,uHeight,uNoise;`,vs:`
    vec2 c_=uPl.xz;vec2 p_=mod(aO.xy-c_+${R}.,${2*R}.)-${R}.+c_;float d_=length(p_-c_);vec2 su=p_/${SZ}.+.5;vec4 sp=texture2D(uSplat,su);vec3 nz=texture2D(uNoise,p_*.021).rgb,nf=texture2D(uNoise,p_*.17).rgb;
    float gm=1.-smoothstep(.22,.42,max(sp.r+(nf.r-.5)*.5+(nz.g-.5)*.3,sp.g*1.4));float hy=texture2D(uHeight,su).r;gm*=smoothstep(-.25,.12,hy);
    float sc=aO.z*gm*(1.-smoothstep(${(R*.72).toFixed(1)},${R}.,d_))*(.45+1.*nz.r);float ca=cos(aO.w),sa=sin(aO.w);vec3 q=position*vec3(.85,.52,.85)*sc;q=vec3(q.x*ca+q.z*sa,q.y,-q.x*sa+q.z*ca);
    float hh=uv.y*uv.y;q.x+=hh*sc*(.10*sin(uTime*1.6+p_.x*.4+p_.y*.3)+.04*sin(uTime*3.7+p_.x*2.))*uWind;vec2 dp=p_-c_;q.xz+=dp/max(d_,.05)*(1.-smoothstep(.2,.8,d_))*hh*.3;
    transformed=q+vec3(p_.x,hy-.02,p_.y);vG=vec4(nz,uv.y);`,fsPre:'varying vec4 vG;',fs:`diffuseColor.rgb*=mix(vec3(.80,.90,.66),vec3(1.28,1.12,.82),vG.r)*mix(.5,1.15,vG.a);`+'diffuseColor.rgb*=mix(1.,.62,uWet);',repl:[['#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'],['#include <lights_fragment_end>','#include <lights_fragment_end>\n{float b_=pow(max(dot(-normalize(vViewPosition),(viewMatrix*vec4(uSun,0.)).xyz),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*uSunCol*(b_*.35+.06)*vG.a;}']]});
  const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.receiveShadow=true;scene.add(q);S.grass=q}
// ---- crops in chunks
export const crops=[];
export function buildCrops(){const r=rng(5),pl=[new THREE.PlaneGeometry(1,1),0];pl[0].translate(0,.5,0);
  const chunk=(k,list,far)=>{const g=pl[0].clone();const n=list.length;const q=new THREE.InstancedMesh(g,mats[k],n),c=new Float32Array(n*4),mx=new THREE.Matrix4(),qu=new THREE.Quaternion(),up=V3(0,1,0);let bx=new THREE.Box3();
    list.forEach((e,i)=>{qu.setFromAxisAngle(up,e.r);mx.compose(V3(e.x,hgt(e.x,e.z)-.03,e.z),qu,V3(e.w,e.h,1));q.setMatrixAt(i,mx);c.set(e.c,i*4);bx.expandByPoint(V3(e.x,0,e.z));bx.expandByPoint(V3(e.x,e.h,e.z))});
    if(k==='phool'){const u=g.attributes.uv;}
    g.setAttribute('aC',new THREE.InstancedBufferAttribute(c,4));q.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());q.boundingSphere.radius+=1;q.receiveShadow=k!=='ganna';q.castShadow=false;scene.add(q);const o={q,k,list,n,c:q.boundingSphere.center.clone(),r:q.boundingSphere.radius};crops.push(o);return o};
  for(const f of FIELDS){const C=11,dx=f.k==='ganna'?1.15:.72,dz=f.k==='ganna'?1.0:.62,D=S.Q.crop;
    for(let X=f.x0;X<f.x1;X+=C)for(let Z=f.z0;Z<f.z1;Z+=C){const L=[];for(let x=X;x<Math.min(X+C,f.x1);x+=dx)for(let z=Z;z<Math.min(Z+C,f.z1);z+=dz){if(r()>D)continue;const v=.85+r()*.3,t=noise2(x*.08,z*.08);L.push({x:x+r()*.3,z:z+r()*.3,r:(r()-.5)*1.1+(r()<.35?PI/2:0),w:f.k==='ganna'?2.3:1.18,h:f.s*(f.k==='ganna'?1.65:.94)*v,c:f.k==='wheat'?[1.05+t*.1,.98+t*.12,.9]:[v*1.02,v*1.02,v,1]})}
      for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}if(L.length)chunk(f.k,L)}}
  // flowers: 4 kinds from atlas => separate uv quads
  const base=pl[0];const FL=[[],[],[],[]];const g=PTS.garden;for(let x=g.x0+1;x<g.x1-.5;x+=1.05)for(let z=g.z0+1;z<g.z1-.5;z+=1.15){if(Math.abs(z-1.4)<.8||Math.abs(x+29.7)<.8)continue;const k=Math.floor((x-g.x0)/3.7)%4;FL[[0,1,3,2][k]].push([x+r()*.3,z+r()*.3,k===3?1.25:.72])}
  const spots=[[-6,-17,2.5],[6,-17,2.5],[-24,17.5,2],[-13.5,17.4,2],[5.6,18.6,1.5],[22,19,2],[33,18.5,1.6],[42,-1,2],[-21,-17,2],[30,-17,1.5],[50,19.6,1.6],[-41,-2,2],[17.6,-37,2],[10,-36,2.4],[30,-55,5],[45,-54,6]];
  for(const [x,z,R] of spots)for(let i=0;i<R*8;i++){const a=r()*6.28,q=Math.sqrt(r())*R;FL[Math.floor(r()*4)].push([x+Math.cos(a)*q,z+Math.sin(a)*q,(.38+r()*.3)])}
  FL.forEach((L,k)=>{const cells=new Map();for(const e of L){const key=Math.floor(e[0]/26)+','+Math.floor(e[1]/26);if(!cells.has(key))cells.set(key,[]);const h=k===2?e[2]*1.25:e[2];for(const rr of[0,PI/2])cells.get(key).push({x:e[0],z:e[1],r:rr+r()*.5,w:h,h,c:[1,1,1,1]})}
    for(const l of cells.values()){const o=chunk('phool',l);const u=o.q.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(k%2)*.5+u.getX(i)*.498+.001,(k<2?.5:0)+u.getY(i)*.495+.002)}})}
export function updCrops(cam){for(const o of crops){const d=Math.hypot(o.c.x-cam.x,o.c.z-cam.z)-o.r;o.q.visible=d<(o.k==='phool'?70:230);if(o.q.visible)o.q.count=Math.max(1,Math.floor(o.n*(o.cutN||1)*clamp(1.25-d/75,.26,1)))}}
export function nearCrop(x,z,R){let b=null,d=R;for(const o of crops)if(o.k==='wheat'&&Math.hypot(o.c.x-x,o.c.z-z)<o.r+d)for(const e of o.list)if(!e.cut){const q=Math.hypot(e.x-x,e.z-z);if(q<d){d=q;b=e}}return b&&[b.x,b.z,d]}
export function cutCrop(x,z,R){let n=0;const mx=new THREE.Matrix4().makeScale(0,0,0);for(const o of crops)if(o.k==='wheat'&&Math.hypot(o.c.x-x,o.c.z-z)<o.r+R){o.list.forEach((e,i)=>{if(!e.cut&&Math.hypot(e.x-x,e.z-z)<R){e.cut=1;o.q.setMatrixAt(i,mx);n++}});o.q.instanceMatrix.needsUpdate=true}return n}
// ---- water
export function buildWater(){const g=new THREE.PlaneGeometry(700,9,140,1);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)*.5+canalZ(x))}
  const m=new THREE.ShaderMaterial({transparent:true,uniforms:{uTime:G.uTime,uSun:G.uSun,uSunCol:G.uSunCol,uNoise:G.uNoise,uSkyT:{value:new THREE.Color()},uSkyH:{value:new THREE.Color()},uFog:{value:new THREE.Color()},uFogD:{value:.006},uWet:G.uWet},vertexShader:'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
   fragmentShader:`varying vec3 vW;uniform float uTime,uFogD,uWet;uniform vec3 uSun,uSunCol,uSkyT,uSkyH,uFog;uniform sampler2D uNoise;void main(){vec2 p=vW.xz;vec2 f=vec2(uTime*.05,0.);
    vec3 a=texture2D(uNoise,p*.11+f*.9).rgb,b=texture2D(uNoise,p*.27+f*1.6+.4).rgb,c=texture2D(uNoise,p*.7+vec2(uTime*.1,uTime*.06)).rgb;vec3 n=normalize(vec3((a.r-.5)*.35+(b.g-.5)*.30+(c.r-.5)*(.22+uWet*.5),1.,(a.g-.5)*.35+(b.r-.5)*.30+(c.g-.5)*(.22+uWet*.5)));
    vec3 v=normalize(cameraPosition-vW);float fr=.06+.94*pow(1.-max(dot(n,v),0.),4.);vec3 r=reflect(-v,n);vec3 sk=mix(uSkyH,uSkyT,clamp(r.y*1.5,0.,1.));float tr=texture2D(uNoise,vec2(vW.x*.05+r.x*.3,.3)).r;sk=mix(vec3(.10,.16,.06)*uSkyH*1.6,sk,smoothstep(.10,.30,r.y+(tr-.5)*.25));
    vec3 deep=vec3(.135,.165,.10)*(uSkyH*.9+.1);vec3 col=mix(deep,sk,fr);col+=uSunCol*pow(max(dot(r,uSun),0.),220.)*1.4+uSunCol*pow(max(dot(r,uSun),0.),24.)*.10;float d=length(cameraPosition-vW);float ff=1.-exp(-uFogD*uFogD*d*d);col=mix(col,uFog,ff);gl_FragColor=vec4(col,mix(.86,1.,fr));}`});
  const q=new THREE.Mesh(g,m);q.position.y=-.42;q.renderOrder=2;scene.add(q);S.water=m}
export const waterMat=()=>S.water;
// ---- sky + time of day
const K=[// t, sunCol, sunI, hemiSky, hemiGnd, hemiI, skyTop, skyHor, fogSun, exp
 [0,'#8fa8e6',1.0,'#2c3c66','#1d1c24',2.5,'#070d26','#141d38','#000000',1.0],
 [4.6,'#8fa8e6',.9,'#33426c','#201e26',2.4,'#0a1230','#2a2f52','#000000',1.0],
 [5.8,'#ff9a5a',1.0,'#7a86b0','#4a3a34',1.7,'#3c5a94','#f0a878','#5a2a10',1.0],
 [7.2,'#ffc98a',2.5,'#a9c0e0','#7a6248',2.0,'#4f8acb','#f3d9b4','#4a3014',1.0],
 [10,'#ffeccd',3.4,'#bcd4f2','#8c7452',2.1,'#3f86d2','#cfe0ea','#1c150a',.98],
 [14,'#fff0d6',3.4,'#bcd4f2','#8c7452',2.1,'#3b80cc','#cddfe8','#1c150a',.98],
 [16.6,'#ffd592',3.2,'#aec2e0','#8a6a44',1.95,'#4a84c4','#f0dcb4','#4a3012',1.0],
 [18.0,'#ff9f4c',2.6,'#9a9fc4','#7a5438',1.75,'#46619e','#f6ae6a','#6a3410',1.04],
 [18.9,'#ff6e3a',1.1,'#6f76a8','#4c3634',1.6,'#2b3a74','#d9785a','#5a2214',1.06],
 [19.8,'#8fa8e6',.8,'#36446e','#26222a',2.4,'#0c1534','#363a62','#000000',1.02],[24,'#8fa8e6',1.0,'#2c3c66','#1d1c24',2.5,'#070d26','#141d38','#000000',1.0]].map(k=>[k[0],...[1,3,4,6,7,8].map(i=>new THREE.Color().setStyle(k[i],THREE.LinearSRGBColorSpace)),k[2],k[5],k[9]]);
export const TOD={t:15.7,speed:24/900,rain:0,rainT:0};
let sun,hemi,sky,stars,pt;const c=[...Array(6)].map(()=>new THREE.Color());
export function buildSky(){
  sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;const sh=sun.shadow;sh.mapSize.set(S.Q.shadow,S.Q.shadow);const R=S.Q.shR;Object.assign(sh.camera,{left:-R,right:R,top:R,bottom:-R,near:1,far:120});sh.bias=-.0006;sh.normalBias=.045;scene.add(sun,sun.target);hemi=new THREE.HemisphereLight(0xffffff,0x888888,2);scene.add(hemi);pt=new THREE.PointLight(0xffa24a,0,11,1.6);scene.add(pt);
  scene.fog=new THREE.FogExp2(0xffffff,.0052);
  sky=new THREE.Mesh(new THREE.SphereGeometry(700,24,14),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uT:{value:c[3]},uH:{value:c[4]},uSun:G.uSun,uFS:G.uFogSun,uTime:G.uTime,uNoise:G.uNoise,uNight:G.uNight,uWet:G.uWet,uMoon:{value:V3(0,1,0)},uSC:{value:c[0]}},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=(projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.)).xyww;}',
   fragmentShader:`varying vec3 vD;uniform vec3 uT,uH,uSun,uFS,uMoon,uSC;uniform float uTime,uNight,uWet;uniform sampler2D uNoise;float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uH,uT,1.-exp(-y*3.6));float s=max(dot(d,uSun),0.);c+=uFS*(pow(s,6.)*.9*exp(-y*2.));float day=1.-uNight;
     c+=uSC*day*(smoothstep(.9994,.9998,s)*1.2+pow(s,350.)*.35+pow(s,40.)*.08);
     if(uNight>.02){vec3 q=floor(d*170.);float h=hs(q);vec3 f=fract(d*170.)-.5;float st=step(.9925,h)*smoothstep(.45,.05,length(f))*(.55+.45*sin(uTime*2.+h*900.));float mw=texture2D(uNoise,d.xz/(d.y+.6)*.35).r*smoothstep(.5,.0,abs(dot(d,normalize(vec3(.6,.25,.7)))))*.16;c+=(st*vec3(.95,.97,1.)+mw*vec3(.5,.55,.8))*uNight*smoothstep(.02,.25,d.y);float m=dot(d,uMoon);c+=vec3(.95,.94,.86)*(smoothstep(.99935,.9995,m)*(.75+.25*texture2D(uNoise,d.xy*9.).r)+pow(max(m,0.),260.)*.22)*uNight;}
     if(d.y>.015){vec2 u=d.xz/(d.y+.16);vec2 w=vec2(uTime*.0022,0.);float n=texture2D(uNoise,u*.075+w).r*.62+texture2D(uNoise,u*.21+w*2.1).g*.28+texture2D(uNoise,u*.6+w*3.).b*.12;float cv=mix(.53,.30,uWet);float k=smoothstep(cv,cv+.24,n)*smoothstep(.015,.17,d.y);float n2=texture2D(uNoise,(u+uSun.xz*.5)*.075+w).r;vec3 lit=mix(uH*1.05+.03,vec3(1.)*max(max(uH.r,uH.g),uH.b)*1.06,.5)+uSC*day*.10*(1.-n2)+uFS*pow(s,4.);vec3 cc=mix(lit,lit*vec3(.70,.72,.80),smoothstep(.45,.85,n+n2*.2));cc=mix(cc,vec3(.42,.45,.50)*(1.-uNight*.8),uWet*.8);c=mix(c,cc,k*mix(.85,.45,uNight));}
     gl_FragColor=vec4(c+(hs(d*900.)-.5)*.006,1.);}`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);S.sun=sun;S.moon=sky.material.uniforms.uMoon.value}
const sunDir=V3(),sp=V3();
export function updSky(dt,center,ren){
  TOD.t=(TOD.t+dt*TOD.speed*(TOD.t>19.5||TOD.t<5?2.2:1))%24;TOD.rain=damp(TOD.rain,TOD.rainT,.5,dt);const t=TOD.t;let i=0;while(K[i+1][0]<=t)i++;const a=K[i],b=K[i+1],f=(t-a[0])/(b[0]-a[0]);for(let j=0;j<6;j++)c[j].lerpColors(a[j+1],b[j+1],f);const r=TOD.rain;const I=lerp(a[7],b[7],f)*(1-.78*r),H=lerp(a[8],b[8],f)*(1-.12*r);
  if(r>.01){const g=c[4].r*.3+c[4].g*.5+c[4].b*.2;c[4].lerp(new THREE.Color(g*.72,g*.76,g*.82),r*.85);c[3].lerp(new THREE.Color(g*.42,g*.47,g*.55),r*.9);c[5].multiplyScalar(1-r)}
  if(TOD.fog>.02){const g=(c[4].r+c[4].g+c[4].b)/3,k=TOD.fog;c[4].lerp(new THREE.Color(g*.98,g,g*1.03),k*.8);c[3].lerp(c[4],k*.75)}
  const night=t>19.3||t<5.2,ang=((t-5.6)/13.4)*PI;if(!night)sunDir.set(Math.cos(ang)*.95,Math.max(.09,Math.sin(ang)),.42).normalize();else{const m=((t<12?t+24:t)-19)/11*PI*.8+.35;sunDir.set(Math.cos(m)*.8,.75,-.35).normalize()}
  S.moon.set(-.45,.55,-.7).normalize();if(night)sunDir.lerp(S.moon,1).normalize();G.uSun.value.copy(sunDir);G.uNight.value=t>12?ss(18.9,20,t):1-ss(4.6,5.9,t);
  const edge=night?1:ss(5.3,6,t)*ss(19.25,18.8,t);sun.color.copy(c[0]);sun.intensity=I*edge;hemi.color.copy(c[1]);hemi.groundColor.copy(c[2]);hemi.intensity=H*(1+.3*(EYE.r||0));if(EYE.r)hemi.color.lerp(EYE.c||(EYE.c=new THREE.Color('#ffc890')),.55*EYE.r);if(EYE.f)hemi.intensity+=EYE.f*.8;ren.toneMappingExposure=lerp(a[9],b[9],f)*(1+EYE.v);
  scene.fog.color.copy(c[4]).convertSRGBToLinear();TOD.fog=damp(TOD.fog||0,TOD.fogT||0,.25,dt);scene.fog.density=.0040+.007*r+.020*TOD.fog+.0016*ss(8.5,5.6,t)*ss(4,5.6,t);G.uFogSun.value.copy(c[5]);G.uSunCol.value.copy(c[0]).multiplyScalar(night?.12:I*.32);G.uWet.value=r;G.uWind.value=1+r*1.3+.35*Math.sin(G.uTime.value*.13);
  // snapped shadow frustum
  const R=S.Q.shR,tx=2*R/S.Q.shadow;sp.copy(center);const L=sun.shadow.camera;sun.position.copy(sp).addScaledVector(sunDir,60);sun.target.position.copy(sp);sun.updateMatrixWorld();sun.target.updateMatrixWorld();
  const mv=new THREE.Matrix4().lookAt(sun.position,sun.target.position,V3(0,1,0)),inv=mv.clone().transpose(),q=sp.clone().applyMatrix4(inv);q.x=Math.round(q.x/tx)*tx;q.y=Math.round(q.y/tx)*tx;q.applyMatrix4(mv);sun.position.copy(q).addScaledVector(sunDir,60);sun.target.position.copy(q);
  if(S.water){const u=S.water.uniforms;u.uSkyT.value.copy(c[3]);u.uSkyH.value.copy(c[4]);u.uFog.value.copy(c[4]);u.uFogD.value=scene.fog.density}
  // nearest lamp light
  let bd=1e9,bl=null;for(const l of LAMPS){const d=l.distanceToSquared(center);if(d<bd){bd=d;bl=l}}if(bl){pt.position.copy(bl);pt.distance=bl.k?20:PTD;pt.intensity=G.uNight.value*9*(bl.k||1)*(1+.06*Math.sin(G.uTime.value*13))*ss(400,120,bd)}
  return night}
