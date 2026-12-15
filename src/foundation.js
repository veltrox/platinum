// The mast detail controls the bolt pattern. The civil schedules control concrete and bar quantities.
const aggregate=grit.clone();aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping;aggregate.repeat.set(2,2);aggregate.needsUpdate=true;
const concrete=metal(0xc4c7c4,.03,.93,{map:aggregate,bumpMap:aggregate,bumpScale:.002}),pcc=metal(0x959da8,.03,.9,{map:aggregate});
const ghost=metal(0xade9ff,.16,.44,{opacity:.16,transparent:true,depthWrite:false,side:T.DoubleSide}),
 barMain=metal(0xc18957,.62,.44),barBase=metal(0x67b7c6,.56,.43),barTie=metal(0xebc18b,.51,.39),barTop=metal(0x90a7c6,.6,.41);
function civil(parent,p,detail=false){
 const base=group(parent),body=group(base),rebars=group(base),bedding=group(base),edges=group(base),trunk=group(base,0,p.raise,0),bolts=group(base);
 const top=-p.depth+p.slab;
 const solids=[
  box(body,concrete,p.pad,p.slab,p.pad,0,top-p.slab/2,0),
  box(body,concrete,p.ped,p.raise-top,p.ped,0,(p.raise+top)/2,0)
 ];
 box(bedding,pcc,p.pad+.2,.1,p.pad+.2,0,-p.depth-.05,0);
 if(detail){
   shaft(trunk,p,true);
   batch(trunk);
   for(let slab of solids){
     const outline=new T.LineSegments(new T.EdgesGeometry(slab.geometry),new T.LineBasicMaterial({color:0xcdeeff,transparent:true,opacity:.65}));
     outline.position.copy(slab.position);outline.scale.copy(slab.scale);edges.add(outline)
   }
 }
 for(let i=0;i<p.bolts;i++){
   let a=TAU*(i+.5)/p.bolts,x=p.pcd/2*Math.sin(a),z=p.pcd/2*Math.cos(a);
   cyl(bolts,chrome,.015,.91,x,p.raise-.455,z,12);
   cyl(bolts,steel,.027,.06,x,p.raise-.86,z,6);
   cyl(bolts,chrome,.037,.012,x,p.raise-.82,z,12)
 }
 ring(bolts,darkSteel,p.pcd/2,.028,0,p.raise-.84,0);
 ring(bolts,steel,p.pcd/2,.022,0,p.raise-.053,0);
 const spacing=p.h===28?.19:.20;
 const dim=p.ped*.5-p.cover-p.B3[1]/2000;
 const perSide=p.B1[0]/4;
 const vert=p.B1[1]/2000;
 // Retain the scheduled leg lengths. Vertical position of bends is illustrative.
 const cageTop=(p.h===35?0:p.raise)-p.cover;
 // Bent vertical bars with inward top leg and outward foot
 for(let side=0;side<4;side++){
   let f=group(rebars);f.rotation.y=side*PI/2;
   for(let i=0;i<perSide;i++){
    const v=dim-p.B3[1]/2000-vert,x=v*(2*i/perSide-1),high=cageTop-vert,low=high-(p.h===28?2.075:2.4);
    cyl(f,barMain,vert,high-low,x,(high+low)/2,v,9);
    rod(f,barMain,[x,high,v],[x,high,v-.10],vert);
    rod(f,barMain,[x,low,v],[x,low,v+.32],vert)
   }
   for(let i=0;i<p.B3[0];i++){
    let y=cageTop-.024-i*spacing;
    rod(f,barTie,[-dim,y,dim],[dim,y,dim],p.B3[1]/2000)
   }
 }
 for(let upper of [false,true]){
   const m=upper?barTop:barBase,[ct,dia]=upper?p.B4:p.B2;
   const r=dia/2000,b=(p.h===28?3.50:2.8)/2,h=p.h===28?.12:.4;
   for(let way of [0,1]){
    let bars=group(rebars);bars.rotation.y=PI/2*way;
    const y=upper?top-p.cover-r-way*2*r:-p.depth+p.cover+r+way*2*r;
    for(let i=0;i<ct/2;i++){
     let x=(b-r)*(2*i/(ct/2-1)-1);
     rod(bars,m,[x,y,-b],[x,y,b],r);
     for(let end of [-b,b])cyl(bars,m,r,h,x,y+(upper?-1:1)*h/2,end,8)
    }
   }
 }
 const conduit=metal(0xffa851,.23,.38);
 tube(bolts,conduit,[[p.ped/2+.35,-.53,0],[.345,-.53,0],[.136,-.47,0],[.074,-.34,0],[.074,p.raise+.06,0]],.0375);
 batch(bolts);batch(rebars);
 return {base,rebars,bolts,solids,edges,bedding,trunk}
}
function cutSoil(parent,p){
 const g=group(parent);
 const R=p.pad*.5+1.75,inner=Math.SQRT2*p.pad*.5+.15;
 let top=0;
 // Open sector faces the initial camera. Entire earth sample can be hidden to orbit underneath.
 for(const [thick,col] of [[.052,0x6d9041],[.23,0x786146],[.057,0x614532],[.29,0x826249],[.54,0x735341],[.065,0x906e50],[.62,0x7a5742],[.069,0x644331],[p.depth-1.79,0x745244]]){
   let shape=new T.Shape(),s=-.14,e=PI+.29;
   shape.absarc(0,0,R,s,e,false);shape.absarc(0,0,inner,e,s,true);shape.closePath();
   let slab=mesh(g,new T.ExtrudeGeometry(shape,{depth:thick,curveSegments:60,bevelEnabled:false}),matte(col,{map:aggregate}),0,top-thick,0);slab.rotation.x=-PI/2;
   top-=thick;
 }
 return g
}
const foundations=[0,1].map(i=>{
 const p=poles[i],f=civil(studio,p,true);
 f.soil=cutSoil(f.base,p);
 let radius=p.pad*.5+1.48,marks=[];
 for(let k=0;k<120;k++){
  const x=k*PI/60,y=x+.025;
  marks.push([Math.cos(x)*radius,0,Math.sin(x)*radius],[Math.cos(y)*radius,0,Math.sin(y)*radius]);
 }
 f.grade=line(f.base,marks,0xa3d6d0,.67);
 f.base.visible=false;return f
});
function sectionView(f,mode,soil){
 f.soil.visible=soil;f.edges.visible=mode==='xray';
 f.rebars.visible=f.bolts.visible=mode!=='solid';
 f.solids.forEach(m=>{m.visible=mode!=='steel';m.material=mode==='solid'?concrete:ghost});
 f.bedding.visible=mode!=='steel';f.grade.visible=true
}

