const {chromium}=require("playwright-core"),assert=require("node:assert")
;(async()=>{
const b=await chromium.launch({channel:"msedge"})
try{
const p=await b.newPage()
p.setDefaultTimeout(3000)
p.on("pageerror",console.error)
await p.goto(require("node:url").pathToFileURL(require.resolve("../apps/guest/index.html")).href);await p.waitForURL("**/admin/index.html#visite");await p.waitForLoadState("load")
assert.equal(await p.locator("#strip img").count(),20)
assert(await p.evaluate(()=>Array.from(document.images).every(im=>im.naturalWidth)))
for(const width of [390,1366]){
 await p.setViewportSize({width,height:850})
 await p.fill("#search","win el telecommande")
 await p.press("#search","Enter")
 assert.match(await p.innerText("#detail"),/meuble blanc/)
 await p.click("#zoom")
 assert.match(await p.innerText("#caption"),/Chaînes TV/)
 for(let i=0;i<20;i++){
 await p.click("#next")
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.querySelector("#photo").complete))
 }
}
}finally{await b.close()}
console.log("OK")
})()

