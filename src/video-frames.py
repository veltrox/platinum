import cv2,sys
from pathlib import Path
vid = Path(sys.argv[1]) / 'Site Videos/April 2026 Data/DJI_20260425181158_0657_D.MP4'
cap = cv2.VideoCapture(str(vid))
for secs in [0,10,20]:
    cap.set(cv2.CAP_PROP_POS_MSEC,secs*1000)
    success,f=cap.read()
    assert success
    cv2.imwrite('assets/v%d.jpg'%secs,cv2.resize(f,(1792,1008),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,86])
cap.release()
