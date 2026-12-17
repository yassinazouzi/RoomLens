function installCamera(views,open,refs=[],guide=false){
 const dialog=$('camera'),canvas=$('feed'),video=$('cameraVideo'),status=$('scanStatus')
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 let stream,timer,epoch=0,selected,last=0,callback,paused=false,misses=0
 const tracking=refs.length?RoomVision.tracker(refs):null
 const pause=$('pause'),again=$('again')
 const say=message=>{if(status.textContent!==message)status.textContent=message}
 function cancelFrame(){
  clearTimeout(timer)
  if(callback!=null)video.cancelVideoFrameCallback?.(callback)
  callback=null
 }
 const targets=new Map()
 for(const [i,v] of views.entries())v.pins.forEach((p,j)=>targets.set(p.marker,{i,j,p}))
 let focusView,visual=refs.length>0
 const hint=dialog.querySelector('p')
 if(visual){
  const mode=document.createElement('button');mode.id='switch'
  const change=()=>{
   focusView.box.hidden=!visual
   mode.textContent=visual?'Utiliser les étiquettes QR':'Tester sans étiquette'
   hint.textContent=visual?'Cadrez en paysage le bureau ou le meuble TV. Les points indiquent les emplacements estimés.':'Visez une étiquette RoomLens.'
  }
  mode.onclick=()=>{
   visual=!visual;selected=null;last=0;misses=0;tracking.reset();$('found').hidden=true;change()
   if(stream){
    ctx.clearRect(0,0,canvas.width,canvas.height)
    if(paused)frame(video,video.videoWidth,video.videoHeight,false)
   }else{canvas.hidden=true;say('Importez une photo ou lancez le direct.')}
  }
  if(!guide)hint.after(mode)
  focusView=RoomVision.focusControl(refs,hint,()=>{
   last=0;misses=0;$('found').hidden=true;say(focusView.hint())
   if(!stream){canvas.hidden=true;say(focusView.hint()+' Sélectionnez une nouvelle photo ou relancez le direct.')}
   else if(video.readyState>=2)frame(video,video.videoWidth,video.videoHeight,false)
  })
  change()
 }
 function locate(source,w,h,width,height,still){
  const hits=focusView.filter(still?RoomVision.detect(source,w,h,refs):tracking.update(source,w,h,performance.now()))
  if(!hits.length){
   misses++
   if(still||Date.now()-last>200){
    say(focusView.hint())
    $('found').hidden=true;selected=null
   }
   return
  }
  last=Date.now();misses=0
  const size=Math.max(14,Math.round(width/26))
  ctx.font='600 '+size+'px system-ui'
  for(const hit of hits){
   const x=hit.x*width/w,y=hit.y*height/h
   const bw=Math.min(width,ctx.measureText(hit.name).width+20)
   const lx=Math.min(width-bw,Math.max(0,x-bw/2))
   const below=(hit.name==='Bouilloire'||y<size*3)&&y<height-size*3
   const ly=Math.max(0,below?y+size*.7:y-size*2.7)
   ctx.fillStyle='#123e33';ctx.fillRect(lx,ly,bw,size*2)
   ctx.fillStyle='#fff';ctx.fillText(hit.name,lx+10,ly+size*1.34,bw-20)
   ctx.fillStyle='#117259';ctx.strokeStyle='white';ctx.lineWidth=3
   ctx.beginPath();ctx.arc(x,y,size/3,0,Math.PI*2);ctx.fill();ctx.stroke()
  }
  say('Position estimée à partir des vues de référence.')
  $('found').hidden=false
  const names=hits.map(hit=>hit.name).join(' · ')
  if($('object').textContent!==names){
   $('object').textContent=names
   const panel=$('instructions')
   panel.replaceChildren()
   for(const hit of hits){
    const pins=views.flatMap(v=>v.pins)
    const item=pins.find(p=>p.name===hit.name)
    const notice=document.createElement('span')
    notice.style.display='block'
    notice.style.marginBottom='6px'
    const title=document.createElement('b')
    title.textContent=hit.name+' · '
    const fallback={'Télécommande':'Sur le meuble TV. Le bouton rouge en haut à gauche allume la télévision.','Bouilloire':'Sur le meuble TV, près des tasses.','Téléphone':'Sur le bureau derrière la tête de lit.'}
    notice.append(title,guide&&item?.note?item.note:fallback[hit.name]||'')
    panel.append(notice)
    if(guide&&hit.name==='Télécommande'){
     const detail=pins.find(p=>p.name==='Télécommande TV')
     if(detail?.note)notice.append(' '+detail.note)
    }
   }
   $('see').hidden=true
  }
 }
 function stop(){
  epoch++;cancelFrame();tracking?.reset()
  last=0;misses=0;paused=false;pause.hidden=true;pause.textContent='Figer la vue'
  again.hidden=false;video.hidden=true
  stream?.getTracks().forEach(t=>t.stop())
  stream=null;video.srcObject=null
  canvas.width=1;canvas.hidden=true
  $('found').hidden=true;selected=null
 }
 function frame(source,w,h,still){
  const scale=Math.min(1,(still?1500:800)/Math.max(w,h))
  const width=Math.round(w*scale),height=Math.round(h*scale)
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  canvas.hidden=false
  // The browser renders live video independently. Only the labels are drawn here.
  if(still||!visual)ctx.drawImage(source,0,0,width,height)
  else ctx.clearRect(0,0,width,height)
  if(visual)return locate(source,w,h,width,height,still)
  const code=jsQR(ctx.getImageData(0,0,width,height).data,width,height,{inversionAttempts:'dontInvert'})
  if(!still)ctx.clearRect(0,0,width,height)
  const target=code&&targets.get(code.data)
  if(!target){
   if(still||Date.now()-last>650){
    status.textContent=code?'Ce code ne correspond à aucun repère de cette chambre.':still?'Aucun repère détecté. Rapprochez-vous du QR et reprenez la photo.':'Visez une étiquette RoomLens.'
    $('found').hidden=true;selected=null
   }
   return
  }
  last=Date.now()
  const l=code.location,pts=[l.topLeftCorner,l.topRightCorner,l.bottomRightCorner,l.bottomLeftCorner]
  ctx.lineWidth=Math.max(3,width/160);ctx.strokeStyle='#56ffce';ctx.fillStyle='#16c39d44'
  ctx.beginPath();for(const pt of pts)ctx.lineTo(pt.x,pt.y)
  ctx.closePath();ctx.fill();ctx.stroke()
  const size=Math.max(14,Math.round(width/27))
  ctx.font='600 '+size+'px system-ui'
  const label=target.p.name.slice(0,32),bw=Math.min(width,ctx.measureText(label).width+24)
  const x=Math.max(0,Math.min(width-bw,(pts[0].x+pts[2].x-bw)/2))
  const y=Math.max(0,Math.min(height-size*2,Math.min(...pts.map(p=>p.y))-size*2-6))
  ctx.fillStyle='#123e33';ctx.fillRect(x,y,bw,size*2);ctx.fillStyle='white'
  ctx.fillText(label,x+12,y+size*1.35,bw-24)
  if(selected!==target){
   if(guide)$('see').hidden=false
   selected=target;status.textContent='Repère détecté'
   $('found').hidden=false;$('object').textContent=target.p.name;$('instructions').textContent=target.p.note
  }
 }
 function schedule(id){
  if(id!==epoch||paused||!stream)return
  let due=0
  function tick(){
   if(id!==epoch||paused||!stream)return
   const now=performance.now()
   if(video.readyState>=2&&now>=due){
    try{frame(video,video.videoWidth,video.videoHeight,false)}
    catch{stop();say('Lecture interrompue. Relancez le direct.');return}
    const cost=performance.now()-now
    // Keep the camera feed smooth while backing off expensive searches in an empty scene.
    const interval=visual?(misses>8?160:misses>2?90:32):90
    due=now+Math.max(interval,Math.min(175,cost*1.5))
   }
   if(video.requestVideoFrameCallback)callback=video.requestVideoFrameCallback(tick)
   else timer=setTimeout(tick,Math.max(16,due-performance.now()))
  }
  tick()
 }
 pause.onclick=async()=>{
  if(!stream||video.readyState<2)return
  const id=epoch
  cancelFrame()
  if(!paused){
   paused=true;video.pause();pause.textContent='Reprendre'
   tracking?.reset()
   frame(video,video.videoWidth,video.videoHeight,false)
  }else{
   paused=false;pause.textContent='Figer la vue'
   try{await video.play();schedule(id)}catch{if(id===epoch)stop()}
  }
 }
 async function start(){
  stop()
  const id=epoch
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
   status.textContent='Le direct nécessite HTTPS ou un accès local sur ce PC. Prenez une photo de la zone à identifier.'
   return
  }
  status.textContent='Autorisez la caméra pour commencer.'
  try{
   const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false})
   if(id!==epoch){s.getTracks().forEach(t=>t.stop());return}
   stream=s;video.srcObject=s;video.hidden=false;await video.play()
   if(id!==epoch)return
   pause.hidden=false;again.hidden=true
   s.getVideoTracks()[0]?.addEventListener('ended',()=>{if(id===epoch){stop();say('Caméra interrompue. Relancez le direct.')}})
   schedule(id)
  }catch(error){if(id===epoch){
   stop()
   status.textContent=error.name==='NotAllowedError'?'Autorisez la caméra dans les paramètres du site puis relancez le direct.':error.name==='NotReadableError'?'La caméra est occupée. Fermez les autres applications qui l’utilisent.':'Caméra indisponible. Vous pouvez importer une photo.'
  }}
 }
 $('launch').onclick=()=>{dialog.showModal();start()}
 $('again').onclick=start
 $('closeCamera').onclick=()=>dialog.close()
 dialog.onclose=stop
 window.addEventListener('pagehide',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open){stop();status.textContent='Caméra suspendue. Relancez le direct.'}})
 $('capture').onchange=async e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  stop();const id=epoch
  try{
   const img=await createImageBitmap(f)
   if(id===epoch)frame(img,img.width,img.height,true)
   img.close()
  }catch{status.textContent='Image illisible. Essayez une photo JPG.'}
 }
 $('see').onclick=()=>{if(selected&&!visual){open(selected.i,selected.j);dialog.close()}}
}
