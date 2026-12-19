if(['http:','https:'].includes(location.protocol)){
 async function calibrate(){
  if(model.calibration!=='custom')return []
  const refs=[]
  for(const view of model.views){
   if(!view.pins.length)continue
   const img=new Image()
   img.src=view.image
   await img.decode()
   const w=img.naturalWidth,h=img.naturalHeight,k=7/Math.max(w,h)
   const points=RoomVision.features(img,w,h)
   for(const pin of view.pins){
    const x=pin.x*w*k,y=pin.y*h*k
    const keys=points.filter(p=>Math.hypot(p.x-x,p.y-y)<95).slice(0,45)
    if(keys.length>=9)refs.push({name:pin.name,x,y,keys})
    if(refs.length===60)return refs
   }
  }
  return refs
 }
 const button=document.createElement('button')
 button.textContent='Guide et QR';button.className='primary edit'
 $('preview').before(button)
 const editor=document.querySelector('main')
 const page=document.createElement('main')
 page.id='publication';page.hidden=true
 document.body.append(page)
 page.innerHTML=`
 <div class="pubHead"><div><small id="roomName"></small><h1>Guide et QR</h1></div>
 <div class="pubLinks"><a id="demoAR" target="_blank" rel="noopener" style="border:1px solid #10594f;border-radius:9px;padding:10px 14px;text-decoration:none;font-weight:600">▷ Lancer la démo AR sur PC</a><button id="publish" class="primary">Publier le guide</button></div></div>
 <div class="pubGrid"><div class="pubForm">
 <h2>Chambre et identité visuelle</h2>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:12px">
 <label>Étage<input id="floor" maxlength="20" placeholder="Ex. 2"></label>
 <label>Catégorie<input id="category" maxlength="60" placeholder="Suite"></label>
 <label>Couleur du guide<input type="color" id="accent" style="height:42px;width:100%"></label></div>
 <label>Logo du guide<input id="brandFile" type="file" accept="image/png,image/jpeg"></label>
 <img id="brandPreview" hidden height="38" alt="Logo"> <button id="removeLogo" hidden>Retirer le logo</button>
 <label>Reconnaissance AR<select id="calibration"><option value="suite">Suite Fell · vidéos</option><option value="custom">Photos et repères de cette chambre</option></select></label>
 <small>En mode photo, placez les repères sur des détails contrastés. Jusqu’à 60 zones par chambre.</small>
 <details style="margin:18px 0;padding:14px;background:#f2f7f5;border-radius:12px">
 <summary style="cursor:pointer;font-weight:650">Concierge IA · Configuration</summary>
 <label>Mode de réponse<select id="ciMode"><option value="local">Recherche dans le guide</option><option value="ai">IA locale · Ollama avec recherche de secours</option><option value="off">Désactivé</option></select></label>
 <small>Le modèle Qwen 2.5 fonctionne sur le PC de l’hôtel. Les questions et les textes du guide restent sur le réseau local.</small>
 <label>Message d’accueil<input id="ciWelcome" maxlength="180" placeholder="Bienvenue ! Comment puis-je vous aider ?"></label>
 <label>Contact de réception<input id="ciContact" maxlength="120" placeholder="Ex. Composez le 9 depuis votre chambre."></label>
 <label>Questions fréquentes · une par ligne<textarea rows="4" id="ciFaq" maxlength="3000" placeholder="À quelle heure faut-il partir ? | Avant midi"></textarea></label>
 <small>Séparez la question et la réponse par |. Les trois premières questions deviennent des raccourcis.</small>
 </details>
 <h2>Contenu du guide</h2>
 <label><input id="enableService" type="checkbox" style="width:auto;display:inline"> Recevoir les demandes de ménage, serviettes et restauration</label>
 <small>Une ligne par produit, tarif inclus. La réception confirme chaque demande avant facturation.</small>
 <small>Les modifications restent en brouillon jusqu’à la publication.</small>
 <input hidden readonly id="hotel">
 <label>Guide et horaires<textarea id="guide" rows="3" maxlength="5000" placeholder="Petit-déjeuner, piscine, accueil…"></textarea></label>
 <details style="padding:14px;border-radius:12px;background:#f2f7f5;margin:12px 0">
 <summary style="cursor:pointer;font-weight:600">Téléphone, dépliants et activités</summary>
 <label>Traductions du guide · Français | English | العربية<textarea rows="3" id="translations" maxlength="5000" placeholder="Terrasse ouverte | Terrace open | الشرفة مفتوحة"></textarea></label>
 <small>Une ligne par texte. Pour les plats et les produits, traduisez le nom et gardez le prix après « : » dans le menu.</small>
 <label>Postes internes · un par ligne<textarea rows="3" id="contacts" maxlength="1500" placeholder="Réception : 100"></textarea></label>
 <label>Petit-déjeuner<input id="breakfast" maxlength="300" placeholder="Lieu, horaires, formule"></label>
 <label>Restaurant · horaires<textarea rows="2" id="hours" maxlength="1200" placeholder="Déjeuner et dîner, jours d’ouverture"></textarea></label>
 <label>Dress code<input id="dress" maxlength="300" placeholder="Tenue demandée par le restaurant"></label>
 <label>Activités proposées par l’hôtel<textarea rows="3" id="activities" maxlength="2500" placeholder="Activité, lieu, horaires et réservation"></textarea></label>
 <label>Idées de sorties indépendantes<textarea rows="3" id="outings" maxlength="2500" placeholder="Une idée par ligne"></textarea></label>
 <small>Ces informations alimentent les repères, le guide et le concierge de cette chambre après publication.</small>
 </details>
 <label>Restaurant · plats et prix<textarea id="menu" rows="3" maxlength="5000" placeholder="Un plat et son prix par ligne"></textarea></label>
 <details><summary style="cursor:pointer">Modèles 3D des plats</summary>
 <small>Ajoutez une ligne au menu par plat, puis associez un fichier GLB autonome de 12 Mo maximum.</small>
 <div id="dishFiles"></div></details>
 <label>Minibar · produits et prix<textarea id="bar" rows="3" maxlength="5000" placeholder="Un produit et son prix par ligne"></textarea></label>
 </div>
 <div class="pubSide"><h2>Accès client</h2><p id="msg" role="status"></p>
 <div id="share" hidden><img id="code" alt="QR du guide">
 <div class="pubLinks"><a id="download" download="roomlens.png">Télécharger le QR</a><a id="publicLink" target="_blank" rel="noreferrer">Ouvrir le guide ↗</a></div>
 <div class="pubLinks"><button id="copyUrl">Copier le lien</button><a id="desktop" target="_blank" rel="noreferrer">Tester sur ce PC</a></div><p id="url" hidden></p>
 <details id="mobilePanel"><summary>Caméra Android · essai HTTPS</summary>
 
 <p>Un lien Cloudflare de 30 minutes donne accès au scanner, aux noms et aux identifiants des repères. Le mode sans étiquette partage aussi les descripteurs visuels de la chambre publiée. Les vidéos et les photos restent sur ce PC.</p>
 <label><input style="width:auto;display:inline" type="checkbox" id="visual"> Tester sans étiquette · chambre publiée</label>
 <p><button type="button" id="startMobile" class="primary">Partager le scanner pendant 30 min</button></p>
 <p id="mobileState" role="status"></p>
 <div hidden id="mobileResult"><img id="mobileCode" alt="Scanner avec Chrome sur Android"><a target="_blank" rel="noreferrer" id="mobileLink">Ouvrir le scanner HTTPS</a></div>
 <button type="button" id="stopMobile" hidden>Arrêter le partage</button></details>
 <button id="revoke">Désactiver le lien</button>
 <div hidden id="confirmOff"><p>Le QR actuel cessera de fonctionner.</p><button id="yesOff">Désactiver</button> <button id="cancelOff">Annuler</button></div>
 </div></div></div>`
 document.getElementById('demoAR').href='/essai-ar?hotel='+encodeURIComponent(workspace.id)
 let poll,serial=0
 function clearMobile(){
  clearTimeout(poll);serial++
  $('mobileResult').hidden=$('stopMobile').hidden=true
  $('startMobile').hidden=false;$('startMobile').disabled=false
  $('mobileState').textContent=''
 }
 async function mobile(action){
  clearTimeout(poll)
  const current=++serial
  $('startMobile').disabled=true
  try{
   const response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    action,id:model.id,hotel:workspace.id,confirmShare:action==='mobile-start',visual:$('visual').checked
   })})
   if(!response.ok)throw Error(await response.text())
   const result=await response.json()
   if(current!==serial)return
   clearMobile()
   if(!result.expires)return
   $('startMobile').hidden=true;$('stopMobile').hidden=false
   $('mobileState').textContent=result.url?'Scannez ce QR avec Chrome avant '+new Date(result.expires).toLocaleTimeString('fr-FR')+' (heure du PC).':'Ouverture du lien sécurisé…'
   if(result.url){
    $('mobileLink').href=result.url;$('mobileCode').src=result.qr
    $('mobileResult').hidden=false
   }
   poll=setTimeout(()=>mobile('mobile-status'),result.url?Math.min(20000,Math.max(500,result.expires-Date.now())):1800)
  }catch(e){if(current===serial){clearMobile();$('mobileState').textContent=e.message}}
 }
 $('startMobile').onclick=()=>mobile('mobile-start')
 $('stopMobile').onclick=()=>mobile('mobile-stop')
 $('copyUrl').onclick=async()=>{
  try{await navigator.clipboard.writeText($('publicLink').href);$('copyUrl').textContent='Lien copié'}
  catch{$('url').hidden=false}
 }
 function dishFiles(){
  const room=model,root=$('dishFiles')
  root.replaceChildren()
  for(const label of new Set(document.getElementById('menu').value.split('\n').map(x=>x.trim()).filter(Boolean)||[])){
   const field=document.createElement('label'),input=document.createElement('input'),note=document.createElement('small')
   field.textContent=label
   input.type='file';input.accept='.glb'
   input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    if(file.size>12582912){note.textContent='12 Mo maximum';return}
    input.disabled=true;note.textContent='Import…'
    try{
     const r=await fetch('/dish?hotel='+encodeURIComponent(workspace.id),{method:'POST',body:file})
     const id=await r.text()
     if(!r.ok)throw Error(id)
     room.dishes={...room.dishes,[label]:id};save()
     if(room===model)dishFiles()
    }catch(e){note.textContent=e.message}finally{input.disabled=false}
   }
   field.append(input,note);root.append(field)
   if(Object.hasOwn(room.dishes||{},label)){
    const remove=document.createElement('button')
    remove.textContent='Retirer le modèle 3D'
    remove.onclick=()=>{delete room.dishes[label];save();dishFiles()}
    root.append(remove)
   }
  }
 }
 $('menu').addEventListener('input',()=>queueMicrotask(dishFiles))
 let busy=false
 async function sync(action){
 if(busy)return
 busy=true
 $('publish').disabled=$('revoke').disabled=true
 try{
 if(action==='publish'&&!(await flush()))throw Error($('status').textContent)
 const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,hotel:workspace.id,id:model.id,model:action==='publish'?{...model,customRefs:await calibrate()}:undefined})})
 if(!res.ok)throw Error(await res.text())
 const result=await res.json()
 clearMobile()
 $('share').hidden=!result.url
 $('confirmOff').hidden=true;$('revoke').hidden=false
 $('url').hidden=true;$('copyUrl').textContent='Copier le lien'
 if(result.url&&!page.hidden)mobile('mobile-status')
 $('msg').textContent=result.url?(result.public?'Guide HTTPS publié':result.lan?result.url.startsWith('https:')?'Guide HTTPS · même Wi-Fi':'Même Wi-Fi · caméra en direct indisponible en HTTP':'Guide disponible sur ce PC uniquement'):'Aucun lien actif'
 if(result.url){
 $('desktop').href=new URL(result.url).pathname
 $('url').textContent=$('publicLink').href=result.url
 $('code').src=$('download').href=result.qr
 $('publish').textContent='Mettre à jour le guide'
 }else $('publish').textContent='Publier sur le réseau local'
 }catch(e){$('msg').textContent=e.message}
 finally{busy=false;$('publish').disabled=$('revoke').disabled=false}
 }
 let scroll=0
 button.onclick=()=>{
 if(!page.hidden){
  clearMobile();page.hidden=true;editor.hidden=false;$('preview').hidden=false
  button.textContent='Guide et QR';window.scrollTo(0,scroll);return
 }
 if(busy)return
 scroll=window.scrollY;editor.hidden=true;page.hidden=false;$('preview').hidden=true
 button.textContent='← Configurateur';window.scrollTo(0,0)
 $('visual').checked=model.views?.some(v=>v.image?.endsWith('/126378.jpg'))||false
 $('mobilePanel').open=false
 model.id??=crypto.randomUUID()
 $('roomName').textContent=model.name
 $('enableService').checked=!!model.services
 $('enableService').onchange=e=>{model.services=e.target.checked;save()}
 model.concierge??={mode:'ai'}
 for(const key of ['Mode','Welcome','Contact','Faq']){
  const field=$('ci'+key),prop=key.toLowerCase()
  field.value=model.concierge[prop]|| (prop==='mode'?'local':'')
  field.oninput=()=>{model.concierge[prop]=field.value;save()}
 }
 model.accent??='#163f36'
 model.calibration??=$('visual').checked?'suite':'custom'
 $('visual').checked=model.calibration==='custom'||$('visual').checked
 function logo(src){
  $('brandPreview').hidden=$('removeLogo').hidden=!src
  $('brandPreview').src=src||''
 }
 logo(model.logo)
 $('brandFile').value=''
 $('removeLogo').onclick=()=>{logo(model.logo='');$('brandFile').value='';save()}
 $('brandFile').onchange=async e=>{
  const file=e.target.files[0],room=model
  if(!file)return
  try{
   const img=await createImageBitmap(file)
   const c=document.createElement('canvas'),scale=Math.min(200/img.width,100/img.height,1)
   c.width=Math.max(1,img.width*scale);c.height=Math.max(1,img.height*scale)
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
   if(room===model){logo(model.logo=c.toDataURL());save()}
  }catch{$('msg').textContent='Image illisible'}
 }
 for(const [k,v] of Object.entries(workspace.defaults||{}))model[k]??=v
 for(const k of ['translations','contacts','breakfast','hours','dress','activities','outings','floor','category','accent','calibration','hotel','guide','menu','bar']){
 $(k).value=model[k]||''
 $(k).oninput=()=>{model[k]=$(k).value;save()}
 }
 dishFiles()
 $('msg').textContent='';$('share').hidden=true
 sync('status')
 }
 $('publish').onclick=()=>{
  if($('ciFaq').value.split('\n').some(l=>l.trim()&&!/^[^|]*\S[^|]*\|\s*[^|\s][^|]*$/.test(l))){
   $('ciFaq').closest('details').open=true
   $('ciFaq').focus();$('ciFaq').setCustomValidity('Utilisez le format Question | Réponse');$('ciFaq').reportValidity()
   $('ciFaq').addEventListener('input',()=>$('ciFaq').setCustomValidity(''),{once:true});return
  }
  sync('publish')
 }
 $('revoke').onclick=()=>{$('confirmOff').hidden=false;$('revoke').hidden=true}
 $('cancelOff').onclick=()=>{$('confirmOff').hidden=true;$('revoke').hidden=false}
 $('yesOff').onclick=()=>sync('revoke')
}

if(window.workspace){
 const team=document.createElement('details')
 team.id='team'
 team.innerHTML=`<summary style="cursor:pointer;font-weight:600;margin:16px 0">Équipe de réception</summary>
 <small>Un compte existant peut suivre les demandes de cet hôtel sans modifier les guides.</small>
 <label>Adresse du compte<input type="email" id="staffEmail" maxlength="200"></label>
 <button id="grantStaff">Autoriser la réception</button><p role="status"></p><div id="staffMembers"></div>`
 document.querySelector('.pubForm').append(team)
 async function manage(action,staff){
  const note=team.querySelector('p')
  note.textContent=''
  try{
   const res=await fetch('/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id:workspace.id,staff})})
   if(!res.ok)throw Error(await res.text())
   const members=await res.json()
   $('staffMembers').replaceChildren()
   for(const {email} of members){
    const row=document.createElement('p'),remove=document.createElement('button')
    row.textContent=email+' ';row.style.overflowWrap='anywhere'
    remove.textContent='Retirer l’accès'
    remove.onclick=()=>manage('remove',email)
    row.append(remove);$('staffMembers').append(row)
   }
   if(action==='grant')$('staffEmail').value=''
   note.textContent=members.length+' compte(s) de réception'
  }catch(e){note.textContent=e.message}
 }
 team.ontoggle=()=>{if(team.open)manage('team')}
 $('grantStaff').onclick=()=>manage('grant',$('staffEmail').value)
}
