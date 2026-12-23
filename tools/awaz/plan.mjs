// 1.0.4: lines that have no voice yet -> plan.json {rec:{clip:[lines]} for the recorded voices, fasih:[lines]}
import fs from 'fs';const S='../../game/src/';
const {AWAZ}=await import(S+'awaz.js'),g=await import(S+'guftagu.js'),k=await import(S+'kahani3.js'),{LOG,VOICE,BOL}=await import(S+'log.js'),t=await import(S+'text.js');
const rd=f=>fs.readFileSync(new URL(S+f,import.meta.url),'utf8');
const V=Object.fromEntries(LOG.map(l=>[l[0],VOICE[l[1]]]));Object.assign(V,V.aam?{}:{aam:'boy'},Object.fromEntries((process.env.VX||'').split(',').filter(Boolean).map(x=>x.split(':'))));
const O={baba:new Set,man:new Set,woman:new Set,dadi:new Set,boy:new Set,girl:new Set,fasih:new Set};
const isL=x=>Array.isArray(x)&&x.length>=2&&typeof x[0]==='string'&&/[\u0600-\u06ff]/.test(x[1]);
const put=(v,x)=>{if(isL(x)){const u=x[1];if(!u.includes('{')&&!(AWAZ[v]&&AWAZ[v][u]))O[v].add(u);return}if(x&&typeof x==='object')for(const i in x)put(v,x[i])};
const MM=['s_mandi','tikat','jhwala','haathiw','nujoomi','ringmaster','joker','oontw'];
for(const id in k.NAYI)for(const s of k.NAYI[id].st){if(s.who&&s.l){const v=MM.includes(s.who)?'fasih':V[s.who];if(!v)console.log('?',s.who);else put(v,s.l)}if(s.to)for(const w in s.to)put(V[w]||'fasih',s.to[w]);if(s.q)put(MM.includes(s.who)?'fasih':V[s.who],s.q)}
for(const v in g.BOL3)put(v,g.BOL3[v]);for(const v in g.BAAT.haal)put(v,g.BAAT.haal[v]);
put('man',g.GUP.mard);put('woman',g.GUP.aurat);put('baba',g.GUP.buzurg);g.GUP.bachay.forEach((x,i)=>put('boy',x));
for(const v of['woman','fasih']){for(const c of['khabar','latifa','seekh'])put(v,g.BAAT[c]);g.PAHELI.forEach(p=>put(v,p[0]));put(v,g.HAAN)}
g.PAHELI.forEach(p=>g.NAH.forEach(n=>O.fasih.add(n[1]+' '+p[1][1])));
for(const v of['fasih','woman'])for(const c of['mila','suna','paya'])put(v,g.MADAD[c]);
for(const m in g.MELA)put(m==='natni'?'woman':m==='pk'?'boy':'fasih',g.MELA[m][1]||g.MELA[m]);
put('fasih',g.ELAAN);put('fasih',BOL.man);put('fasih',g.BOL3.man);
const two=(f,re)=>{const m=rd(f).match(re);if(!m){console.log('no',re);return[]}return[...m[0].matchAll(/['`]([^'`|]+)\|([^'`|]*[\u0600-\u06ff][^'`|]*)['`]/g)].map(q=>[q[1],q[2]])};
put('baba',two('rozana.js',/const KAHAWAT=\[[^\]]*\]/));put('fasih',two('maza.js',/const PUTLI=\[.*?\]\s*;/));put('boy',two('khel.js',/const KAB=.*?SHOR=\[[^\]]*\]/));
for(const u of O.woman)if(/بتاتا ہوں/.test(u))O.woman.delete(u);
const len=L=>L.reduce((a,b)=>a+b.length+2,0),rec={};
for(const v in O)console.log(v,O[v].size,len([...O[v]]));
const N={baba:2,man:2,woman:3,dadi:1,boy:1,girl:1},clips={};for(const v in N){const L=[...O[v]],tot=len(L);let k=0,a=0,c=[];L.forEach((l,i)=>{c.push(l);a+=l.length+2;if((k<N[v]-1&&a>=tot/N[v]*(k+1))||i===L.length-1){clips[v+'_n'+k]=c;c=[];k++}})}
fs.writeFileSync(new URL('clips4.json',import.meta.url),JSON.stringify(clips,null,1));for(const c in clips)console.log('=== '+c,clips[c].length,len(clips[c])+'\n'+clips[c].join('\n'));
fs.writeFileSync(new URL('plan.json',import.meta.url),JSON.stringify(Object.fromEntries(Object.entries(O).map(([v,s])=>[v,[...s]])),null,1));
