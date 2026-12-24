// real rigid-body physics (cannon-es) for the loose things of the village: ball, pots, fruit, pithu stones, tyre
import * as C from 'cannon-es';
import {THREE,V3,S,inst,clamp} from './core.js';
import {scene,hgt,groundAt,canalZ,STILL} from './world.js';
import {fx} from './sound.js';
export const things=[];let w,mG,mB,pl,cb={};const shards=[];
const HX=-150,HZ=-150,HS=2,HN=151,HM=151;
export function initPhys(cols,on){cb=on||{};w=new C.World({gravity:new C.Vec3(0,-9.8,0)});w.broadphase=new C.SAPBroadphase(w);w.allowSleep=true;w.solver.iterations=6;mG=new C.Material('g');mB=new C.Material('b');w.addContactMaterial(new C.ContactMaterial(mG,mB,{friction:.35,restitution:.62}));w.defaultContactMaterial.friction=.5;w.defaultContactMaterial.restitution=.12;
  const H=[];for(let i=0;i<HN;i++){H.push([]);for(let j=0;j<HM;j++)H[i].push(hgt(HX+i*HS,-(HZ+j*HS)))}
  // a heightfield is built in x-y with z up: turned -90 about x, its y runs towards -z
  const hf=new C.Body({mass:0,material:mG,shape:new C.Heightfield(H,{elementSize:HS})});hf.quaternion.setFromEuler(-Math.PI/2,0,0);hf.position.set(HX,0,-HZ);w.addBody(hf);
  for(const c of cols){const b=new C.Body({mass:0,material:mG});for(const q of c.b)b.addShape(new C.Box(new C.Vec3(Math.max(.03,(q[3]-q[0])/2),Math.max(.03,(q[4]-q[1])/2),Math.max(.03,(q[5]-q[2])/2))),new C.Vec3((q[0]+q[3])/2,(q[1]+q[4])/2,(q[2]+q[5])/2));b.position.set(c.x,c.y,c.z);b.quaternion.setFromEuler(0,Math.atan2(c.s,c.c),0);w.addBody(b)}
  for(const t of STILL)if(t.r>0){const b=new C.Body({mass:0,material:mG,shape:new C.Cylinder(t.r*.8,t.r*.8,4,8)});b.position.set(t.x,(t.y||0)+1.5,t.z);w.addBody(b)}
  pl=new C.Body({mass:0,type:C.Body.KINEMATIC,shape:new C.Sphere(.3)});pl.addShape(new C.Sphere(.26),new C.Vec3(0,.55,0));w.addBody(pl)}
/** kind: gend ball | matka breakable pot | phal fruit | pathar flat stone */
const K={gend:{r:.09,m:.25,mat:1,ld:.25},matka:{r:.21,m:2.2,oy:.23,ld:.3},phal:{r:.055,m:.15,ld:.35},pathar:{box:[.11,.0225,.11],m:.5,oy:.0225,ld:.05},tokri:{box:[.2,.12,.2],m:.8,oy:.12,ld:.2}};
export function mk(kind,o,x,y,z,opt={}){const u=opt.u,k=u?{box:u.slice(0,3),m:u[3],oy:u[1],ld:.12}:K[kind],mt=u?u[4]:kind==='matka'?'mitti':'';const s=k.r?new C.Sphere(k.r):new C.Box(new C.Vec3(...k.box));const b=new C.Body({mass:k.m,shape:s,material:k.mat?mB:undefined,linearDamping:k.ld,angularDamping:.45,sleepSpeedLimit:.18,sleepTimeLimit:.5});b.position.set(x,y+(k.oy||0),z);w.addBody(b);scene.add(o);const t={kind,o,b,oy:k.oy||0,r:k.r||.12,...opt};things.push(t);
  b.addEventListener('collide',e=>{const v=Math.abs(e.contact.getImpactVelocityAlongNormal());if(v>1.1){if(kind==='gend')fx('bounce',clamp(v/6));else if(kind==='pathar')fx('click');else if(mt==='mitti'&&v>3.6)t.smash=1;else if(mt==='loha')fx('bartan',clamp(v/5));else if(mt==='patthar')fx('khat');else if(mt==='naram')fx('step',.7);else fx('thud',clamp(v/6))}});sync(t);if(opt.sleep!==0)b.sleep();return t}
const _q=new THREE.Quaternion(),_v=V3();
function sync(t){const p=t.b.position,q=t.b.quaternion;t.o.quaternion.set(q.x,q.y,q.z,q.w);_v.set(0,-t.oy,0).applyQuaternion(t.o.quaternion);t.o.position.set(p.x+_v.x,p.y+_v.y,p.z+_v.z)}
export function remove(t){const i=things.indexOf(t);if(i>=0)things.splice(i,1);w.removeBody(t.b);scene.remove(t.o)}
/** once lifted, a thing no longer blocks the way it did while it stood in the house */
export function hold(t){t.held=true;t.b.type=C.Body.KINEMATIC;t.b.collisionResponse=false;t.b.velocity.setZero();t.b.angularVelocity.setZero()}
export function carry(t,p,ry){t.b.position.set(p.x,p.y+(t.kind==='gend'||t.kind==='phal'?0:t.kind==='cheez'?t.lift||0:.05),p.z);t.b.quaternion.setFromEuler(0,ry,0);sync(t)}
export function release(t,v){t.held=false;t.b.type=C.Body.DYNAMIC;t.b.collisionResponse=true;t.b.wakeUp();t.b.velocity.set(v.x,v.y,v.z);t.b.angularVelocity.set(v.z*3,0,-v.x*3);t.fly=v.length()>2.5?2.4:0}
export function put(t,x,y,z){t.b.position.set(x,y+t.oy,z);t.b.quaternion.set(0,0,0,1);t.b.velocity.setZero();t.b.angularVelocity.setZero();t.b.sleep();sync(t)}
export function smash(x,y,z){fx('smash');for(let i=0;i<9;i++){const o=inst('shard',{cast:false});o.scale.setScalar(.6+Math.random()*.6);const b=new C.Body({mass:.15,shape:new C.Box(new C.Vec3(.06,.03,.05)),linearDamping:.3,angularDamping:.4});b.position.set(x+(Math.random()-.5)*.2,y+.1+Math.random()*.2,z+(Math.random()-.5)*.2);b.velocity.set((Math.random()-.5)*3,1+Math.random()*1.6,(Math.random()-.5)*3);b.angularVelocity.set(Math.random()*9,Math.random()*9,Math.random()*9);w.addBody(b);scene.add(o);shards.push({o,b,oy:0,t:9})}}
/** people are light obstacles: a flying ball bounces off and `cb.hit` hears about it */
export function stepPhys(dt,P,people,active=true){if(!w)return;pl.position.set(P.p.x,active?P.p.y+.32:-50,P.p.z);const sp=P.h.speed;pl.velocity.set(Math.sin(P.ry)*sp,0,Math.cos(P.ry)*sp);
  if(sp>.1)for(const t of things)if(!t.held&&Math.abs(t.b.position.x-P.p.x)+Math.abs(t.b.position.z-P.p.z)<1.2){t.b.wakeUp();if(t.kind==='gend'&&sp>1&&Math.hypot(t.b.position.x-P.p.x,t.b.position.z-P.p.z)<.5&&t.b.position.y-P.p.y<.5&&!(t.kt>0)){t.kt=.5;t.b.velocity.set(Math.sin(P.ry)*sp*2.1,1.1+sp*.35,Math.cos(P.ry)*sp*2.1);fx('bounce',.6)}}
  w.step(1/60,dt,3);
  for(let i=things.length-1;i>=0;i--){const t=things[i];if(t.kt>0)t.kt-=dt;if(t.held)continue;if(t.b.sleepState!==2)sync(t);const p=t.b.position;
    if(p.y<-.75&&Math.abs(p.z-canalZ(p.x))<4){t.b.velocity.y+=dt*16;t.b.velocity.x=clamp(t.b.velocity.x+dt*.4,-9,.7);if(!t.wet){t.wet=1;fx('splash')}}else t.wet=0;
    if(p.y<-6||Math.max(Math.abs(p.x),Math.abs(p.z))>147){if(t.home)put(t,...t.home);else{remove(t);continue}}
    if(t.fly>0){t.fly-=dt;for(const h of people){if(!h.root.visible)continue;const q=h.root.position,dx=p.x-q.x,dz=p.z-q.z;if(dx*dx+dz*dz<.13&&p.y>q.y&&p.y<q.y+h.H){t.b.velocity.x*=-.35;t.b.velocity.z*=-.35;t.fly=0;fx('thud',.7);cb.hit&&cb.hit(h,t);break}}}
    if(t.smash){const a=[p.x,p.y-t.oy,p.z];if(cb.smash)cb.smash(t);remove(t);smash(...a)}}
  for(let i=shards.length-1;i>=0;i--){const s=shards[i];s.t-=dt;sync(s);if(s.t<0){w.removeBody(s.b);scene.remove(s.o);shards.splice(i,1)}}}
export const nearest=(x,z,y,r)=>{let b=null,d=r;for(const t of things){if(t.held||t.fixed)continue;const p=t.b.position,k=Math.hypot(p.x-x,p.z-z);if(k<d&&Math.abs(p.y-y)<1.3){d=k;b=t}}return b};
