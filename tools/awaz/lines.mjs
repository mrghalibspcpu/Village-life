// collects every spoken line per voice, in order
import {TALK,QISSA} from '/home/user/Village-life/game/src/text.js';import {LOG,TALK2,BOL,VOICE,SNORE} from '/home/user/Village-life/game/src/log.js';import {KAAM} from '/home/user/Village-life/game/src/kahani.js';import fs from 'fs';
const W={},V=Object.fromEntries(LOG.map(l=>[l[0],VOICE[l[1]]]));Object.assign(V,{katai:'man',school:'boy'});
const add=(v,l)=>{const u=l[1];if(!v){console.log('no voice',l[0]);return}(W[v]=W[v]||new Set()).add(u)};
for(const id in KAAM){const k=KAAM[id];if(k.a)add(V[k.by],k.a);for(const s of k.st){if(s.l)s.l.forEach(l=>add(V[s.who],l));if(s.to)for(const w in s.to)s.to[w].forEach(l=>add(V[w],l))}}
QISSA.flat().forEach(l=>add('baba',l));
for(const v in BOL)for(const c in BOL[v])BOL[v][c].forEach(l=>add(v,l));
for(const id in {...TALK2,...TALK}){for(const l of(id==='sleep'?[]:TALK[id]?.[1]||[]))add(V[id],l);for(const l of TALK2[id]?.[1]||[])add(V[id],l)}
const o={};for(const v in W){o[v]=[...W[v]];console.log(v,o[v].length,o[v].reduce((a,b)=>a+b.length+1,0))}fs.writeFileSync('lines.json',JSON.stringify(o,null,1));
const {LINES}=await import('/home/user/Village-life/game/src/text.js');const strip=u=>u.replace(/^(امی|دادی|ماسٹر جی): /,'').replace(/"/g,'');
const X={woman:[LINES.roti[0],LINES.roti[2]],dadi:[LINES.chhat[1]],man:[LINES.radio[0],LINES.radio[1],LINES.school[2],LINES.hal[0]],girl:[LINES.dana[0]]};for(const v in X)for(const l of X[v]){const u=strip(l[1]);if(!o[v].includes(u))o[v].push(u)}
const C={baba:2,man:2,woman:2,dadi:1,boy:1,girl:1};const clips={};for(const v in C){const L=o[v],n=C[v],tot=L.reduce((a,b)=>a+b.length+2,0);let k=0,acc=0,cur=[];L.forEach((l,i)=>{cur.push(l);acc+=l.length+2;if((k<n-1&&acc>=tot/n)||i===L.length-1){clips[v+k]=cur;cur=[];acc=0;k++}})}
fs.writeFileSync('clips.json',JSON.stringify(clips,null,1));for(const c in clips){console.log('=== '+c,clips[c].length,clips[c].join('\n\n').length);console.log(clips[c].join('\n\n'))}
