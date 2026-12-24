import fs from 'fs';const S='/home/user/Village-life/game/src/';const {AWAZ}=await import(S+'awaz.js');const has=new Set;for(const v in AWAZ)for(const l in AWAZ[v])has.add(l);
const out={};let n=0;for(const f of fs.readdirSync(S)){if(!f.endsWith('.js')||f==='awaz.js')continue;const t=fs.readFileSync(S+f,'utf8');const P=[];
for(const m of t.matchAll(/['`\n]([^'`|\n\[\]]{4,})\|([^'`|\n]*[\u0600-\u06ff][^'`|\n]*)(?=['`\n])/g))P.push([m[1],m[2]]);
for(const m of t.matchAll(/\['((?:[^'\\]|\\.)*)','([^']*[\u0600-\u06ff][^']*)'\]/g))P.push([m[1],m[2]]);
const s=new Set;for(const [a,b] of P)if(!has.has(b)&&b.length>8&&/[۔!؟]$/.test(b.trim()))s.add(a+' | '+b);out[f]=[...s];n+=s.size}
for(const f in out)if(out[f].length&&(!process.argv[2]||process.argv[2].split(',').includes(f)))console.log('\n## '+f+' '+out[f].length+'\n'+out[f].map(x=>process.argv[3]?x:x.split(' | ')[0]).join('\n'));console.log(n)
