const text=(s,n)=>typeof s==='string'?s.slice(0,n).trim():''
exports.config=c=>({
 mode:['ai','off'].includes(c?.mode)?c.mode:'local',
 welcome:text(c?.welcome,180),contact:text(c?.contact,120),faq:text(c?.faq,3000)
})
let busy=false
exports.ask=async(m,q)=>{
 if(busy)return {}
 const entries=[...m.concierge.faq.split('\n'),m.guide,m.menu,m.bar&&'Minibar | '+m.bar,
 ...m.views.flatMap(v=>v.pins.filter(p=>p.note).map(p=>p.name+' | '+p.note))].filter(Boolean)
 if(!entries.length)return {}
 const words=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').match(/[\p{L}\d]{3,}/gu)||[]
 const terms=words(q).filter(t=>!['les','une','pour','des','quel','quelle','est','dans','the','how','combien','prix'].includes(t))
 const score=s=>terms.filter(t=>words(s).includes(t)).length
 const choices=[...new Set(entries)].sort((a,b)=>score(b)-score(a)).slice(0,10)
 const list=choices.map((s,i)=>(i+1)+'. '+s.slice(0,300)).join('\n')
 busy=true
 try{
  const res=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(14000),
   body:JSON.stringify({model:'qwen2.5:0.5b',stream:false,options:{temperature:0,num_predict:8},
    messages:[{role:'system',content:'Select the number of the passage answering the hotel guest question. Return 0 if unknown. Output only a number.'},
     {role:'user',content:list+'\nQuestion: '+q+'\nNumber:'}]})
  })
  if(!res.ok)return {}
  const id=(await res.json()).message.content.trim()
  const answer=choices[Number(id)-1]
  if(!/^\d+$/.test(id)||!answer||!score(answer)||score(answer)<score(choices[0]))return {}
  if(/prix|combien|price|tarif|9adech|heure|hours|قداش/i.test(q)&&!/[0-9]/.test(answer.split('|').at(-1)))return {}
  return {answer:answer.replace(' | ','\n')}
 }catch{return {}}finally{busy=false}
}
