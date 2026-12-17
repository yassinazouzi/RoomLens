const fs=require('node:fs'),{chromium}=require('playwright-core'),assert=require('node:assert')
const read=f=>fs.readFileSync(f,'utf8')
const refs=read('local-preview/film-refs.json')
const clips=[1,2].map(i=>'data:video/mp4;base64,'+fs.readFileSync('local-preview/films/room'+i+'.mp4').toString('base64'))
const scripts=['/*'+read('node_modules/jsfeat/LICENSE')+'*/',read('node_modules/jsfeat/build/jsfeat-min.js'),read('apps/guest/vision.js'),'const films='+JSON.stringify(clips)+',refs='+refs].map(s=>'<script>'+s+'</script>').join('\n')
const file='local-preview/test-ar.html'
fs.writeFileSync(file,read('apps/guest/lab.html').replace('<!--SCRIPTS-->',()=>scripts))
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({viewport:{width:1160,height:780}})
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>console.log(e.message))
 await p.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
 await p.waitForSelector('#pins b')
 await p.click('[data-time="5.3"]');await p.waitForSelector('#pins [title="Brochure rouge"]')
 console.log('bureau',await p.locator('#pins span').count())
 for(const [time,name] of [[.4,'Télécommande'],[5.3,'Téléphone'],[12.3,'Bouilloire'],[13.5,'Télécommande']]){
 await p.click('[data-time="'+time+'"]')
 await p.waitForFunction(([time,name])=>Math.abs(document.querySelector('video').currentTime-time)<.02&&Array.from(document.querySelectorAll('#pins span')).some(dot=>dot.title===name),[time,name])
 console.log(time,await p.innerText('#pins'))
 }
 await p.selectOption('#focusObject','Télécommande')
 assert.equal(await p.innerText('#pins'),'Télécommande')
 await p.selectOption('#focusObject','Téléphone')
 assert.equal(await p.innerText('#pins'),'')
 await p.selectOption('#focusObject','')
 await p.screenshot({path:'local-preview/lab.png'})
 await p.setViewportSize({width:390,height:820})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.click('#play')
 await p.waitForFunction(()=>document.querySelector('video').currentTime>13.8)
 }finally{await b.close()}
})()

