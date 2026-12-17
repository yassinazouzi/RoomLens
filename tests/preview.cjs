const fs=require('node:fs'),{chromium}=require('playwright-core')
const db=new(require('node:sqlite').DatabaseSync)('roomlens.sqlite',{readOnly:true})
const room=db.prepare('SELECT token FROM rooms WHERE json_extract(body,\'$.name\')=?').get('Suite Fell')||db.prepare('select token from rooms where hotel_id is null').get()
if(!room)throw Error('Suite indisponible')
const url='http://127.0.0.1:4173/g/'+room.token
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage()
p.setDefaultTimeout(3500)
await p.goto(url+'/labels')
fs.mkdirSync('local-preview',{recursive:true})
console.log(await p.locator('article').count())
for(const [name,label] of [['telecommande','TélécommandeMeuble TV'],['thermostat','Thermostat Siemens']]){
await p.locator('article').filter({hasText:label}).first().screenshot({path:'local-preview/'+name+'.png'})
}
fs.writeFileSync('local-preview/etiquettes.html',await p.content())
await p.goto(url)
await p.click('#help')
await p.getByText('Win el télécommande ?').click()
console.log(await p.locator('#conversation button').count())
fs.writeFileSync('local-preview/visite.html','<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url='+url+'"><a href="'+url+'">Suite Fell</a>')
}finally{await b.close()}
})()
