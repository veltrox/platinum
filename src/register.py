"""Estimate camera registration for DJI 0650 from landmarks shared with the placement plan."""
import numpy as np,cv2,json
from pathlib import Path
plan=json.loads(Path('assets/plan.json').read_text())
landmarks=np.double([
# points on the ground in embedded overhead raster, corresponding positions in the 1613 px preview
[36,14,251,118],[85,15,313,116],[37,52,246,147],[85,54,310,144],
[45,127,235,209],[84,130,305,205],
[161,39,425,128],[209,88,486,167],[126,87,367,168],[154,119,400,191],
[64,216,245,295],[99,226,292,300],[92,248,277,324],[112,252,316,329],
[105,276,284,361],[105,337,278,440],[128,526,244,708],
[148,436,354,612],[233,517,485,696],[293,270,630,343],[420,271,808,324],
[294,350,630,432],[420,350,820,409],[442,103,816,170],
[585,312,1114,373],[523,568,1116,743],[554,556,1170,718],
[617,600,1338,789],[651,606,1420,797],[421,539,896,696]])
xy=landmarks[:,:2]*plan['scale']+plan['origin']
xyz=np.column_stack([xy[:,0],np.zeros(len(xy)),xy[:,1]])
uv=landmarks[:,2:].copy()
def solve(focal):
 K=np.array([[focal,0,806.5],[0,focal,453.65],[0,0,1.]])
 good=np.ones(len(xyz),bool)
 for tol in [30,17,12]:
  ok,r,t=cv2.solvePnP(xyz[good],uv[good],K,None)
  v=cv2.projectPoints(xyz,r,t,K,None)[0].reshape(-1,2)
  dif=np.linalg.norm(v-uv,axis=1)
  good=dif<tol
 return np.minimum(dif,16).mean(),r,t,K,v
e,r,t,K,v=min((solve(float(f)) for f in range(930,1251,2)),key=lambda x:x[0])
R=cv2.Rodrigues(r)[0]
print('avg clipped px deviation',e,'K',K,'position',-R.T@t,'rotation',R)
print(np.round(np.column_stack([landmarks,v-uv]),1))
P=K@np.column_stack([R,t])
# inverse-project a pixel coordinate onto the local plane
inv=np.linalg.inv(P[:,[0,2,3]])
for uv in [[635,387],[705,374],[605,375],[811,370],[236,645],[290,419],[816,162],[1113,385],[1225,194],[903,691],[432,129],[483,176],[299,300],[130,348],[245,702],[1445,797]]:
 p=inv@np.array([*uv,1])
 print(uv,'->',np.round((p[:2]/p[2]-plan['origin'])/plan['scale'],1))
for x,z in plan['poles']:
 v=P@np.array([[x,0,z,1],[x,28 if x<0 else 35,z,1]]).T
 print('mast projections',v[:2]/v[2])
Path('assets/camera.json').write_text(json.dumps(dict(f=K[0,0],r=R.tolist(),pos=(-R.T@t).ravel().tolist(),p=P.tolist())))

