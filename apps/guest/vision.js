// Coordinates in this module are relative to a 700px long edge, except for
// the LK pyramid and the results returned to the screen.
const RoomVision=(()=>{
 const cv=jsfeat
 const slots=new Proxy([], {get(a,k){return a[k]??(a[k]=new cv.keypoint_t())}})
 const buffer=document.createElement('canvas')
 const ctx=buffer.getContext('2d',{willReadFrequently:true})
 const gray=new cv.matrix_t(1,1,cv.U8C1_t)
 const descriptors=new cv.matrix_t(32,380,cv.U8C1_t)
 const banks=new WeakMap()
 cv.fast_corners.set_threshold(13)
 function sample(source,width,height,dest){
  if(buffer.width!==width||buffer.height!==height){buffer.width=width;buffer.height=height}
  ctx.drawImage(source,0,0,width,height)
  cv.imgproc.grayscale(ctx.getImageData(0,0,width,height).data,width,height,dest)
 }
 function describe(source,w,h,scale){
  const width=Math.round(w*scale/Math.max(w,h)),height=Math.round(h*scale/Math.max(w,h))
  if(width<48||height<48)return []
  gray.resize(width,height,1)
  sample(source,width,height,gray)
  const count=cv.fast_corners.detect(gray,slots,20)
  const points=Array.prototype.slice.call(slots,0,count).sort((a,b)=>b.score-a.score)
  if(!points.length)return points
  if(points.length>380)points.length=380
  for(const p of points)p.angle=0
  cv.imgproc.gaussian_blur(gray,gray,5,1.25)
  cv.orb.describe(gray,points,points.length,descriptors)
  return points
 }
 // Export stable copies only during calibration. Runtime uses packed 32-bit words.
 function features(source,w,h,scale=700){
  return describe(source,w,h,scale).map(({x,y},i)=>({
   x:x*700/scale,y:y*700/scale,d:Array.from(descriptors.buffer.i32.subarray(8*i,8*i+8))
  }))
 }
 function popcount(x){
  x-=((x>>>1)&0x55555555)
  x=(x&0x33333333)+((x>>>2)&0x33333333)
  return (((x+(x>>>4))&0x0f0f0f0f)*0x01010101)>>>24
 }
 function compile(refs){
  if(banks.has(refs))return banks.get(refs)
  // Adjacent objects share many scene features. Match each descriptor once.
  const ids=new Map(),words=[]
  const groups=refs.map(ref=>({ref,ids:ref.keys.map(k=>{
   const key=k.d.join(',')
   if(!ids.has(key)){ids.set(key,ids.size);words.push(...k.d)}
   return ids.get(key)
  })}))
  const table={groups,words:Int32Array.from(words),index:new Int32Array(ids.size),dist:new Uint8Array(ids.size)}
  banks.set(refs,table)
  return table
 }
 function nearest({words,index,dist},count){
  const live=descriptors.buffer.i32
  for(let n=0;n<index.length;n++){
   let best=66,second=90,found=-1
   const i=n*8
   for(let j=0;j<count*8;j+=8){
    let d=popcount(words[i]^live[j])+popcount(words[i+1]^live[j+1])+
          popcount(words[i+2]^live[j+2])+popcount(words[i+3]^live[j+3])
    if(d>=second)continue
    d+=popcount(words[i+4]^live[j+4])+popcount(words[i+5]^live[j+5])
    if(d>=second)continue
    d+=popcount(words[i+6]^live[j+6])+popcount(words[i+7]^live[j+7])
    if(d<best){second=best;best=d;found=j>>3}
    else if(d<second)second=d
   }
   index[n]=best<second*.84?found:-1
   dist[n]=best
  }
 }
 // Estimate a similarity transform, then refit on all consistent matches.
 // A two-point hypothesis on its own can jitter badly on the edge of a cabinet.
 function fit(ref,pairs){
  const n=pairs.length
  if(n<6)return null
  let best=null,score=5,loss=Infinity
  outer:for(let i=1;i<n;i++)for(let j=0;j<i;j++){
   const {r,p}=pairs[i],other=pairs[j]
   const x=other.r.x-r.x,y=other.r.y-r.y,z=x*x+y*y
   if(z<800)continue
   const dx=other.p.x-p.x,dy=other.p.y-p.y
   const a=(dx*x+dy*y)/z,b=(dy*x-dx*y)/z
   if(a<.58||a>1.85||Math.abs(b)>.34*a)continue
   const tx=p.x-a*r.x+b*r.y,ty=p.y-b*r.x-a*r.y
   let total=0,near=0,cost=0
   for(let l=0;l<n;l++){
    const {p:q,r:k}=pairs[l]
    const ex=q.x-(a*k.x-b*k.y+tx),ey=q.y-(b*k.x+a*k.y+ty)
    const err=ex*ex+ey*ey
    if(err<49){
     total++;cost+=err
     if((k.x-ref.x)**2+(k.y-ref.y)**2<4900)near++
    }
    if(n-l-1+total<score)break
   }
   if(near>=3&&total>=6&&(total>score||(total===score&&cost<loss))){
    best={a,b,tx,ty};score=total;loss=cost
    if(score===n&&loss/n<4)break outer
   }
  }
  if(!best)return null
  const {a,b,tx,ty}=best
  const inliers=pairs.filter(({p,r})=>(p.x-(a*r.x-b*r.y+tx))**2+(p.y-(b*r.x+a*r.y+ty))**2<49)
  let rx=0,ry=0,px=0,py=0
  for(const {p,r} of inliers){rx+=r.x;ry+=r.y;px+=p.x;py+=p.y}
  rx/=score;ry/=score;px/=score;py/=score
  let dot=0,cross=0,len=0
  for(const {p,r} of inliers){
   const x=r.x-rx,y=r.y-ry
   dot+=x*(p.x-px)+y*(p.y-py)
   cross+=x*(p.y-py)-y*(p.x-px)
   len+=x*x+y*y
  }
  if(len<score*55)return null
  const x=px+(dot*(ref.x-rx)-cross*(ref.y-ry))/len
  const y=py+(cross*(ref.x-rx)+dot*(ref.y-ry))/len
  return {name:ref.name,x,y,score,ref,inliers}
 }
 function search(source,w,h,refs){
  const table=compile(refs),best=new Map(),long=Math.max(w,h)
  for(const size of [700,480]){
   const pts=describe(source,w,h,size)
   if(pts.length<6)continue
   nearest(table,pts.length)
   for(const {ref,ids} of table.groups){
    const used=new Map()
    for(let i=0;i<ids.length;i++){
     const idx=table.index[ids[i]],dist=table.dist[ids[i]]
     if(idx<0||used.get(idx)?.dist<=dist)continue
     const {x,y}=pts[idx]
     used.set(idx,{p:{x:x*700/size,y:y*700/size},r:ref.keys[i],dist})
    }
    const hit=fit(ref,[...used.values()].sort((a,b)=>a.dist-b.dist).slice(0,38))
    if(!hit||hit.score<=(best.get(hit.name)?.score||0))continue
    if(hit.x>0&&hit.x<w*700/long&&hit.y>0&&hit.y<h*700/long)best.set(hit.name,hit)
   }
   // A strong result for all objects in this area needs no second pass.
   if(best.size&&[...best.values()].every(h=>h.score>=16)&&
    (best.has('Téléphone')||best.has('Bouilloire')&&best.has('Télécommande')))break
  }
  return [...best.values()]
 }
 function screen(hits,w,h){
  const s=Math.max(w,h)/700
  return hits.map(({name,x,y,score})=>({name,x:x*s,y:y*s,score})).sort((a,b)=>a.name.localeCompare(b.name))
 }
 function tracker(refs){
  const length=448,ratio=length/700
  let prev,curr,tracks=[],last=-Infinity,anchor=-Infinity,steps=0
  const reset=()=>{tracks=[];last=anchor=-Infinity;steps=0}
  function pyramid(w,h){
   const p=new cv.pyramid_t(3)
   p.allocate(w,h,cv.U8C1_t)
   return p
  }
  function follow(){
   const pairs=tracks.flatMap(h=>h.inliers),n=pairs.length
   const from=new Float32Array(n*2),to=new Float32Array(n*2),back=new Float32Array(n*2)
   const forward=new Uint8Array(n),reverse=new Uint8Array(n)
   for(let i=0;i<n;i++){
    from[i*2]=pairs[i].p.x*ratio
    from[i*2+1]=pairs[i].p.y*ratio
   }
   cv.optical_flow_lk.track(prev,curr,from,to,n,13,12,forward,.03)
   cv.optical_flow_lk.track(curr,prev,to,back,n,13,12,reverse,.03)
   let i=0
   const next=[]
   for(const t of tracks){
    const valid=[]
    for(const {r} of t.inliers){
     const k=i++,j=k*2
     if(!forward[k]||!reverse[k]||(from[j]-back[j])**2+(from[j+1]-back[j+1])**2>1.5)continue
     valid.push({p:{x:to[j]/ratio,y:to[j+1]/ratio},r})
    }
    const hit=fit(t.ref,valid)
    if(!hit||hit.score<t.score*.5||hit.x<0||hit.y<0||hit.x*ratio>=curr.data[0].cols||hit.y*ratio>=curr.data[0].rows)return null
    next.push(hit)
   }
   return next
  }
  function update(source,w,h,time){
   const k=length/Math.max(w,h),width=Math.round(w*k),height=Math.round(h*k)
   if(!curr||curr.data[0].cols!==width||curr.data[0].rows!==height){
    reset();prev=pyramid(width,height);curr=pyramid(width,height)
   }
   sample(source,width,height,curr.data[0])
   curr.build(curr.data[0],true)
   let next=null
   if(tracks.length&&time>last&&time-last<=180&&time-anchor<340&&steps<6)next=follow()
   if(!next){next=search(source,w,h,refs);anchor=time;steps=0}
   else steps++
   tracks=next;last=time
   const swap=prev;prev=curr;curr=swap
   return screen(tracks,w,h)
  }
  return {reset,update}
 }
 function focusControl(refs,host,refresh){
  const box=document.createElement('label'),field=document.createElement('select')
  box.textContent='Trouver un objet '
  box.style.cssText='display:block;margin:10px 0;font-size:14px'
  field.id='focusObject'
  field.style.cssText='max-width:100%;padding:9px;border:1px solid #cdd8d3;background:white;color:#143d34;font:inherit;border-radius:9px'
  field.add(new Option('Tous les repères',''))
  for(const name of new Set(refs.map(r=>r.name)))field.add(new Option(name,name))
  box.append(field);host.after(box)
  field.onchange=refresh
  return {box,filter:hits=>field.value?hits.filter(h=>h.name===field.value):hits,
   hint:()=>!field.value?'Cadrez un objet avec son environnement. Gardez le téléphone stable.':/téléphone|brochure|magazine|livre|dépliant|carte qr/i.test(field.value)?'Visez le bureau derrière le lit.':/bouilloire|tasses|télécommande|guide tv/i.test(field.value)?'Visez le meuble TV.':'Cadrez la zone de cet équipement.'}
 }
 return {focusControl,features,detect:(source,w,h,refs)=>screen(search(source,w,h,refs),w,h),tracker}
})()
