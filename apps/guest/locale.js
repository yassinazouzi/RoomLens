const guestLocale=(()=>{
 const table=new Map()
 const rows=`Sur la tablette à droite du lit.|On the shelf to the right of the bed.|على الرف يمين السرير.
Le support pliant se range dans la penderie.|The folding rack is stored in the wardrobe.|الحامل القابل للطي داخل خزانة الملابس.
La grille se trouve au-dessus de l’entrée. Le réglage se fait au thermostat mural.|The vent is above the entrance. Use the wall thermostat to adjust the temperature.|فتحة التكييف فوق المدخل. اضبط الحرارة من المنظم على الحائط.
Le salon se trouve entre le lit et la baie vitrée.|The lounge is between the bed and the sliding window.|ركن الجلوس بين السرير والباب الزجاجي.
La baie vitrée coulissante se trouve à côté du salon.|The sliding door is next to the lounge.|الباب الزجاجي المنزلق بجانب ركن الجلوس.
Au-delà du jardin et des palmiers.|Beyond the garden and palm trees.|خلف الحديقة وأشجار النخيل.
Sur le meuble blanc, devant la télévision, à côté de la liste des chaînes.|On the white cabinet in front of the TV, next to the channel list.|على الخزانة البيضاء أمام التلفاز، بجوار قائمة القنوات.
Le minibar est caché dans le meuble blanc sous la télévision.|The minibar is inside the white cabinet below the TV.|الميني بار داخل الخزانة البيضاء تحت التلفاز.
Ouvrez la porte de droite du meuble TV.|Open the right door of the TV cabinet.|افتح الباب الأيمن لخزانة التلفاز.
À gauche de la télévision, près des tasses.|To the left of the TV, near the cups.|يسار التلفاز بجانب الأكواب.
Sur la petite table blanche près des rideaux, à côté du canapé.|On the small white table near the curtains, next to the sofa.|على الطاولة البيضاء الصغيرة قرب الستائر بجوار الأريكة.
Sur le plateau de la machine à café.|On the coffee machine tray.|على صينية آلة القهوة.
Les touches − et + se trouvent sous l’écran.|The − and + buttons are below the display.|الزران − و + أسفل الشاشة.
Sur la barre verticale, sous la pomme de douche.|On the vertical rail below the shower head.|على الحامل العمودي أسفل رأس الدش.
Les distributeurs sont fixés au mur à droite de la douchette.|Dispensers are on the wall to the right of the hand shower.|العبوات مثبتة على الحائط يمين الدش اليدوي.
Sous la douchette.|Below the hand shower.|أسفل الدش اليدوي.
Sur la tringle de la penderie, près de l’entrée.|On the wardrobe rail near the entrance.|على قضيب الخزانة قرب المدخل.
Rangé plié sous les cintres.|Folded below the hangers.|مطوي تحت علاقات الملابس.
Le bouton rouge en haut à gauche permet d’allumer la télévision.|Press the red button at the top left to turn on the TV.|اضغط الزر الأحمر أعلى اليسار لتشغيل التلفاز.
Sur la fiche à droite de la télécommande.|On the card to the right of the remote.|على البطاقة يمين جهاز التحكم.
Sur le bureau derrière la tête de lit.|On the desk behind the headboard.|على المكتب خلف رأس السرير.
À côté du téléphone.|Next to the phone.|بجانب الهاتف.
Face au lit.|Opposite the bed.|مقابل السرير.
Après le coin salon.|Past the lounge.|بعد ركن الجلوس.
Le bureau se trouve juste derrière le lit.|The desk is directly behind the bed.|المكتب خلف السرير مباشرة.
En entrant, sur votre droite.|On your right as you enter.|على يمينك عند الدخول.
Sur le mur à côté du lavabo.|On the wall next to the sink.|على الحائط بجانب المغسلة.
Sur le côté du bureau, sous le téléphone.|On the side of the desk below the phone.|على جانب المكتب تحت الهاتف.
Sur la barre de la paroi de douche.|On the shower screen rail.|على حامل حاجز الدش.
Sur le meuble TV.|On the TV cabinet.|على خزانة التلفاز.
À gauche de la bouilloire.|To the left of the kettle.|يسار الغلاية.
Au pied du lit.|At the foot of the bed.|عند طرف السرير.
Sur la tablette près du lit.|On the shelf next to the bed.|على الرف بجانب السرير.
Sur la table près des rideaux.|On the table near the curtains.|على الطاولة قرب الستائر.
Le minibar se trouve dans ce meuble.|The minibar is inside this cabinet.|الميني بار داخل هذه الخزانة.
Près du miroir.|Near the mirror.|قرب المرآة.
Derrière la paroi vitrée.|Behind the glass partition.|خلف الحاجز الزجاجي.
Derrière la tête de lit.|Behind the headboard.|خلف رأس السرير.
Le long du mur face au lit.|Along the wall opposite the bed.|على الحائط المقابل للسرير.
Accès au balcon.|Balcony entrance.|مدخل الشرفة.
Le thermostat se trouve au-dessus de l’interrupteur.|The thermostat is above the light switch.|منظم الحرارة فوق مفتاح الإضاءة.
À gauche en entrant.|On the left as you enter.|على يسارك عند الدخول.
Sur votre droite.|On your right.|على يمينك.
Sur le bureau, à côté du téléphone.|On the desk next to the phone.|على المكتب بجانب الهاتف.
Sur le meuble TV. Le bouton rouge en haut à gauche allume la télévision.|On the TV cabinet. The red button at the top left turns on the TV.|على خزانة التلفاز. الزر الأحمر أعلى اليسار يشغل التلفاز.
Sur le meuble TV, près des tasses.|On the TV cabinet near the cups.|على خزانة التلفاز قرب الأكواب.
Sur le bureau derrière le lit.|On the desk behind the bed.|على المكتب خلف السرير.
Position estimée dans la scène.|Estimated position in the scene.|موقع تقديري في المشهد.
Visez le bureau derrière le lit.|Point at the desk behind the bed.|وجّه الكاميرا إلى المكتب خلف السرير.
Visez le meuble TV.|Point at the TV cabinet.|وجّه الكاميرا إلى خزانة التلفاز.
Cadrez la zone de cet équipement.|Frame the area around this item.|وجّه الكاميرا إلى المنطقة المحيطة بالغرض.
Cadrez un équipement et son environnement. Les points indiquent les emplacements estimés.|Frame an item and its surroundings. Markers show estimated locations.|صوّر الغرض ومحيطه. تظهر النقاط المواقع التقديرية.
Caméra indisponible. Vous pouvez importer une photo.|Camera unavailable. You can upload a photo.|الكاميرا غير متاحة. يمكنك تحميل صورة.
Caméra suspendue. Relancez le direct.|Camera paused. Restart the camera.|الكاميرا متوقفة مؤقتًا. أعد تشغيلها.
Image illisible. Essayez une photo JPG.|Cannot read image. Try a JPG photo.|تعذّر فتح الصورة. جرّب صورة JPG.
La caméra est occupée. Fermez les autres applications qui l’utilisent.|Camera in use. Close other apps using it.|الكاميرا مشغولة. أغلق التطبيقات الأخرى التي تستخدمها.
Aucun plat avec un tarif confirmé dans ce budget.|No dishes with a confirmed price in this budget.|لا يوجد طبق بسعر مؤكد ضمن هذه الميزانية.
Je ne trouve pas cette information dans le guide. Merci de vérifier auprès de la réception.|I couldn't find that in the guide. Please check with reception.|لم أجد هذه المعلومة في الدليل. يرجى التأكد مع الاستقبال.
Précédent|Previous|السابق
Suivant|Next|التالي
Visite 360°|360° tour|جولة ٣٦٠°
Vue partielle · Faites glisser pour explorer|Partial view · Drag to explore|مشهد جزئي · اسحب للاستكشاف
Vue 360° · Faites glisser pour regarder autour de vous|360° view · Drag to look around|مشهد ٣٦٠° · اسحب للنظر حولك
Mode panorama · 3D indisponible|Panorama · 3D unavailable|عرض بانورامي · العرض المجسم غير متاح
Recentrer|Reset view|إعادة توسيط
Photo indisponible|Photo unavailable|الصورة غير متاحة
Ma chambre|My room|غرفتي
Hôtel|Hotel|الفندق
Contacts|Contacts|الأرقام
Restaurant|Restaurant|المطعم
Minibar|Minibar|الميني بار
Caméra AR|AR camera|كاميرا الواقع المعزز
Concierge|Concierge|المساعد
Concierge IA|AI concierge|المساعد الذكي
Service en chambre|Room service|خدمة الغرف
La réception confirmera votre demande et le tarif éventuel.|Reception will confirm your request and any charges.|سيؤكد الاستقبال طلبك وأي رسوم إضافية.
Choisir une prestation|Select a service|اختر خدمة
Prestation|Service|الخدمة
Envoyer la demande|Send request|إرسال الطلب
Ménage|Housekeeping|تنظيف الغرفة
Serviettes|Towels|المناشف
Réception|Reception|الاستقبال
Room service|Room service|خدمة الغرف
Spa|Spa|السبا
Rechercher|Search|بحث
Que cherchez-vous ?|What are you looking for?|عمّ تبحث؟
Aucun résultat|No results|لا توجد نتائج
Voir les tarifs →|View prices →|عرض الأسعار ←
Voir|View|عرض
Fermer|Close|إغلاق
Envoyer|Send|إرسال
Votre question|Your question|سؤالك
Où est la télécommande ?|Where is the remote?|أين جهاز التحكم؟
Win el télécommande ?|Where is the remote?|أين جهاز التحكم؟
Bienvenue ! Comment puis-je vous aider ?|Welcome! How can I help?|أهلاً بك! كيف أساعدك؟
Prix du minibar|Minibar prices|أسعار الميني بار
Horaires du petit-déjeuner|Breakfast hours|موعد الإفطار
Propose un menu|Suggest a meal|اقترح وجبة
Activités à Tunis|Things to do in Tunis|أنشطة في تونس
Recherche dans votre guide…|Searching your guide…|جار البحث في دليل الغرفة…
Recherche locale dans le guide|Searching the room guide|البحث في دليل الغرفة
Ouvrir la rubrique|Open section|فتح القسم
Ouvrir le menu|Open menu|فتح قائمة الطعام
Voir en 3D|View in 3D|عرض ثلاثي الأبعاد
Fermer la 3D|Close 3D|إغلاق العرض
3D indisponible|3D unavailable|العرض غير متاح
Depuis le téléphone de la chambre|From your room phone|من هاتف الغرفة
Petit-déjeuner|Breakfast|الإفطار
Horaires du restaurant|Restaurant hours|مواعيد المطعم
Tenue au restaurant|Restaurant dress code|اللباس المطلوب في المطعم
Menu du restaurant|Restaurant menu|قائمة المطعم
Activités avec l’hôtel|Hotel activities|أنشطة الفندق
Idées de sorties à Tunis|Things to do in Tunis|اقتراحات لجولات في تونس
Suggestions du menu|Menu suggestions|اقتراحات من القائمة
Transport et réservation à confirmer avec la réception.|Check transport and reservations with reception.|تأكد من النقل والحجز مع الاستقبال.
À confirmer auprès de la réception.|Please check with reception.|يرجى التأكد مع الاستقبال.
Balade dans la médina de Tunis|Walk through the Tunis medina|جولة في المدينة العتيقة بتونس
Découverte de Sidi Bou Saïd|Explore Sidi Bou Said|زيارة سيدي بو سعيد
Visite des sites de Carthage|Visit the sites of Carthage|زيارة مواقع قرطاج الأثرية
Eau Safia|Safia water|ماء صافية
Fruit Sec|Mixed nuts|مكسرات
Coca Cola|Coca-Cola|كوكا كولا
Vue principale|Main view|نظرة عامة
Téléphone|Phone|الهاتف
Porte-bagages|Luggage rack|حامل الحقائب
Climatisation|Air conditioning|التكييف
Salon|Lounge|الجلوس
Balcon|Balcony|الشرفة
Accès au balcon|Balcony access|مدخل الشرفة
Vue sur mer|Sea view|إطلالة على البحر
Meuble TV|TV cabinet|خزانة التلفاز
Télécommande|Remote control|جهاز التحكم
Coffre-fort|Safe|الخزنة
Bouilloire|Kettle|الغلاية
Café|Coffee|القهوة
Machine à café|Coffee machine|آلة القهوة
Tasses|Cups|الأكواب
Thermostat|Thermostat|منظم الحرارة
Thermostat Siemens|Siemens thermostat|منظم حرارة سيمنس
Douche|Shower|الدش
Douchette|Hand shower|الدش اليدوي
Produits de douche|Toiletries|مستلزمات الاستحمام
Mitigeur|Mixer tap|خلاط المياه
Dressing|Closet|غرفة الملابس
Cintres|Hangers|علاقات الملابس
Chaînes TV|TV channels|القنوات
Télécommande TV|TV remote|جهاز التحكم بالتلفاز
Guide des chaînes|Channel guide|دليل القنوات
Téléphone du bureau|Desk phone|هاتف المكتب
Guide papier|Printed guide|الدليل الورقي
Panorama|Panorama|مشهد بانورامي
Télévision|TV|التلفاز
Lit|Bed|السرير
Lavabo|Sink|المغسلة
Miroir grossissant|Magnifying mirror|مرآة مكبرة
Bureau|Desk|المكتب
Prise électrique|Power socket|مقبس كهربائي
Coin thé|Tea station|ركن الشاي
Tasses et sachets|Cups and tea bags|الأكواب وأكياس الشاي
Canapé|Sofa|الأريكة
Téléphone de chevet|Bedside phone|هاتف بجانب السرير
Depuis le balcon|From the balcony|من الشرفة
Salle de bain|Bathroom|الحمام
Penderie|Wardrobe|خزانة الملابس
Espace de travail|Workspace|مكان العمل
Côté fenêtre|Window side|جانب النافذة
Baie vitrée|Sliding window|الباب الزجاجي
Mur de la chambre|Room wall|جدار الغرفة
Entrée|Entrance|المدخل
Miroir|Mirror|المرآة
Dépliant du restaurant|Restaurant leaflet|نشرة المطعم
Brochure rouge|Red brochure|الكتيب الأحمر
Dépliant beige|Beige leaflet|المطوية البيج
Livre vert|Green book|الكتاب الأخضر
Magazine|Magazine|المجلة
Vase|Vase|المزهرية
Carte QR|QR card|بطاقة الرمز
Guide TV|TV guide|دليل التلفاز
Verres|Glasses|الكؤوس
Décapsuleur|Bottle opener|فتاحة الزجاجات
Boîte à mouchoirs|Tissue box|علبة المناديل
Sachets|Tea bags|أكياس الشاي
Table basse|Coffee table|طاولة القهوة
Fiche du téléphone|Phone directory|دليل الهاتف
Lanterne|Lantern|الفانوس
Voir la photo|View photo|عرض الصورة
Trouver un objet|Find an item|ابحث عن غرض
Tous les repères|All items|كل العناصر
Photo|Photo|صورة
Reprendre|Resume|متابعة
Figer la vue|Freeze view|تجميد الصورة
Relancer le direct|Restart camera|تشغيل الكاميرا مجددًا
Cadrez un équipement pour voir sa notice. L’image reste sur votre appareil.|Point at an item to see its instructions. Images stay on your device.|وجّه الكاميرا نحو الغرض لرؤية تعليماته. تبقى الصور على جهازك.
Autorisez la caméra pour commencer.|Allow camera access to begin.|اسمح بالوصول للكاميرا للبدء.
Le direct nécessite HTTPS ou un accès local sur ce PC. Prenez une photo de la zone à identifier.|Live video requires HTTPS or local access on this PC. Take a photo instead.|يتطلب البث المباشر اتصال HTTPS أو دخولاً محلياً على الحاسوب. التقط صورة للمكان.
Position estimée à partir des vues de référence.|Position estimated from reference photos.|الموقع تقديري حسب الصور المرجعية.
Cadrez un objet avec son environnement. Gardez le téléphone stable.|Frame an item and its surroundings. Hold your phone steady.|وجّه الكاميرا نحو الغرض ومحيطه وثبّت الهاتف.
Autorisez la caméra dans les paramètres du site puis relancez le direct.|Allow camera access in site settings and restart the camera.|اسمح بالكاميرا في إعدادات الموقع ثم أعد تشغيلها.
Envoi…|Sending…|جار الإرسال…
Demande reçue|Request received|تم استلام الطلب
Envoi non confirmé. Contactez la réception.|Request not confirmed. Please contact reception.|لم يتم تأكيد الطلب. يرجى الاتصال بالاستقبال.
Guide indisponible. Contactez la réception.|Guide unavailable. Contact reception.|الدليل غير متاح. اتصل بالاستقبال.`
 for(const row of rows.split('\n')){const [fr,en,ar]=row.split('|');table.set(fr,{en,ar})}
 const key='roomlens.lang'+location.pathname
 let lang='fr'
 function translate(s){
  if(lang==='fr'||!s)return s
  const value=s.trim()
  if(table.has(value))return s.replace(value,table.get(value)[lang])
  if(s.includes('\n'))return s.split('\n').map(translate).join('\n')
  if(s.includes(' · '))return s.split(' · ').map(translate).join(' · ')
  if(s.includes(' : '))return s.split(' : ').map(translate).join(' : ')
  return s.replace(/^Vue 360° (\d+)$/,lang==='ar'?'مشهد ٣٦٠° $1':'360° view $1')
   .replace(/^Repère (\d+)$/,lang==='ar'?'علامة $1':'Marker $1')
   .replace(/^(\d+) éléments repérés$/,lang==='ar'?'تم تحديد $1 عناصر':'$1 items found')
   .replace(/^À confirmer auprès de la réception au (\d+)\.$/,lang==='ar'?'يرجى التأكد مع الاستقبال على الرقم $1.':'Please check with reception on $1.')
   .replace(/^(Eau Safia|Coca Cola|Fruit Sec)(?= \d)/,x=>table.get(x)[lang])
 }
 function addTranslations(entries){
  for(const row of (entries||'').split('\n')){
   const [fr,en,ar]=row.split('|').map(v=>v.trim())
   if(fr&&en&&ar&&!table.has(fr))table.set(fr,{en,ar})
  }
 }
 function apply(node){
  if(node.nodeType===3){
   if(node.parentElement?.closest('script,style,.user,#welcome,#language'))return
   const value=translate(node.data)
   if(value!==node.data)node.data=value
  }else if(node.nodeType===1){
   for(const a of ['placeholder','aria-label','alt','label'])if(node.hasAttribute(a)){
    const old=node.getAttribute(a),next=translate(old)
    if(next!==old)node.setAttribute(a,next)
   }
   node.childNodes.forEach(apply)
  }
 }
 function start(load){
  const welcome=document.getElementById('welcome'),main=document.querySelector('main'),select=document.getElementById('language')
  function choose(code){
   if(!['fr','en','ar'].includes(code))return
   lang=code;select.value=code
   try{sessionStorage.setItem(key,lang)}catch{}
   document.documentElement.lang=lang
   document.documentElement.dir=lang==='ar'?'rtl':'ltr'
   welcome.hidden=true;main.hidden=false
   if(lang!=='fr'){
    apply(document.body)
    new MutationObserver(records=>{
     for(const r of records)if(r.type==='childList')r.addedNodes.forEach(apply);else apply(r.target)
    }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','alt','label','placeholder']})
   }
   load()
  }
  select.onchange=()=>{try{sessionStorage.setItem(key,select.value)}catch{location.hash='lang='+select.value}location.reload()}
  for(const b of welcome.querySelectorAll('button'))b.onclick=()=>choose(b.lang)
  try{choose(sessionStorage.getItem(key))}catch{choose(location.hash.slice(6))}
 }
 return {start,translate,addTranslations}
})()
