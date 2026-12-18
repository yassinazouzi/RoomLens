// Minimal embedded triangle for the GLB transport and rendering test.
const json=JSON.stringify({asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]}],bufferViews:[{buffer:0,byteLength:36}],buffers:[{byteLength:36}]})
const chunk=Buffer.from(json.padEnd(Math.ceil(json.length/4)*4))
const data=Buffer.from(new Float32Array([0,0,0,1,0,0,0,1,0]).buffer)
const ints=(...nums)=>Buffer.from(new Uint32Array(nums).buffer)
module.exports=Buffer.concat([ints(0x46546c67,2,28+chunk.length+data.length,chunk.length,0x4e4f534a),chunk,ints(data.length,0x004e4942),data])
