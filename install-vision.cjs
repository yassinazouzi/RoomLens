const fs=require('node:fs')
const target='local-preview/objects.tflite'
;(async()=>{
 const response=await fetch('https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float32/1/efficientdet_lite0.tflite')
 if(!response.ok)throw Error(response.statusText)
 const bytes=Buffer.from(await response.arrayBuffer())
 if(require('node:crypto').createHash('sha256').update(bytes).digest('hex')!=='40338edf5ec70d43e318b0a716a84d4564cd1802759a7a07170c7e43796dbf58')throw Error('Modèle non vérifié')
 fs.mkdirSync('local-preview',{recursive:true})
 fs.writeFileSync(target,bytes)
})()
