const {chromium}=require('playwright-core'),assert=require('node:assert')
const server=require('node:child_process').spawn(process.execPath,['server.cjs'],{env:{...process.env,ROOMLENS_TEST:'1',ROOMLENS_PORT:'4189'},stdio:'inherit'})
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await (await browser.newContext()).newPage(),g=await browser.newPage({viewport:{width:390,height:840}})
 for(const page of [p,g]){page.setDefaultTimeout(4500);page.on('pageerror',console.error)}
 await p.goto('http://127.0.0.1:4189/?inscription')
 assert.equal(await p.innerText('#submit'),'Créer mon compte')
 await p.fill('#email','test@example.test')
 await p.fill('#pass','court')
 await p.click('#submit')
 assert.match(await p.innerText('#feedback'),/12/)
 await p.fill('#email','test@example.test')
 await p.fill('#pass','example-password-123')
 await p.click('#submit')
 await p.fill('#hotel','Hôtel A')
 await p.click('#create button')
 await p.waitForSelector('#list a')
 const first=await p.locator('#list a').first().getAttribute('href')
 await p.fill('#hotel','Hôtel B')
 await p.click('#create button')
 await p.waitForSelector('#list a:nth-child(2)')
 await p.locator('#list a').first().click()
 await p.waitForSelector('#rooms')
 await p.fill('#note','Seulement chez A')
 await p.click('a[href="/"]')
 await p.locator('#list a').last().click()
 assert.notEqual(await p.inputValue('#note'),'Seulement chez A')
 await p.click('a[href="/"]')
 await p.locator('#list a').first().click()
 assert.equal(await p.inputValue('#note'),'Seulement chez A')
 const other=await browser.newPage()
 await other.goto('http://127.0.0.1:4189/')
 await other.click('#toggle')
 await other.fill('#email','other@example.test')
 await other.fill('#pass','example-password-123')
 await other.click('#submit')
 await other.waitForSelector('#dashboard')
 assert.equal((await other.request.get('http://127.0.0.1:4189'+first)).status(),403)
 for(const action of ['save','publish','status','revoke']){
 const id=first.split('=')[1]
 const r=await other.request.post('http://127.0.0.1:4189/'+(action==='save'?'account':'api'),{headers:{Origin:'http://127.0.0.1:4189'},data:{action,id,hotel:id}})
 assert.equal(r.status(),403)
 }
 await p.getByRole('button',{name:'Guide et QR'}).click()
 await p.waitForSelector('#publication')
 assert.equal(await p.locator('dialog[open]').count(),0)
 await p.getByText('← Configurateur').click()
 await p.getByRole('button',{name:'Guide et QR'}).click()
 await p.fill('#bar','TEST')
 await p.click('#publish')
 await p.waitForSelector('#publicLink')
 for(const width of [390,1366]){
 await p.setViewportSize({width,height:810})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 const url=await p.getAttribute('#publicLink','href')
 assert((await p.getAttribute('#code','src')).startsWith('data:image/png'))
 await g.goto(url)
 await g.waitForSelector('#stage button')
 assert(await g.evaluate(async()=>{await document.querySelector('img').decode();return document.documentElement.scrollWidth<=innerWidth}))
 await g.fill('#query','win el telecommande')
 await g.press('#query','Enter')
 assert.match(await g.innerText('#label'),/Télécommande/)
 await g.getByText('2 · Minibar').click()
 await g.click('#jump')
 assert.match(await g.innerText('article'),/TEST/)
 const lab=await p.context().newPage()
 const demo=await p.locator('#demoAR').evaluate(a=>a.href)
 assert.equal((await other.request.get(demo)).status(),404)
 assert.equal((await lab.goto(demo)).status(),200)
 await lab.click('[data-time="12.3"]');await lab.waitForSelector('#pins [title="Télécommande"]')
 const sticker=Buffer.from(await lab.evaluate(()=>{
  const video=document.querySelector('video'),c=document.createElement('canvas')
  c.width=video.videoWidth;c.height=video.videoHeight
  c.getContext('2d').drawImage(video,0,0)
  return c.toDataURL().split(',')[1]
 }),'base64')
 await g.click('#launch')
 assert.equal(await g.locator('#switch').count(),0)
 await g.setInputFiles('#capture',{name:'sticker.png',mimeType:'image/png',buffer:sticker})
 await g.waitForSelector('#found')
 assert.match(await g.innerText('#object'),/Télécommande/)
 assert.match(await g.innerText('#instructions'),/bouton rouge/)
 await g.click('#closeCamera')
 await g.click('#help')
 await g.getByText('Win el télécommande ?').click()
 assert.match(await g.innerText('#conversation'),/meuble blanc/)
 await g.fill('#question','Prix du minibar')
 await g.press('#question','Enter')
 assert.match(await g.innerText('#conversation'),/réception/)
 const live=await browser.newPage()
 await live.addInitScript(async src=>{
  navigator.mediaDevices.getUserMedia=async()=>{
   const im=new Image();im.src=src;await im.decode()
   const c=document.createElement('canvas');c.width=848;c.height=478
   const ctx=c.getContext('2d')
   const draw=()=>{ctx.fillStyle='white';ctx.fillRect(0,0,480,360);ctx.drawImage(im,0,0)}
   draw();setInterval(draw,100)
   window.testStream=c.captureStream(10);return testStream
  }
 },'data:image/png;base64,'+sticker.toString('base64'))
 await live.goto(await p.locator('#desktop').evaluate(a=>a.href))
 await live.click('#launch')
 await live.waitForSelector('#found',{timeout:4000})
 assert.match(await live.innerText('#instructions'),/bouton rouge/)
 await live.click('#closeCamera')
 await live.waitForFunction(()=>!window.testStream.active)
 await p.fill('#bar','MODIFICATION')
 assert.equal((await (await g.request.get(url+'/data')).json()).bar,'TEST')
 await p.click('#publish');await p.waitForSelector('#publish:enabled')
 assert.equal((await (await g.request.get(url+'/data')).json()).bar,'MODIFICATION')
 p.on('dialog',d=>d.accept())
 await p.click('#revoke');await p.click('#yesOff');await p.waitForSelector('#share',{state:'hidden'})
 assert.equal((await g.request.get(url)).status(),404)
 assert.equal((await g.request.get(url+'/0')).status(),404)
 console.log('OK')
 }finally{await browser.close();server.kill()}
})()







