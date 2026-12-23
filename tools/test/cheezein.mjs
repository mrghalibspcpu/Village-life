export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a);
await e(()=>{V.begin();document.getElementById('help').style.display='none';V.run(9);V.st.kaam.cur=null;V.enter()});
const N=await e(()=>V.THINGS.length);let bad=[];const seen=[];
for(let i=0;i<N;i++){const r=await e(i=>{try{const T=V.THINGS[i];let q=T.at?T.at():[T.x,T.z];if(!q)return null;V.closeChoose();if(V.P.act)V.endAct();V.P.p.x=q[0];V.P.p.z=q[1];V.P.p.y=T.y||0;V.run(.1);T.go();const l=(T.lab?T.lab():T.label)[0];const a=!!V.P.act;for(let k=0;k<12;k++){V.inp.tap=1;V.inp.held=k%3<2;V.run(.4)}V.inp.held=false;if(V.P.act)V.endAct();V.run(.2);const p=V.P.p;return l+(a?'*':'')+(isFinite(p.x+p.y+p.z)?'':' NAN')+(V.P.h.B.some(b=>b.quaternion.x!==b.quaternion.x)?' BONE-NAN':'')}catch(x){return 'ERR '+i+' '+x.stack.slice(0,300)}},i);if(r)seen.push(r)}
console.log(N,seen.join(' | '));console.log(await e(()=>JSON.stringify(Object.keys(V.st.mem))));
for(const w of['woman','boy','girl','man'])console.log(w,await e(w=>{V.setWho(w);V.run(.5);return V.P.h.type},w))}
