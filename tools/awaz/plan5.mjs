import fs from 'fs';const S='/home/user/Village-life/game/src/';const {AWAZ}=await import(S+'awaz.js');
const g=await import(S+'guftagu.js'),k3=await import(S+'kahani3.js'),k=await import(S+'kahani.js'),{LOG,VOICE,TALK2}=await import(S+'log.js'),t=await import(S+'text.js');
const V=Object.fromEntries(LOG.map(l=>[l[0],VOICE[l[1]]]));const F='mochi darzi tarkhan chai naai naaic ch1 hakeem ustadp ustadj tanga bhand1 bhand2'.split(' ');for(const f of F)V[f]='fasih';
const ALL={};for(const v in AWAZ)for(const l in AWAZ[v])(ALL[l]=ALL[l]||{})[v]=1;
const SUB={man:['man','fasih','baba'],baba:['baba','fasih','man'],woman:['woman','dadi'],dadi:['dadi','woman'],boy:['boy','girl'],girl:['girl','boy'],fasih:['fasih','man','baba']};
const O={};const put=(v,x)=>{if(!x)return;if(Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string'&&/[\u0600-\u06ff]/.test(x[1])){const u=x[1];if(u.includes('{')||SUB[v].some(q=>ALL[u]&&ALL[u][q]))return;(O[v]=O[v]||new Map).set(u,x[0]);return}if(typeof x==='object')for(const i in x)put(v,x[i])};
const unk=new Set;const vo=w=>V[w]||(unk.add(w),'fasih');
const K={...k.KAAM,...(k3.NAYI||{})};for(const id in K){const J=K[id];if(J.a&&J.by)put(vo(J.by),J.a);for(const s of J.st||[]){if(s.who){put(vo(s.who),s.l);put(vo(s.who),s.q);for(const e in s)if(!['l','q','o','to','who'].includes(e)&&Array.isArray(s[e]))put(vo(s.who),s[e])}if(s.to)for(const w in s.to)put(vo(w),s.to[w])}}
for(const m of[t.TALK,TALK2])for(const w in m)put(vo(w),m[w][1]);put('baba',t.QISSA);
const L=t.LINES;for(const q in L)for(const l of(typeof L[q][0]==='string'?[L[q]]:L[q])){if(/^Ammi:/.test(l[0]))put('woman',l);else if(/^Dadi:/.test(l[0]))put('dadi',l);else if(/^Master ji:/.test(l[0]))put('man',l);else put('fasih',l)}
g.GUP.mila.forEach?.((c,i)=>c.forEach?0:0);
const dial=(G,a,b)=>{for(const c of G){(Array.isArray(c[0])?c:[c]).forEach((l,i)=>put(i%2?b:a,l))}};dial(g.GUP.mila,'woman','man');for(const c of g.GUP.mila)c.forEach((l,i)=>0);dial(g.GUP.bara,'boy','baba');
for(const q in g.MADAD_V)for(const u of g.MADAD_V[q])for(const v of['woman','baba'])if(v==='woman'||1)put(v,['v',u]);
put('fasih',[['v','یہاں کیا کر رہے ہیں؟']]);
globalThis.out={O,unk};
if(process.argv[1].endsWith('plan5.mjs')){console.log([...unk].join(' '));for(const v in O){const s=[...O[v]];console.log('\n##',v,s.length,s.reduce((a,b)=>a+b[0].length+1,0));console.log(s.map(([u,r])=>r==='v'?u:r).join('\n'))}}
export {O,ALL,SUB};
