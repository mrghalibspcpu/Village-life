// the new places of 1.0.3: the big mela with its rides and circus, the garden of every fruit, the vegetable farm, the animals' yard, wuzu and prayer rows at the masjid
import {THREE,V3,S,G,M,mats,inst,clamp,lerp,ss,damp,dampAng,rng} from './core.js';
import {scene,HOMES,PTS,BEDS,PHAL,tree,put,lamp,hgt,groundAt,blockers,addCol} from './world.js';
import {people,animals,movers,spots,toys,add as npc,an,walker,hold,Loop} from './village.js';
import {PHALON,SABZI} from './mal.js';
import {fx} from './sound.js';import {st} from './ui.js';
const PI=Math.PI,R=rng(41);
export const SX={x:80,z:-11},CH={x:101.4,z:-1.6},KS={x:113,z:-1.6},MK={x:80,z:-25},CC={x:106,z:-20};
export const PLANTS=[];// {k,x,z,r,veg}: everything that can be picked
export const STALL=[// id, model, x, z, ry
 ['golgappa','thela_golgappa',88.3,-2.6,PI/2],['chaat','thela_chaat',88.3,-9.6,PI/2],['kabab','thela_kabab',88.3,-13.4,PI/2],['ganna','thela_ganna',95.7,-10.2,-PI/2],
 ['kulfi','thela_kulfi',84.6,7.0,PI],['jalebi2','thela_jalebi',89.4,7.0,PI],['mandi','thela_sabzi',31.2,8.6,0],['ghubare','ghubare',98.6,6.7,PI]];
const label=[];// signs waiting for their letters
const sign=(x,z,ry,t)=>{put('takhti_nishan',x,z,ry);label.push([x,z,ry,t])};
/** the part that never moves; called while the world is being laid out */
export function plan(){
  // ------------ mela
  const MD=STALL.find(s=>s[0]==='mandi');put(MD[1],MD[2],MD[3],MD[4]);put('petticrate',29.4,8.2,.3);put('petticrate',33.2,8.0,1.1);put('petticrate',33.4,8.9,.2);put('tokri_sabzi',29.6,9.4,0);put('tokri_aam',33.9,9.9,0);
  if(st.mela){put('mela_gate',75.6,4.2,PI/2);put('jhoola_stand',SX.x,SX.z,0);put('maut_kuan',MK.x,MK.z,0);put('chakkar_base',CH.x,CH.z,0);put('kashti_stand',KS.x,KS.z,0);put('circus',CC.x,CC.z,0);put('putli_stage',85,-1.9,0);
  for(const [id,n,x,z,ry] of STALL)if(id!=='mandi')put(n,x,z,ry);
  for(const [x,z,ry] of[[82.6,7.6,PI],[93.2,7.7,PI],[103.4,7.6,PI],[111.4,7.4,PI],[97.6,-6.9+2.2,PI],[90.2,-17.6,PI/2],[116.6,3.2,-PI/2]])put('bench',x,z,ry);
  
  for(const [x,z] of[[78.5,1.6],[86.6,1.7],[95.6,1.4],[104.8,2.4],[118,2.4],[78.8,7],[96.4,7.6],[113.6,7],[90.1,-6.4],[94.3,-14.6],[88.4,-19],[99.5,-8.2],[112.4,-8.4],[84,-7.6],[75.4,-17]]){LP.push([x,z]);blockers.push({x,z,r:.08,y:0})}}
  else{for(const [x,z,r] of[[79,-6,.4],[79.6,-5.2,1.2],[98,-14,2]])put('parali',x,z,r,.7);put('seerhi',84,-12.6,.3)}
  // ------------ garden of every fruit
  put('phatak',90,-58.6,0);const T=[...PHAL,'aam'],cx=[67,73.6,80.2,95.2,101.8,108.4],rz=[-63,-69.6,-85.6,-92.2];
  T.forEach((k,i)=>{const c=cx[i%6],z=rz[Math.floor(i/6)];const s={nariyal:1,papita:1.1,falsa:1.15,imli:.95}[k]||1.05;for(const d of[0,1]){const x=c+(d?2.4:-1.2)*(i%2?1:-1)+(R()-.5)*.4,Z=z+(d?-1.7:1.5)+(R()-.5)*.4;tree(k,x,Z,s*(.94+R()*.14),R()*6);PLANTS.push({k,x,z:Z,r:2.3})}sign(c+(i%2?-1.7:1.7),z+(i<12?3.1:3.1),0,PHALON[k])});
  for(const [x,z] of[[64.4,-76],[64.4,-82.4],[115.4,-65],[115.4,-71.4]])tree('khajoor',x,z,1.1,R()*6);for(const [x,z] of[[64,-60.4],[116.4,-84.6],[116.4,-89]]){tree('kela',x,z,1.25,1);PLANTS.push({k:'kela',x,z,r:1.6})}for(const [x,z] of[[84.6,-75.6],[95.6,-75.8],[84.8,-84.2]])tree('malta',x,z,1),PLANTS.push({k:'malta',x,z,r:2.2});
  for(const z of[-65,-69.4,-73.8]){put('angoor',90,z,PI/2);PLANTS.push({k:'angoor',x:90,z,r:2.1})}sign(92.7,-62.6,0,PHALON.angoor);
  const patch=(k,x0,z0,n,m,d)=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++)put(k,x0+i*d+(R()-.5)*.2,z0+j*d+(R()-.5)*.2,R()*6);PLANTS.push({k,x:x0+(n-1)*d/2,z:z0+(m-1)*d/2,r:1.9,bed:1});sign(x0-.7,z0+m*d-.2,0,PHALON[k]);BEDS.push({x0:x0-.6,x1:x0+(n-1)*d+.6,z0:z0-.6,z1:z0+(m-1)*d+.6})};
  patch('strawberry',72,-78,5,2,.75);patch('tarbooz',98.6,-78,3,2,1.4);patch('kharbooza',106.4,-78,3,2,1.4);
  put('machan',114.2,-77,-PI/2);put('charpai_khes',86.4,-90.4,.3);put('matka',87.4,-88.6,0);put('bench',92.2,-81.8,PI);put('bench',87.6,-81.8,PI);put('tokri_malta',88.3,-91,0);
  // ------------ vegetable farm
  const K=Object.keys(SABZI);let i=0;for(const [X0,Z0] of[[-99.6,19.2],[-79.8,19.2],[-99.6,32.6],[-79.8,32.6]])for(let r=0;r<2;r++)for(let c=0;c<4;c++){const k=K[i++],x0=X0+c*4.05,z0=Z0+r*4.9;if(!k){if(i===31)put('bijuka',x0+1.6,z0+1.8,.6);else put('petticrate',x0+1.2,z0+1.4,.4);continue}
    BEDS.push({x0,x1:x0+3.2,z0,z1:z0+3.5});VEG.push({k,x0,z0});PLANTS.push({k,x:x0+1.6,z:z0+1.75,r:2.3,bed:1,veg:1});sign(x0+1.6,z0+4.1,0,SABZI[k])}
  put('bijuka',-86,24.2,.8);put('bijuka',-73.4,38,-.5);put('chhappar_chhota',-60.6,34.5,-PI/2);put('charpai_plain',-60.9,34.2,.1);put('petticrate',-62.6,36.6,.2);put('petticrate',-62.4,37.7,1.2);put('khurpa',-62.9,33,0);put('phavra',-63,32.4,.4);put('nalka',-83.6,29,PI);
  // ------------ masjid: wuzu tank, prayer rows, pulpit, lesson corner
  const mj=HOMES.masjid,at=(n,lx,lz,r=0,s=1)=>{const p=mj.w(lx,lz);return put(n,p[0],p[1],mj.ry+r,s,n==='hauz'?null:.35)};at('hauz',-6.45,1.6);for(const z of SAF)at('saf',0,z);at('jaenamaz',0,-2.3,PI);at('mimbar',1.35,-2.05,0,.95);at('takhta',-2.7,-2.55,.25,.8);
  for(const x of[-2.9,-2.4,2.6])at('rehal',x,-1.75,.1);{const p=mj.w(1.9,5.3);for(let i=0;i<5;i++)put('chappal',p[0]+(R()-.5)*.4,p[1]-i*.34,mj.ry+R())}
  // ------------ animals' yard, north west
  for(const x of[-61,-59])put('khurli',x,-30+(x+61)*0,0);put('parali',-70,-36,0,.8);
}
export const SAF=[-1.15,-.05,1.55,2.65,3.75];const LP=[],VEG=[];const BD=[];
function letters(){const n=label.length,W=8,H=Math.ceil(n/W),c=document.createElement('canvas');c.width=1536;c.height=H*96;const g=c.getContext('2d');g.fillStyle='#d9b77c';g.fillRect(0,0,c.width,c.height);g.fillStyle='#3a1c0c';g.textAlign='center';g.textBaseline='middle';
  const P=[],U=[],N=[],I=[];label.forEach(([x,z,ry,t],i)=>{const cx=(i%W)*192,cy=Math.floor(i/W)*96;g.font='34px Nastaliq, serif';g.fillText(t[1],cx+96,cy+30,176);g.font='600 25px Mukta, sans-serif';g.fillText(t[0],cx+96,cy+75,180);
    const s=Math.sin(ry),k=Math.cos(ry),y=hgt(x,z),v=P.length/3;for(const [a,b] of[[-.40,.89],[.40,.89],[.40,1.21],[-.40,1.21]]){P.push(x+a*k+.066*s,y+b,z-a*s+.066*k);N.push(s,0,k)}const u0=cx/1536,u1=(cx+192)/1536,v0=1-(cy+96)/c.height,v1=1-cy/c.height;U.push(u0,v0,u1,v0,u1,v1,u0,v1);I.push(v,v+1,v+2,v,v+2,v+3)});
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(I);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(q,new THREE.MeshLambertMaterial({map:t}));m.receiveShadow=true;scene.add(m)}
function beds(){const D=S.q==='low'?.95:.72;for(const b of VEG){const L=[];for(let x=b.x0+.3;x<b.x0+3.1;x+=D)for(let z=b.z0+.3;z<b.z0+3.4;z+=D)L.push([x+(R()-.5)*.14,z+(R()-.5)*.14,R()*6.28,.92+R()*.25]);for(let i=L.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
    const Q=M['s_'+b.k].geos.map(g=>{const q=new THREE.InstancedMesh(g,mats[g.userData.mat],L.length),m=new THREE.Matrix4(),u=new THREE.Quaternion(),y=V3(0,1,0);L.forEach((e,i)=>{u.setFromAxisAngle(y,e[2]);m.compose(V3(e[0],hgt(e[0],e[1])-.01,e[1]),u,V3(e[3],e[3],e[3]));q.setMatrixAt(i,m)});q.boundingSphere=new THREE.Sphere(V3(b.x0+1.6,.5,b.z0+1.75),3.2);q.receiveShadow=true;q.castShadow=S.q!=='low';scene.add(q);return q});BD.push({Q,x:b.x0+1.6,z:b.z0+1.75,n:L.length})}}
// ================= live things
const lowN=()=>S.q==='low';
/** a person of the mela: stays there, but talks, greets and turns like everyone else */
export const mela=(t,x,z,ry,pose,P={},o={})=>{const h=npc(t,x,z,ry,pose,P,{...o});h.lite=1;h.far=o.far||0;h.mel=1;return h};
const BT=['man','woman','boy','girl','kisan','baba','girl','boy','woman','man'];let bi=0;const anyone=()=>BT[bi++%BT.length];
const SELL={golgappa:['man',['Golgappay wala','گول گپے والا']],chaat:['man',['Chaat wala','چاٹ والا']],kabab:['kisan',['Kabab wala','کباب والا']],ganna:['man',['Ras wala','رس والا']],kulfi:['kisan',['Kulfi wala','قلفی والا']],jalebi2:['man',['Jalebi wala','جلیبی والا']],mandi:['kisan',['Sabzi mandi wala','سبزی منڈی والا']],ghubare:['man',['Ghubaray wala','غبارے والا']]};
export const NAAM={};// names for people who have no line in the big book
export function buildJagah(){letters();beds();const n0=people.length;
  for(const [x,z] of LP){lamp(x,hgt(x,z)+2.1,z);const o=inst('laltain',{cast:false});o.position.set(x+.05,hgt(x,z)+1.85,z);o.scale.setScalar(1.2);scene.add(o)}
  if(LP.length){const q=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.06,2.5,7).translate(0,1.2,0),new THREE.MeshLambertMaterial({color:'#7a4a26'}),LP.length),m=new THREE.Matrix4();LP.forEach(([x,z],i)=>q.setMatrixAt(i,m.makeTranslation(x,hgt(x,z),z)));q.castShadow=true;q.computeBoundingSphere();scene.add(q)}
  if(st.mela){lamp(CC.x,4.4,CC.z,5);lamp(SX.x,2.2,SX.z+4);lamp(MK.x,5,MK.z)}
  // ---- sellers behind their carts
  for(const [id,n,x,z,ry] of STALL){if(!st.mela&&id!=='mandi')continue;const s=SELL[id],b=id==='ghubare'?.7:.95;const h=mela(s[0],x-Math.sin(ry)*b,z-Math.cos(ry)*b,ry,'talk',{},{id:'s_'+id,say:'s_'+id});NAAM['s_'+id]=s[1];spots['s_'+id]=[x+Math.sin(ry)*1.15,z+Math.cos(ry)*1.15,ry+PI]}
  if(st.mela)rides();
  animalsAll();
  for(let i=n0;i<people.length;i++)people[i].lite=1}
function rides(){
  // ---- the big wheel
  {const {x,z}=SX,y=hgt(x,z)+7.2,g=toys.jhoola=new THREE.Group(),w=inst('jhoola_ghera');g.position.set(x,y,z);g.add(w);scene.add(g);g.a=0;g.v=.22;const D=[...Array(10)].map((_,i)=>{const o=inst('jhoola_dabba'+i%2);g.add(o);return o});const kd=[];for(const i of lowN()?[1,4,7]:[1,2,4,5,7,8]){const h=mela(anyone(),x,z,0,'sit',{h:0,hang:1,tuck:.08,act:i%3?'':'tali'},{nob:1,id:'jh'+i,say:'jh',far:60});h.noLook=true;h.seat=i;h.sx=i%2?.22:-.2;kd.push(h)}
   const place=(h,i,sx)=>{const a=-g.a+i*PI/5;h.root.position.set(x+sx,y+Math.cos(a)*6-1.35+.02,z-Math.sin(a)*6-.12);h.root.rotation.set(0,0,0)};
   movers.push(dt=>{const shut=shutNow();g.v=damp(g.v,shut&&!g.ride?0:g.ride?.34:.22,.5,dt);g.a+=g.v*dt;w.rotation.x=g.a;D.forEach((o,i)=>{const a=-g.a+i*PI/5;o.position.set(0,Math.cos(a)*6,-Math.sin(a)*6);o.rotation.x=Math.sin(g.a*3+i*2)*.05});for(const h of kd)place(h,h.seat,h.sx);if(g.ride)place(g.ride,0,.05)})}
  // ---- carousel
  {const {x,z}=CH,y=hgt(x,z),g=toys.chakkar=new THREE.Group();g.position.set(x,y,z);g.add(inst('chakkar_top'));scene.add(g);g.a=0;g.v=0;const L=[...Array(8)].map((_,i)=>{const o=inst('lakri_ghora'+i%3),a=i*PI/4;o.position.set(Math.cos(a)*2.5,0,Math.sin(a)*2.5);o.rotation.y=-a;g.add(o);o.a=a;return o});const kd=(lowN()?[1,4]:[1,3,4,6]).map((i,j)=>{const h=mela(j%2?'girl':'boy',x,z,0,'ghora',{h:.95},{nob:1,id:'ck'+i,say:'ck',far:50});h.noLook=true;h.seat=i;return h});
   movers.push((dt,t)=>{g.v=damp(g.v,shutNow()&&!g.ride?0:.62,.6,dt);g.a+=g.v*dt;g.rotation.y=-g.a;L.forEach((o,i)=>o.position.y=.08+Math.sin(g.a*3+i*2.1)*.16);const on=(h,i)=>{const a=L[i].a+g.a;h.root.position.set(x+Math.cos(a)*2.5,y+L[i].position.y,z+Math.sin(a)*2.5);h.root.rotation.set(0,-a,0)};for(const h of kd)on(h,h.seat);if(g.ride)on(g.ride,0)})}
  // ---- boat swing
  {const {x,z}=KS,y=hgt(x,z)+4.65,g=toys.kashti=inst('kashti');g.position.set(x,y,z);scene.add(g);g.am=.4;g.p=0;const kd=(lowN()?[0,3]:[0,1,2,3,5]).map((i,j)=>{const h=mela(anyone(),x,z,0,'sit',{h:.0,hang:1,tuck:.06,act:j%2?'tali':''},{nob:1,id:'ks'+i,say:'jh',far:50});h.noLook=true;h.seat=i;return h});const Z=[-1.35,-.45,.45,1.35];
   const on=(h,i)=>{const lz=Z[i%4],lx=i>3?.24:-.22,a=g.rotation.x,c=Math.cos(a),s=Math.sin(a),ly=-3.05;h.root.position.set(x+lx,y+ly*c-lz*s,z+ly*s+lz*c);h.root.rotation.set(a,lz>0?PI:0,0,'YXZ');if(lz>0)h.root.rotation.x=-a};
   movers.push(dt=>{g.am=damp(g.am,shutNow()&&!g.ride?0:g.ride?.92:.62,.25,dt);g.p+=dt*1.42;const o=g.rotation.x;g.rotation.x=Math.sin(g.p)*g.am;g.sp=(g.rotation.x-o)/Math.max(dt,.001);for(const h of kd)on(h,h.seat);if(g.ride)on(g.ride,6)})}
  // ---- well of death: one rider on the wall, a crowd looking down
  {const {x,z}=MK,y=hgt(x,z),m=toys.motor=inst('motor');scene.add(m);const h=mela('man',x,z,0,'motor',{h:.72},{nob:1,id:'sawar',say:'sawar',far:40,L:{kameez:'#7a1d1d',shalwar:'#22262e'}});h.noLook=true;NAAM.sawar=['Jaanbaz Sawar','جانباز سوار'];let a=0,v=0,hh=0,snd=0;const X=V3(),Y=V3(),Z=V3(),mx=new THREE.Matrix4();
   movers.push((dt,t)=>{const c=t%64,run=c<50&&!shutNow();v=damp(v,run?2.7:0,.7,dt);a+=v*dt;const up=ss(.8,2.2,v);hh=damp(hh,up*(2.1+.8*Math.sin(t*.5)),1.4,dt);const lean=up*1.32,rr=lerp(2.4,3.28,up);const ox=Math.cos(a),oz=Math.sin(a);Z.set(-oz,0,ox);Y.set(-ox*Math.sin(lean),Math.cos(lean),-oz*Math.sin(lean));X.crossVectors(Y,Z);mx.makeBasis(X,Y,Z);m.quaternion.setFromRotationMatrix(mx);m.position.set(x+ox*rr,y+.06+hh,z+oz*rr);if(up>.5)m.position.addScaledVector(Y,-.05);h.root.position.copy(m.position);h.root.quaternion.copy(m.quaternion);h.mv=1;snd-=dt;if(v>1&&snd<0){snd=.16;const d=Math.hypot(G.uPl.value.x-x,G.uPl.value.z-z);if(d<16)fx('motor',clamp(1-d/16),v)}});
   for(let i=0;i<(lowN()?3:6);i++){const b=.5+i*.95+(i>3?.4:0),X=x+Math.cos(b)*4.35,Z=z+Math.sin(b)*4.35;mela(anyone(),X,Z,Math.atan2(x-X,z-Z),i%2?'idle':'wave',{},{y:y+4.42,id:'mk'+i,say:'mk',far:34,nob:1})}spots.maut=[x+3.6,z+2.6]}
  // ---- puppets
  {const x=85,z=-1.9,y=hgt(x,z);const P=[0,1].map(i=>{const o=inst('putli'+i);o.scale.setScalar(1.5);o.position.set(x-.4+i*.8,y+.72,z);scene.add(o);return o});movers.push((dt,t)=>{if(shutNow())return;const q=Math.floor(t/7)%4;P.forEach((o,i)=>{const s=i?1:-1;if(q===0){o.position.x=x+s*(.45+.12*Math.sin(t*3));o.rotation.y=Math.sin(t*3+i)*.8}else if(q===1){const a=t*1.6+i*PI;o.position.x=x+Math.cos(a)*.42;o.position.z=z+Math.sin(a)*.18;o.rotation.y=-a}else if(q===2){o.position.x=x+s*(.28+.1*Math.abs(Math.sin(t*5)));o.rotation.y=-s*1.3;o.rotation.z=Math.sin(t*10+i)*.22}else{o.position.x=x+s*.5;o.rotation.y=0;o.rotation.x=Math.max(0,Math.sin(t*2))*.5}o.position.y=y+.72+Math.abs(Math.sin(t*(q===2?9:5)+i))*.07})});
   const h=mela('baba',x+1.75,z+.35,.5,'talk',{},{id:'putli',say:'putli'});NAAM.putli=['Putli wala Baba','پتلی والا بابا'];const K=['boy','girl','girl','boy','girl','boy'];for(let i=0;i<(lowN()?3:6);i++){const X=x-1.1+(i%3)*1.1+(i>2?.5:0),Z=z+1.9+(i>2?.9:0);mela(K[i],X,Z,Math.atan2(x-X,z-Z),'cross',{act:i%2?'tali':''},{id:'pk'+i,say:'pk',far:40})}spots.putli=[x+1.9,z+2.6]}
  // ---- ticket men and people strolling between the stalls
  for(const [id,t,x,z,ry,nm] of[['tikat','man',77.4,1.4,1.2,['Mele ka chowkidar','میلے کا چوکیدار']],['jhwala','kisan',82.2,-5.6,.2,['Jhoolay wala Bashir','جھولے والا بشیر']],['ckwala','baba',98.7,2.2,2.6,['Chakkar wala Baba','چکر والا بابا']],['kswala','man',110.4,2.0,2.4,['Kashti wala','کشتی والا']],['mkwala','man',86.2,-18.4,-2.0,['Kuwen wala Ustad','کنویں والا استاد']],['nujoomi','baba',117.6,-6.6,-1.2,['Hakeem Sahib','حکیم صاحب']]]){mela(t,x,z,ry,'talk',{},{id,say:id});NAAM[id]=nm}
  const WAY=[[[79,3.4],[84.6,5.4,5],[89.6,5.2,4],[98.6,4.9,5],[107.4,5.2,5],[116,4],[104,3.6],[92,3]],[[92,1],[90.2,-2.6,6],[90.2,-9.8,5],[91,-15],[93.4,-10.2,5],[92,-4],[88,3.8]],[[90,4.4],[92,-6],[97,-7.2,7],[92.6,-7],[92,2],[82,3.6]],[[80.2,-5,7],[84,-4.8,3],[80.4,-4],[80,3],[88,4],[98,3.4,4],[86,3.4]],[[78,4],[92,4.6],[104,4],[117,4.4,4],[100,4.4],[88,4.6,3]],[[92,-10],[92,-20],[88,-20,6],[92,-19],[92,-6],[96,4],[90,4]]];
  WAY.slice(0,lowN()?3:6).forEach((w,i)=>{for(let j=0;j<(i<2&&!lowN()?2:1);j++){const h=walker(mela(anyone(),w[0][0]+j*1.2,w[0][1]+j,0,'walk',{},{id:'gh'+i+j,say:'gh',far:62}),j?[...w].reverse():w,.95+R()*.25);h.ph0=1}});
  // ---- elephant and camel rides
  const ride=(type,pts,sp,key,who,nm,sh)=>{const a=an(type,pts[0][0],pts[0][1],0,{mode:'pull'}),L=new Loop(pts,300),p=V3(),q=V3();let s=0,v=0;const h=mela(who,pts[0][0],pts[0][1],0,'walk',{},{id:key+'w',say:key+'w'});h.noLook=true;NAAM[key+'w']=nm;const o=toys[key]={a,h,get x(){return a.root.position.x},get z(){return a.root.position.z},seat:sh};movers.push(dt=>{const pl=G.uPl.value,x=a.root.position.x+Math.sin(a.root.rotation.y)*2.4,z=a.root.position.z+Math.cos(a.root.rotation.y)*2.4,ho=!o.ride&&Math.hypot(pl.x-x,pl.z-z)<2.0||shutNow()&&!o.ride||h.life&&h.life.re>0;v=damp(v,ho?0:sp*(o.ride?1.25:1),1.6,dt);s+=v*dt;L.at(s,p);L.at(s+1.6,q);const ry=Math.atan2(q.x-p.x,q.z-p.z);a.root.position.set(p.x,groundAt(p.x,p.z,.4),p.z);a.root.rotation.y=ry;a.v=v;L.at(s+2.5,q);const X=q.x+Math.cos(ry)*.7,Z=q.z-Math.sin(ry)*.7;h.root.position.set(X,groundAt(X,Z,.4),Z);if(!(h.life&&h.life.re>0)){h.root.rotation.y=ry;h.speed=v;h.pose=v>.12?'walk':'idle'}});return o};
  ride('haathi',[[72,-14],[72.4,-17.6],[69.4,-20.4],[65.4,-19.8],[64,-16.4],[65.8,-13],[69.4,-12]],.75,'haathi','kisan',['Mahawat Karim','مہاوت کریم'],2.35);ride('oont',[[69,-1],[72.4,-2.6],[73.4,-5.6],[71.4,-8.2],[67,-8],[65.4,-4.4]],.95,'oont','man',['Oont wala Malang','اونٹ والا ملنگ'],1.62);
  circus()}
/** mela sleeps between eleven and six */
let TODr=null;export const setTOD=t=>{TODr=t};export const shutNow=()=>{if(!st.mela)return false;const t=TODr?TODr.t:12;return t>23||t<6.4};
// ---------------- circus: a show that goes round and round
export const show={act:'',t:0};
function circus(){const {x,z}=CC,y=hgt(x,z)+.02;const A=(t,o)=>{const a=an(t,x,z,0,{mode:'pull',...o});a.show=1;return a};
  const hoop=inst('aag_ghera');hoop.position.set(x,y,z);hoop.rotation.y=PI/2;scene.add(hoop);const st=inst('stool_c');st.position.set(x-2.4,y,z+.8);scene.add(st);
  const sher=A('sher'),haathi=A('haathi'),bandar=A('bandar'),bandar2=A('bandar'),reechh=A('reechh'),gh=A('ghora');for(const a of[sher,haathi,bandar,bandar2,reechh,gh])if(a.blk)a.blk.r=-1,a.nob=1;
  const rm=mela('man',x+1.6,z+2.6,PI,'talk',{},{id:'ringmaster',say:'ringmaster',far:30,L:{kameez:'#b01724',shalwar:'#1b1b22'}});NAAM.ringmaster=['Ringmaster Shehzad','رنگ ماسٹر شہزاد'];const jk=mela('boy',x-1.5,z+2.2,PI,'wave',{},{id:'joker',say:'joker',nob:1,far:30,L:{kameez:'#f2c02c',shalwar:'#2f8f4a',kp:'dots',c2:'#d3232f'}});NAAM.joker=['Joker Chhotu','جوکر چھوٹو'];const ac=mela('girl',x,z,PI/2,'tir',{},{id:'natni',say:'natni',nob:1,far:30,L:{kameez:'#d4377f',shalwar:'#5b2a86'}});NAAM.natni=['Rassi wali Rani','رسی والی رانی'];
  const B=[...Array(3)].map((_,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),new THREE.MeshLambertMaterial({color:['#e4572e','#2d7dd2','#f2b632'][i]}));scene.add(m);return m});
  // the audience on three rows, everywhere but the door and the back curtain
  const N=lowN()?9:20;for(let i=0;i<N;i++){const r=i%3,a=(i<N/2?1:-1)*(.62+((i*.37)%1)*1.7+.12*r),X=x+Math.sin(a)*[6,7.3,8.6][r],Z=z+Math.cos(a)*[6,7.3,8.6][r];const h=mela(anyone(),X,Z,Math.atan2(x-X,z-Z),'sit',{h:.02,act:i%3===0?'tali':''},{y:y+[.42,.78,1.14][r],id:'cc'+i,say:'cc',far:21});h.crowd=1}
  spots.circus=[x+Math.sin(.42)*6.05,z+Math.cos(.42)*6.05,.42+PI,y+.42];
  const ACTS=[['aamad',9],['sher',22],['haathi',18],['bandar',20],['rassi',20],['joker',15]],TT=ACTS.reduce((a,b)=>a+b[1],0);let T=0,last='',jump=0;const go=(a,X,Z,sp,dt)=>{const p=a.root.position,dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);a.tr=Math.atan2(dx,dz);const v=d<.2?0:Math.min(sp,d*2);a.v=damp(a.v,v,5,dt);let e=(a.tr-a.root.rotation.y)%(PI*2);if(e>PI)e-=PI*2;if(e<-PI)e+=PI*2;if(d>.2)a.root.rotation.y+=clamp(e,-1,1)*(1-Math.exp(-5*dt));p.x+=Math.sin(a.root.rotation.y)*a.v*dt;p.z+=Math.cos(a.root.rotation.y)*a.v*dt;p.y=y;return d};
  const circ=(a,r,w,u,sp,dt)=>go(a,x+Math.sin(u*w)*r,z+Math.cos(u*w)*r,sp,dt);const gate=[x+.4,z+8.4];
  movers.push((dt,t)=>{const pl=G.uPl.value,d=Math.hypot(pl.x-x,pl.z-z),on=d<34&&!shutNow();T=(T+dt)%TT;let u=T,k='';for(const [n,l] of ACTS){if(u<l){k=n;show.len=l;break}u-=l}show.act=k;show.t=u;if(k!==last){last=k;if(on&&d<15)fx('cheer');for(const [a,n] of[[sher,'sher'],[haathi,'haathi'],[bandar,'bandar'],[bandar2,'bandar'],[reechh,'bandar'],[gh,'rassi']]){a.gone=n!==k;if(n===k){a.root.position.set(gate[0]+(a===bandar?-.5:a===bandar2?.6:0),y,gate[1]);a.root.rotation.y=PI;a.v=0}}}
    if(!on){sher.gone=haathi.gone=bandar.gone=bandar2.gone=reechh.gone=gh.gone=true;last='';return}
    const L=show.len,out=u>L-4;hoop.visible=k==='sher'||k==='aamad';ac.gone=k!=='rassi';for(const m of B)m.visible=k==='joker';
    if(k==='sher'){if(out)go(sher,...gate,3,dt);else if(u<5)go(sher,x-2.7,z+.2,2.4,dt);else{// run along x, leap through the burning ring
        const c=(u-5)%6.4,s=Math.floor((u-5)/6.4)%2?-1:1,p=sher.root.position;const f=clamp((c-1)/1.9);if(c<1){sher.root.rotation.y=dampAng(sher.root.rotation.y,s*PI/2,6,dt);sher.v=0}else if(c<2.9){p.x=x-s*2.7+s*5.4*f;p.z=damp(p.z,z,6,dt);const j=ss(.22,.5,f)*ss(.78,.5,f);p.y=y+Math.sin(clamp((f-.2)/.6)*PI)*.95*(f>.2&&f<.8);sher.v=3.2;sher.root.rotation.x=-(f>.2&&f<.8)*Math.cos(clamp((f-.2)/.6)*PI)*.45;if(f>.5&&!jump){jump=1;fx('whoosh');setTimeout(()=>fx('cheer'),250)}}else{jump=0;sher.root.rotation.x=0;p.y=y;sher.v=damp(sher.v,0,5,dt)}}}
    if(k==='haathi'){if(out)go(haathi,...gate,1.7,dt);else if(u<4)go(haathi,x,z+2,1.8,dt);else circ(haathi,1.7,.5,u,1.35,dt);if(u>7&&u<7+dt*1.5)fx('haathi')}
    if(k==='bandar'){const o=out;if(o){go(bandar,gate[0]-.5,gate[1],3,dt);go(bandar2,gate[0]+.6,gate[1],3,dt);go(reechh,...gate,2,dt)}else{if(u<4)go(reechh,x,z,2,dt);else{reechh.v=.5;reechh.root.rotation.y+=dt*1.5;reechh.root.position.y=y+Math.abs(Math.sin(u*4))*.06}circ(bandar,2.6,1.05,u,3,dt);circ(bandar2,2.6,1.05,u+3,3,dt);bandar.root.position.y=y+Math.max(0,Math.sin(u*5))*.45;bandar2.root.position.y=y+Math.max(0,Math.sin(u*5+1.6))*.45}}
    if(k==='rassi'){const f=clamp((u-2)/(L-5)),w=f<.5?f*2:2-f*2;ac.root.position.set(x-4.3+8.6*w,y+3.42,z);ac.root.rotation.y=f<.5?PI/2:-PI/2;ac.speed=f>0&&f<1?.45:0;if(out)go(gh,...gate,3,dt);else circ(gh,2.9,.9,u,2.6,dt)}
    if(k==='joker'){jk.pose='juggle';jk.root.position.x=damp(jk.root.position.x,x,2,dt);jk.root.position.z=damp(jk.root.position.z,z+1.2,2,dt);jk.root.rotation.y=Math.sin(u*.5)*2.2;const p=jk.root.position,ry=jk.root.rotation.y,H=jk.H;B.forEach((m,i)=>{const q=(u*1.15+i/3)%1,s=Math.floor(u*1.15+i/3)%2?1:-1,lx=lerp(-.22,.22,q)*s;m.position.set(p.x+Math.cos(ry)*lx+Math.sin(ry)*.34,p.y+H*.66+Math.sin(q*PI)*.85,p.z-Math.sin(ry)*lx+Math.cos(ry)*.34)})}else{jk.pose=k==='aamad'?'wave':'idle';jk.root.position.x=damp(jk.root.position.x,x-2.6,2,dt);jk.root.position.z=damp(jk.root.position.z,z+3,2,dt);jk.root.rotation.y=dampAng(jk.root.rotation.y,PI*.9,3,dt)}})}
// ---------------- pets, farm animals and birds
export const PETS=[];
function animalsAll(){const pet=(t,x,z,o={})=>{const a=an(t,x,z,R()*6,{R:3,...o});a.pet=1;PETS.push(a);return a};
  const hm=HOMES.home.w(1.6,3.4),g2=HOMES.g2.w(-1,2.2),g4=HOMES.g4.w(.6,2.4);
  pet('billi',hm[0],hm[1],{R:2});pet('billi2',21,-12.4,{R:2.4});pet('billi',g4[0],g4[1],{R:1.8});pet('khargosh',-33,1.6,{R:2.2});pet('khargosh2',-31.6,3,{R:2.2});pet('khargosh',-27,4.6,{R:2});pet('khargosh2',86,-88,{R:3});pet('dog',-58.6,31,{R:4});pet('billi2',90,3.2,{R:3});
  // the yard of the farm: sheep, donkeys, a calf
  for(let i=0;i<7;i++)an(i%3===1?'bher2':'bher',-60+R()*8,-40+R()*8,R()*6,{R:6});an('memna2',-57,-37,1,{R:4});an('memna2',-58,-36,1,{R:4});an('gadha',-57.4,17.2,.4,{R:1.8});an('gadha',30.6,17,2,{R:1.6});an('bachhra',-38.8,30.2,1,{R:1.6});an('oont',-63,-22,1,{R:5});an('goat',-68,24,1,{R:2});
  // water birds on the canal, birds in the trees and on the ground
  for(let i=0;i<8;i++){const x=(i<5?-12+i*1.1:88+i),a=an(i%2?'batakh':'batakh2',x,-43,1,{mode:'graze'});a.blk=null;const o=i*.8;a.brain=(a,dt)=>{const t=G.uTime.value*.12+o*.35,c=i<5?-14:84,X=c+Math.sin(t)*7,cz=-43+2.2*Math.sin(X*.035);a.root.position.set(X,-.62+Math.sin(G.uTime.value*1.7+o)*.015,cz+Math.sin(t*2.3+o)*1.1);a.root.rotation.y=Math.atan2(Math.cos(t)*7*.12,Math.cos(t*2.3+o)*.3);a.v=0}}
  for(const [t,x,z,n,r] of[['chirya',3.4,-3,5,2.5],['chirya',-18,8,4,2],['maina',9,15,3,2.5],['maina',88,2,3,3],['teetar',-70,30,3,4],['chirya',82,-72,5,4],['tota',100,-66,4,3],['maina',-90,28,3,4],['chirya',30,19,4,2],['teetar',40,-68,2,4]])for(let i=0;i<n;i++)an(t,x+(R()-.5)*r*2,z+(R()-.5)*r*2,R()*6,{R:r});
  {const b=HOMES.haveli.w(0,-1);for(let i=0;i<6;i++){const a=an('kabootar',b[0]+(R()-.5)*3,b[1]+(R()-.5)*3,R()*6,{R:0,mode:'stand',y:groundAt(b[0],b[1],9)});a.keep=1}}
  // hanging parrots, wild parrots and an eagle above
  for(const [h,x] of[['home',-1.85],['g4',-1.85]]){const p=HOMES[h].w(x,-.72),a=an('tota',p[0],p[1],HOMES[h].ry,{R:0,mode:'stand',y:1.42});a.blk=null;a.pinjra=1}
  const fly=(t,n,cx,cz,r,h,s,sc)=>{for(let i=0;i<n;i++){const a=an(t,cx,cz,0,{mode:'fly',y:h,s:sc});a.blk=null;a.flap=t==='baaz_u'?2.4:t==='chirya_u'?22:16;const o=i*.11+R()*.05,k=R()*6;a.brain=a=>{const T=G.uTime.value*s+o,rr=r+(i%3)*.9;a.root.position.set(cx+Math.cos(T)*rr,h+Math.sin(T*2.1+k)*1.3+(i%4)*.35,cz+Math.sin(T)*rr*.75);a.root.rotation.y=Math.atan2(-Math.sin(T)*Math.sign(s),Math.cos(T)*.75*Math.sign(s));a.root.rotation.z=Math.sign(s)*-.18}}};
  fly('tota_u',7,92,-76,16,8,.34);fly('chirya_u',8,-30,8,12,6.5,-.5);fly('kabootar_u',8,2,-20,15,10.5,.36);fly('baaz_u',1,30,-10,42,26,.11,1.5);fly('baaz_u',1,-60,40,36,30,-.1,1.5)}
let tk=0;
export function updJagah(dt,t,cam){if((tk-=dt)>0)return;tk=.2;const c=cam.position;for(const b of BD){const d=Math.hypot(b.x-c.x,b.z-c.z),R=S.q==='low'?26:S.q==='med'?38:52,v=d<R*1.1,n=Math.max(4,Math.floor(b.n*clamp(1.35-d/R)));for(const q of b.Q){q.visible=v;q.count=n}}}
