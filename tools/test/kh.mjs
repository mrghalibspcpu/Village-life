export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a);const err=[];g.on('pageerror',x=>{err.push(x.message);console.log('ERR',x.message,(x.stack||'').split('\n').slice(1,3).join(' '))});
await e(()=>{V.begin();document.getElementById('help').style.display='none';V.run(4);V.W.TOD.t=9;V.st.set.day=0;
const M=document.getElementById('met');window.needle=()=>parseFloat(M.children[1].style.left)/100;window.zone=()=>[parseFloat(M.children[0].style.left)/100,parseFloat(M.children[0].style.width)/100];
window.inz=()=>{const n=needle(),z=zone();return !M.hidden&&n>z[0]+z[1]*.2&&n<z[0]+z[1]*.8};
window.to=(x,z)=>{const P=V.P,dx=x-P.p.x,dz=z-P.p.z,l=Math.hypot(dx,dz)||1,f=[-Math.sin(P.yaw),-Math.cos(P.yaw)],r=[-f[1],f[0]];const F=(dx*f[0]+dz*f[1])/l,Rr=(dx*r[0]+dz*r[1])/l;V.inp.jx=Rr;V.inp.jy=-F;if(l<.15)V.inp.jx=V.inp.jy=0};
let cool=0;
window.ai=(k,m)=>{const P=V.P,K=V.toys.khelK;cool-=.05;const near=()=>K.filter(h=>h.task).sort((a,b)=>a.root.position.distanceTo(P.p)-b.root.position.distanceTo(P.p));
 if(['stapu','lattu','rassa','bori'].includes(k)||k==='pithu'&&!P.act.move){if(inz()&&cool<0){V.inp.tap=1;cool=.25}}
 else if(k==='rassi'){if(cool<0&&window.rs()){V.inp.tap=1;cool=.4}}
 else if(k==='baraf'&&!m){const L=near().filter(h=>!h.fz);if(L[0])to(L[0].root.position.x,L[0].root.position.z)}
 else if(k==='baraf'){const it=near()[0];const p=it.root.position;const a=Math.atan2(P.p.x-p.x,P.p.z-p.z)+.6;to(P.p.x+Math.sin(a)*3-(P.p.x-43.6)*.3,P.p.z+Math.cos(a)*3-(P.p.z-60)*.3)}
 else if(k==='pithu'){const q=V.toys.pithuAt();to(q[0],q[1])}
 else if(k==='kabaddi'){const L=P.act.label&&P.act.label[0]||'';const R=near().filter(h=>h.root.position.x>36);if(/Chhur|chhur/.test(L)){if(cool<0){V.inp.tap=1;cool=.12}}else if(/Pakr/.test(L)){const r=K.filter(h=>h.task&&h.root.position.x<36).sort((a,b)=>b.root.position.x-a.root.position.x);let q=K.filter(h=>h.task).find(h=>h.root.position.x<36&&/x/.test('x')&&h.isR);const c=near()[0].root.position;const w=near().find(h=>h.root.position.x>P.p.x-1.4&&h.root.position.x<37)||near()[0];to(w.root.position.x,w.root.position.z);if(w.root.position.distanceTo(P.p)<1.4&&cool<0){V.inp.tap=1;cool=.12}}else if(L){const q=R[0];q?to(q.root.position.x,q.root.position.z):to(37,65)}else to(33,65.4)}};
window.rs=()=>true;
window.go=(k,m)=>{const q=V.WHERE['khel_'+k];if(V.P.act)V.endAct();V.closeChoose();V.P.p.set(q[0],V.P.p.y,q[1]);V.run(.2);const l=document.getElementById('act').innerText;V.inp.tap=1;V.run(.1);const b=document.querySelectorAll('#ch button');const t=[...b].map(x=>x.innerText);b[m||0]&&b[m||0].click();V.run(.2);cool=.5;return l+' > '+t.join(' / ')+' act:'+!!V.P.act}});
await new Promise(r=>setTimeout(r,1500));
await e(()=>{V.run(.1);V.P.p.x=33;V.P.p.z=54;V.P.yaw=2.6;V.run(3);V.draw()});await snap('k0');
for(const w of process.env.G.split(' ')){const [k,m]=w.split(':');console.log(k,await e(([k,m])=>go(k,m),[k,+m||0]));
 for(let i=0;i<14;i++){const r=await e(([k,m])=>{const P=V.P,S=new Set();let n=0;for(;n<140&&P.act;n++){ai(k,m);V.run(.05);S.add(document.getElementById('note').innerText+' <'+(document.getElementById('khs').innerText)+'>')}V.draw();
   return [...S].filter(x=>x).join(' | ')+' ## '+[...document.querySelectorAll('.top,#tp,#lv,#top')].map(x=>x.innerText).join(' ')+' act:'+!!P.act},[k,+m||0]);console.log('  ',i,r);if(i<3)await snap(k+(+m||'')+i);if(/act:false/.test(r))break}
 await e(()=>{V.inp.jx=V.inp.jy=0;V.run(1.5);V.draw()});await snap(k+(+m||'')+'e');console.log('   end:',await e(()=>{V.run(2.5);return document.getElementById('sub').innerText+' '+document.body.innerText.match(/Nateeja.{0,60}|nateeja.{0,60}/)}))}
console.log('errors',err.length)}
