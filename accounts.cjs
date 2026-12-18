const {randomUUID,randomBytes,scryptSync,timingSafeEqual}=require('node:crypto')
module.exports=function(db,port){
 db.exec('CREATE TABLE IF NOT EXISTS owners(email TEXT PRIMARY KEY,salt TEXT,secret BLOB); CREATE TABLE IF NOT EXISTS hotels(id TEXT PRIMARY KEY,owner TEXT,name TEXT,drafts TEXT,revision INTEGER DEFAULT 0,legacy INTEGER DEFAULT 0)')
 if(!db.prepare('PRAGMA table_info(rooms)').all().some(c=>c.name==='hotel_id'))db.exec('ALTER TABLE rooms ADD COLUMN hotel_id TEXT')
 db.exec('CREATE TABLE IF NOT EXISTS reception(hotel TEXT,email TEXT,PRIMARY KEY(hotel,email))')
 function reception(req,id){
  return db.prepare('SELECT h.id,h.name FROM hotels h JOIN reception r ON r.hotel=h.id WHERE r.hotel=? AND r.email=?').get(id||'',session(req).email)
 }
 const plans=require('./plans.cjs')(db)
 const sessions=new Map(),cookie='roomlens'+port
 let attempts=[]
 function session(req){
  const token=(req.headers.cookie||'').split('; ').find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)
  const s=sessions.get(token)
  return {token,email:s?.until>Date.now()?s.email:null}
 }
 function owned(req,id){
  return db.prepare('SELECT * FROM hotels WHERE id=? AND owner=?').get(id||'',session(req).email)
 }
 function account(req,res,send,input){
  const {action,password,name,id}=input
  const auth=session(req)
  let email=auth.email
  function ok(value){return send(200,JSON.stringify(value),'application/json')}
  if(action==='logout'){
   sessions.delete(auth.token)
   res.setHeader('Set-Cookie',cookie+'=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')
   return ok({})
  }
  if(action==='login'||action==='register'){
   attempts=attempts.filter(t=>Date.now()-t<60000)
   if(attempts.length>=10)return send(429,'Réessayez dans une minute.')
   attempts.push(Date.now())
   email=String(input.email||'').trim().toLowerCase()
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>200||typeof password!=='string'||password.length<12||password.length>256)return send(400,'Adresse e-mail ou mot de passe invalide (12 à 256 caractères).')
   const user=db.prepare('SELECT * FROM owners WHERE email=?').get(email)
   const salt=user?.salt||randomBytes(16).toString('hex')
   const hash=scryptSync(password,salt,64,{N:32768,maxmem:64*1024*1024})
   if(action==='register'){
    if(user)return send(409,'Ce compte existe déjà.')
    db.prepare('INSERT INTO owners VALUES(?,?,?)').run(email,salt,hash)
   }else if(!user||!timingSafeEqual(hash,user.secret))return send(401,'Identifiants incorrects.')
   const token=randomBytes(32).toString('hex')
   sessions.delete(auth.token)
   sessions.set(token,{email,until:Date.now()+43200000})
   res.setHeader('Set-Cookie',cookie+'='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200')
  }
  if(!email)return action==='list'?ok({}):send(401,'Reconnectez-vous.')
  if(['team','grant','remove'].includes(action)){
   if(!owned(req,id))return send(403,'Accès refusé.')
   const staff=String(input.staff||'').trim().toLowerCase()
   if(action==='grant'){
    if(staff===email||!db.prepare('SELECT 1 FROM owners WHERE email=?').get(staff))return send(400,'Indiquez un autre compte RoomLens existant.')
    db.prepare('INSERT OR IGNORE INTO reception VALUES(?,?)').run(id,staff)
   }
   if(action==='remove')db.prepare('DELETE FROM reception WHERE hotel=? AND email=?').run(id,staff)
   return ok(db.prepare('SELECT email FROM reception WHERE hotel=? ORDER BY email').all(id))
  }
  if(action==='extension'){
   if(!owned(req,id))return send(403,'Accès refusé')
   plans.request(id)
  }
  if(action==='create'){
   if(typeof name!=='string'||!name.trim()||name.length>100)return send(400,'Indiquez le nom de l’hôtel.')
   const key=randomUUID()
   const first=!db.prepare('SELECT 1 FROM hotels LIMIT 1').get()
   db.exec('BEGIN IMMEDIATE')
   try{
    db.prepare('INSERT INTO hotels(id,owner,name,legacy) VALUES(?,?,?,?)').run(key,email,name.trim(),Number(first))
    if(first)db.prepare('UPDATE rooms SET hotel_id=? WHERE hotel_id IS NULL').run(key)
    db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
  }
  if(action==='save'){
   if(!owned(req,id))return send(403,'Accès refusé')
   const body=JSON.stringify(input.drafts)
   if(!Array.isArray(input.drafts)||!input.drafts.length||!input.drafts.every(m=>m.views?.length&&m.id&&m.name))return send(400,'Chambre incomplète.')
   const r=db.prepare('UPDATE hotels SET drafts=?,revision=revision+1 WHERE id=? AND revision=?').run(body,id,input.revision)
   if(!r.changes)return send(409,'Une autre fenêtre a modifié cet hôtel. Rechargez avant de continuer.')
   return ok({revision:input.revision+1})
  }
  return ok({email,staff:db.prepare('SELECT h.id,h.name FROM hotels h JOIN reception r ON h.id=r.hotel WHERE r.email=?').all(email),hotels:db.prepare('SELECT id,name,revision,(SELECT count(*) FROM rooms WHERE hotel_id=hotels.id) AS published FROM hotels WHERE owner=? ORDER BY rowid').all(email).map(h=>({...h,subscription:plans.get(h.id)}))})
 }
 return {account,owned,reception,plans}
}
