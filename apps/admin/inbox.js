if(window.workspace){
 const inbox=document.createElement('details')
 inbox.className='edit'
 inbox.style.cssText='margin:16px 0;background:white;border:1px solid #d7e4df;border-radius:14px;padding:14px 18px'
 inbox.innerHTML=`<summary style="cursor:pointer;font-weight:650;color:#10594f">Réception · Demandes de l’hôtel</summary>
 <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0">
 <select aria-label="Filtrer les demandes"><option value="-1">Toutes les demandes</option><option value="0">Nouvelles</option><option value="1">En cours</option><option value="2">Terminées</option></select>
 <button>Actualiser</button><small role="status"></small></div><div></div>`
 document.querySelector('main').prepend(inbox)
 const summary=inbox.querySelector('summary'),filter=inbox.querySelector('select'),log=inbox.querySelector('small'),list=inbox.lastElementChild
 let pending=false,records=[]
 function render(){
  list.replaceChildren()
  for(const row of records){
   if(+filter.value!==-1&&+filter.value!==row.state)continue
   const line=document.createElement('div'),title=document.createElement('span'),meta=document.createElement('small')
   line.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #e1eae6'
   title.style.cssText='flex:1 1 220px;overflow-wrap:anywhere'
   title.textContent=row.label+' · '+row.item
   meta.textContent='N° '+row.id.slice(0,6)+' · '+new Date(row.created).toLocaleString('fr-FR')+' · '+['Nouvelle','En cours','Terminée'][row.state]
   line.append(title,meta)
   if(row.state<2){
    const b=document.createElement('button')
    b.textContent=row.state?'Terminer':'Prendre en charge'
    b.onclick=()=>refresh(row.id,row.state)
    line.append(b)
   }
   list.append(line)
  }
  if(!list.children.length)list.textContent='Aucune demande à afficher.'
 }
 async function refresh(ticket,state){
  if(pending||document.hidden&&!ticket)return
  pending=true
  try{
   const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:ticket?'advance':'tickets',ticket,state,hotel:workspace.id})})
   if(!r.ok){list.replaceChildren();records=[];summary.textContent='Réception';throw Error()}
   const {rows,counts}=await r.json()
   summary.textContent='Réception · '+counts[0]+' à traiter · '+counts[1]+' en cours · '+counts[2]+' terminées'
   if(JSON.stringify(records)!==JSON.stringify(rows)||!list.childNodes.length){records=rows;render()}
   log.textContent='Actualisé à '+new Date().toLocaleTimeString('fr-FR')+(rows.length===100?' · 100 demandes affichées':'')
  }catch{log.textContent='Connexion interrompue. Actualisez la page.'}
  finally{pending=false}
 }
 filter.onchange=render
 inbox.querySelector('button').onclick=()=>refresh()
 if(workspace.staff)inbox.open=true
 inbox.ontoggle=()=>{if(inbox.open)refresh()}
 setInterval(()=>refresh(),15000)
 refresh()
}
