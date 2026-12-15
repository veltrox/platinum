// Navigation, real camera match and live model anchors
const S={page:'ground',view:'aerial',type:0,watts:1000,part:'full',section:'xray',soil:true,night:true,post:true,pole:-1,heat:false,
 spin:false,pins:true,fold:false,sceneIndex:-1,photo:0,identify:false,photoLight:false};
const onField=()=>['ground','aim'].includes(S.page);
const isPhoto=()=>S.view==='match'&&onField(),isPlan=()=>S.view==='plan'&&onField(),isPitch=()=>S.view==='pitch'&&onField();
const inset=()=>!onField()&&!S.fold;
const planCam=new T.OrthographicCamera(-100,100,100,-100,.1,1200),planLines=group(main);
let activeCam=camera;
const axisLabel=basic(0xffbb62),guide=[];
for(const p of poles){
 for(let j=0;j<50;j+=2)guide.push([p.x*j/50,.45,p.z*j/50],[p.x*(j+1)/50,.45,p.z*(j+1)/50]);
 cyl(planLines,axisLabel,1.05,.06,p.x,p.raise+1.42,p.z,32);
}
for(let [x,z,X,Z] of [[0,0,65,0],[poles[0].x,poles[0].z,...PLAN.panel]]){
 guide.push([x,.49,z],[X,.49,Z])
}
cyl(planLines,axisLabel,1.08,.086,0,.54,0,36);
line(planLines,guide,0xfbe0a3,.98);
const spinSpeed=rad*8.5;
let width=0,height=0,small=false,mobile=false,deckWidth=0,usableW,usableH,detailTop,photoScale;
let orbit={x:0,y:5,z:0,d:218,az:-.254,el:.498},bounds=[7,550],pins=[],prev=performance.now(),pending=true,zoom=1,lastMode='';
const prefersQuiet=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(preserve=true){
 const ratio=orbit.d/(orbit.fit||orbit.d);
 width=window.innerWidth;height=window.innerHeight;small=width<760;mobile=small&&height>=width/1.05;
 deckWidth=inset()&&!mobile?$('panel').offsetWidth+32:0;
 detailTop=mobile&&!onField()?118:0;
 usableW=width-deckWidth;usableH=detailTop?Math.max(100,$('panel').getBoundingClientRect().top-detailTop-7):height;
 photoScale=Math.min(width/1613,(height-2*Math.min(height*.108,78))/907.3125);
 if(isPhoto()){
   $('back').style.width=(1613*photoScale)+'px';$('back').style.height=(907.3125*photoScale)+'px';
 }else{$('back').style.width='';$('back').style.height=''}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,Math.sqrt(4200000/(width*height))));
 renderer.setSize(width,height,false);
 if(preserve){
  let a=preset();orbit.d=clamp(a.d*ratio,...bounds);orbit.fit=a.d
 }
 pending=true
}
function preset(){
 const asp=usableW/usableH;
 const fit=(v,w,s=1)=>Math.max(v,w/asp)*s*(detailTop?.84*height/usableH:1);
 let v={x:0,y:5,z:0,d:fit(216,327),az:-.237,el:.49};
 if(!onField()){
  const p=baseInfo[S.type];
  if(S.page==='mast'){
   v={x:0,y:p.h/2+.25,z:0,d:fit(p.h*2.1,17.2),az:-.42,el:.068};bounds=[1.05,182];
   if(S.part==='array')v={x:0,y:p.shaft+.51*p.head,z:.17,d:fit((p.head+1.26)*2,8.8),az:-.31,el:-.13};
   if(S.part==='anchor')v={x:0,y:.50,z:0,d:fit(2.85,2.6),az:.58,el:.36};
  }else if(S.page==='base'){
   v={x:0,y:p.h===28?-.82:-1.21,z:0,d:fit(9.85,10.8),az:.54,el:.273};bounds=[.62,28]
  }else{
   const back=S.part==='rear';v={x:0,y:.275,z:0,d:fit(1.36,1.51),az:back?PI+.44:-.48,el:back?.21:.079};bounds=[.22,4.5]
  }
 }else if(isPitch()){
   v={x:0,y:1.69,z:4.6,d:1,az:.138,el:.12};bounds=[.52,1.5]
 }else if(isPlan()){
   v={x:0,y:0,z:-4,d:fit(height<650?270:226,203),az:0,el:PI/2};bounds=[40,550]
 }else if(isPhoto()){bounds=[1,1];v.d=1}
 else{
   if(S.page==='aim'){v.az=-.09;v.el=.79;v.y=4;v.d=fit(271,333)}
   if(height<650&&!mobile)v.d*=1.14;
   if(mobile){v.el=S.page==='aim'?.93:.73;v.d*=S.page==='aim'?.81:.84}
   bounds=[5,Math.max(550,v.d*1.2)]
 }
 return {...v,fit:v.d}
}
function lightScene(){
 main.visible=onField();studio.visible=!main.visible;
 photoPlane.visible=isPhoto()&&S.post&&S.photoLight;
 night.value=+(isPhoto()?photoPlane.visible:S.night);filterPole.value=S.page==='aim'?S.pole:-1;
 showAims.value=+(S.page==='aim');showHeat.value=+S.heat;
 showMasts.value=+(!isPhoto()||S.post);earth.visible=!isPhoto();sky.visible=!isPhoto();planLines.visible=isPlan()&&S.page==='ground';
 planView.value=+planLines.visible;
 const dark=night.value&&onField();
 const set=(l,c,f)=>{l.color.set(c);l.intensity=f};
 if(dark){
   set(hemi,0xb0cffa,.5);hemi.groundColor.set(0x95a9bc);set(sun,0xd4e2ff,.42);set(rim,0xe7f7ff,.51)
 }else{
   set(hemi,0xe3eeff,onField()?1.55:1.8);hemi.groundColor.set(0x838c9d);set(sun,onField()?0xffedd1:0xfff3e5,onField()?2.12:2.38);set(rim,0xbbdcff,onField()?.55:1.6)
 }
 siteFog.color.set(dark?0x102341:0xb6cadd);siteFog.density=dark?.0024:.00195;
 scene.fog=onField()&&!isPhoto()&&!isPlan()?siteFog:null;
 updateSite();
 $('app').className=[S.page,S.view,night.value?'night':'day',S.fold?'fold':'',S.sceneIndex>=0?'touring':''].join(' ');
 $('back').style.backgroundImage=isPhoto()?'url("'+MEDIA.d650+'")':'';
 $('surround').style.backgroundImage=$('back').style.backgroundImage;
 const detailId=S.pole>=0&&+(S.pole===1||S.pole===2)===S.type?S.pole:S.type;
 detailMasts.forEach((m,i)=>{
   m.visible=S.page==='mast'&&detailId===i;
   if(m.visible)m.traverse(o=>{
    if(o.userData.optics!==undefined)o.material=(S.identify&&S.part==='array'?idMaterials:lensM)[o.userData.optics]
   })
 });
 fixtureModels.forEach((m,i)=>m.visible=S.page==='light'&&+(S.watts===1000)===i);
 foundations.forEach((f,i)=>f.base.visible=S.page==='base'&&S.type===i);
 if(S.page==='base')sectionView(foundations[S.type],S.section,S.soil);
}
function compose(){
 activeCam=isPlan()?planCam:camera;
 let {x,y,z,d,az,el}=orbit,dir=vec(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
 const target=vec(x,y,z);
 camera.clearViewOffset();camera.aspect=width/height;camera.zoom=1;camera.fov=38;
 camera.near=onField()?(isPitch()?.06:clamp(d*.002,.15,1.0)):clamp(d*.014,.004,.35);camera.far=onField()?1750:350;
 if(isPlan()){
   let h=d*.5,w=h*width/height;Object.assign(planCam,{left:-w,right:w,top:h,bottom:-h});
   planCam.position.set(x,245,z);planCam.up.set(Math.sin(az),0,-Math.cos(az));planCam.lookAt(target);
 }else if(isPhoto()){
   const size=photoScale;
   camera.position.set(...CAL.pos);camera.fov=Math.atan(height/2/(CAL.f*size))*2/rad;
   const [r,u,v]=CAL.r;
   camera.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vec(...r),vec(...u).negate(),vec(...v).negate()))
 }else if(isPitch()){
   camera.position.copy(target);camera.fov=clamp(79*d,42,112);
   camera.lookAt(target.clone().add(vec(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el))))
 }else{
   camera.position.copy(target).addScaledVector(dir,d);camera.lookAt(target);
   let shiftY=detailTop?(height-usableH)*.5-detailTop:0;
   if(deckWidth||shiftY)camera.setViewOffset(width,height,deckWidth*.5,shiftY,width,height)
 }
 activeCam.updateProjectionMatrix();activeCam.updateMatrixWorld();
 sky.position.copy(activeCam.position);
}
function addPin(x,y,z,txt,act='',cls='',tone=0xffa142){
 const el=document.createElement(act?'button':'div');
 el.className='pin '+cls;el.innerHTML=txt;el.style.setProperty('--pin',cssColor(tone));
 if(act)el.dataset.act=act;
 $('pins').append(el);pins.push({v:vec(x,y,z),el,cls})
}
function updatePins(){
 $('pins').replaceChildren();pins=[];
 if(!S.pins)return;
 if(onField()){
  if(isPhoto()&&!S.post)return;
  for(const [i,p] of poles.entries()){
   if(S.page==='aim'&&S.pole>=0&&S.pole!==i)continue;
   addPin(p.x,isPhoto()?p.raise:isPlan()?1:p.h+p.raise+.5,p.z,'<em></em>P'+p.id+'<b>'+p.h+' m</b>',(S.page==='aim'?'beam':'mast')+i,isPhoto()?'mastpin photopin':'mastpin',S.page==='aim'?angleCol[i]:0xffa340);
   if(planLines.visible)addPin(.54*p.x,1,.54*p.z,Math.round(Math.hypot(p.x,p.z))+' m','','distance')
  }
  if(planLines.visible){
   addPin(32.5,.1,0,'65 m','','distance');
   addPin(...[PLAN.panel[0],2,PLAN.panel[1]],'Control panel','','smalltag left');
  }
 }else if(S.page==='base'){
  const p=baseInfo[S.type];
  addPin(-p.ped/2,0,.04,'Ground level','','smalltag left');
  addPin(p.ped/2,p.raise-.12,.03,(p.ped*1000).toFixed()+' mm pedestal','','smalltag right');
  addPin(-p.pad/2,-p.depth+p.slab*.4,p.pad/4,p.pad.toFixed(1)+' m footing','','smalltag left');
  if(S.section!=='solid')addPin(p.pcd/2,p.raise-.79,.12,p.bolts+' × M30','','smalltag right')
 }else if(S.page==='mast'){
  const p=baseInfo[S.type];
  if(S.part==='full'){
   addPin(-1.65,p.h-.65,.4,'25 floodlights','','smalltag left');
   addPin(.36,p.shaft*.48,-.3,p.starts.length+' sections','','smalltag right');
   addPin(-.27,.45,0,'Ø'+Math.round(p.base*1000)+' mm plate','','smalltag left')
  }else if(S.part==='array'){
   addPin(.17,p.h+.32,.3,'Aviation light','','smalltag right');
   addPin(-p.deck[0]/2,p.shaft,-.34,'Platform','','smalltag left');
   if(S.type===1)addPin(p.frame/2,p.shaft+.67,.18,'5 spare positions','','smalltag right')
  }else{
   addPin(.39,.04,0,p.bolts+' × M30','','smalltag right');
   addPin(-.15,.82,.28,'Access door','','smalltag left')
  }
 }
}
function placePins(){
 const seen=[];
 for(const {v,el,cls} of pins){
  let a=v.clone().project(activeCam),x=(a.x+1)*width*.5,y=(1-a.y)*height*.5;
  let top=height<600?54:73,btm=height-(height<620?60:78),right=width-deckWidth;
  let tag=cls.includes('smalltag'),mast=cls.includes('mastpin');
  let hide=a.z>1||a.z< -1||x<16||x>right-15||y<top||y>btm+23;
  if(!hide){
   let W=cls.includes('distance')?54:mast?(mobile?70:94):113;
   if(mast&&!isPhoto()&&mobile)x=clamp(x,W/2+5,right-W/2-5);
   let horizontal=isPlan()&&mast&&height<600&&width>height*1.3;
   el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('below',mast&&!isPhoto()&&!horizontal&&y<top+52);
   el.classList.toggle('toLeft',horizontal&&x<width/2);el.classList.toggle('toRight',horizontal&&x>=width/2);
   if(tag&&(mobile||usableW<470))hide=true;
   if(tag&&(cls.includes('left')?x<146:x>right-146))hide=true;
   if(!tag&&!isPhoto()&&(x<W*.5+5||x>right-W*.5-5))hide=true;
   const cx0=horizontal?x+(x<width/2?-1:1)*(18+W/2):x;
   if(!hide)for(const [cx,cy] of seen)if(Math.abs(cx0-cx)<W&&Math.abs(y-cy)<38){hide=true;break}
   if(!hide)seen.push([cx0,y])
  }
  el.hidden=hide
 }
}
function switchTo(reset=true,transition=true){
 const key=S.page+'_'+S.view+'_'+S.type+'_'+S.watts+'_'+S.part;
 if(transition&&key!==lastMode&&!prefersQuiet&&lastMode)$('shutter').animate([{opacity:.82},{opacity:0}],{duration:410,easing:'ease-out'});
 lastMode=key;
 lightScene();drawUI();resize(false);
 if(reset)orbit=preset();
 updatePins();pending=true
}
function renderFrame(now){
 const dt=clamp((now-prev)*.001,0,.12);prev=now;
 if(S.sceneIndex>=0)tourStep(now,dt);
 if(S.spin&&!isPhoto()){orbit.az+=spinSpeed*dt;pending=true}
 if(pending){compose();renderer.render(scene,activeCam);placePins();pending=false}
 requestAnimationFrame(renderFrame)
}
const pointers=new Map();
function zoomBy(f){
 if(isPhoto())return;
 orbit.d=clamp(orbit.d*f,...bounds);pending=true
}
function pan(dx,dy){
 if(isPitch()||isPhoto())return;
 let factor=orbit.d*(isPlan()?1:.71)/height;
 let change=vec().setFromMatrixColumn(activeCam.matrixWorld,0).multiplyScalar(-dx*factor);
 let top=vec().setFromMatrixColumn(activeCam.matrixWorld,1);
 if(onField()){top.y=0;top.normalize()}
 change.addScaledVector(top,dy*factor);let p=baseInfo[S.type];
 let limit=onField()?95:S.page==='mast'?p.h+1:S.page==='base'?3:.48;
 orbit.x=clamp(orbit.x+change.x,-limit,limit);orbit.z=clamp(orbit.z+change.z,-limit,limit);
 if(!onField())orbit.y=clamp(orbit.y+change.y,-limit,limit);
 pending=true
}
function rotateBy(dx,dy){
 if(isPhoto())return;
 orbit.az+=dx*(isPitch()?1:-1)*TAU/Math.max(740,width*1.07);
 if(!isPlan()){
  let limits=onField()?(isPitch()?[-1.35,1.45]:[.022,1.555]):[-1.493,1.528];
  orbit.el=clamp(orbit.el+dy*3.1/Math.max(height,500),...limits)
 }
 pending=true
}
canvas.addEventListener('pointerdown',e=>{
 if(isPhoto())return;
 stopMotion();canvas.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,[e.clientX,e.clientY]);canvas.classList.add('held')
});
function span(){let [[a,b],[c,d]]=pointers.values();return [Math.hypot(a-c,b-d),(a+c)/2,(b+d)/2]}
canvas.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;
 const [u,v]=pointers.get(e.pointerId),prev=pointers.size>1?span():null;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 let dx=e.clientX-u,dy=e.clientY-v;
 if(prev){let [len,x,y]=span();zoomBy(prev[0]/Math.max(len,1));pan(x-prev[1],y-prev[2])}
 else if(e.buttons===2||e.shiftKey||isPlan())pan(dx,dy);
 else rotateBy(dx,dy)
});
for(let event of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(event,e=>{
 pointers.delete(e.pointerId);if(!pointers.size)canvas.classList.remove('held')
});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{
 e.preventDefault();stopMotion();zoomBy(Math.exp(clamp(e.deltaY*(e.deltaMode?.032:.00113),-.41,.41)))
},{passive:false});
canvas.addEventListener('dblclick',()=>run('reset'));
window.addEventListener('resize',()=>{resize();updatePins()});
window.addEventListener('keydown',e=>{
 if($('modal').open){
  if(e.key==='ArrowRight')run('nextimg');
  if(e.key==='ArrowLeft')run('previmg');
  return
 }
 let key=e.key.toLowerCase();
 if(key==='escape'){stopMotion();return}
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 let acts={f:'fs',r:'reset',l:'labels','+':'in','=':'in','-':'out','1':'ground','2':'aim','3':'mast','4':'light','5':'base'};
 if(acts[key])run(acts[key]);
 if(key.startsWith('arrow')){e.preventDefault();stopMotion();
  let dx=key==='arrowleft'?-24:key==='arrowright'?24:0,dy=key==='arrowup'?21:key==='arrowdown'?-21:0;
  if(isPlan())pan(dx,dy);else rotateBy(dx,dy)
 }
});

