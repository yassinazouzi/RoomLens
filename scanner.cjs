// A separate loopback listener exposes exactly one read-only document.
// Do not pass the guest URL, photos, metadata or hotel data to the public page.
const http=require('node:http'),fs=require('node:fs'),{randomBytes}=require('node:crypto')
const {spawn}=require('node:child_process')
const read=path=>fs.readFileSync(path,'utf8')
const inline=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>'
function render(views,refs){
 const template=read('apps/guest/guide.html')
 const dialog=template.match(/<dialog id="camera"[\s\S]*?<\/dialog>/)[0].replace('id="see"','id="see" hidden')
 const styles=template.match(/<style>[\s\S]*?<\/style>/)[0]
 const clean=views.map(v=>({pins:v.pins.map(({name,marker})=>({name,marker,note:'Étiquette reconnue.'}))}))
 const safe=value=>JSON.stringify(value).replaceAll('<','\\u003c')
 const lib=dir=>'/*'+read('node_modules/'+dir+'/LICENSE')+'*/\n'
 return '<!doctype html><html lang="fr"><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>RoomLens · Scanner</title>'+styles+
 '<main style="max-width:600px"><small>RoomLens · Essai mobile</small><h1>Scanner AR</h1><p>'+
 (refs.length?'Orientez le téléphone en paysage vers le meuble TV ou le bureau de la Suite Fell. Le repérage repose sur la disposition filmée et reste approximatif.':'Cadrez une étiquette imprimée pour cette chambre.')+
 '</p><button id="launch" class="sel">Activer la caméra</button><p>Utilisez Chrome ou Safari et autorisez la caméra. Les images restent sur cet appareil.</p></main>'+dialog+
 inline('const $=id=>document.getElementById(id)')+
 inline(lib('jsqr')+read('node_modules/jsqr/dist/jsQR.js'))+
 (refs.length?inline(lib('jsfeat')+read('node_modules/jsfeat/build/jsfeat-min.js'))+inline(read('apps/guest/vision.js')):'')+
 inline(read('apps/guest/ar.js')+'\ninstallCamera('+safe(clean)+',()=>{},'+safe(refs)+')')+'</html>'
}
function tunnel(html,onEnd,launch=spawn){
 const route='/'+randomBytes(20).toString('hex')
 const expires=Date.now()+1800000
 let child,closed=false,url='',logs='',connected=false
 const server=http.createServer((req,res)=>{
  if(closed||Date.now()>=expires||req.url!==route||req.method!=='GET'){
   res.writeHead(404);res.end();return
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(self), microphone=()','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; media-src blob:; frame-ancestors 'none'"})
  res.end(html)
 })
 function stop(reason=''){
  if(closed)return
  closed=true
  clearTimeout(expiry);clearTimeout(timeout)
  child?.kill();server.close();server.closeAllConnections()
  process.off('exit',exit)
  onEnd(reason)
 }
 const exit=()=>stop()
 process.once('exit',exit)
 const expiry=setTimeout(exit,1800000)
 const timeout=setTimeout(()=>{if(!connected||!url)stop('Connexion Cloudflare indisponible. Réessayez.')},45000)
 const fail=()=>stop('Impossible de lancer le scanner. Vérifiez Cloudflare et la connexion Internet.')
 server.once('error',fail)
 server.listen(0,'127.0.0.1',()=>{
  if(closed)return
  const target='http://127.0.0.1:'+server.address().port
  child=launch('cloudflared',['tunnel','--no-autoupdate','--protocol','http2','--url',target],{windowsHide:true,stdio:['ignore','ignore','pipe']})
  child.once('error',fail);child.once('exit',fail)
  child.stderr.on('data',chunk=>{
   logs=(logs+chunk).slice(-6000)
   const match=logs.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/)
   if(match)url=match[0]+route
   if(logs.includes('Registered tunnel connection'))connected=true
  })
 })
 return {stop,status:()=>({expires,url:connected&&!closed?url:''})}
}
module.exports={render,tunnel}
