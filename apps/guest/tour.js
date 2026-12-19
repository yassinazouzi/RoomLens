function createTour(root,views,open){
 const entries=views.map((v,i)=>({v,i})).filter(({v})=>v.panorama||v.title==='Panorama')
 entries.sort((a,b)=>Number(!!b.v.panorama)-Number(!!a.v.panorama))
 let dispose=()=>{},version=0
 function stop(){version++;dispose();dispose=()=>{}}
 async function display(which=0){
  stop()
  const id=version,{v,i}=entries[which]
  root.replaceChildren()
  const frame=document.createElement('div'),hint=document.createElement('p'),controls=document.createElement('div')
  frame.className='panoFrame';controls.className='tools';controls.dir='ltr'
  root.append(hint,frame,controls)
  function action(parent,label,run){
   const b=document.createElement('button');b.textContent=label;b.onclick=run;parent.append(b);return b
  }
  if(entries.length>1){
   const select=document.createElement('select')
   entries.forEach(({v},n)=>select.add(new Option(guestLocale.translate(v.title),n,false,n===which)))
   select.onchange=()=>display(+select.value)
   select.setAttribute('aria-label',guestLocale.translate('Visite 360°'))
   hint.before(select)
  }
  const img=new Image();img.src=v.image;img.alt=guestLocale.translate(v.title)
  try{await img.decode()}catch{if(version===id)hint.textContent='Photo indisponible';return}
  if(version!==id)return
  const pins=v.pins.map((p,j)=>{
   const b=action(frame,String(j+1),()=>open(i,j))
   b.className='tourPin';b.setAttribute('aria-label',guestLocale.translate(p.name))
   return b
  })
  function drag(el,move){
   let last
   el.onpointerdown=e=>{
    if(e.target.closest('button'))return
    el.setPointerCapture(e.pointerId);last=e
   }
   el.onpointermove=e=>{
    if(!last||last.pointerId!==e.pointerId)return
    move(e.clientX-last.clientX,e.clientY-last.clientY);last=e
   }
   el.onlostpointercapture=()=>last=null
  }
  function flat(){
   frame.replaceChildren();controls.replaceChildren()
   hint.textContent='Vue partielle · Faites glisser pour explorer'
   const strip=document.createElement('div');strip.className='panoStrip'
   strip.append(img,...pins);frame.append(strip)
   pins.forEach((b,j)=>{b.style.left=v.pins[j].x+'%';b.style.top=v.pins[j].y+'%'})
   frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2
   drag(frame,dx=>frame.scrollLeft-=dx)
   for(const n of [-1,1])action(controls,n<0?'←':'→',()=>frame.scrollBy({left:n*frame.clientWidth*.65,behavior:'smooth'}))
  }
  if(!v.panorama)flat()
  else try{
   const T=await import('/three.module.min.js')
   if(version!==id)return
   const renderer=new T.WebGLRenderer({antialias:true})
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(74,1,.1,10)
   const texture=new T.Texture(img);texture.needsUpdate=true;texture.colorSpace=T.SRGBColorSpace
   const sphere=new T.Mesh(new T.SphereGeometry(4,96,64).scale(-1,1,1),new T.MeshBasicMaterial({map:texture}))
   scene.add(sphere)
   frame.prepend(renderer.domElement)
   const point=(u,v)=>new T.Vector3(Math.cos(u)*Math.cos(v),Math.sin(v),Math.sin(u)*Math.cos(v))
   const coords=v.pins.map(p=>point(p.x*Math.PI/50,(50-p.y)*Math.PI/100))
   let yaw=Math.PI,pitch=0
   function render(){
    camera.lookAt(point(yaw,pitch));camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    pins.forEach((b,j)=>{
     const p=coords[j].clone().project(camera)
     b.hidden=p.z>1||Math.abs(p.x)>.96||Math.abs(p.y)>.94
     b.style.left=(p.x+1)*50+'%';b.style.top=(1-p.y)*50+'%'
    })
   }
   const resize=new ResizeObserver(()=>{
    if(version!==id)return
    const w=frame.clientWidth,h=frame.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h)
    camera.aspect=w/h;render()
   })
   resize.observe(frame)
   dispose=()=>{resize.disconnect();sphere.geometry.dispose();sphere.material.dispose();texture.dispose();renderer.dispose()}
   hint.textContent='Vue 360° · Faites glisser pour regarder autour de vous'
   drag(frame,(dx,dy)=>{
    yaw-=dx*.005;pitch=Math.min(1.54,Math.max(-1.54,pitch+dy*.005));render()
   })
   for(const n of [-1,1])action(controls,n<0?'←':'→',()=>{yaw+=n*Math.PI/6;render()})
   for(const n of [1,-1])action(controls,n>0?'−':'+',()=>{camera.fov=Math.min(105,Math.max(32,camera.fov+n*10));render()})
   action(controls,'Recentrer',()=>{yaw=Math.PI;pitch=0;camera.fov=74;render()})
  }catch{flat();hint.textContent='Mode panorama · 3D indisponible'}
  const links=document.createElement('div');links.className='tools';root.append(links)
  v.pins.forEach((p,j)=>action(links,(j+1)+' · '+p.name,()=>open(i,j)))
 }
 return {stop,display,select:i=>display(entries.findIndex(entry=>entry.i===i)),label:entries.length?(entries[0].v.panorama?'Visite 360°':'Panorama'):''}
}
