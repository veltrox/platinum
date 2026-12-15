'use strict';
const T=THREE, $=x=>document.getElementById(x), vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const PI=Math.PI,TAU=2*PI,rad=PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mix=(a,b,t)=>a+(b-a)*t;
const canvas=$('stage');
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.setClearColor(0x000000,0);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.08,1400);
const main=group(scene),real=group(scene),studio=group(scene),earth=group(main),towers=group(main),beamGroup=group(main),pads=group(main);
const hemi=new T.HemisphereLight(0xe2efff,0x737883,1.7),sun=new T.DirectionalLight(0xfff0d6,2.3),rim=new T.DirectionalLight(0x9dceff,1.3);
sun.position.set(-69,90,65);rim.position.set(75,45,-88);scene.add(hemi,sun,rim);
const siteFog=new T.FogExp2(0x142641,.0027);
const SHAPES=new Map(), plain=new Map();
const unit=(key,make)=>{if(!SHAPES.has(key))SHAPES.set(key,make());return SHAPES.get(key)};
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent?.add(g);g.position.set(x,y,z);return g}
function metal(color,metalness=.45,roughness=.51,options={}){return new T.MeshStandardMaterial({color,metalness,roughness,...options})}
const matte=(c,options={})=>new T.MeshLambertMaterial({color:c,...options});
const basic=(color,extra={})=>new T.MeshBasicMaterial({color,...extra});
function mesh(parent,geom,mat,x=0,y=0,z=0){
 if(typeof mat==='number'||typeof mat==='string'){if(!plain.has(mat))plain.set(mat,matte(mat));mat=plain.get(mat)}
 const obj=new T.Mesh(geom,mat);obj.position.set(x,y,z);parent.add(obj);return obj
}
function box(g,m,w,h,d,x=0,y=0,z=0){let o=mesh(g,unit('box',()=>new T.BoxGeometry()),m,x,y,z);o.scale.set(w,h,d);return o}
function cyl(g,m,r,h,x=0,y=0,z=0,n=24,r2=r){
 let k=r2/r,o=mesh(g,unit('c'+n+'-'+k,()=>new T.CylinderGeometry(k,1,1,n)),m,x,y,z);
 o.scale.set(r,h,r);return o
}
function dome(g,m,x,y,z,a,b=a,c=a,n=12){let o=mesh(g,unit('s'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n/2))),m,x,y,z);o.scale.set(a,b,c);return o}
const up=vec(0,1,0);
function rod(g,m,a,b,r,n=8){
 let p=vec(...a),d=vec(...b).sub(p);p.addScaledVector(d,.5);
 let o=cyl(g,m,r,d.length(),p.x,p.y,p.z,n);o.quaternion.setFromUnitVectors(up,d.normalize());return o
}
function strut(g,m,a,b,w,d=w){
 let start=vec(...a),dir=vec(...b).sub(start);start.addScaledVector(dir,.5);
 let o=box(g,m,w,dir.length(),d,...start.toArray());o.quaternion.setFromUnitVectors(up,dir.normalize());return o
}
function ring(g,m,r,t,x,y,z,n=48){
 const o=mesh(g,unit('t'+[r,t,n],()=>new T.TorusGeometry(r,t,7,n)),m,x,y,z);o.rotation.x=-PI/2;return o
}
function tube(g,m,pts,r,n=32){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>vec(...a))),n,r,8,false),m)
}
function plate(g,m,points,y,depth=.04){
 const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
 const o=mesh(g,geo,m,0,y,0);o.rotation.x=-PI/2;return o
}
function decal(g,m,w,h,x,y,z,flat=false){
 let o=mesh(g,unit('plane',()=>new T.PlaneGeometry()),m,x,y,z);
 o.scale.set(w,h,1);if(flat)o.rotation.x=-PI/2;return o
}
function Ctex(w,h,draw,srgb=true){
 let c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 let tex=new T.CanvasTexture(c);if(srgb)tex.colorSpace=T.SRGBColorSpace;
 tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex
}
function gradientMap(stops) {
 return Ctex(256,256,(c,w,h)=>{let r=c.createRadialGradient(128,128,0,128,128,128);
 for(const [pos,alpha] of stops)r.addColorStop(pos,'rgba(255,255,255,'+alpha+')');c.fillStyle=r;c.fillRect(0,0,w,h)})
}
const halo=gradientMap([[0,1],[.045,.77],[.14,.36],[.34,.115],[.68,.034],[1,0]]);
const shade=gradientMap([[0,1],[.45,.83],[.8,.3],[1,0]]);
const aoM=new Map();
function ao(g,w,h,x,y,z,opacity=.5){
 if(!aoM.has(opacity))aoM.set(opacity,basic(0x030912,{map:shade,transparent:true,opacity,depthWrite:false}));
 return decal(g,aoM.get(opacity),w,h,x,y,z,true)
}
function glow(g,x,y,z,w,h,color=0xd2eaff,opacity=.65,map=halo){
 const o=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
 o.position.set(x,y,z);o.scale.set(w,h,1);g.add(o);return o
}
function line(g,coords,col,opacity=.7){
 const geo=new T.BufferGeometry().setFromPoints(coords.map(a=>vec(...a)));
 const obj=new T.LineSegments(geo,new T.LineBasicMaterial({color:col,transparent:true,opacity,depthWrite:false}));
 g.add(obj);return obj
}
// Batch like parts, keeping positions in the parent's local coordinate frame.
function batch(root){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),sets=new Map();
 root.traverse(o=>{
   if(!o.isMesh)return;
   const key=o.geometry.uuid+o.material.uuid;
   if(!sets.has(key))sets.set(key,{source:o,list:[]});
   let data=sets.get(key),m=inv.clone().multiply(o.matrixWorld);
   if(o.isInstancedMesh){for(let j=0;j<o.count;j++){let q=new T.Matrix4();o.getMatrixAt(j,q);data.list.push(q.premultiply(m))}}
   else data.list.push(m);
 });
 root.clear();
 for(const {source,list} of sets.values()){
   let combined=new T.InstancedMesh(source.geometry,source.material,list.length);
   list.forEach((matrix,i)=>combined.setMatrixAt(i,matrix));combined.computeBoundingSphere();root.add(combined);
 }
 return root
}
function seeded(seed){let s=seed;return ()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}}
const random=seeded(543329),aqua=0x78deed;
const grit=Ctex(512,512,(c,w,h)=>{
 let im=c.createImageData(w,h);
 for(let i=0;i<im.data.length;i+=4){
  let n=90+random()*165;im.data[i]=n;im.data[i+1]=n;im.data[i+2]=n;im.data[i+3]=255
 } c.putImageData(im,0,0)
},false);
grit.wrapS=grit.wrapT=T.RepeatWrapping;
const studioEnv=Ctex(512,256,(c,w,h)=>{
 let ramp=c.createLinearGradient(0,0,0,h);
 [[0,'#e1e8f8'],[.45,'#8995a2'],[.5,'#374557'],[.54,'#283241'],[1,'#565969']].forEach(([p,k])=>ramp.addColorStop(p,k));
 c.fillStyle=ramp;c.fillRect(0,0,w,h);c.fillStyle='#ffffff';c.fillRect(62,30,46,107);c.fillRect(340,18,106,90);c.fillRect(210,95,10,70);
});
studioEnv.mapping=T.EquirectangularReflectionMapping;
scene.environment=studioEnv;
const steel=metal(0xb0bcc8,.79,.36),darkSteel=metal(0x45566d,.65,.44),zinc=metal(0x97aabc,.68,.5,{flatShading:true}),
 black=metal(0x1a212d,.52,.4),rubber=matte(0x0d1420),chrome=metal(0xd7dde2,.76,.25),brass=metal(0xc0995e,.7,.39);
const beacon=basic(0xfa3321),mark=basic(0xffb462);
const baseInfo=[
 {h:28,shaft:24.2,head:3.8,af:[.61,.2],thick:[5,5,4],starts:[0,7.75,15.6],seg:8.6,deck:[3.7,.8],frame:3.5,base:.84,bt:.030,pcd:.74,bolts:12,ped:1.1,raise:.3,pad:3.6,depth:2,slab:.30,cover:.05,grade:'Fe-500',B1:[32,12,2495],B2:[50,12,3740],B3:[12,8,4192],B4:[30,10,3740]},
 {h:35,shaft:30.2,head:4.8,af:[.66,.25],thick:[8,6,6,5],starts:[0,7.1,14.4,21.9],seg:8.3,deck:[4.2,.9],frame:4.0,base:.94,bt:.032,pcd:.8,bolts:16,ped:1.4,raise:.2,pad:3,depth:3,slab:.60,cover:.075,grade:'Fe-415',B1:[20,28,2820],B2:[40,12,3600],B3:[11,12,5300],B4:[80,20,3600]}
];
const poles=PLAN.poles.map(([x,z],i)=>({...baseInfo[+(i===1||i===2)],x,z,yaw:Math.atan2(-x,-z),id:i+1,targets:PLAN.targets[i]}));
const angleCol=[0xffb268,0x7edcff,0x82efbc,0xcea7ff];
const cssColor=c=>'#'+c.toString(16).padStart(6,'0');

