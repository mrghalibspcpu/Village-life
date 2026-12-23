import {THREE,V3,clamp,lerp,ss,damp,S,G,tex,M,patch,inst} from './core.js';
import {scene,groundAt,hgt} from './world.js';
const Q=()=>new THREE.Quaternion(),PI=Math.PI;
const N=['pelvis','spine1','spine2','spine3','neck','head','claL','uaL','laL','hL','claR','uaR','laR','hR','thL','caL','foL','thR','caR','foR'],PAR=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,0,17,18];
const col=h=>new THREE.Color(h);
const PATV={none:0,dots:1,phul:2,stripe:3,check:4,block:5};
function humanMat(type,L){
  const pal=[col('#ffffff'),col(L.hair||(type==='dadi'?'#a9a49c':type==='baba'?'#cfccc4':'#0b0908')),col(L.kameez||'#c33'),col(L.shalwar||'#eee'),col(L.dupatta||'#fa4'),col(L.trim||'#e8b030'),col(L.shoe||'#4a2212'),col(L.beard||(type==='baba'?'#e8e6e0':'#0d0a09'))];
  const u={uPal:{value:pal},uTone:{value:new THREE.Color(...(L.tone||[1,1,1]))},uPat:{value:new THREE.Vector4(PATV[L.kp||'none'],PATV[L.sp||'none'],PATV[L.dp||'none'],L.hem?1:0)},uC2:{value:col(L.c2||'#f5d9a0')},uD2:{value:col(L.d2||L.trim||'#ffe9b0')},uHem:{value:M[type].joints[15][1]+.04*(M[type].height/1.7)}};
  const m=new THREE.MeshLambertMaterial({map:tex['skin_'+type],...(S.Q.normal?{normalMap:tex.fold_n,normalScale:new THREE.Vector2(.42,.42)}:{})});
  patch(m,'human',{vsPre:'attribute vec4 color;varying vec4 vK;varying vec3 vRP;',vs:'vK=color;vRP=position;',fsPre:`varying vec4 vK;varying vec3 vRP;uniform vec3 uPal[8],uTone,uC2,uD2;uniform vec4 uPat;uniform float uHem;
   vec3 patn(float k,vec2 p,vec3 a,vec3 b){if(k<.5)return a;if(k<1.5){vec2 q=fract(p*17.+vec2(step(1.,mod(p.y*17.,2.))*.5,0.))-.5;return mix(a,b,smoothstep(.17,.11,length(q)));}
    if(k<2.5){vec2 g=p*9.;g.x+=step(1.,mod(g.y,2.))*.5;vec2 q=fract(g)-.5;float r=length(q),t=atan(q.y,q.x);float f=smoothstep(.03,-.03,r-.25*(.62+.38*cos(t*6.)));vec3 c=mix(a,b,f);c=mix(c,a*.45,smoothstep(.09,.06,r));return c;}
    if(k<3.5)return mix(a,b,smoothstep(.62,.70,fract(p.x*22.))*.75);
    if(k<4.5){vec2 q=abs(fract(p*7.)-.5);float l=max(smoothstep(.40,.44,q.x),smoothstep(.40,.44,q.y));float l2=max(smoothstep(.06,.03,q.x),smoothstep(.06,.03,q.y));return mix(mix(a,b,l*.8),b*.55,l2*.4);}
    vec2 q=fract(p*11.)-.5;float d=abs(q.x)+abs(q.y);return mix(a,b,smoothstep(.34,.30,d)-smoothstep(.2,.16,d)*.6);}`,
   repl:[['#include <map_fragment>',`float id=floor(vK.a*255.+.5);{float nd_=length(vWPos-cameraPosition);if(nd_<1.5&&fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>(nd_-.7)/.8)discard;}vec3 sk=texture2D(map,vMapUv).rgb;vec3 cc=uPal[int(id)];vec2 cp=vMapUv;
     if(id<.5){float l_=dot(sk,vec3(.3,.6,.1));cc=mix(vec3(l_)*vec3(1.32,.98,.74),sk,.62)*uTone*vec3(1.,.95,.93);}
     else if(id<1.5||id>6.5){float st=texture2D(normalMapX,vec2(vRP.x*3.1+vRP.z*3.7,vRP.y*(id>6.5?.8:.7))).r;cc*=.55+.9*st;}
     else if(id<2.5){cc=patn(uPat.x,cp,cc,uC2);if(uPat.w>.5){float h=vRP.y-uHem;float b=smoothstep(.075,.07,h);cc=mix(cc,uPal[5],b);cc=mix(cc,cc*.5,b*step(.5,fract(cp.x*26.))*step(abs(h-.035),.016));}}
     else if(id<3.5)cc=patn(uPat.y,cp,cc,uC2);
     else if(id<4.5)cc=patn(uPat.z,cp,cc,uD2);
     float ao=id<.5?mix(vK.r,1.,.5):(id>2.5&&id<3.5)?max(vK.r,.66):max(vK.r,.30);cc*=ao;diffuseColor.rgb=cc;`]]},u);
  const ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('texture2D(normalMapX,','texture2D(tHairN,').replace('uniform vec3 uPal[8]','uniform sampler2D tHairN;uniform vec3 uPal[8]');s.uniforms.tHairN={value:tex.noise};
    if(S.Q.normal){s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec3 mapN=texture2D(normalMap,vNormalMapUv*vec2(1.7,1.15)).xyz*2.-1.;{float idn=floor(vK.a*255.+.5);if(idn<1.5||idn>4.5)mapN=vec3(0.,0.,1.);}'))}};
  return m}
const _a=V3(),_b=V3(),_c=V3(),_q=Q(),_q2=Q(),UP=V3(0,1,0);
const D=(x,y,z)=>V3(x,y,z).normalize();
export class Human{
  constructor(type,L={},x=0,z=0,ry=0){this.type=this.bt=type;const m=M[type];const root=this.root=new THREE.Group();this.scale=(L.s||1);root.scale.setScalar(this.scale);
    const jp=m.joints;this.B=jp.map((p,i)=>{const b=new THREE.Bone();b.name=N[i];const q=PAR[i]<0?[0,0,0]:jp[PAR[i]];b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);return b});PAR.forEach((p,i)=>{if(p>=0)this.B[p].add(this.B[i])});
    this.b={};N.forEach((n,i)=>this.b[n]=this.B[i]);this.T=this.B.map(()=>Q());this.jp=jp.map(p=>V3(...p));const inv=jp.map(p=>new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]));
    const mesh=this.mesh=new THREE.SkinnedMesh(m.geos[0],humanMat(type,L));mesh.add(this.B[0]);mesh.bind(new THREE.Skeleton(this.B,inv),new THREE.Matrix4());mesh.castShadow=true;mesh.receiveShadow=true;mesh.boundingSphere=new THREE.Sphere(V3(0,m.height/2,0),m.height*.95);root.add(mesh);
    const r=(a,b)=>this.jp[b].clone().sub(this.jp[a]);this.R={aL:[r(7,8),r(8,9)],aR:[r(11,12),r(12,13)],lL:[r(14,15),r(15,16)],lR:[r(17,18),r(18,19)]};
    this.H=m.height;this.hipY=jp[0][1];this.pel=V3(0,this.hipY,jp[0][2]);this.pelT=this.pel.clone();this.k=m.height/1.7;this.ph=Math.random()*9;this.pose='idle';this.P={};this.speed=0;this.gait=0;this.look=null;this.lookW=0;this.fast=false;
    root.position.set(x,groundAt(x,z,.8),z);root.rotation.y=ry;scene.add(root);this.t=Math.random()*20}
  lod(far){const m=M[this.type],g=far?(m.low||(m.low=cluster(m.geos[0],.055*m.height/1.7))):m.geos[0];if(this.mesh.geometry!==g)this.mesh.geometry=g}
  attach(o,bone,x=0,y=0,z=0,rx=0,ry=0,rz=0){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);this.b[bone].add(o);return o}
  set(n,x=0,y=0,z=0){this.T[N.indexOf(n)].setFromEuler(new THREE.Euler(x,y,z,'YXZ'))}
  limb(s,k,du,dl){const [ru,rl]=this.R[k+s],iu=k==='a'?(s==='L'?7:11):(s==='L'?14:17);_a.copy(ru).normalize();this.T[iu].setFromUnitVectors(_a,_b.copy(du).normalize());_q.copy(this.T[iu]).invert();_a.copy(rl).normalize();this.T[iu+1].setFromUnitVectors(_a,_b.copy(dl).normalize().applyQuaternion(_q));if(k==='l'){this.T[iu+2].copy(this.T[iu]).multiply(this.T[iu+1]).invert()}}
  /** two-bone IK: tgt relative to the root joint of the limb, in its parent's frame */
  ik(s,k,tgt,pole){const [ru,rl]=this.R[k+s],a=ru.length(),b=rl.length();const d=clamp(tgt.length(),Math.abs(a-b)+.01,(a+b)*.995),t=_c.copy(tgt).normalize().clone();const ca=(a*a+d*d-b*b)/(2*a*d),A=Math.acos(clamp(ca,-1,1));const p=pole.clone().addScaledVector(t,-pole.dot(t)).normalize();const du=t.clone().multiplyScalar(Math.cos(A)).addScaledVector(p,Math.sin(A)),dl=t.multiplyScalar(d).addScaledVector(du,-a);this.limb(s,k,du,dl)}
  /** hand reach: point in character-root space (metres, unscaled), spine assumed at rest+lean handled by caller */
  reach(s,x,y,z,pole=V3(s==='L'?.6:-.6,-.7,-.5)){const j=this.jp[s==='L'?7:11];const o=this.pelT.y-this.hipY,oz=this.pelT.z-this.jp[0].z;const v=V3(x-j.x,y-j.y-o,z-j.z-oz);v.applyQuaternion(_q2.copy(this.T[1]).multiply(this.T[2]).multiply(this.T[3]).invert());this.ik(s,'a',v,pole)}
  footIK(s,x,y,z,pole=V3(0,.2,1)){const j=this.jp[s==='L'?14:17],off=V3(j.x+this.pelT.x,j.y-this.hipY+this.pelT.y,j.z-this.jp[0].z+this.pelT.z);this.ik(s,'l',V3(x,y,z).sub(off).applyQuaternion(_q2.copy(this.T[0]).invert()),pole)}
  update(dt){this.t+=dt;const t=this.t+this.ph,k=this.k,p=this.P,T=this.T;for(const q of T)q.identity();this.pelT.set(0,this.hipY,this.jp[0].z);const w=1;const arms=(x=.14,f=0,b=.12)=>{this.limb('L','a',D(x,-1,f),D(x*.4,-1,f+b));this.limb('R','a',D(-x,-1,f),D(-x*.4,-1,f+b))};
    const br=Math.sin(t*1.7)*.012;const F=this[('p_'+this.pose)]||this.p_idle;F.call(this,t,dt,k,p,arms,br);
    if(this.extra)this.extra(this,t,dt);
    // look-at
    const wy=this.root.rotation.y;let ly=0,lx=0;if(this.look&&!this.noLook){_a.copy(this.look).sub(this.root.position);const an=Math.atan2(_a.x,_a.z)-wy;ly=clamp(((an+PI*3)%(PI*2))-PI,-1.1,1.1);if(Math.abs(((an+PI*3)%(PI*2))-PI)>2)ly=0;lx=clamp(-Math.atan2(_a.y-(this.eyeH||1.3)*this.scale,Math.hypot(_a.x,_a.z)),-.5,.5)}
    this.ly=damp(this.ly||0,ly,5,dt);this.lx=damp(this.lx||0,lx,5,dt);if(this.ly||this.lx){_q.setFromEuler(new THREE.Euler(this.lx*.6,this.ly*.62,0,'YXZ'));T[5].premultiply(_q);_q.setFromEuler(new THREE.Euler(this.lx*.3,this.ly*.3,0,'YXZ'));T[4].premultiply(_q)}
    const a=this.snap?1:1-Math.exp(-(this.fast?26:11)*dt);this.snap=false;for(let i=0;i<20;i++)this.B[i].quaternion.slerp(T[i],a);this.B[0].position.lerp(this.pelT,a)}
  // ---------- poses
  p_idle(t,dt,k,p,arms,br){const s=Math.sin(t*.55);this.pelT.x=s*.018;arms(.17+.02*s,.03,.16);this.limb('L','l',D(.045-s*.02,-1,.01),D(.02-s*.02,-1,-.03));this.limb('R','l',D(-.045-s*.02,-1,.01),D(-.02-s*.02,-1,-.03));this.set('spine2',br+.02,Math.sin(t*.4)*.05);this.set('spine3',br);this.set('head',Math.sin(t*.7)*.04,Math.sin(t*.37)*.16);this.pelT.y-=.006*k}
  p_talk(t,dt,k,p,arms,br){this.p_idle(t,dt,k,p,arms,br);const g=Math.sin(t*2.3),h=Math.sin(t*1.7+1);this.limb('R','a',D(-.22,-1,.22),D(-.15+.2*g,-.05+.25*h,1));if(h>.2)this.limb('L','a',D(.22,-1,.15),D(.2,-.3+.2*g,1));this.set('head',.05*g,.08*h,.03*g)}
  p_walk(t,dt,k,p,arms,br){const v=this.speed,run=ss(2.4,3.6,v),c=v/(lerp(1.05,1.75,run)*k*.62)*PI*.5;this.gait+=c*dt*1.32;const g=this.gait,am=clamp(v/1.4,.25,1);
    const leg=(s,ph)=>{const a=Math.sin(g+ph),fw=lerp(.40,.78,run)*am,kn=lerp(.62,1.35,run)*am;const th=a*fw+run*.16,bend=Math.max(0,Math.cos(g+ph))*kn+.07+run*.28;const x=s==='L'?.03:-.03;this.limb(s,'l',D(x,-Math.cos(th),Math.sin(th)),D(x,-Math.cos(th-bend),Math.sin(th-bend)));const ip=s==='L'?16:19;_q.setFromEuler(new THREE.Euler(clamp(bend*.55-Math.max(0,a)*.35,-.4,.8),0,0));T_mul(this.T[ip],_q)};leg('L',0);leg('R',PI);
    this.pelT.y+=(Math.abs(Math.cos(g))*.035*am-.03*am-run*.03)*k;const sw=lerp(.42,.75,run)*am,el=lerp(.28,1.45,run);
    if(!this.carry){for(const [s,ph,sx] of[['L',PI,1],['R',0,-1]]){const a=Math.sin(g+ph)*sw+run*-.1;this.limb(s,'a',D(sx*.15,-Math.cos(a),Math.sin(a)),D(sx*(.05-.25*run),-Math.cos(a+el),Math.sin(a+el)))}}
    this.set('pelvis',0,Math.sin(g)*.10*am,Math.cos(g)*.025*am);this.set('spine1',.03+run*.13,-Math.sin(g)*.06*am);this.set('spine3',.02+run*.05,-Math.sin(g)*.10*am);this.set('head',-.03-run*.12,Math.sin(g)*.05);
    if(this.carry==='head'){this.limb('R','a',D(-.75,.55,.25),D(.35,1,.02));const a=Math.sin(g+PI)*.3;this.limb('L','a',D(.16,-1,a),D(.05,-1,a+.2))}
    else if(this.carry==='tyre'){const a=Math.sin(g*2)*.2;this.limb('R','a',D(-.12,-1,.35+a),D(0,-.75,1));this.limb('L','a',D(.2,-1,-Math.sin(g)*.6),D(0,-.6,.7))}
    else if(this.carry==='bundle'){this.limb('R','a',D(-.7,.6,.2),D(.3,1,0));this.limb('L','a',D(.7,.6,.2),D(-.3,1,0))}
    else if(this.carry==='cycle'){this.limb('L','a',D(.55,-.62,.62),D(.3,-.3,1));this.limb('R','a',D(-.15,-1,Math.sin(g)*.4),D(-.02,-1,Math.sin(g)*.4+.2))}
    else if(this.carry==='thaal'){this.limb('L','a',D(.12,-1,.35),D(-.12,-.1,1));this.limb('R','a',D(-.12,-1,.35),D(.12,-.1,1))}
    else if(this.carry==='plough'){this.limb('R','a',D(-.05,-.8,.7),D(.12,-.35,1));this.limb('L','a',D(.2,-1,.1),D(0,-.7,.7));this.set('spine1',.25)}}
  p_carry(t,dt,k,p,arms,br){this.p_idle(t,dt,k,p,arms,br);if(this.carry!=='head')return;this.limb('R','a',D(-.75,.55,.25),D(.35,1,.02));this.set('head',0,0,0)}
  sitBase(k,h,back=0){this.pelT.y=h+.11*k;this.pelT.z+=back}
  p_sit(t,dt,k,p,arms,br){const h=(p.h??.44)/this.scale;this.sitBase(k,h);const s=Math.sin(t*.3);for(const [sd,x] of[['L',1],['R',-1]])this.footIK(sd,x*(.13+.02*s)*k,Math.max(.07*k,p.hang?h-.40*k:0),this.pelT.z+(.46-(p.tuck||0))*k,V3(x*.25,.6,1));this.set('spine1',.10+br+(p.lean||0));this.set('spine2',.06,s*.06);this.set('head',Math.sin(t*.8)*.05-.05,Math.sin(t*.43)*.25);
    this.reach('L',.13*k,h+.27*k,this.pelT.z+.30*k);this.reach('R',-.13*k,h+.27*k,this.pelT.z+.30*k);
    if(p.act==='hookah'){const u=ss(-.2,.5,Math.sin(t*.45));this.reach('R',lerp(-.14,-.02,u)*k,h+lerp(.42,.60,u)*k,this.pelT.z+lerp(.42,.26,u)*k)}
    if(p.act==='talk'){const g=Math.sin(t*2.1),u=ss(-.1,.4,Math.sin(t*.5));this.reach('R',-.22*k,h+(.42+.10*g*u)*k,this.pelT.z+(.38+.05*g)*k)}
    if(p.act==='chai'){const u=ss(.3,.8,Math.sin(t*.6));this.reach('R',lerp(-.12,-.02,u)*k,h+lerp(.36,.60,u)*k,this.pelT.z+lerp(.34,.24,u)*k)}
    if(p.act==='khaddi'){const g=Math.sin(t*2.4);this.reach('L',(.22+.12*g)*k,h+.30*k,this.pelT.z+.50*k);this.reach('R',(-.22+.12*g)*k,h+.30*k,this.pelT.z+.50*k);this.set('spine1',.28+.05*Math.sin(t*4.8));this.set('head',.25,.2*g)}
    if(p.act==='stick'){this.reach('R',-.10*k,h+.42*k,this.pelT.z+.42*k);this.reach('L',.02*k,h+.45*k,this.pelT.z+.42*k)}}
  p_cross(t,dt,k,p,arms,br){const h=(p.h||0)/this.scale;this.pelT.y=h+.085*k;for(const [s,x] of[['L',1],['R',-1]])this.limb(s,'l',D(x*.85,-.02,.72),D(-x*1.,-.10,x>0?.18:.32));this.set('spine1',.12+br);this.set('spine2',.06);this.set('head',.04*Math.sin(t*.8),.2*Math.sin(t*.33));
    this.reach('L',.26*k,h+.24*k,this.pelT.z+.28*k);this.reach('R',-.26*k,h+.24*k,this.pelT.z+.28*k);
    if(p.act==='spin'){const a=t*3.2;this.reach('R',-.30*k,h+(.42+.10*Math.sin(a))*k,this.pelT.z+(.42+.10*Math.cos(a))*k);const u=.5+.5*Math.sin(t*1.1);this.reach('L',(.22+.12*u)*k,h+(.34+.26*u)*k,this.pelT.z+(.40-.12*u)*k);this.set('head',.18,-.12)}
    if(p.act==='sew'){const g=Math.sin(t*2.6);this.reach('L',.07*k,h+.30*k,this.pelT.z+.30*k);this.reach('R',(-.05-.10*Math.max(0,g))*k,h+(.32+.12*Math.max(0,g))*k,this.pelT.z+.32*k);this.set('head',.38,0);this.set('spine1',.25)}
    if(p.act==='belan'){const g=Math.sin(t*4.5);this.reach('L',.09*k,h+.10*k,this.pelT.z+(.42+.05*g)*k);this.reach('R',-.09*k,h+.10*k,this.pelT.z+(.42+.05*g)*k);this.set('spine1',.35+.05*g);this.set('head',.2,0)}
    if(p.act==='tali'){const c=Math.max(0,Math.sin(t*5))*.12;this.reach('L',(.03+c)*k,h+.44*k,this.pelT.z+.30*k);this.reach('R',(-.03-c)*k,h+.44*k,this.pelT.z+.30*k)}
    if(p.act==='tasbih'){this.reach('R',-.10*k,h+(.30+.01*Math.sin(t*3))*k,this.pelT.z+.28*k)}}
  p_squat(t,dt,k,p,arms,br){const h=(p.h||0)/this.scale;this.pelT.y=h+.27*k;this.pelT.z-=.10*k;for(const [s,x] of[['L',1],['R',-1]])this.footIK(s,x*.15*k,h+.07*k,.06*k,V3(x*.35,.5,1));this.set('spine1',.42);this.set('spine2',.22+br);this.set('head',-.18+.05*Math.sin(t),.15*Math.sin(t*.5));
    if(!p.act){this.reach('L',.15*k,h+.46*k,.34*k);this.reach('R',-.15*k,h+.46*k,.34*k)}
    if(p.act==='cook'){const g=t*2.2;this.reach('R',(-.06+.06*Math.sin(g))*k,h+.34*k,(.52+.06*Math.cos(g))*k);this.reach('L',.16*k,h+.44*k,.36*k)}
    if(p.act==='wash'){const g=Math.sin(t*5);this.reach('R',-.07*k,h+(.16+.10*Math.max(0,g))*k,(.48+.05*g)*k);this.reach('L',.07*k,h+.13*k,.50*k)}
    if(p.act==='chaak'){const g=Math.sin(t*1.1)*.03;this.reach('L',.10*k,h+(.36+g)*k,.62*k);this.reach('R',-.10*k,h+(.36+g)*k,.62*k);this.set('spine1',.55);this.set('head',.12,.05*g)}
    if(p.act==='kanche'){const u=ss(.4,.95,Math.sin(t*.8));this.reach('R',-.05*k,h+.10*k,(.42+.10*u)*k);this.reach('L',.05*k,h+.09*k,.44*k);this.set('spine1',.62);this.set('head',-.1)}
    if(p.act==='milk'){const g=Math.sin(t*5);this.reach('R',-.06*k,h+(.42+.07*g)*k,.50*k);this.reach('L',.06*k,h+(.42-.07*g)*k,.50*k)}
    if(p.act==='cut'){const g=Math.sin(t*3);this.reach('L',.06*k,h+.34*k,.50*k);this.reach('R',(-.22+.18*g)*k,h+.14*k,(.42-.06*g)*k)}
    if(p.act==='dana'){this.reach('L',.10*k,h+.36*k,.32*k);const g=ss(0,1,Math.sin(t*1.6));this.reach('R',-.12*k,h+lerp(.38,.30,g)*k,lerp(.30,.60,g)*k)}}
  p_bend(t,dt,k,p,arms,br){const g=Math.sin(t*2.2);this.limb('L','l',D(.10,-1,.12),D(.05,-1,-.18));this.limb('R','l',D(-.10,-1,-.05),D(-.05,-1,-.12));this.pelT.y-=.03*k;this.pelT.z-=.1*k;this.set('spine1',.62);this.set('spine2',.32);this.set('head',-.2);
    if(p.act==='sweep'){this.limb('R','a',D(-.05+.25*g,-1,.35),D(.1+.35*g,-1,.2));this.limb('L','a',D(.3,-.7,-.4),D(-.4,-.4,.1))}
    else if(p.act==='tandoor'){this.limb('R','a',D(-.02,-1,.55+.1*g),D(.04,-1,.45));this.limb('L','a',D(.35,-1,.2),D(.05,-.8,.6))}
    else{this.limb('R','a',D(-.05,-1,.3),D(.1,-1,.15));this.limb('L','a',D(.05,-1,.3),D(-.1,-1,.15))}}
  p_pull(t,dt,k,p,arms,br){const g=p.g??(t*2.4);this.limb('L','l',D(.09,-1,.18),D(.04,-1,-.10));this.limb('R','l',D(-.09,-1,-.16),D(-.04,-1,-.22));this.set('spine1',.12+.08*Math.sin(g));this.set('head',.15);const a=Math.sin(g),c=Math.cos(g);this.reach('R',-.03*k,(1.12+.22*a)*k,(.42+.05*c)*k);this.reach('L',.03*k,(1.12-.22*a)*k,(.42-.05*c)*k)}
  p_kite(t,dt,k,p,arms,br){this.p_idle(t,dt,k,p,arms,br);const a=t*3.1;this.set('spine2',-.10);this.set('head',-.38,.05*Math.sin(t));this.limb('R','a',D(-.18,-.75,.6),D(.05,.35+.25*Math.sin(a),1));this.limb('L','a',D(.18,-.8,.5),D(-.05,.15-.25*Math.sin(a),1))}
  p_bat(t,dt,k,p,arms,br){const s=p.s||0;this.limb('L','l',D(.14,-1,.12),D(.05,-1,-.14));this.limb('R','l',D(-.14,-1,-.06),D(-.05,-1,-.10));this.pelT.y-=.04*k;this.set('spine1',.22,lerp(-.35,.55,s));this.set('spine3',.1,lerp(-.3,.5,s));this.set('head',.12,lerp(.5,-.5,s));this.limb('R','a',D(lerp(-.6,.35,s),-.55-.3*s,lerp(-.1,.8,s)),D(lerp(-.2,.7,s),lerp(.4,-.4,s),.7));this.limb('L','a',D(lerp(-.2,.4,s),-.8,.5),D(lerp(-.5,.5,s),lerp(.1,-.3,s),.7))}
  p_throw(t,dt,k,p,arms,br){this.p_idle(t,dt,k,p,arms,br);const s=p.s||0;this.limb('R','a',D(-.2,lerp(.3,-.6,s),lerp(-.7,1,s)),D(0,lerp(.8,-.2,s),lerp(0,1,s)))}
  p_reachup(t,dt,k,p,arms,br){this.p_idle(t,dt,k,p,arms,br);this.set('spine2',-.12);this.set('head',-.45);this.limb('R','a',D(-.12,1,.3),D(-.02,1,.12+.05*Math.sin(t*4)));this.pelT.y+=.03*k}
  p_swing(t,dt,k,p,arms,br){const a=p.a||0;this.sitBase(k,(p.h??.5));this.pelT.y=(p.h||0)+.11*k;this.limb('L','l',D(.08,-.1,1),D(.04,-1+Math.max(0,a)*.7,.15+a*1.1));this.limb('R','l',D(-.08,-.1,1),D(-.04,-1+Math.max(0,a)*.7,.15+a*1.1));this.set('spine1',-a*.35);this.reach('L',.29/this.scale,this.pelT.y+.62*k,.02);this.reach('R',-.29/this.scale,this.pelT.y+.62*k,.02);this.set('head',a*.2)}
  p_lie(t,dt,k,p,arms,br){const h=(p.h||.47)/this.scale;this.pelT.set(0,h+.12*k,0);this.set('pelvis',-PI/2);this.limb('L','l',D(.06,-1,.0),D(.02,-1,-.02));this.limb('R','l',D(-.10,-.85,.5),D(-.02,-1,-.55));this.limb('L','a',D(.65,.75,-.1),D(-.9,.55,-.1));this.limb('R','a',D(-.2,-1,.05),D(.6,-.7,.45));this.set('head',.25+br)}
  p_swim(t,dt,k,p,arms,br){this.pelT.set(0,.95*k,0);this.set('pelvis',1.15);this.set('head',-.8);const g=t*4;this.limb('L','l',D(.05,-1,.3*Math.sin(g*2)),D(.02,-1,.25*Math.sin(g*2)-.2));this.limb('R','l',D(-.05,-1,-.3*Math.sin(g*2)),D(-.02,-1,-.25*Math.sin(g*2)-.2));for(const [s,x,o] of[['L',1,0],['R',-1,PI]]){const a=g+o;this.limb(s,'a',D(x*.35,Math.cos(a),Math.sin(a)*.9),D(x*.1,Math.cos(a)+.35,Math.sin(a)))}}
  p_kikli(t,dt,k,p,arms,br){this.limb('L','a',D(-.05,-.35,1),D(-.35,.1,1));this.limb('R','a',D(.05,-.35,1),D(.35,.0,1));this.set('spine1',-.16);this.set('spine2',-.10);this.set('head',-.1);const g=t*9;const s=Math.sin(g);this.limb('L','l',D(.05,-1,.28+.12*s),D(.0,-1,.05-.2*Math.max(0,s)));this.limb('R','l',D(-.05,-1,.28-.12*s),D(0,-1,.05-.2*Math.max(0,-s)));this.pelT.y-=.03}
  p_hop(t,dt,k,p,arms,br){const u=Math.sin((p.u||0)*PI);arms(.55,.1,.3);this.limb('L','l',D(.03,-1,.1+.2*u),D(.02,-1,-.12+.1*u));this.limb('R','l',D(-.05,-1,.35),D(-.02,-.35,-1));this.set('spine1',.12);this.pelT.y-=.02+.03*(1-u)}
  p_chatai(t,dt,k,p,arms,br){this.p_cross(t,dt,k,p,arms,br)}
  p_hathora(t,dt,k,p,arms,br){const s=p.s||0;this.p_idle(t,dt,k,p,arms,br);this.set('spine1',.18+.22*s);this.set('head',.28);this.limb('R','a',D(-.25,lerp(.35,-.75,s),lerp(.25,.75,s)),D(0,lerp(1,-.25,s),lerp(.15,1,s)));this.limb('L','a',D(.1,-.9,.45),D(-.12,-.35,1))}
  p_dhol(t,dt,k,p,arms,br){this.p_idle(t,dt,k,p,arms,br);const f=p.v??.35,g=Math.sin(t*7.4)*f,q=Math.sin(t*14.8)*f;this.limb('R','a',D(-.55,-.8,.32),D(.15,-.25+.6*g,.8));this.limb('L','a',D(.55,-.8,.32),D(-.15,-.25+.6*q,.8));this.set('pelvis',0,.12*g,.05*g);this.set('spine2',.05,.1*g)}
  p_nach(t,dt,k,p,arms,br){const b=t*2*PI*1.19,s=Math.sin(b),c=Math.sin(b*.5),u=Math.max(0,s);this.pelT.y-=(.05-.05*Math.abs(s))*k;this.pelT.x=c*.05;this.limb('L','l',D(.08,-1,c>0?.35*u:.05),D(.03,-1,c>0?-.4*u:-.08));this.limb('R','l',D(-.08,-1,c<0?.35*u:.05),D(-.03,-1,c<0?-.4*u:-.08));const m=p.m||0;if(m===0){this.limb('L','a',D(.5,.45+.3*s,.3),D(-.1,1,.15*c));this.limb('R','a',D(-.5,.45+.3*s,.3),D(.1,1,.15*c))}else{const v=.5+.5*c;this.limb('L','a',D(.6,lerp(-.4,.7,v),.4),D(-.25,.7,.4));this.limb('R','a',D(-.6,lerp(.7,-.4,v),.4),D(.25,.7,.4))}this.set('pelvis',0,.18*c,.07*c);this.set('spine2',0,-.15*c,-.06*c);this.set('head',0,.15*c,.08*s)}
  p_wave(t,dt,k,p,arms,br){this.p_idle(t,dt,k,p,arms,br);this.limb('R','a',D(-.7,.45,.2),D(-.15+.4*Math.sin(t*7),1,.15))}
  p_drive(t,dt,k,p,arms,br){this.p_sit(t,dt,k,{h:p.h,tuck:.02,hang:1},arms,br);const h=p.h/this.scale;this.reach('R',-.10*k,h+(.40+.03*Math.sin(t*2))*k,this.pelT.z+.42*k);this.reach('L',.10*k,h+.38*k,this.pelT.z+.42*k)}
}
// cheap far LOD: snap vertices to a grid and drop the triangles that collapse
function cluster(g,s){const p=g.attributes.position,c=g.attributes.color,ix=g.index.array,rep=new Map(),r=new Uint32Array(p.count);for(let i=0;i<p.count;i++){const id=c.getW(i)*255|0,k=Math.round(p.getX(i)/s)+','+Math.round(p.getY(i)/s)+','+Math.round(p.getZ(i)/s)+','+id;if(!rep.has(k))rep.set(k,i);r[i]=rep.get(k)}const o=[],seen=new Set();for(let i=0;i<ix.length;i+=3){const a=r[ix[i]],b=r[ix[i+1]],d=r[ix[i+2]];if(a===b||b===d||a===d)continue;o.push(a,b,d)}const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(new Uint16Array(o),1));return q}
const T_mul=(a,b)=>a.multiply(b);
// --------- animals ----------
const animMat=()=>animMat.m||(animMat.m=(()=>{const m=new THREE.MeshLambertMaterial({vertexColors:true});return patch(m,'animal',{fsPre:'varying vec2 vF;uniform sampler2D uNoise;',vsPre:'varying vec2 vF;',vs:'vF=uv;',fs:'{float f_=texture2D(uNoise,vF*vec2(.9,1.1)).r,f2_=texture2D(uNoise,vF*vec2(13.,3.6)).g;diffuseColor.rgb*=.78+.20*f_+.20*f2_;}'})})());
export class Animal{
  constructor(type,x,z,ry=0,o={}){const m=M[type];this.type=type;const g=this.root=new THREE.Group();const s=o.s||1;g.scale.setScalar(s);this.B=m.joints.map((p,i)=>{const b=new THREE.Bone(),q=m.parents[i]<0?[0,0,0]:m.joints[m.parents[i]];b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);return b});m.parents.forEach((p,i)=>{if(p>=0)this.B[p].add(this.B[i])});this.b={};m.names.forEach((n,i)=>this.b[n]=this.B[i]);this.y0=m.joints[0][1];
    const q=this.mesh=new THREE.SkinnedMesh(m.geos[0],animMat());q.add(this.B[0]);q.bind(new THREE.Skeleton(this.B,m.joints.map(p=>new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]))),new THREE.Matrix4());q.castShadow=true;q.receiveShadow=true;const R=m.geos[0].boundingSphere||(m.geos[0].computeBoundingSphere(),m.geos[0].boundingSphere);q.boundingSphere=new THREE.Sphere(R.center.clone(),R.radius*1.2);g.add(q);
    g.position.set(x,o.y??groundAt(x,z,.6),z);g.rotation.y=ry;scene.add(g);this.t=Math.random()*50;this.v=0;this.gait=0;this.mode=o.mode||'graze';this.home=V3(x,0,z);this.R=o.R||0;this.bird=!!this.b.wl;this.graze=0;this.o=o;this.tm=Math.random()*4;this.tr=ry}
  update(dt){this.t+=dt;const t=this.t,b=this.b;if(this.brain)this.brain(this,dt);else if(this.R)this.wander(dt);
    if(this.mode==='fly'){const f=Math.sin(t*(this.flap||13));b.wl.rotation.z=f*.8;b.wr.rotation.z=-f*.8;b.ll.rotation.x=b.lr.rotation.x=1.2;b.head.rotation.x=.1;return}
    this.gait+=this.v*dt*(this.bird?16:this.y0>.9?3.4:6.2);const g=this.gait,a=clamp(this.v/(this.bird?.4:.8),0,1);
    if(this.bird){const pk=this.v<.05?ss(.55,.9,Math.sin(t*1.3+Math.sin(t*.37)*4)):0;const q=pk*(.75+.25*Math.sin(t*14));b.neck.rotation.x=q*1.5+Math.sin(g*2)*.12*a;b.head.rotation.x=-q*.3;b.head.rotation.y=(1-pk)*Math.sin(t*2.7)*.4*(Math.sin(t*1.1)>0?1:-.4);b.body.rotation.x=q*.35;b.ll.rotation.x=Math.sin(g)*.75*a;b.lr.rotation.x=-Math.sin(g)*.75*a;return}
    const L=(u,l,ph)=>{const s=Math.sin(g+ph);b[u].rotation.x=-s*.42*a;b[l].rotation.x=Math.max(0,Math.cos(g+ph))*.75*a*(u[0]==='b'?.8:1)};L('fl','fl2',0);L('br','br2',.5);L('fr','fr2',PI);L('bl','bl2',PI+.5);b.body.position.y=this.y0+Math.abs(Math.sin(g))*.012*a*this.y0;
    this.graze=damp(this.graze,this.mode==='graze'&&this.v<.05?ss(-.5,.2,Math.sin(t*.17+this.home.x)):this.mode==='eat'?.45:0,1.5,dt);const G_=this.graze,ch=Math.sin(t*5)*.04*(G_>.3);b.neck.rotation.x=G_*(this.y0>.9?1.02:1.15)+Math.sin(t*.7)*.04+Math.sin(g*2)*.03*a;b.head.rotation.x=G_*-.15+ch;b.head.rotation.y=(1-G_)*Math.sin(t*.45)*.3;b.neck.rotation.y=(1-G_)*Math.sin(t*.23)*.25;b.tail.rotation.z=Math.sin(t*2.1)*.28*(.4+.6*Math.max(0,Math.sin(t*.5)));b.tail.rotation.x=.08;if(this.type==='dog')b.tail.rotation.z=Math.sin(t*9)*.4}
  wander(dt){this.tm-=dt;const p=this.root.position;if(this.tm<0){this.tm=2+Math.random()*(this.bird?3:9);if(Math.random()<(this.bird?.6:.45)){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*this.R;this.go=V3(this.home.x+Math.cos(a)*r,0,this.home.z+Math.sin(a)*r)}else this.go=null}
    let v=0;if(this.go){const dx=this.go.x-p.x,dz=this.go.z-p.z,d=Math.hypot(dx,dz);if(d<.25)this.go=null;else{this.tr=Math.atan2(dx,dz);v=this.sp||(this.bird?.45:.55)}}this.steer(v,dt)}
  steer(v,dt){const p=this.root.position;this.v=damp(this.v,v,5,dt);let d=(this.tr-this.root.rotation.y)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;this.root.rotation.y+=clamp(d,-1,1)*(1-Math.exp(-(this.bird?7:2.6)*dt));if(this.v>.02){p.x+=Math.sin(this.root.rotation.y)*this.v*dt;p.z+=Math.cos(this.root.rotation.y)*this.v*dt;p.y=groundAt(p.x,p.z,p.y+.2)}}
}
