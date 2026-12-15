const fs=require('fs');
let code=['core','equipment','foundation','grounds'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n;\n');
const data='const PLAN='+fs.readFileSync('assets/plan.json')+', CAL='+fs.readFileSync('assets/camera.json')+', MEDIA={d650:"data:image/jpeg;base64,'+fs.readFileSync('assets/d650.jpg').toString('base64')+'"};'
fs.writeFileSync('tmp/demo.html','<style>body{margin:0;background:#111c27}</style><canvas id=stage></canvas><script>'+fs.readFileSync('src/three.min.js')+'</script><script>'+data+code+`
scene.fog=siteFog;studio.visible=false;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();camera.position.set(-47,111,178);camera.lookAt(0,6,0);renderer.setSize(innerWidth,innerHeight);updateSite();
hemi.intensity=.6;sun.intensity=.25;rim.intensity=.32;
function render(){renderer.render(scene,camera)}
render();setTimeout(render,500);
</script>`)

