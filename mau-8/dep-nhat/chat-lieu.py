# từ ảnh màu -> ảnh chất liệu: R = kim loại, G = nhám, B = độ cao chi tiết
import numpy as np,cv2
I=cv2.imread('tt/mau.png');h,s,v=[a.astype(np.float32) for a in cv2.split(cv2.cvtColor(I,cv2.COLOR_BGR2HSV))]
bl=lambda a,r:cv2.GaussianBlur(a,(0,0),r)
st=lambda a,lo,hi:np.clip((a-lo)/(hi-lo),0,1)
g=st(h,14,18)*(1-st(h,29,34))*st(s,95,130)*st(v,60,100);g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((5,5)));g=bl(g,2)
da=st(h,3,7)*(1-st(h,14,17))*st(s,40,70)*(1-st(s,140,165))*st(v,110,150)
toi=1-st(v,40,75)
n=.62-.3*g-.12*da-.18*toi;L=bl(cv2.cvtColor(I,cv2.COLOR_BGR2GRAY).astype(np.float32),1.2);H=np.clip(128+(L-bl(L,14))*1.1,0,255)
cv2.imwrite('tt/chat.png',cv2.merge([H,n*255,g*255]).astype(np.uint8));print('vàng',g.mean().round(3))
