"""Tách rồng khỏi ảnh mẫu, nhuộm vàng và xanh làm nền cho bước vẽ lại."""
import numpy as np,cv2
from PIL import Image
from rembg import remove,new_session
im=Image.open('mau-rong/anh-mau.png').convert('RGB');A=np.array(remove(im,session=new_session('isnet-general-use')))[...,3]
I=np.array(im).astype(float);bh=np.ptp(I,axis=2);xam=(bh<34)&(I.mean(2)<175)   # đồng xám, tường vàng
m=((A>120)&(xam|(A>245))).astype(np.uint8);m[203:221,238:258]=0;q=(np.array([[352,896],[372,858],[400,838],[440,832],[456,846],[450,880],[466,928],[420,934],[372,928]])-[28,32])/1.5198;cv2.fillPoly(m,[q.astype(np.int32)],0);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)));n,l,s,_=cv2.connectedComponentsWithStats(m);m=np.isin(l,[i for i in range(1,n) if s[i,4]>400]).astype(np.uint8)
S=1152/758;W,H=int(553*S)//8*8,1152;g=cv2.resize(np.array(im.convert('L')),(W,H),interpolation=cv2.INTER_CUBIC);a=cv2.GaussianBlur(cv2.resize(m*255,(W,H),interpolation=cv2.INTER_CUBIC),(0,0),1.2)/255.
g=cv2.createCLAHE(1.6,(8,8)).apply(g)/255.;g=np.clip((g-.06)/.8,0,1)**.92
def mau(P):x=[p[0] for p in P];return np.stack([np.interp(g,x,[p[1][k] for p in P]) for k in range(3)],-1)
CW,CH=896,1216
for t,P in dict(vang=[(0,(38,12,4)),(.3,(135,62,8)),(.6,(222,142,28)),(.85,(252,208,92)),(1,(255,244,196))],xanh=[(0,(4,14,40)),(.3,(10,70,130)),(.6,(38,150,190)),(.85,(130,222,232)),(1,(232,252,255))]).items():
    c=mau(P)*a[...,None]+np.array([214,214,216])*(1-a[...,None]);O=np.full((CH,CW,3),(214,214,216),float);x,y=(CW-W)//2,(CH-H)//2;O[y:y+H,x:x+W]=c;Image.fromarray(O.clip(0,255).astype(np.uint8)).save(f'mau-rong/nen-{t}.png')
np.save('mau-rong/xam.npy',np.dstack([g,a]).astype(np.float32));print(W,H)
