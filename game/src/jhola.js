// the bag and the money: what was picked can be sold, given or used for a job
import {P} from './game.js';import {S} from './core.js';import {st,save,tr,$,note,head,el,closePan} from './ui.js';import {fx} from './sound.js';import {MAAL} from './mal.js';
st.jhola=st.jhola||{};if(st.paise==null)st.paise=60;
export const hud=()=>{const e=$('ps');if(!e)return;const n=Object.values(st.jhola).reduce((a,b)=>a+b,0);e.children[0].textContent=st.paise;e.children[1].textContent=n};
export function paisa(n){st.paise=Math.max(0,st.paise+n);if(n>0)fx('sikka');save();hud()}
export const J3={jhola:['Jhola','جھولا'],khaali:['Jhola khaali hai. Baagh se phal aur khet se sabzi torein, phir mandi mein bechein.','جھولا خالی ہے۔ باغ سے پھل اور کھیت سے سبزی توڑیں، پھر منڈی میں بیچیں۔'],bhar:['Jhola bhar gaya! Mandi mein bech dein.','جھولا بھر گیا! منڈی میں بیچ دیں۔'],kam:['Abhi {x} kam hai. Pehle woh le aao.','ابھی {x} کم ہے۔ پہلے وہ لے آؤ۔'],gareeb:['Itne paise nahi. Phal ya sabzi bech lein, ya kisi ka kaam karein.','اتنے پیسے نہیں۔ پھل یا سبزی بیچ لیں، یا کسی کا کام کریں۔'],rupay:['{n} rupay','{n} روپے'],khao:['Kha lein','کھا لیں'],haath:['Haath mein lein','ہاتھ میں لیں']};
export const bag={
 n:()=>Object.values(st.jhola).reduce((a,b)=>a+b,0),
 put(k,n=1){if(this.n()>=40){note(J3.bhar,null,2.6);return false}st.jhola[k]=(st.jhola[k]||0)+n;save();hud();return true},
 has:o=>Object.keys(o).every(k=>(st.jhola[k]||0)>=o[k]),
 take(o){for(const k in o){st.jhola[k]=(st.jhola[k]||0)-o[k];if(st.jhola[k]<=0)delete st.jhola[k]}save();hud()},
 kami(o){const k=Object.keys(o).find(k=>(st.jhola[k]||0)<o[k]);const l=J3.kam.map((s,i)=>s.replace('{x}',MAAL[k][i]));l.v='ابھی سامان پورا نہیں۔ پہلے وہ لے آؤ۔';return l}};
export function openJhola(){const [sc,s]=head(J3.jhola);s.textContent=tr(J3.rupay).replace('{n}',st.paise);const g=el('div','jl');for(const k in st.jhola){const r=el('div','mm d'+(S.lang==='ur'?' ur':'')),x=el('div');x.append(el('h3','',tr(MAAL[k])+'  × '+st.jhola[k]),el('p','',tr(J3.rupay).replace('{n}',MAAL[k][2]*st.jhola[k])));r.append(x);if(MAAL[k][3]!==0){const b=el('button','',tr(J3.khao));b.onclick=()=>{fx('munch');bag.take({[k]:1});openJhola()};r.append(b)}if(P.inHand&&!P.act){const b=el('button','',tr(J3.haath));b.onclick=()=>{closePan();bag.take({[k]:1});P.inHand(k)};r.append(b)}g.append(r)}if(!g.children.length)g.append(el('p',S.lang==='ur'?'ur':'',tr(J3.khaali)));sc.append(g)}
export const kiraya=n=>{if(st.paise<n){note(J3.gareeb,null,3.4);return false}st.paise-=n;save();hud();fx('sikka');return true};
