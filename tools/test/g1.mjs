export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a),w=ms=>new Promise(r=>setTimeout(r,ms));
await e(()=>{V.begin();V.run(2);document.getElementById('help').style.display='none';document.getElementById('load').style.display='none';V.st.kaam.cur=null;V.enter();V.setPin(null);V.st.paise=90;
window.go=(k,dx=0,dz=0)=>{const q=typeof V.WHERE[k]==='function'?V.WHERE[k]():V.WHERE[k];V.P.p.set(q[0]+dx,.5,q[1]+dz);V.run(.4)};
window.press=()=>{const b=document.getElementById('act');const t=b.hidden?'-':b.innerText;for(const k of['pointerdown','pointerup'])b.dispatchEvent(new PointerEvent(k,{bubbles:true,pointerId:5}));V.run(.1);return t}});
const sh=async(n)=>{await w(900);await e(()=>{V.run(.6);V.draw()});await w(250);await snap(n)};
const act=async(k,h,sec,n,dx,dz)=>{await e(()=>V.endAct());const t=await e(([k,h,dx,dz])=>{if(h)V.W.TOD.t=h;go(k,dx,dz);V.run(.5);return press()},[k,h,dx,dz]);await w(1000);await e(s=>V.run(s),sec);console.log(k,t,await e(()=>!!V.P.act));await sh(n)};
await act('wuzu',12.0,2,'g1');await e(()=>{for(let i=0;i<8;i++){V.inp.tap=1;V.run(1.2)}});
await e(()=>{V.endAct();V.W.TOD.t=12.69;go('namaz');V.run(75)});await sh('g2');
await e(()=>{V.run(40);press();V.run(6)});await sh('g3');console.log(await e(()=>JSON.stringify([V.masjid.azan,!!V.P.act,V.W.TOD.t])));await e(()=>{V.run(5)});await sh('g4');
await e(()=>{V.endAct();V.run(120)});
await act('sabaq',17.0,1,'g5');await e(()=>{go('sabaq');V.run(30);window.pp=press();V.run(4)});console.log(await e(()=>pp));for(let i=0;i<3;i++){await e(()=>{if(!V.choosing()){V.inp.tap=1;V.run(1.5)}})}await sh('g5');await e(()=>{V.closeChoose();V.endAct()});
await act('jhoola',17.8,9,'g6');await act('chakkar',17.5,4,'g7');await act('haathi',10,4,'g8');await act('circus',19.6,16,'g9');await act('s_golgappa',11,1.5,'g10');await act('mandi',11,.3,'g11');await act('maut',11,6,'g12')}
