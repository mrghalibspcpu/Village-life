// what people say in 1.0.3. Lines are 'Roman Urdu|Urdu'. Nothing is said twice until everything has been said once.
const L=s=>s.trim().split('\n').map(l=>{const [a,b]=l.split('|');return[a.trim(),(b||a).trim()]});
const bags=new Map();let lastSaid=[];
/** a line from the list that was not heard lately */
export function naya(key,list){if(!list||!list.length)return null;let b=bags.get(key);if(!b||!b.length||b.src!==list.length){b=list.map((_,i)=>i);for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}b.src=list.length;bags.set(key,b)}
  let k=b.findIndex(i=>!lastSaid.includes(list[i][1]));if(k<0)k=0;const l=list[b.splice(k,1)[0]];lastSaid.push(l[1]);if(lastSaid.length>14)lastSaid.shift();return l}
// ---- short things called out: added to the ones of 1.0.2
export const BOL3={
 baba:{sal:L(`Walaikum salaam! Kidhar ki tayyari hai?|وعلیکم السلام! کدھر کی تیاری ہے؟
Allah tumhein khush rakhe beta.|اللہ تمہیں خوش رکھے بیٹا۔
Aankhein kamzor hain, par qadmon ki awaz pehchanta hoon.|آنکھیں کمزور ہیں، پر قدموں کی آواز پہچانتا ہوں۔
Aa jao, do ghari baitho. Duniya bhaagi nahi ja rahi.|آ جاؤ، دو گھڑی بیٹھو۔ دنیا بھاگی نہیں جا رہی۔`),subah:L(`Fajr ke baad ki sair, hakeem ko door rakhti hai.|فجر کے بعد کی سیر، حکیم کو دور رکھتی ہے۔
Raat achi guzri? Mujhe to murghay ne teen baje jaga diya.|رات اچھی گزری؟ مجھے تو مرغے نے تین بجے جگا دیا۔`),dop:L(`Dhoop tez hai, sar dhaanp lo beta.|دھوپ تیز ہے، سر ڈھانپ لو بیٹا۔
Is waqt to parinday bhi chhaon dhoondte hain.|اس وقت تو پرندے بھی چھاؤں ڈھونڈتے ہیں۔`),sham:L(`Suraj dhal raha hai. Aik din aur guzar gaya, shukar hai.|سورج ڈھل رہا ہے۔ ایک دن اور گزر گیا، شکر ہے۔`),raat:L(`Taaron se poocho, purana gaon kaisa tha.|تاروں سے پوچھو، پرانا گاؤں کیسا تھا۔
Raat ko naher ki taraf akele mat jana.|رات کو نہر کی طرف اکیلے مت جانا۔`),run:L(`Itni jaldi? Hum ne to saari umar chal kar kaati hai.|اتنی جلدی؟ ہم نے تو ساری عمر چل کر کاٹی ہے۔`),hit:L(`Arre bhai, haddiyan purani hain meri!|ارے بھائی، ہڈیاں پرانی ہیں میری!`),mela:L(`Is mele mein main pehli baar abba ke kandhe par aaya tha.|اس میلے میں میں پہلی بار ابا کے کندھے پر آیا تھا۔
Shor bohat hai, magar acha shor hai.|شور بہت ہے، مگر اچھا شور ہے۔`)},
 man:{sal:L(`Salaam bhai! Sab khairiyat?|سلام بھائی! سب خیریت؟
Walaikum salaam. Chai ka waqt hai, ruk jao.|وعلیکم السلام۔ چائے کا وقت ہے، رک جاؤ۔
Arre wah, aaj idhar kaise?|ارے واہ، آج ادھر کیسے؟
Bari umar hai tumhari! Abhi tumhari hi baat ho rahi thi.|بڑی عمر ہے تمہاری! ابھی تمہاری ہی بات ہو رہی تھی۔
Haan ji, hukam karo!|ہاں جی، حکم کرو!`),subah:L(`Naashta kiya? Paratha garam hai abhi.|ناشتہ کیا؟ پراٹھا گرم ہے ابھی۔
Aaj oas bohat pari hai, fasal khush ho gi.|آج اوس بہت پڑی ہے، فصل خوش ہو گی۔`),dop:L(`Garmi ne to jaan nikaal di. Lassi pi lo kahin se.|گرمی نے تو جان نکال دی۔ لسی پی لو کہیں سے۔
Kaam adha hua hai aur din bhi adha.|کام آدھا ہوا ہے اور دن بھی آدھا۔`),sham:L(`Chalo, aaj ka rizq pura hua.|چلو، آج کا رزق پورا ہوا۔
Shaam ko chaupal par zaroor aana, mehfil jamay gi.|شام کو چوپال پر ضرور آنا، محفل جمے گی۔`),raat:L(`Is waqt tak jaag rahe ho? Subah hal chalana hai mujhe.|اس وقت تک جاگ رہے ہو؟ صبح ہل چلانا ہے مجھے۔
Kutta bhonke to darna mat, apna hi hai.|کتا بھونکے تو ڈرنا مت، اپنا ہی ہے۔`),rain:L(`Yeh barish fasal ke liye sona hai!|یہ بارش فصل کے لیے سونا ہے!
Chhat tapak rahi ho gi, main to chala.|چھت ٹپک رہی ہو گی، میں تو چلا۔`),run:L(`Bhai sahab, koi peeche para hai kya?|بھائی صاحب، کوئی پیچھے پڑا ہے کیا؟
Zara hat ke bhaago, saamaan gir jaye ga!|ذرا ہٹ کے بھاگو، سامان گر جائے گا!`),hit:L(`Nishana acha hai, magar main darakht nahi hoon!|نشانہ اچھا ہے، مگر میں درخت نہیں ہوں!`),mela:L(`Pehle jhoola ya pehle kabab? Bara mushkil sawal hai.|پہلے جھولا یا پہلے کباب؟ بڑا مشکل سوال ہے۔
Bachon ne jeb khaali kara di, magar maza aa gaya.|بچوں نے جیب خالی کرا دی، مگر مزہ آ گیا۔
Maut ka kuwan dekha? Mera to dil baith gaya tha!|موت کا کنواں دیکھا؟ میرا تو دل بیٹھ گیا تھا!`)},
 dadi:{sal:L(`Sadqe jaun! Kitna bara ho gaya hai.|صدقے جاؤں! کتنا بڑا ہو گیا ہے۔
Mathha dikhao zara, bukhaar to nahi?|ماتھا دکھاؤ ذرا، بخار تو نہیں؟
Allah nazar-e-bad se bachaye.|اللہ نظرِ بد سے بچائے۔`),subah:L(`Doodh pi kar niklo, main kehti hoon na!|دودھ پی کر نکلو، میں کہتی ہوں نا!`),dop:L(`Loo chal rahi hai, pyaaz jeb mein rakh lo.|لو چل رہی ہے، پیاز جیب میں رکھ لو۔`),sham:L(`Maghrib ho rahi hai, chiragh jala do beta.|مغرب ہو رہی ہے، چراغ جلا دو بیٹا۔`),raat:L(`Neend nahi aati? Aao, kahani sunaun.|نیند نہیں آتی؟ آؤ، کہانی سناؤں۔`),run:L(`Bachay ho kya? Dheeray chalo!|بچے ہو کیا؟ دھیرے چلو!`),mela:L(`Mere zamane mein do paisay mein poora mela ho jata tha.|میرے زمانے میں دو پیسے میں پورا میلہ ہو جاتا تھا۔`)},
 woman:{sal:L(`Kaise ho? Ammi ko mera salaam kehna.|کیسے ہو؟ امی کو میرا سلام کہنا۔
Arre, khaali haath? Kuch kha kar jao.|ارے، خالی ہاتھ؟ کچھ کھا کر جاؤ۔
Walaikum salaam! Rasta bhool gaye kya?|وعلیکم السلام! راستہ بھول گئے کیا؟
Khush raho, bohat arse baad dikhayi diye.|خوش رہو، بہت عرصے بعد دکھائی دیے۔`),subah:L(`Abhi aata goondh rahi thi, din charh gaya!|ابھی آٹا گوندھ رہی تھی، دن چڑھ گیا!
Subah ki pehli roti parinday ki hoti hai.|صبح کی پہلی روٹی پرندے کی ہوتی ہے۔`),dop:L(`Kapre sookh gaye hon ge, dekhun zara.|کپڑے سوکھ گئے ہوں گے، دیکھوں ذرا۔
Itni dhoop mein? Chhaon mein aa jao.|اتنی دھوپ میں؟ چھاؤں میں آ جاؤ۔`),sham:L(`Haandi charha doon, sab aate hi hon ge.|ہانڈی چڑھا دوں، سب آتے ہی ہوں گے۔
Gaayein wapas aa rahi hain, shaam ho gayi.|گائیں واپس آ رہی ہیں، شام ہو گئی۔`),raat:L(`Bachay so gaye, ab ja kar saans li hai.|بچے سو گئے، اب جا کر سانس لی ہے۔`),rain:L(`Uple bheeg jayein ge! Jaldi dhaanpo!|اپلے بھیگ جائیں گے! جلدی ڈھانپو!`),run:L(`Aram se! Bachay khel rahe hain yahan.|آرام سے! بچے کھیل رہے ہیں یہاں۔`),mela:L(`Kaanch ki choorian lani hain, magar pehle golgappay!|کانچ کی چوڑیاں لانی ہیں، مگر پہلے گول گپے!
Munna, haath pakar ke chalo! Bheer bohat hai.|منا، ہاتھ پکڑ کے چلو! بھیڑ بہت ہے۔`)},
 girl:{sal:L(`Suno suno! Mujhe aik raaz pata hai!|سنو سنو! مجھے ایک راز پتا ہے!
Aap wohi hain na jo shehar se aaye hain?|آپ وہی ہیں نا جو شہر سے آئے ہیں؟
Meri guriya ko salaam karo pehle!|میری گڑیا کو سلام کرو پہلے!`),subah:L(`Aaj sabaq yaad hai mujhe, poora!|آج سبق یاد ہے مجھے، پورا!`),dop:L(`Ammi so rahi hain, shor mat karo!|امی سو رہی ہیں، شور مت کرو!`),sham:L(`Dekho, jugnu! Wahan, wahan!|دیکھو، جگنو! وہاں، وہاں!`),raat:L(`Woh taara mera hai, main ne pehle dekha.|وہ تارا میرا ہے، میں نے پہلے دیکھا۔`),run:L(`Main bhi aati hoon! Ruko na!|میں بھی آتی ہوں! رکو نا!`),mela:L(`Mujhe gulabi wala ghubara chahiye!|مجھے گلابی والا غبارہ چاہیے!
Jhoole mein pait mein gudgudi hoti hai!|جھولے میں پیٹ میں گدگدی ہوتی ہے!`)},
 boy:{sal:L(`Bhai! Aik kancha jeeta hai, dekho!|بھائی! ایک کنچا جیتا ہے، دیکھو!
Aap ko tairna aata hai? Mujhe aata hai!|آپ کو تیرنا آتا ہے؟ مجھے آتا ہے!
Chup! Abba dhoond rahe hain mujhe.|چپ! ابا ڈھونڈ رہے ہیں مجھے۔`),subah:L(`Master ji ne takhti dekhi to maar paray gi.|ماسٹر جی نے تختی دیکھی تو مار پڑے گی۔`),dop:L(`Naher chalein? Garmi mein wahi jannat hai.|نہر چلیں؟ گرمی میں وہی جنت ہے۔`),sham:L(`Aakhri baari, phir ghar! Pakka!|آخری باری، پھر گھر! پکا!`),raat:L(`Main jin se nahi darta. Aap darte hain?|میں جن سے نہیں ڈرتا۔ آپ ڈرتے ہیں؟`),run:L(`Mujh se tez koi nahi bhaag sakta!|مجھ سے تیز کوئی نہیں بھاگ سکتا!`),mela:L(`Sher ne aag mein se chhalaang maari! Sach!|شیر نے آگ میں سے چھلانگ ماری! سچ!
Main bara ho kar motor cycle wala banun ga!|میں بڑا ہو کر موٹر سائیکل والا بنوں گا!`)}};
// ---- two people talking to each other: a whole exchange, spoken in turns
const G=s=>s.trim().split('\n--\n').map(L);
export const GUP={
 mard:G(`Is baar khaad bohat mehngi hai yaar.|اس بار کھاد بہت مہنگی ہے یار۔
Gobar daalo, muft bhi aur zameen bhi khush.|گوبر ڈالو، مفت بھی اور زمین بھی خوش۔
Baat to theek hai, magar uthaye ga kaun?|بات تو ٹھیک ہے، مگر اٹھائے گا کون؟
--
Kal raat tumhari bhains phir mere khet mein thi.|کل رات تمہاری بھینس پھر میرے کھیت میں تھی۔
Us ko tumhara chara pasand hai, main kya karun?|اس کو تمہارا چارہ پسند ہے، میں کیا کروں؟
Theek hai, phir doodh aadha mera!|ٹھیک ہے، پھر دودھ آدھا میرا!
--
Suna hai pakki sarak ban rahi hai?|سنا ہے پکی سڑک بن رہی ہے؟
Meri shaadi se pehle bhi yahi suna tha.|میری شادی سے پہلے بھی یہی سنا تھا۔
Aur ab tumhare potay hain! Ha ha!|اور اب تمہارے پوتے ہیں! ہا ہا!
--
Naher ka pani kab khule ga?|نہر کا پانی کب کھلے گا؟
Jumeraat ko baari hai apni. Raat ko jaagna paray ga.|جمعرات کو باری ہے اپنی۔ رات کو جاگنا پڑے گا۔
Main chai le aaun ga, tum kahani.|میں چائے لے آؤں گا، تم کہانی۔
--
Bete ka khat aaya shehar se?|بیٹے کا خط آیا شہر سے؟
Aaya hai. Likhta hai wahan taare nazar nahi aate.|آیا ہے۔ لکھتا ہے وہاں تارے نظر نہیں آتے۔
To kaho wapas aa jaye, yahan muft hain.|تو کہو واپس آ جائے، یہاں مفت ہیں۔
--
Haathi dekha mele mein? Pahaar hai pahaar!|ہاتھی دیکھا میلے میں؟ پہاڑ ہے پہاڑ!
Aik din mein do mann chara khata hai.|ایک دن میں دو من چارہ کھاتا ہے۔
Bilkul tumhare saalay ki tarah!|بالکل تمہارے سالے کی طرح!
--
Yaar, daant mein dard hai.|یار، دانت میں درد ہے۔
Hakeem sahib ke paas jao, laung ka tel dein ge.|حکیم صاحب کے پاس جاؤ، لونگ کا تیل دیں گے۔`),
 aurat:G(`Behen, aaj kya pakaya?|بہن، آج کیا پکایا؟
Aloo palak. Bachon ne munh bana liya.|آلو پالک۔ بچوں نے منہ بنا لیا۔
Mere wale to karele dekh kar hi bhaag gaye!|میرے والے تو کریلے دیکھ کر ہی بھاگ گئے!
--
Zainab ke joray mein kaam ho gaya?|زینب کے جوڑے میں کام ہو گیا؟
Bas aik aasteen reh gayi hai.|بس ایک آستین رہ گئی ہے۔
Shaam ko sab mil kar poora kar lein ge.|شام کو سب مل کر پورا کر لیں گے۔
--
Teri murghi phir meri chhat par anda de gayi.|تیری مرغی پھر میری چھت پر انڈا دے گئی۔
To rakh le, parosi ka haq hai.|تو رکھ لے، پڑوسی کا حق ہے۔
Phir halwa bana kar tujhe bhejti hoon.|پھر حلوہ بنا کر تجھے بھیجتی ہوں۔
--
Achaar daal diya is saal?|اچار ڈال دیا اس سال؟
Haan, aam aur nimbu ka. Dhoop mein rakha hai.|ہاں، آم اور نیمبو کا۔ دھوپ میں رکھا ہے۔
Martabaan bhar kar dena, bhoolna mat!|مرتبان بھر کر دینا، بھولنا مت!
--
Mele se kya laayi?|میلے سے کیا لائی؟
Do darjan choorian, aur ghar aate aate aik toot gayi.|دو درجن چوڑیاں، اور گھر آتے آتے ایک ٹوٹ گئی۔
Sadqa samjho, balaa tali.|صدقہ سمجھو، بلا ٹلی۔
--
Munna so gaya?|منا سو گیا؟
Kahan! Teen loriyan suna chuki hoon.|کہاں! تین لوریاں سنا چکی ہوں۔
Mujhe de, meri aik hi lori kaafi hai.|مجھے دے، میری ایک ہی لوری کافی ہے۔`),
 bachay:G(`Mere paas laal kancha hai!|میرے پاس لال کنچا ہے!
Main neela doon ga, badal lo!|میں نیلا دوں گا، بدل لو!
Do neelay, phir soch-ta hoon.|دو نیلے، پھر سوچتا ہوں۔
--
Us kothe mein jin rehta hai.|اس کوٹھے میں جن رہتا ہے۔
Tu ne dekha hai?|تو نے دیکھا ہے؟
Nahi, magar billi wahan nahi jaati!|نہیں، مگر بلی وہاں نہیں جاتی!
--
Master ji ne pahara poocha to?|ماسٹر جی نے پہاڑا پوچھا تو؟
Main pait dard ka bahana karun ga.|میں پیٹ درد کا بہانہ کروں گا۔
Woh to main ne kal kiya tha!|وہ تو میں نے کل کیا تھا!
--
Sher sach much ka tha?|شیر سچ مچ کا تھا؟
Aur kya! Us ne meri taraf dekha bhi!|اور کیا! اس نے میری طرف دیکھا بھی!
Is liye tu Ammi ke peeche chhup gaya tha?|اس لیے تو امی کے پیچھے چھپ گیا تھا؟
--
Chal, do paisay ki kulfi lein.|چل، دو پیسے کی قلفی لیں۔
Aadhi aadhi?|آدھی آدھی؟
Teri aadhi choti wali!|تیری آدھی چھوٹی والی!
--
Patang ki dor kis ne kaati?|پتنگ کی ڈور کس نے کاٹی؟
Hawa ne! Sach keh raha hoon.|ہوا نے! سچ کہہ رہا ہوں۔
Hawa ke haath mein qainchi thi kya?|ہوا کے ہاتھ میں قینچی تھی کیا؟`),
 mila:G(`Bhai sahab, aap ki bhains ka doodh barh gaya?|بھائی صاحب، آپ کی بھینس کا دودھ بڑھ گیا؟
Allah ka karam hai behen. Shaam ko doodh bhijwa doon ga.|اللہ کا کرم ہے بہن۔ شام کو دودھ بھجوا دوں گا۔
Aap ki meharbani. Main lassi bana loon gi.|آپ کی مہربانی۔ میں لسی بنا لوں گی۔
--
Hatti jaa rahe hain? Namak lete aaiye ga.|ہٹی جا رہے ہیں؟ نمک لیتے آئیے گا۔
Zaroor behen. Aur kuch chahiye?|ضرور بہن۔ اور کچھ چاہیے؟
Bas namak. Paisay abhi le jayein.|بس نمک۔ پیسے ابھی لے جائیں۔`),
 bara:G(`Kahani sunayein na! Jin wali!|کہانی سنائیں نا! جن والی!
Raat ko. Pehle sabaq yaad karo.|رات کو۔ پہلے سبق یاد کرو۔
Sabaq to kab ka yaad hai!|سبق تو کب کا یاد ہے!
--
Hum khelne jayein?|ہم کھیلنے جائیں؟
Jao, magar maghrib se pehle ghar aa jana.|جاؤ، مگر مغرب سے پہلے گھر آ جانا۔
Pakka! Bas aik baari!|پکا! بس ایک باری!`),
 buzurg:G(`Yaad hai jab naher khodi thi?|یاد ہے جب نہر کھودی تھی؟
Yaad hai! Poora gaon belcha le kar nikla tha.|یاد ہے! پورا گاؤں بیلچہ لے کر نکلا تھا۔
Aur Karim Bakhsh sab se aage tha.|اور کریم بخش سب سے آگے تھا۔
--
Aaj kal ke larke jaldi thak jate hain.|آج کل کے لڑکے جلدی تھک جاتے ہیں۔
Hamare abba bhi yahi kehte the.|ہمارے ابا بھی یہی کہتے تھے۔
Haan, aur sach kehte the!|ہاں، اور سچ کہتے تھے!
--
Ghutne mein dard hai aaj.|گھٹنے میں درد ہے آج۔
Barish aane wali hai phir.|بارش آنے والی ہے پھر۔
Mera ghutna radio se zyada sach bolta hai.|میرا گھٹنا ریڈیو سے زیادہ سچ بولتا ہے۔
--
Teen bhai thay hum, aik hi lihaaf.|تین بھائی تھے ہم، ایک ہی لحاف۔
Aur neend bhi gehri aati thi.|اور نیند بھی گہری آتی تھی۔
Ab lihaaf teen hain, neend nahi.|اب لحاف تین ہیں، نیند نہیں۔`)};
// ---- the talk menu: news, a joke, advice
export const BAAT={
 haal:{baba:L(`Shukar hai beta. Saans chal rahi hai aur huqqa bhi.|شکر ہے بیٹا۔ سانس چل رہی ہے اور حقہ بھی۔
Umar ho gayi, magar dil abhi bohar ki tehni par jhoolta hai.|عمر ہو گئی، مگر دل ابھی بوہڑ کی ٹہنی پر جھولتا ہے۔
Aaj tabiyat halki hai. Subah subah chirya ka gaana suna.|آج طبیعت ہلکی ہے۔ صبح صبح چڑیا کا گانا سنا۔`),
  man:L(`Allah ka shukar. Hath mein kaam hai, ghar mein aaram hai.|اللہ کا شکر۔ ہاتھ میں کام ہے، گھر میں آرام ہے۔
Bas bhai, din nikalta hai to pata nahi chalta kab doob gaya.|بس بھائی، دن نکلتا ہے تو پتا نہیں چلتا کب ڈوب گیا۔
Kal beti ne pehla lafz likha. Do din se wahi kaghaz jeb mein hai.|کل بیٹی نے پہلا لفظ لکھا۔ دو دن سے وہی کاغذ جیب میں ہے۔
Theek hoon. Bas chhat ki lipai baaqi hai barish se pehle.|ٹھیک ہوں۔ بس چھت کی لپائی باقی ہے بارش سے پہلے۔`),
  dadi:L(`Theek hoon beta. Tum aa gaye to aur theek ho gayi.|ٹھیک ہوں بیٹا۔ تم آ گئے تو اور ٹھیک ہو گئی۔
Jor dukhte hain, magar charkha nahi chhootta.|جوڑ دکھتے ہیں، مگر چرخہ نہیں چھوٹتا۔`),
  woman:L(`Shukar hai. Subah se shaam tak kaam, aur phir bhi kaam baaqi.|شکر ہے۔ صبح سے شام تک کام، اور پھر بھی کام باقی۔
Bachay theek, ghar theek, to main bhi theek.|بچے ٹھیک، گھر ٹھیک، تو میں بھی ٹھیک۔
Aaj tandoor par itni raunaq thi ke rotiyan jal gayin!|آج تندور پر اتنی رونق تھی کہ روٹیاں جل گئیں!`),
  girl:L(`Main theek! Meri billi ne teen bachay diye hain!|میں ٹھیک! میری بلی نے تین بچے دیے ہیں!
Ghutna chhil gaya tha, magar roya nahi maine.|گھٹنا چھل گیا تھا، مگر رویا نہیں میں نے۔`),
  boy:L(`Aik daant hil raha hai! Dekho!|ایک دانت ہل رہا ہے! دیکھو!
Aaj main ne mendak pakra tha. Phir chhor diya.|آج میں نے مینڈک پکڑا تھا۔ پھر چھوڑ دیا۔`)},
 khabar:L(`Mele mein naya sher aaya hai. Raat ko us ki dahaar yahan tak aati hai.|میلے میں نیا شیر آیا ہے۔ رات کو اس کی دہاڑ یہاں تک آتی ہے۔
Phalon ke baagh mein is saal litchi pehli baar lagi hai.|پھلوں کے باغ میں اس سال لیچی پہلی بار لگی ہے۔
Chaudhry sahib ne kaha hai school ki chhat pakki ho gi.|چودھری صاحب نے کہا ہے سکول کی چھت پکی ہو گی۔
Mandi wala poora bhaao de raha hai, kuch bechna ho to abhi bech do.|منڈی والا پورا بھاؤ دے رہا ہے، کچھ بیچنا ہو تو ابھی بیچ دو۔
Imam sahib shaam ko bachon ko sabaq dete hain. Baithna chaho to jao.|امام صاحب شام کو بچوں کو سبق دیتے ہیں۔ بیٹھنا چاہو تو جاؤ۔
Naher mein is dafa murghabiyan utri hain.|نہر میں اس دفعہ مرغابیاں اتری ہیں۔
Rassi wali Rani bees haath ooncha chalti hai. Logon ne to aankhein band kar leen.|رسی والی رانی بیس ہاتھ اونچا چلتی ہے۔ لوگوں نے تو آنکھیں بند کر لیں۔
Bashira kumhar ne naya chaak lagaya hai, chalane bhi deta hai.|بشیرا کمہار نے نیا چاک لگایا ہے، چلانے بھی دیتا ہے۔
Sabzi ke khet mein petha itna bara hua hai ke do aadmi uthate hain.|سبزی کے کھیت میں پیٹھا اتنا بڑا ہوا ہے کہ دو آدمی اٹھاتے ہیں۔
Zainab ki shaadi pakki. Poore gaon ki daawat hai.|زینب کی شادی پکی۔ پورے گاؤں کی دعوت ہے۔
Kal raat aasmaan par taara toota tha. Sab ne dua maangi.|کل رات آسمان پر تارا ٹوٹا تھا۔ سب نے دعا مانگی۔
Mahawat keh raha tha ke haathi ko kelay bohat pasand hain.|مہاوت کہہ رہا تھا کہ ہاتھی کو کیلے بہت پسند ہیں۔`),
 latifa:L(`Master ji ne poocha, sab se door kya hai? Shida bola: mera ghar, jab baarish ho!|ماسٹر جی نے پوچھا، سب سے دور کیا ہے؟ شیدا بولا: میرا گھر، جب بارش ہو!
Hakeem ne kaha: subah khaali pait dawa lena. Mareez bola: khaali pait to neend hi nahi khulti!|حکیم نے کہا: صبح خالی پیٹ دوا لینا۔ مریض بولا: خالی پیٹ تو نیند ہی نہیں کھلتی!
Aik aadmi gadhay se utra to gadha bola nahi. Kyun? Gadha bolta hi nahi!|ایک آدمی گدھے سے اترا تو گدھا بولا نہیں۔ کیوں؟ گدھا بولتا ہی نہیں!
Naai ne poocha: baal kitne chhote karun? Bola: itne ke Ammi pehchaan lein.|نائی نے پوچھا: بال کتنے چھوٹے کروں؟ بولا: اتنے کہ امی پہچان لیں۔
Chor aaya, ghar dekha, aur apna lota bhi chhor gaya!|چور آیا، گھر دیکھا، اور اپنا لوٹا بھی چھوڑ گیا!
Beta: Abba, chaand zyada kaam ka hai ya suraj? Abba: Chaand! Andhere mein kaam aata hai.|بیٹا: ابا، چاند زیادہ کام کا ہے یا سورج؟ ابا: چاند! اندھیرے میں کام آتا ہے۔
Murghi ne sarak kyun paar ki? Us taraf mela laga tha!|مرغی نے سڑک کیوں پار کی؟ اس طرف میلہ لگا تھا!
Main ne ghari kharidi, roz teen dafa sahi waqt batati hai. Baaqi waqt main batata hoon.|میں نے گھڑی خریدی، روز تین دفعہ صحیح وقت بتاتی ہے۔ باقی وقت میں بتاتا ہوں۔`),
 seekh:L(`Jis ghar mein buzurg hanstay hon, wahan barkat rehti hai.|جس گھر میں بزرگ ہنستے ہوں، وہاں برکت رہتی ہے۔
Pani dete waqt pehle mehmaan, phir bachay, phir khud.|پانی دیتے وقت پہلے مہمان، پھر بچے، پھر خود۔
Beej chhota hota hai, sabar bara. Dono boya karo.|بیج چھوٹا ہوتا ہے، صبر بڑا۔ دونوں بویا کرو۔
Jo rasta bhool jaye, us ko raasta nahi, saath chahiye hota hai.|جو راستہ بھول جائے، اس کو راستہ نہیں، ساتھ چاہیے ہوتا ہے۔
Ghussa aaye to pani piyo, dukh aaye to dost ke paas jao.|غصہ آئے تو پانی پیو، دکھ آئے تو دوست کے پاس جاؤ۔
Kaam chhota nahi hota, dil chhota hota hai.|کام چھوٹا نہیں ہوتا، دل چھوٹا ہوتا ہے۔
Darakht laga do, chhaon koi aur le ga, dua tumhein milay gi.|درخت لگا دو، چھاؤں کوئی اور لے گا، دعا تمہیں ملے گی۔
Jhoot ke paon nahi hote, is liye woh doosron ke kandhe par chalta hai.|جھوٹ کے پاؤں نہیں ہوتے، اس لیے وہ دوسروں کے کندھے پر چلتا ہے۔
Parosi bhooka ho to apni roti ka maza nahi aata.|پڑوسی بھوکا ہو تو اپنی روٹی کا مزہ نہیں آتا۔`)};
// ---- riddles: question, right, wrong, wrong
const Q=s=>s.trim().split('\n--\n').map(L);
export const PAHELI=Q(`Hari thi, mann bhari thi, laakh moti jari thi. Raja ji ke baagh mein dushala orhe khari thi.|ہری تھی، من بھری تھی، لاکھ موتی جڑی تھی۔ راجا جی کے باغ میں دوشالہ اوڑھے کھڑی تھی۔
Makai ka bhutta|مکئی کا بھٹا
Kela|کیلا
Gobi|گوبھی
--
Aik thaal moti se bhara, sab ke sar par aundha dhara.|ایک تھال موتی سے بھرا، سب کے سر پر اوندھا دھرا۔
Taaron bhara aasmaan|تاروں بھرا آسمان
Golgappay ka thaal|گول گپے کا تھال
Naher|نہر
--
Bagair paon ke chale, bagair zaban ke bole.|بغیر پاؤں کے چلے، بغیر زبان کے بولے۔
Khat|خط
Bail gaari|بیل گاڑی
Tota|طوطا
--
Jitna kheencho, utni chhoti hoti jaye.|جتنا کھینچو، اتنی چھوٹی ہوتی جائے۔
Huqqay ki chilam|حقے کی چلم
Kuwen ki rassi|کنویں کی رسی
Patang|پتنگ
--
Din ko soye, raat ko roye. Jitna roye, utna khoye.|دن کو سوئے، رات کو روئے۔ جتنا روئے، اتنا کھوئے۔
Mom batti|موم بتی
Ullu|الو
Billi|بلی
--
Laal ghoray rukay rahein, kaala ghora bhaagta jaye.|لال گھوڑے رکے رہیں، کالا گھوڑا بھاگتا جائے۔
Aag aur dhuwan|آگ اور دھواں
Tonga|تانگہ
Kanche|کنچے
--
Aik ghar mein battees chowkidar, beech mein nachay aik naar.|ایک گھر میں بتیس چوکیدار، بیچ میں ناچے ایک نار۔
Daant aur zaban|دانت اور زبان
School|سکول
Charkha|چرخہ`);
export const HAAN=L(`Shabaash! Dimagh tez hai.|شاباش! دماغ تیز ہے۔
Wah! Yeh to kisi ne nahi boojhi thi.|واہ! یہ تو کسی نے نہیں بوجھی تھی۔
Bilkul! Ab meri baari poochne ki.|بالکل! اب میری باری پوچھنے کی۔`);
export const NAH=L(`Nahi nahi! Jawab hai: |نہیں نہیں! جواب ہے: 
Haar gaye? Yeh to aasan thi: |ہار گئے؟ یہ تو آسان تھی: `);
// ---- the people of the mela
const N=(n,s)=>[n.split('|'),L(s)];
export const MELA={
 s_golgappa:N('Golgappay wala Sabir|گول گپے والا صابر',`Pani khatta karun ya meetha? Ya aankhon se aansu nikalwaun?|پانی کھٹا کروں یا میٹھا؟ یا آنکھوں سے آنسو نکلواؤں؟
Poora munh kholo, warna qameez kha jaye ga!|پورا منہ کھولو، ورنہ قمیض کھا جائے گا!
Yeh pani mere dada ka nuskha hai. Imli, podina aur aik raaz.|یہ پانی میرے دادا کا نسخہ ہے۔ املی، پودینہ اور ایک راز۔`),
 s_chaat:N('Chaat wala Yousuf|چاٹ والا یوسف',`Chanay, aloo, dahi, aur upar se meri muskurahat muft.|چنے، آلو، دہی، اور اوپر سے میری مسکراہٹ مفت۔
Mirch kam? To phir chaat kyun kha rahe ho!|مرچ کم؟ تو پھر چاٹ کیوں کھا رہے ہو!`),
 s_kabab:N('Kabab wala Khan|کباب والا خان',`Koyla sabar maangta hai. Jaldi karo to bahar jala, andar kacha.|کوئلہ صبر مانگتا ہے۔ جلدی کرو تو باہر جلا، اندر کچا۔
Khushbu ka koi paisa nahi, jitni chaho le lo!|خوشبو کا کوئی پیسہ نہیں، جتنی چاہو لے لو!`),
 s_ganna:N('Ras wala Majeed|رس والا مجید',`Ganna abhi kata hai. Nimbu aur kaala namak saath mein.|گنا ابھی کٹا ہے۔ نیمبو اور کالا نمک ساتھ میں۔
Garmi ka ilaaj yahi hai, hakeem se mat kehna!|گرمی کا علاج یہی ہے، حکیم سے مت کہنا!`),
 s_kulfi:N('Kulfi wala Chacha|قلفی والا چاچا',`Jaldi khao, sooraj bhi mera gaahak hai!|جلدی کھاؤ، سورج بھی میرا گاہک ہے!
Khoya, elaichi aur saari raat ki mehnat. Do rupay kam hain na?|کھویا، الائچی اور ساری رات کی محنت۔ دو روپے کم ہیں نا؟`),
 s_jalebi2:N('Jalebi wala Pappu|جلیبی والا پپو',`Gol gol ghoomi, phir bhi seedhi dil mein utri!|گول گول گھومی، پھر بھی سیدھی دل میں اتری!
Doodh jalebi khao, sardi zukaam dono gayab.|دودھ جلیبی کھاؤ، سردی زکام دونوں غائب۔`),
 s_mandi:N('Mandi wala Arshad|منڈی والا ارشد',`Bhaao seedha, tol poora. Kya laaye ho?|بھاؤ سیدھا، تول پورا۔ کیا لائے ہو؟
Taaza maal ho to main sawal nahi karta, paisay ginta hoon.|تازہ مال ہو تو میں سوال نہیں کرتا، پیسے گنتا ہوں۔`),
 s_ghubare:N('Ghubaray wala Munna|غبارے والا منا',`Laal lo, neela lo, sab hawa se bhare hain, meri tarah!|لال لو، نیلا لو، سب ہوا سے بھرے ہیں، میری طرح!
Aik ghubara urh gaya tha. Shayad ab chaand par ho ga.|ایک غبارہ اڑ گیا تھا۔ شاید اب چاند پر ہو گا۔`),
 jh:N('Jhoolay walay|جھولے والے',`Neeche mat dekho! Main ne dekh liya hai!|نیچے مت دیکھو! میں نے دیکھ لیا ہے!`),ck:N('Bacha|بچہ',`Mera ghora sab se aage hai!|میرا گھوڑا سب سے آگے ہے!`),
 mk:N('Tamashai|تماشائی',`Dil thaam ke! Ab woh haath chhore ga!|دل تھام کے! اب وہ ہاتھ چھوڑے گا!
Yeh aadmi hai ya chhipkali? Deewar par chalta hai!|یہ آدمی ہے یا چھپکلی؟ دیوار پر چلتا ہے!`),
 pk:N('Bachay|بچے',`Shhh! Ab raja ka wazeer aaye ga!|ششش! اب راجا کا وزیر آئے گا!
Putli ne mujhe aankh maari!|پتلی نے مجھے آنکھ ماری!`),cc:N('Tamashai|تماشائی',`Ab sher aaye ga, chup baitho!|اب شیر آئے گا، چپ بیٹھو!
Main teesri baar dekh raha hoon, phir bhi darta hoon.|میں تیسری بار دیکھ رہا ہوں، پھر بھی ڈرتا ہوں۔`),
 gh:N('Mele ka mehmaan|میلے کا مہمان',`Teen gaon door se aaye hain, bas is mele ke liye.|تین گاؤں دور سے آئے ہیں، بس اس میلے کے لیے۔
Pehle jhoola, phir circus, phir ghar. Bachon ne plan banaya hai.|پہلے جھولا، پھر سرکس، پھر گھر۔ بچوں نے پلان بنایا ہے۔
Yahan sab ajnabi hain, phir bhi sab apne lagte hain.|یہاں سب اجنبی ہیں، پھر بھی سب اپنے لگتے ہیں۔
Golgappay kahan hain? Khushbu to idhar se aa rahi hai.|گول گپے کہاں ہیں؟ خوشبو تو ادھر سے آ رہی ہے۔`),
 sawar:N('Jaanbaz Sawar|جانباز سوار',`Wooooh!|ووووہ!`),putli:N('Putli wala Baba|پتلی والا بابا',`Dhaaga mere haath mein hai, magar jaan in ki apni hai.|دھاگا میرے ہاتھ میں ہے، مگر جان ان کی اپنی ہے۔
Meri raani aaj naraaz hai, raja ne us ke baare mein mazaaq kiya tha.|میری رانی آج ناراض ہے، راجا نے اس کے بارے میں مذاق کیا تھا۔`),
 tikat:N('Mele ka chowkidar Latif|میلے کا چوکیدار لطیف',`Khush aamdeed! Andar aana muft, wapas jana mushkil.|خوش آمدید! اندر آنا مفت، واپس جانا مشکل۔
Raat gyarah baje band karta hoon, subah saat baje kholta hoon.|رات گیارہ بجے بند کرتا ہوں، صبح سات بجے کھولتا ہوں۔`),
 jhwala:N('Jhoolay wala Bashir|جھولے والا بشیر',`Bees saal se jhoola ghuma raha hoon, khud aik baar bhi nahi baitha!|بیس سال سے جھولا گھما رہا ہوں، خود ایک بار بھی نہیں بیٹھا!
Upar se poora gaon nazar aata hai. Naher bhi, masjid bhi.|اوپر سے پورا گاؤں نظر آتا ہے۔ نہر بھی، مسجد بھی۔`),
 ckwala:N('Chakkar wala Baba|چکر والا بابا',`Yeh ghoray chara nahi maangte, bas bachon ki hansi.|یہ گھوڑے چارہ نہیں مانگتے، بس بچوں کی ہنسی۔`),
 kswala:N('Kashti wala Nazir|کشتی والا نذیر',`Naher ki kashti se tez, aur bheegna bhi nahi parta!|نہر کی کشتی سے تیز، اور بھیگنا بھی نہیں پڑتا!`),
 mkwala:N('Kuwen wala Ustad|کنویں والا استاد',`Mera sawar deewar par chalta hai, maa ki dua par chalta hai.|میرا سوار دیوار پر چلتا ہے، ماں کی دعا پر چلتا ہے۔
Seerhi charh jao, upar se nazara hi aur hai.|سیڑھی چڑھ جاؤ، اوپر سے نظارہ ہی اور ہے۔`),
 nujoomi:N('Hakeem Sahib|حکیم صاحب',`Nabz bata rahi hai: tumhein neend aur Ammi ka khana chahiye.|نبض بتا رہی ہے: تمہیں نیند اور امی کا کھانا چاہیے۔
Podina, adrak, nimbu. Aadhi dawa to kiyari mein ugti hai.|پودینہ، ادرک، نیمبو۔ آدھی دوا تو کیاری میں اگتی ہے۔`),
 haathiw:N('Mahawat Karim|مہاوت کریم',`Is ka naam Raja hai. Yeh kabhi kisi ko nahi bhoolta.|اس کا نام راجا ہے۔ یہ کبھی کسی کو نہیں بھولتا۔
Haathi ko danda nahi, pyaar chalata hai.|ہاتھی کو ڈنڈا نہیں، پیار چلاتا ہے۔`),
 oontw:N('Oont wala Malang|اونٹ والا ملنگ',`Cholistan se paidal aaya hoon. Oont ne shikayat nahi ki, main ne ki.|چولستان سے پیدل آیا ہوں۔ اونٹ نے شکایت نہیں کی، میں نے کی۔`),
 ringmaster:N('Ringmaster Shehzad|رنگ ماسٹر شہزاد',`Khawateen o hazraat! Aankhein khuli, dil mazboot rakhein!|خواتین و حضرات! آنکھیں کھلی، دل مضبوط رکھیں!
Circus ka tambu mera ghar hai, aur tum sab mere mehmaan.|سرکس کا تمبو میرا گھر ہے، اور تم سب میرے مہمان۔`),
 joker:N('Joker Chhotu|جوکر چھوٹو',`Main girta hoon taake tum hanso. Sauda bura nahi!|میں گرتا ہوں تاکہ تم ہنسو۔ سودا برا نہیں!`),
 natni:N('Rassi wali Rani|رسی والی رانی',`Rassi par neeche nahi dekhte. Bas agla qadam.|رسی پر نیچے نہیں دیکھتے۔ بس اگلا قدم۔`)};
// ---- the ringmaster announces every act
export const ELAAN={aamad:L(`Khush aamdeed! Khush aamdeed! Shehzad Circus ka tamasha shuru hota hai!|خوش آمدید! خوش آمدید! شہزاد سرکس کا تماشا شروع ہوتا ہے!`),sher:L(`Dil thaam lijiye! Jangal ka badshah, aag ke ghere se guzre ga!|دل تھام لیجیے! جنگل کا بادشاہ، آگ کے گھیرے سے گزرے گا!`),haathi:L(`Ab zameen kaanpe gi! Aa raha hai hamara Badal haathi!|اب زمین کانپے گی! آ رہا ہے ہمارا بادل ہاتھی!`),bandar:L(`Bhaaloo ka naach aur bandaron ki shararat! Taaliyan!|بھالو کا ناچ اور بندروں کی شرارت! تالیاں!`),rassi:L(`Khaamoshi! Rassi par Rani. Aik qadam, aur phir aik qadam...|خاموشی! رسی پر رانی۔ ایک قدم، اور پھر ایک قدم...`),joker:L(`Aur ab... hamara Chhotu! Hansi rok sakte ho to rok lo!|اور اب... ہمارا چھوٹو! ہنسی روک سکتے ہو تو روک لو!`)};
// ---- asking for a small favour: {n} {x} things, {w} a person
/** what is heard when the shown line names a thing or a person */
export const MADAD_V={lao:['گھر میں ایک چیز کی ضرورت ہے۔ لا دیں تو مہربانی۔','مہمان آ رہے ہیں اور گھر میں ایک چیز کی کمی ہے!','بچے نے ضد پکڑی ہے۔ لا دیں تو بڑی مہربانی۔','حکیم نے ایک چیز کھانے کو کہا ہے۔ لا دیں گے؟'],paigham:['ان کو بتا دو کہ شام کو ہماری طرف کھانا ہے۔','ان سے کہنا کہ ان کی امانت میرے پاس رکھی ہے۔','ان کا حال پوچھ آؤ۔ کل طبیعت ٹھیک نہیں تھی۔','ان سے کہو، پرانی بات بھول جائیں۔ میرا دل صاف ہے۔'],gum:['میری ایک چیز کہیں گر گئی ہے۔ اس طرف دیکھنا ذرا۔','صبح سے میری ایک چیز نہیں مل رہی۔ نظر آئے تو لے آنا۔']};
export const MADAD={
 lao:L(`Ghar mein {x} ki zaroorat hai. {n} la dein to meharbani.|گھر میں {x} کی ضرورت ہے۔ {n} لا دیں تو مہربانی۔
Mehmaan aa rahe hain aur {x} ki kami hai! Bas {n} chahiye.|مہمان آ رہے ہیں اور {x} کی کمی ہے! بس {n} چاہیے۔
Bachay ki zid hai, {x} chahiye. Bas {n} mil jaye to bari meharbani.|بچے کی ضد ہے، {x} چاہیے۔ بس {n} مل جائے تو بڑی مہربانی۔
Hakeem ne {x} khane ko kaha hai. {n} la dein?|حکیم نے {x} کھانے کو کہا ہے۔ {n} لا دیں؟`),
 mila:L(`Wah, bilkul taaza! Allah tumhein is ka ajar de.|واہ، بالکل تازہ! اللہ تمہیں اس کا اجر دے۔
Itni jaldi? Tum ne to kamaal kar diya!|اتنی جلدی؟ تم نے تو کمال کر دیا!
Khushbu dekho zara! Yeh lo, inkaar mat karna.|خوشبو دیکھو ذرا! یہ لو، انکار مت کرنا۔`),
 paigham:L(`{w} ko bata do ke shaam ko hamari taraf khana hai.|{w} کو بتا دو کہ شام کو ہماری طرف کھانا ہے۔
{w} se kehna ke un ki amaanat mere paas rakhi hai.|{w} سے کہنا کہ ان کی امانت میرے پاس رکھی ہے۔
{w} ka haal pooch aao. Kal tabiyat theek nahi thi.|{w} کا حال پوچھ آؤ۔ کل طبیعت ٹھیک نہیں تھی۔
{w} se kaho, purani baat bhool jaye. Mera dil saaf hai.|{w} سے کہو، پرانی بات بھول جائے۔ میرا دل صاف ہے۔`),
 suna:L(`Acha? Allah khush rakhe. Kehna, zaroor milein ge.|اچھا؟ اللہ خوش رکھے۔ کہنا، ضرور ملیں گے۔
Yeh sun kar dil khush ho gaya. Tumhara bhi shukriya.|یہ سن کر دل خوش ہو گیا۔ تمہارا بھی شکریہ۔
Mujhe laga tha sab mujhe bhool gaye. Shukriya beta.|مجھے لگا تھا سب مجھے بھول گئے۔ شکریہ بیٹا۔`),
 gum:L(`Meri {x} kahin gir gayi hai. Us taraf dekhna zara.|میری {x} کہیں گر گئی ہے۔ اس طرف دیکھنا ذرا۔
Subah se {x} nahi mil rahi. Nazar aaye to le aana.|صبح سے {x} نہیں مل رہی۔ نظر آئے تو لے آنا۔`),
 paya:L(`Yahi hai! Tumhare baghair yeh kabhi na milti.|یہی ہے! تمہارے بغیر یہ کبھی نہ ملتی۔
Mil gayi! Tumhari nazar baaz jaisi hai.|مل گئی! تمہاری نظر باز جیسی ہے۔`)};
