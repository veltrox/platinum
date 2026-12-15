const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling']});
try{
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
page.on('pageerror',e=>console.error('ERROR',e.message,e.stack));page.on('console',x=>{if(x.type()!=='warning'||!x.text().includes('ReadPixels')) console.log(x.text().slice(0,2000))});
let t=Date.now();await page.goto(pathToFileURL(path.resolve(process.argv[2]||'Platinum Cricket Ground 360.html')).href,{waitUntil:'load',timeout:60000});
console.log('loaded',Date.now()-t);
for(let n of process.argv.slice(3)){
 if(n.startsWith('@')){await page.setViewportSize({width:+n.slice(1).split('x')[0],height:+n.split('x')[1]});continue}
 if(n.startsWith('!')){console.log(await page.evaluate(n.slice(1)));continue}
 if(n.startsWith('+')){await page.waitForTimeout(+n.slice(1));continue}
 for(let k of n.split(',').slice(0,-1)){
  if(k.startsWith('#'))await page.keyboard.press(k.slice(1));
  else await page.locator('[data-act="'+k+'"]:visible').first().click({timeout:6000});
 }
 let name=n.split(',').pop();
 await page.waitForTimeout(900);
 await page.screenshot({path:'tmp/'+name+'.jpg',quality:93,timeout:30000});
 console.log(name,Date.now()-t,await page.evaluate(()=>[renderer.info.render.calls,renderer.info.render.triangles]))
}
}finally{await browser.close()}
})().catch(x=>{console.error(x);process.exitCode=1})
