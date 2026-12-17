if(location.protocol==='http:'){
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
 <h2>Contenu du guide</h2>
 <small>Les modifications restent en brouillon jusqu’à la publication.</small>
 <input hidden readonly id="hotel">
 <label>Guide et horaires<textarea id="guide" rows="3" maxlength="5000" placeholder="Petit-déjeuner, piscine, accueil…"></textarea></label>
 <label>Restaurant · plats et prix<textarea id="menu" rows="3" maxlength="5000" placeholder="Un plat et son prix par ligne"></textarea></label>
 <label>Minibar · produits et prix<textarea id="bar" rows="3" maxlength="5000" placeholder="Un produit et son prix par ligne"></textarea></label>
 </div>
 <div class="pubSide"><h2>Accès client</h2><p id="msg" role="status"></p>
 <div id="share" hidden><img id="code" alt="QR du guide">
 <div class="pubLinks"><a id="download" download="roomlens.png">Télécharger le QR</a><a id="publicLink" target="_blank" rel="noreferrer">Ouvrir le guide ↗</a></div>
 <div class="pubLinks"><button id="copyUrl">Copier le lien</button><a id="desktop" target="_blank" rel="noreferrer">Tester sur ce PC</a></div><p id="url" hidden></p>
 <details id="mobilePanel"><summary>Caméra Android · essai HTTPS</summary>
 
 <p>Un lien Cloudflare de 30 minutes donne accès au scanner, aux noms et aux identifiants des repères. Le mode sans étiquette partage aussi les descripteurs visuels de la Suite Fell. Les vidéos et les photos restent sur ce PC.</p>
 <label><input style="width:auto;display:inline" type="checkbox" id="visual"> Tester sans étiquette · Suite Fell</label>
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
 let busy=false
 async function sync(action){
 if(busy)return
 busy=true
 $('publish').disabled=$('revoke').disabled=true
 try{
 if(action==='publish'&&!(await flush()))throw Error($('status').textContent)
 const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,hotel:workspace.id,id:model.id,model:action==='publish'?model:undefined})})
 if(!res.ok)throw Error(await res.text())
 const result=await res.json()
 clearMobile()
 $('share').hidden=!result.url
 $('confirmOff').hidden=true;$('revoke').hidden=false
 $('url').hidden=true;$('copyUrl').textContent='Copier le lien'
 if(result.url&&!page.hidden)mobile('mobile-status')
 $('msg').textContent=result.url?(result.lan?'Guide publié · téléphone sur le même Wi-Fi':'Guide disponible sur ce PC uniquement'):'Aucun lien actif'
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
 for(const k of ['hotel','guide','menu','bar']){
 $(k).value=model[k]||''
 $(k).oninput=()=>{model[k]=$(k).value;save()}
 }
 $('msg').textContent='';$('share').hidden=true
 sync('status')
 }
 $('publish').onclick=()=>sync('publish')
 $('revoke').onclick=()=>{$('confirmOff').hidden=false;$('revoke').hidden=true}
 $('cancelOff').onclick=()=>{$('confirmOff').hidden=true;$('revoke').hidden=false}
 $('yesOff').onclick=()=>sync('revoke')
}


