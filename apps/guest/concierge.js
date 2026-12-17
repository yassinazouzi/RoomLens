function installConcierge(m,open,tab){
 const dialog=$('assistant'),history=$('conversation')
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/remote control|remote|telecommande|ريموت|تليكوموند/g,'telecommande')
  .replace(/air conditioning|thermostat|climatisation|clim\b|مكيف|كليم/g,'climatisation')
  .replace(/mini[ -]?bar|ميني بار/g,'minibar')
  .replace(/coffre[ -]?fort|safe\b|خزنة/g,'coffre')
  .replace(/balcony|بلكون/g,'balcon').replace(/coffee|9ahwa|قهوة/g,'cafe')
  .replace(/shower|دوش/g,'douche').replace(/kettle/g,'bouilloire')
  .replace(/\bphone\b|تلفون/g,'telephone').replace(/wifi|wi-fi/g,'wifi')
 const words=s=>normalize(s).match(/[\p{L}\d]+/gu)?.filter(w=>w.length>=3&&!['win','fin','est','une','les','des','dans','avec','pour','vous','quel','quelle','comment','trouve','where','the','وين','فيه','mes','mon','chambre','prix','combien','tarif','coute','prix','hotel'].includes(w))||[]
 const docs=[]
 m.views.forEach((v,i)=>v.pins.forEach((p,j)=>docs.push({title:p.name,body:p.note,go:()=>open(i,j),caption:'Voir · '+v.title})))
 for(const [key,title] of Object.entries({guide:'Guide',menu:'Restaurant menu repas',bar:'Minibar'})){
  if(m[key]?.trim())docs.push({title,body:m[key],go:()=>tab(key),caption:'Ouvrir la rubrique'})
 }
 // Local TF-IDF index, fitted only to this published room.
 const counts=new Map()
 for(const d of docs){
  d.labels=words(d.title)
  d.tokens=new Set([...d.labels,...words(d.body)])
  for(const t of d.tokens)counts.set(t,(counts.get(t)||0)+1)
 }
 function line(text,cls=''){
  const p=document.createElement('p');p.className=cls;p.textContent=text;history.append(p)
  history.scrollTop=history.scrollHeight
  return p
 }
 function reply(q){
  if(!q.trim())return
  line(q,'user')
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
   line('Je ne trouve pas cette information dans le guide. Merci de vérifier auprès de la réception.')
   return
  }
  const p=line(best.title+'\n'+best.body)
  const b=document.createElement('button');b.textContent=best.caption
  b.onclick=()=>{dialog.close();best.go()}
  p.append(document.createElement('br'),b);history.scrollTop=history.scrollHeight
 }
 $('help').onclick=()=>dialog.showModal()
 for(const q of ['Win el télécommande ?','Climatisation','Prix du minibar'])button('suggest',q,()=>reply(q))
 $('ask').onsubmit=e=>{e.preventDefault();reply($('question').value);$('question').value=''}
}

