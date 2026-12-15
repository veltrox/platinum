const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling']});
 try{
  const ctx=await browser.newContext({viewport:{width:1366,height:768},deviceScaleFactor:1,offline:true});
  const pg=await ctx.newPage(),errors=[],online=[];
  pg.on('pageerror',e=>errors.push(e.message));pg.on('console',x=>{if(x.type()==='error') errors.push(x.text().slice(0,350))});
  pg.on('request',r=>{if(/^https?:/i.test(r.url()))online.push(r.url())});
  pg.setDefaultTimeout(9500);
  const state=e=>pg.evaluate(e);
  const click=key=>pg.locator('[data-act="'+key+'"]:visible').first().click();
  const shot=(name)=>pg.screenshot({path:'tmp/'+name+'.jpg',quality:93});
  await pg.goto(pathToFileURL(path.resolve('Platinum Cricket Ground 360.html')).href,{waitUntil:'load'});
  await pg.waitForSelector('#loading',{state:'hidden'});
  const data=await state(()=>poles.map((p,i)=>[p.id,p.h,Math.round(Math.hypot(p.x,p.z)),p.bolts,p.specs.length,p.specs.filter(l=>l.watt===1000).length,p.specs.filter(l=>l.watt===750).length,p.specs.reduce((w,s)=>w+s.watt,0),p.faceMaterials.length,new Set(p.specs.map(l=>l.index)).size,bundles[i].paths.geometry.attributes.position.count/2]));
  console.log('Masts, heights, radii, anchors, total, 1000, 750, W, face types, targets and beams',JSON.stringify(data));
  assert.deepEqual(data,[[1,28,87,12],[2,35,80,16],[3,35,80,16],[4,28,85,12]].map(s=>s.concat([25,18,7,23250,2,25,25])));
  assert(await state(()=>poles.every(p=>p.specs.every(q=>q.watt===(q.row<3||q.row===3&&q.col>0&&q.col<4?1000:750)))));
  assert(await state(()=>poles[2].x>0&&poles[2].z>0&&Math.round(Math.hypot(...PLAN.panel.map((v,i)=>v-[poles[0].x,poles[0].z][i])))===28));
  if(process.argv.includes('--tour')){
   const steps=await state(()=>stops.length);let start=Date.now();
   await click('tour');
   for(let i=0;i<steps;i++){
     await pg.waitForFunction(n=>S.sceneIndex===n,i,{timeout:15000});await pg.waitForTimeout(1050);
     console.log('stop',i+1,await state(()=>stops[S.sceneIndex][0]),Math.round((Date.now()-start)/1000)+'s');
     await shot('autotour'+i);
     if(i===1){await pg.waitForFunction(()=>S.sceneIndex===1&&photoPlane.visible);await pg.waitForTimeout(660);await shot('tourLighting')}
   }
   await pg.waitForFunction(()=>S.sceneIndex===-1&&S.page==='ground'&&S.view==='aerial'&&S.night);
   console.log('Timed tour completed in '+Math.round((Date.now()-start)/1000)+'s');
  }else{
   const original=await state(()=>orbit.az);
   await pg.mouse.move(676,396);await pg.mouse.down();await pg.mouse.move(885,340,{steps:5});await pg.mouse.up();
   assert.notEqual(await state(()=>orbit.az),original);
   await pg.mouse.move(671,413);await pg.waitForTimeout(350);console.log(await state(()=>[orbit.d,orbit.fit,document.elementFromPoint(671,413).id]));await pg.mouse.wheel(0,-365);await pg.waitForFunction(()=>orbit.d<orbit.fit);
   await click('reset');assert.equal(await state(()=>orbit.az),original);
   await click('spin');await pg.waitForTimeout(500);await click('spin');assert.notEqual(await state(()=>orbit.az),original);
   await click('day');assert.equal(await state(()=>night.value),0);
   await click('pitch');assert(await state(()=>isPitch()));
   await click('plan');await pg.waitForTimeout(400);assert(await state(()=>isPlan()&&activeCam===planCam&&planLines.visible));
   await click('match');await click('before');assert(await state(()=>!towers.visible&&!pads.visible&&pins.length===0));
   await click('after');await pg.waitForTimeout(450);assert(await state(()=>towers.visible&&pins.filter(p=>!p.el.hidden).length===4));
   await click('lit');await pg.waitForTimeout(250);assert(await state(()=>photoPlane.visible&&mastGlows.every(o=>o.visible)));
   await click('mast2');assert(await state(()=>S.page==='mast'&&S.type===1));
   await click('array');await click('identify');
   assert(await state(()=>detailMasts[2].visible&&detailMasts[2].children.filter(o=>idMaterials.includes(o.material)).map(o=>o.count).sort((a,b)=>a-b).join(',')==='42,144'));
   await click('anchor');await click('base');assert(await state(()=>S.type===1&&foundations[1].rebars.visible));
   await click('solid');assert(await state(()=>!foundations[1].rebars.visible));
   await click('steel');assert(await state(()=>!foundations[1].solids[0].visible&&foundations[1].rebars.visible&&!foundations[1].soil.visible));
   await click('soil');await click('type0');await click('xray');
   await click('aim');for(let i=0;i<4;i++){await click('beam'+i);
    assert(await state(()=>poles.every((p,j)=>mastGlows[j].visible===(S.pole===j)&&bundles[j].raySet.visible===(S.pole===j)&&p.faceMaterials.every(m=>(m.emissiveIntensity>0)===(S.pole===j)))));
   }
   await click('heat');assert(await state(()=>showHeat.value===1&&bundles.every(b=>!b.raySet.visible)));
   await click('beam-1');await click('rays');assert(await state(()=>bundles.every(b=>b.raySet.visible)));
   await click('light');await click('rear');await click('front');await click('w750');
   const cnt=await state(async()=>{const files=Object.values(galleries).flat().map(([k,t])=>k);for(let key of files){const image=new Image();image.src=MEDIA[key];await image.decode();if(!image.naturalWidth)throw Error('corrupt '+key)}return files.length});
   assert.equal(cnt,21);console.log('All '+cnt+' embedded reference images decoded.');
   await click('products');await pg.keyboard.press('ArrowRight');await click('magnify');assert(await state(()=>S.photo===1&&$('viewport').classList.contains('large')));
   await pg.keyboard.press('Escape');await click('photos');await click('previmg');assert.equal(await state(()=>S.photo),7);await click('close');await click('notes');await click('close');
   await click('tour');await click('step');await click('backstep');assert.equal(await state(()=>S.sceneIndex),0);await click('tour');
   await click('ground');await click('night');await pg.setViewportSize({width:1680,height:1050});await pg.waitForTimeout(1200);
   await pg.screenshot({path:'tmp/verified.jpg',quality:95});
   await click('labels');assert.equal(await state(()=>pins.length),0);await click('labels');
   for(const [width,height] of [[1920,1080],[1440,900],[1366,768],[1024,768],[900,650],[844,390],[768,1024],[430,932],[390,844],[375,667],[360,800]]){
    await pg.setViewportSize({width,height});await pg.waitForTimeout(240);
    const stats=await state(()=>{let c={}; for(let v of ['aerial','match','plan']){S.view=v;switchTo(true,false);compose();placePins();c[v]=pins.filter(p=>p.cls.includes('mastpin')&&!p.el.hidden).length}
      const r=$('nav').getBoundingClientRect();return {...c,navOverflow:Math.max(0,Math.ceil(r.right-innerWidth),Math.ceil(-r.left))}});
    console.log(width,height,stats);
   }
  }
  console.log('External HTTP requests',online,'Console / page errors',errors);assert.equal(errors.length,0);assert.equal(online.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
