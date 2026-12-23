// plays the old story (b1..b7) and the ten old jobs by teleporting next to each goal
export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a);
await e(()=>{V.begin();document.getElementById('help').style.display='none';V.run(3);
window.tp=(x,z)=>{V.P.p.x=x;V.P.p.z=z};
window.go=(q,r=.9)=>{for(let k=0;k<12;k++){const a=k*.7,x=q[0]+Math.sin(a)*r,z=q[1]+Math.cos(a)*r;tp(x,z);V.run(.12,{jx:0,jy:0});if(Math.hypot(V.P.p.x-q[0],V.P.p.z-q[1])<r+.5)return true}return false};
window.K=()=>JSON.stringify([V.st.kaam.cur,V.st.kaam.i,V.st.kaam.n]);window.tap=()=>document.getElementById('act').innerText;});
const press=async()=>{await e(()=>{const b=document.getElementById('act');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:5}));b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:5}));V.run(.1)})};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
await e(()=>{V.beginKaam('b1');V.run(8)});await wait(200);
const seen={};let last='',same=0;
for(let i=0;i<420;i++){const s=await e(()=>{const k=V.st.kaam,s=k.cur&&V.KAAM[k.cur].st[k.i];return{g:Object.keys(k.got).length,c:k.cur,i:k.i,n:k.n,s,done:Object.keys(k.done),act:!!V.P.act,sub:!document.getElementById('sub').hidden,ch:V.choosing()}});
 const key=s.c+s.i+'/'+s.n+s.g;if(key!==last){console.log(key,s.s?s.s.k+' '+(s.s.who||s.s.ev||''):'',s.done.length);last=key;same=0}else if(++same>26){console.log('STUCK',key,await e(()=>JSON.stringify({near:V.people.filter(h=>Math.hypot(h.root.position.x-V.P.p.x,h.root.position.z-V.P.p.z)<2.3).map(h=>[h.id,h.pose,h.inn,h.root.visible,+(h.root.position.y-V.P.p.y).toFixed(2),!!h.fixed]),got:V.st.kaam.got,sub:document.getElementById('sub').innerText,ch:V.choosing(),p:[V.P.p.x,V.P.p.z],t:tap(),act:V.P.act&&V.P.act.lines})));await snap('stuck');if(process.env.SK!=='1')break;await e(()=>{const k=V.st.kaam;k.i++;k.n=0;if(k.i>=V.KAAM[k.cur].st.length){k.done[k.cur]=1;k.cur=null}});same=0}
 if(!s.c){await wait(700);await e(()=>{const c=document.getElementById('card');if(!c.hidden)c.click();V.run(.2)});await wait(800);const nx=await e(()=>{const k=V.st.kaam;if(k.cur)return 1;const id='daak memna aynak roti2 pithu ghara murghi laddu daur chupan'.split(' ').find(id=>!k.done[id]);if(!id)return 0;if(!k.done.b7)return 2;V.beginKaam(id);return 1});if(!nx){console.log('ALL DONE',s.done.join(' '));break}continue}

 if(s.ch){await e(()=>V.closeChoose())}
 if(s.sub){await e(()=>V.run(1.5));await e(()=>{V.inp.tap=1;V.run(.1)});continue}
 if(s.act&&['kuwan','katai','baagh'].includes(s.s.ev)){await e(ev=>{V.endAct();V.ev(ev)},s.s.ev);await wait(1000);continue}
 if(s.act&&s.s.ev!=='lohar'){await e(()=>{for(let i=0;i<26&&V.P.act;i++){V.inp.tap=1;V.inp.held=i%3<2;V.run(.35)}V.inp.held=false});if(s.s.ev==='daur')await e(()=>{const f=[[7.5,-4.5],[1,-8.6],[-7.6,-6.2],[-8.8,3.4],[-3.6,10.8],[5.6,9.4],[9.6,1.2]];for(const p of f){tp(...p);V.run(.2)}});if(same>5)await e(()=>V.endAct());continue}
 if(s.s.k==='do'){const r=await e(ev=>{const G=q=>q&&go(typeof q==='function'?q():q,.7);const W=V.WHERE;
   if(ev==='pithu'){tp(29.4,11.5);V.run(.2);for(const t of V.PH.things)if(t.pin!==undefined||t.fixed||t.kind==='pathar'){}const b=V.PH.things.find(t=>t.kind==='gend');V.PH.put(b,29.4,.1,12.5);V.PH.release(b,new V.THREE.Vector3(0,1.2,13));V.run(2.5);return 'threw'}
   if(ev==='murghi'){const a=V.animals.filter(a=>a.type==='hen'&&a.root.scale.x>1.1).pop();for(let i=0;i<20;i++){V.P.p.x=a.root.position.x-.3;V.P.p.z=a.root.position.z;V.run(.1)}return 'hen'}
   if(ev==='chupan'){for(const p of[[-8.9,32.4],[11.2,-19.4],[-49.2,31.2]]){tp(p[0]+.9,p[1]);V.run(.3)}return 'hide'}
   if(V.P.act)return 'act';if(!V.st.kaam.cur||!V.KAAM[V.st.kaam.cur].st[V.st.kaam.i].w)return 'none';const w=W[V.KAAM[V.st.kaam.cur].st[V.st.kaam.i].w];go(typeof w==='function'?w():w,.5);return tap()},s.s.ev);
  if(['pithu','murghi','memna'].includes(s.s.ev)){await e(()=>V.run(1));await wait(950);continue}if(s.s.ev==='chupan'){await wait(1100);continue}
  if(s.s.ev==='lohar'&&s.act){await e(()=>{for(let i=0;i<60;i++){V.run(.05);const m=parseFloat(document.getElementById('ptr')?.style.left||0);V.inp.tap=1;V.run(.05)}});continue}
  await press();await wait(100);if(same===2)console.log('   act:',r);await e(()=>V.run(1.5));await wait(500);continue}
 // talk / many / find
 const r=await e(()=>{const k=V.st.kaam,s=V.KAAM[k.cur].st[k.i];if(s.k==='find'){go(s.at,.3);V.run(.3);return 'find'}if(!s)return;const id=s.k==='talk'?s.who:Object.keys(s.to).find(i=>!k.got[i]);const h=V.who[id];if(!h)return 'NO '+id;go([h.root.position.x,h.root.position.z],1.1);V.run(.3);return id+':'+tap()+':'+h.life.at+(h.inn?' inn':'')});
 if(same===3)console.log('   ',r);await press();await wait(60)}
console.log(await e(()=>JSON.stringify([V.st.kaam.done,Object.keys(V.st.mem)])))}
