// Same decoded frames and time base for both implementations. Never opens a camera.
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const before=fs.existsSync('local-preview/vision.before.js')
const refs=JSON.parse(read('local-preview/refs.json'))
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage()
 await p.addScriptTag({path:'node_modules/jsfeat/build/jsfeat-min.js'})
 if(before)await p.addScriptTag({content:read('local-preview/vision.before.js').replace('const RoomVision','const Baseline')})
 await p.addScriptTag({path:'apps/guest/vision.js'})
 const files=[1,2].map(n=>'data:video/mp4;base64,'+fs.readFileSync('local-preview/films/room'+n+'.mp4').toString('base64'))
 const result=await p.evaluate(async({files,refs,old})=>{
  const frames=[]
  async function sample(src,parts){
   const v=document.createElement('video');v.muted=true;v.style.width='4px';document.body.append(v)
   await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=j;v.src=src})
   for(const [start,n,expected] of parts)for(let i=0;i<n;i++){
    const t=start+i*.10
    const ready=new Promise(r=>v.requestVideoFrameCallback(r))
    const seek=new Promise(r=>v.onseeked=r)
    v.currentTime=t
    await Promise.all([ready,seek])
    const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight
    c.getContext('2d',{willReadFrequently:true}).drawImage(v,0,0)
    frames.push({t,c,expected,reset:i===0})
   }
  }
  const tv=['Télécommande','Bouilloire']
  await sample(files[0],[[.08,12,tv]])
  await sample(files[1],[[.16,6,[]],[3.33,33,['Téléphone']],[8.12,3,null],[10.63,34,tv],[15.36,7,[]]])
  function measure(lib,bank){
   const tracking=lib.tracker?.(bank)
   const run=f=>tracking?tracking.update(f.c,f.c.width,f.c.height,f.t*1000):lib.detect(f.c,f.c.width,f.c.height,bank)
   for(const f of frames.slice(0,6))run(f)
   const durations=[],missing=[],extra=[],positions=[]
   let total=0,checks=0
   for(const f of frames){
    if(f.reset)tracking?.reset()
    const start=performance.now(),hits=run(f)
    durations.push(performance.now()-start)
    if(!f.expected)continue
    checks+=1;total+=f.expected.length
    for(const n of f.expected)if(!hits.some(h=>h.name===n))missing.push([f.t.toFixed(2),n])
    for(const h of hits)if(!f.expected.includes(h.name))extra.push([f.t.toFixed(2),h.name])
    positions.push([f.t,...hits.map(h=>[h.name,Math.round(h.x),Math.round(h.y)])])
   }
   durations.sort((a,b)=>a-b)
   const d=durations.length
   return {frames:d,checks,total,missing,extra,mean:durations.reduce((a,b)=>a+b)/d,median:durations[d>>1],p95:durations[Math.floor(d*.95)],positions}
  }
  // Check sudden scene changes without calling reset, plus movement of a known image.
  const out={before:old&&measure(Baseline,old),after:measure(RoomVision,refs)}
  const canvas=document.createElement('canvas')
  canvas.width=848;canvas.height=478
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const src=frames.find(f=>Math.abs(f.t-13.53)<.001).c
  const initial=RoomVision.detect(src,848,478,refs)
  if(initial.length!==2)throw Error('TV not detected')
  const engine=RoomVision.tracker(refs)
  const errors=[]
  let lost=0,time=0
  for(let i=0;i<32;i++){
   ctx.fillStyle='#454545';ctx.fillRect(0,0,848,478)
   ctx.save()
   ctx.translate(424+Math.sin(i/6)*45,239+Math.cos(i/7)*28)
   ctx.rotate(.09*Math.sin(i/8))
   const scale=1-.13*Math.sin(i/10)
   ctx.scale(scale,scale);ctx.translate(-424,-239)
   ctx.drawImage(src,0,0)
   const matrix=ctx.getTransform();ctx.restore()
   const hits=engine.update(canvas,848,478,time+=50)
   for(const label of initial){
    const expected=matrix.transformPoint(label)
    const hit=hits.find(p=>p.name===label.name)
    if(!hit)lost++
    else errors.push(Math.hypot(hit.x-expected.x,hit.y-expected.y))
   }
  }
  const cuts=[frames[12].c,src,frames.at(-1).c].map(c=>engine.update(c,848,478,time+=50).length)
  out.motion={lost,maxError:Math.max(...errors),avgError:errors.reduce((x,y)=>x+y,0)/errors.length,cuts}
  return out
 },{files,refs,old:before?JSON.parse(read('local-preview/refs.before.json')):null})
 fs.writeFileSync('local-preview/bench.json',JSON.stringify(result))
 for(const [name,metrics] of Object.entries(result))if(metrics){
  const {positions,...summary}=metrics;console.log(name,JSON.stringify(summary))
 }
 assert.deepEqual(result.motion.cuts,[0,2,0])
 assert.equal(result.after.extra.length,0)
 assert.equal(result.after.missing.length,0)
 assert.equal(result.motion.lost,0)
 assert(result.motion.maxError<6)
 }finally{await b.close()}
})()

