// the player, the camera, and everything you can do in the village
import {THREE,V3,S,G,M,mats,inst,clamp,lerp,ss,damp,dampAng} from './core.js';
import {scene,HOMES,PTS,FIELDS,ROADX,TREES,TOD,groundAt,hgt,collide,rayHit,canalZ,cutCrop} from './world.js';
import {Human} from './people.js';
import {people,animals,talkers,spots,toys,seatOf,handPos,hold,drop,updHolds,headPot,look,mkKite,kites} from './village.js';
import {UI,ACT,MEM,TALK,QISSA,LINES} from './text.js';
import {$,tr,txt,show,say,clearSay,nextLine,talking,note,meter,meterPos,setAct,memory,st,save,fade,panel,record,xp,buzz} from './ui.js';
import {fx} from './sound.js';
import {ev,talkTo,updKaam,kaamGuide,kaamWho,kaam,openKaam} from './kaam.js';
import {who,setFollow} from './life.js';
import {choosing,talkH,TALKB} from './ui.js';import {route,noRoute} from './naksha.js';import {bag} from './jhola.js';
const PI=Math.PI;
export const P={h:null,p:V3(1.6,0,15.6),vy:0,yaw:.02,pit:.2,dist:3.7,cd:3.7,fp:false,act:null,ry:PI,swim:0,wetT:0,runT:0,radio:0};
export const inp={x:0,y:0,run:0,tap:0,held:false,ex:0};
export const LK={man:{kameez:'#cdbb93',shalwar:'#cdbb93',tone:[1,1,1]},woman:{kameez:'#0f7f6c',shalwar:'#f2b632',dupatta:'#d7263d',trim:'#f6c945',c2:'#ffe6a0',kp:'phul',hem:1},boy:{kameez:'#3e6fa8',shalwar:'#e8dfc8'},girl:{kameez:'#d43d6a',shalwar:'#f3c63f',kp:'phul',c2:'#ffe6a0',hem:1}};
export function setWho(w){const o=P.h;if(o&&P.act)endAct();if(P.carry)dropPot();const h=new Human(w,LK[w],P.p.x,P.p.z,P.ry);if(o)scene.remove(o.root);P.h=h;h.eyeH=h.H*.93;st.who=w;save();kaamWho();h.noLook=false;return h}
const D2=(x,z)=>Math.hypot(P.p.x-x,P.p.z-z);
// ------------- things you can do ----------------
const line=k=>LINES[k];
function sitAt(o){return()=>start({k:o.k,pos:()=>o.pos,ry:o.ry,y:o.y,pose:o.pose||'cross',P:o.P||{},lines:o.lines,mem:o.mem,on:o.on,off:o.off,upd:o.upd,pit:o.pit,dist:o.dist})}
export const THINGS=[];export const add=(x,z,r,label,go,o={})=>{THINGS.push({x,z,r,label,go,...o})};
export const WHERE={};
export function buildGame(){
  const hm=HOMES.home,w=(h,x,z)=>h.w(x,z);
  // baithak
  const q1=spots.sit;add(q1[0],q1[1],1.3,ACT.sit,sitAt({pos:[q1[0],q1[1]],ry:q1[2],pose:'sit',P:{},lines:'sit',mem:'baithak'}));WHERE.baithak=[q1[0],q1[1]];
  const q2=spots.sit2;add(q2[0],q2[1],1.25,ACT.radio,sitAt({k:'radio',pos:[q2[0],q2[1]],ry:q2[2],pose:'sit',lines:'radio',mem:'radio',on:()=>{P.radio=1},off:()=>{P.radio=0}}));WHERE.radio=[q2[0],q2[1]];
  const b=spots.baba.root.position.clone();let qi=0;const qs=()=>{start({pos:()=>[2.75,1.75],ry:Math.atan2(b.x-2.75,b.z-1.75),pose:'cross',P:{},custom:QISSA[qi++%QISSA.length],who:TALK.baba[0],h:who.baba,mem:'baithak'})};kaam.qissa=qs;kaam.guide=id=>{const h=who[id];guide={id:null,p:()=>h.inn?null:[h.root.position.x,h.root.position.z],l:TALK[id][0]}};add(b.x-.9,b.z+.2,1.35,ACT.qissa,qs,{ok:()=>who.baba.life.at==='kaam'});
  // well -> home
  const q3=spots.well;WHERE.kuwan=q3;const me=()=>P.carry;add(q3[0],q3[1],1.5,ACT.well,()=>{if(P.carry)return say(null,line('full'));let g=0,n=0;start({pos:()=>q3,ry:spots.wellRy,pose:'pull',P:{g:0},label:ACT.pull,upd(dt){this.v=damp(this.v||0,0,1.5,dt);g+=this.v*dt;P.h.P.g=g;meterPos(clamp(g/16,0,1));if(g>16){endAct();givePot();say(null,line('matka'))}},tap(){this.v=Math.min(6,(this.v||0)+2.6);fx('pull');if(++n%2)fx('splash')},on(){meter(true,.96,1)},off(){meter(false)}})});
  const q4=w(hm,-4.9,1.3);add(q4[0],q4[1],1.5,ACT.pour,()=>{dropPot();fx('splash');memory('kuwan')},{when:()=>P.carry==='pot'});P.potHome=q4;
  // roti
  const q5=spots.home;WHERE.roti=q5;add(q5[0],q5[1],1.25,ACT.roti,()=>{const o=inst('changair'),l=inst('matka');l.scale.setScalar(.35);const ry=hm.ry+PI/2;start({pos:()=>q5,ry,pose:'cross',P:{act:'belan0'},lines:'roti',mem:'roti',on(){o.position.set(q5[0]+.5*Math.sin(ry),groundAt(q5[0],q5[1],.2)+.01,q5[1]+.5*Math.cos(ry));l.position.set(q5[0]+.5*Math.sin(ry-.7),o.position.y,q5[1]+.5*Math.cos(ry-.7));scene.add(o,l)},off(){scene.remove(o,l)},upd(dt,t){P.h.extra=(h)=>{const u=ss(-.2,.6,Math.sin(t*1.3)),k=h.k;h.reach('R',lerp(-.10,-.01,u)*k,lerp(.12,.62,u)*k,h.pelT.z+lerp(.46,.20,u)*k)}}})});
  const q6=spots.trin;WHERE.trinjan=q6;add(q6[0],q6[1],1.3,ACT.trin,sitAt({pos:q6,ry:q6[2],P:{act:'tali'},lines:'trin',mem:'trinjan'}));
  // peengh
  const q7=spots.peengh;WHERE.peengh=q7;add(q7[0],q7[1],1.5,ACT.peengh,()=>{const p=toys.peengh,sw=toys.swinger;const wn=Math.sqrt(9.8/p.L);start({pos:()=>q7,ry:0,pose:'swing',P:{h:0},free:1,label:ACT.push,dist:5,y0:1,on(){sw.gone=true;p.ride=P.h;p.a=.15;p.v=0},off(){p.ride=null;sw.gone=false;P.h.root.rotation.set(0,0,0);P.p.set(q7[0]+1.0,groundAt(q7[0]+1,q7[1]+.6,.3),q7[1]+.6)},upd(dt){const n=4,h=dt/n;for(let i=0;i<n;i++){p.v+=(-wn*wn*Math.sin(p.a)/1-p.v*.035)*h;p.a+=p.v*h}P.p.copy(P.h.root.position);const e=Math.sqrt(p.a*p.a+p.v*p.v/wn/wn);if(Math.sign(p.v)!==this.s){this.s=Math.sign(p.v);if(e>.35)fx('whoosh')}if(e>.80)memory('peengh')},tap(){const e=Math.sqrt(p.a*p.a+p.v*p.v/wn/wn);if(e<1.02)p.v+=(p.v>=0?1:-1)*.34;fx('step',2)}})});
  // gulli danda
  WHERE.gulli=[20.4,10.4];add(20.4,10.4,1.8,ACT.gulli,gulli);
  WHERE.kanche=[2.2,13.5];add(2.2,13.5,1.7,ACT.kanche,kanche);
  // patang: open ground or the roof at home
  const roof=w(hm,.6,-4.6);WHERE.patang=roof;add(roof[0],roof[1],1.3,ACT.patang,()=>patang(),{y:3.3});add(44,60,3,ACT.patang,()=>patang());add(-3.5,-9,1.6,ACT.patang,()=>patang());
  const ty=inst('tyre');ty.position.set(7.2,groundAt(7.2,-7.4)+.33,-7.4);ty.rotation.z=.12;scene.add(ty);WHERE.tyre=()=>[ty.position.x,ty.position.z];add(7.2,-7.4,1.4,ACT.tyre,()=>{let d=0;const o=P.p.clone();start({free:1,move:1,on(){P.h.carry='tyre'},off(){P.h.carry=null;const r=P.ry;ty.position.set(P.p.x+Math.sin(r)*.7,groundAt(P.p.x,P.p.z,P.p.y)+.33,P.p.z+Math.cos(r)*.7);T.x=ty.position.x;T.z=ty.position.z},upd(dt){d+=o.distanceTo(P.p);o.copy(P.p);const r=P.ry;ty.position.set(P.p.x+Math.sin(r)*.75-Math.cos(r)*.1,P.p.y+.33,P.p.z+Math.cos(r)*.75+Math.sin(r)*.1);ty.rotation.set(ty.rotation.x+P.h.speed*dt/.33,r,0,'YXZ');if(d>70)memory('tyre')}})});const T=THINGS[THINGS.length-1];
  // katai
  WHERE.katai=spots.katai;const F=FIELDS.filter(f=>f.k==='wheat');add(0,0,0,ACT.katai,()=>{let n=0,sw=0,bun=0;const d=inst('daanti');start({free:1,move:1,label:ACT.katai,on(){hold(P.h,'R',d,(o,h)=>o.rotation.set(PI/2,h.root.rotation.y+(sw>0?lerp(-1.1,.8,1-sw/.34):0),0,'YXZ'))},off(){drop(P.h,d)},tap(){if(sw>0)return;sw=.34;fx('cut');const r=P.ry,c=cutCrop(P.p.x+Math.sin(r)*.85,P.p.z+Math.cos(r)*.85,1.0);n+=c;if(n>(bun+1)*14){bun++;const b=toys.bundle(),x=P.p.x-Math.sin(r)*1.1,z=P.p.z-Math.cos(r)*1.1;b.position.set(x,hgt(x,z)+.2,z);b.rotation.set(PI/2,r+1.5,0,'YXZ');scene.add(b);note(line('gan')[0],{n:bun});if(bun>=3)memory('katai')}},upd(dt){sw=Math.max(0,sw-dt);P.h.fast=sw>0;P.h.over=sw>0?h=>{const u=1-sw/.34;h.set('spine1',.55,lerp(-.3,.35,u));h.limb('R','a',V3(lerp(-.7,.3,u),-1,.7),V3(lerp(-.3,.5,u),-.7,.6));h.limb('L','a',V3(.1,-1,.8),V3(-.1,-.6,1))}:null}})},{at:()=>{if(P.act)return null;for(const f of F){const x=clamp(P.p.x,f.x0,f.x1),z=clamp(P.p.z,f.z0,f.z1);if(D2(x,z)<1.0)return[P.p.x+.49,P.p.z]}return null}});
  // hal
  WHERE.hal=()=>[toys.haali.root.position.x,toys.haali.root.position.z];add(0,0,2.0,ACT.hal,()=>{const k=toys.haali;start({free:1,nopos:1,lines:'hal',mem:'hal',on(){k.gone=true;P.h.carry='plough'},off(){k.gone=false;P.h.carry=null;P.h.pose='idle';P.p.x+=1},upd(){P.p.copy(k.root.position);turn(k.root.rotation.y);P.h.pose='walk';P.h.speed=.78}})},{at:()=>{const p=toys.haali.root.position;return[p.x,p.z]}});
  // rahat
  WHERE.rahat=[PTS.rahat[0]+6,PTS.rahat[1]+4.2];add(PTS.rahat[0]+6,PTS.rahat[1],4.6,ACT.rahat,()=>{start({free:1,pose:'sit',P:{h:1.34,hang:1},lines:'rahat',mem:'rahat',dist:5,upd(){const a=toys.rahatA(),x=PTS.rahat[0]+6+Math.cos(-a)*2.1,z=PTS.rahat[1]+Math.sin(-a)*2.1;P.p.set(x,hgt(x,z),z);turn(Math.atan2(-Math.sin(-a),Math.cos(-a)))},off(){const a=toys.rahatA()+2.2;P.p.x=PTS.rahat[0]+6+Math.cos(-a)*4.6;P.p.z=PTS.rahat[1]+Math.sin(-a)*4.6}})});
  // baagh
  WHERE.baagh=()=>{const t=PTS.baagh[7];return[t[0]+1,t[1]+1]};let aam=0;const FT=TREES.filter(t=>/aam|malta/.test(t.k)&&Math.abs(t.x)<120&&Math.abs(t.z)<120);{const c=PTS.baagh[7],m=FT.filter(t=>t.k!=='malta').sort((a,b)=>Math.hypot(a.x-c[0],a.z-c[1])-Math.hypot(b.x-c[0],b.z-c[1]))[0];WHERE.aam=[m.x+1,m.z+1]}add(0,0,0,ACT.aam,()=>{const t=near(FT,2.7);const f=new THREE.Mesh(new THREE.SphereGeometry(t.k==='malta'?.05:.055,10,8),new THREE.MeshLambertMaterial({color:t.k==='malta'?'#f28a1c':'#eeb422'}));f.scale.y=t.k==='malta'?1:1.35;let u=0;start({pos:()=>[P.p.x,P.p.z],ry:Math.atan2(t.x-P.p.x,t.z-P.p.z)+.5,pose:'reachup',noex:1,upd(dt){u+=dt;if(u>.75&&!this.g){this.g=1;fx('pluck');hold(P.h,'R',f)}if(u>1.1)P.h.pose='idle',P.h.extra=(h)=>{const k=ss(1.2,1.6,u);h.reach('R',-.02*h.k,lerp(1.0,1.42,k)*h.k,.24*h.k)};if(u>2.6)endAct()},off(){drop(P.h,f);aam++;bag.put(near(FT,2.9)?.k==='malta'?'malta':'aam');note(line('aam')[0],{n:aam});if(aam>=3)memory('baagh')}})},{at:()=>near(FT,2.7)&&[P.p.x,P.p.z],lab:()=>near(FT,2.7).k==='malta'?ACT.malta:ACT.aam});
  // gaari
  WHERE.gaari=()=>[toys.gaari.position.x,toys.gaari.position.z];add(0,0,2.6,ACT.gaari,()=>{const g=toys.gaari;start({free:1,pose:'sit',P:{h:1.02,tuck:.02,hang:1},lines:'gaari',mem:'gaari',dist:5.5,on(){toys.riding=true;toys.gaariStop=false},off(){toys.riding=false;const r=g.rotation.y;P.p.set(g.position.x-Math.cos(r)*1.9,0,g.position.z+Math.sin(r)*1.9);P.p.y=groundAt(P.p.x,P.p.z,.5)},upd(){const r=g.rotation.y,a=.34,b=.9;P.p.set(g.position.x+a*Math.cos(r)+b*Math.sin(r),g.position.y+.08,g.position.z-a*Math.sin(r)+b*Math.cos(r));turn(r)}})},{at:()=>{const p=toys.gaari.position;return[p.x,p.z]}});
  // hens, buffalo, roof, shop, school, pump, masjid
  const q8=[spots.hens[0]+.9,spots.hens[1]-.6];WHERE.dana=q8;add(q8[0],q8[1],1.5,ACT.dana,()=>{start({pos:()=>q8,ry:Math.atan2(spots.hens[0]-q8[0],spots.hens[1]-1-q8[1]),pose:'squat',P:{act:'dana'},lines:'dana',mem:'dana',on(){fx('cluck');for(const a of animals)if(a.bird&&a.mode!=='fly'&&Math.hypot(a.root.position.x-q8[0],a.root.position.z-q8[1])<16){a.hm0=a.hm0||a.home.clone();a.home.set(q8[0]+Math.sin(this.ry||0),0,q8[1]-1);a.R0=a.R0||a.R;a.R=.8;a.sp=1.3;a.tm=Math.random()*.6}},off(){for(const a of animals)if(a.hm0){a.home.copy(a.hm0);a.R=a.R0;a.sp=0}}})});
  const q9=spots.cow;const dd=people.find(h=>h.id===undefined&&h.name==='doodh');const dp=dd.root.position.clone(),dr=dd.root.rotation.y;WHERE.doodh=[dp.x,dp.z];add(dp.x,dp.z,1.6,ACT.doodh,()=>start({pos:()=>[dp.x,dp.z],ry:dr,pose:'squat',P:{act:'milk'},lines:'doodh',mem:'doodh',on(){dd.gone=true},off(){dd.gone=false;P.p.x+=.6},upd(dt,t){if(Math.sin(t*5)>.95&&!this.z){this.z=1;fx('step',2.4)}else if(Math.sin(t*5)<0)this.z=0}}));
  const q10=w(hm,-3.2,-4.2);WHERE.chhat=q10;add(q10[0],q10[1],1.5,ACT.chhat,()=>{start({pos:()=>q10,y:3.27,ry:hm.ry+PI/2,pose:'lie',P:{h:.46},pit:-.55,dist:2.2,on(){P.tj=TOD.t>5&&TOD.t<20.3?1:0},upd(dt){if(P.tj&&(TOD.t<20.4&&TOD.t>5))TOD.t+=dt*1.6;else if(!this.said){this.said=1;P.tj=0;say(TALK.dadi[0],line('chhat'),()=>{memory('chhat');this.label=ACT.sleep})}},tap(){if(this.label)sleep()}})},{y:3.3});
  const q11=spots.hatti;WHERE.hatti=q11;add(q11[0],q11[1],1.4,ACT.hatti,()=>say(TALK.hatti[0],line('hatti'),()=>memory('hatti')));
  WHERE.school=[-7.6,-9.4];add(-7.4,-9.6,1.4,ACT.school,sitAt({pos:[-7.4,-9.6],ry:PI+.25,P:{act:'sew'},lines:'school',mem:'school'}));
  add(9.2,10.1,1.3,ACT.nalka,()=>{start({pos:()=>[9.2,10.35],ry:PI,pose:'pull',P:{},lines:'nalka',upd(dt,t){P.h.P.g=t*4;if(Math.sin(t*4)>.95&&!this.z){this.z=1;fx('pump')}else if(Math.sin(t*4)<0)this.z=0}})});
  const q12=spots.masjid;add(q12[0],q12[1],1.6,ACT.masjid,sitAt({pos:q12,ry:HOMES.masjid.ry+PI,P:{},lines:'masjid'}));
  WHERE.naher=[7,-39];WHERE.barish=null;
}
export const setSit=r=>turn(r);
// follow a moving seat: the view turns with it
const turn=r=>{let d=(r-P.ry)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;if(Math.abs(d)<.3){P.yaw+=d;if(P.yawT!=null)P.yawT+=d}else P.yawT=r+PI-.6;P.ry=r};
const near=(L,r)=>{let b=null,d=r;for(const t of L){const k=D2(t.x,t.z);if(k<d){d=k;b=t}}return b};
function givePot(){P.carry='pot';P.pot=headPot(P.h);P.h.carry='head'}
function dropPot(){P.h.b.head.remove(P.pot);P.carry=null;P.h.carry=null}
function sleep(){fade(1);setTimeout(()=>{TOD.t=6.1;TOD.rainT=0;endAct();fx('rooster');fade(0)},1700)}
// ------------- activity runner ----------------
export function start(a){if(P.act)endAct();if(P.carry&&!a.move)dropPot();clearSay();P.act=a;a.t=0;const h=P.h;h.extra=null;if(a.pos){const q=a.pos();P.p.x=q[0];P.p.z=q[1];P.p.y=a.y??groundAt(q[0],q[1],P.p.y)}if(a.ry!=null)P.ry=a.ry;if(a.pose){h.pose=a.pose;h.P=a.P||{}}if(a.pit!=null)P.pitT=a.pit;P.distT=a.dist||0;if(!a.move&&!a.noex)P.yawT=a.yaw??(P.ry+PI-.75);if(a.yaw!=null)P.yawT=a.yaw;if(a.on)a.on();const L=a.custom||(a.lines&&LINES[a.lines]);if(L)say(a.who||null,L,()=>{if(P.act===a&&a.mem)memory(a.mem)},a.h);setAct(a.label||null);txt('ex',a.move?UI.stop:UI.up);show('ex',!a.noex);P.sit=!a.move}
export function endAct(){const a=P.act;if(!a)return;P.act=null;const h=P.h;h.extra=null;h.over=null;h.P={};h.pose='idle';h.fast=false;if(a.off)a.off();h.root.rotation.set(0,P.ry,0);clearSay();setAct(null);show('ex',false);meter(false);P.distT=0;P.sit=false;P.camT=null;if(a.pit!=null)P.pitT=.2;P.p.y=groundAt(P.p.x,P.p.z,P.p.y+.1);collide(P.p,.3)}
// ------------- mini games ----------------
function gulli(){const bt=toys.batter,gl=toys.gulli;let ph=0,u=0,tries=0,v=V3(),best=0;const d=inst('danda');const bx=21.0,bz=10.35;const rest=()=>{ph=0;u=0;gl.position.set(bx,groundAt(bx,bz)+.03,bz);gl.rotation.set(0,.4,0);meter(false);setAct(ACT.hit)};
  start({pos:()=>[20.4,10.4],yaw:-PI/2+.3,ry:PI/2,pose:'bat',P:{s:0},label:ACT.hit,dist:4.2,on(){bt.gone=true;toys.gulliBusy=true;hold(P.h,'R',d,(o,h)=>{const s=h.P.s;o.rotation.set(lerp(-.6,1.9,s),h.root.rotation.y+lerp(-.9,.9,s),0,'YXZ')});rest()},off(){drop(P.h,d);bt.gone=false;toys.gulliBusy=false},
   upd(dt){u+=dt;const h=P.h;if(ph===1){const y=Math.sin(clamp(u/1.0)*PI)*1.25;gl.position.set(bx-.05,y+.03,bz);gl.rotation.set(u*17,0,0);meterPos(clamp(u/1.0));h.P.s=Math.max(0,.4-u);if(u>1){ph=4;u=0;meter(false);note(LINES.miss[0]);tries++}}
    else if(ph===2){h.P.s=ss(0,.12,u);v.y-=9.8*dt;gl.position.addScaledVector(v,dt);gl.rotation.x+=dt*20;gl.rotation.y+=dt*11;P.camT=gl.position;const g=groundAt(gl.position.x,gl.position.z,.5)+.03;if(gl.position.y<g){gl.position.y=g;ph=3;u=0;const n=Math.round(Math.hypot(gl.position.x-bx,gl.position.z-bz)/.75);tries++;note(LINES.gul[0],{n},2.4);if(n>=30)fx('cheer');best=Math.max(best,n);record('gulli',n);ev('khel');xp(3);if(best>(st.best||0)){st.best=best;save()}if(n>=15)memory('gulli')}}
    else if(ph===3||ph===4){h.P.s=Math.max(0,h.P.s-dt*2);if(u>1.9){P.camT=null;rest()}}},
   tap(){if(ph===0){ph=1;u=0;fx('hit');meter(true,.40,.60);P.h.P.s=.4}else if(ph===1){const e=Math.abs(u/1.0-.5);meter(false);if(e<.26){const k=1-e/.26;ph=2;fx('hit');P.h.fast=true;const a=PI/2+(u-.5)*.9,s=5+15*k;v.set(Math.sin(a)*s,3.2+3.6*k,Math.cos(a)*s);u=0}else{ph=4;u=0;tries++;note(LINES.miss[0]);P.h.P.s=1}}}})}
function kanche(){const cx=2.2,cz=11.75,g=groundAt(cx,cz)+.03,B=[];const ring=new THREE.Mesh(new THREE.RingGeometry(.52,.55,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xf3e8cc,transparent:true,opacity:.75,depthWrite:false}));ring.position.set(cx,g-.015,cz);const ar=new THREE.Mesh(new THREE.PlaneGeometry(.035,1.1).translate(0,.62,0).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xf1b32e,transparent:true,opacity:.85,depthWrite:false}));let ph=0,u=0,a=0,out=0,shots=0;const cols=['#2d7dd2','#e4572e','#58a65c','#f2b632','#8f4fbf','#eae6da','#2a9d8f'];
  const mk=(x,z,c,r)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),new THREE.MeshStandardMaterial({color:c,roughness:.12,metalness:.1}));m.position.set(x,g+r-.02,z);m.castShadow=true;scene.add(m);const b={m,x,z,vx:0,vz:0,r,in:1};B.push(b);return b};let s;const sx=cx,sz=cz+1.15;const rst=()=>{ph=0;u=0;s.x=sx;s.z=sz;s.vx=s.vz=0;s.m.position.set(sx,g+.03,sz);ar.position.set(sx,g+.005,sz);ar.visible=true;setAct(ACT.shoot);meter(false)};
  const rack=()=>{for(const b of B)scene.remove(b.m);B.length=0;s=mk(sx,sz,'#d6e8f5',.05);s.in=0;for(let i=0;i<7;i++){const t=i*2.4,r=i?.10+.045*i:0;mk(cx+Math.cos(t)*r,cz+Math.sin(t)*r,cols[i],.04)}out=0;shots=0;rst()};
  start({pos:()=>[2.2,13.45],ry:PI,pose:'squat',P:{act:'kanche'},label:ACT.shoot,dist:2.1,pit:.62,yaw:0,on(){scene.add(ring,ar);rack()},off(){scene.remove(ring,ar);for(const b of B)scene.remove(b.m)},
   upd(dt){P.camT=ring.position;u+=dt;if(ph===0){a=Math.sin(u*1.7)*.42;ar.rotation.y=a}else if(ph===1){meterPos(.5-.5*Math.cos(u*3.4))}else if(ph===2){const n=4,h=dt/n;let mv=0;for(let k=0;k<n;k++){for(const b of B){const sp=Math.hypot(b.vx,b.vz);if(sp>0){const f=Math.max(0,sp-1.15*h)/sp;b.vx*=f;b.vz*=f;b.x+=b.vx*h;b.z+=b.vz*h;mv=Math.max(mv,sp*f)}}for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const p=B[i],q=B[j],dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz),R=p.r+q.r;if(d<R&&d>0){const nx=dx/d,nz=dz/d,v=(p.vx-q.vx)*nx+(p.vz-q.vz)*nz;if(v>0){const J=v*.97;p.vx-=J*nx;p.vz-=J*nz;q.vx+=J*nx;q.vz+=J*nz;if(v>.12)fx('click')}const o=(R-d)/2;p.x-=nx*o;p.z-=nz*o;q.x+=nx*o;q.z+=nz*o}}}for(const b of B){b.m.position.x=b.x;b.m.position.z=b.z;if(b.in&&Math.hypot(b.x-cx,b.z-cz)>.54){b.in=0;out++;note(LINES.kan[0],{n:out});if(out>=3)memory('kanche')}}if(mv<.02||u>5){shots++;if(out>=7){record('kanche',shots,true);fx('cheer');xp(10);ev('khel');rack()}else rst()}}},
   tap(){if(ph===0){ph=1;u=0;meter(true,.55,.85)}else if(ph===1){const p=.5-.5*Math.cos(u*3.4);ph=2;u=0;meter(false);ar.visible=false;const v=.9+2.6*p;s.vx=-Math.sin(a)*v;s.vz=-Math.cos(a)*v;fx('click');setAct(null)}}})}
function patang(){const k=mkKite('#ff2d55',()=>handPos(P.h,'R'));k.user=true;k.h=9;k.d=12;k.dir=-.7;k.tx=0;k.ty=0;let h=9,ten=0;const riv=()=>{let b=null,d=99;for(const o of kites)if(o!==k&&o.on&&!o.cut){const q=o.o.position.distanceTo(k.o.position);if(q<d){d=q;b=o}}return[b,d]};const rv=mkKite('#3478f6',()=>V3(P.p.x+7,P.p.y+1.5,P.p.z+5));rv.h=12;rv.d=13;rv.dir=-.9;let kt=0;
  start({pos:()=>[P.p.x,P.p.z],y:P.p.y,ry:k.dir,pose:'kite',P:{},label:ACT.pull,pit:-.30,dist:3.4,yaw:k.dir+PI,off(){for(const q of[k,rv]){scene.remove(q.o,q.l);kites.splice(kites.indexOf(q),1)}},
   upd(dt,t){k.tx=damp(k.tx,clamp(k.tx+inp.x*-9*dt*3,-10,10),8,dt)+Math.sin(t*.9)*.01;h=clamp(h+(-inp.y*5+(inp.held?3.4:-.25))*dt,5,24);k.h=damp(k.h,h+Math.sin(t*1.7)*.3,4,dt);k.d=lerp(12,19,(h-5)/19);
    if(rv.cut){rv.h-=dt*2.2;rv.dir+=dt*.1;rv.o.rotation.z+=dt*3;rv.l.visible=false;if((kt+=dt)>6){rv.cut=0;rv.on=true;rv.h=12;kt=0;rv.dir=-.9}}else{rv.user=true;rv.tx=damp(rv.tx||0,k.tx*.8-1+Math.sin(t*.5)*3,.8,dt);rv.ty=0;rv.d=damp(rv.d,k.d-1.5,.8,dt);rv.h=damp(rv.h,k.h+Math.sin(t*.37)*2,.8,dt);const d=rv.o.position.distanceTo(k.o.position);ten=d<5.5&&inp.held?ten+dt:Math.max(0,ten-dt*.5);if(ten>.9){ten=0;rv.cut=1;kt=0;fx('cheer');xp(8);record('patang',(st.rec.patang||0)+1);ev('khel');note(LINES.bokata[0],null,2.6);memory('patang')}}P.camT=null}})}
// ------------- per frame ----------------
const _c=V3(),_d=V3(),_t=V3();let cur=null,stepD=0,raint=0;
export let guide=null;export function setGuide(id){guide=id?{id,p:WHERE[id]}:null}
let pin=null;export function setPin(q,l){guide=q?{id:null,p:q,l:l,pin:1}:null}export const guideNow=()=>{if(!guide||guide.k)return null;return typeof guide.p==='function'?guide.p():guide.p};
export const go={has:id=>!!WHERE[id],to:id=>setGuide(id)};
export function updGame(dt,t,cam){const h=P.h,a=P.act;
  // tap / exit
  if(inp.ex){inp.ex=0;if(a&&!a.noex){fx('ui');endAct();return}}
  updKaam(dt,t);if(choosing()){inp.tap=0;inp.x=inp.y=0;if(inp.jx||inp.jy)inp.jx=inp.jy=0}
  if(inp.tap){inp.tap=0;if(P.act){if(P.act.tap)P.act.tap()}else if(cur){fx('ui');cur.go()}else if(talking())nextLine()}
  const act=P.act;
  if(!act||act.move){ // walking
    let mx=inp.x,my=inp.y;const m=Math.min(1,Math.hypot(mx,my));let sp=0;if(m>.08){const ang=Math.atan2(mx,my)+P.yaw;P.ry=dampAng(P.ry,ang,10,dt);const top=P.swim>.5?1.35:P.carry?1.55:m>.86||inp.run?4.0:1.75;sp=top*ss(.05,.8,m)}
    h.speed=damp(h.speed,sp,8,dt);if(h.speed>.02){P.p.x+=Math.sin(P.ry)*h.speed*dt;P.p.z+=Math.cos(P.ry)*h.speed*dt}collide(P.p,.28);const lim=Math.hypot(P.p.x,P.p.z);if(lim>185){P.p.x*=185/lim;P.p.z*=185/lim}
    const g=groundAt(P.p.x,P.p.z,P.p.y);if(P.p.y>g+.06){P.vy-=12*dt;P.p.y=Math.max(g,P.p.y+P.vy*dt);if(P.p.y===g)P.vy=0}else{P.vy=0;P.p.y=damp(P.p.y,g,16,dt)}
    const wet=P.p.y<-1.0&&g<-1.0;if(wet&&P.swim<.5){fx('splash');P.swimT=0;if(P.act)endAct();if(P.carry)dropPot()}P.swim=wet?1:0;
    if(wet){h.pose='swim';P.swimT+=dt;if(P.swimT>5)memory('naher');h.root.position.set(P.p.x,-.50-.95*h.k+Math.sin(t*2)*.03,P.p.z)}else{h.pose=h.speed>.12?'walk':h.carry==='head'?'carry':'idle';h.root.position.copy(P.p)}
    h.root.rotation.y=P.ry;stepD+=h.speed*dt;if(!wet&&stepD>(h.speed>2.6?1.15:.68)){stepD=0;fx('step',h.speed>2.6?1:.55)}
  }else{act.t+=dt;h.root.visible=true}
  if(act){act.t+=act.move?dt:0;if(act.upd)act.upd(dt,act.t);if(P.act&&act.label!==undefined)setAct(act.label||null);if(!act.move&&!act.own&&P.act){if(!(toys.peengh.ride===h)){h.root.position.copy(P.p);h.root.rotation.set(0,P.ry,0)}}}
  h.lookFix=false;let nb=null,nd=3.2;for(const k of talkers){if(!k.root.visible)continue;const d=D2(k.root.position.x,k.root.position.z);if(k.inn||k===P.h)continue;const dd=d-(d<2.1&&kaam.wants(k.id)?3:0);if(dd<nd&&Math.abs(k.root.position.y-P.p.y)<1.6){nd=dd;nb=k}}h.look=nb?_t.set(nb.root.position.x,nb.root.position.y+(nb.pose==='sit'||nb.pose==='cross'||nb.pose==='squat'?.9:nb.H*.92),nb.root.position.z).clone():null;h.noLook=!!P.act&&!['cross','sit','squat'].includes(h.pose);
  if(h.over){const ov=h.over;h.extra=ov}else if(!P.act)h.extra=null;
  h.update(dt);updHolds(h,t);
  // what can be done here
  if(!P.act&&!P.swim){let b=null,bd=9;for(const k of THINGS){if(k.when&&!k.when()||k.ok&&!k.ok())continue;if(k.y!=null?Math.abs(P.p.y-k.y)>.8:P.p.y>1.5)continue;let q=k.at?k.at():[k.x,k.z];if(!q)continue;const d=D2(q[0],q[1]);const r=k.r||.5;if(d<r&&d/r*1.0-(k.when?1:0)<bd){bd=d/r-(k.when?1:0);b=k}}
    if(P.carry&&b&&!b.when)b=null;if(!b&&nb&&nd<2.1){const k=nb;if(!nb.tk)nb.tk={label:TALKB,go(){talkTo(k)}};b=talking()?null:nb.tk}
    {if(nb&&nd<2.1&&!talking()&&kaam.wants(nb.id)){const k=nb;if(!k.tk)k.tk={label:TALKB,go(){talkTo(k)}};b=k.tk}}if(talkH())b={label:TALKB,go:nextLine};if(choosing())b=null;cur=b;setAct(b?(b.lab?b.lab():b.label):null)}else cur=null;if(P.swim&&!P.act)setAct(null);
  // rain memory
  if(TOD.rain>.6&&P.p.y<3.2){raint+=dt;if(raint>9)memory('barish')}
  // guide
  const kg=!guide&&!P.act&&st.set.rasta&&kaamGuide();if(kg)guide={id:null,p:kg.q,l:kg.l,k:1};if(guide){const q=typeof guide.p==='function'?guide.p():guide.p;if(!q){guide=null}else{const d=D2(q[0],q[1]);if(d<2.2||guide.id&&st.mem[guide.id]&&d<5||P.act&&!P.act.move){guide=null;noRoute()}else{const rt=route(q,dt),an=Math.atan2(rt.x-P.p.x,rt.z-P.p.z)-(P.yaw+PI);txt('gt',(guide.k?'':tr(guide.l||MEM[guide.id][0])+'  ·  ')+tr(UI.meters).replace('{n}',Math.round(rt.len/.75)));$('ar').style.transform='rotate('+(-an)+'rad)'}}}show('gd',!!guide);P.gd=!!guide;if(guide&&guide.k)guide=null;show('joy',!P.act||!!P.act.move||P.h.pose==='kite');
  camera(dt,cam)}
function camera(dt,cam){P.cam=cam;const h=P.h;if(P.yawT!=null){const o=P.yaw;P.yaw=dampAng(P.yaw,P.yawT,3.2,dt);if(Math.abs(P.yaw-o)<.0008)P.yawT=null}if(P.pitT!=null){P.pit=damp(P.pit,P.pitT,3,dt);if(Math.abs(P.pit-P.pitT)<.02)P.pitT=null}
  const low=['sit','cross','squat','lie'].includes(h.pose);const eye=(low?h.H*.62+(h.P.h||0)*.7:h.pose==='swim'?.35:h.H*.90);const rp=h.root.position;_t.set(rp.x,(h.pose==='swim'?-.42:rp.y)+eye,rp.z);if(P.camT)_t.lerp(P.camT,P.act&&P.act.pit?.85:.7);P.tg=P.tg||_t.clone();P.tg.x=damp(P.tg.x,_t.x,P.camT?4:16,dt);P.tg.z=damp(P.tg.z,_t.z,P.camT?4:16,dt);P.tg.y=damp(P.tg.y,_t.y,7,dt);
  const cp=Math.cos(P.pit);_d.set(Math.sin(P.yaw)*cp,Math.sin(P.pit),Math.cos(P.yaw)*cp);const fp=P.fp&&!P.act||!!P.act&&!!P.act.fp;h.mesh.visible=!fp;if(fp){_c.set(rp.x-_d.x*.12,(h.pose==='swim'?-.2:P.p.y+h.H*.93),rp.z-_d.z*.12);cam.position.copy(_c);cam.lookAt(_c.x-_d.x,_c.y-_d.y,_c.z-_d.z);cam.updateMatrixWorld();return}
  const want=P.distT||P.dist;const hit=rayHit(P.tg,_d,want);P.cd=hit<P.cd?damp(P.cd,hit,22,dt):damp(P.cd,hit,3.5,dt);_c.copy(P.tg).addScaledVector(_d,P.cd);const s=.28*Math.min(1,P.cd/3);_c.x+=Math.cos(P.yaw)*s;_c.z-=Math.sin(P.yaw)*s;_c.y=Math.max(_c.y,hgt(_c.x,_c.z)+.2,h.pose==='swim'?-.12:-9);if(st.set.sway&&!P.act&&h.speed>.3){const q=h.gait*2,k=Math.min(1,h.speed/3)*.016;_c.y+=Math.sin(q)*k;_c.x+=Math.cos(q*.5)*k*Math.cos(P.yaw);_c.z-=Math.cos(q*.5)*k*Math.sin(P.yaw)}cam.position.copy(_c);cam.lookAt(P.tg.x+Math.cos(P.yaw)*s,P.tg.y,P.tg.z-Math.sin(P.yaw)*s);cam.updateMatrixWorld()}
