const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const context=await browser.newContext()
 const url=require('node:url').pathToFileURL(require.resolve('../apps/admin/index.html')).href
 let page=await context.newPage()
 page.setDefaultTimeout(3500)
 await page.goto(url)
 const image=await page.locator('#photo').screenshot()
 page.on('dialog',d=>d.accept('205'))
 await page.click('#copy')
 await page.setInputFiles('#file',{name:'test.png',mimeType:'image/png',buffer:image})
 await page.waitForSelector('img[src^="data"]')
 await page.click('#add');await page.click('#photo')
 await page.fill('#equipment','Test')
 await page.close()
 page=await context.newPage();await page.goto(url)
 await page.selectOption('#rooms','1')
 await page.click('#preview')
 assert.equal(await page.locator('.pin').count(),5)
 assert.match(await page.innerText('#list'),/Test/)
 for(const width of [390,768,1366]){
 await page.setViewportSize({width,height:850})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 console.log('OK')
 }finally{await browser.close()}
})()

