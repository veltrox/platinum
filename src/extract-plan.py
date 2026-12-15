"""Collect the site geometry and exact arrow tips from the two original vector sheets."""
from pathlib import Path
from math import hypot, dist
import json,sys,pdfplumber
base = Path(sys.argv[1])/'Final Data'
one=pdfplumber.open(next(base.glob('*28-35M*pdf'))).pages[0]
two=pdfplumber.open(next(base.glob('*Beam*pdf'))).pages[0]
def center(c): return [c['x0']+c['width']/2,c['top']+c['height']/2]
def local(ref):
    x,z=center(ref)
    m=130/ref['width']
    return lambda xy: [round((xy[0]-x)*m,4),round((xy[1]-z)*m,4)]
to_m=local(one.curves[9])
to_aim=local(two.curves[2])
def scaled(xy,meters):
    d=hypot(*xy)
    return [round(meters*c/d,6) for c in xy]
poles=[scaled(to_m(center(one.curves[i])),r) for i,r in zip([16,13,15,14],[87,80,80,85])]
panel=to_m(center(one.curves[149]))
panel=[round(c+offset,5) for c,offset in zip(poles[0],scaled([p-c for p,c in zip(panel,poles[0])],28))]
targets=[[],[],[],[]]
for index,curve in enumerate(two.curves):
    if len(curve['path'])!=37: continue
    tip=to_aim(curve['path'][0][-1])
    root=to_aim(two.curves[index-1]['path'][1][-1])
    n=min(range(4),key=lambda i:dist(poles[i],root))
    # The sheet includes one shaft drawn 0.93 m from the common origin.
    assert dist(poles[n],root)<1 and hypot(*tip)<=65
    targets[n].append(tip)
assert [len(x) for x in targets]==[25]*4
img=next(x for x in one.images if x['srcsize']==(693,610))
origin=to_m((img['x0'], img['top']))
mapscale=[(130/one.curves[9]['width'])*x/s for x,s in zip((img['width'],img['height']),img['srcsize'])]
print('plan',poles,panel,origin,mapscale)
print('spans',[dist(poles[0],p) for p in poles[1:]],'targets',[len(x) for x in targets])
data=dict(poles=poles,panel=panel,targets=targets,origin=origin,scale=mapscale)
Path('assets/plan.json').write_text(json.dumps(data,indent=1))

