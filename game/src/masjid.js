// the masjid: azan at its five times, wuzu, namaz with the jamaat (or at home), and the children's lesson
import {THREE,V3,S,G,inst,clamp,lerp,ss,damp,dampAng} from './core.js';
import {scene,HOMES,TOD,groundAt} from './world.js';
import {people,spots,toys} from './village.js';
import {SAF} from './jagah.js';
import {P,add,start,endAct,WHERE} from './game.js';
import {who,sendTo,call,shout,hush} from './life.js';
import {$,tr,txt,show,say,note,memory,st,save,choose,setAct,closeChoose} from './ui.js';
import {fx,azanPlay,azanStop} from './sound.js';
import {TALK} from './text.js';
import {ev,stepNow} from './kaam.js';
const PI=Math.PI,F=.362;
// name, hour of the azan, end of its time, farz rakaat
export const WAQT=[{n:['Fajr','فجر'],h:4.55,e:5.75,r:2},{n:['Zuhr','ظہر'],h:12.7,e:15.9,r:4},{n:['Asr','عصر'],h:16.1,e:18.7,r:4},{n:['Maghrib','مغرب'],h:19.15,e:20.4,r:3},{n:['Isha','عشاء'],h:20.7,e:28.4,r:4}];
const T={namaz:['Namaz parhein','نماز پڑھیں'],jamaat:['Jamaat mein shamil hon','جماعت میں شامل ہوں'],wuzu:['Wuzu karein','وضو کریں'],agla:['Agla qadam','اگلا قدم'],pehle:['Pehle wuzu kar lein. Hauz masjid ke saath hai.','پہلے وضو کر لیں۔ حوض مسجد کے ساتھ ہے۔'],nahi:['Abhi kisi namaz ka waqt nahi. Agli namaz: {n}.','ابھی کسی نماز کا وقت نہیں۔ اگلی نماز: {n}۔'],parhli:['Aap {n} parh chuke hain. Allah qabool kare.','آپ {n} پڑھ چکے ہیں۔ اللہ قبول کرے۔'],qabool:['Allah qabool kare.','اللہ قبول کرے۔'],azan:['Azan-e-{n}','اذانِ {n}'],ho:['Wuzu ho gaya','وضو ہو گیا'],sabaq:['Sabaq mein baithein','سبق میں بیٹھیں'],safai:['Jharu dein','جھاڑو دیں'],safho:['Masjid saaf ho gayi. Jazak Allah.','مسجد صاف ہو گئی۔ جزاک اللہ۔'],rakat:['Rakat {k} / {n}','رکعت {k} / {n}'],khaw:['Khawateen ki namaz ki jagah ghar mein hai. Jaenamaz sehan mein bichi hai.','خواتین کی نماز کی جگہ گھر میں ہے۔ جائے نماز صحن میں بچھی ہے۔']};
// the words of the azan with their meaning, in the order they are called
const A1=[['اللہُ اَکبَر، اللہُ اَکبَر','Allah sab se bara hai','اللہ سب سے بڑا ہے'],['اللہُ اَکبَر، اللہُ اَکبَر','Allah sab se bara hai','اللہ سب سے بڑا ہے'],['اَشہَدُ اَن لَّا اِلٰہَ اِلَّا اللہ','Main gawahi deta hoon ke Allah ke siwa koi maabood nahi','میں گواہی دیتا ہوں کہ اللہ کے سوا کوئی معبود نہیں'],['اَشہَدُ اَن لَّا اِلٰہَ اِلَّا اللہ','Main gawahi deta hoon ke Allah ke siwa koi maabood nahi','میں گواہی دیتا ہوں کہ اللہ کے سوا کوئی معبود نہیں'],['اَشہَدُ اَنَّ مُحَمَّدًا رَّسُولُ اللہ','Main gawahi deta hoon ke Muhammad ﷺ Allah ke Rasool hain','میں گواہی دیتا ہوں کہ محمد ﷺ اللہ کے رسول ہیں'],['اَشہَدُ اَنَّ مُحَمَّدًا رَّسُولُ اللہ','Main gawahi deta hoon ke Muhammad ﷺ Allah ke Rasool hain','میں گواہی دیتا ہوں کہ محمد ﷺ اللہ کے رسول ہیں'],['حَیَّ عَلَی الصَّلٰوۃ','Aao namaz ki taraf','آؤ نماز کی طرف'],['حَیَّ عَلَی الصَّلٰوۃ','Aao namaz ki taraf','آؤ نماز کی طرف'],['حَیَّ عَلَی الفَلَاح','Aao kamyabi ki taraf','آؤ کامیابی کی طرف'],['حَیَّ عَلَی الفَلَاح','Aao kamyabi ki taraf','آؤ کامیابی کی طرف'],['اللہُ اَکبَر، اللہُ اَکبَر','Allah sab se bara hai','اللہ سب سے بڑا ہے'],['لَا اِلٰہَ اِلَّا اللہ','Allah ke siwa koi maabood nahi','اللہ کے سوا کوئی معبود نہیں']];
const KH=['اَلصَّلٰوۃُ خَیرٌ مِّنَ النَّوم','Namaz neend se behtar hai','نماز نیند سے بہتر ہے'],A2=[...A1.slice(0,10),KH,KH,...A1.slice(10)];
const T1=[.4,5.6,21.3,28.2,36.8,45.2,56.2,63.1,73.9,80.3,99,108.3,116.1],T2=[.4,7.7,14.1,19.2,24.5,30.8,37.3,42.1,46.9,51.5,56.2,63.5,70.6,76.7,83.1];
export const masjid={slow:1,azan:0,ph:0,w:-1,wuzu:0};
let az=null,at=0,gt=0,last=-1,J=null,qz=0;const mw=(x,z)=>HOMES.masjid.w(x,z);const near=()=>{const m=mw(0,2);return Math.hypot(P.p.x-m[0],P.p.z-m[1])};
export const waqtNow=()=>{const t=TOD.t<4.4?TOD.t+24:TOD.t;return WAQT.findIndex(w=>t>=w.h&&t<w.e)};
const NAMAZI=['elder1','baba','elder2','radio','maali','elder3','chaudhry','master','kumhar','naai','julaha','katai1','daakiya','lohar','katai2','kid1','gulli','kanche'];
// ---- the order of a prayer: pose, seconds, words, rakat
const L_={tk:['اللہُ اَکبَر','اللہُ اَکبَر'],qr:['Sana, Surah Fatiha aur surat','ثنا، سورۃ فاتحہ اور سورت'],qf:['Surah Fatiha','سورۃ فاتحہ'],rk:['Subhana Rabbiyal Azeem','سُبحَانَ رَبِّیَ العَظِیم'],sm:['Sami Allahu liman hamidah','سَمِعَ اللہُ لِمَن حَمِدَہ'],sj:['Subhana Rabbiyal Aala','سُبحَانَ رَبِّیَ الاَعلٰی'],ts:['Attahiyyaat','التحیات'],dr:['Attahiyyaat, Durood aur dua','التحیات، درود اور دعا'],sl:['Assalamu alaikum wa rahmatullah','اَلسَّلَامُ عَلَیکُم وَرَحمَۃُ اللہ'],du:['Dua','دعا']};
function seq(n,from=1){const q=[{p:'takbeer',s:1.8,l:L_.tk,r:from}];for(let r=from;r<from+n;r++){const end=r===from+n-1;q.push({p:'qiyam',s:r===1?7:5,l:r<3?L_.qr:L_.qf,r},{p:'ruku',s:3.4,l:L_.rk,r},{p:'seedha',s:2,l:L_.sm,r},{p:'sajda',s:3.4,l:L_.sj,r},{p:'qada',s:1.6,l:L_.tk,r},{p:'sajda',s:3.4,l:L_.sj,r});if(end)q.push({p:'qada',s:8,l:L_.dr,r},{p:'qada',s:1.9,l:L_.sl,r,sl:-1},{p:'qada',s:1.9,l:L_.sl,r,sl:1});else if(r===2)q.push({p:'qada',s:5,l:L_.ts,r})}return q}
const apply=(h,s)=>{h.pose=s.p;const k=s.sl||0;if(s.p==='qada')h.P={sl:k,dua:s.dua};else h.P={};h.noLook=true};
// ---- azan
function callAzan(i){if(az)stopAzan();const fajr=i===0;az={i,t:0,L:fajr?A2:A1,T:fajr?T2:T1,k:-1};masjid.azan=1;masjid.w=i;azanPlay(fajr?'azan_fajr':'azan');if(P.radio)P.radio=0}
function stopAzan(){az=null;masjid.azan=0;show('azn',false);azanStop()}
/** those who pray come over, some make wuzu first, and stand in rows */
function gather(i){const m=NAMAZI.map(id=>who[id]).filter(h=>h&&h.life&&!h.fol&&!h.held_&&!h.life.loaded&&!(h.life.high&&h.root.position.y>1.6));const n=S.q==='low'?8:15;J={i,L:[],t:0,s:null,k:0,u:0};const im=who.imam;const SL=[];for(const [r,z] of[[0,SAF[0]],[1,SAF[1]],[2,SAF[2]]])for(const c of[0,1,-1,2,-2,3,-3])if(!(r===1&&c===0))SL.push([c*.74,z+.02]);
  m.sort((a,b)=>NAMAZI.indexOf(a.id)-NAMAZI.indexOf(b.id));m.slice(0,n).forEach((h,j)=>{const q=mw(...SL[j]),e={h,q,ok:0};J.L.push(e);come(e,j%4===3?j%4:0,j)});if(im&&im.life){const e={h:im,q:mw(0,-2.12),ok:0,im:1};J.L.push(e);come(e,0,0)}}
function come(e,wz,j){const h=e.h,s=h.life;h.inn=false;s.trip=null;const stand=()=>{if(!J)return;h.held_=1;h.free=true;s.go=null;h.speed=0;h.root.position.set(e.q[0],F,e.q[1]);h.root.rotation.set(0,HOMES.masjid.ry+PI,0);h.pose='seedha';h.P={};h.extra=null;h.noLook=true;h.look=null;e.ok=1};
  const go=()=>{if(!J)return;if(!sendTo(h,e.q[0],e.q[1],stand,1)||Math.hypot(h.root.position.x-e.q[0],h.root.position.z-e.q[1])>95)stand()};h.held_=0;if(wz){const k=mw(-6.45+[-1.35,-.45,.45,1.35][j%4],3.22);if(sendTo(h,...k,()=>{h.held_=1;h.root.position.set(k[0],groundAt(k[0],k[1],.4),k[1]);h.root.rotation.y=HOMES.masjid.ry+PI;h.pose='wuzu';h.P={h:.21,n:0};let n=0;const f=setInterval(()=>{if(++n>6||!J){clearInterval(f);go()}else h.P.n=n},1200)},1))return}go()}
function release(){if(!J)return;for(const e of J.L){const h=e.h;h.held_=0;h.pose='idle';h.P={};h.noLook=false;h.life.go=null;h.life.at='rah';h.life.wait=Math.random()*4}J=null}
const dn=new Set();// the prayer of this sitting
// one azan and one namaz in a sitting: `called` is set by the first azan after the game was opened
let called=0,since=0;export const due=()=>called&&!dn.size?(waqtNow()>=0?waqtNow():masjid.w):-1;export const namazHo=()=>dn.size>0;
// ---- the player prays
function pray(home,q,ry){const w=due();if(w<0&&dn.size)return say(null,[['Is baar ki namaz ho chuki. Allah qabool kare.','اس بار کی نماز ہو چکی۔ اللہ قبول کرے۔']]);if(w<0){const t=TOD.t<4.4?TOD.t+24:TOD.t,n=WAQT.find(x=>x.h>t)||WAQT[0];return say(null,[Object.assign(T.nahi.map((s,i)=>s.replace('{n}',n.n[i])),{v:'ابھی کسی نماز کا وقت نہیں۔'})])}const W=WAQT[w];if(dn.has(w))return say(null,[Object.assign(T.parhli.map((s,i)=>s.replace('{n}',W.n[i])),{v:'اللہ قبول کرے۔'})]);if(!masjid.wuzu){return say(null,[T.pehle])}
  const jam=!home&&J&&J.s&&J.L.length?J:null;let L=null,k=0,u=0,miss=0,md=0,cu=null;if(jam){const c=jam.s[jam.k];miss=c.r-(['takbeer','qiyam','ruku'].includes(c.p)?1:0);md=1}else L=seq(W.r);
  start({pos:()=>q,y:home?undefined:F,ry,pose:'takbeer',P:{},dist:home?3.4:4.6,pit:.16,yaw:ry+PI+.35,on(){P.h.look=null;masjid.pr=1},off(){masjid.pr=0;show('azn',false)},upd(dt){const h=P.h;h.noLook=true;h.look=null;u+=dt;let s;if(md===1){if(!J||J!==jam||!J.s||J.s[J.k].sl||J.s[J.k].dua){if(miss>0){md=2;L=seq(miss,W.r-miss+1).slice(1);k=0;u=0}else{md=2;L=seq(1).slice(-2);k=0;u=0}return}s=u<1.6?{p:'takbeer',l:L_.tk,r:J.s[J.k].r}:J.s[J.k]}else{s=L[k];if(!s)return fin();if(u>s.s){u=0;k++;s=L[k];if(!s)return fin()}}
     if(s!==cu){cu=s;h.fast=false;apply(h,s);strip(tr(T.rakat).replace('{k}',s.r).replace('{n}',W.r)+' · '+tr(W.n),S.lang==='ur'?s.l[1]:s.l[0],'')}}});
  const fin=()=>{dn.add(w);endAct();fx('ghanti');note(T.qabool,null,2.6);memory('namaz');ev('namaz');st.namaz=(st.namaz||0)+1;save()}}
const strip=(a,b,c)=>{const e=$('azn');e.innerHTML='';const x=document.createElement('small'),y=document.createElement('b');x.textContent=a;y.textContent=b;if(/[\u0600-\u06ff]/.test(b))y.className='ur';e.append(x,y);if(c){const z=document.createElement('span');z.textContent=c;if(S.lang==='ur')z.className='ur';e.append(z)}show('azn',true)};
// ---- wuzu: seven steps in their order
const WZ=[['Bismillah. Dono haath kalaiyon tak, teen baar','بسم اللہ۔ دونوں ہاتھ کلائیوں تک، تین بار'],['Kulli, teen baar','کلی، تین بار'],['Naak mein pani, teen baar','ناک میں پانی، تین بار'],['Poora chehra, teen baar','پورا چہرہ، تین بار'],['Dono baazu kohniyon samet, teen baar','دونوں بازو کہنیوں سمیت، تین بار'],['Sar ka masah, aik baar','سر کا مسح، ایک بار'],['Dono paon takhnon samet, teen baar','دونوں پاؤں ٹخنوں سمیت، تین بار']];
function wuzu(q,ry,h){let n=0,u=0;const sh=()=>strip(tr(T.wuzu)+' '+(n+1)+' / 7',S.lang==='ur'?WZ[n][1]:WZ[n][0],'');start({pos:()=>q,ry,pose:'wuzu',P:{h,n:0},dist:2.3,pit:.25,label:T.agla,on(){sh();fx('paani')},off(){show('azn',false)},upd(dt){u+=dt;if(u>1.3&&!this.s){this.s=1;fx('paani')}},tap(){if(u<.9)return;u=0;this.s=0;if(++n>6){masjid.wuzu=1;endAct();note(T.ho);memory('wuzu');ev('wuzu');return}P.h.P.n=n;sh();fx('paani')}})}
// ---- the lesson
const Q=[// question, right answer, wrong, wrong
 [['Alif ke baad kaunsa harf aata hai?','الف کے بعد کون سا حرف آتا ہے؟'],['Ba (ب)','با (ب)'],['Jeem (ج)','جیم (ج)'],['Noon (ن)','نون (ن)']],
 [['Yeh kaunsa harf hai:  ج','یہ کون سا حرف ہے:  ج'],['Jeem','جیم'],['Ha','حا'],['Kha','خا']],
 [['Yeh kaunsa harf hai:  ش','یہ کون سا حرف ہے:  ش'],['Sheen','شین'],['Seen','سین'],['Saad','صاد']],
 [['Yeh kaunsa harf hai:  ق','یہ کون سا حرف ہے:  ق'],['Qaaf','قاف'],['Fa','فا'],['Kaaf','کاف']],
 [['Khana shuru karte waqt kya parhte hain?','کھانا شروع کرتے وقت کیا پڑھتے ہیں؟'],['Bismillah','بسم اللہ'],['Alhamdulillah','الحمد للہ'],['Subhan Allah','سبحان اللہ']],
 [['Chheenk aane par kya kehte hain?','چھینک آنے پر کیا کہتے ہیں؟'],['Alhamdulillah','الحمد للہ'],['Bismillah','بسم اللہ'],['Mashallah','ماشاء اللہ']],
 [['Din mein kitni namazein farz hain?','دن میں کتنی نمازیں فرض ہیں؟'],['Paanch','پانچ'],['Teen','تین'],['Saat','سات']],
 [['Fajr ke kitne farz hain?','فجر کے کتنے فرض ہیں؟'],['Do','دو'],['Teen','تین'],['Chaar','چار']],
 [['Maghrib ke kitne farz hain?','مغرب کے کتنے فرض ہیں؟'],['Teen','تین'],['Do','دو'],['Chaar','چار']],
 [['Zuhr ke kitne farz hain?','ظہر کے کتنے فرض ہیں؟'],['Chaar','چار'],['Do','دو'],['Teen','تین']],
 [['Wuzu mein pehle kya dhote hain?','وضو میں پہلے کیا دھوتے ہیں؟'],['Haath','ہاتھ'],['Paon','پاؤں'],['Baazu','بازو']],
 [['Quran Majeed ki pehli surat kaunsi hai?','قرآن مجید کی پہلی سورت کون سی ہے؟'],['Al-Fatiha','الفاتحہ'],['Al-Ikhlaas','الاخلاص'],['Yaseen','یٰسین']],
 [['Quran Majeed ki sab se chhoti surat?','قرآن مجید کی سب سے چھوٹی سورت؟'],['Al-Kausar','الکوثر'],['Al-Fatiha','الفاتحہ'],['Al-Baqarah','البقرہ']],
 [['Quran Majeed ke kitne paare hain?','قرآن مجید کے کتنے پارے ہیں؟'],['Tees','تیس'],['Bees','بیس'],['Chaalees','چالیس']],
 [['Quran Majeed mein kitni suratein hain?','قرآن مجید میں کتنی سورتیں ہیں؟'],['114','۱۱۴'],['100','۱۰۰'],['99','۹۹']],
 [['Farz rozay kis mahine mein rakhte hain?','فرض روزے کس مہینے میں رکھتے ہیں؟'],['Ramzan','رمضان'],['Muharram','محرم'],['Rajab','رجب']],
 [['Salaam ka jawab kya hai?','سلام کا جواب کیا ہے؟'],['Wa alaikum assalaam','وعلیکم السلام'],['Khuda hafiz','خدا حافظ'],['Shukriya','شکریہ']],
 [['Namaz mein munh kis taraf karte hain?','نماز میں منہ کس طرف کرتے ہیں؟'],['Khana Kaaba ki taraf','خانہ کعبہ کی طرف'],['Suraj ki taraf','سورج کی طرف'],['Kisi bhi taraf','کسی بھی طرف']],
 [['Islam ke kitne arkaan hain?','اسلام کے کتنے ارکان ہیں؟'],['Paanch','پانچ'],['Teen','تین'],['Das','دس']],
 [['Raste se takleef dene wali cheez hatana kya hai?','راستے سے تکلیف دینے والی چیز ہٹانا کیا ہے؟'],['Sadqa','صدقہ'],['Khel','کھیل'],['Kuch nahi','کچھ نہیں']],
 [['Quran Majeed kis zabaan mein utra?','قرآن مجید کس زبان میں اترا؟'],['Arabi','عربی'],['Farsi','فارسی'],['Urdu','اردو']],
 [['Hamare Nabi ﷺ kis shehar mein paida hue?','ہمارے نبی ﷺ کس شہر میں پیدا ہوئے؟'],['Makkah','مکہ'],['Madina','مدینہ'],['Taif','طائف']],
 [['Assalamu alaikum ka matlab?','السلام علیکم کا مطلب؟'],['Tum par salamti ho','تم پر سلامتی ہو'],['Tum kaise ho','تم کیسے ہو'],['Khush aamdeed','خوش آمدید']],
 [['Buzurg kamray mein aayein to?','بزرگ کمرے میں آئیں تو؟'],['Salaam karein aur jagah dein','سلام کریں اور جگہ دیں'],['Khelte rahein','کھیلتے رہیں'],['Bhaag jayein','بھاگ جائیں']]];
const LS={salam:[['Aao beta, baitho. Aaj ka sabaq shuru karte hain.','آؤ بیٹا، بیٹھو۔ آج کا سبق شروع کرتے ہیں۔'],['Bismillah parh kar shuru karo. Dhyan se suno.','بسم اللہ پڑھ کر شروع کرو۔ دھیان سے سنو۔']],ok:[['Shabaash! Bilkul theek.','شاباش! بالکل ٹھیک۔'],['Mashallah! Yaad rakhna.','ماشاء اللہ! یاد رکھنا۔'],['Bohat khoob. Aage chalo.','بہت خوب۔ آگے چلو۔']],no:[['Koi baat nahi. Sahi jawab hai: ','کوئی بات نہیں۔ صحیح جواب ہے: ']],end:[['Paanch mein se {n}! Ilm woh roshni hai jo baantne se barhti hai.','پانچ میں سے {n}! علم وہ روشنی ہے جو بانٹنے سے بڑھتی ہے۔']]};
const KIDS=['kid1','kid2','well2','trin3','kanche','stapu','tyre','kikli'];
const lesson=()=>{const t=TOD.t,n=stepNow();if(n&&['safai','wuzu','namaz','jamaat'].includes(n.ev))return false;return t>6.2&&t<8||t>16.9&&t<18.5};let sab=0,books=[];
function sabaq(q,ry){let used=[],n=0,ok=0;const im=who.imam,nm=TALK.imam[0];const A=start({pos:()=>q,y:F,ry,pose:'cross',P:{act:'parh'},dist:3.1,pit:.2,on(){say(nm,LS.salam,ask,im)},off(){closeChoose()}});const me=P.act;function ask(){if(P.act!==me)return;if(n>=5){const l=LS.end[0].map(s=>s.replace('{n}',S.lang==='ur'?'۰۱۲۳۴۵'[ok]:ok));l.v='علم وہ روشنی ہے جو بانٹنے سے بڑھتی ہے۔';return say(nm,[l],()=>{if(P.act===me)endAct();memory('sabaq');ev('sabaq');if(ok>=4)note(['Shabaash!','شاباش!'],null,2.4)},im)}let i;do i=Math.floor(Math.random()*Q.length);while(used.includes(i));used.push(i);n++;const [q_,a,b,c]=Q[i],O=[[a,1],[b,0],[c,0]].sort(()=>Math.random()-.5);say(nm,[q_],()=>{if(P.act!==me)return;choose(q_,O.map(([l,r])=>[l,()=>{if(r){ok++;fx('memory');say(nm,[LS.ok[n%3]],ask,im)}else say(nm,[Object.assign(LS.no[0].map((s,j)=>s+a[j]),{v:'کوئی بات نہیں۔ صحیح جواب دیکھ لو۔'})],ask,im)}]))},im)}}
export function buildMasjid(){const m=HOMES.masjid,ry=m.ry+PI;
  const wq=mw(-6.45+.45,3.22);WHERE.wuzu=wq;const wz=mw(-6.45+.45,3.7);add(wz[0],wz[1],1.5,T.wuzu,()=>wuzu(wq,ry,.21),{ok:()=>!masjid.wuzu});add(9.2,8.1,1.0,T.wuzu,()=>wuzu([9.2,8.3],0,.05),{ok:()=>!masjid.wuzu});
  const pq=mw(0,SAF[1]+.02),dq=mw(0,1.2);WHERE.namaz=()=>P.h.bt==='woman'||P.h.bt==='girl'?ghar:masjid.wuzu?dq:wq;add(dq[0],dq[1],1.8,T.namaz,()=>P.h.bt==='woman'||P.h.bt==='girl'?say(null,[T.khaw]):pray(0,pq,ry),{y:F,ok:()=>due()>=0,lab:()=>J&&J.s?T.jamaat:T.namaz});
  // no prayer due: sit and let the time pass until the next azan
  add(dq[0],dq[1],1.8,['Azan ka intezar karein','اذان کا انتظار کریں'],()=>{const t=TOD.t<4.4?TOD.t+24:TOD.t,w=WAQT.find((x,i)=>x.h>t)||{h:WAQT[0].h+24},A=()=>{if(P.act)endAct()};let g=0;const to=(w.h-.01)%24;start({pos:()=>mw(1.1,1.6),y:F,ry,pose:'cross',P:{act:'tasbih'},dist:3.6,pit:.22,off(){masjid.skip=0;masjid.wt=60},upd(dt){g+=dt;const d=(to-TOD.t+24)%24;if(d<.03||d>23||masjid.azan)return A();masjid.skip=1;TOD.t=(TOD.t+Math.min(d,dt*Math.min(1.3,g*.8)))%24}})},{y:F,ok:()=>!J&&!sab&&!masjid.azan&&!called});
  // a prayer mat in the courtyard at home, facing the same way
  const ghar=HOMES.home.w(-2.4,-1.0>0?0:.9);{const o=inst('jaenamaz',{cast:false});o.position.set(ghar[0],groundAt(ghar[0],ghar[1],.3)+.004,ghar[1]);o.rotation.y=-PI/2+PI;scene.add(o)}add(ghar[0],ghar[1],1.1,T.namaz,()=>pray(1,[ghar[0]+.3,ghar[1]],-PI/2),{ok:()=>due()>=0,y:groundAt(ghar[0],ghar[1],.3)});
  // lesson: the imam faces the children in the courtyard
  const sq=mw(.0,3.95);WHERE.sabaq=mw(0,4.4);add(...mw(.4,4.2),1.7,T.sabaq,()=>sabaq(sq,ry),{y:F,when:()=>sab===2});
  add(...mw(.4,4.2),1.7,['Sabaq ka intezar karein','سبق کا انتظار کریں'],()=>{start({pos:()=>mw(1.1,3.4),y:F,ry,pose:'cross',P:{act:'tasbih'},dist:3.6,pit:.22,upd(dt){const t=TOD.t,to=t<6.3||t>17.6?6.3:17,d=(to-t+24)%24;if(sab===2||lesson()&&(this.w=(this.w||0)+dt)>14)return endAct();masjid.skip=!lesson();if(!lesson())TOD.t=(t+Math.min(d,dt*1.2))%24},off(){masjid.skip=0}})},{y:F,when:()=>sab<2&&!J&&stepNow()&&stepNow().ev==='sabaq'});
  for(let i=0;i<6;i++){const o=inst('rehal',{cast:false}),p=mw(-1.75+(i%3)*1.75-(i>2?0:0),i>2?3.35:2.2);o.position.set(p[0],F,p[1]);o.rotation.y=m.ry;o.visible=false;scene.add(o);books.push(o)}
  // sweeping the courtyard
  const jh=mw(-3.2,4.1);WHERE.safai=jh;add(...jh,1.2,T.safai,()=>{let u=0;start({pos:()=>mw(-2.6,3.6),y:F,ry:m.ry+PI/2,pose:'bend',P:{act:'sweep'},dist:4,upd(dt){u+=dt;const a=u/9;const p=mw(-2.6+5.2*(a%1),3.7-1.1*Math.floor(a*2)%2);P.p.set(p[0],F,p[1]);if(Math.floor(u*1.1)!==this.k){this.k=Math.floor(u*1.1);fx('step',.9)}if(u>9){endAct();say(TALK.imam[0],[T.safho],()=>ev('safai'),who.imam)}}})},{y:F,ok:()=>!J&&!sab})}
function lessonUpd(dt){const im=who.imam;if(lesson()&&!J&&!az&&near()<55){if(!sab){sab=1;qz=0;const L=KIDS.map(k=>who[k]).filter(h=>h&&h.life&&!h.held_&&!h.fol&&!h.life.loaded&&!h.life.brain).slice(0,S.q==='low'?4:6);sab_.L=L;L.forEach((h,i)=>{const q=mw(-1.75+(i%3)*1.75+(i>2?.0:0),i>2?3.9:2.75);const sit=()=>{if(!sab)return;h.held_=1;h.free=true;h.life.go=null;h.speed=0;h.root.position.set(q[0],F,q[1]);h.root.rotation.set(0,HOMES.masjid.ry+PI,0);h.pose='cross';h.P={act:'parh'};h.extra=null};h.inn=false;h.life.trip=null;if(!sendTo(h,q[0],q[1],sit,1))sit()});
      if(im){im.life.trip=null;const q=mw(0,1.35),sit=()=>{if(!sab)return;im.held_=1;im.free=true;im.life.go=null;im.speed=0;im.root.position.set(q[0],F,q[1]);im.root.rotation.set(0,HOMES.masjid.ry,0);im.pose='cross';im.P={act:'talk'};im.noLook=false;sab=2;books.forEach((b,i)=>b.visible=i<L.length)};if(!sendTo(im,q[0],q[1],sit,1))sit()}}
    else if(sab===2){qz-=dt;if(qz<0&&!P.act){qz=7+Math.random()*4;const h=sab_.L[Math.floor(Math.random()*sab_.L.length)];const D=[...LS.ok,LS.salam[1],...Q.map(q=>q[0])];if(Math.random()<.3&&h&&h.bv==='girl')shout(h,['Aaj sabaq yaad hai mujhe, poora!','آج سبق یاد ہے مجھے، پورا!']);else if(im)shout(im,D[Math.floor(Math.random()*D.length)])}}}
  else if(sab&&(!P.act||J||az||!lesson()||near()>70)&&!(P.act&&P.act.pose==='cross'&&near()<6)){sab=0;books.forEach(b=>b.visible=false);for(const h of[...sab_.L,im]){if(!h)continue;h.held_=0;h.pose='idle';h.P={};h.life.at='rah';h.life.go=null;h.life.wait=1}}}
const sab_={L:[]};let day=0;
export function updMasjid(dt){const h=TOD.t;if(last<0)last=h;
  since+=dt;if(!masjid.skip&&!called&&since>45)for(let i=0;i<5;i++)if(last<WAQT[i].h&&h>=WAQT[i].h&&h-last<.5){called=1;callAzan(i);break}last=h;
  hush.on=!!(az||J);if(!hush.x){const m=mw(0,1);hush.x=m[0];hush.z=m[1]}masjid.slow=damp(masjid.slow,az||J?.1:1,2,dt);
  if(az){az.t+=dt;let k=az.L.length-1;while(k>=0&&az.t<az.T[k])k--;if(k!==az.k&&k>=0){az.k=k;if(!masjid.pr){const l=az.L[k];strip(tr(T.azan).replace('{n}',tr(WAQT[az.i].n)),l[0],S.lang==='ur'?l[2]:l[1])}}if(az.t>az.T[az.k]+7&&!masjid.pr)show('azn',false);if(!J&&az.t>az.T[az.T.length-1]*.45&&near()<75)gather(az.i);if(az.t>az.T[az.T.length-1]+.6){masjid.azan=0;az=null;if(!masjid.pr)show('azn',false)}}
  if(J){J.t+=dt;if(!J.s){const n=J.L.filter(e=>e.ok).length;if(!az&&(n>=J.L.length||J.t>95)){for(const e of J.L)if(!e.ok){e.ok=1;const q=e.h;q.held_=1;q.life.go=null;q.root.position.set(e.q[0],F,e.q[1]);q.root.rotation.set(0,HOMES.masjid.ry+PI,0);q.free=true;q.speed=0}J.s=[...seq(WAQT[J.i].r),{p:'qada',s:6,l:L_.du,r:WAQT[J.i].r,dua:1}];J.k=0;J.u=0;J.L.forEach(e=>e.d=e.im?0:.15+Math.random()*.35)}}
    else{J.u+=dt;const s=J.s[J.k];for(const e of J.L)if(J.u>e.d&&e.c!==s){e.c=s;apply(e.h,s)}if(J.u>s.s){J.u=0;if(++J.k>=J.s.length)release()}}if(J&&near()>90&&J.t>20)release()}
  lessonUpd(dt)}
masjid.test={callAzan,gather,stopAzan,J:()=>J,sab:()=>sab,T:()=>T1};
