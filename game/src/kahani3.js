// the new story and jobs of 1.0.3. More kinds of steps than before:
//  jama: have `items` {name: how many} in the bag · take: hand them over while talking · pasand: choose an answer · gum: a lost animal `an` at `at` follows you home
const L=s=>s.trim().split('\n').map(l=>{const [a,b]=l.split('|');return[a.trim(),b.trim()]}),l=s=>L(s)[0];
export const NAYI={
 c1:{s:2,in:20,t:l('Mele ka bulawa|میلے کا بلاوا'),d:l('Barson baad gaon mein bara mela laga hai, magar kuch theek nahi.|برسوں بعد گاؤں میں بڑا میلہ لگا ہے، مگر کچھ ٹھیک نہیں۔'),st:[
  {k:'talk',who:'ammi',l:L(`Aa gaye mere laal! Sahi waqt par aaye ho, gaon mein mela laga hai.|آ گئے میرے لال! صحیح وقت پر آئے ہو، گاؤں میں میلہ لگا ہے۔
Magar log kehte hain is baar aakhri mela ho ga. Baba Rehmat se poocho, woh sab jaante hain.|مگر لوگ کہتے ہیں اس بار آخری میلہ ہو گا۔ بابا رحمت سے پوچھو، وہ سب جانتے ہیں۔`)},
  {k:'talk',who:'baba',l:L(`Yeh mela tumhare dada Karim Bakhsh ne shuru kiya tha. Chaalees saal pehle, aik jhoola aur do diye.|یہ میلہ تمہارے دادا کریم بخش نے شروع کیا تھا۔ چالیس سال پہلے، ایک جھولا اور دو دیے۔
Ab jhoola ruk jata hai, haathi bhooka hai, aur mele wale aapas mein naraaz hain.|اب جھولا رک جاتا ہے، ہاتھی بھوکا ہے، اور میلے والے آپس میں ناراض ہیں۔
Jaa kar chowkidar Latif se milo. Keh dena, Karim Bakhsh ka khoon aaya hai.|جا کر چوکیدار لطیف سے ملو۔ کہہ دینا، کریم بخش کا خون آیا ہے۔`)},
  {k:'talk',who:'tikat',l:L(`Karim Bakhsh ke ghar se? Aao aao! Un ki tasveer aaj bhi mere kamray mein hai.|کریم بخش کے گھر سے؟ آؤ آؤ! ان کی تصویر آج بھی میرے کمرے میں ہے۔
Agar raat tak raunaq na lauti to mele wale subah tambu ukhaar lein ge.|اگر رات تک رونق نہ لوٹی تو میلے والے صبح تمبو اکھاڑ لیں گے۔
Pehle jhoolay wale Bashir se milo. Us ka jhoola teesri baar atka hai.|پہلے جھولے والے بشیر سے ملو۔ اس کا جھولا تیسری بار اٹکا ہے۔`)}]},
 c2:{s:2,in:25,t:l('Atka hua jhoola|اٹکا ہوا جھولا'),d:l('Bashir ke jhoole ki keel toot gayi hai.|بشیر کے جھولے کی کیل ٹوٹ گئی ہے۔'),st:[
  {k:'talk',who:'jhwala',l:L(`Badi keel ghis gayi hai. Kisi waqt bhi jhoola atak sakta hai.|بڑی کیل گھس گئی ہے۔ کسی وقت بھی جھولا اٹک سکتا ہے۔
Ustad Nooru lohar ke siwa koi yeh keel nahi bana sakta. Us se banwa lao.|استاد نورو لوہار کے سوا کوئی یہ کیل نہیں بنا سکتا۔ اس سے بنوا لاؤ۔`)},
  {k:'talk',who:'lohar',l:L(`Jhoolay ki keel? Yeh loha tha hi purana. Hathora pakro, mil kar banate hain.|جھولے کی کیل؟ یہ لوہا تھا ہی پرانا۔ ہتھوڑا پکڑو، مل کر بناتے ہیں۔`)},
  {k:'do',ev:'lohar',o:l('Ahran par keel banayein|اہرن پر کیل بنائیں'),w:'lohar'},
  {k:'talk',who:'jhwala',hold:'hathora',l:L(`Wah! Yeh to meri umar se zyada chale gi.|واہ! یہ تو میری عمر سے زیادہ چلے گی۔
Pehla chakkar tumhara. Aur is ka kiraya main nahi loon ga!|پہلا چکر تمہارا۔ اور اس کا کرایہ میں نہیں لوں گا!`)},
  {k:'do',ev:'jhoola',o:l('Baray jhoolay par baithein|بڑے جھولے پر بیٹھیں'),w:'jhoola'}]},
 c3:{s:2,in:30,t:l('Bhooka Raja|بھوکا راجا'),d:l('Raja haathi ne do din se kuch nahi khaya.|راجا ہاتھی نے دو دن سے کچھ نہیں کھایا۔'),st:[
  {k:'talk',who:'haathiw',l:L(`Raja do din se chup hai. Chara rakhta hoon, munh pher leta hai.|راجا دو دن سے چپ ہے۔ چارہ رکھتا ہوں، منہ پھیر لیتا ہے۔
Is ko kelay aur amrood pasand hain. Naher paar phalon ka baagh hai, wahan se la do.|اس کو کیلے اور امرود پسند ہیں۔ نہر پار پھلوں کا باغ ہے، وہاں سے لا دو۔`)},
  {k:'jama',items:{kela:3,amrood:3},o:l('Phalon ke baagh se laayein|پھلوں کے باغ سے لائیں')},
  {k:'talk',who:'haathiw',take:{kela:3,amrood:3},l:L(`Dekho dekho! Kha raha hai! Shukar hai Maula.|دیکھو دیکھو! کھا رہا ہے! شکر ہے مولا۔
Woh tumhein yaad rakhe ga. Ab baitho, Raja khud ghumaye ga.|وہ تمہیں یاد رکھے گا۔ اب بیٹھو، راجا خود گھمائے گا۔`)},
  {k:'do',ev:'haathi',o:l('Raja par sawari karein|راجا پر سواری کریں'),w:'haathi'}]},
 c4:{s:2,in:40,t:l('Khaali mandi|خالی منڈی'),d:l('Mandi khaali hai, aur khaali mandi mein raunaq kahan.|منڈی خالی ہے، اور خالی منڈی میں رونق کہاں۔'),st:[
  {k:'talk',who:'s_mandi',l:L(`Tokriyan khaali hain. Log aate hain, dekhte hain, chale jate hain.|ٹوکریاں خالی ہیں۔ لوگ آتے ہیں، دیکھتے ہیں، چلے جاتے ہیں۔
Sabziyon ke khet se tamatar, gajar aur baingan la do. Khet gaon ke pachham mein hai.|سبزیوں کے کھیت سے ٹماٹر، گاجر اور بینگن لا دو۔ کھیت گاؤں کے پچھم میں ہے۔`)},
  {k:'jama',items:{tamatar:4,gajar:3,baingan:2},o:l('Sabziyon ke khet se laayein|سبزیوں کے کھیت سے لائیں')},
  {k:'talk',who:'s_mandi',take:{tamatar:4,gajar:3,baingan:2},l:L(`Kya rang hai! Ab dekhna, mandi kaise bharti hai.|کیا رنگ ہے! اب دیکھنا، منڈی کیسے بھرتی ہے۔
Aur suno, circus wali Rani subah se ro rahi hai. Zara us ka pata karo.|اور سنو، سرکس والی رانی صبح سے رو رہی ہے۔ ذرا اس کا پتا کرو۔`)}]},
 c5:{s:2,in:35,t:l('Rani ka darr|رانی کا ڈر'),d:l('Rassi par chalne wali Rani aaj rassi se darti hai.|رسی پر چلنے والی رانی آج رسی سے ڈرتی ہے۔'),st:[
  {k:'talk',who:'ringmaster',l:L(`Rani ka taweez kho gaya hai. Us ki maa ne diya tha. Us ke bina woh rassi par nahi charhti.|رانی کا تعویذ کھو گیا ہے۔ اس کی ماں نے دیا تھا۔ اس کے بنا وہ رسی پر نہیں چڑھتی۔
Kal woh naher ke pul par baithi thi. Wahan dekho.|کل وہ نہر کے پل پر بیٹھی تھی۔ وہاں دیکھو۔`)},
  {k:'find',item:'latoo',at:[93.6,-48.6],o:l('Naher ke doosre pul ke paas taweez dhoondein|نہر کے دوسرے پل کے پاس تعویذ ڈھونڈیں')},
  {k:'pasand',who:'ringmaster',q:l('Mil gaya! Magar yeh to toota hua hai. Us se kya kahein?|مل گیا! مگر یہ تو ٹوٹا ہوا ہے۔ اس سے کیا کہیں؟'),opts:[
   [l('Sach bata dein|سچ بتا دیں'),L(`Theek kehte ho. Rani, sun: taweez toot gaya, magar maa ki dua nahi tooti.|ٹھیک کہتے ہو۔ رانی، سن: تعویذ ٹوٹ گیا، مگر ماں کی دعا نہیں ٹوٹی۔
Dekho, woh muskura rahi hai! Woh charhe gi.|دیکھو، وہ مسکرا رہی ہے! وہ چڑھے گی۔`)],
   [l('Jor kar de dein|جوڑ کر دے دیں'),L(`Dhaage se baandh diya. Us ne pehchaan liya, phir bhi galay se laga liya.|دھاگے سے باندھ دیا۔ اس نے پہچان لیا، پھر بھی گلے سے لگا لیا۔
Kehti hai: jo cheez jor di jaye, woh zyada mazboot hoti hai.|کہتی ہے: جو چیز جوڑ دی جائے، وہ زیادہ مضبوط ہوتی ہے۔`)]]},
  {k:'do',ev:'circus',o:l('Circus mein baith kar tamasha dekhein|سرکس میں بیٹھ کر تماشا دیکھیں'),w:'circus'}]},
 c6:{s:2,in:35,t:l('Do purane dost|دو پرانے دوست'),d:l('Chaudhry sahib aur ringmaster das saal se baat nahi karte.|چودھری صاحب اور رنگ ماسٹر دس سال سے بات نہیں کرتے۔'),st:[
  {k:'talk',who:'ringmaster',l:L(`Asal baat bataun? Mele ki zameen Chaudhry sahib ki hai. Kabhi hum aik thaali mein khate the.|اصل بات بتاؤں؟ میلے کی زمین چودھری صاحب کی ہے۔ کبھی ہم ایک تھالی میں کھاتے تھے۔
Das saal pehle aik baat par jhagra hua. Aaj dono ko yaad nahi baat kya thi.|دس سال پہلے ایک بات پر جھگڑا ہوا۔ آج دونوں کو یاد نہیں بات کیا تھی۔`)},
  {k:'talk',who:'chaudhry',l:L(`Shehzad ne bheja hai? Hmm. Us se kaho mujhe us ki zaroorat nahi.|شہزاد نے بھیجا ہے؟ ہمم۔ اس سے کہو مجھے اس کی ضرورت نہیں۔
...Woh ab bhi waisi hi oonchi awaz mein bolta hai kya?|...وہ اب بھی ویسی ہی اونچی آواز میں بولتا ہے کیا؟`)},
  {k:'jama',items:{aam:2,anaar:2},o:l('Dono ke liye phal laayein (wohi jo bachpan mein churaate the)|دونوں کے لیے پھل لائیں (وہی جو بچپن میں چراتے تھے)')},
  {k:'pasand',who:'chaudhry',take:{aam:1,anaar:1},q:l('Yeh aam aur anaar... hum dono yahi churaya karte the. Kis ne bheje hain?|یہ آم اور انار... ہم دونوں یہی چرایا کرتے تھے۔ کس نے بھیجے ہیں؟'),opts:[
   [l('Shehzad ne bheje hain|شہزاد نے بھیجے ہیں'),L(`Us pagal ko abhi tak yaad hai... Keh dena, raat ko mele mein aaun ga.|اس پاگل کو ابھی تک یاد ہے... کہہ دینا، رات کو میلے میں آؤں گا۔`)],
   [l('Main laaya hoon, aap dono ke liye|میں لایا ہوں، آپ دونوں کے لیے'),L(`Tum mein Karim Bakhsh bolta hai. Theek hai, raat ko mele mein aaun ga.|تم میں کریم بخش بولتا ہے۔ ٹھیک ہے، رات کو میلے میں آؤں گا۔`)]]},
  {k:'talk',who:'ringmaster',take:{aam:1,anaar:1},l:L(`Woh aaye ga? Sach? ...Aankh mein kuch chala gaya hai.|وہ آئے گا؟ سچ؟ ...آنکھ میں کچھ چلا گیا ہے۔
Ab bas aik cheez baaqi hai. Dua. Masjid mein imam sahib se milo.|اب بس ایک چیز باقی ہے۔ دعا۔ مسجد میں امام صاحب سے ملو۔`)}]},
 c7:{s:2,in:25,t:l('Dua|دعا'),d:l('Imam sahib se milein aur gaon ke saath namaz parhein.|امام صاحب سے ملیں اور گاؤں کے ساتھ نماز پڑھیں۔'),st:[
  {k:'talk',who:'imam',l:L(`Tumhare dada mele se pehle yahan jharu dete the. Kehte the, pehle Allah ka ghar, phir raunaq.|تمہارے دادا میلے سے پہلے یہاں جھاڑو دیتے تھے۔ کہتے تھے، پہلے اللہ کا گھر، پھر رونق۔`)},
  {k:'do',ev:'safai',o:l('Masjid ka sehan saaf karein|مسجد کا صحن صاف کریں'),w:'safai'},
  {k:'do',ev:'wuzu',o:l('Hauz par wuzu karein|حوض پر وضو کریں'),w:'wuzu'},
  {k:'do',ev:'namaz',o:l('Namaz parhein|نماز پڑھیں'),w:'namaz'},
  {k:'talk',who:'imam',l:L(`Allah qabool kare. Jao, aaj raat diye jalao. Main bhi dua ke saath aaun ga.|اللہ قبول کرے۔ جاؤ، آج رات دیے جلاؤ۔ میں بھی دعا کے ساتھ آؤں گا۔`)}]},
 c8:{s:2,in:60,t:l('Mele ki raat|میلے کی رات'),d:l('Paanch chiragh, poora gaon, aur dada ka mela.|پانچ چراغ، پورا گاؤں، اور دادا کا میلہ۔'),st:[
  {k:'many',o:l('Gaon walon ko mele par bulayein|گاؤں والوں کو میلے پر بلائیں'),to:{dadi:L('Mujhe koi sahara de, main bhi jaun gi! Us ne wahin mujhe choorian pehnayi thin.|مجھے کوئی سہارا دے، میں بھی جاؤں گی! اس نے وہیں مجھے چوڑیاں پہنائی تھیں۔'),master:L('Chhutti! Aaj sabaq mele mein ho ga.|چھٹی! آج سبق میلے میں ہو گا۔'),dhol:L('Dhol garam kar raha hoon. Aaj saaton gaon sunein ge!|ڈھول گرم کر رہا ہوں۔ آج ساتوں گاؤں سنیں گے!'),trin0:L('Saari saheliyan aayein gi. Geet bhi, gidda bhi!|ساری سہیلیاں آئیں گی۔ گیت بھی، گدا بھی!')}},
  {k:'do',ev:'diya',n:5,o:l('Mele ke raste mein paanch diye jalayein|میلے کے راستے میں پانچ دیے جلائیں')},
  {k:'do',ev:'khana',n:3,o:l('Mele ka khana khayein: teen cheezein|میلے کا کھانا کھائیں: تین چیزیں'),w:'khana'},
  {k:'talk',who:'ringmaster',l:L(`Dekho! Chaudhry aur main aik hi bench par baithe hain. Das saal baad!|دیکھو! چودھری اور میں ایک ہی بینچ پر بیٹھے ہیں۔ دس سال بعد!
Woh kehta hai zameen mele ki hai, hamesha ke liye.|وہ کہتا ہے زمین میلے کی ہے، ہمیشہ کے لیے۔`)},
  {k:'do',ev:'latifa',o:l('Bhaandon ka tamasha dekhein aur khul kar hansein|بھانڈوں کا تماشا دیکھیں اور کھل کر ہنسیں'),w:'latifa'},
  {k:'do',ev:'bhangra',o:l('Dhol par bhangra daalein|ڈھول پر بھنگڑا ڈالیں'),w:'bhangra'},
  {k:'do',ev:'jhoola',o:l('Upar se roshan gaon dekhein: baray jhoolay par baithein|اوپر سے روشن گاؤں دیکھیں: بڑے جھولے پر بیٹھیں'),w:'jhoola'},
  {k:'do',ev:'aatish',o:l('Mele ke darwaze par aatishbazi jalayein|میلے کے دروازے پر آتش بازی جلائیں'),w:'aatish'},
  {k:'talk',who:'baba',l:L(`Suna tum ne? Bachay hans rahe hain. Yahi awaz sunne ke liye Karim Bakhsh ne pehla diya jalaya tha.|سنا تم نے؟ بچے ہنس رہے ہیں۔ یہی آواز سننے کے لیے کریم بخش نے پہلا دیا جلایا تھا۔
Tum chale bhi gaye, to yeh diya ab nahi bujhe ga.|تم چلے بھی گئے، تو یہ دیا اب نہیں بجھے گا۔`)}]},
 // ------ jobs
 billi:{by:'nb2',in:15,t:l('Nani ki billi|نانی کی بلی'),d:l('Nani Bakhtan ki billi Moti raat se ghar nahi aayi.|نانی بختاں کی بلی موتی رات سے گھر نہیں آئی۔'),a:l('Meri billi Moti raat se ghayab hai. Machhli ki khushbu par naher ki taraf gayi ho gi.|میری بلی موتی رات سے غائب ہے۔ مچھلی کی خوشبو پر نہر کی طرف گئی ہو گی۔'),st:[
  {k:'do',ev:'gum',an:'billi2',at:[24,-36],o:l('Naher ke paas billi dhoondein|نہر کے پاس بلی ڈھونڈیں')},{k:'talk',who:'nb2',l:L('Moti! Phir machhli chura rahi thi na? Aa ja, doodh rakha hai.|موتی! پھر مچھلی چرا رہی تھی نا؟ آ جا، دودھ رکھا ہے۔')}]},
 gadha:{by:'kumhar',in:20,t:l('Zidd ka gadha|ضد کا گدھا'),d:l('Kumhar ka gadha bhaag kar sabziyon ke khet mein ghus gaya.|کمہار کا گدھا بھاگ کر سبزیوں کے کھیت میں گھس گیا۔'),a:l('Mera gadha phir sabziyon ke khet mein hai! Pakar lao, warna saare gajar kha jaye ga.|میرا گدھا پھر سبزیوں کے کھیت میں ہے! پکڑ لاؤ، ورنہ سارے گاجر کھا جائے گا۔'),st:[
  {k:'do',ev:'gum',an:'gadha',at:[-82,31.4],o:l('Sabziyon ke khet se gadha laayein|سبزیوں کے کھیت سے گدھا لائیں')},{k:'talk',who:'kumhar',l:L('Aa gaye nawab sahib! Paet bhar gaya? Ab mitti uthao.|آ گئے نواب صاحب! پیٹ بھر گیا؟ اب مٹی اٹھاؤ۔')}]},
 dawai:{by:'elder2',in:25,t:l('Hakeem ki dawa|حکیم کی دوا'),d:l('Baba Karam Din ki khaansi ke liye dawa banwani hai.|بابا کرم دین کی کھانسی کے لیے دوا بنوانی ہے۔'),a:l('Khaansi sone nahi deti. Mele mein hakeem sahib hain, un se dawa le aao.|کھانسی سونے نہیں دیتی۔ میلے میں حکیم صاحب ہیں، ان سے دوا لے آؤ۔'),st:[
  {k:'talk',who:'nujoomi',l:L('Karam Din ki khaansi? Podina, adrak aur nimbu lao. Baaqi mera kaam.|کرم دین کی کھانسی؟ پودینہ، ادرک اور نیمبو لاؤ۔ باقی میرا کام۔')},
  {k:'jama',items:{podina:2,adrak:2,nimbu:2},o:l('Dawa ka saamaan laayein|دوا کا سامان لائیں')},
  {k:'talk',who:'nujoomi',take:{podina:2,adrak:2,nimbu:2},l:L('Khushbu se hi aadha mareez theek! Yeh lo, garam pani ke saath.|خوشبو سے ہی آدھا مریض ٹھیک! یہ لو، گرم پانی کے ساتھ۔')},
  {k:'talk',who:'elder2',hold:'lota',l:L('Karwi hai... magar tumhare haath se meethi lagi. Jeete raho.|کڑوی ہے... مگر تمہارے ہاتھ سے میٹھی لگی۔ جیتے رہو۔')}]},
 achaar:{by:'trin0',in:25,t:l('Shaadi ka achaar|شادی کا اچار'),d:l('Zainab ki shaadi ke liye achaar ka saamaan.|زینب کی شادی کے لیے اچار کا سامان۔'),a:l('Zainab ki shaadi mein mera achaar ho ga! Aam, nimbu aur hari mirch la do.|زینب کی شادی میں میرا اچار ہو گا! آم، نیمبو اور ہری مرچ لا دو۔'),st:[
  {k:'jama',items:{aam:3,nimbu:3,mirch:4},o:l('Achaar ka saamaan laayein|اچار کا سامان لائیں')},{k:'talk',who:'trin0',take:{aam:3,nimbu:3,mirch:4},l:L('Itna taaza! Is martabaan ko dekh kar hi munh mein pani aa raha hai.|اتنا تازہ! اس مرتبان کو دیکھ کر ہی منہ میں پانی آ رہا ہے۔')}]},
 sairaab:{by:'elder1',in:20,t:l('Pyaasi kiyariyan|پیاسی کیاریاں'),d:l('Sabziyon ki paanch kiyariyon ko pani dein.|سبزیوں کی پانچ کیاریوں کو پانی دیں۔'),a:l('Aaj meri kamar mein dard hai. Sabzi ki paanch kiyariyon ko pani de do ge?|آج میری کمر میں درد ہے۔ سبزی کی پانچ کیاریوں کو پانی دے دو گے؟'),st:[
  {k:'do',ev:'sairaab',n:5,o:l('Alag alag kiyariyon ko pani dein|الگ الگ کیاریوں کو پانی دیں'),w:'sabzi'},{k:'talk',who:'elder1',l:L('Paudon ne bhi dua di ho gi. Yeh lo, mehnat ka haq.|پودوں نے بھی دعا دی ہو گی۔ یہ لو، محنت کا حق۔')}]},
 parinday:{by:'aam',in:25,t:l('Parindon ki pehchan|پرندوں کی پہچان'),d:l('Paanch qism ke parinday dhoond kar pehchanein.|پانچ قسم کے پرندے ڈھونڈ کر پہچانیں۔'),a:l('Main ne master ji se shart lagayi hai! Paanch alag parinday dhoondne hain. Meri madad karo na!|میں نے ماسٹر جی سے شرط لگائی ہے! پانچ الگ پرندے ڈھونڈنے ہیں۔ میری مدد کرو نا!'),st:[
  {k:'do',ev:'parinda',n:5,o:l('Alag alag parindon ke paas ja kar pehchanein|الگ الگ پرندوں کے پاس جا کر پہچانیں')},{k:'talk',who:'aam',l:L('Paanch! Main jeet gaya! Yeh lo, aadhi shart tumhari.|پانچ! میں جیت گیا! یہ لو، آدھی شرط تمہاری۔')}]},
 baat:{by:'hatti',in:30,t:l('Hatti ka tarazu|ہٹی کا ترازو'),d:l('Lala ka baat ghayab hai. Kis ne liya?|لالہ کا باٹ غائب ہے۔ کس نے لیا؟'),a:l('Mera aik ser ka baat ghayab hai! Kal teen log aaye the: naai, Bashir aur Shida. Zara poocho.|میرا ایک سیر کا باٹ غائب ہے! کل تین لوگ آئے تھے: نائی، بشیر اور شیدا۔ ذرا پوچھو۔'),st:[
  {k:'many',o:l('Teeno se poochein|تینوں سے پوچھیں'),to:{naai:L('Baat? Main to namak le kar seedha dukaan aaya. Magar Shida mithi mein kuch chhupa raha tha.|باٹ؟ میں تو نمک لے کر سیدھا دکان آیا۔ مگر شیدا مٹھی میں کچھ چھپا رہا تھا۔'),elder3:L('Main ne to udhaar liya tha, baat nahi! Bachay bahar pithu khel rahe the, bhaari patthar dhoond rahe the.|میں نے تو ادھار لیا تھا، باٹ نہیں! بچے باہر پٹھو کھیل رہے تھے، بھاری پتھر ڈھونڈ رہے تھے۔'),kid1:L('M-main ne? Nahi to! ...Pithu ka patthar toot gaya tha na, bas.|م-میں نے؟ نہیں تو! ...پٹھو کا پتھر ٹوٹ گیا تھا نا، بس۔')}},
  {k:'find',item:'patthar',s:.45,at:[28.2,17.4],o:l('Pithu wali jagah par baat dhoondein|پٹھو والی جگہ پر باٹ ڈھونڈیں')},
  {k:'pasand',who:'hatti',q:l('Mil gaya! Kis ka kaam tha yeh?|مل گیا! کس کا کام تھا یہ؟'),opts:[[l('Shida ne khel mein uthaya tha|شیدا نے کھیل میں اٹھایا تھا'),L('Sach bola tum ne. Shida! Idhar aa... yeh toffee le, aur agli baar pooch kar lena.|سچ بولا تم نے۔ شیدا! ادھر آ... یہ ٹافی لے، اور اگلی بار پوچھ کر لینا۔')],[l('Raste mein para tha|راستے میں پڑا تھا'),L('Hmm... Shida ke haath par abhi tak nishaan hai. Tum dil ke ache ho, magar mujhe sab pata hai!|ہمم... شیدا کے ہاتھ پر ابھی تک نشان ہے۔ تم دل کے اچھے ہو، مگر مجھے سب پتا ہے!')]]}]},
 sadqa:{by:'dadi',in:0,t:l('Dadi ki niyaz|دادی کی نیاز'),d:l('Garam khana paanch logon tak pahunchayein.|گرم کھانا پانچ لوگوں تک پہنچائیں۔'),a:l('Aaj tere dada ki barsi hai. Yeh khana un tak pahuncha do jo khet aur raste mein kaam karte hain.|آج تیرے دادا کی برسی ہے۔ یہ کھانا ان تک پہنچا دو جو کھیت اور راستے میں کام کرتے ہیں۔'),st:[
  {k:'many',o:l('Khana pahunchayein|کھانا پہنچائیں'),hold:'thaal',to:{haali:L('Karim Bakhsh ki barsi? Allah un ko jannat de.|کریم بخش کی برسی؟ اللہ ان کو جنت دے۔'),charwaha:L('Garam chawal! Subah se bas gannay par guzara tha.|گرم چاول! صبح سے بس گنے پر گزارا تھا۔'),wash:L('Dadi ko kehna, dua mein yaad rakhungi.|دادی کو کہنا، دعا میں یاد رکھوں گی۔'),tikat:L('Chowkidar ko kaun yaad rakhta hai? Shukriya beta.|چوکیدار کو کون یاد رکھتا ہے؟ شکریہ بیٹا۔'),imam:L('Khilana sab se achi ibadaton mein se hai.|کھلانا سب سے اچھی عبادتوں میں سے ہے۔')}},
  {k:'talk',who:'dadi',l:L('Sab ne khaya? Ab mera dil bhi bhar gaya.|سب نے کھایا؟ اب میرا دل بھی بھر گیا۔')}]},
 badshah:{by:'gulli',in:30,t:l('Mele ka badshah|میلے کا بادشاہ'),d:l('Mele ke chaar alag jhoolon aur sawariyon par baithein.|میلے کے چار الگ جھولوں اور سواریوں پر بیٹھیں۔'),a:l('Shart lagao! Mele ki chaar sawariyan bina dare kar ke dikhao. Tab maanun ga!|شرط لگاؤ! میلے کی چار سواریاں بنا ڈرے کر کے دکھاؤ۔ تب مانوں گا!'),st:[
  {k:'do',ev:'sawari',n:4,o:l('Chaar alag sawariyan karein|چار الگ سواریاں کریں'),w:'jhoola'},{k:'talk',who:'gulli',l:L('Kashti par bhi nahi cheekhe? Theek hai, tum mele ke badshah!|کشتی پر بھی نہیں چیخے؟ ٹھیک ہے، تم میلے کے بادشاہ!')}]},
 ghubara:{by:'kid2',in:10,t:l('Gulabi ghubara|گلابی غبارہ'),d:l('Rani ke liye mele se ghubara laayein.|رانی کے لیے میلے سے غبارہ لائیں۔'),a:l('Sab ke paas ghubara hai, mere paas nahi. Aap mele se laa dein ge?|سب کے پاس غبارہ ہے، میرے پاس نہیں۔ آپ میلے سے لا دیں گے؟'),st:[
  {k:'do',ev:'ghubara',o:l('Ghubaray wale se ghubara lein|غبارے والے سے غبارہ لیں'),w:'s_ghubare'},{k:'talk',who:'kid2',drop:'ghubara',l:L('Gulabi! Main is ka naam Chanda rakhun gi!|گلابی! میں اس کا نام چندا رکھوں گی!')}]},
 sabaqi:{by:'imam',in:15,t:l('Bachon ka sabaq|بچوں کا سبق'),d:l('Masjid mein bachon ke saath sabaq mein baithein.|مسجد میں بچوں کے ساتھ سبق میں بیٹھیں۔'),a:l('Subah ya asr ke baad sabaq hota hai. Aaj tum bhi bachon ke saath baitho.|صبح یا عصر کے بعد سبق ہوتا ہے۔ آج تم بھی بچوں کے ساتھ بیٹھو۔'),st:[
  {k:'do',ev:'sabaq',o:l('Sabaq mein baithein (subah ya asr ke baad)|سبق میں بیٹھیں (صبح یا عصر کے بعد)'),w:'sabaq'},{k:'talk',who:'imam',l:L('Bachon ne tumhein dekh kar aur shauq se parha. Aate raha karo.|بچوں نے تمہیں دیکھ کر اور شوق سے پڑھا۔ آتے رہا کرو۔')}]},
 kabootar:{by:'kite',in:15,t:l('Kabootar ka khat|کبوتر کا خط'),d:l('Kabootar ki taang se bandha khat kis ka hai?|کبوتر کی ٹانگ سے بندھا خط کس کا ہے؟'),a:l('Mera kabootar aik khat laaya hai, par us par naam nahi! Us par likha hai: jis ki choorian hari hain.|میرا کبوتر ایک خط لایا ہے، پر اس پر نام نہیں! اس پر لکھا ہے: جس کی چوڑیاں ہری ہیں۔'),st:[
  {k:'many',o:l('Poochein khat kis ka hai|پوچھیں خط کس کا ہے'),hold:'chitthi',to:{choori:L('Hari choorian? Kal Razia ne li thin, aur Shameem ne bhi.|ہری چوڑیاں؟ کل رضیہ نے لی تھیں، اور شمیم نے بھی۔'),walk1:L('Meri to laal hain, dekho! Razia ke paas jao.|میری تو لال ہیں، دیکھو! رضیہ کے پاس جاؤ۔')}},
  {k:'talk',who:'trin2',hold:'chitthi',l:L(`Yeh... yeh mere bhai ka khat hai! Do saal baad!|یہ... یہ میرے بھائی کا خط ہے! دو سال بعد!
Likhta hai: hari choorian pehan kar baithna, main isi mele mein aa raha hoon.|لکھتا ہے: ہری چوڑیاں پہن کر بیٹھنا، میں اسی میلے میں آ رہا ہوں۔`)}]}};
export const NAYI_KAHANI=['c1','c2','c3','c4','c5','c6','c7','c8'];
export const KHATM=l('Dada ne aik diya jalaya tha. Aaj poora gaon jagmaga raha hai.|دادا نے ایک دیا جلایا تھا۔ آج پورا گاؤں جگمگا رہا ہے۔');
export const T3={agla:l('Agla baab khul gaya. Kitaab se shuru karein.|اگلا باب کھل گیا۔ کتاب سے شروع کریں۔'),nayi:l('Nayi kahani: Aakhri mela|نئی کہانی: آخری میلہ'),purani:l('Dada ka sandook|دادا کا صندوق'),chhor:l('Chhor dein|چھوڑ دیں'),chhora:l('Kaam chhor diya. Jab chahein dobara shuru karein.|کام چھوڑ دیا۔ جب چاہیں دوبارہ شروع کریں۔'),jari2:l('Wahin se jaari|وہیں سے جاری'),inaam:l('Inaam: {n} rupay|انعام: {n} روپے'),madad:l('Koi madad chahiye?|کوئی مدد چاہیے؟'),karun:l('Zaroor, abhi|ضرور، ابھی'),nahi:l('Phir kabhi|پھر کبھی'),lao:l('{x} laayein|{x} لائیں'),kaho:l('{w} ko paigham dein|{w} کو پیغام دیں'),dhoond:l('{x} dhoondein|{x} ڈھونڈیں'),gap:l('Gap shap|گپ شپ'),khabar:l('Gaon ki khabar|گاؤں کی خبر'),latifa:l('Koi latifa|کوئی لطیفہ'),seekh:l('Koi naseehat|کوئی نصیحت'),paheli:l('Paheli poochein|پہیلی پوچھیں'),madadt:l('{w} ki madad|{w} کی مدد')};
