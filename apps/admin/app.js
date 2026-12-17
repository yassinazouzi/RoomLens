const $=id=>document.getElementById(id)
const key='roomlens.v1'
const data=window.workspace?loadHotel():JSON.parse(localStorage.getItem(key))||[]
if(!data.some(r=>r.fell)){suite.fell=true;data.unshift(suite)}
let model=data.find(r=>r.fell),room=model.views[0],index=0,guest=location.hash==='#visite',adding=false
function views(){return model.views||[model]}
function go(i,j=0){
 const all=views()
 room=all[(i+all.length)%all.length];index=j;adding=false
 $('results').hidden=true;$('search').value=''
 draw()
}
function gallery(){
 const all=views(),i=all.indexOf(room)
 $('identity').textContent=window.workspace?workspace.name+' · '+model.name:model.name
 $('caption').textContent=(i+1)+' / '+all.length+'   ·   '+(room.title||model.name)
 $('photo').alt=room.title||model.name
 $('strip').hidden=$('tour').hidden=all.length===1
 if($('strip').source!==model){
  $('strip').source=model
  $('strip').replaceChildren(...all.map((v,k)=>{
   const btn=document.createElement('button'),img=new Image()
   img.src=v.image||'room.svg';img.alt=''
   btn.append(img,v.title||v.name);btn.onclick=()=>go(k)
   return btn
  }))
 }
 for(const [n,b] of Array.from($('strip').children).entries())b.classList.toggle('chosen',n===i)
 const strip=$('strip'),button=strip.children[i]
 strip.scrollLeft=button.offsetLeft-(strip.clientWidth-button.offsetWidth)/2
 const p=room.pins[index]
 $('info').hidden=!guest||!p
 $('label').textContent=p?.name||'Équipement'
 const dest=all.findIndex(v=>v.title&&v.title===p?.target)
 $('zoom').hidden=dest<0
 $('zoom').textContent='Voir · '+p?.target+' →'
 $('zoom').onclick=()=>go(dest)
}
$('prev').onclick=()=>go(views().indexOf(room)-1)
$('next').onclick=()=>go(views().indexOf(room)+1)
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
$('search').oninput=e=>{
 const q=norm(e.target.value.trim()).replace(/^(win (el |il )?|ou (est |se trouve )?(la |le )?)/,'').replace(/[? ]+$/,'')
 const box=$('results')
 box.hidden=!q;box.replaceChildren()
 if(!q)return
 views().forEach((v,i)=>v.pins.forEach((p,j)=>{
  if(!norm(p.name+' '+(v.title||'')).includes(q))return
  const b=document.createElement('button')
  b.textContent=p.name+' · '+(v.title||model.name)
  b.onclick=()=>go(i,j);box.append(b)
 }))
 if(!box.childElementCount)box.textContent='Aucun équipement trouvé.'
}
document.addEventListener('click',e=>{if(!e.target.closest('#finder'))$('results').hidden=true})
$('search').onfocus=()=>$('search').oninput({target:$('search')})
$('search').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click();if(e.key==='Escape')$('results').hidden=true}
function save(){
 if(window.workspace)return queueSave()
 try{localStorage.setItem(key,JSON.stringify(data));$('status').textContent='Enregistré sur cet appareil';return true}
 catch{$('status').textContent='Stockage plein · modifications non enregistrées';return false}
}
function position(el,p){el.style.left=p.x+'%';el.style.top=p.y+'%'}
function coords(event){
 const r=$('photo').getBoundingClientRect(),limit=v=>Math.max(5,Math.min(95,v*100))
 return {x:limit((event.clientX-r.left)/r.width),y:limit((event.clientY-r.top)/r.height)}
}
function draw(){ window.checkScan?.();gallery()
 document.body.classList.toggle('preview',guest)
 $('heading').textContent=guest?model.name:'Configurateur'
 $('preview').textContent=guest?'Retour à l’éditeur':'Aperçu client'
 $('rooms').replaceChildren(...data.map((r,i)=>new Option(r.name,i,false,r===model)))
 $('photo').src=room.image||'room.svg'
 $('hint').textContent=adding?'Cliquez sur la vue pour placer le repère.':(room.image?'Photo locale':'Illustration')+' · Faites glisser les repères.'
 $('photo').style.cursor=adding?'crosshair':'default'
 $('add').textContent=adding?'Annuler':'＋ Ajouter un repère'
 $('title').textContent=guest?'Dans votre chambre':'Repères ('+room.pins.length+')'
 $('list').replaceChildren()
 document.querySelectorAll('.pin').forEach(el=>el.remove())
 room.pins.forEach((p,i)=>{
  const pin=document.createElement('button'),row=document.createElement('button'),num=document.createElement('b')
  pin.className='pin';pin.textContent=num.textContent=i+1
  row.append(num,document.createElement('span'))
  row.lastChild.textContent=p.name||'Sans nom'
  pin.setAttribute('aria-label',row.lastChild.textContent)
  for(const el of [pin,row]){
   el.classList.toggle('active',i===index)
   el.onclick=()=>{index=i;adding=false;draw()}
  }
  position(pin,p)
  if(!guest)pin.onpointerdown=e=>{
   pin.setPointerCapture(e.pointerId)
   pin.onpointermove=v=>position(pin,coords(v))
   pin.onpointercancel=()=>{position(pin,p);pin.onpointermove=null}
   pin.onpointerup=v=>{
    pin.onpointermove=null
    if(Math.hypot(v.clientX-e.clientX,v.clientY-e.clientY)>3){Object.assign(p,coords(v));save()}
    index=i;draw()
   }
  }
  $('scene').append(pin);$('list').append(row)
 })
 const p=room.pins[index]
 $('fields').hidden=!p
 $('equipment').value=p?.name||''
 $('note').value=p?.note||''
 $('detail').textContent=!p?'Aucun équipement renseigné.':guest?p.note:''
}
$('equipment').oninput=e=>{
 const name=e.target.value
 room.pins[index].name=name
 $('list').children[index].lastChild.textContent=name||'Sans nom'
 save()
}
$('note').oninput=e=>{room.pins[index].note=e.target.value;save()}
$('preview').onclick=()=>{guest=!guest;adding=false;draw()}
$('rooms').onchange=e=>{model=data[e.target.value];go(0)}
$('copy').onclick=()=>{
 const name=prompt('Numéro de la nouvelle chambre')?.trim()
 if(!name)return
 if(data.some(r=>r.name===name))return alert('Cette chambre existe déjà.')
 data.push({...structuredClone(model),name,fell:false,id:crypto.randomUUID()})
 if(!save()){data.pop();return}
 model=data.at(-1);go(0)
}
$('add').onclick=()=>{adding=!adding;draw()}
$('photo').onclick=e=>{
 if(!adding||guest)return
 index=room.pins.push({...coords(e),name:'Nouvel équipement',note:''})-1
 adding=false;save();draw();$('equipment').select()
}
$('remove').onclick=()=>{
 if(!confirm('Supprimer ce repère ?'))return
 room.pins.splice(index,1);index=0;save();draw()
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0],target=room
 if(!file)return
 e.target.value=''
 try{
  const img=await createImageBitmap(file)
  const canvas=document.createElement('canvas'),ratio=Math.min(1,1600/Math.max(img.width,img.height))
  canvas.width=img.width*ratio;canvas.height=img.height*ratio
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
  if(room!==target||guest)return
  if(!confirm('Remplacer la vue de la chambre '+model.name+' ? Les repères seront conservés et pourront être déplacés.'))return
  const old=room.image; $('strip').source=null
  room.image=canvas.toDataURL('image/jpeg',.8)
  if(!save()){room.image=old;alert('Photo trop volumineuse pour le stockage local.')}
  adding=false;draw();window.scanRoom?.()
 }catch{alert('Photo illisible. Choisissez une image JPG, PNG ou WebP.')}
}
draw()
if(window.workspace){
 $('status').textContent='Serveur local'
 if(!workspace.revision)save()
}
if(location.protocol==='http:' && typeof RoomVision!=='undefined'){
 const detect=document.createElement('button'),undo=document.createElement('button')
 detect.textContent='Détecter les équipements'
 undo.textContent='Annuler la détection';undo.hidden=true
 const report=document.createElement('p')
 report.className='edit';report.setAttribute('role','status')
 $('upload').after(detect,undo)
 $('upload').parentElement.after(report)
 let bank,version=0,previous
 const examples=structuredClone(suite.views)
 async function build(){
  const refs=[]
  for(const view of examples){
   const img=new Image();img.src=view.image
   try{await img.decode()}catch{continue}
   const w=img.naturalWidth,h=img.naturalHeight,k=7/Math.max(w,h)
   const pts=RoomVision.features(img,w,h)
   for(const p of view.pins){
    if(/minibar/i.test(p.name))continue
    const x=p.x*w*k,y=p.y*h*k
    const keys=pts.filter(q=>Math.hypot(q.x-x,q.y-y)<95).slice(0,50)
    if(keys.length>=9)refs.push({name:p.name,x,y,keys})
   }
  }
  return refs
 }
 async function scan(){
  const current=++version,target=room,src=room.image
  detect.disabled=true;report.textContent='Analyse locale des équipements…'
  try{
   const img=new Image();img.src=src;await img.decode()
   const refs=await (bank??=build())
   if(current!==version||room!==target||room.image!==src||guest)return
   const hits=RoomVision.detect(img,img.naturalWidth,img.naturalHeight,refs).filter(h=>h.score>=9)
   const added=[]
   for(const hit of hits){
    const x=100*hit.x/img.naturalWidth,y=100*hit.y/img.naturalHeight
    if([...room.pins,...added].some(p=>p.name===hit.name||Math.hypot(p.x-x,p.y-y)<5))continue
    added.push({name:hit.name,x,y,note:'',automatic:true})
   }
   if(!added.length){report.textContent=hits.length?'Les équipements reconnus sont déjà marqués.':'Aucune nouvelle correspondance fiable avec les photos de référence.';return}
   previous={target,added};index=room.pins.length;room.pins.push(...added)
   save();draw();undo.hidden=false
   report.textContent='Repères ajoutés · '+added.map(p=>p.name).join(', ')+'. Vérifiez les positions et complétez les notices.'
  }catch{report.textContent='Photo inaccessible pour la détection.'}
  finally{if(current===version)detect.disabled=false}
 }
 undo.onclick=()=>{
  if(previous?.target!==room)return
  room.pins=room.pins.filter(p=>!previous.added.includes(p))
  index=0;save();draw();undo.hidden=true;report.textContent='Détection annulée.'
 }
 detect.onclick=scan
 window.scanRoom=scan
 let lastRoom=room,lastImage=room.image
 window.checkScan=()=>{
  if(lastRoom!==room||lastImage!==room.image||guest){
   lastRoom=room;lastImage=room.image;version++;detect.disabled=false
   report.textContent='';undo.hidden=true;previous=null
  }
 }
}

