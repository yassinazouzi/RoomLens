const {chromium}=require('playwright-core')
const fs=require('node:fs'),assert=require('node:assert')
const clips=[1,2].map(i=>'data:video/mp4;base64,'+fs.readFileSync('local-preview/films/room'+i+'.mp4').toString('base64'))
async function run(){
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage()
 await p.addScriptTag({path:'node_modules/jsfeat/build/jsfeat-min.js'})
 await p.addScriptTag({path:'apps/guest/vision.js'})
 p.on('console',x=>console.log(x.text()))
 const refs=await p.evaluate(async clips=>{
 const films=await Promise.all(clips.map(src=>new Promise((resolve,reject)=>{
 const v=document.createElement('video');document.body.append(v);v.muted=true;v.onloadeddata=()=>resolve(v);v.onerror=()=>reject('Video unavailable');v.src=src
 })))
 async function seek(v,time){
 await Promise.all([new Promise(r=>v.onseeked=r),new Promise(r=>v.requestVideoFrameCallback(()=>r()))].concat([v.currentTime=time]))
 }
 // Reference centers expressed as percentages of the video frame.
 const refs=[]
 for(const [i,t,items] of [
 [0,.25,[['Bouilloire',51.5,40],['Télécommande',58,49]]],
 [1,4.5,[['Téléphone',38,71]]],
 [1,6.5,[['Téléphone',52,72]]],
 [1,11,[['Bouilloire',30,44],['Télécommande',41,38]]],
 [1,12,[['Bouilloire',39,33],['Télécommande',55,27]]],
 [1,13,[['Bouilloire',48,28],['Télécommande',68,24]]]
 ]){
 const v=films[i];await seek(v,t)
 const all=RoomVision.features(v,v.videoWidth,v.videoHeight)
 for(const [name,cx,cy] of items){
 const x=cx*7,y=cy*7*v.videoHeight/v.videoWidth
 const keys=all.filter(k=>Math.hypot(k.x-x,k.y-y)<110).slice(0,70)
 console.log(name,t,keys.length)
 if(keys.length>=6)refs.push({name,x,y,keys})
 }
 }
 const found=new Set()
 for(const [i,times] of [[0,[.05,.4,.55,.85,1.3,1.7]],[1,[.5,2,3,3.8,4.15,4.8,5.3,6.15,6.7,7.6,8.5,9.5,10.8,11.4,11.7,12.3,12.7,13.5,13.85,14.6,15.4,16,17.5]]]){
 const v=films[i]
 for(const t of times){
 await seek(v,t)
 const hits=RoomVision.detect(v,v.videoWidth,v.videoHeight,refs)
 console.log(i+1,t,hits.map(h=>h.name+' '+Math.round(100*h.x/v.videoWidth)+','+Math.round(100*h.y/v.videoHeight)+' ('+h.score+')').join(' '))
 for(const h of hits)found.add(h.name)
 if(i===1&&(t<2.5||t>15))if(hits.length)throw Error('False positive '+t)
 }
 }
 if(found.size<3)throw Error('Missing detection')
 return refs
 },clips)
 assert(refs.length)
 fs.writeFileSync('local-preview/refs.json',JSON.stringify(refs))
 }finally{await b.close()}
}
run()

