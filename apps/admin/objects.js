const labels={bed:'Lit',tv:'Télévision',remote:'Télécommande',chair:'Chaise',couch:'Canapé',sink:'Lavabo',toilet:'Toilettes',clock:'Horloge',vase:'Vase',book:'Livre',cup:'Tasse',bottle:'Bouteille','wine glass':'Verre',refrigerator:'Réfrigérateur','hair drier':'Sèche-cheveux','dining table':'Table',microwave:'Micro-ondes','potted plant':'Plante',suitcase:'Valise',oven:'Four',toaster:'Grille-pain',bowl:'Bol'}
let ready
async function init(){
 const {ObjectDetector,FilesetResolver}=await import('/vision_bundle.mjs')
 const vision=await FilesetResolver.forVisionTasks('/wasm')
 return ObjectDetector.createFromOptions(vision,{baseOptions:{modelAssetPath:'/objects.tflite'},scoreThreshold:0.48,maxResults:15})
}
export async function recognize(img){
 const detector=await (ready??=init())
 const results=[]
 for(const {categories,boundingBox:b} of detector.detect(img).detections){
  const category=categories[0],name=labels[category.categoryName]
  if(typeof name!=='string'||!b)continue
  const x=100*(b.originX+b.width/2)/img.naturalWidth
  const y=100*(b.originY+b.height/2)/img.naturalHeight
  if(x>0&&x<100&&y>0&&y<100)results.push({name,x,y,score:category.score,source:'vision'})
 }
 return results
}
