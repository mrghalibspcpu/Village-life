// the people live their own day: they wake, pray, work, eat, rest, visit, play, gather at night, sleep - and notice you
import {THREE,V3,S,G,clamp,damp,dampAng,rng} from './core.js';
import {HOMES,PTS,PLOW,groundAt,hgt,collide,canalZ,blockers,TOD,ROADX,BRIDGES,FIELDS,GHAR,PLAN} from './world.js';
import {people,spots,toys,talkers,nav,bump} from './village.js';
import {LOG,VOICE,BOL,SNORE} from './log.js';import {BOL3,GUP,naya} from './guftagu.js';for(const v in BOL3)for(const k in BOL3[v])BOL[v][k]=[...(BOL[v][k]||[]),...BOL3[v][k]];
import {AWAZ} from './awaz.js';
import {TALK} from './text.js';
import {tr} from './ui.js';
import {fx,voice} from './sound.js';
const PI=Math.PI,R=rng(77);
export const who={};
// ---------------- finding the way: A* on a half metre grid; 1 solid, 2 crops, 3 close to something solid ----------------
const CS=.5,X0=-108,Z0=-110,NX=472,NZ=424;let grid=null,HH=null;const cx=i=>X0+(i+.5)*CS,cz=j=>Z0+(j+.5)*CS;
export function buildNav(){grid=new Uint8Array(NX*NZ);HH=new Float32Array(NX*NZ);const p=V3();for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=cx(i),z=cz(j);let bad=0;const h=hgt(x,z);if(h<-.5&&Math.min(...BRIDGES.map(b=>Math.abs(x-b)))>1.45)bad=1;else{p.set(x,Math.max(h,groundAt(x,z,.3)),z);const y=HH[j*NX+i]=p.y;if(y>.75)bad=1;else{collide(p,.29,1.1,0);if(Math.hypot(p.x-x,p.z-z)>.07)bad=1}}
    if(!bad&&FIELDS.some(f=>x>f.x0-.6&&x<f.x1+.6&&z>f.z0-.6&&z<f.z1+.6)||!bad&&x>PLOW.x0&&x<PLOW.x1&&z>PLOW.z0&&z<PLOW.z1)bad=2; // through the crops only when there is no other way
    grid[j*NX+i]=bad}
  for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const k=j*NX+i;if(!grid[k]&&(grid[k-1]===1||grid[k+1]===1||grid[k-NX]===1||grid[k+NX]===1))grid[k]=3}
  // everything that cannot be reached from the chaupal is closed, so nobody is sent into a sealed corner
  reach=new Uint8Array(NX*NZ);const [a,b]=cell(8,8),Q=[b*NX+a];reach[Q[0]]=1;while(Q.length){const k=Q.pop(),i=k%NX;for(const d of[-1,1,-NX,NX]){const m=k+d;if(m<0||m>=NX*NZ||d===-1&&!i||d===1&&i===NX-1||reach[m]||grid[m]===1||Math.abs(HH[m]-HH[k])>.43)continue;reach[m]=1;Q.push(m)}}}
let reach=null;
const cell=(x,z)=>[clamp(Math.floor((x-X0)/CS),0,NX-1),clamp(Math.floor((z-Z0)/CS),0,NZ-1)];
function open(x,z){const [i,j]=cell(x,z);if(reach[j*NX+i])return[i,j];for(let r=1;r<13;r++){let b=null,bd=99;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){if(Math.max(Math.abs(a),Math.abs(c))!==r)continue;const q=i+a,s=j+c;if(q<0||s<0||q>=NX||s>=NZ||!reach[s*NX+q])continue;const d=Math.hypot(cx(q)-x,cz(s)-z);if(d<bd){bd=d;b=[q,s]}}if(b)return b}return[i,j]}
const gs=new Float32Array(NX*NZ),from=new Int32Array(NX*NZ),stamp=new Int32Array(NX*NZ);let run=0,hn=0;const HF=new Float32Array(400000),HK=new Int32Array(400000),COST=[1,1,5,1.7];
const push=(k,f)=>{if(hn>=HF.length)return;let i=hn++;while(i){const p=(i-1)>>1;if(HF[p]<=f)break;HF[i]=HF[p];HK[i]=HK[p];i=p}HF[i]=f;HK[i]=k},pop=()=>{const o=HK[0],f=HF[--hn],k=HK[hn];let i=0;for(;;){let c=i*2+1;if(c>=hn)break;if(c+1<hn&&HF[c+1]<HF[c])c++;if(HF[c]>=f)break;HF[i]=HF[c];HK[i]=HK[c];i=c}HF[i]=f;HK[i]=k;return o};
const see=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(d/.2);let k0=-1;for(let i=1;i<m;i++){const x=(a[0]+(b[0]-a[0])*i/m-X0)/CS|0,z=(a[1]+(b[1]-a[1])*i/m-Z0)/CS|0,k=z*NX+x,g=grid[k];if(g===1||g===2||k0>=0&&k!==k0&&Math.abs(HH[k]-HH[k0])>.43)return false;k0=k}return true};
export const straight=see;
export function path(ax,az,bx,bz){const [si,sj]=open(ax,az),[ti,tj]=open(bx,bz),t=tj*NX+ti,s=sj*NX+si;run++;hn=0;
  gs[s]=0;stamp[s]=run;from[s]=-1;push(s,0);let ok=false;while(hn){const k=pop();if(k===t){ok=true;break}const i=k%NX,j=(k/NX)|0,g0=gs[k];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const q=i+a,r=j+b;if(q<0||r<0||q>=NX||r>=NZ)continue;const m=r*NX+q;if(grid[m]===1||(a&&b&&(grid[j*NX+q]===1||grid[r*NX+i]===1)))continue;if(Math.abs(HH[m]-HH[k])>.43)continue;const g=g0+(a&&b?1.414:1)*COST[grid[m]];if(stamp[m]!==run||g<gs[m]-1e-3){stamp[m]=run;gs[m]=g;from[m]=k;const dx=Math.abs(q-ti),dz=Math.abs(r-tj);push(m,g+1.08*(Math.max(dx,dz)+.414*Math.min(dx,dz)))}}}
  if(!ok)return null;const P=[];for(let k=t;k>=0;k=from[k])P.push([cx(k%NX),cz((k/NX)|0)]);P.reverse();
  // pull the string tight
  const O=[];let i=0;while(i<P.length-1){let j=Math.min(P.length-1,i+40);while(j>i+1&&!see(P[i],P[j]))j-=j-i>12?3:1;if(j<=i)j=i+1;O.push(P[j]);i=j}if(Math.hypot(P[P.length-1][0]-bx,P[P.length-1][1]-bz)<.8||!O.length)O.push([bx,bz]);return O}
export const navAt=(x,z)=>{const [i,j]=cell(x,z);return[grid[j*NX+i],reach[j*NX+i]]};
// ---------------- places people go to ----------------
const PL={};const face=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);
function places(){const w=(h,x,z)=>HOMES[h].w(x,z);const ring=(n,L,o={})=>PL[n]=L.map(q=>({x:q[0],z:q[1],ry:q[2],pose:q[3]||'idle',P:q[4]||{},y:q[5],free:null,...o}));
  const cir=(x,z,r,n,a0,a1,pose,P)=>[...Array(n)].map((_,i)=>{const a=a0+(a1-a0)*i/(n-1),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;return[X,Z,a+PI,pose,P]});
  ring('chaupal',[...cir(5.6,4.75,1.75,5,-.4,2.6,'cross',{act:'tali'}),...cir(5.6,4.75,2.7,6,-.5,2.5,'cross')]);
  ring('qissa',cir(4.6,1.6,2.15,7,-2.7,-1.0,'cross',{}));
  {const L=[];for(let r=0;r<2;r++)for(let i=0;i<5;i++){const p=w('masjid',-2.2+i*1.1,5.9+r*1.3);L.push([...p,HOMES.masjid.ry+PI,'cross',{act:'tasbih'}])}ring('masjid',L)}
  ring('school',[[-10.4,-11.8],[-9.2,-11.5],[-8,-11.8],[-10.9,-10.4],[-9.7,-10.2],[-8.5,-10.2],[-7.2,-10.9],[-11.5,-11.8],[-10.2,-8.9],[-9,-8.9]].map(([x,z])=>[x,z,PI,'cross',{act:'sew'}]));
  ring('master',[[-9.2,-14.6,0,'talk']]);
  ring('hatti',[[-1.0,3.0],[.4,3.3],[1.0,4.4]].map(q=>{const p=w('hatti',...q);return[...p,HOMES.hatti.ry+PI,'talk']}));
  ring('nalka',[[9.2,10.35,PI,'pull'],[10.3,9.9,-2.2,'idle']]);
  ring('naher',[[4.6,-37.6,PI,'cross'],[2.8,-37.4,PI,'cross'],[1.2,-37.5,PI,'idle'],[10.6,-37.9,PI,'wave']]);
  ring('baagh',[[29.6,-60.4,2.6,'cross'],[28.6,-61.4,1.9,'cross'],[33.4,-64.2,.6,'idle'],[36.2,-61,-1,'reachup']]);
  ring('khet',[[9.6,44.6,-2.4,'cross',{}],[8.4,45.0,2,'cross',{}],[10.6,45.6,-1.6,'cross',{}],[7.4,44.2,1.2,'cross']]);
  ring('trinjan',cir(-10.2,9,2.75,5,-1.4,1.2,'cross',{act:'sew'}));
  ring('mela',[[51,-3,PI/2+.4,'idle'],[52.4,-5.4,2.6,'talk'],[54.6,1.4,.4,'idle'],[50.4,.8,.3,'wave'],[56.8,-1.6,-1.8,'idle'],[53.2,-1.2,0,'talk']]);
  ring('melaraat',[[95.6,3.2,-2.6,'talk'],[96.8,2.6,-1.2,'idle'],[97.4,4.0,-2,'idle'],[94.2,4.4,2.6,'talk'],[99.0,3.4,-2.8,'wave'],[100.4,4.2,-2.4,'idle'],[92.6,2.8,2.4,'idle'],[101.8,3.2,3,'khush'],[103,4.8,-2.6,'khush'],[88,4.4,2,'talk'],[86.4,3.6,1.4,'idle'],[109.4,2.4,-2.2,'idle'],[111,3.4,-2.4,'talk']]);
  ring('karigar',[[-44.2,8.2,-2.4,'talk'],[-49.4,8.4,-2.8,'idle'],[24.2,-.9,PI,'talk'],[18.0,16.4,1.2,'idle'],[19.9,16.2,-.4,'squat']]);
  ring('khel',[[27.2,13.6,1.2,'idle'],[29.4,13.4,-1.0,'throw'],[28.4,12.4,0,'wave'],[2.6,9.8,1.5,'squat',{act:'kanche'}],[6.4,16.4,-.9,'idle'],[-2.2,-12.6,1.4,'idle']]);
  const yard={home:[[2.2,4.6],[.6,3.2],[-1.0,1.6],[3.2,1.6],[1.6,1.8],[-3.6,3.8]],def:[[1.6,3.0],[.4,1.6],[-1.4,3.2],[2.6,.8],[-.4,3.9]],jh:[[1.0,4.2],[-.3,3.4],[2.2,3.6],[.4,5.2]],haveli:[[2.2,5.6],[3.6,5.4],[-1.6,5.8]],masjid:[[2.4,6.4]],hatti:[[.4,3.3]]};
  for(const h of['home','g2','g3','g4','g5','jh','jh2','haveli','masjid','hatti',...GHAR]){const J=h[0]==='j'||HOMES[h].n==='jhonpri',Y=yard[h]||(J?yard.jh:yard.def),k=['cross','cross','idle','cross','talk','cross'],a=[{act:'sew'},{act:'tali'},{},{},{},{}];ring('ghar_'+h,Y.map((q,i)=>[...w(h,...q),HOMES[h].ry+[.6,-.5,0,2.4,-1,1.4][i],k[i],a[i]]));const d=h==='masjid'?[0,5.4]:h==='haveli'?[0,5.2]:h==='hatti'?[-1.6,1.8]:J?[0,3.1]:PLAN[HOMES[h].n].so;PL['so_'+h]=[{x:w(h,...d)[0],z:w(h,...d)[1],ry:HOMES[h].ry+PI,pose:'idle',P:{},in:1,many:1}]}
}
export const PLACES=PL;
// the day of each kind of person: [from hour, place, chance]; 'kaam' is their own work spot, 'ghar' the courtyard, 'so' asleep indoors
const E='elder',D={
 elder:[[4.9,'masjid'],[6,'ghar'],[8.2,'kaam'],[12.6,'ghar'],[14.4,'kaam'],[19.6,'chaupal'],[22.3,'so']],
 elderman:[[4.9,'masjid'],[6,'ghar'],[8,'khet'],[12,'ghar'],[14,'kaam'],[19.7,'chaupal'],[22.4,'so']],
 maali:[[4.9,'masjid'],[6,'ghar'],[7,'kaam'],[19,'chaupal'],[21.5,'so']],imam:[[4.6,'kaam'],[7,'ghar'],[9,'kaam'],[13,'chaupal'],[15.4,'kaam'],[21,'so']],
 chaudhry:[[5,'masjid'],[6.4,'kaam'],[10,'khet'],[12,'kaam'],[16.5,'kaam'],[19.7,'chaupal'],[22,'so']],
 farmer:[[4.9,'masjid'],[5.8,'kaam'],[12,'khet'],[13.4,'kaam'],[17.6,'hatti'],[18.6,'ghar'],[19.7,'chaupal'],[22,'so']],
 haali:[[4.9,'masjid'],[5.7,'kaam'],[18.7,'ghar'],[20,'chaupal'],[22,'so']],rahat:[[6,'ghar'],[8.5,'school'],[12,'kaam'],[19,'ghar'],[20,'qissa'],[21.5,'so']],gaari:[[6,'kaam'],[19.4,'ghar'],[20.3,'chaupal'],[22,'so']],
 idler:[[6.6,'ghar'],[9,'hatti'],[11,'kaam'],[13,'ghar'],[14.6,'kaam'],[19.6,'chaupal'],[22.8,'so']],
 master:[[5,'masjid'],[6.3,'ghar'],[8,'master'],[12.4,'hatti'],[14,'kaam'],[17,'hatti'],[19.7,'chaupal'],[21.8,'so']],
 lala:[[6.4,'kaam'],[20.4,'so']],kumhar:0,lohar:0,naai:0,julaha:0,halwai:0,
 daakiya:[[6.5,'ghar'],[9,'kaam'],[18.5,'hatti'],[19.7,'chaupal'],[22,'so']],
 ammi:[[5,'kaam'],[21,'so']],woman:[[5.2,'ghar'],[7.4,'kaam'],[11.6,'ghar'],[13.8,'kaam'],[18.6,'ghar'],[21,'so']],milk:[[5,'kaam'],[8,'ghar'],[10,'trinjan'],[12,'ghar'],[15.2,'kaam'],[19,'ghar'],[21,'so']],bhatti:[[5.5,'ghar'],[10,'trinjan'],[13,'kaam'],[20,'ghar'],[21,'so']],choori:[[6,'ghar'],[8,'kaam'],[18.8,'ghar'],[21,'so']],
 dadi:[[4.8,'ghar'],[6.5,'kaam'],[20.6,'so']],
 girl:[[6,'ghar'],[8,'school'],[12,'ghar'],[13.5,'kaam'],[18.9,'ghar'],[19.7,'qissa'],[21.2,'so']],boy:[[6,'ghar'],[8,'school'],[12,'ghar'],[13.3,'kaam'],[18.9,'ghar'],[19.7,'qissa'],[21.4,'so']],charwaha:[[6,'kaam'],[19,'ghar'],[20,'qissa'],[21.5,'so']]};
for(const k of['kumhar','lohar','naai','julaha','halwai','karigar'])D[k]=[[5,'masjid'],[6.2,'ghar'],[7.2,'kaam'],[k==='halwai'?21.4:19.3,'hatti'],[k==='halwai'?21.6:19.7,'chaupal'],[22.5,'so']];/* they stay at their work, so that whoever comes finds them there */
// short outings in between, so that nobody is glued to one job
const OUT={baba:['nalka','hatti','karigar','masjid'],man:['nalka','hatti','karigar','chaupal','khet'],kisan:['nalka','hatti','khet','chaupal'],dadi:['trinjan','ghar'],woman:['trinjan','nalka','mela','ghar','hatti'],girl:['khel','mela','nalka','trinjan','naher','hatti'],boy:['khel','naher','mela','hatti','nalka','baagh','karigar']};
const plan=(L,s,t)=>{let a=L.D[L.D.length-1][1];for(const [h,p] of L.D){if(t>=h+s)a=p}return a};
// ---------------- people ----------------
export function setupLife(){nav.path=path;places();const L=Object.fromEntries(LOG.map(l=>[l[0],l]));const used={};let n=0;
  for(const h of people){if(h.lite||h.nolife){if(!h.id||who[h.id])h.id='y'+(++n);lite(h);continue}let id=h.id||h.say;if(!id||used[id])id='x'+(++n);used[id]=1;h.id=id;who[id]=h;const l=L[id],type=h.type||h.ty;const p=h.root.position;
    let home=l?l[2]:null;if(!home){let b=1e9;for(const k of['g2','g3','g4','g5','jh','jh2',...GHAR]){const q=HOMES[k],d=Math.hypot(q.x-p.x,q.z-p.z)+R()*25;if(d<b){b=d;home=k}}}
    const role=l&&D[l[3]]?l[3]:{boy:'boy',girl:'girl',woman:'woman',dadi:'dadi',baba:'elder'}[h.bt]||'farmer';h.bv=VOICE[h.bt]||'man';h.pit=l?l[4]:.93+R()*.16;
    const s={h,home,role,D:D[role],off:(R()-.5)*.5,at:'kaam',go:null,wait:0,out:30+R()*90,st:h.stAt||(q=>()=>q)([p.x,p.z,h.root.rotation.y]),y:p.y,pose:h.pose,P:h.P,brain:h.brain,nl:h.noLook,ex:h.extra,sp:h.bt==='dadi'||h.bt==='baba'?.85:h.bt==='boy'||h.bt==='girl'?1.55:1.15,high:p.y>1.6,g0:-99,ro:-99};
    s.loaded=!!h.carry||h.fixed;h.life=s;h.brain=dt=>live(s,dt);if(!h.blk&&!h.nb0){h.blk={x:p.x,z:p.z,y:p.y,r:.24,off:1};blockers.push(h.blk)}if(h.blk){h.blk.live=1;h.blk.r0=h.blk.off?-1:h.blk.r;h.br=h.blk.r}}
}
/** people who belong to one place (the mela): they stay, but they still see you, answer you and turn to you */
function lite(h){const id=h.id;who[id]=h;h.bv=VOICE[h.bt]||'man';if(h.bv==='man'||h.bv==='baba')h.vc='fasih';h.pit=.93+R()*.16;const s=h.life={h,at:'kaam',go:null,off:0,g0:-99,ro:-99,loaded:true,lite:1,brain:h.brain||null,st:()=>[0,0,0],D:null};const b=h.brain;h.brain=dt=>{if(s.re){s.re-=dt;const p=h.root.position;if(s.face&&s.rp)h.root.rotation.y=dampAng(h.root.rotation.y,face(p.x,p.z,G.uPl.value.x,G.uPl.value.z),6,dt);if(s.re<=0){s.re=0;if(s.rp){h.pose=s.rp[0];h.P=s.rp[1];if(!b&&s.ry!=null)h.root.rotation.y=s.ry;s.rp=null}}else if(b)return}if(b)b(dt)};if(!b)s.ry=h.root.rotation.y}
const slot=(n,h)=>{const L=PL[n];if(!L)return null;if(L[0].many)return L[0];const f=L.filter(s=>!s.free||s.free===h);return f.length?f[Math.floor(Math.random()*f.length)]:null};
export const fillPL=n=>{for(const q of PL[n])if(!q.many)q.free=q.free||1;return PL[n].length};
const leave=s=>{if(s.sl&&s.sl.free===s.h)s.sl.free=null;s.sl=null};
let khali=0;
function goTo(s,name,then){const h=s.h;let q;if(name==='kaam'){const p=s.st();q={x:p[0],z:p[1],ry:p[2],kaam:1}}else{q=slot(name==='ghar'?'ghar_'+s.home:name==='so'?'so_'+s.home:name,h);if(!q&&call[h.id]){const k=(khali=(khali+1)%5);q={x:10.6+k*.95,z:9.5+(k%2)*.8,ry:-2.4,pose:'idle',P:{},many:1}}if(!q)q=slot('ghar_'+s.home,h)||PL['so_'+s.home][0]}
  const p=h.root.position;if(h.inn){h.inn=false}if(s.high&&p.y>1.6){const d=HOMES[s.home].w(0,1);const pl=G.uPl.value;if(Math.hypot(pl.x-p.x,pl.z-p.z)<14)return false;p.set(d[0],groundAt(d[0],d[1],.4),d[1])}
  if(q.kaam&&s.high){q.high=1;const d=HOMES[s.home].w(0,1);q.x=d[0];q.z=d[1]}
  const r=path(p.x,p.z,q.x,q.z);leave(s);if(!q.many&&!q.kaam){q.free=h;s.sl=q}if(!r){s.at=name;arrive(s,q);return true}s.go={r,i:0,q,name,then,t:0};h.free=true;h.noLook=true;h.extra=null;h.over=null;h.P={};h.pose=h.carry==='head'?'carry':'idle';s.at='rah';return true}
function arrive(s,q){const h=s.h,p=h.root.position;s.go=null;if(q.kaam){if(q.high)p.set(...(a=>[a[0],s.y,a[1]])(s.st()));const a=s.st();if(!s.brain){p.set(a[0],s.y,a[1]);h.root.rotation.set(0,a[2],0)}h.pose=s.pose;h.P=s.P;h.free=false;h.noLook=s.nl;h.extra=s.ex}else{p.x=q.x;p.z=q.z;p.y=q.y??((['cross','sit','lie','squat'].includes(q.pose))?Math.max(hgt(q.x,q.z),groundAt(q.x,q.z,p.y)):groundAt(q.x,q.z,p.y));h.root.rotation.set(0,q.ry,0);h.pose=q.pose;h.P=q.P;h.free=true;h.noLook=false;h.inn=!!q.in}h.speed=0;h.snap=true}
/** walk one step along the route; true on arrival */
function step(s,dt,sp){const h=s.h,g=s.go,p=h.root.position,t=g.r[g.i];const dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz);if(d<(g.i<g.r.length-1?(h.stk>.4?.12:.2):.16)||h.stk>1&&g.i>=g.r.length-1&&d<1.5||h.stk>3.5){if(h.stk>3.5&&g.i<g.r.length-1){h.stk=0;const L=g.r[g.r.length-1],q=path(p.x,p.z,L[0],L[1]);if(q&&(g.rp=(g.rp||0)+1)<4){g.r=q;g.i=0;return false}}h.stk=0;if(++g.i>=g.r.length)return true;return false}
  const a=Math.atan2(dx,dz),ry=h.root.rotation.y=dampAng(h.root.rotation.y,a,6,dt);const pl=G.uPl.value,fx_=p.x+Math.sin(ry)*.8-pl.x,fz=p.z+Math.cos(ry)*.8-pl.z,near=Math.hypot(fx_,fz)<.62&&Math.abs(pl.y-p.y)<1.5;let v=near?0:sp;if(near)g.t+=dt;if(near&&g.t>1.2){const o=ry+PI/2;p.x+=Math.sin(o)*dt*.9;p.z+=Math.cos(o)*dt*.9;v=.5}let df=Math.abs(((a-ry+PI)%(2*PI)+2*PI)%(2*PI)-PI);if(df>.8)v*=.35;v=Math.min(v,Math.max(.35,d*3));h.speed=damp(h.speed,v,6,dt);h.pose=h.speed>.12?'walk':h.carry==='head'?'carry':'idle';p.x+=Math.sin(ry)*h.speed*dt;p.z+=Math.cos(ry)*h.speed*dt;bump(h,h.speed,dt);p.y=damp(p.y,groundAt(p.x,p.z,p.y),12,dt);if((g.tt=(g.tt||0)+dt)>170)return true;return false}
let clock=0,budget=0;const calm=['walk','idle','talk','cross','sit','squat','wave','throw'];
export const call={};// people the story needs somewhere: id -> place name
function live(s,dt){const h=s.h;
  if(h.held_){return}// a game is moving this person
  if(h.fol){follow(s,dt);return}
  if(s.re){s.re-=dt;if(s.re<=0){s.re=0;if(s.rp){h.pose=s.rp[0];h.P=s.rp[1];s.rp=null}}else if(s.rp){if(s.face){const p=h.root.position;h.root.rotation.y=dampAng(h.root.rotation.y,face(p.x,p.z,G.uPl.value.x,G.uPl.value.z),6,dt)}return}}
  if(s.go){const rn=TOD.rain>.4||h.hurry;if(TOD.rain>.4&&!h.carry&&h.bt!=='boy'&&h.bt!=='girl')h.sar=sarpe;else if(h.sar)h.sar=null;if(step(s,dt,rn?2.9:s.sp)){const g=s.go;s.at=g.name;arrive(s,g.q);h.hurry=0;if(g.then)g.then()}return}
  if(!h.free&&s.brain)s.brain(dt);
  s.wait-=dt;if(s.wait>0||budget<=0)return;s.wait=1+Math.random();
  const t=TOD.t;let want=call[h.id]||plan(s,s.off,t<4.5?t+24:t);
  if(!call[h.id]&&TOD.rain>.5&&t>5&&t<21&&!['ghar','so'].includes(want)&&!sheltered(h)&&!(h.bt==='boy'||h.bt==='girl'))want='so';if(!call[h.id]&&TOD.rain>.35&&!h.inn&&!s.go&&t>6&&t<20&&(h.bt==='boy'||h.bt==='girl')){nahao(h,s);return}if(s.bhig){s.bhig=0;h.pose='idle';h.P={};s.at='rah'}
  if(s.loaded&&!['kaam','so'].includes(want))want=want==='ghar'&&t>17||t<6?'so':'kaam';
  if(call[h.id]&&h.inn&&want!=='so')s.at='rah';
  if(s.trip){if((s.tl-=1.5)<0||want==='so'){s.trip=null}else return}
  if(want!==s.at){budget--;if(goTo(s,want))return}
  else if(!s.loaded&&!s.brain&&!h.fixed&&!h.stay&&want!=='so'&&!call[h.id]&&TOD.rain<.4&&(s.out-=1.5)<0&&t>6.5&&t<19.3){s.out=50+Math.random()*130;if(h.id==='baba'&&s.at==='kaam')return;const O=OUT[h.bt],n=O[Math.floor(Math.random()*O.length)],nn=n==='ghar'?'ghar_'+s.home:n;if(slot(nn,h)){budget--;s.trip=n;s.tl=26+Math.random()*30;goTo(s,nn);s.go&&(s.go.name=want+'~')}}}
/** hands over the head, or the edge of the shawl */
const sarpe=h=>{h.limb('L','a',V3(.55,.75,.35),V3(-.75,.75,.1));h.limb('R','a',V3(-.55,.75,.35),V3(.75,.75,.1));h.set('spine1',.16);h.set('head',.2)};
/** the children stay out: they dance, hold hands and jump in the puddles */
function nahao(h,s){if(s.loaded){return}if(!s.bhig){s.bhig=1;h.free=true;h.extra=null;h.over=null;h.noLook=true;s.at='bhig'}const p=h.root.position,k=Math.random();h.pose=k<.45?'nach':k<.7?'khush':'wave';h.P={m:Math.random()<.5?0:1};h.root.rotation.y=Math.random()*6.28;s.wait=1.6+Math.random()*2.4;if(Math.hypot(p.x-G.uPl.value.x,p.z-G.uPl.value.z)<9&&Math.random()<.4)fx('khee')}
const sheltered=h=>{const p=h.root.position;return Math.hypot(p.x,p.z)<9.5||h.life.st&&['halwai','kumhar','lohar','julaha','lala'].includes(h.life.role)&&h.life.at==='kaam'};
function follow(s,dt){const h=s.h,p=h.root.position,pl=G.uPl.value,d=Math.hypot(pl.x-p.x,pl.z-p.z);s.rt=(s.rt||0)-dt;if(d>2.1){if(!s.go||s.rt<0){s.rt=.9;const r=d<6&&clear(p,pl)?[[pl.x,pl.z]]:path(p.x,p.z,pl.x,pl.z);if(r)s.go={r,i:d<6?0:Math.min(1,r.length-1),q:{},t:0}}if(s.go)step(s,dt,d>5?3.6:Math.max(1.3,Math.min(3.8,d*.8)));if(d>45){p.set(pl.x+2,pl.y,pl.z+2)}}else{s.go=null;h.speed=damp(h.speed,0,8,dt);h.pose='idle';h.root.rotation.y=dampAng(h.root.rotation.y,face(p.x,p.z,pl.x,pl.z),5,dt);h.noLook=false}}
const clear=(a,b)=>{const m=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.4);for(let i=1;i<m;i++){const [q,r]=cell(a.x+(b.x-a.x)*i/m,a.z+(b.z-a.z)*i/m);if(grid[r*NX+q])return false}return true};
export function setFollow(h,v){h.fol=v;const s=h.life;s.go=null;leave(s);h.free=true;h.extra=null;h.P={};if(!v){s.at='rah';s.wait=.5}else h.pose='idle'}
export function hurry(h,name,then){const s=h.life;h.hurry=1;s.trip=null;return goTo(s,name,then)}
export function sendTo(h,x,z,then,sp){const s=h.life,p=h.root.position,r=path(p.x,p.z,x,z);if(!r)return false;leave(s);s.go={r,i:0,q:{x,z,ry:h.root.rotation.y,pose:'idle',P:{}},name:'khaas',then,t:0};h.free=true;h.noLook=true;h.extra=null;h.P={};h.hurry=sp;return true}
// ---------------- voices and bubbles ----------------
const ALL={};for(const v in AWAZ)for(const l in AWAZ[v])(ALL[l]=ALL[l]||{})[v]=AWAZ[v][l];
export function clip(line,h){const a=ALL[line.v||line[1]];if(!a)return null;if(!h||!h.bv)return a[Object.keys(a)[0]];for(const v of[h.vc,h.bv,...(SUB[h.bv]||[])])if(a[v])return a[v];return null}
// who may lend a voice to whom
const SUB={man:['fasih','baba'],baba:['fasih','man'],woman:['dadi'],dadi:['woman'],boy:['girl'],girl:['boy']};
/** speak a line at a person; returns seconds */
export function speak(h,line,vol=1,talk=0){const c=clip(line,h);if(!c){if(globalThis.NC)globalThis.NC.add((h&&h.bv)+' '+(h&&h.id)+': '+line[0]);return 0}const k=h?h.pit||1:1;voice(c[0],k,h&&h!==who.none&&h.root?h.root.position:null,vol,talk?14:6,talk?.5:0);return c[1]/k}
const bub=[];let bb=null;const _p=V3();
export const hush={on:0};
/** a voice carries only this far: you hear those you walk past, not the whole village */
export const NEAR=5;
export function shout(h,line,quiet,far){if(!line||hush.on&&(h.held_||Math.hypot(h.root.position.x-hush.x,h.root.position.z-hush.z)<16)||bub.some(b=>b.h===h))return 0;const d=Math.hypot(h.root.position.x-G.uPl.value.x,h.root.position.z-G.uPl.value.z);if(d>(far||NEAR))return 0;const s=speak(h,line,quiet?.7:1);const n=Math.max(s+.5,2);if(bub.length>=2)bub.shift().e.remove();const e=document.createElement('div');e.className='bub'+(S.lang==='ur'?' ur':'');e.textContent=tr(line);e.style.visibility='hidden';(bb=bb||document.getElementById('bubs')).append(e);bub.push({h,e,t:n});return n}
function bubbles(dt,cam){for(let i=bub.length-1;i>=0;i--){const b=bub[i];b.t-=dt;if(b.t<0){b.e.remove();bub.splice(i,1);continue}const low=['cross','squat','sit','lie'].includes(b.h.pose);_p.copy(b.h.root.position);_p.y+=low?1.15:b.h.H+.16;_p.project(cam);const v=_p.z<1&&Math.abs(_p.x)<1.1;b.e.style.visibility=v?'visible':'hidden';if(v){const e=b.e,w=e.offsetWidth/2+6,H=e.offsetHeight,W=innerWidth;let x=(_p.x*.5+.5)*W,y=Math.max((.5-_p.y*.5)*innerHeight,H+4);x=Math.min(Math.max(x,w),W-w);if(y-H<158&&x-w<280)x=280+w;if(y-H<66&&x+w>W-300)y=66+H;e.style.transform=`translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}}}
/** some words are only true at the right moment: what the person carries, who stands by, what hour it is */
const kidNear=h=>people.some(q=>q!==h&&(q.bt==='boy'||q.bt==='girl')&&q.root.visible&&Math.hypot(q.root.position.x-h.root.position.x,q.root.position.z-h.root.position.z)<8);
const SACH=[[/matka gira/,h=>h.carry==='head'],[/saamaan gir/,h=>!!h.carry],[/Bachay khel rahe/,kidNear],[/jugnu/,()=>TOD.t>18.6],[/Kapre sookh gaye|jaldi sookh/,()=>TOD.rain<.1&&TOD.t>9&&TOD.t<18],[/Aa gaye mere|Ghar yaad/,()=>true],[/khaali haath/,()=>!(PL_&&(PL_.act||PL_.carry||PL_.h.carry))],[/Doosra matka|roti le kar ja/,h=>h.carry==='head'],[/Matka uthao/,h=>h.life&&h.life.at==='kaam'],[/Itne aandheray|andhera ho gaya|rasta andhera/,()=>TOD.t>18.8||TOD.t<5],[/din charh gaya|suraj se pehle/,()=>TOD.t<9]];let PL_=null;
export const sach=(l,h)=>SACH.every(([r,f])=>!r.test(l[0])||f(h));
export const bol=(h,k)=>{const A=BOL[h.bv][k]||BOL[h.bv].sal,L=A.filter(l=>sach(l,h));return naya(h.bv+k+L.length,L.length?L:BOL[h.bv].sal)};
/** a person drops what they do for a moment, turns and shows it */
export function react(h,pose,sec,P={}){const s=h.life;if(!s||s.re>0||h.held_||h.fixed||h.noLook&&s.lite&&h.pose!=='walk')return;if(['idle','talk','walk','carry'].includes(h.pose)&&!(s.brain&&!h.free&&h.mv)){s.rp=[h.pose==='walk'?'idle':h.pose,h.P];h.pose=h.carry?h.pose:pose;h.P=P;h.speed=0;s.re=sec;s.face=1}else s.re=.01}
export function onHit(h,t){shout(h,bol(h,'hit'));react(h,'wave',1.6);if((h.bt==='boy'||h.bt==='girl')&&t.kind==='gend'&&!h.life.loaded&&!h.life.brain)h.life.chase=t}
const gb={};const gupBag=k=>{if(!gb[k]||!gb[k].length)gb[k]=GUP[k].map((_,i)=>i).sort(()=>Math.random()-.5);return GUP[k][gb[k].pop()]};
let greetT=3,gupT=8,runT=0,rainT=0,liteT=0,snT=5;
export function updLife(dt,t,cam,P,busy){PL_=P;clock+=dt;budget=1;const pl=G.uPl.value,h0=TOD.t;bubbles(dt,cam);
  greetT-=dt;gupT-=dt;runT-=dt;snT-=dt;
  let nr=[];for(const h of people){if(!h.root.visible||!h.life)continue;const p=h.root.position,d=Math.hypot(p.x-pl.x,p.z-pl.z);if(d<13&&Math.abs(p.y-pl.y)<2)nr.push([d,h])}nr.sort((a,b)=>a[0]-b[0]);
  for(const h of people)if(h.sar&&(TOD.rain<.3||h.inn||!h.life||!h.life.go&&!h.lite))h.sar=null;
  if(TOD.rain>.35){rainT-=dt;if(rainT<0){const e=nr.find(([d,h])=>d<NEAR&&!h.saidR&&h.pose!=='lie');if(e){e[1].saidR=1;rainT=3.2;shout(e[1],bol(e[1],'rain'))}else rainT=.6}
    // the people of the mela cover their heads too and look for a tent
    if((liteT-=dt)<0){liteT=1.5;for(const h of people)if(h.lite&&!h.nolife&&!h.held_&&h.root.visible&&!h.crowd&&!h.sar&&!/^s_|wala$/.test(h.id||'')&&['idle','walk','talk'].includes(h.pose))h.sar=(h.bt==='boy'||h.bt==='girl')?null:sarpe}}
  else if(TOD.rain<.1&&rainT!==0){rainT=0;for(const h of people)h.saidR=0}
  if(busy)return;const sp=P.h.speed;
  if(sp>3.2&&runT<0&&nr[0]&&nr[0][0]<2.1){const h=nr[0][1];if(!h.fol&&h.pose!=='lie'){runT=14;shout(h,bol(h,'run'));react(h,'wave',1.2)}}
  if(greetT<0&&nr[0]&&nr[0][0]<2.8&&sp<2.6){const e=nr.find(([d,h])=>d<2.8&&clock-h.life.g0>110&&!h.held_&&h.pose!=='lie'&&h.pose!=='swim'&&!h.fol);if(e){const h=e[1];h.life.g0=clock;greetT=9;const q=Math.random(),k=h.mel&&q<.55?'mela':h0<8.5&&h0>5&&q<.5?'subah':(h0>19.4||h0<4.5)&&q<.6?'raat':h0>11&&h0<15&&q<.4?'dop':h0>16.8&&h0<19.4&&q<.45?'sham':'sal';shout(h,bol(h,k));react(h,'wave',1.7)}}
  if(gupT<0){gupT=9+Math.random()*9;const L=nr.filter(([d,h])=>d<NEAR&&!h.fol&&!h.held_&&!['lie','swim','walk'].includes(h.pose));for(const [,a] of L){const b=L.find(([,q])=>q!==a&&Math.hypot(q.root.position.x-a.root.position.x,q.root.position.z-a.root.position.z)<2.8);if(b){const y=q=>q.bt==='boy'||q.bt==='girl',w=q=>q.bt==='woman'||q.bt==='dadi',B=b[1],kd=y(a)&&y(B)?'bachay':w(a)&&w(B)?'aurat':a.bt==='baba'&&B.bt==='baba'?'buzurg':!y(a)&&!y(B)&&!w(a)&&!w(B)?'mard':(y(a)!==y(B))?'bara':'mila';if(kd==='bara'&&!y(a)||kd==='mila'&&!w(a))continue;const see=(p,q)=>{if(!p.lookFix&&!p.noLook)p.look=q.root.position.clone().setY(q.root.position.y+1)};
      {let g=gupBag(kd);for(let k=0;k<6&&!g.every((l,i)=>clip(l,i%2?B:a));k++)g=gupBag(kd);if(!g.every((l,i)=>clip(l,i%2?B:a)))break;let i=0;gupT=26;const turn=()=>{const l=g[i];if(!l||a.held_||B.held_)return;const p=i%2?B:a,q=i%2?a:B;i++;see(p,q);const n=shout(p,l,1);if(n)setTimeout(turn,n*1000+250)};turn()}break}}}
  if(snT<0){snT=6;const s=nr.find(([d,h])=>d<5&&h.pose==='lie');if(s)fx('snore')}}
