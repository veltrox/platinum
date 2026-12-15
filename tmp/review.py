import cv2,sys,numpy as np, pdfplumber
from pathlib import Path
from pypdf import PdfReader
base=Path(sys.argv[1])
folder=base/'Site Videos/April 2026 Data'
drawing=PdfReader(next((base/'Final Data').glob('*28-35M*pdf'))).pages[0]
for img in drawing.images:
 print(img.name,img.image.size)
 if img.image.size[0] in (693,822):
  Path('tmp/'+('site' if img.image.width==693 else 'logo')+Path(img.name).suffix).write_bytes(img.data)
for f in [next((base/'Final Data').glob('*28-35M*pdf')),next((base/'Final Data').glob('*Beam*pdf'))]:
 pg=pdfplumber.open(f).pages[0]
 print(len(pg.curves))
 for i,c in enumerate(pg.curves[:(55 if '28-35' in f.name else 23)]):
  print(i,*(round(c[k],2) for k in ['x0','top','width','height']),len(c['path']), c['path'][:2] if 'Beam' in f.name and i>14 else '')
cap=cv2.VideoCapture(str(next(folder.glob('*0657_D.MP4'))))
n=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
print('VIDEO',n,cap.get(cv2.CAP_PROP_FPS))
for i in range(9):
 cap.set(cv2.CAP_PROP_POS_FRAMES,round((n-3)*i/8))
 ok,im=cap.read()
 print(i,ok)
 if ok: cv2.imwrite(f'tmp/frame{i}.jpg',cv2.resize(im,(704,396),interpolation=cv2.INTER_AREA))
cap.release()
