const http=require('node:http'),fs=require('node:fs'),os=require('node:os')
const {DatabaseSync}=require('node:sqlite'),qr=require('qrcode'),{randomBytes}=require('node:crypto')
process.chdir(__dirname)
const port=Number(process.env.ROOMLENS_PORT||4173), admin='127.0.0.1:'+port
const network=()=>Object.entries(os.networkInterfaces()).filter(([name])=>!/^vEthernet/i.test(name)).flatMap(([,v])=>v).find(v=>v.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(v.address))?.address
let lan=network()
const tls=process.env.ROOMLENS_CERT&&process.env.ROOMLENS_KEY?{
 cert:fs.readFileSync(process.env.ROOMLENS_CERT),key:fs.readFileSync(process.env.ROOMLENS_KEY)
}:null
const guestOrigin=()=>tls&&lan?'https://'+lan+':'+(port+1):'http://'+(lan||'127.0.0.1')+':'+port
const db=new DatabaseSync(process.env.ROOMLENS_TEST==='1'?':memory:':'roomlens.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,token TEXT UNIQUE,body TEXT)')
const accounts=require('./accounts.cjs')(db,port)
const scanner=require('./scanner.cjs')
let mobile=null,mobileFailure=null
function markers(m,token){
 m.views.forEach((v,i)=>v.pins.forEach((p,j)=>{
  p.marker='RL:'+require('node:crypto').createHash('sha256').update(JSON.stringify([token,i,j,v.title,p.name])).digest('hex').slice(0,24)
 }))
}
const photos=(fs.existsSync('PHOTOS/Suite Fell')?fs.readdirSync('PHOTOS/Suite Fell'):[]).filter(n=>n.endsWith('.jpg'))
const base='../../PHOTOS/Suite Fell/'
const types={css:'text/css',js:'text/javascript',html:'text/html',jpg:'image/jpeg',svg:'image/svg+xml'}
function clean(m){
 const str=s=>typeof s==='string'?s.slice(0,5000):''
 if(!str(m.name).trim()||!m.views?.length)throw Error()
 return {name:str(m.name),hotel:str(m.hotel),guide:str(m.guide),menu:str(m.menu),bar:str(m.bar),
 views:m.views.map(v=>{
 if(!photos.some(n=>base+n===v.image)&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v.image))throw Error()
 return {image:v.image,title:str(v.title),pins:v.pins.map(p=>{
 if(!str(p.name).trim()||![p.x,p.y].every(n=>Number.isFinite(n)&&n>=0&&n<=100))throw Error()
 return {name:str(p.name),note:str(p.note),target:str(p.target),x:p.x,y:p.y}
 })}
 })}
}
const endpoint=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 const send=(code,body,type='text/plain')=>{res.writeHead(code,{'Content-Type':type+'; charset=utf-8'});res.end(body)}
 const missing=()=>send(404,'Guide indisponible. Contactez la réception.')
 const file=path=>send(200,fs.readFileSync(path),types[path.split('.').pop()])
 try{
 const path=decodeURIComponent(req.url.split('?')[0])
 const local=req.socket.localAddress==='127.0.0.1'&&req.headers.host===admin
 if(!local&&(!lan||req.headers.host!==lan+':'+(req.socket.encrypted?port+1:port)))return missing()
 if(local&&(path==='/api'||path==='/account')){
 if(req.method!=='POST'||req.headers.origin!=='http://'+admin||req.headers['content-type']!=='application/json')return send(403,'Accès refusé')
 let chunks=[],size=0
 for await(const chunk of req){size+=chunk.length;if(size>(path==='/account'?32000000:8500000))return send(413,'Photos trop volumineuses');chunks.push(chunk)}
 const input=JSON.parse(Buffer.concat(chunks))
 if(path==='/account')return accounts.account(req,res,send,input)
 const {action,id,model,hotel}=input
 const workspace=accounts.owned(req,hotel)
 if(!workspace)return send(403,'Session expirée ou accès refusé.')
 const owner=db.prepare('SELECT hotel_id FROM rooms WHERE id=?').get(id)
 if(owner&&owner.hotel_id!==hotel)return send(403,'Accès refusé')
 if(!/^[a-f0-9-]{36}$/.test(id))throw Error()
 let token=db.prepare('SELECT token FROM rooms WHERE id=?').get(id)?.token
 if(['mobile-start','mobile-status','mobile-stop'].includes(action)){
  if(!token)return missing()
  const ours=mobile?.id===id
  if(action==='mobile-stop'&&ours)mobile.scan.stop()
  if(action==='mobile-start'&&!ours){
   if(mobile)return send(409,'Un essai est déjà en cours sur ce PC.')
   if(input.confirmShare!==true)return send(400,'Confirmez le partage du scanner.')
   const m=JSON.parse(db.prepare('SELECT body FROM rooms WHERE id=?').get(id).body)
   markers(m,token)
   const refs=input.visual===true?JSON.parse(fs.readFileSync('local-preview/refs.json','utf8')):[]
   const html=scanner.render(m.views,refs)
   mobileFailure=null
   const scan=scanner.tunnel(html,reason=>{mobile=null;mobileFailure=reason?{id,reason}:null})
   mobile={id,scan}
  }
  if(mobileFailure?.id===id&&action==='mobile-status')return send(503,mobileFailure.reason)
  const state=mobile?.id===id?mobile.scan.status():null
  return send(200,JSON.stringify(state?{...state,qr:state.url&&await qr.toDataURL(state.url,{width:330})}:{}),'application/json')
 }
 if(action==='publish'){
 if(mobile?.id===id)mobile.scan.stop()
 const body=JSON.stringify(clean({...model,hotel:workspace.name}))
 token??=randomBytes(24).toString('hex')
 db.prepare('INSERT OR REPLACE INTO rooms(id,token,body,hotel_id) VALUES(?,?,?,?)').run(id,token,body,hotel)
 }else if(action==='revoke'){
 if(mobile?.id===id)mobile.scan.stop()
 db.prepare('DELETE FROM rooms WHERE id=?').run(id);token=null
 }else if(action!=='status')throw Error()
 const url=token?guestOrigin()+'/g/'+token:null
 return send(200,JSON.stringify({url,lan:!!lan,qr:url&&await qr.toDataURL(url,{width:420})}),'application/json')
 }
 if(req.method!=='GET')return missing()
 if(local){
 if(path==='/login.jpg')return file(fs.existsSync('PHOTOS/login.jpg')?'PHOTOS/login.jpg':'apps/admin/room.svg')
 if(path==='/')return file('apps/admin/hotels.html')
 if(path==='/essai-ar'&&accounts.owned(req,new URL(req.url,'http://'+admin).searchParams.get('hotel'))&&fs.existsSync('local-preview/test-ar.html'))return file('local-preview/test-ar.html')
 if(path==='/editor'){
 const h=accounts.owned(req,new URL(req.url,'http://'+admin).searchParams.get('hotel'))
 if(!h)return send(403,'Accès refusé. Connectez-vous depuis la page d’accueil.')
 const published=db.prepare('SELECT id,body FROM rooms WHERE hotel_id=?').all(h.id).map(r=>({...JSON.parse(r.body),id:r.id}))
 const payload=JSON.stringify({id:h.id,name:h.name,legacy:h.legacy,revision:h.revision,drafts:JSON.parse(h.drafts),published:h.drafts?[]:published}).replaceAll('<','\\u003c')
 return send(200,fs.readFileSync('apps/admin/index.html','utf8').replace('<script src="suite.js">',()=>'<script>window.workspace='+payload+'</script><script src="workspace.js"></script><script src="suite.js">'),'text/html')
 }
 if(/^\/(workspace\.js|suite\.js|app\.js|tour\.css|publish\.js|room\.svg)$/.test(path))return file('apps/admin'+path)
 if(photos.some(n=>path==='/PHOTOS/Suite Fell/'+n))return file(path.slice(1))
 }
 if(path==='/jsqr.js')return file('node_modules/jsqr/dist/jsQR.js')
 if(path==='/jsqr-license')return send(200,fs.readFileSync('node_modules/jsqr/LICENSE'))
 if(path==='/jsfeat.js')return file('node_modules/jsfeat/build/jsfeat-min.js')
 if(['/vision.js','/ar.js','/concierge.js'].includes(path))return file('apps/guest'+path)
 const match=path.match(/^\/g\/([a-f0-9]{48})(?:\/(data|labels|\d+))?$/)
 if(!match)return missing()
 const row=db.prepare('SELECT body FROM rooms WHERE token=?').get(match[1])
 if(!row)return missing()
 if(!match[2])return file('apps/guest/guide.html')
 const m=JSON.parse(row.body)
 if(match[2]==='data'||match[2]==='labels'){
 markers(m,match[1])
 const labels=m.views.flatMap(v=>v.pins.map(p=>({name:p.name,view:v.title,marker:p.marker})))
 if(match[2]==='labels'){
  if(!local)return missing()
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const cards=labels.map(l=>'<article><strong>'+escape(l.name)+'</strong><div>'+escape(l.view)+'</div></article>')
  for(const [i,l] of labels.entries()){
   const svg=await qr.toString(l.marker,{type:'svg',margin:4})
   cards[i]=cards[i].replace(/<\/article>$/,()=>svg+'</article>')
  }
  return send(200,'<!doctype html><html lang="fr"><meta charset="utf-8"><title>Étiquettes RoomLens</title><style>body{font:14px system-ui;color:#183e36}main{display:grid;grid-template-columns:repeat(3,1fr)}article{border:1px dashed #bbb;padding:4mm;text-align:center;break-inside:avoid;overflow-wrap:anywhere}svg{display:block;width:42mm;margin:auto}button{padding:12px}@media print{header{display:none}}</style><header><h1>'+escape(m.name)+'</h1><p>Placez chaque étiquette près de son équipement. Réimprimez après changement du lien, du nom ou de l’ordre des repères.</p><button onclick="print()">Imprimer ou enregistrer en PDF</button></header><main>'+cards.join('')+'</main></html>','text/html')
 }

 // Load calibration only for the matching published views of the Suite Fell.
 if(fs.existsSync('local-preview/refs.json')){
  const sources={'Télécommande':'126378.jpg','Bouilloire':'126378.jpg','Téléphone':'Suite-Fell-standard-principale.jpg'}
  m.refs=JSON.parse(fs.readFileSync('local-preview/refs.json','utf8')).filter(ref=>
   m.views.some(v=>v.image===base+sources[ref.name]&&v.pins.some(p=>p.name===ref.name)))
 }
 m.views.forEach((v,i)=>v.image=path.slice(0,-4)+i)
 return send(200,JSON.stringify(m),'application/json')
 }
 const src=m.views[Number(match[2])]?.image
 if(!src)return missing()
 if(src.startsWith(base))return file(src.slice(6))
 return send(200,Buffer.from(src.split(',')[1],'base64'),'image/jpeg')
 }catch{return send(400,'Vérifiez les photos, les noms et les repères.')}
}
http.createServer(endpoint).listen(port,'127.0.0.1')
let listeners=[]
function bindWifi(ip){
 for(const server of listeners){server.close();server.closeAllConnections()}
 listeners=[];lan=ip
 if(!ip)return
 listeners.push(http.createServer(endpoint))
 if(tls)listeners.push(require('node:https').createServer(tls,endpoint))
 listeners.forEach((s,i)=>{
  s.on('error',error=>{console.error('Wi-Fi',error.message);if(lan===ip)lan=null})
  s.listen(port+i,ip)
 })
}
bindWifi(lan)
setInterval(()=>{const ip=network();if(ip!==lan)bindWifi(ip)},15000).unref()
console.log('http://'+admin)

