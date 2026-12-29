import cv2,numpy as np,os
S=os.path.dirname(os.path.abspath(__file__));O='C:/gogo/game/src/ui/portraits';os.makedirs(O,exist_ok=True)
# tâm mặt (theo khung tranh gốc), chiều cao vùng lấy
s=1.75
P={'trung-trac':(290,125),'son-tinh':(278,120),'lac-long-quan':(272,170),'thanh-giong':(262,115),'au-co':(258,122),'le-loi':(290,118),'nguyen-hue':(268,120),'hung-dao':(214,132)}
W0={'son-tinh':801/474,'thanh-giong':786/474,'hung-dao':786/443}
L=[]
for k,(x,y) in P.items():
    im=cv2.imread(f'{S}/nguoi/{k}.png',-1).astype('float32');h,w=im.shape[:2];f=W0.get(k,w/500)
    cx,cy=x*f,y*f;H={'trung-trac':232,'lac-long-quan':196,'nguyen-hue':232,'hung-dao':262}.get(k,218)*f;W=H*.8;x0,y0=cx-W/2,cy-H*(.42 if k=='lac-long-quan' else .46)
    M=np.float32([[240/W,0,-x0*240/W],[0,300/H,-y0*300/H]]);im[...,:3]*=im[...,3:]/255
    q=cv2.warpAffine(im,M,(240,300),flags=cv2.INTER_AREA if W>240 else cv2.INTER_CUBIC);a=np.clip(q[...,3:],0,255);q[...,:3]=np.where(a>1,q[...,:3]/np.maximum(a,1)*255,0);q[...,3:]=a
    cv2.imwrite(f'{O}/{k}.webp',np.clip(q,0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,84]);L.append(q[...,:3]*a/255+np.array([60,50,45])*(1-a/255))
cv2.imwrite(S+'/cd.jpg',np.vstack([np.hstack(L[:4]),np.hstack(L[4:])]))
