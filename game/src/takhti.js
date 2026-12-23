// painted boards in the manner of truck art: borders, flowers and writing drawn on a canvas
import {THREE,S} from './core.js';
import {scene,PLACED,hgt} from './world.js';
const PI=Math.PI,C={lal:'#b3201c',peela:'#f4b41c',hara:'#0f6b46',neela:'#17509b',gulabi:'#d93a7c',safed:'#fff3d6'};
const phool=(g,x,y,r,a,b)=>{g.fillStyle=C.hara;for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*r*1.25,y+r*.2,r*.62,r*.26,s*.5,0,7);g.fill()}for(let i=0;i<7;i++){const t=i/7*PI*2;g.fillStyle=a;g.beginPath();g.ellipse(x+Math.cos(t)*r*.55,y+Math.sin(t)*r*.55,r*.48,r*.30,t,0,7);g.fill()}g.fillStyle=b;g.beginPath();g.arc(x,y,r*.32,0,7);g.fill()};
function draw(w,h,bg,ur,ro,o={}){const c=document.createElement('canvas'),k=o.k||230;c.width=w*k;c.height=h*k;const g=c.getContext('2d'),W=c.width,H=c.height,b=H*.085;g.fillStyle=bg;g.fillRect(0,0,W,H);
  // border: a row of coloured scallops between two lines
  if(!o.sada){g.fillStyle=C.peela;g.fillRect(0,0,W,b*.35);g.fillRect(0,H-b*.35,W,b*.35);g.fillRect(0,0,b*.35,H);g.fillRect(W-b*.35,0,b*.35,H);const L=[C.gulabi,C.safed,C.neela,C.peela],n=Math.round(W/(b*1.5)),m=Math.round(H/(b*1.5));for(let i=0;i<n;i++)for(const s of[0,1]){g.fillStyle=L[i%4];g.beginPath();g.arc((i+.5)*W/n,s?H-b*.35:b*.35,b*.62,s?PI:0,s?0:PI);g.fill()}for(let i=1;i<m-1;i++)for(const s of[0,1]){g.fillStyle=L[(i+1)%4];g.beginPath();g.arc(s?W-b*.35:b*.35,(i+.5)*H/m,b*.62,s?PI/2:-PI/2,s?PI*1.5:PI/2);g.fill()}}
  if(o.phool!==false)for(const s of[0,1]){phool(g,s?W-H*.42:H*.42,H*.5,H*.20,C.gulabi,C.peela);if(W>H*3.6)phool(g,s?W-H*.86:H*.86,H*.52,H*.13,C.peela,C.lal)}
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const mw=W-(o.phool===false?H*.4:W>H*3.6?H*2.3:H*1.5);g.font=`${H*(ro?.40:.42)}px Nastaliq`;g.lineWidth=H*.035;g.strokeStyle=o.sada?'rgba(0,0,0,0)':'rgba(40,8,4,.75)';g.strokeText(ur,W/2,H*(ro?.37:.47),mw);g.fillStyle=o.ink||C.safed;g.fillText(ur,W/2,H*(ro?.37:.47),mw);
  if(ro){g.font=`600 ${H*.2}px Mukta`;g.fillStyle=o.ink2||C.peela;g.fillText(ro,W/2,H*.79,mw)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=S.Q.an;return t}
function hang(q,w,h,lx,ly,lz,t,ry=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t})),c=Math.cos(q.ry),s=Math.sin(q.ry);m.position.set(q.x+lx*c+lz*s,q.y+ly,q.z-lx*s+lz*c);m.rotation.y=q.ry+ry;m.receiveShadow=true;scene.add(m);return m}
export function buildTakhti(){const f=n=>PLACED.filter(q=>q.n===n);
  for(const q of f('mela_gate')){const a=draw(4.76,1.06,C.lal,'میلہ مبارک','Mela mubarak'),b=draw(4.76,1.06,C.neela,'پھر آئیے گا','Phir aaiye ga');hang(q,4.76,1.06,0,3.6,.15,b);hang(q,4.76,1.06,0,3.6,-.15,a,PI)}
  for(const q of f('phatak')){const a=draw(2.98,.6,C.hara,'پھلوں کا باغ','Phalon ka baagh',{phool:false}),b=draw(2.98,.6,C.hara,'اللہ حافظ','Allah hafiz',{phool:false});hang(q,2.98,.6,0,2.85,.056,a);hang(q,2.98,.6,0,2.85,-.056,b,PI)}
  for(const q of f('circus'))hang(q,3.6,.8,0,3.3,10.5+.5,draw(3.6,.8,C.neela,'گرینڈ سرکس','Grand circus'));
  for(const q of f('masjid')){hang(q,2.3,.95,0,2.75,-2.955,draw(2.3,.95,'#0d4b39','اللہ اکبر','',{phool:false,ink:'#f0c95a',k:300}))}}
