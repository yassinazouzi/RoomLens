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
 $('rooms').replaceChildren(...data.map((r,i)=>new Option([r.name,r.category,r.floor&&"Étage "+r.floor].filter(Boolean).join(" · "),i,false,r===model)))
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
  if(target.panorama&&img.width!==img.height*2){img.close();alert('Cette vue nécessite un panorama 360° au format 2:1.');return}
  const canvas=document.createElement('canvas'),ratio=Math.min(1,1600/Math.max(img.width,img.height))
  canvas.width=img.width*ratio;canvas.height=img.height*ratio
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
  if(room!==target||guest)return
  if(!confirm('Remplacer la vue de la chambre '+model.name+' ? Les repères seront conservés et pourront être déplacés.'))return
  const old=room.image; $('strip').source=null
  room.image=canvas.toDataURL('image/jpeg',.8)
  if(!save()){room.image=old;alert('Photo trop volumineuse pour le stockage local.')}
  adding=false;draw();window.scanRoom?.(true)
 }catch{alert('Photo illisible. Choisissez une image JPG, PNG ou WebP.')}
}
draw()
if(window.workspace){
 $('status').textContent='Serveur local'
 if(!workspace.revision)save()
}
if(window.workspace && typeof RoomVision!=='undefined'){
 const detect=document.createElement('button'),undo=document.createElement('button')
 const batch=document.createElement('button')
 detect.textContent='Placement auto · Photo'
 batch.textContent='Toute la chambre'
 batch.title='Placer les équipements sur toutes les photos'
 for(const el of [detect,batch,undo])el.className='edit'

 undo.textContent='Annuler la détection';undo.hidden=true
 const report=document.createElement('p')
 report.className='edit';report.setAttribute('role','status')
 $('upload').after(detect,batch,undo)
 $('upload').parentElement.after(report)
 let bank,version=0,previous
 const examples=structuredClone(suite.views)
 async function build(examples){
  const refs=[]
  for(const view of examples){
   const img=new Image();img.src=view.image
   try{await img.decode()}catch{continue}
   const w=img.naturalWidth,h=img.naturalHeight,k=7/Math.max(w,h)
   const pts=RoomVision.features(img,w,h)
   for(const p of view.pins){
    if(/minibar/i.test(p.name)||!p.name.trim())continue
    const x=p.x*w*k,y=p.y*h*k
    const keys=pts.filter(q=>Math.hypot(q.x-x,q.y-y)<95).slice(0,50)
    if(keys.length>=9)refs.push({name:p.name,x,y,keys})
   }
  }
  return refs
 }

 const keyOf=name=>name.toLowerCase().trim().replace(/[- ]/g,'')
 const pause=()=>new Promise(resolve=>setTimeout(resolve,0))
 async function scan(replace=false,all=false){
  const current=++version,owner=model,start=room
  const jobs=(all?views():[room]).map(view=>({view,src:view.image}))
  const valid=()=>current===version&&model===owner&&!guest&&room===start&&jobs.every(j=>j.src===j.view.image)
  detect.disabled=batch.disabled=undo.disabled=true
  report.textContent='Préparation des références visuelles…'
  try{
   const own=owner.calibration==='custom'
   const refs=own?await build(views().filter(v=>v!==start||all).map(v=>({...v,pins:v.pins.filter(p=>!p.automatic)}))):await (bank??=build(examples))
   const film=own?[]:await fetch('/placement-refs?hotel='+encodeURIComponent(workspace.id)).then(r=>r.ok?r.json():[]).catch(()=>[])
   const changes=[]
   let vision=await import('/objects.js').catch(()=>null)
   let skipped=0
   for(const [i,{view,src}] of jobs.entries()){
    if(!valid())return
    report.textContent='Analyse · '+(i+1)+' / '+jobs.length+' · '+view.title
    await pause()
    const img=new Image();img.src=src
    try{await img.decode()}catch{skipped++;continue}
    if(!valid())return
    const w=img.naturalWidth,h=img.naturalHeight
    const matches=!own&&examples.find(v=>v.image===src)
    const candidates=(matches?.pins||[]).map(p=>({...p,score:1000}))
    for(const group of [refs,film]){
     if(!group.length)continue
     for(const hit of RoomVision.detect(img,w,h,group)){
      if(hit.score<9)continue
      candidates.push({...hit,x:100*hit.x/w,y:100*hit.y/h})
     }
    }
    if(vision)try{
     candidates.push(...await vision.recognize(img))
    }catch(error){console.warn('Détection générique indisponible',error);vision=null}
    changes.push({view,candidates:candidates.sort((a,b)=>b.score-a.score)})
   }
   if(!valid())return
   const added=[],moved=[]
   for(const {view,candidates} of changes){
    const seen=new Set()
    for(const hit of candidates){
     const {name,x,y}=hit,key=keyOf(name)
     if(seen.has(key))continue
     seen.add(key)
     const existing=view.pins.find(p=>keyOf(p.name)===key)
     if(existing&&!replace)continue
     if(view.pins.some(p=>p!==existing&&Math.hypot(p.x-x,p.y-y)<4))continue
     if(existing){
      moved.push({p:existing,x:existing.x,y:existing.y})
      Object.assign(existing,{x,y})
     }else{
      const p={name,x,y,note:hit.note||'Repéré sur la vue « '+view.title+' ».',automatic:true}
      if(hit.source)p.source=hit.source
      if(hit.target&&views().some(v=>v.title===hit.target))p.target=hit.target
      view.pins.push(p);added.push({view,p})
     }
    }
   }
   const n=added.length+moved.length
   if(n){
    previous={owner,added,moved}
    const first=added.find(a=>a.view===room)
    if(first)index=room.pins.indexOf(first.p)
    adding=false;save();draw();undo.hidden=false
   }
   report.textContent=(n?added.length+' ajout(s) · '+moved.length+' déplacement(s) · Vérifiez les positions avant publication.':'Aucun nouveau repère fiable.')+(vision?'':' · Modèle générique indisponible')+(skipped?' Photos illisibles · '+skipped:'')
  }catch{if(valid())report.textContent='Analyse interrompue. Vérifiez les références et les photos.';bank=null}
  finally{if(current===version)detect.disabled=batch.disabled=undo.disabled=false}
 }
 undo.onclick=()=>{
  if(previous?.owner!==model)return
  for(const {view,p} of previous.added)view.pins=view.pins.filter(item=>item!==p)
  for(const {p,x,y} of previous.moved)Object.assign(p,{x,y})
  previous=null;index=0;save();draw();undo.hidden=true;report.textContent='Placement annulé.'
 }
 detect.onclick=()=>scan()
 batch.onclick=()=>scan(false,true)
 window.scanRoom=scan
 let lastRoom=room,lastImage=room.image
 window.checkScan=()=>{
  if(lastRoom!==room||lastImage!==room.image||guest){
   if(previous?.owner!==model||lastRoom===room&&lastImage!==room.image)previous=null
   lastRoom=room;lastImage=room.image;version++
   detect.disabled=batch.disabled=undo.disabled=false
   report.textContent='';undo.hidden=!previous
  }
 }
}
if(window.workspace){
 const input=document.createElement('input'),add=document.createElement('button'),message=document.createElement('small')
 input.type='file';input.accept='image/jpeg,image/png,image/webp';input.hidden=true
 add.textContent='Importer une vue 360°';add.id='add360';input.id='file360'
 message.setAttribute('role','status')
 $('upload').parentElement.append(add,input,message)
 add.onclick=()=>input.click()
 input.onchange=async()=>{
  const file=input.files[0],owner=model
  if(!file)return
  input.value='';add.disabled=true
  let image
  try{
   image=await createImageBitmap(file)
   if(image.width!==2*image.height)throw Error('Choisissez un panorama 360° équirectangulaire au format 2:1.')
   const canvas=document.createElement('canvas')
   canvas.width=Math.min(image.width,3072);canvas.height=canvas.width/2
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
   if(model!==owner||guest)return
   const title='Vue 360° '+(views().filter(v=>v.panorama).length+1)
   const view={title,image:canvas.toDataURL('image/jpeg',.86),pins:[],panorama:true}
   if(JSON.stringify([...views(),view]).length>7950000)throw Error('Chambre trop volumineuse. Réduisez la résolution du panorama.')
   owner.views.push(view);$('strip').source=null
   save();go(views().length-1)
   message.textContent='Ajoutez des repères, puis publiez le guide pour explorer la vue 360°.'
  }catch(e){message.textContent=e.message}
  finally{image?.close();add.disabled=false}
 }
}
