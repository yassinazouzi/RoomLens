function installConcierge(m,open,tab,hotel){
 const dialog=$('assistant'),history=$('conversation')
 const config=m.concierge||{}
 if(config.mode==='off'){$('help').hidden=true;return}
 $('help').textContent=config.mode==='ai'?'Concierge IA':'Concierge'
 dialog.querySelector('h2').textContent=$('help').textContent
 dialog.querySelector('p').textContent=config.welcome||'Bienvenue ! Comment puis-je vous aider ?'
 const faq=(config.faq||'').split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(([q,a])=>q&&a)
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/remote control|remote|telecommande|ريموت|تليكوموند/g,'telecommande')
  .replace(/air conditioning|thermostat|climatisation|clim\b|مكيف|كليم/g,'climatisation')
  .replace(/mini[ -]?bar|ميني بار/g,'minibar')
  .replace(/coffre[ -]?fort|safe\b|خزنة/g,'coffre')
  .replace(/balcony|بلكون/g,'balcon').replace(/coffee|9ahwa|قهوة/g,'cafe')
  .replace(/shower|دوش/g,'douche').replace(/kettle/g,'bouilloire')
  .replace(/\bphone\b|تلفون/g,'telephone').replace(/wifi|wi-fi/g,'wifi')
  .replace(/breakfast|ftour|فطور/g,'petit dejeuner').replace(/pool|piscina|مسبح/g,'piscine')
  .replace(/restaurant|مطعم|resto/g,'restaurant').replace(/towels?|servietta|مناشف/g,'serviettes')
  .replace(/water|ماء|ma2/g,'eau').replace(/check[ -]?out|مغادرة/g,'depart')
 const words=s=>normalize(s).match(/[\p{L}\d]+/gu)?.filter(w=>w.length>=3&&!['win','fin','est','une','les','des','dans','avec','pour','vous','quel','quelle','comment','trouve','where','the','وين','فيه','mes','mon','chambre','prix','combien','tarif','coute','prix','hotel'].includes(w))||[]
 const docs=faq.map(([title,body])=>({title,body}))
 m.views.forEach((v,i)=>v.pins.forEach((p,j)=>docs.push({title:p.name,body:p.note,go:()=>open(i,j),caption:'Voir · '+v.title})))
 for(const [key,title] of Object.entries({guide:'Guide',menu:'Restaurant menu repas',bar:'Minibar'})){
  if(m[key]?.trim())docs.push({title,body:m[key],go:()=>tab(key),caption:'Ouvrir la rubrique'})
 }
 // Local TF-IDF index, fitted only to this published room.
 const counts=new Map()
 for(const d of docs){
  d.labels=words(d.title+" "+guestLocale.translate(d.title))
  d.tokens=new Set([...d.labels,...words(d.body)])
  for(const t of d.tokens)counts.set(t,(counts.get(t)||0)+1)
 }
 function line(text,cls=''){
  const p=document.createElement('p');p.className=cls;p.textContent=text;history.append(p)
  history.scrollTop=history.scrollHeight
  return p
 }
 let previous
 function link(p,best){
  if(!best?.go)return
  const b=document.createElement('button');b.textContent=best.caption
  b.onclick=()=>{dialog.close();best.go()}
  p.append(document.createElement('br'),b);history.scrollTop=history.scrollHeight
 }
 async function reply(q){
  if(dialog.dataset.busy)return
  if(!q.trim())return
  line(q,'user')
  if(previous&&/^(et )?(la photo|photo|voir|montre[ -]moi|show me|warini|وريني)[ ?.]*$/i.test(q.trim())&&previous.go){
   dialog.close();previous.go();return
  }
  if(previous&&/^(et )?(le prix|combien|prix|how much|9adech|b9adech|قداش)[ ?.]*$/i.test(q.trim()))q+=' '+previous.title
  const exact=faq.find(([title])=>normalize(title)===normalize(q.trim()))
  if(exact){previous={title:exact[0]};return line(exact[1])}
  const direct=hotel.answer(q)
  if(direct){
   previous=direct
   const p=line(direct.title+'\n'+direct.body)
   link(p,direct);return
  }
  const known=docs.find(d=>d.go&&normalize(q).includes(normalize(d.title))&&d.title.length>3)
  if(config.mode==='ai'&&!known&&!docs.some(d=>d.labels.some(t=>words(q).includes(t)))){
   dialog.dataset.busy='1'
   const status=line('Recherche dans votre guide…')
   try{
    const res=await fetch(location.pathname+'/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q}),signal:AbortSignal.timeout(16000)})
    const {answer}=await res.json()
    if(answer){
     previous=docs.find(d=>d.body&&answer.endsWith(d.body))||{title:answer.split('\n')[0]}
     status.textContent=answer;link(status,previous);return
    }
   }catch{}finally{delete dialog.dataset.busy}
   status.textContent='Recherche locale dans le guide'
  }
  const text=normalize(q),terms=[...new Set(words(q))]
  const cost=/prix|tarif|combien|coute|price|9adech|b9adech|قداش|سعر/.test(text)
  let best,score=0
  for(const d of docs){
   let s=0
   for(const t of terms)if(d.tokens.has(t))s+=(d.labels.includes(t)?5:1)*(1+Math.log((docs.length+1)/(counts.get(t)+1)))
   if(s>score){best=d;score=s}
  }
  if(cost||/horaire|heure|hours|ouvre|ferme/.test(text)){
   const key=/minibar/.test(text)?'bar':/restaurant|menu|repas/.test(text)?'menu':'guide'
   const entry=docs.find(d=>d.body===m[key])
   best=entry&&terms.some(t=>entry.tokens.has(t))?entry:null
   if(cost&&best&&!/\d/.test(best.body))best=null
  }
  if(!best?.body.trim()){
   line('Je ne trouve pas cette information dans le guide. '+(config.contact||'Merci de vérifier auprès de la réception.'))
   return
  }
  previous=best
  const p=line(best.title+'\n'+best.body)
  link(p,best)
 }
 $('help').onclick=()=>{dialog.show();window.scrollTo(0,0);$('question').focus()}
 dialog.onkeydown=e=>{if(e.key==='Escape')dialog.close()}
 for(const q of [...faq.map(([q])=>q),'Win el télécommande ?','Climatisation','Prix du minibar','Contacts','Horaires du petit-déjeuner','Propose un menu','Activités à Tunis'].slice(0,9))button('suggest',q,()=>reply(q))
 $('ask').onsubmit=e=>{e.preventDefault();if(dialog.dataset.busy)return;reply($('question').value);$('question').value=''}
}

