"""Tranh rồng có năm chân: bỏ chân giơ lên, bỏ nền xám sót giữa hai chân."""
import numpy as np,cv2
from PIL import Image
A=np.array(Image.open('khoi/rong.png'));a=A[...,3].copy();I=A[...,:3].astype(int)
M=np.zeros(a.shape,np.uint8);cv2.fillPoly(M,[np.array([[950,628],[925,640],[897,662],[868,690],[838,708],[842,716],[880,748],[960,805],[1060,805],[1060,628]])],1);a[M>0]=0
nen=(np.ptp(I,axis=2)<14)&(np.abs(I.mean(2)-112)<26);nen=cv2.morphologyEx(nen.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))
for x0,y0,x1,y1 in[(505,748,575,832),(750,385,800,440)]:R=np.zeros_like(M);R[y0:y1,x0:x1]=1;a[(nen>0)&(R>0)]=0
A[...,3]=np.minimum(a,cv2.GaussianBlur(a,(0,0),.8)*1.0+0).astype(np.uint8);Image.fromarray(A).save('khoi/rong.png');o=A[...,:3]*(A[...,3:]/255.)+205*(1-A[...,3:]/255.);Image.fromarray(o.astype(np.uint8)).save('khoi/rong-soi.png')
