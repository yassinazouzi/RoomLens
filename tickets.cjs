const {randomUUID}=require('node:crypto')
module.exports=db=>{
 db.exec(`CREATE TABLE IF NOT EXISTS tickets(
 id TEXT PRIMARY KEY,hotel TEXT,room TEXT,label TEXT,item TEXT,created INTEGER,state INTEGER DEFAULT 0);
 CREATE INDEX IF NOT EXISTS ticket_hotel ON tickets(hotel,state,created)`)
 function submit(token,item){
  const row=db.prepare('SELECT id,hotel_id,body FROM rooms WHERE token=?').get(token)
  if(!row)return null
  const m=JSON.parse(row.body)
  if(!m.services||!['Ménage','Serviettes','Réception',...m.menu.split('\n'),...m.bar.split('\n')].map(x=>x.trim()).includes(item)||!item||item.length>180)return null
  const now=Date.now()
  const recent=db.prepare('SELECT id,item FROM tickets WHERE room=? AND created>?').all(row.id,now-60000)
  const same=recent.find(r=>r.item===item)
  if(same)return {id:same.id}
  if(recent.length>=5)return {limited:true}
  const id=randomUUID()
  db.prepare('INSERT INTO tickets(id,hotel,room,label,item,created) VALUES(?,?,?,?,?,?)').run(id,row.hotel_id,row.id,m.name,item,now)
  return {id}
 }
 function list(hotel,id,state){
  if(id)db.prepare('UPDATE tickets SET state=state+1 WHERE hotel=? AND id=? AND state=? AND state<2').run(hotel,id,state)
  const rows=db.prepare('SELECT * FROM tickets WHERE hotel=? ORDER BY state,created DESC LIMIT 100').all(hotel)
  const totals=db.prepare('SELECT state,count(*) AS n FROM tickets WHERE hotel=? GROUP BY state').all(hotel)
  return {rows,counts:[0,1,2].map(k=>totals.find(t=>t.state===k)?.n||0)}
 }
 return {submit,list}
}
