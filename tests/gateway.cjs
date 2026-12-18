const assert=require('node:assert/strict'),http=require('node:http')
const child=require('node:child_process').spawn(process.execPath,['server.cjs'],{env:{...process.env,ROOMLENS_PORT:'4192',ROOMLENS_TEST:'1',ROOMLENS_PUBLIC_ORIGIN:'https://guide.example.test'}})
function get(path,host='guide.example.test'){
 return new Promise((resolve,reject)=>http.get({hostname:'127.0.0.1',port:4194,path,headers:{Host:host}},r=>{r.resume();resolve(r.statusCode)}).on('error',reject))
}
child.stdout.once('data',async()=>{
 try{
  for(const path of ['/','/editor','/api','/account','/reception','/publish.js','/placement-refs','/login.jpg'])assert.equal(await get(path),404)
  assert.equal(await get('/ar.js'),200)
  assert.equal(await get('/ar.js','127.0.0.1:4192'),404)
  console.log('Guest gateway OK')
 }finally{child.kill()}
})
