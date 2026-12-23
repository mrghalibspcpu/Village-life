import {S} from './core.js';import {UI,MEM} from './text.js';import {fx,setSound} from './sound.js';
export const $=i=>document.getElementById(i);
export const tr=a=>a[S.lang==='ur'?1:0];
const cls=e=>e.classList.toggle('ur',S.lang==='ur');
export const show=(e,v)=>{$(e).hidden=!v};
export function txt(id,a,rep){const e=$(id);let s=Array.isArray(a)?tr(a):a;if(rep)for(const k in rep)s=s.replace('{'+k+'}',rep[k]);if(e._s!==s){e.textContent=s;e._s=s}cls(e)}
export const st={mem:{},best:0,...JSON.parse(localStorage.getItem('vl')||'{}')};export const save=()=>{try{localStorage.setItem('vl',JSON.stringify({...st,lang:S.lang,q:S.q,sound:S.sound}))}catch(e){}};
// subtitles
let sq=[],sT=0,sEnd=null,sH=null;export const hook={line:null};
export function say(name,lines,end,h){sq=lines.map(l=>[name,l]);sEnd=end||null;sH=h||null;nextLine()}
export function nextLine(){const l=sq.shift();if(!l){show('sub',false);const e=sEnd;sEnd=null;if(e)e();return}const e=$('sub');e.innerHTML='';if(l[0]&&l[0][0]){const b=document.createElement('b');b.textContent=tr(l[0]);e.append(b)}e.append(tr(l[1]));cls(e);show('sub',true);const v=hook.line?hook.line(l[1],sH):0;sT=v?v+.45:2.4+tr(l[1]).length*.062}
export function clearSay(){sq=[];sEnd=null;show('sub',false)}
export const talking=()=>!$('sub').hidden;
export function updUI(dt){if(!$('sub').hidden){sT-=dt;if(sT<0)nextLine()}if(nT>0){nT-=dt;if(nT<=0)$('note').style.opacity=0}}
let nT=0;export function note(a,rep,t=1.8){txt('note',a,rep);$('note').style.opacity=1;nT=t}
export function meter(on,a=0,b=0){show('met',on);if(on){const i=$('met').children[0];i.style.left=a*100+'%';i.style.width=(b-a)*100+'%'}}
export const meterPos=x=>{$('met').children[1].style.left=x*100+'%'};
export function setAct(a){const e=$('act');if(a){txt('act',a);e.classList.remove('idle')}else e.classList.add('idle')}
let cq=[],cb=false;
let mcb=null;export const onMem=f=>{mcb=f};
export function memory(id){if(mcb)mcb(id);if(st.mem[id]||!MEM[id])return false;st.mem[id]=1;save();cq.push(id);if(!cb)nextCard();return true}
function nextCard(){const id=cq.shift();if(!id){cb=false;return}cb=true;const c=$('card'),m=MEM[id],n=Object.keys(MEM).length,k=Object.keys(st.mem).length;c.innerHTML='';const s=document.createElement('small');s.textContent=tr(UI.newmem)+' · '+k+'/'+n;const h=document.createElement('h2');h.textContent=tr(m[0]);const p=document.createElement('p');p.textContent=tr(m[1]);c.append(s,h,p);cls(c);show('card',true);fx('memory');requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add('on')));const off=()=>{clearTimeout(to);c.onclick=null;c.classList.remove('on');setTimeout(()=>{show('card',false);if(k===n&&!cq.length)say(null,[UI.all]);nextCard()},600)};const to=setTimeout(off,7000);c.style.pointerEvents='auto';c.onclick=off}
// a card for a finished job; it waits for memory cards to pass
export function bigCard(sm,t,p,end){if(cb){setTimeout(()=>bigCard(sm,t,p,end),700);return}cb=true;const c=$('card');c.innerHTML='';const s=document.createElement('small');s.textContent=sm;const h=document.createElement('h2');h.textContent=tr(t);const q=document.createElement('p');q.textContent=tr(p);c.append(s,h,q);cls(c);show('card',true);fx('memory');requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add('on')));let z=0;const off=()=>{if(z)return;z=1;clearTimeout(to);c.onclick=null;c.classList.remove('on');setTimeout(()=>{show('card',false);if(end)end();nextCard()},600)};const to=setTimeout(off,5200);c.style.pointerEvents='auto';c.onclick=off}
// choices while talking
export const talkH=()=>!!sH&&!$('sub').hidden;export const choosing=()=>!$('ch').hidden;export const closeChoose=()=>show('ch',false);
export function choose(name,opts){const c=$('ch');c.innerHTML='';cls(c);const b=document.createElement('b');b.textContent=tr(name);c.append(b);for(const [l,f] of opts){const q=document.createElement('button');q.textContent=tr(l);q.onclick=()=>{fx('ui');show('ch',false);f()};c.append(q)}c.classList.toggle('two',opts.length>4);show('ch',true)}
export function fade(v){$('fade').style.opacity=v?1:0}
// panels
export const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export const panel={open:false};
export function head(t,back){const p=$('pan');p.innerHTML='';const h=el('header');cls(h);h.append(el('h2','',tr(t)));const s=el('span');h.append(s);const b=el('button','',tr(UI.close));b.onclick=()=>{fx('ui');closePan();if(back)back()};h.append(b);p.append(h);const sc=el('div','sc');p.append(sc);p.hidden=false;panel.open=true;return[sc,s]}
export function closePan(){$('pan').hidden=true;panel.open=false}
export function journal(go){const [sc,s]=head(UI.journal);s.textContent=tr(UI.count).replace('{n}',Object.keys(MEM).length).replace('{k}',Object.keys(st.mem).length);const g=el('div');g.id='jl';for(const id in MEM){const m=MEM[id],d=st.mem[id],r=el('div','mm'+(d?' d':''));cls(r);const x=el('div');x.append(el('h3','',tr(m[0])));if(d)x.append(el('p','',tr(m[1])));r.append(x);if(go.has(id)){const b=el('button','',tr(UI.find));b.onclick=()=>{fx('ui');closePan();go.to(id)};r.append(b)}g.append(r)}sc.append(g)}
export function settings(o){const [sc]=head(UI.settings);const row=(t,opts,cur,f)=>{const r=el('div','op');const l=el('label','',tr(t));r.append(l);for(const [k,lab] of opts){const b=el('button',k===cur?'on':'',Array.isArray(lab)?tr(lab):lab);b.onclick=()=>{fx('ui');f(k)};r.append(b)}sc.append(r);if(S.lang==='ur')r.classList.add('ur')};
  const re=()=>settings(o);row(UI.lang,[['ro','Roman'],['ur','اردو']],S.lang,k=>{S.lang=k;save();o.relabel();re()});row(UI.time,[['s',UI.sub_],['d',UI.dop],['e',UI.sham],['n',UI.raat]],null,k=>{o.time({s:6.7,d:12,e:17.4,n:20.4}[k]);closePan()});row(UI.rain,[[1,UI.on],[0,UI.off]],o.rain()?1:0,k=>{o.setRain(k);closePan()});row(UI.sound,[[1,UI.on],[0,UI.off]],S.sound?1:0,k=>{setSound(!!k);save();re()});row(UI.who2,['man','woman','boy','girl'].map(k=>[k,UI[k]]),st.who||'man',k=>{o.who(k);re()});row(UI.quality,[['low',UI.low],['med',UI.med],['high',UI.high]],S.q,k=>{if(k!==S.q){S.q=k;save();location.reload()}});sc.append(el('p',S.lang==='ur'?'ur':'',tr(UI.qnote)));const c=el('p','','Vil Age 1.0.3. Azan: Emanuele_Correani, freesound 459704 (CC0 1.0). Fajr azan: "Athan during Ramadan 2", daSupremo, Wikimedia Commons, commons.wikimedia.org/wiki/File:Athan_during_Ramadan_2.wav, trimmed and re-encoded, CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0). three.js, cannon-es: MIT. MakeHuman base mesh: CC0. Fonts: SIL OFL.');c.style.cssText='opacity:.6;font-size:12px';sc.append(c)}
