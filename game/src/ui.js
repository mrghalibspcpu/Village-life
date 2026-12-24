import {S} from './core.js';import {UI,MEM} from './text.js';import {fx,setSound} from './sound.js';
export const $=i=>document.getElementById(i);
export const tr=a=>a[S.lang==='ur'?1:0];
const cls=e=>e.classList.toggle('ur',S.lang==='ur');
export const show=(e,v)=>{const q=$(e);if(q.hidden===!!v)q.hidden=!v};
export function txt(id,a,rep){const e=$(id);let s=Array.isArray(a)?tr(a):a;if(rep)for(const k in rep)s=s.replace('{'+k+'}',rep[k]);if(e._s!==s){e.textContent=s;e._s=s}cls(e)}
// ---- the record: two players, each with a book of their own
const LS=localStorage,J=k=>{try{return JSON.parse(LS.getItem(k)||'null')}catch(e){return null}};
if(!LS.getItem('vl1')&&LS.getItem('vl')){const o=J('vl')||{},d=o.kaam&&o.kaam.done||{};o.mela=['b7','c1','c2','c3','c4','c5','c6','c7','c8'].some(k=>d[k])?1:0;if(o.kaam){if(!o.mela&&/^c/.test(o.kaam.cur||''))o.kaam.cur=null}o.q=null;o.xp=o.xp||Object.keys(d).length*40+Object.keys(o.mem||{}).length*10;LS.setItem('vl1',JSON.stringify(o))}
export const slot={n:LS.getItem('vl_slot')==='2'?2:1};
const FRESH=()=>({mem:{},best:0,rec:{},set:{},xp:0,time:0,q:'ultra'});
export const SET0={sens:1,inv:0,fov:58,dist:3.7,hud:1,left:0,vib:1,vol:1,bol:1,fx:1,mus:1,azan:1,day:0,map:1,bub:1,rasta:1,fps:0,sub:1,sh:1,sway:1,wx:'auto'};
export const st={...FRESH(),...(J('vl'+slot.n)||{})};st.set={...SET0,...st.set};if(!st.v5){st.v5=1;st.q='ultra';st.set.day=0}if(st.q!=='high')st.q='ultra';st.rec=st.rec||{};
export const peek=n=>J('vl'+n);
export const hooks={save:null,level:null,ev:null};
let gone=false;export const save=()=>{if(gone)return;try{if(hooks.save)hooks.save();LS.setItem('vl'+slot.n,JSON.stringify({...st,lang:S.lang,q:S.q,sound:S.sound,when:Date.now()}))}catch(e){}};
/** the other player takes over; the page starts again from that book */
export function switchTo(n){save();gone=true;LS.setItem('vl_slot',n);location.reload()}
export function wipe(n){LS.removeItem('vl'+n);if(n===1)LS.setItem('vl','{}');if(n===slot.n){gone=true;location.reload()}}
export const redo=()=>{save();gone=true;LS.setItem('vl_go','1');location.reload()};
// ---- levels: everything you do is worth something
export const need=l=>Math.round(45*(l-1)*(l+2));// points a level starts at
export const DARJE=[['Mehman','مہمان'],['Gaon ka bacha','گاؤں کا بچہ'],['Gwala','گوالا'],['Shagird','شاگرد'],['Khilari','کھلاڑی'],['Sawar','سوار'],['Kisaan','کسان'],['Karigar','کاریگر'],['Dost','دوست'],['Mele ka malik','میلے کا مالک'],['Panch','پنچ'],['Numberdar','نمبردار'],['Gaon ki jaan','گاؤں کی جان']];
export const level=(x=st.xp||0)=>{let l=1;while(x>=need(l+1)&&l<99)l++;return l};
export const darja=l=>DARJE[Math.min(l,DARJE.length)-1];
export function xp(n){const a=level();st.xp=(st.xp||0)+n;const b=level();if(hooks.level)hooks.level(b>a?b:0);if(b>a)setTimeout(()=>bigCard(tr(['Naya darja','نیا درجہ'])+' '+b,darja(b),['Nayi cheezein aur naye kaam khul gaye hain.','نئی چیزیں اور نئے کام کھل گئے ہیں۔']),900)}
/** a personal best; true when it is a new one */
export function record(k,v,low=false){const o=st.rec[k];st.rec['n_'+k]=(st.rec['n_'+k]||0)+1;const nw=o==null||(low?v<o:v>o);if(nw)st.rec[k]=v;save();return nw}
export const buzz=n=>{if(st.set.vib&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};
// subtitles
let sq=[],sT=0,sEnd=null,sH=null;export const hook={line:null};
export function say(name,lines,end,h){sq=lines.map(l=>[name,l]);sEnd=end||null;sH=h||null;nextLine()}
export function nextLine(){const l=sq.shift();if(!l){show('sub',false);const e=sEnd;sEnd=null;if(e)e();return}const e=$('sub');e.innerHTML='';if(l[0]&&l[0][0]){const b=document.createElement('b');b.textContent=tr(l[0]);e.append(b)}e.append(tr(l[1]));cls(e);show('sub',true);const v=hook.line?hook.line(l[1],sH):0;sT=v?v+.45:2.4+tr(l[1]).length*.062}
export function clearSay(){sq=[];sEnd=null;show('sub',false)}
export const talking=()=>!$('sub').hidden;
export function updUI(dt){if(!$('sub').hidden){sT-=dt;if(sT<0)nextLine()}if(nT>0){nT-=dt;if(nT<=0)$('note').style.opacity=0}}
let nT=0;export function note(a,rep,t=1.8){txt('note',a,rep);$('note').classList.toggle('lg',$('note').textContent.length>24);$('note').style.opacity=1;nT=t}
export function meter(on,a=0,b=0){show('met',on);if(on){const i=$('met').children[0];i.style.left=a*100+'%';i.style.width=(b-a)*100+'%'}}
export const meterPos=x=>{$('met').children[1].style.left=x*100+'%'};
const BAT='<svg viewBox="0 0 48 48" aria-hidden="true"><path class="a" d="M8 7h23a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5H18l-9 7v-7H8a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z"/><path class="b" d="M39 17h1a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-1v6l-7-6H22a5 5 0 0 1-4-2l2-3h11a8 8 0 0 0 8-8z"/><circle cx="12" cy="18" r="2.100"/><circle cx="19.500" cy="18" r="2.100"/><circle cx="27" cy="18" r="2.100"/></svg>';
export const TALKB=['\u0001','\u0001'];
export function setAct(a){const e=$('act');if(a===TALKB){if(e._s!=='bat'){e._s='bat';e.innerHTML=BAT;e.className='bat';e.setAttribute('aria-label','Baat karein')}return}if(e._s==='bat'){e.className='';e._s=null}if(a){txt('act',a);e.classList.remove('idle')}else e.classList.add('idle')}
let cq=[],cb=false;
let mcb=null;export const onMem=f=>{mcb=f};
export function memory(id){if(mcb)mcb(id);if(st.mem[id]||!MEM[id])return false;st.mem[id]=1;xp(10);save();cq.push(id);if(!cb)nextCard();return true}
function nextCard(){const id=cq.shift();if(!id){cb=false;return}cb=true;const c=$('card'),m=MEM[id],n=Object.keys(MEM).length,k=Object.keys(st.mem).length;c.innerHTML='';const s=document.createElement('small');s.textContent=tr(UI.newmem)+' · '+k+'/'+n;const h=document.createElement('h2');h.textContent=tr(m[0]);const p=document.createElement('p');p.textContent=tr(m[1]);c.append(s,h,p);cls(c);show('card',true);fx('memory');requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add('on')));const off=()=>{clearTimeout(to);c.onclick=null;c.classList.remove('on');setTimeout(()=>{show('card',false);if(k===n&&!cq.length)say(null,[UI.all]);nextCard()},600)};const to=setTimeout(off,7000);c.style.pointerEvents='auto';c.onclick=off}
// a card for a finished job; it waits for memory cards to pass
export function bigCard(sm,t,p,end,btn){if(cb){setTimeout(()=>bigCard(sm,t,p,end,btn),700);return}cb=true;const c=$('card');c.innerHTML='';const s=document.createElement('small');s.textContent=sm;const h=document.createElement('h2');h.textContent=tr(t);const q=document.createElement('p');q.textContent=tr(p);c.append(s,h,q);if(btn){const w=el('div','cb');for(const [l,f,k] of btn){const b=el('button',k?'go':'no',tr(l));b.onclick=e=>{e.stopPropagation();fx('ui');off();f&&f()};w.append(b)}c.append(w)}cls(c);show('card',true);fx('memory');requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add('on')));let z=0;const off=()=>{if(z)return;z=1;clearTimeout(to);c.onclick=null;c.classList.remove('on');setTimeout(()=>{show('card',false);if(end)end();nextCard()},600)};const to=setTimeout(off,btn?16000:5200);c.style.pointerEvents='auto';c.onclick=btn?null:off}
// choices while talking
export const talkH=()=>!!sH&&!$('sub').hidden;export const choosing=()=>!$('ch').hidden;export const closeChoose=()=>show('ch',false);
export function choose(name,opts){const c=$('ch');c.innerHTML='';cls(c);const b=document.createElement('b');b.textContent=tr(name);c.append(b);for(const [l,f] of opts){const q=document.createElement('button');q.textContent=tr(l);q.onclick=()=>{fx('ui');show('ch',false);f()};c.append(q)}c.classList.toggle('two',opts.length>4);show('ch',true)}
export function fade(v){$('fade').style.opacity=v?1:0}
// panels
export const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export const panel={open:false};
/** the player's own name: asked at the start, changed any time from the title page or the settings */
const NAMES={man:'Ahmad|احمد,Bilal|بلال,Yousaf|یوسف,Hamza|حمزہ',woman:'Zainab|زینب,Ayesha|عائشہ,Sakina|سکینہ,Maryam|مریم',boy:'Ali|علی,Sajjad|سجاد,Munna|منا,Hassan|حسن',girl:'Fatima|فاطمہ,Noor|نور,Amna|آمنہ,Gurya|گڑیا'};
export function askName(done){const ur=S.lang==='ur',o=el('div','nm'+(ur?' ur':'')),b=el('div');b.append(el('b','',tr(['Aap ka naam kya hai?','آپ کا نام کیا ہے؟'])),el('p','',tr(['Gaon wale aap ko isi naam se bulayenge.','گاؤں والے آپ کو اسی نام سے بلائیں گے۔'])));const i=el('input');i.maxLength=14;i.value=st.name||'';i.placeholder=tr(['Naam likhein','نام لکھیں']);i.setAttribute('enterkeyhint','done');const c=el('div','ch3');for(const n of NAMES[st.who||'man'].split(',')){const q=el('button','',tr(n.split('|')));q.onclick=()=>{fx('ui');i.value=q.textContent};c.append(q)}const k=el('button','go'+(ur?' ur':''),tr(['Theek hai','ٹھیک ہے']));const ok=()=>{const v=i.value.trim();if(!v){i.focus();i.classList.add('no');return}st.name=v;save();o.remove();hooks.level&&hooks.level();done&&done()};k.onclick=()=>{fx('ui');ok()};i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok()};b.append(i,c,k);o.append(b);document.body.append(o)}
export function head(t,back){const p=$('pan');p.innerHTML='';const h=el('header');cls(h);h.append(el('h2','',tr(t)));const s=el('span');h.append(s);const b=el('button','',tr(UI.close));b.onclick=()=>{fx('ui');closePan();if(back)back()};h.append(b);p.append(h);const sc=el('div','sc');p.append(sc);p.hidden=false;panel.open=true;return[sc,s]}
export function closePan(){$('pan').hidden=true;panel.open=false}
export function journal(go){const [sc,s]=head(UI.journal);s.textContent=tr(UI.count).replace('{n}',Object.keys(MEM).length).replace('{k}',Object.keys(st.mem).length);const g=el('div');g.id='jl';for(const id in MEM){const m=MEM[id],d=st.mem[id],r=el('div','mm'+(d?' d':''));cls(r);const x=el('div');x.append(el('h3','',tr(m[0])));if(d)x.append(el('p','',tr(m[1])));r.append(x);if(go.has(id)){const b=el('button','',tr(UI.find));b.onclick=()=>{fx('ui');closePan();go.to(id)};r.append(b)}g.append(r)}sc.append(g)}
const X=s=>s.split('|');
let tab=0,up=0;
/** settings in five pages; every change is saved at once in this player's book */
export function settings(o){const [sc]=head(UI.settings),G=st.set,ur=S.lang==='ur';const row=(t,opts,cur,f)=>{const r=el('div','op');r.append(el('label','',tr(t)));for(const [k,lab] of opts){const b=el('button',k===cur?'on':'',Array.isArray(lab)?tr(lab):lab);b.onclick=()=>{fx('ui');f(k)};r.append(b)}sc.append(r);if(ur)r.classList.add('ur')};
  const re=()=>{const y=sc.scrollTop;settings(o);const q=document.querySelector('.sc');if(q)q.scrollTop=y},ok=()=>{save();o.apply()};
  const sl=(t,k,a,b,s,f=v=>Math.round(v*100)+'%')=>{const r=el('div','op');r.append(el('label','',tr(t)));const i=el('input');i.type='range';i.min=a;i.max=b;i.step=s;i.value=G[k];const n=el('b','',f(G[k]));i.oninput=()=>{G[k]=+i.value;n.textContent=f(G[k]);o.apply()};i.onchange=()=>{save();fx('ui')};r.append(i,n);sc.append(r);if(ur)r.classList.add('ur')};
  const sw=(t,k)=>row(t,[[1,UI.on],[0,UI.off]],G[k]?1:0,v=>{G[k]=v;ok();re()});
  const TB=[X('Khel|کھیل'),X('Tasveer|تصویر'),X('Awaz|آواز'),X('Control|کنٹرول'),X('Khilari|کھلاڑی')],tb=el('div','tabs'+(ur?' ur':''));TB.forEach((t,i)=>{const b=el('button',i===tab?'on':'',tr(t));b.onclick=()=>{fx('ui');tab=i;settings(o)};tb.append(b)});sc.append(tb);
  if(tab===0){row(UI.lang,[['ro','Roman'],['ur','اردو']],S.lang,k=>{S.lang=k;save();o.relabel();re()});row(UI.time,[['s',UI.sub_],['d',UI.dop],['e',UI.sham],['n',UI.raat]],null,k=>{o.time({s:6.7,d:12,e:17.4,n:20.4}[k]);closePan()});
    row(X('Din ki lambai|دن کی لمبائی'),[[20,'20 min'],[40,'40 min'],[60,'60 min'],[0,X('Ruka hua|رکا ہوا')]],G.day,k=>{G.day=k;ok();re()});
    row(X('Mausam|موسم'),[['auto',X('Khud|خود')],['saaf',X('Saaf|صاف')],['barish',UI.rain],['dhund',X('Dhund|دھند')]],G.wx,k=>{G.wx=k;ok();if(k==='barish')fx('thunder');re()});
    sw(X('Raste ka nishan|راستے کا نشان'),'rasta');sw(X('Chhota naqsha|چھوٹا نقشہ'),'map');sw(X('Hawa mein baatein|ہوا میں باتیں'),'bub');row(X('Likhai|لکھائی'),[[.85,X('Chhoti|چھوٹی')],[1,X('Aam|عام')],[1.2,X('Bari|بڑی')]],G.sub,k=>{G.sub=k;ok();re()})}
  if(tab===1){row(UI.quality,[['high',X('High|ہائی')],['ultra',X('Ultra|الٹرا')]],S.q,k=>{if(k!==S.q){S.q=k;st.q=k;redo()}});row(X('Raftar|رفتار'),[[0,X('Poori|پوری')],[30,'30 FPS']],G.fps,k=>{G.fps=k;ok();re()});row(X('Saaye|سائے'),[[1,X('Tez|تیز')],[0,X('Halke|ہلکے')]],G.sh,k=>{G.sh=k;ok();re()});sl(X('Nazar ki chorai|نظر کی چوڑائی'),'fov',46,80,1,v=>v+'°');sl(X('Camera ka fasla|کیمرے کا فاصلہ'),'dist',2,8,.1,v=>(+v).toFixed(1)+' m');sw(X('Camera ki harkat|کیمرے کی حرکت'),'sway');{const r=el('div','op');r.append(el('label','',tr(X('Tasveer lein|تصویر لیں'))));const b=el('button','',tr(X('Photo mode|فوٹو موڈ')));b.onclick=()=>{fx('ui');closePan();o.photo()};r.append(b);sc.append(r)}}
  if(tab===2){row(UI.sound,[[1,UI.on],[0,UI.off]],S.sound?1:0,k=>{setSound(!!k);save();re()});sl(X('Kul awaz|کل آواز'),'vol',0,1,.05);sl(X('Logon ki baatein|لوگوں کی باتیں'),'bol',0,1,.05);sl(X('Kaam ki awazein|کام کی آوازیں'),'fx',0,1,.05);sl(X('Mausiqi|موسیقی'),'mus',0,1,.05);sl(X('Azan|اذان'),'azan',0,1,.05)}
  if(tab===3){sl(X('Dekhne ki tezi|دیکھنے کی تیزی'),'sens',.4,2.2,.05);sw(X('Ulta upar neeche|الٹا اوپر نیچے'),'inv');sw(X('Bayein haath ke button|بائیں ہاتھ کے بٹن'),'left');sl(X('Button ka size|بٹن کا سائز'),'hud',.8,1.35,.05);sw(X('Thartharahat|تھرتھراہٹ'),'vib')}
  if(tab===4){{const r=el('div','op'+(ur?' ur':''));r.append(el('label','',tr(X('Naam|نام'))),el('strong','',st.name||'—'));const b=el('button','',tr(X('Naam badlein|نام بدلیں')));b.onclick=()=>{fx('ui');askName(re)};r.append(b);sc.append(r)}row(UI.who2,['man','woman','boy','girl'].map(k=>[k,UI[k]]),st.who||'man',k=>{o.who(k);re()});const mk=(t,l,f)=>{const r=el('div','op'+(ur?' ur':''));r.append(el('label','',tr(t)));const b=el('button','',tr(l));b.onclick=()=>{fx('ui');f(b)};r.append(b);sc.append(r)};mk(X('Abhi mehfooz karein|ابھی محفوظ کریں'),X('Save|سیو'),b=>{save();b.textContent=tr(X('Ho gaya|ہو گیا'));b.classList.add('on')});mk(X('Khilari badlein|کھلاڑی بدلیں'),X('Dusra khilari|دوسرا کھلاڑی'),()=>switchTo(slot.n===1?2:1));
    let w=0;mk(X('Naya aghaz|نیا آغاز'),X('Is khilari ka record mitayein|اس کھلاڑی کا ریکارڈ مٹائیں'),b=>{if(!w){w=1;b.textContent=tr(X('Pakka? Phir dabayein|پکا؟ پھر دبائیں'));return}wipe(slot.n)})}
  const c=el('p','','Vil Age 1.0.6. Azan: Emanuele_Correani, freesound 459704 (CC0 1.0). Fajr azan: "Athan during Ramadan 2", daSupremo, Wikimedia Commons, commons.wikimedia.org/wiki/File:Athan_during_Ramadan_2.wav, trimmed and re-encoded, CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0). three.js, cannon-es: MIT. Voice of the mela: Fasih by Ihor Shevchuk (Piper), MIT. MakeHuman base mesh: CC0. Fonts: SIL OFL.');c.style.cssText='opacity:.6;font-size:12px';sc.append(c)}
