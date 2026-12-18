function init(db){
 db.exec(`CREATE TABLE IF NOT EXISTS subscriptions(hotel TEXT PRIMARY KEY,plan TEXT,quota INTEGER,until_date TEXT);
 CREATE TABLE IF NOT EXISTS subscription_requests(hotel TEXT PRIMARY KEY,requested INTEGER)`)
 function get(hotel){
  const plan=db.prepare('SELECT plan,quota,until_date AS untilDate FROM subscriptions WHERE hotel=?').get(hotel)
  const pending=!!db.prepare('SELECT 1 FROM subscription_requests WHERE hotel=?').get(hotel)
  return {...(plan||{plan:'Pilote',quota:null,untilDate:null}),pending,expired:!!plan?.untilDate&&Date.now()>=Date.parse(plan.untilDate+'T00:00:00Z')+86400000}
 }
 function limit(hotel){
  const {quota,expired}=get(hotel)
  if(expired)return 'Abonnement expiré. Demandez un renouvellement depuis Mes hôtels.'
  if(quota&&db.prepare('SELECT count(*) n FROM rooms WHERE hotel_id=?').get(hotel).n>=quota)return 'Limite de guides atteinte. Demandez une extension depuis Mes hôtels.'
 }
 function assign(id,plan,quota,end){
  if(!db.prepare('SELECT 1 FROM hotels WHERE id=?').get(id)||!plan?.trim()||plan.length>60||!Number.isSafeInteger(quota)||quota<1||!/^\d{4}-\d{2}-\d{2}$/.test(end)||new Date(end).toISOString().slice(0,10)!==end)throw Error('Paramètres invalides')
  db.exec('BEGIN IMMEDIATE')
  try{
   db.prepare('INSERT OR REPLACE INTO subscriptions VALUES(?,?,?,?)').run(id,plan.trim(),quota,end)
   db.prepare('DELETE FROM subscription_requests WHERE hotel=?').run(id)
   db.exec('COMMIT')
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 function request(id){
  db.prepare('INSERT OR IGNORE INTO subscription_requests VALUES(?,?)').run(id,Date.now())
 }
 return {get,limit,assign,request}
}
module.exports=init
if(require.main===module){
 const db=new(require('node:sqlite').DatabaseSync)(require('node:path').join(__dirname,'roomlens.sqlite'),{open:true})
 const plans=init(db)
 const [action,id,name,quota,date]=process.argv.slice(2)
 if(action==='assign')plans.assign(id,name,Number(quota),date)
 else if(action!=='list')throw Error('Utilisez list ou assign ID FORMULE QUOTA AAAA-MM-JJ')
 console.table(db.prepare('SELECT id,name FROM hotels').all().map(h=>({...h,...plans.get(h.id)})))
 db.close()
}
