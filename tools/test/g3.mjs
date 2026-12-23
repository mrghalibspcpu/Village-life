export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a),w=ms=>new Promise(r=>setTimeout(r,ms));
await e(()=>{V.begin();V.run(2);document.getElementById('help').style.display='none';document.getElementById('load').style.display='none';V.W.TOD.t=9;V.run(5)});
const sh=async n=>{await w(700);await e(()=>{V.run(.3);V.draw()});await w(250);await snap(n)};
await sh('h1');
await e(()=>{V.openNaksha()});await w(900);await snap('h2');await e(()=>{const b=[...document.querySelectorAll('#pan button')];b[0].click()});
await e(()=>{V.st.kaam.cur=null;V.enter();V.beginKaam('achaar');V.P.p.set(-13,.3,-34);V.P.yaw=.3;V.run(2)});await sh('h3');
await e(()=>{V.leave();V.P.p.set(3,.3,-37.5);V.P.yaw=0;V.run(2)});await sh('h4');
await e(()=>{V.P.p.set(55,.3,8);V.P.yaw=0;V.run(3)});await sh('h5');
await e(()=>{V.settings({relabel(){},rain:()=>0,time(){},setRain(){},who(){}})});await w(600);await snap('h6')}
