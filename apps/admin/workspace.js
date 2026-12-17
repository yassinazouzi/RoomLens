const back=document.createElement('a')
back.href='/';back.textContent='← Mes hôtels';back.style.color='inherit'
document.querySelector('header').prepend(back)
function loadHotel(){
 if(workspace.drafts)return workspace.drafts
 const records=workspace.legacy?JSON.parse(localStorage.getItem('roomlens.v1')||'[]'):[]
 const rooms=records.filter(m=>m.views?.length)
 for(const m of workspace.published){
 if(!rooms.some(r=>r.id===m.id))rooms.push(m)
 }
 if(!rooms.length)rooms.push(structuredClone(suite))
 rooms.forEach(m=>{m.id??=crypto.randomUUID();m.hotel=workspace.name})
 rooms[0].fell=true
 return rooms
}
let pending=false,saving=null,timer
function queueSave(){
 pending=true
 $('status').textContent='Modifications en attente…'
 clearTimeout(timer);timer=setTimeout(flush,350)
 return true
}
async function flush(){
 if(saving)return saving
 if(!pending)return true
 saving=(async()=>{
 try{
 while(pending){
 pending=false
 const r=await fetch('/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',id:workspace.id,revision:workspace.revision,drafts:data})})
 if(!r.ok)throw Error(await r.text())
 workspace.revision=(await r.json()).revision
 }
 $('status').textContent='Enregistré sur le serveur local'
 return true
 }catch(e){pending=true;$('status').textContent='Non enregistré · '+e.message;return false}
 finally{saving=null}
 })()
 return saving
}
back.onclick=async e=>{e.preventDefault();if(await flush())location.href='/'}
window.addEventListener('beforeunload',e=>{if(pending||saving){e.preventDefault();e.returnValue=true}})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
