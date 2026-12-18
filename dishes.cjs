const fs=require('fs'),crypto=require('node:crypto')
const folder=hotel=>'private-models/'+hotel
const valid=id=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id)
exports.save=async(req,hotel)=>{
 const chunks=[]
 let size=0
 for await(const chunk of req){
  size+=chunk.length
  if(size>12*1024*1024)throw Error('Taille')
  chunks.push(chunk)
 }
 const bytes=Buffer.concat(chunks)
 if(size<28||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==size||bytes.toString('ascii',16,20)!=='JSON')throw Error('GLB')
 const gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
 if(!gltf.meshes?.length||gltf.extensionsUsed?.some(x=>/draco|basisu|meshopt/i.test(x))||[...gltf.buffers||[],...gltf.images||[]].some(x=>x.uri))throw Error('Ressources externes')
 const id=crypto.createHash('sha256').update(bytes).digest('hex')
 fs.mkdirSync(folder(hotel),{recursive:true})
 fs.writeFileSync(folder(hotel)+'/'+id+'.glb',bytes)
 return id
}
exports.clean=m=>Object.fromEntries(Object.entries(m.dishes||{}).filter(([label,id])=>valid(id)&&m.menu?.split('\n').map(x=>x.trim()).includes(label)).slice(0,80))
exports.read=(hotel,m,id)=>{
 if(!valid(id)||!Object.values(m.dishes||{}).includes(id))return
 const path=folder(hotel)+'/'+id+'.glb'
 if(fs.existsSync(path))return fs.readFileSync(path)
}
