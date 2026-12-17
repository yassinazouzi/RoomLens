const {render,tunnel}=require('../scanner.cjs')
const assert=require('node:assert'),{EventEmitter}=require('node:events'),fs=require('node:fs')
const {chromium}=require('playwright-core')
const refs=require('../local-preview/refs.json')
const html=render([{image:'PRIVATE_PHOTO',pins:[{name:'Téléphone',marker:'RL:demo',note:'PRIVATE_NOTE'}]}],refs)
assert(!html.includes('PRIVATE_')&&!html.includes('data:video/'))
let base,killed=false
function fakeLaunch(cmd,args){
 base=args.at(-1)
 const cp=new EventEmitter()
 cp.stderr=new EventEmitter();cp.kill=()=>killed=true
 setImmediate(()=>cp.stderr.emit('data','https://simulation.trycloudflare.com Registered tunnel connection'))
 return cp
}
;(async()=>{
 const scan=tunnel(html,()=>{},fakeLaunch)
 const b=await chromium.launch({channel:'msedge'})
 try{
 const url=base+new URL(scan.status().url).pathname
 assert.equal((await fetch(base+'/')).status,404)
 const p=await b.newPage({viewport:{width:390,height:800}})
 p.on('pageerror',e=>console.log(e.message))
 p.setDefaultTimeout(6500)
 await p.goto(url)
 const clip='data:video/mp4;base64,'+fs.readFileSync('local-preview/films/room2.mp4').toString('base64')
 await p.evaluate(async src=>{
 const v=document.createElement('video');v.style.width="1px";document.body.append(v);v.src=URL.createObjectURL(new Blob([Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0))],{type:'video/mp4'}));v.muted=true
 await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(new Error('Video error'))})
 await new Promise(r=>{v.requestVideoFrameCallback(r);v.currentTime=13.5})
 const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight
 const ctx=c.getContext('2d')
 setInterval(()=>ctx.drawImage(v,0,0),100)
 navigator.mediaDevices.getUserMedia=async()=>window.stream=c.captureStream(10)
 },clip)
 await p.click('#launch')
 await p.waitForSelector('#found')
 console.log(await p.innerText('#object'))
 assert.match(await p.innerText('#object'),/Télécommande/)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.click('#pause')
 assert(await p.evaluate(()=>document.getElementById('cameraVideo').paused))
 for(const [width,height] of [[390,800],[820,390]]){
  await p.setViewportSize({width,height})
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert(await p.evaluate(()=>{
   const [v,c]=['cameraVideo','feed'].map(id=>document.getElementById(id).getBoundingClientRect())
   return v.width>100&&v.height>100&&Math.abs(c.width-v.width)<2&&Math.abs(c.height-v.height)<2&&Math.abs(v.top-c.top)<2
  }))
  await p.screenshot({path:'local-preview/scanner-'+width+'.png'})
 }
 await p.click('#pause')
 await p.waitForFunction(()=>!document.getElementById('cameraVideo').paused)
 await p.selectOption('#focusObject','Télécommande')
 assert.equal(await p.innerText('#object'),'Télécommande')
 await p.selectOption('#focusObject','Téléphone')
 await p.waitForSelector('#found',{state:'hidden'})
 await p.selectOption('#focusObject','')
 await p.click('#switch')
 await p.waitForSelector('#found',{state:'hidden'})
 await p.click('#switch')
 await p.waitForSelector('#found')
 await p.click('#closeCamera')
 await p.waitForFunction(()=>!window.stream.active)
 console.log('Mobile OK')
 }finally{scan.stop();assert(killed);await b.close()}
})()

