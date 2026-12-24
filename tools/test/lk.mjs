export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a),w=ms=>new Promise(r=>setTimeout(r,ms));g.on('pageerror',x=>console.log('ERR',x.message));
await w(1500);await snap('L0');
await e(()=>{V.begin();V.W.TOD.t=8.4;document.getElementById('help').style.display='none';V.run(3);V.closeChoose()});await w(900);console.log('start',await e(()=>V.draw()));await snap('L1');
for(const [n,x,z,yaw] of [['L2',42,50,3.4],['L3',-13,8,.6],['L4',-4,48,0],['L5',50,8,1.6],['L6',-60,20,2],['L7',76,-52,.3]]){console.log(n,await e(([x,z,y])=>{V.P.p.set(x,V.W.groundAt(x,z,.4),z);V.P.yaw=V.P.yawT=y;V.P.ry=y+3.14;V.run(1.5);return V.draw()},[x,z,yaw]));await snap(n)}}
