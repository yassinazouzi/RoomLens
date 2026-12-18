function hotelInfo(m,tab){
 const lines=s=>(s||'').split('\n').map(x=>x.trim()).filter(Boolean)
 const reception=lines(m.contacts).find(l=>/r[eé]ception/i.test(l))
 const ask='À confirmer auprès de la réception'+(reception?.match(/\d+/)?.[0]?' au '+reception.match(/\d+/)[0]:'')+'.'
 const guideLine=re=>lines(m.guide).find(line=>re.test(line))
 const groups={
  contacts:['Téléphone',m.contacts||ask],
  bar:['Minibar',m.bar||ask],
  breakfast:['Petit-déjeuner',m.breakfast||guideLine(/petit.d[eé]j|pdj|breakfast/i)||ask],
  hours:['Horaires du restaurant',m.hours||guideLine(/restaurant.*[0-9]/i)||ask],
  dress:['Tenue au restaurant',m.dress||guideLine(/dress.code|tenue/i)||ask],
  menu:['Menu du restaurant',m.menu||ask],
  activities:['Activités avec l’hôtel',m.activities||ask],
  outings:['Idées de sorties à Tunis',m.outings||ask],
  guide:[m.hotel,m.guide||ask]
 }
 const restaurant=['breakfast','hours','dress','menu']
 const info=['guide','breakfast','hours','dress','activities','outings','contacts']
 const kind=name=>/mini[ -]?bar|meuble tv/i.test(name)?'bar':/t[eé]l[eé]phone/i.test(name)?'contacts':/brochure|d[eé]pliant|guide papier|livre vert|magazine|carte qr/i.test(name)?'restaurant':''
 function render(root,keys){
  for(const k of keys){
   const [title,body]=groups[k]
   const box=document.createElement('div'),head=document.createElement('strong')
   box.className='hotelBlock';head.textContent=title;box.append(head)
   if(k==='contacts'&&m.contacts){
    const hint=document.createElement('small');hint.textContent='Depuis le téléphone de la chambre';box.append(hint)
   }
   for(const line of lines(body)){
    const row=document.createElement('div'),left=document.createElement('span')
    const pair=k==='contacts'?line.match(/^(.+?)\s*[:·–-]?\s*(\d{2,8})$/):['menu','bar'].includes(k)?line.match(/^(.+?)\s*[:·–-]?\s*(\d+(?:[.,]\d+)?\s*(?:DT|TND|د\.ت))$/i):null
    left.textContent=pair?pair[1]:line;row.append(left)
    if(pair){
     const price=document.createElement('strong');price.textContent=pair[2];row.append(price)
    }
    box.append(row)
   }
   if(k==='menu'&&m.menu&&root.id!=='text'){
    const link=document.createElement('button');link.textContent='Ouvrir le menu'
    link.onclick=()=>{const d=root.closest('dialog');if(d?.open)d.close();tab('menu')}
    box.append(link)
   }
   root.append(box)
  }
 }
 function object(root,name){
  const k=kind(name)
  if(k)render(root,k==='restaurant'?restaurant:[k])
 }
 function answer(text){
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  const q=normalize(text)
  const reply=(k,go='guide')=>({title:groups[k][0],body:groups[k][1],go:()=>tab(go),caption:'Voir · '+(go==='guide'?'Hôtel':groups[go][0])})
  if(/dress ?code|tenue|habill|nelbes|نلبس|لباس/.test(q))return reply('dress')
  if(/petit[ -]?dej|pdj|breakfast|ftour|فطور/.test(q))return reply('breakfast')
  if(/horaire|heure|wa9t|وقت|hours|ouvre|ferme/.test(q)&&/resto|restaurant|diner|dejeuner|مطعم/.test(q))return reply('hours')
  if(/information|services de l.hotel|infos?\b|parle.*hotel|hotel services|معلومات/.test(q)&&/hotel|فندق/.test(q)){
   const d=reply('guide')
   d.body=info.filter(k=>m[k]).map(k=>k==='guide'?m[k]:groups[k][0]+'\n'+m[k]).join('\n\n')||ask
   return d
  }
  if(/contact|annuaire|poste|numero|appeler|call|reception|room service|رقم|نتصل|نكلم|nkallem|nkalem|tel\b|phone|telephone|spa\b/.test(q)&&!/^((win|where|ou|وين)\b)/.test(q)){
   const doc=reply('contacts','contacts')
   const service=/room service|خدمة الغرف/.test(q)?'room service':/spa\b|سبا/.test(q)?'spa':/reception|استقبال/.test(q)?'reception':''
   const match=service&&lines(m.contacts).find(l=>normalize(l).includes(service))
   if(match)doc.body=match+' · Depuis le téléphone de la chambre.'
   return doc
  }
  if(/activite|a faire|activity|activities|sortie|visiter|excursion|que faire|quoi faire|chn[ou]a na3m|شنوة نعمل|انشطة|what to do/.test(q)){
   const d=reply('activities')
   if(m.outings)d.body+='\n\n'+groups.outings[0]+'\n'+m.outings+'\nTransport et réservation à confirmer avec la réception.'
   return d
  }
  if(/prix|price|tarif|combien|9adech|قداش/.test(q)){
   const item=lines(m.bar).find(l=>normalize(l).split(/[^a-z]+/).some(t=>t.length>=3&&q.split(/[^a-z]+/).includes(t)))
   if(item&&/\d/.test(item))return {...reply('bar','bar'),body:item}
  }
  if(/menu|repas|manger|makla|nek[lo]|plats?|resto|restaurant|diner|ناكل|مطعم|eat|lunch|dinner/.test(q)){
   const d=reply('menu',m.menu?'menu':'guide')
   if(m.menu&&/propos|conseill|suggest|recommand|manger|nek|ناكل|eat|choisir/.test(q)){
    const terms=q.split(/[^a-z0-9]+/).filter(t=>t.length>3)
    const dishes=lines(m.menu)
    const found=dishes.filter(l=>terms.some(t=>normalize(l).includes(t)))
    const budget=q.match(/(\d+(?:[.,]\d+)?)\s*(?:dt|tnd)/)
    let choices=found.length?found:dishes
    if(budget)choices=choices.filter(l=>{
     const price=l.match(/(\d+(?:[.,]\d+)?)\s*(?:DT|TND)/i)
     return price&&Number(price[1].replace(',','.'))<=Number(budget[1].replace(',','.'))
    })
    d.title='Suggestions du menu'
    d.body=choices.length?choices.slice(0,3).join('\n'):'Aucun plat avec un tarif confirmé dans ce budget.'
    if(/allerg|sans |vegan|halal|vegetar/.test(q))d.body='Pour cette demande, vérifiez les ingrédients avec le restaurant. '+ask
   }
   return d
  }
  if(/information|services de l.hotel|infos?\b|parle.*hotel|hotel services|معلومات/.test(q))return reply('guide')
  if(/minibar|mini.bar|ميني بار/.test(q)&&/prix|price|tarif|combien|9adech|قداش|liste|produit/.test(q)&&/\d/.test(m.bar))return reply('bar','bar')
 }
 return {object,kind,render,info,answer}
}
