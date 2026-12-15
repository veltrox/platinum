const icons={
 image:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9" r="1.6"/><path d="M4 18l5-5 3 3 4.5-5 4.5 5"/>',
 play:'<path d="M6 4l13 8-13 8z" fill="currentColor"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',shrink:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',more:'<path d="M9 5l7 7-7 7"/>',prev:'<path d="M15 5l-7 7 7 7"/>',
 up:'<path d="M5 15l7-7 7 7"/>',down:'<path d="M5 9l7 7 7-7"/>',close:'<path d="M5 5l14 14M19 5L5 19"/>',
 reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20.7 14.3A9 9 0 0 1 9.7 3.4 9 9 0 1 0 20.7 14.3Z"/><path d="M17 3v5m-2.5-2.5h5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.16"/>',mouse:'<rect x="5.5" y="2" width="13" height="20" rx="6.5"/><path d="M12 6v4"/>',
 aerial:'<path d="M2 10l10-6 10 6-10 6zM2 15l10 6 10-6"/>',
 plan:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="6"/><path d="M12 10v4"/>',
 pitch:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 ground:'<ellipse cx="12" cy="10" rx="10" ry="5"/><path d="M2 10l1.5 6c.6 2.2 4.5 3.5 8.5 3.5s7.9-1.3 8.5-3.5l1.5-6M7 15l.5 4m9.5-4l-.5 4M6 5V2m12 3V2"/>',
 aim:'<circle cx="12" cy="12" r="7.8"/><path d="M2 12h5m10 0h5M12 2v5m0 10v5"/><circle cx="12" cy="12" r="2.1"/>',
 mast:'<path d="M9.5 22L11 11h2l1.5 11M8 22h8M5 11h14M5 3h14v6H5zM10 3v6m4-6v6M5 6h14"/>',
 light:'<rect x="3" y="3.5" rx="1.7" width="18" height="13"/><path d="M6 16.5V20h12v-3.5M7 7h.01M12 7h.01M17 7h.01M7 10h.01M12 10h.01M17 10h.01M7 13h.01M12 13h.01M17 13h.01"/>',
 base:'<path d="M8 10l-6 3v4l10 5 10-5v-4l-6-3M2 13l10 5 10-5m-10 5v4M8 4l4-2 4 2v8l-4 2-4-2zM8 4l4 2 4-2m-4 2v8"/>',
 spin:'<path d="M17 8c3 1 5 2.5 5 4.5 0 3-5 5.5-10 5.5S2 15.5 2 12.5 6.6 7 12 7m-3-3 3 3-3 3"/><path d="M8 13h.01m4 0h.01m4 0h.01"/>',
 labels:'<path d="M19 10c0 5.5-7 12-7 12S5 15.5 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 check:'<path d="M4 12l5 5L20 6"/>',camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
};
const icon=k=>k?'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>':'';
const btn=(act,title,k,sel=false,cls='',tooltip=title)=>'<button data-act="'+act+'" class="'+cls+(sel?' on':'')+'" aria-pressed="'+sel+'" aria-label="'+tooltip+'" title="'+tooltip+'">'+icon(k)+(title?'<span>'+title+'</span>':'')+'</button>';
const setBtns=(list,k)=>list.map(([id,name,ic])=>btn(id,name,ic,id===k)).join('');
const modes=[['ground','Ground','ground'],['aim','Beam aiming','aim'],['mast','Masts','mast'],['light','Floodlights','light'],['base','Foundations','base']];
const alt=[['aerial','Aerial','aerial'],['pitch','Pitch','pitch'],['plan','Plan','plan'],['match','Drone match','camera']];
const compactNumber=n=>n===1000?'1,000':'750';
function stats(items){return items.map(([v,k])=>'<div><strong>'+v+'</strong><small>'+k+'</small></div>').join('')}
function rows(arr){return '<dl>'+arr.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'}
const segment=(a,k)=>'<div class="seg">'+setBtns(a,k)+'</div>';
function mastChoice(){return segment([['type0','P1 & P4 · 28 m'],['type1','P2 & P3 · 35 m']],'type'+S.type)}
function drawDetail(){
 const p=baseInfo[S.type],lamp=S.watts===1000;
 let title='',intro='',detail='',footer='';
 if(S.page==='mast'){
  title=(S.pole>=0?'P'+(S.pole+1)+' · ':'')+p.h+' m mast';intro=mastChoice();
  detail=segment([['full','Full mast'],['array','Array'],['anchor','Base plate']],S.part);
  if(S.part==='array'){
   detail+='<button class="switch" data-act="identify" role="switch" aria-checked="'+S.identify+'">Colour by model<i></i></button>';
   const swatch=k=>S.identify?'<em class="swatch" style="--pin:'+cssColor(k)+'"></em>':'';
   detail+=rows([['Frame tilt','10°'],['Active rows','5 × 5'],[swatch(0x58d4ff)+'Shark · 1,000 W','18'],[swatch(0xffaf43)+'Lens · 750 W','7'],['Load per mast','23.25 kW'],['Spare positions',S.type?'5 · lower rail':'0']]);
   footer=btn('light','Explore floodlights','light',false,'cta')
  }else if(S.part==='anchor'){
   detail+=rows([['Base plate','Ø'+Math.round(p.base*1000)+' × '+Math.round(p.bt*1000)+' mm'],['Bolt circle','Ø'+Math.round(p.pcd*1000)+' mm'],['Anchors',p.bolts+' × M30'],['Bolt length','1,000 mm'],['Door','600 × 300 mm'],['Door elevation','500 mm']]);
   footer=btn('base','Look underground','base',false,'cta')
  }else{
   detail+=rows([['Shaft','20-sided HDGI'],['Across flats',p.af.map(k=>Math.round(k*1000)).join(' → ')+' mm'],['Shaft height',p.shaft+' m'],['Segments',p.starts.length+' × '+p.seg.toFixed(1)+' m'],['Wall thickness',p.thick.join(' / ')+' mm'],['Platform',p.deck[0].toFixed(1)+' × '+p.deck[1]+' m'],['Lighting frame',p.head.toFixed(1)+' m · 10°']]);
   footer=btn('array','Inspect the array','mast',false,'cta')
  }
 }else if(S.page==='light'){
  title=lamp?'Shark floodlight':'Lens floodlight';
  intro=segment([['w1000','1,000 W · Shark'],['w750','750 W · Lens']],'w'+S.watts);
  detail=segment([['front','Optics'],['rear','Rear view'] ],S.part==='rear'?'rear':'front');
  detail+=rows([['Light body','650 × 470 mm'],['Bracket width','670 mm'],['Mounting centres','167.5 mm from centre'],['Lens panels',lamp?'4 rows × 2':'3 rows × 2'],['On each mast',lamp?'18 lights':'7 lights'],['Four masts',lamp?'72 lights · 72 kW':'28 lights · 21 kW']]);
  footer=btn('products','Photos & dimensions','image',false,'cta')
 }else if(S.page==='base'){
  title=p.h+' m foundation';intro=mastChoice();
  detail=segment([['solid','Concrete'],['xray','X-ray'],['steel','Rebar']],S.section);
  detail+='<button class="switch" data-act="soil" role="switch" aria-checked="'+S.soil+'">Show surrounding soil<i></i></button>';
  detail+=rows(S.section==='steel'?[[ 'Main bars B1',p.B1[0]+' × Ø'+p.B1[1]+' mm'],['Bottom mat B2',p.B2[0]+' × Ø12 mm'],['Stirrups B3',p.B3[0]+' × Ø'+p.B3[1]+' mm'],['Top mat B4',p.B4[0]+' × Ø'+p.B4[1]+' mm'],['Steel',p.grade],['Clear cover',Math.round(p.cover*1000)+' mm']]:
    [['Footing',p.pad+' × '+p.pad+' × '+p.slab+' m'],['Pedestal',p.ped+' × '+p.ped+' m'],['Above ground',p.raise.toFixed(2)+' m'],['To footing base',p.depth.toFixed(2)+' m'],['PCC bedding','100 mm'],['Anchors',p.bolts+' × M30 × 1,000 mm'],['Concrete / steel','M25 / '+p.grade]]);
  footer='<div class="caption">Reference section for presentation. Civil verification required before construction.</div>'
 }
 return '<div class="panelhead"><div><small class="eyebrow">'+(S.page==='light'?'LED FLOODLIGHTS':S.page==='base'?'BELOW GROUND':'STADIUM LIGHTING')+'</small><h2>'+title+'</h2></div>'+
 btn('fold','',S.fold?'up':'down',false,'square',S.fold?'Show details':'Collapse details')+'</div><div class="panelbody">'+intro+detail+footer+'</div>'
}
function drawUI(){
 const a=onField(),aim=S.page==='aim';
 $('panel').hidden=a;
 if(!a)$('panel').innerHTML=drawDetail();
 $('nav').innerHTML=setBtns(modes,S.page);
 $('cameraTools').hidden=!a;$('timeTools').hidden=!a;
 $('cameraTools').innerHTML=setBtns(aim?alt.slice(0,3):alt,S.view);
 $('timeTools').innerHTML=isPhoto()?setBtns([['before','Existing'],['after','Proposed'],['lit','Lights on']],S.post?(S.photoLight?'lit':'after'):'before'):setBtns([['day','Day','sun'],['night','Night','moon']],S.night?'night':'day');
 $('tools').hidden=isPhoto();
 $('tools').innerHTML=btn('in','','plus',false,'square','Zoom in')+btn('out','','minus',false,'square','Zoom out')+'<hr>'+
 btn('reset','','reset',false,'square','Reset camera (R)')+(isPlan()?'':btn('spin','','spin',S.spin,'square',S.spin?'Stop orbit':'Auto rotate'))+
 (S.page==='light'?'':btn('labels','','labels',S.pins,'square','Show or hide labels (L)'));
 $('stats').hidden=!a;
 let blurb='';
 if(aim){
   blurb='<div class="aimMenu"><div class="pill">'+btn('beam-1','All masts','',S.pole<0)+poles.map((p,i)=>'<button data-act="beam'+i+'" class="'+(S.pole===i?'on':'')+'"><em style="--pin:'+cssColor(angleCol[i])+'"></em>P'+(i+1)+'</button>').join('')+'</div>'+
   '<div class="pill">'+setBtns([['rays','Paths'],['heat','Spread']],S.heat?'heat':'rays')+'</div></div><div class="spreadInfo">'+(S.heat?'<i class="scale"></i>Relative spread':'<strong>'+(S.pole<0?'100':'25')+' aim paths</strong>')+'<span>Illustrative coverage · no lux scale</span></div>'
 }else if(isPhoto()){
   blurb='<div class="photoCaption"><strong>'+(S.post?(S.photoLight?'Night lighting concept':'Proposed masts'):'Existing ground')+'</strong>DJI 0650 · April 2026 · '+(S.photoLight?'Illustrative lighting':'Approximate camera match')+'</div>'
 }else if(!isPitch()){
   blurb=stats(isPlan()?[['65 m','Boundary radius'],['28 m','P1 to panel'],['130 m','Diameter']]:[['4','Masts'],['100','Floodlights'],['93 kW','Rated power']])
 }
 $('stats').innerHTML=blurb;
 $('hintText').textContent=isPhoto()?'Switch between existing and proposed':(isPlan()?'Drag to pan':isPitch()?'Drag to look around':'Drag to rotate')+'  ·  Scroll to zoom';
 $('tour').innerHTML=S.sceneIndex>=0?icon('stop')+'<span>End tour</span>':icon('play')+'<span>Play tour</span>';
 $('tour').title=S.sceneIndex>=0?'End tour':'Play guided tour';
 $('tourbar').hidden=S.sceneIndex<0;
 if(S.sceneIndex>=0)$('tourbar').innerHTML=btn('backstep','','prev',false,'square','Previous stop')+'<div><small>'+String(S.sceneIndex+1).padStart(2,'0')+' / '+stops.length+'</small>'+stops[S.sceneIndex][0]+'</div>'+btn('step','','more',false,'square','Next stop')+'<i id="countdown"></i>';
}
const galleries={
 photos:[['d650','Full site'],['d649','Boundary and approach'],['d645','Square and outfield'],['d646','Pavilion and nets'],['d647','Playing area'],['v0','Drone flight · 0 s'],['v10','Drone flight · 10 s'],['v20','Drone flight · 20 s']],
 shark:[['shark8','Shark · front'],['shark4','Side bracket'],['shark7','Optics'],['shark3','Drivers and cables'],['shark5','Back plate'],['shark6','Rear assembly'],['dim0','Front dimensions'],['dim1','Side section']],
 lens:[['len1','Lens · front'],['len3','Optics'],['len2','Rear assembly'],['dim2','Front dimensions'],['dim3','Side section']]
};
const dialog=$('modal');
function openGallery(which){
 S.gallery=which;S.photo=0;
 gallery(0);dialog.showModal()
}
function gallery(step){
 const set=galleries[S.gallery];if(!set)return;
 S.photo=(S.photo+step+set.length)%set.length;
 const [key,title]=set[S.photo];dialog.className='gallery';
 dialog.innerHTML='<div class="modalHeader"><div><small class="eyebrow">'+(S.gallery==='photos'?'APRIL 2026  /  SITE IMAGERY':S.gallery==='shark'?'SHARK  /  1,000 W':'LENS  /  750 W')+'</small><h2>'+title+'</h2></div>'+btn('close','','close',false,'square','Close')+'</div>'+
 '<div id="viewport"><img alt="'+title+'" data-act="magnify" title="Click to enlarge" src="'+MEDIA[key]+'"></div><div class="modalControls">'+btn('previmg','','prev',false,'square','Previous image')+'<span>'+(S.photo+1)+' / '+set.length+'</span>'+btn('nextimg','','more',false,'square','Next image')+btn('magnify','Zoom','plus')+'</div>'
}
function notes(){
 S.gallery='';dialog.className='info';
 dialog.innerHTML='<div class="modalHeader"><div><small class="eyebrow">VELTROX  /  PLATINUM CRICKET GROUND</small><h2>Project notes</h2></div>'+btn('close','','close',false,'square','Close')+'</div><div class="noteText">'+
 '<h3>Lighting proposal</h3><p>Each mast carries 18 Shark lights at 1,000 W and 7 Lens lights at 750 W. The top three rows are Shark lights. Row four has three Shark lights between two Lens lights. Row five has five Lens lights. The lower rail on each 35 m mast has five spare positions.</p>'+
 rows([['Per mast','25 lights · 23.25 kW'],['All four masts','100 lights · 93 kW'],['28 m masts','P1 at 87 m · P4 at 85 m'],['35 m masts','P2 and P3 at 80 m']])+
 '<h3>Site and positioning</h3><p>Distances are from the centre. Directions follow the plotted markers in the placement drawing. This places P1 and P3 about 165.6 m apart. The written schedule lists 167 m. P1 to P2 and P1 to P4 measure about 101.8 and 136.5 m in this model. The main panel is 28 m from P1.</p>'+
 '<p>The surroundings follow the April 2026 photos, drone flight and site plan. The 3D view shows prepared turf. The drone match uses the photographed surface. Building heights, camera alignment and landscaping are approximate.</p>'+
 '<h3>Beam aiming</h3><p>The 100 arrow tips come from the supplied aiming drawing. Individual fittings are assigned to targets for display, with more distant throws on the upper rows. The source sheet refers to 1,200 W luminaires. This presentation uses the selected 1,000 W and 750 W mix. The glow, field brightness and spread illustrate the concept. Photometric verification requires matching IES or LDT data and a revised calculation.</p>'+
 '<h3>Masts and foundations</h3><p>The 35 m shaft tapers from 660 to 250 mm, following the elevation and head detail. The table reverses those labels. Bolt patterns follow the mast sheets. P1 and P4 have 12 M30 anchors on a 740 mm circle. P2 and P3 have 16 M30 anchors on an 800 mm circle. All anchors are 1,000 mm long.</p>'+
 '<p>The civil sections and bar quantities follow the two foundation schedules. The foundation notes differ on anchor counts or sizes. Connection details, bar bends and fixture depths are indicative. The drawings and model need site survey, structural and civil review before installation.</p>'+
 '<h3>Viewer controls</h3><p>Drag to rotate. Scroll or pinch to zoom. Right-drag or use two fingers to pan. Double-click to reset. Keys 1–5 change sections. F toggles full screen, L toggles labels and R resets the view.</p></div>';
 dialog.showModal()
}
const stops=[
 ['Existing site',{page:'ground',view:'match',post:false},4],
 ['Proposed positions',{page:'ground',view:'match',post:true},5],
 ['Daylight overview',{page:'ground',view:'aerial',night:false},7],
 ['Under the lights',{page:'ground',view:'aerial',night:true},8],
 ['From the pitch',{page:'ground',view:'pitch'},8],
 ['Beam paths',{page:'aim',view:'aerial',pole:-1,heat:false},7],
 ['Pole 1 coverage',{page:'aim',view:'aerial',pole:0,heat:true},5],
 ['28 m mast',{page:'mast',type:0,part:'full'},6],
 ['35 m array',{page:'mast',type:1,part:'array',identify:true},7],
 ['Shark · 1,000 W',{page:'light',watts:1000,part:'front'},6],
 ['Lens · 750 W',{page:'light',watts:750,part:'front'},6],
 ['28 m foundation',{page:'base',type:0,section:'xray',soil:true},7],
 ['35 m reinforcement',{page:'base',type:1,section:'steel',soil:false},7],
 ['Match night',{page:'ground',view:'aerial',night:true},7]
];
let tourStart=0;
function play(i){
 if(i>=stops.length){S.sceneIndex=-1;S.view='aerial';S.page='ground';S.night=true;switchTo();return}
 i=Math.max(0,i);
 const [copy,s]=stops[i];
 Object.assign(S,{sceneIndex:i,spin:false,pins:true,fold:false,view:'aerial',post:true,night:true,pole:-1,identify:false,photoLight:false},s);
 switchTo(true);tourStart=performance.now()
}
function tourStep(now,dt){
 let t=clamp((now-tourStart)/(1000*stops[S.sceneIndex][2]),0,1);
 if(t>=1){play(S.sceneIndex+1);return}
 $('countdown').style.transform='scaleX('+t+')';
 if(S.sceneIndex===1&&t>.56&&!S.photoLight){
   S.photoLight=true;switchTo(false,false);
   if(!prefersQuiet)$('shutter').animate([{opacity:.42},{opacity:0}],{duration:590})
 }
 if(!prefersQuiet&&!isPhoto()){
  let vel=S.page==='light'?.56:S.page==='base'?(S.soil?-.168:.39):S.page==='mast'?.13:isPitch()?.42:.076;
  orbit.az+=dt*vel;pending=true
 }
}
function stopMotion(){
 if(S.spin||S.sceneIndex>=0){S.spin=false;S.sceneIndex=-1;$('app').classList.remove('touring');drawUI()}
}
function run(act){
 if(!act)return;
 if(act==='fs'){
   if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.();return
 }
 if(act==='tour'){if(S.sceneIndex>=0)stopMotion();else play(0);return}
 if(act==='step'||act==='backstep'){play(S.sceneIndex+(act==='step'?1:-1));return}
 if(act==='spin'){const old=S.spin;stopMotion();S.spin=!old;drawUI();return}
 stopMotion();
 let reset=false;
 if(modes.some(a=>a[0]===act)){
  if((act==='mast'||act==='base')&&S.pole>=0)S.type=+(S.pole===1||S.pole===2);
  Object.assign(S,{page:act,view:'aerial',part:act==='light'?'front':'full',pole:act==='mast'?S.pole:-1,fold:false,post:true,heat:false,identify:false});
  if(act==='aim')S.night=true;
  if(act==='base'){S.section='xray';S.soil=true}
  reset=true
 }else if(alt.some(a=>a[0]===act)){
  S.view=act;S.post=true;S.photoLight=false;reset=true
 }else if(/^mast[0-3]$/.test(act)){
  S.type=+(act==='mast1'||act==='mast2');S.pole=+act.slice(-1);S.page='mast';S.view='aerial';S.part='full';S.fold=false;reset=true
 }else if(act.startsWith('beam')){S.pole=+act.slice(4)}
 else if(act.startsWith('type')){S.type=+act.slice(-1);S.pole=-1;reset=true}
 else if(['full','array','anchor','front','rear'].includes(act)){S.part=act;reset=true}
 else if(['solid','xray','steel'].includes(act)){S.section=act;if(act==='steel')S.soil=false}
 else if(act==='w1000'||act==='w750'){S.watts=+act.slice(1);reset=true}
 else switch(act){
  case 'reset':reset=true;break;
  case 'fold':S.fold=!S.fold;reset=mobile;break;
  case 'soil':S.soil=!S.soil;break;
  case 'identify':S.identify=!S.identify;break;
  case 'before':case 'after':case 'lit':S.post=act!=='before';S.photoLight=act==='lit';break;
  case 'day':case 'night':S.night=act==='night';break;
  case 'rays':case 'heat':S.heat=act==='heat';break;
  case 'labels':S.pins=!S.pins;break;
  case 'in':zoomBy(.8);return;case 'out':zoomBy(1.25);return;
  case 'photos':openGallery('photos');return;
  case 'products':openGallery(S.watts===1000?'shark':'lens');return;
  case 'close':dialog.close();return;
  case 'nextimg':gallery(1);return;
  case 'previmg':gallery(-1);return;
  case 'magnify':{
    const v=$('viewport');v.classList.toggle('large');
    v.scrollLeft=(v.scrollWidth-v.clientWidth)/2;v.scrollTop=(v.scrollHeight-v.clientHeight)/2;return
  }
  case 'notes':notes();return
 }
 switchTo(reset)
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]');if(b)run(b.dataset.act);
 if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
});
document.addEventListener('fullscreenchange',()=>{$('fs').innerHTML=icon(document.fullscreenElement?'shrink':'expand')});
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
$('logo').style.maskImage='url("'+MEDIA.logo+'")';$('logo').style.maskMode='luminance';
switchTo(true,false);requestAnimationFrame(renderFrame);
const check=new Image();check.src=MEDIA.d650;
check.decode().catch(()=>{}).then(()=>{
 pending=true;requestAnimationFrame(()=>{setTimeout(()=>{$('loading').hidden=true},100)})
});

