export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a);
await e(()=>{V.begin();document.getElementById('help').style.display='none';V.run(9);V.st.kaam.cur=null;V.enter();
window.near=k=>{let q=V.WHERE[k];q=typeof q==='function'?q():q;V.closeChoose();if(V.P.act)V.endAct();V.P.p.x=q[0];V.P.p.z=q[1];V.run(.15);return document.getElementById('act').innerText}});
const T={aam:()=>{const l=near('aam');return l+V.WHERE.aam.map(v=>v.toFixed(1))},
rahat:()=>{const l=near('rahat');V.inp.tap=1;for(let i=0;i<40&&!V.st.mem.rahat;i++)V.run(3);return l},
chhat:()=>{const c=V.THINGS.find(t=>t.label[0].startsWith('Chhat'));V.P.p.x=c.x;V.P.p.z=c.z;V.P.p.y=c.y||3.3;V.W.TOD.t=21;c.go();for(let i=0;i<30&&!V.st.mem.chhat;i++)V.run(3)},
naher:()=>{V.endAct();V.W.TOD.t=10;V.P.p.x=7;V.P.p.z=V.W.canalZ(7);V.P.p.y=-1.6;V.run(8)},
tyre:()=>{near('tyre');V.inp.tap=1;V.run(.3);for(let i=0;i<200&&!V.st.mem.tyre;i++){if(i%10==0){V.P.p.x=0;V.P.p.z=12}V.run(.5,{jx:0,jy:-1})}V.inp.jx=V.inp.jy=0},
patang:()=>{const c=V.THINGS.filter(t=>t.label[0].startsWith('Patang'))[0];V.endAct();c.go();for(let i=0;i<200&&!V.st.mem.patang;i++){V.inp.held=i%4<3;V.run(.6)}},
chaak:()=>{near('chaak');V.inp.tap=1;V.run(.2);let h=0;for(let i=0;i<400&&!V.st.mem.chaak;i++){const m=parseFloat(document.querySelector('#mt i,#meter i,#mk')?.style.left||'0');h+=(V.inp.held?.34:-.12)*.05;h=Math.min(1.05,Math.max(.15,h));V.inp.held=h<.72;V.run(.05)}V.inp.held=false},
gulli:()=>{near('gulli');V.inp.tap=1;V.run(.3);for(let i=0;i<120&&!V.st.mem.gulli;i++){V.inp.tap=1;V.run(.3+(i%9)*.05);V.inp.tap=1;V.run(4.5)}return V.st.best},
kanche:()=>{near('kanche');V.inp.tap=1;V.run(.3);for(let i=0;i<150&&!V.st.mem.kanche;i++){V.run((i%8)*.4);V.inp.tap=1;V.run(.55+(i%5)*.1);V.inp.tap=1;V.run(5.5)}}};
for(const k in T)if(/gulli|kanche|rahat/.test(k))console.log(k,await e(([k,f])=>{const r=eval('('+f+')')();if(V.P.act)V.endAct();return !!V.st.mem[k]+' '+(r||'')},[k,T[k].toString()]))}
