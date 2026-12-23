export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a);const w=ms=>new Promise(r=>setTimeout(r,ms));
await e(()=>{V.begin();document.getElementById('help').style.display='none';V.run(9);V.st.kaam.cur=null;V.enter();
window.near=k=>{let q=V.WHERE[k];q=typeof q==='function'?q():q;if(!q)return;V.closeChoose();if(V.P.act)V.endAct();V.P.p.y=k==='chhat'?0:V.P.p.y;V.P.p.x=q[0];V.P.p.z=q[1];V.run(.15)};
window.job=(k,i)=>{V.st.kaam.cur=k;V.st.kaam.i=i;V.st.kaam.n=0;V.enter()};window.kk=()=>JSON.stringify([V.st.kaam.cur,V.st.kaam.i,V.st.kaam.n])});
// story steps for real
console.log('kuwan',await e(()=>{job('b2',1);near('kuwan');V.inp.tap=1;V.run(.3);for(let i=0;i<60&&!V.st.mem.kuwan;i++){V.inp.tap=1;V.run(.4);if(V.P.carry){V.P.p.x=V.P.potHome[0];V.P.p.z=V.P.potHome[1];V.run(.2)}}return !!V.st.mem.kuwan+' '+document.getElementById('act').innerText+' '+V.P.h.carry}));await w(1100);console.log(await e(()=>kk()));
console.log('katai',await e(()=>{job('b3',1);near('katai');V.inp.tap=1;V.run(.3);for(let i=0;i<90&&!V.st.mem.katai;i++){V.P.p.z+=.45;if(i%16===15){V.P.p.x+=1.6;V.P.p.z-=7}V.P.ry=0;V.inp.tap=1;V.run(.4)}return !!V.st.mem.katai}));await w(1100);console.log(await e(()=>kk()));
console.log('baagh',await e(()=>{const o=[];job('b4',1);for(let i=0;i<8&&V.st.kaam.i===1;i++){near('baagh');o.push(document.getElementById('act').innerText);V.inp.tap=1;V.run(5);if(V.st.kaam.n>=3)break}return !!V.st.mem.baagh+' '+o+kk()}));await w(1100);console.log(await e(()=>kk()));
await e(()=>{V.st.kaam.cur=null;V.enter()});
for(const k of Object.keys(await e(()=>V.WHERE))){if(['memna','pithu','murghi','daur','sandook','laltain'].includes(k))continue;await e(k=>{near(k);V.inp.tap=1;for(let i=0;i<14;i++)V.run(4)},k)}
console.log(await e(()=>Object.keys(V.st.mem).length+' '+Object.keys(V.st.mem).join(' ')))}
