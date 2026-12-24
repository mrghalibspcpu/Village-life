import fs from 'fs';import {O,ALL,SUB} from './plan5.mjs';const S='/home/user/Village-life/game/src/';
const pairs=(f,re,flt)=>{const t=fs.readFileSync(S+f,'utf8'),m=re?t.match(re):[t];if(!m){console.log('NO',f,re);return[]}return[...m[0].matchAll(/['`\n]([^'`|\n\[\]]{4,})\|([^'`|\n]*[\u0600-\u06ff][^'`|\n]*)(?=['`\n])/g),...m[0].matchAll(/\['((?:[^'\\]|\\.)*)','([^']*[\u0600-\u06ff][^']*)'\]/g)].map(q=>[q[1],q[2]]).filter(q=>/[۔!؟.]$/.test(q[1])&&(!flt||flt(q)))};
const put=(v,L)=>{for(const [r,u] of L){if(u.includes('{')||SUB[v].some(q=>ALL[u]&&ALL[u][q]))continue;(O[v]=O[v]||new Map).set(u,r)}};
for(const v in O)for(const u of[...O[v].keys()])if(!/[۔!؟.…"]$/.test(u.trim()))O[v].delete(u);
// male helpers: the free voice
for(const [u,r] of[...O.baba])if(r==='v'){O.baba.delete(u);O.fasih.set(u,r)}
put('fasih',pairs('pesha.js',null,q=>!/Kya chai|Uff/.test(q[0])));put('fasih',pairs('purana.js',null,q=>!/uchhla|Chit kar|gira diya|halka ho gaya|khoobsurat|kaanp|Kya banayein|^Dabayein/.test(q[0])));put('fasih',pairs('purana.js',null,q=>/^Dabayein|Dil halka/.test(q[0])));
put('fasih',pairs('raunaq.js',/const BL=.*/));put('boy',pairs('game.js',/tana:.*?\]|KT=\{.*?\};/,q=>/neela kancha|Dekha\?|woh jeeta/.test(q[0])));put('boy',pairs('khel.js',null,q=>/^(Khelte hain|Chhupan chhupai! Pehle|Aa raha hoon|Guddu aa raha)/.test(q[0])));
put('fasih',pairs('khel.js',null,q=>q[0].length>62));put('fasih',pairs('main.js',null,q=>/Khush aam|koi jaldi|pehla mission/.test(q[0])));put('fasih',pairs('text.js',null,q=>/^Aap apne gaon pahunch/.test(q[0])));
put('baba',pairs('masjid.js',null,q=>/\?$|Aao beta|Bismillah|Shabaash|Mashallah|Bohat khoob/.test(q[0])&&!/laga ho/.test(q[0])));put('fasih',pairs('masjid.js',null,q=>/^(Pehle wuzu|Allah qabool|Khawateen|Is baar ki)/.test(q[0])));put('baba',pairs('masjid.js',null,q=>/Masjid saaf/.test(q[0])));
put('fasih',pairs('rozana.js',/const RUTN=.*/));put('fasih',pairs('kamkaar.js',null,q=>/so rahe hain/.test(q[0])));
const v=(w,...L)=>L.forEach(u=>put(w,[['v',u]]));const GRV=['السلام علیکم!','کہاں چل دیے؟','کیا حال ہے؟','ادھر بھی آنا!'];
for(const w of['fasih','woman','boy','girl','baba'])v(w,...GRV);for(const w of['fasih','woman','boy','girl'])v(w,'اف، انگلی!');
v('fasih','ابھی سامان پورا نہیں۔ پہلے وہ لے آؤ۔','سودا ہو گیا! یہ لو، نقد۔','ابھی کسی نماز کا وقت نہیں۔','اللہ قبول کرے۔');v('dadi','ابھی سامان پورا نہیں۔ پہلے وہ لے آؤ۔');v('baba','کوئی بات نہیں۔ صحیح جواب دیکھ لو۔','علم وہ روشنی ہے جو بانٹنے سے بڑھتی ہے۔');
const cl=u=>u;const R={},N={baba:3,man:1,woman:1,dadi:1,boy:1,girl:1};for(const w in N){const L=[...O[w].keys()].map(cl),tot=L.reduce((a,b)=>a+b.length+1,0);let i=0,a=0,c=[];L.forEach((l,j)=>{c.push(l);a+=l.length+1;if((i<N[w]-1&&a>=tot/N[w]*(i+1))||j===L.length-1){R[w+'_x'+i]=c;c=[];i++}})}
fs.writeFileSync('/home/user/tools/asr/rec.json',JSON.stringify(R,null,1));fs.writeFileSync('/home/user/tools/asr/fasih.json',JSON.stringify([...O.fasih.keys()],null,1));
for(const c in R)console.log('\n== '+c,R[c].length,R[c].join('\n').length+'\n'+R[c].join('\n'));console.log('fasih',O.fasih.size);if(process.argv[2])console.log([...O.fasih.keys()].slice(70).join('\n'))
