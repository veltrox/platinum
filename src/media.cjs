// Compress the supplied views for a single portable, network-free file.
const fs=require('fs'), path=require('path'), sharp=require('sharp');
async function main(){
 const src=process.argv[2]+'/Site Videos/April 2026 Data/', d='F:/Data of Veltrox/';
 const file=(f,out,w,q=86)=>sharp(f,{limitInputPixels:false}).resize({width:w,withoutEnlargement:true}).flatten({background:'#fff'}).jpeg({quality:q,mozjpeg:true}).toFile('assets/'+out+'.jpg');
 for(const id of [645,646,647,649,650]){
  const name=fs.readdirSync(src).find(x=>x.endsWith('_0'+id+'_D.JPG'));
  await file(src+name,'d'+id,id===650?3200:1720,id===650?90:82);
 }
 for(let i=1;i<=3;i++) await file(d+'Product Data/LED Lens Flood Light/750W AI/Watermark image/750W ('+i+')_yorvis.jpg','len'+i,1400,89);
 for(let i=3;i<=8;i++) await file(d+'Product Data/Shark Model/1000W/AI image/1000W('+i+').png','shark'+i,1280,89);
 const dims=['Shark Model/1000W 5W','Side View/1000W side','Lens Flood Light/750w','Side View/750w side'];
 for(const [i,k] of dims.entries()) await file(d+'Dimension/'+k+'.png','dim'+i,i%2?940:1840,93);
 await sharp('tmp/logo.png').toColourspace('b-w').png().toFile('assets/logo.png');
}
main().catch(e=>{console.error(e);process.exitCode=1})
