export default async (g,snap)=>{const e=(f,a)=>g.evaluate(f,a);
console.log(await e(()=>{const s=new Set();for(const p in V.M)for(const x of V.M[p].geos){const m=x.userData.mat;if(!m.startsWith('lm:'))s.add(m)}return [...s].join(' ')}));
await e(()=>{V.begin();V.run(1);const l_=document.getElementById('load');if(l_)l_.style.display='none';document.getElementById('hud').hidden=true;document.getElementById('title').style.display='none'});
const S=JSON.parse(process.env.S);
for(const [n,p,q,h] of S){const i=await e(([p,q,h])=>V.shot(p,q,h),[p,q,h]);console.log(n,JSON.stringify(i));await snap(n)}}
