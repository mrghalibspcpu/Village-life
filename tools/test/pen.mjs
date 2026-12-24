export default async(g)=>{const e=(f,a)=>g.evaluate(f,a);
await e(()=>{V.st.mela=1;V.begin();V.run(3);V.closeChoose()});
console.log(await e(()=>{const W=V.W,out=[],FP={ghar4:[10.5,10.5],ghar5:[12.5,12],ghar6:[10.5,10.5],ghar7:[11,10],ghar1:[12.5,12],ghar2:[10.5,10.5],ghar3:[11,10],jhonpri:[6.6,5.2],haveli:[14,9],masjid:[8.4,8],hatti:[5.4,4.4],chappar:[10,5]},big={};
for(const q of W.PLACED){if(FP[q.n])continue;const m=V.M[q.n];if(!big[q.n]){const b=new V.THREE.Box3();for(const g of m.geos){g.computeBoundingBox();b.union(g.boundingBox)}big[q.n]=b}const b=big[q.n];
 for(const id in W.HOMES){const h=W.HOMES[id],f=FP[h.n];if(!f||Math.hypot(h.x-q.x,h.z-q.z)>14)continue;let i=0,o=0;for(const a of [0,.5,1])for(const c of [0,.5,1]){const lx=(b.min.x+(b.max.x-b.min.x)*a)*q.s,lz=(b.min.z+(b.max.z-b.min.z)*c)*q.s,x=q.x+lx*Math.cos(q.ry)+lz*Math.sin(q.ry),z=q.z-lx*Math.sin(q.ry)+lz*Math.cos(q.ry);const dx=x-h.x,dz=z-h.z,C=Math.cos(h.ry),S=Math.sin(h.ry),u=Math.abs(dx*C-dz*S)-f[0]/2,v=Math.abs(dx*S+dz*C)-f[1]/2;(Math.max(u,v)<-.1?i++:Math.max(u,v)>.2?o++:0)}if(i&&o)out.push(q.n+' '+q.x.toFixed(1)+','+q.z.toFixed(1)+' through '+id+' '+i+'/'+o)}}
return out.join('\n')}))}
