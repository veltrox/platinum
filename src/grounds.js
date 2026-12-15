// World coordinates follow the placement plan with positive Z down the sheet.
const night={value:1}, filterPole={value:-1},showAims={value:0},showHeat={value:0},planView={value:0},showMasts={value:1};
const aerial=new T.TextureLoader().load(MEDIA.d650,()=>{pending=true});aerial.anisotropy=8;
const stars=seeded(85173);
const sky=mesh(main,new T.SphereGeometry(880,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{night,noiseMap:{value:grit}},
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float night;uniform sampler2D noiseMap;varying vec3 ray;
 float n(vec2 p){return (texture2D(noiseMap,p/512.).r-.3529)*1.545;}
 void main(){
   vec3 d=normalize(ray);float alt=max(d.y,0.);
   vec3 col=mix(vec3(.88,.90,.93),vec3(.25,.53,.78),smoothstep(-.025,.54,alt));
   float sun=pow(max(dot(d,normalize(vec3(-.68,.43,.62))),0.),16.);
   vec2 p=d.xz*32./(.11+alt);
   float clouds=n(p*.05)*.5+n(p*.17)*.22+n(p*.31)*.13+n(p)*.08;
   col+=.23*smoothstep(.40,.67,clouds)*smoothstep(.015,.2,alt)+vec3(.42,.34,.27)*sun;
   float h=atan(d.x,d.z);
   vec3 dark=mix(vec3(.115,.19,.30),vec3(.013,.031,.072),smoothstep(-.03,.4,alt));
   dark+=pow(1.-alt,21.)*(.024+.074*pow(abs(cos(h*2.5)),8.))*vec3(1.,.62,.31);
   dark+=vec3(.12,.16,.21)*pow(n(floor(vec2(h,alt)*680.)+.5),80.)*smoothstep(.07,.38,alt);
   col=mix(col,dark,night);
   for(int i=0;i<3;i++){
      float k=float(i);float ridge=.04-.017*k+.022*sin(8.*h+k*1.4)+.009*cos(h*17.+k*3.)+.005*sin(42.*h+k)+.003*sin(104.*h+1.6*k);
      if(d.y<ridge)col=mix(vec3(.65,.716,.74)-.074*k,vec3(.065,.099,.158)-.016*k,night);
   }
   gl_FragColor=vec4(col,1.);
 }`
}));
sky.renderOrder=-100;
function planeXY(x,y){return [PLAN.origin[0]+x*PLAN.scale[0],PLAN.origin[1]+y*PLAN.scale[1]]}
function buildMaps(){
// Separate channels store the overlapping throws for each pole. No measured lux values.
 const side=384,buf=new Uint8Array(side*side*4);
 for(let k=0;k<4;k++){
  const a=new Float32Array(side*side);
  for(const q of poles[k].specs){
   let [ox,oy,oz]=q.origin,dx=q.x-ox,dz=q.z-oz,d=Math.hypot(dx,dz);
   let sx=dx/d,sz=dz/d;
   const minor=q.watt===750?7.7:6.1,major=minor*Math.min(2.05,Math.hypot(oy,d)/oy);
   let cx=(q.x+90)*side/180,cz=(q.z+90)*side/180;
   const b=Math.round(major*3.5*side/180);
   for(let j=Math.max(0,Math.floor(cz-b));j<Math.min(side,cz+b);j++)
    for(let i=Math.max(0,Math.floor(cx-b));i<Math.min(side,cx+b);i++){
     let x=(i-cx)*180/side,z=(j-cz)*180/side;
     let l=(x*sx+z*sz)/major,w=(z*sx-x*sz)/minor;
     a[j*side+i]+=Math.exp(-.5*(l*l+w*w))*q.watt*.001
    }
  }
  a.forEach((v,i)=>buf[i*4+k]=Math.round(255*(1-Math.exp(-v*.65))))
 }
 const map=new T.DataTexture(buf,side,side,T.RGBAFormat,T.UnsignedByteType);
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;return map
}
const groundMaterial=new T.ShaderMaterial({
 uniforms:{noiseMap:{value:grit},photo:{value:aerial},spreads:{value:null},showHeat,showAims,night,filterPole,planView,showMasts,
 a:{value:new T.Vector4(...CAL.p[0])},b:{value:new T.Vector4(...CAL.p[1])},c:{value:new T.Vector4(...CAL.p[2])}},
 vertexShader:`varying vec3 pos;void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`uniform sampler2D noiseMap,photo,spreads;
 uniform vec4 a,b,c;uniform float night,filterPole,showAims,showHeat,planView,showMasts;
 varying vec3 pos;
 float n(vec2 p){return (texture2D(noiseMap,p/512.).r-.3529)*1.545;}
 float stroke(float d,float width){float dx=max(.0015,fwidth(d));return 1.-smoothstep(width*.5-dx*.6,width*.5+dx*.6,abs(d));}
 float rect(vec2 q,vec2 wh){vec2 d=abs(q)-wh;return 1.-smoothstep(-.035,.035,max(d.x,d.y));}
 void main(){
  vec2 p=pos.xz;float r=length(p),dist=distance(cameraPosition,pos);
  vec4 world=vec4(pos,1.);vec2 uv=vec2(dot(a,world)/1613.,dot(b,world)/907.3)/dot(c,world);
  float mask=smoothstep(0.,.092,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)))*step(0.,dot(c,world));
  vec3 pic=texture2D(photo,vec2(uv.x,1.-uv.y)).rgb;
  float tone=dot(pic,vec3(.24,.62,.14));
  float sand=.35*n(p*.092)+.27*n(p*.37)+.13*n(p*1.82)+.13*n(p*4.3)+.12*n(p*22.);
  float grain=n(p*42.)-.5;
  vec2 plots=floor(mat2(.97,-.24,.24,.97)*p/vec2(52.,85.));
  float garden=n(plots+.5);
  vec3 country=mix(vec3(.29,.335,.185),vec3(.60,.49,.37),garden)*(.35+1.15*sand)+.035*sin(p.x*3.7-p.y*.85);
  vec3 soil=mix(country,pic*(.93+.18*sand),mask);
  float strip=sin((p.x*.93-p.y*.37)*.54);
  float mow=.036*clamp(strip*9.,-1.,1.)+.013*sin((p.x*.37+p.y*.93)*.44);
  float pattern=(sand-.5)*.44+(tone-.45)*.20+grain*.105;
  vec3 grass=vec3(.285,.506,.195)+vec3(1.,.83,.7)*(mow+pattern);
  grass+=vec3(.065,.038,-.008)*smoothstep(.47,.82,n(p*.074)+.35*(sand-.5));
  vec3 turf=mix(grass,soil,smoothstep(65.7,74.,r+2.*(sand-.5)));
  float square=rect(p,vec2(19.,13.5));
  turf=mix(turf,vec3(.283,.414,.159)+pattern*.75+.024*sin(p.x*1.34),square*.65);
  for(int j=-3;j<=3;j++){
   float lane=float(j);
   vec2 q=p-vec2(lane*5.35,0.);
   float worn=rect(q,vec2(1.65,11.65));
   vec3 dirt=vec3(.746,.57,.357)+pattern*.6+grain*.1;
   turf=mix(turf,mix(turf*vec3(.9,1.10,1.05),vec3(.60,.319,.163)+pattern,smoothstep(6.,10.,abs(p.y)+n(p*.42))*0.92),worn*.88);
   if(j==0||j==-2||j==-3)turf=mix(turf,dirt,worn*(j==0?1.:.66));
  }
  vec2 q=abs(p);
  float paint=max(stroke(q.y-10.058,.055)*step(q.x,1.32),stroke(q.y-8.839,.067)*step(q.x,1.90));
  paint=max(paint,stroke(q.x-1.32,.058)*step(8.84,q.y)*step(q.y,11.58));
  float ringR=length(vec2(q.x,max(0.,q.y-10.058)))-27.432;
  float arc=atan(q.x,max(.00001,q.y-10.058))*27.432+min(10.058,q.y);
  float dashed=stroke(ringR,.145)*smoothstep(-.48,-.19,cos(arc*1.55));
  float rope=stroke(r-65.,.237);
  float lines=max(rope*.95,max(paint,dashed*.88));
  turf=mix(turf,vec3(.991,.992,.868),lines);
  vec4 cone=texture2D(spreads,clamp(p/180.+.5,.001,.999));
  float single=filterPole<-.5?0.:filterPole<.5?cone.r:filterPole<1.5?cone.g:filterPole<2.5?cone.b:cone.a;
  float coverage=dot(cone,vec4(1.));
  float intensity=filterPole<-.5?1.-exp(-coverage*1.32):single;
  intensity*=1.-smoothstep(70.,89.,r);
  vec3 lit=vec3(.04,.073,.126)+turf*vec3(.101,.148,.199);
  lit=mix(lit,turf*vec3(.81,1.12,1.09)+vec3(.006,.007,.032),showMasts*(.62+.38*intensity)*(1.-smoothstep(60.,78.,r+2.*sand)));
  lit+=showMasts*(1.-smoothstep(65.,90.,r))*vec3(.033,.094,.047)*intensity;
  if(filterPole>-.5)lit=mix(turf*vec3(.145,.217,.304)+.01,turf*vec3(.86,1.31,1.18),single);
  vec3 day=turf*vec3(1.05,1.025,.997);
  vec3 col=mix(day,lit,night);
  if(showAims>.5){
    col*=.77;
    if(filterPole>-.5)col+=vec3(.10,.126,.095)*single;
    if(showHeat>.5){
      vec3 s=mix(vec3(.047,.128,.217),vec3(.007,.599,.674),smoothstep(0.,.42,intensity));
      s=mix(s,vec3(.478,.894,.589),smoothstep(.42,.78,intensity));
      s=mix(s,vec3(1.,.776,.303),smoothstep(.78,1.,intensity));
      col=mix(col,s,(1.-smoothstep(65.,69.,r))*.84);
    }
  }
  if(planView>.5)col=mix(col,col*vec3(.38,.53,.77),.7);
  float haze=1.-exp(-pow(dist*mix(.0024,.00156,night),2.));
  col=mix(col,mix(vec3(.758,.818,.86),vec3(.061,.095,.152),night),haze*.86);
  gl_FragColor=vec4(col,1.);
 }`
});
const terrain=mesh(earth,new T.PlaneGeometry(1450,1450),groundMaterial);terrain.rotation.x=-PI/2;
// Footprints traced in the overhead raster embedded in the placement drawing.
const structures=group(earth),contextLights=group(earth),scenery=group(earth);
const windows=matte(0x344a52,{emissive:0xffbc79}),pathmat=matte(0x555b60),white=matte(0xd7d9d0),
 poleDark=matte(0x3f4b56),teal=matte(0x115951),panelGray=matte(0xaaaead);
const netTile=Ctex(128,128,(c,w,h)=>{
 c.strokeStyle='#24393d';c.lineWidth=4;c.strokeRect(0,0,w,h);c.fillStyle='#0a443926';c.fillRect(0,0,w,h)
});
netTile.wrapS=netTile.wrapT=T.RepeatWrapping;netTile.repeat.set(24,22);
const netM=matte(0x738d82,{map:netTile,transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false});
const foot=(m,pts,y=.012)=>plate(structures,m,pts.map(a=>planeXY(...a)),y,.025);
function placed(x,y,deg=0){let [u,v]=planeXY(x,y);let g=group(structures,u,0,v);g.rotation.y=deg*rad;return g}
function wallAt(xz,parent,h,mat,t=.14,y=.02,postH=0){
 for(let n=0;n<xz.length-1;n++){
  let [x,z]=xz[n],[a,b]=xz[n+1],len=Math.hypot(x-a,z-b),o=group(parent,x,y,z);
  o.rotation.y=Math.atan2(z-b,a-x);
  box(o,mat,len,h,t,len/2,h/2,0);
  if(!postH)continue;
  let parts=Math.ceil(len/3.45);
  for(let i=0;i<parts;i++)box(o,mat===teal?poleDark:panelGray,t+.059,postH,t+.067,len*i/parts,postH/2,0)
 }
}
const wall=(pts,h,mat,t,y,posts)=>wallAt(pts.map(p=>planeXY(...p)),structures,h,mat,t,y,posts);
const west=[[135,15],[238,42],[345,70],[453,98],[558,119],[640,130],[734,138],[679,606],[501,570],[425,553],[326,541],[208,523],[124,509],[117,492]];
wall([[112,465],[82,354],[57,254],[32,143],[-5,-2],west[0]],2.35,white,.18,0,2.49);
wall(west,2.05,panelGray,.18,0,2.20);
wall([[300,535],[371,548]],2.55,white,.18,1.65);wall([[300,534.3],[370,547]],4.1,0x283044,.145,0);
wall([[292,56],[355,70]],3.9,0x323136,.17,0);
const edge0=[[261,61],[236,68],[193,99],[152,145],[126,192],[112,230],[105,265],[107,344],[122,403],[150,450],[175,481],[204,503],[239,517],[291,528],[354,538],[401,547],[429,538],[456,518],[483,488],[511,450],[544,401],[575,348],[588,312],[579,267],[563,212],[529,160],[479,121],[442,99]];
const perim=new T.SplineCurve(edge0.map(([x,y])=>new T.Vector2(x,y))).getPoints(106).map(q=>planeXY(q.x,q.y));
wallAt(perim,structures,.27,panelGray,.15,.008);
wallAt(perim.slice(0,43),structures,1.40,teal,.064,.26,2.25);
wallAt(perim.slice(0,43),structures,.047,poleDark,.04,2.48);
wallAt(perim.slice(0,22),structures,1.51,panelGray,.14,.06,2.58);
foot(pathmat,[[0,1],[141,16],[259,54],[214,80],[166,129],[124,193],[98,255],[100,338],[118,407],[152,462],[189,496],[226,520],[138,513],[112,466],[70,288]]);
foot(0xc9bea9,[[82,15],[155,38],[213,89],[159,148],[119,225],[109,248],[86,242],[93,166],[85,130]],.021);
foot(0x423c38,[[35,15],[85,15],[85,130],[46,128],[36,116]],.029);
let practice=placed(60,69);
for(let s of [-1,1]){
 for(let i=0;i<7;i++){
  cyl(practice,poleDark,.068,5.15,s*7.5,2.575,(i-3)*5.7);
  if(i<6)decal(practice,netM,5.7,5,s*7.5,2.58,(i-2.5)*5.7).rotation.y=PI/2;
 }
 box(practice,poleDark,.072,.072,34.3,s*7.5,5.08,0);
 box(practice,poleDark,15,.072,.072,0,5.08,s*17.1);
 decal(practice,netM,15,5,0,2.58,s*17.1);
}
for(let i=0;i<5;i++)box(practice,i%2?0x1d664c:0x337b56,2.96,.025,11.6,(i-2)*3,.07,-11.27);
for(let i=-1;i<=1;i++)decal(practice,netM,10,4,3.75*i,2.06,-12).rotation.y=PI/2;
function cottage(x,z,deg,w,d,h,roof,c=0xe2dfd8,style=0){
 const g=placed(x,z,deg);
 box(g,c,w,h,d,0,h/2+.06,0);box(g,white,w+.35,.28,d+.5,0,.17,0);
 for(let j=1;j<Math.floor(w/2);j++){
  let xx=w*(j/Math.floor(w/2)-.5);
  box(g,0x202d35,1.54,h*.49,.065,xx,h*.54,d/2);
  box(g,windows,1.32,h*.42,.045,xx,h*.54,d/2+.04);
  box(g,poleDark,.04,h*.46,.065,xx,h*.54,d/2+.06)
 }
 if(style===1){
  for(let s of [-1,1]){
   box(g,roof,w+.74,.14,d*.58,0,h+.66,d*.26*s).rotation.x=.24*s;
   box(g,white,w+.75,.17,.11,0,h+.135,d*.55*s);
   for(let i=0;i<45;i++)box(g,0x889596,.034,.06,d*.58,(i/44-.5)*w,h+.735,d*.26*s).rotation.x=.24*s;
   box(g,c,.17,1.18,d*.73,s*(w-.2)*.5,h,0);
  }
  box(g,roof,w+.6,.16,2.1,0,h+.03,d*.5+.66);
  for(let i=-2;i<3;i++)cyl(g,white,.074,h,i*w*.24,h*.5,d*.5+1.5);
 }else{
  box(g,roof,w+.52,.19,d+.5,0,h+.18,0);
  if(style===2){
   for(let s of [-1,1]){
    const canopy=cyl(g,white,w*.359,1.95,w*.25*s,h+1.26,d*.19,4,.17);canopy.rotation.y=PI*.25;canopy.scale.z*=.97;
    cyl(g,steel,.064,.54,s*w*.25,h+2.34,d*.19);
   }
   box(g,white,w+.4,.17,d*.78,0,h+.35,d*.23);
  }
 }
 for(let k=0;k<4;k++)box(g,0x999e9f,w+.8,.122,.45,0,.1+.126*k,d/2+1.73-.41*k);
 let v=vec(0,.11,d*.5+1.6).applyAxisAngle(up,deg*rad).add(g.position);
 ao(structures,w*1.6,d*2,g.position.x,.052,g.position.z,.54).rotation.z=deg*rad;
 decal(contextLights,basic(0xffb653,{map:shade,transparent:true,blending:T.AdditiveBlending,opacity:.17,depthWrite:false}),w*1.3,8,v.x,.084,v.z,true).rotation.z=deg*rad;
}
cottage(157,87,41,13.5,11.9,3.8,0x6bb9dd,0xe5e2db,2);
cottage(93,180,71,25.9,10.4,3.3,0x525e6c,0x655045,1);
cottage(540,557,165,8,5,2.8,0x87ac95);cottage(528,565,73,6,4,2.65,0x87ac95);
cottage(635,592,171,14,6,3.7,0x84c0d5);cottage(650,579,82,10,5.2,3.3,0x84c0d5);
cottage(338,-63,-13,64,10,4.6,0xb9b7af,0xae8d42,1);
cottage(785,451,78,42,20,4.7,0xc6c7c1,0x8b8b83,1);
const shadeG=placed(110,305,93);
for(let j=-1;j<2;j++)for(let s of [-1,1])cyl(shadeG,white,.081,3.46,9*j,1.75,s*2.1);
for(let j=0;j<17;j++){
 const a=-.51+j*.06375;
 box(shadeG,white,1.31,.12,5.81,19*Math.sin(a),3.95-(1-Math.cos(a))*6,0).rotation.z=-a*.336
}
for(let i=0;i<4;i++){
 box(shadeG,0x335478,17,.23,1,0,.14+.24*i,1.5-i);box(shadeG,white,17,.04,.14,0,.26+.24*i,1.8-i)
}
for(let i=1;i<10;i++)box(structures,i%2?0x758b9a:0xc2cacc,6.1,.073,1,-76,.11+i*.15,-11.4-.35*i);
for(let n=0;n<7;n++){
 let car=n<5?placed(77+4*n,300+n*20,12):placed(151+12*(n-5),493,18);
 let color=[0xefece9,0xbdbeb7,0x3e4956,0x5b5a53,0x344550,0xe5e7ec,0xecedea][n];
 box(car,color,1.8,.69,4.35,0,.68,0);box(car,0x1f303c,1.65,.56,2.57,0,1.21,-.15);
 box(car,color,1.7,.08,2.35,0,1.51,-.16);
 for(let s of [-1,1])for(let k of [-1,1])rod(car,rubber,[.83*s,.35,1.38*k],[.95*s,.35,1.38*k],.346,10);
}
const panelCabinet=group(structures,PLAN.panel[0],0,PLAN.panel[1]);
box(panelCabinet,poleDark,1.5,.23,.84,0,.15,0);box(panelCabinet,white,1.34,1.75,.66,0,1.1,0);
box(panelCabinet,steel,1.44,.083,.77,0,2.007,0);box(panelCabinet,poleDark,.51,.22,.029,0,1.51,.337);
for(let i=0;i<4;i++)dome(panelCabinet,i?0x47ae56:0xe59336,-.15+.10*i,1.508,.351,.023);
// Stumps, bails and two tightly marked creases.
for(let s of [-1,1]){
 for(let i=-1;i<=1;i++)cyl(structures,0xd9c8a2,.019,.712,.096*i,.356,10.058*s,12);
 for(let i of [-1,1])rod(structures,0xf6e8c6,[0,.72,10.058*s],[.096*i,.72,10.058*s],.013)
}
for(let j=0;j<48;j++){
 let t=j*TAU/48;
 box(structures,j%3?0xf7ebd2:0xd9843d,1.7,.16,.19,65.3*Math.sin(t),.082,65.3*Math.cos(t)).rotation.y=t;
}
batch(structures);
// Rural surroundings, low orchard rows and tree cover around the actual compound.
const foliage=[0x33532a,0x3e5735,0x657038,0x425e28,0x62653b,0x284a32].map(c=>matte(c,{flatShading:true}));
const bushGeo=unit('leaf',()=>{const o=new T.IcosahedronGeometry(1,1),p=o.attributes.position;
 for(let j=0;j<p.count;j++){
  const v=vec().fromBufferAttribute(p,j);v.multiplyScalar(1+.108*Math.sin(118*v.x+17*v.y+v.z*9));p.setXYZ(j,...v.toArray())
 }o.computeVertexNormals();return o});
function plant(x,z,h,close=false){
 const m=foliage[Math.floor(random()*foliage.length)];
 if(close)cyl(scenery,0x473c2d,h*.044,h*.64,x,h*.33,z,6,.06);
 const cnt=close?6:2;
 for(let i=0;i<cnt;i++){
    let t=TAU*i/cnt,o=mesh(scenery,bushGeo,m,x+Math.sin(t)*.182*h,h*(i?(.43+random()*.34):.76),z+.162*h*Math.cos(t));
    let r=h*(.26+random()*.16);o.scale.set(r*1.19,r,r*.98);o.rotation.y=TAU*random();
 }
 if(close)ao(scenery,h*1.68,h*1.22,x+.15*h,.032,z-.12*h,.59)
}
for(let i=0;i<454;i++){
 const a=TAU*random(),r=144+random()*209;
 plant(Math.cos(a)*r,Math.sin(a)*r,3+random()*8)
}
for(let i=0;i<88;i++){
 const z=random()*239-105;
 if(z<34||z>67)plant(-148+.21*(z+108)-random()*18,z,3+random()*5,true)
}
for(let i=0;i<47;i++)plant(-111+random()*224,-135+random()*10,3+random()*6,true);
for(let i=0;i<8;i++)for(let j=0;j<22;j++)plant(126+i*5.4+j*.37,-51+j*4.06,2.3+random()*.75,false);
for(let i=0;i<10;i++)plant(12+random()*132,103+random()*11,3+random()*6,true);
plant(29,-67,5.5,true);plant(-88,-91,3.3,true);plant(104,91,5,true);
batch(scenery);
const dots=[],dotColours=[];for(let i=0;i<1200;i++){
 let a=random()*TAU,r=219+random()*340;
 dots.push(r*Math.sin(a),random()**3*16+2,r*Math.cos(a));dotColours.push(...new T.Color(random()>.29?0xf7be7d:0xadc9e0).multiplyScalar(.24+.75*random()).toArray())
}
const dotGeo=new T.BufferGeometry();dotGeo.setAttribute('position',new T.Float32BufferAttribute(dots,3));dotGeo.setAttribute('color',new T.Float32BufferAttribute(dotColours,3));
contextLights.add(new T.Points(dotGeo,new T.PointsMaterial({size:1.8,vertexColors:true,sizeAttenuation:false,transparent:true,opacity:.88})));
const poolMat=basic(0xffbb73,{map:halo,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:.54});
for(let [u,v] of [[115,454],[109,371],[81,243],[33,166],[115,26],[218,65],[406,85],[619,125],[662,429],[552,566],[455,548],[231,516],[138,503]]){
 let [x,z]=planeXY(u,v);
 cyl(earth,poleDark,.069,4.55,x,2.29,z,9,.04);
 glow(contextLights,x,4.5,z,5,5,0xffb764,.95);decal(contextLights,poolMat,16,16,x,.102,z,true)
}
const mastGlows=[],dayShadows=[],bundles=[];
const shadows=group(earth);
const shadowM=basic(0x060f15,{transparent:true,opacity:.26,depthWrite:false});
function areaShadow(x,z,ang,width,length,h){
 const o=decal(shadows,shadowM,width,length,x+h*.67,.101,z-h*.36,true);o.rotation.z=ang
}
const coreMap=gradientMap([[0,1],[.27,.95],[.5,.52],[.78,.14],[1,0]]);
// A soft scattering effect around the upper end of the floodlight beams.
const airLight=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec3 normalV,eyeV;varying float heightV;
 void main(){
   vec4 mv=modelViewMatrix*vec4(position,1.);
   normalV=normalMatrix*normal;eyeV=-mv.xyz;heightV=uv.y;
   gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying vec3 normalV,eyeV;varying float heightV;
 void main(){
   float k=clamp(dot(normalize(normalV),normalize(eyeV)),0.,1.);
   float h=clamp(heightV,0.,1.);
   float a=k*k*pow(h,2.5)*.148*(1.-smoothstep(.95,1.,h));
   gl_FragColor=vec4(.69,.81,1.,a);
 }`
});
const shaftOfLight=new T.CylinderGeometry(2.7,26,58,56,1,true);
for(const [i,p] of poles.entries()){
 let site=group(towers,p.x,p.raise,p.z);site.rotation.y=p.yaw;
 const rack=buildMast(site,p,false);p.faceMaterials=[];
 rack.traverse(o=>{if(siteLens.includes(o.material)){o.material=o.material.clone();p.faceMaterials.push(o.material)}});
 const foundation=civil(pads,p);foundation.base.position.set(p.x,0,p.z);foundation.base.rotation.y=p.yaw;
 foundation.rebars.visible=foundation.bolts.visible=false;
 // Below-grade geometry stays present in plan coordinates. Soil hides these internals.
 let haloSet=group(site,0,p.shaft+p.head*.5,.86);mastGlows.push(haloSet);
 const air=mesh(haloSet,shaftOfLight,airLight);
 const aim=vec(0,-(p.shaft+p.head*.5),Math.hypot(p.x,p.z)).normalize();
 air.position.copy(aim).multiplyScalar(29);air.quaternion.setFromUnitVectors(up,aim.negate());p.air=air;
 glow(haloSet,0,0,0,31,30,0x99c5ff,.42);
 glow(haloSet,0,0,0,13,12,0xe0f1ff,.57);
 glow(haloSet,0,0,0,43,1.1,0xa8cfff,.52);
 glow(haloSet,0,0,0,5.05,p.h===35?5.5:4.72,0xe1f0ff,.53,coreMap);
 const light=glow(site,.066,p.h+.33,p.head*Math.tan(rad*10),1.26,1.26,0xfb281e,.75);p.beacon=light;
 ao(earth,3.2,3.2,p.x,.091,p.z,.72);
 const hx=p.h*.67,hz=-p.h*.36;
 let sh=decal(shadows,shadowM,.54,Math.hypot(hx,hz),p.x+hx*.5,.096,p.z+hz*.5,true);
 sh.rotation.z=Math.atan2(hx,hz);
 areaShadow(p.x,p.z,p.yaw,p.frame,2.43,p.h);
 const raySet=group(beamGroup),ln=[],ends=group(raySet),color=angleCol[i];
 let effect=basic(color,{transparent:true,opacity:.93}),mat=basic(color,{transparent:true,opacity:.42,depthWrite:false});
 for(const q of p.specs){
   const t=[q.x,.096,q.z];
   ln.push(q.origin,t);
   ring(ends,effect,.65,.068,t[0],.15,t[2],22);cyl(ends,effect,.24,.072,t[0],.15,t[2],8);
   const d=group(ends,t[0],.074,t[2]);
   d.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);
   decal(d,mat,1.5,3.0,0,.017,0,true);
 }
 mat.map=shade;batch(ends);
 const paths=line(raySet,ln,color,.6);
 const pools=group(beamGroup);const poolMat=basic(color,{map:halo,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:.21});
 for(const q of p.specs){
  let d=group(pools,q.x,.06,q.z);d.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);
  decal(d,poolMat,18,q.watt===1000?34:24,0,0,0,true)
 }
 batch(pools);bundles.push({paths,raySet,pools})
}
groundMaterial.uniforms.spreads.value=buildMaps();
// In the registered view the illuminated patch is projected onto the site plane.
// Preserve the photographed turf, pitches and buildings in this comparison.
const photoPlane=mesh(main,terrain.geometry,new T.ShaderMaterial({
 uniforms:groundMaterial.uniforms,vertexShader:groundMaterial.vertexShader,
 fragmentShader:`uniform sampler2D photo,spreads;
 uniform vec4 a,b,c;varying vec3 pos;
 void main(){
   vec4 point=vec4(pos,1.0);
   vec2 uv=vec2(dot(a,point)/1613.,dot(b,point)/907.3125)/dot(c,point);
   if(min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y))<0.)discard;
   vec3 pic=texture2D(photo,vec2(uv.x,1.-uv.y)).rgb;
   float r=length(pos.xz);
   vec4 zones=texture2D(spreads,clamp(pos.xz/180.+.5,.001,.999));
   float k=1.-exp(-dot(zones,vec4(1.35)));
   vec3 ambient=vec3(.028,.065,.128)+pic*vec3(.12,.16,.24);
   float field=(1.-smoothstep(58.,79.,r))*(.63+.37*k);
   vec3 flood=pic*vec3(.94,1.10,1.13)+vec3(.012,.052,.046)*k;
   gl_FragColor=vec4(mix(ambient,flood,field)+k*.058,1.);
 }`
}));
photoPlane.rotation.x=-PI/2;
function updateSite(){
 let dark=night.value>.5;
 contextLights.visible=dark;shadows.visible=!dark&&showMasts.value>0;windows.emissiveIntensity=dark?.75:0;
 towers.visible=pads.visible=!!showMasts.value;
 for(let [i,p] of poles.entries()){
   const enabled=filterPole.value===-1||i===filterPole.value;
   mastGlows[i].visible=dark&&enabled;
   p.air.visible=!showAims.value&&!planView.value;
   p.faceMaterials.forEach(m=>{m.emissiveIntensity=dark?(enabled?2.45:0):.16});
   let b=bundles[i];b.raySet.visible=enabled&&!!showAims.value&&!showHeat.value;
   b.pools.visible=b.raySet.visible;b.paths.material.opacity=filterPole.value<0?.59:.92
 }
}

