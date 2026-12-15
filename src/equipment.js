// Both lamp families follow the dimensioned 650 x 470 mm body and 670 mm yoke.
function optics(long){
 const nx=long?12:24,ny=long?4:8;
 const tex=Ctex(1024,400,(c,w,h)=>{
  let grad=c.createLinearGradient(0,0,w,h);
  ['#74828d','#eff6fe','#c8d1db','#a3aeb9','#e1edfa'].forEach((v,i)=>grad.addColorStop(i/4,v));
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
    c.strokeStyle=['#e6f1fd','#47535e',long?'#8dbcc3':'#b5c3d1','#ffffff'][i];c.lineWidth=5;
    c.beginPath();let p=5+i*7;c.roundRect(p,p,w-2*p,h-2*p,18);c.stroke()
  }
  function lens(x,y,r,screw=false){
   let g=c.createRadialGradient(x-r*.21,y-r*.28,r*.02,x,y,r);
   let stops=screw?['#13181d','#282f37','#e0e7ed','#81858e','#2f363b']:['#fff3bc','#fffbd9','#a2aebf','#f6fbff','#bbc6cd','#768390','#ecf3fa','#596470'];
   stops.forEach((b,i)=>g.addColorStop(i/(stops.length-1),b));
   c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle='#ffffffc9';
   c.beginPath();c.ellipse(x-r*.4,y-r*.44,r*.26,r*.12,-.45,0,TAU);c.fill();
  }
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)lens(39+(i+.5)*(w-78)/nx,36+(j+.5)*(h-72)/ny,long?34:15);
  for(let i=0;i<7;i++)for(let y of [15,h-15])lens(18+(w-36)*i/6,y,11,true);
  for(let x of [15,w-15])for(let y of [h*.31,h*.69])lens(x,y,10,true);
 });
 return metal(0xfafcff,.28,.26,{map:tex,emissiveMap:tex,emissive:0xdaf2ff,emissiveIntensity:.18})
}
const lensM=[optics(false),optics(true)],siteLens=lensM.map(x=>x.clone());
const decalDriver=basic(0xdee3e5,{map:Ctex(512,144,(c,w,h)=>{
 c.fillStyle='#e5eaee';c.fillRect(0,0,w,h);c.fillStyle='#222f3b';c.font='bold 29px Arial';c.fillText('VELTROX',22,40);
 c.fillStyle='#f69a31';c.fillRect(23,52,143,5);c.fillStyle='#435363';c.font='18px Arial';c.fillText('LED DRIVER',24,88);c.font='14px Arial';c.fillText('STADIUM LIGHTING',24,112);
 for(let j=0;j<8;j++)for(let i=0;i<6;i++)c.fillRect(214+44*i,32+j*11,14+random()*25,3);
 c.fillRect(212,124,246,2);
})});
const lensCap=metal(0xdef1ff,.2,.1,{transparent:true,opacity:.22,depthWrite:false});
function fixture(parent,long,tilt=0,level=0,hanging=true){
 const g=group(parent),rows=long?4:3,pitch=.47/rows,hh=pitch-(long?.011:.013),sign=hanging?-1:1;
 const pivot=group(g,0,sign*.305,0);pivot.rotation.x=tilt;
 box(g,black,.67,.007,.04,0,0,0);
 for(let s of [-1,1]){
  box(g,black,.006,.31,.04,s*.332,sign*.153,0);
  box(pivot,black,.006,.445,.041,s*.323,0,.002);
  if(level>0){
    rod(pivot,chrome,[s*.316,0,0],[s*.343,0,0],.010,6);
    rod(pivot,steel,[s*.33,0,0],[s*.337,0,0],.017,24);
    for(let j=0;j<rows;j++){
     let y=(j-(rows-1)/2)*pitch;
     rod(pivot,steel,[s*.321,y,0],[s*.329,y,0],.0055,8)
    }
    if(level===2){
      for(let j=0;j<12;j++){
        let a=TAU*j/12;
        rod(pivot,rubber,[s*.325,.027*Math.cos(a),.013*Math.sin(a)],[s*.327,.027*Math.cos(a),.013*Math.sin(a)],.0027,10)
      }
      cyl(g,chrome,.0095,.015,.1675*s,.005,0,6);
      cyl(g,darkSteel,.013,.003,.1675*s,.005,0,16);
      box(g,rubber,.025,.001,.008,.1675*s,.0036,0);
    }
  }
 }
 for(let j=0;j<rows;j++){
  let y=(j-(rows-1)/2)*pitch;
  const bar=group(pivot,0,y,.022);
  box(bar,black,.644,hh,.052);
  for(let s of [-1,1])decal(bar,(level?lensM:siteLens)[+long],.316,hh-.012,.16*s,0,.0266);
  if(level===0)continue;
  for(let s of [-1,1]){
   box(bar,black,.645,.004,.016,0,s*(hh-.006)/2,.029);
   box(bar,darkSteel,.012,.045,.016,s*.084,0,-.039);
   box(bar,black,.072,.052,.011,s*.14,0,-.035);
  }
  for(let n=0;n<(level===2?10:4);n++)box(bar,black,.625,.0025,.018,0,hh*(n/(level===2?11:5)+1/(level===2?11:5)-.5),-.031);
  box(bar,chrome,.155,.059,.032,0,0,-.056);
  decal(bar,decalDriver,.14,.05,0,0,-.0725).rotation.y=PI;
  if(level===2){
   for(let s of [-1,1]){
    for(let j=-4;j<=4;j++)box(bar,steel,.0018,.049,.034,s*(.068+j*.0025),0,-.056);
    rod(bar,rubber,[s*.074,0,-.054],[s*.09,0,-.054],.0085,16);
    tube(bar,rubber,[[s*.088,0,-.054],[s*.123,-.002,-.06],[s*.126,-.023,-.049],[s*.142,-.024,-.034]],.0036,18);
    for(let i=0;i<7;i++)for(let k of [-1,1])rod(bar,chrome,[s*(.007+.0506*i),k*(hh*.5-.01),.026],[s*(.007+.0506*i),k*(hh*.5-.01),.029],.0031,8);
    let nx=long?12:24,ny=long?4:8;
    for(let i=0;i<nx;i++)for(let k=0;k<ny;k++){
     let x=s*(.16+.316*(.038+.924*(i+.5)/nx-.5)),b=(hh-.012)*(.09+.82*(k+.5)/ny-.5);
     const r=long?.009:.0046;dome(bar,lensCap,x,b,.0268,r,.91*r,.55*r,8)
    }
   }
   if(j>0)tube(pivot,rubber,[[-.172,y,-.019],[-.207,y-.02,-.046],[-.217,y-pitch+.03,-.047],[-.172,y-pitch,-.019]],.00375,24);
  }
 }
 if(level===2&&long){
  box(pivot,black,.636,.071,.008,0,0,-.061);
  box(pivot,rubber,.092,.067,.032,0,0,-.078);
  for(let s of [-1,1])for(let t of [-1,1]){
    rod(pivot,chrome,[.04*s,t*.026,-.091],[.04*s,t*.026,-.095],.0035,8);
    tube(pivot,rubber,[[.043*s,.018*t,-.082],[.104*s,.018*t,-.079],[.138*s,.02*t,-.064],[.152*s,.059*t,-.015]],.0032)
  }
 }
 return g
}
function makePlinth(parent,p,detailed){
 const g=group(parent);
 const r=p.af[0]/2;
 cyl(g,steel,p.base/2,p.bt,0,p.bt/2,0,64);
 for(let i=0;i<p.bolts;i++){
   const a=TAU*(i+.5)/p.bolts,b=group(g);b.rotation.y=a;
   const r0=p.pcd/2;
   cyl(b,darkSteel,.034,.005,0,p.bt+.0025,r0,24);
   cyl(b,chrome,.027,.028,0,p.bt+.019,r0,6);
   cyl(b,darkSteel,.015,.051,0,p.bt+.031,r0,18);
   if(detailed){
     cyl(b,steel,.026,.011,0,p.bt+.039,r0,6);
     for(let k=0;k<5;k++)ring(b,steel,.015,.0013,0,p.bt+.045+.003*k,r0,20);
   }
   const f=group(g);f.rotation.y=TAU*i/p.bolts;
   const profile=new T.Shape();profile.moveTo(0,0);profile.lineTo(0,.217);profile.lineTo(.032,.217);profile.lineTo(p.base*.5-r-.01,.008);profile.lineTo(p.base*.5-r-.01,0);
   let geometry=unit('rib'+p.h,()=>new T.ExtrudeGeometry(profile,{depth:.011,bevelEnabled:false}));
   mesh(f,geometry,steel,-.0055,p.bt,r).rotation.y=-PI/2
 }
 return g
}
function shaft(parent,p,partial=false){
 let r0=p.af[0]*.5, r1=p.af[1]*.5, radius=y=>mix(r0,r1,y/p.shaft)/Math.cos(PI/20);
 makePlinth(parent,p,partial);
 p.starts.forEach((b,i)=>{
   if(partial&&i>0)return;
   let lo=b+(i===0?p.bt:0),hi=partial?1.48:b+p.seg;
   // A nested overlap is represented by a sleeve edge at the top of the lower section.
   if(i>0)lo=p.starts[i-1]+p.seg;
   const m=cyl(parent,zinc,radius(lo),hi-lo,0,(lo+hi)/2,0,20,radius(hi));
   m.rotation.y=PI/20;
   if(i){cyl(parent,darkSteel,radius(lo)+.004,.014,0,lo,0,20);cyl(parent,steel,radius(lo)+.006,.025,0,lo-.02,0,20)}
 });
 for(let [z,m,r,l] of [[r0-.035,darkSteel,.155,.313],[r0-.022,zinc,.144,.30]]){
   let face=mesh(parent,unit('door'+r,()=>new T.CapsuleGeometry(r,l,8,24)),m,0,.8,z);face.scale.z=.29;
 }
 for(let i of [-1,1])for(let j of [-1,1])rod(parent,chrome,[i*.11,.8+j*.154,r0-.02],[i*.11,.8+j*.154,r0+.012],.008,6);
}
function buildMast(parent,p,detail=false){
 const g=group(parent),h=p.shaft,[w,d]=p.deck;
 shaft(g,p);
 // Rear access ladder, hoops, rest intervals, platform grating and guard rails
 const a=-.426;
 for(let s of [-1,1]){
   box(g,steel,.035,h-.48,.045,.2*s,(h+.52)/2,a);
   for(let i=1;i<h;i+=1.95)strut(g,steel,[.2*s,i,a],[.07*s,i,-.09],.03);
   box(g,steel,w,.07,.06,0,h-.04,-.06-d/2+s*d/2);
   box(g,steel,.046,.74,.046,s*(w/2-.03),h+.365,-d-.06);
   box(g,steel,.046,.74,.046,s*(w/2-.03),h+.365,-.06);
   strut(g,steel,[s*(w/2-.06),h-.05,-.47],[s*.06,h-.8,-.07],.055);
   for(let y of [.365,.733])box(g,steel,.036,.035,d,s*(w/2-.03),h+y,-d/2-.06)
 }
 for(let j=.62;j<h;j+=.3)rod(g,steel,[-.21,j,a],[.21,j,a],.014);
 for(let j=2.25;j<h-.2;j+=1.15){
   const hoop=mesh(g,unit('cage',()=>new T.TorusGeometry(.378,.014,5,24,1.64*PI)),steel,0,j,a-.27);
   hoop.rotation.set(PI/2,0,PI*.68);
 }
 for(let n=0;n<=4;n++){
   let t=PI*(.01+.98*n/4);
   rod(g,darkSteel,[.377*Math.cos(t),2.25,a-.27-.377*Math.sin(t)],[.377*Math.cos(t),h,a-.27-.377*Math.sin(t)],.012)
 }
 for(let j=-w/2;j<w/2;j+=.058)box(g,darkSteel,.022,.041,d,j,h-.029,-d/2-.06);
 for(let y of [.36,.735])box(g,steel,w,.036,.034,0,h+y,-d-.06);
 box(g,steel,w,.105,.08,0,h-.06,-.008);
 for(let s of [-1,1])box(g,steel,.03,.75,.03,s*w*.22,h+.37,-d-.06);
 // Face points along local +Z. Gantry has a 10 degree forward rake.
 const face=group(g,0,h,.045);face.rotation.x=10*rad;
 const levels=p.h===28?5:6,span=p.head/Math.cos(10*rad),gap=(span-.745)/(levels-1);
 const pitch=(p.frame-.67)/4;
 for(let x of [-2*pitch+.06,-pitch,0,pitch,2*pitch-.06])box(face,steel,.07,span,.085,x,span/2,-.04);
 for(let i=0;i<levels;i++){
   const y=span-.034-i*gap;
   box(face,steel,p.frame,.066,.085,0,y,.008);
   if(i===5){
    for(let j=-2;j<=2;j++){box(face,darkSteel,.226,.026,.11,pitch*j,y-.039,.02);for(let q of [-1,1])cyl(face,chrome,.015,.04,pitch*j+.076*q,y-.05,.02,6)}
   }
   for(let s of [-1,1])strut(face,darkSteel,[s*2*pitch,y,-.08],[s*1.03*pitch,i===levels-1?y+gap:y-gap,-.08],.032)
 }
 for(let s of [-1,1])strut(g,steel,[s*(2*pitch-.06),h,-d+.07],[s*(2*pitch-.06),h+p.head,p.head*Math.tan(rad*10)],.053);
 const invRot=new T.Matrix4().makeRotationY(-p.yaw);
 const aims=p.targets.map(([x,z],index)=>{
   let v=vec(x-p.x,0,z-p.z).applyMatrix4(invRot);
   return {x,z,index,dist:v.length(),alpha:Math.atan2(v.x,v.z)}
 }).sort((a,b)=>b.dist-a.dist);
 const specs=[];
 for(let i=0;i<5;i++){
  const ordered=aims.slice(5*i,5*i+5).sort((a,b)=>a.alpha-b.alpha);
  for(let j=0;j<5;j++){
   const aim=ordered[j],long=i<3||(i===3&&j>0&&j<4);
   const yy=span-.075-i*gap;
   const dock=group(g,(j-2)*pitch,h+yy*Math.cos(10*rad),.128+yy*Math.sin(10*rad));
   let pt=vec(dock.position.x,dock.position.y-.305,dock.position.z).applyAxisAngle(up,p.yaw).add(vec(p.x,p.raise,p.z));
   const delta=vec(aim.x,.048,aim.z).sub(pt);
   dock.rotation.y=Math.atan2(delta.x,delta.z)-p.yaw;
   const tilt=Math.atan2(-delta.y,Math.hypot(delta.x,delta.z));
   fixture(dock,long,tilt,detail?1:0,true);
   specs.push({...aim,origin:pt.toArray(),row:i,col:j,watt:long?1000:750,tilt})
  }
 }
 const z=p.head*Math.tan(10*rad);
 cyl(g,steel,.125,.06,0,p.h+.02,z,24);
 cyl(g,chrome,.012,.86,-.092,p.h+.456,z,10,.003);
 cyl(g,darkSteel,.044,.215,.067,p.h+.14,z);cyl(g,beacon,.062,.102,.067,p.h+.284,z);dome(g,beacon,.067,p.h+.336,z,.062,.032,.062);
 if(!detail)p.specs=specs;
 return batch(g)
}
const fixtureModels=[false,true].map(long=>{
 const g=group(studio);fixture(g,long,.14,2,false);batch(g);g.visible=false;return g
});
const detailMasts=poles.map(p=>{let g=buildMast(studio,p,true);g.visible=false;return g});
const idMaterials=[0xffaf43,0x58d4ff].map(color=>basic(color,{map:lensM[0].map}));
idMaterials[1].map=lensM[1].map;
for(let g of detailMasts)g.traverse(o=>{if(lensM.includes(o.material))o.userData.optics=lensM.indexOf(o.material)});

