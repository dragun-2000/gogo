"""Sửa màu hình lưng cho đúng ảnh mẫu, từng người một: đọc lung/TÊN_s7.png, ghi lung/TÊN_sua.png."""
import cv2,numpy as np,sys
def mo(k):
    im=cv2.imread(f'lung/{k}_s7.png');return cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2HSV)
def ghi(k,h):cv2.imwrite(f'lung/{k}_sua.png',(cv2.cvtColor(h,cv2.COLOR_HSV2BGR)*255).astype(np.uint8))
def vung(h,x0,y0,x1,y1,h0,h1,s0,s1,v0=0,v1=1):
    m=np.zeros(h.shape[:2],np.float32);H=h[...,0];t=(H>=h0)&(H<=h1) if h0<=h1 else (H>=h0)|(H<=h1)
    m[y0:y1,x0:x1]=(t&(h[...,1]>=s0)&(h[...,1]<=s1)&(h[...,2]>=v0)&(h[...,2]<=v1))[y0:y1,x0:x1]
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)));return cv2.GaussianBlur(m,(0,0),2)[...,None]
def da(H,m,g=1.25,cao=.8):
    """nhuộm vùng m thành da trần, giữ sáng tối của nét vẽ"""
    n=H.copy();v=cv2.GaussianBlur(H[...,2],(0,0),2.5);n[...,0]=19;n[...,2]=np.clip(.2+v*g*.62,0,cao);n[...,1]=np.clip(.6-.3*(n[...,2]-.45),.3,.62);return np.where(m>.5,n,H).astype(np.float32)
def thanh_giong(h):
    m=vung(h,270,212,480,470,325,12,.1,.6,.22);n=h.copy();n[...,0]=19;n[...,1]=np.clip(.52-.3*(h[...,2]-.45),.3,.65);n[...,2]=np.clip(h[...,2]*1.12,0,.9);H=np.where(m>.5,n,h)
    m=vung(h,235,560,590,820,320,18,.1,.65);n=H.copy();n[...,0]=352;n[...,1]=np.clip(H[...,1]*1.35,0,.6);n[...,2]=H[...,2]*.6;H=np.where(m>.5,n,H)
    m=vung(h,175,230,318,345,18,60,.2,1);n=H.copy();n[...,0]=92;n[...,1]=.44;n[...,2]=np.clip(H[...,2]*.8,0,.55);return np.where(m>.5,n,H)
def lac_long_quan(h):
    m=vung(h,205,205,550,472,150,215,.15,1,.24,1);m[165:325,238:418]=0
    a=vung(h,205,225,262,345,20,70,.25,1);g=np.zeros_like(m);cv2.fillPoly(g,[np.array([(250,335),(300,365),(365,372),(430,350),(500,300),(540,350),(500,400),(488,474),(262,474)])],1.);g=np.maximum(np.maximum(m,a),g[...,:1] if g.ndim==3 else g[...,None])
    n=h.copy();v=cv2.GaussianBlur(h[...,2],(0,0),14);n[...,0]=19;n[...,2]=np.clip(.36+.45*(v-.3)+.22*(h[...,2]-v),.2,.7);n[...,1]=.5;H=np.where(g>.5,n,h)
    x=np.abs(np.arange(832)-368)[None,:];gay=np.exp(-(x/9.)**2)*.13;H[330:474,:,2]=np.where(g[330:474,:,0]>.5,H[330:474,:,2]*(1-gay),H[330:474,:,2])   # rãnh sống lưng
    t=vung(h,240,100,520,440,150,260,.1,1,0,.34);n=H.copy();n[...,1]*=.3;n[...,2]*=.85;return np.where((t>.5)&(g<.5),n,H)
def son_tinh(h):
    m=vung(h,210,230,338,368,18,60,.25,1);n=h.copy();n[...,0]=92;n[...,1]=.46;n[...,2]=np.clip(h[...,2]*.75,0,.55);H=np.where(m>.5,n,h)
    m=vung(h,320,60,525,195,30,60,.25,1);n=H.copy();n[...,0]=36;n[...,1]=np.clip(H[...,1]*.85,0,.6);n[...,2]=H[...,2]*.78;return np.where(m>.5,n,H)   # nón đồng nâu, không vàng chói
S={'son-tinh':son_tinh,'thanh-giong':thanh_giong,'lac-long-quan':lac_long_quan}
if __name__=='__main__':
    for k in sys.argv[1:]:
        if k in S: ghi(k,S[k](mo(k)).astype(np.float32))
