const fs=require('fs'),path=require('path')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const files=fs.readdirSync('assets'), photos={}
for(const name of files.filter(n=>/\.(png|jpg)$/.test(n))){
 let typ=name.endsWith('png')?'png':'jpeg'
 photos[name.split('.')[0]]='data:image/'+typ+';base64,'+fs.readFileSync('assets/'+name).toString('base64')
}
const data='const PLAN='+read('assets/plan.json')+', CAL='+read('assets/camera.json')+', MEDIA='+JSON.stringify(photos)+';'
const js=['core','equipment','foundation','grounds','viewer','ui'].map(k=>read('src/'+k+'.js')).join('\n;\n');
new Function(js)
const html=read('src/viewer.html').replace('/*STYLES*/',()=>read('src/theme.css'))
 .replace('//THREE',()=>read('src/three.min.js')).replace('//APP',()=>data+'\n'+js)
const out='Platinum Cricket Ground 360.html';
fs.writeFileSync(out,html)
console.log('Built',out,(Buffer.byteLength(html)/1048576).toFixed(2),'MiB')

