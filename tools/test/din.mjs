export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a);const w=ms=>new Promise(r=>setTimeout(r,ms));
await e(()=>{V.begin();document.getElementById('help').style.display='none';V.run(9);
V.st.kaam.cur='b6';V.st.kaam.i=0;V.enter();let q=V.WHERE.sandook;V.P.p.x=q[0];V.P.p.z=q[1];V.run(.2);V.inp.tap=1;V.run(3);V.draw()});await w(900);await snap('f_sand');
await e(()=>{V.run(4);document.getElementById('bk').click()});await w(700);await snap('f_kaam');
await e(()=>{const b=[...document.querySelectorAll('#pan button')];b[0].click();V.S.lang='ur'});await w(500);
await e(()=>{const h=V.who.kid2.root.position;V.P.p.x=h.x+1;V.P.p.z=h.z+.6;V.run(.3);V.talk(V.who.kid2);V.run(.3);V.draw()});await w(500);await snap('f_ur');
await e(()=>{V.closeChoose();V.S.lang='ro';V.P.p.x=1.6;V.P.p.z=15.6;V.st.kaam.cur=null;V.enter()});
// a whole day
for(let h=6;h<30;h+=2){console.log(h%24,await e(h=>{V.W.TOD.t=h%24;const t0=performance.now();V.run(60);const at={};let out=0,nan=0,stuck=[];for(const p of V.people){const q=p.root.position;const k=p.inn?'andar':p.pose==='walk'?'chal':p.life.at.replace(/_.*/,'_');at[k]=(at[k]||0)+1;if(!isFinite(q.x+q.y+q.z))nan++;if(Math.abs(q.y)>5||Math.hypot(q.x,q.z)>110)out++;if(p.life.go&&p.life.go.tt>120)stuck.push(p.id)}return JSON.stringify([((performance.now()-t0)/1200).toFixed(1)+'ms',at,'nan',nan,'out',out,stuck.join(',')])},h));
 if([8,12,18,20,22].includes(h)){await e(()=>{V.shot([16,7,22],[0,.5,0],null)});await snap('g_'+h)}}}
