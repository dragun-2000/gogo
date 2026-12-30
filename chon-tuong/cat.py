# cắt người khỏi khung tranh mẫu, toạ độ theo tranh trong cat/
import cv2,numpy as np
D='C:/gogo/art-source/mau-8/'
LE=dict(zip('trung-trac son-tinh lac-long-quan thanh-giong au-co le-loi nguyen-hue hung-dao'.split(),[(112,65),(149,71),(103,45),(157,83),(112,54),(109,47),(97,47),(157,47)]))
def cu(k):
    a=cv2.imread(D+k+'.png',-1)[...,3];c=cv2.imread(D+'cat/'+k+'.png');h,w=c.shape[:2];x,y=LE[k];return c,a[y:y+h,x:x+w].copy()
def poly(sh,P,v=255):
    m=np.zeros(sh,'uint8');cv2.fillPoly(m,[np.array(P,'int32')],v);return m
def grab(c,sure,maybe,n=6):
    m=np.full(c.shape[:2],cv2.GC_BGD,'uint8');m[maybe>0]=cv2.GC_PR_BGD;m[(maybe>0)&(sure>0)]=cv2.GC_FGD
    m[(maybe>0)&(sure==0)]=cv2.GC_PR_FGD
    b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(c,m,None,b,f,n,cv2.GC_INIT_WITH_MASK);return ((m==1)|(m==3)).astype('uint8')*255
def mem(m):return cv2.GaussianBlur(m,(0,0),1.1)
s=876/500
# Thánh Gióng: thêm mũi giáo
c,a=cu('thanh-giong');h,w=a.shape;k=w/474
giao=poly(a.shape,[(int(x*k),int(y*k)) for x,y in[(0,84),(14,96),(40,160),(76,215),(84,232),(118,308),(104,318),(66,248),(48,226),(30,206),(4,120)]])
g=grab(c,np.zeros_like(a),cv2.dilate(giao,np.ones((7,7))))
lk=poly(a.shape,[(int(x*k),int(y*k)) for x,y in[(8,100),(34,160),(46,190),(62,222),(114,305),(110,309),(58,232),(40,200),(26,176)]])
out={'thanh-giong':(c,np.maximum(a,mem(np.maximum(g&cv2.dilate(giao,np.ones((5,5))),lk))))}
# Âu Cơ: váy và trượng
c,a=cu('au-co');q=lambda P:[(int(x*s),int((y-650)*s)) for x,y in P]
vay=q([(212,908),(278,908),(300,960),(340,1020),(400,1065),(495,1112),(497,1130),(440,1135),(485,1215),(497,1240),(462,1262),(330,1284),(170,1284),(80,1262),(110,1225),(20,1195),(15,1180),(60,1120),(85,1100),(150,1010),(205,935)])
truong=q([(66,708),(84,765),(77,850),(44,1277),(26,1277),(50,860),(45,765)])
mv=poly(a.shape,vay);mt=poly(a.shape,truong)
loi=poly(a.shape,q([(214,920),(272,920),(300,1000),(350,1090),(400,1180),(430,1240),(330,1262),(200,1262),(130,1230),(120,1130),(180,1010)]))
gv=grab(c,loi,mv,8);gt=grab(c,poly(a.shape,q([(66,735),(72,765),(64,850),(40,1270),(33,1270),(57,850),(56,765)])),mt)
tren=a.copy();tren[int((925-650)*s):]=np.where(a[int((925-650)*s):]>250,255,0)
tren[int((1100-650)*s):]=0
r=np.maximum(np.maximum(gv,gt),tren);n,lab,st,_=cv2.connectedComponentsWithStats((r>128).astype('uint8'));
for i in range(1,n):
    if st[i,4]<900:r[lab==i]=0
out['au-co']=(c,np.maximum(mem(r),0))
# Trưng Trắc: áo choàng
c,a=cu('trung-trac')
q0=lambda P:[(int(x*s),int(y*s)) for x,y in P]
ma=np.maximum(poly(a.shape,q0([(362,285),(400,300),(440,345),(482,408),(474,424),(412,494),(330,462),(340,415),(372,372)])),poly(a.shape,q0([(222,385),(185,395),(154,452),(160,464),(238,484),(262,470),(262,430)])))
sm=np.maximum(poly(a.shape,q0([(385,330),(420,360),(455,410),(405,470),(352,448),(355,415),(382,380)])),poly(a.shape,q0([(200,425),(178,448),(235,462),(240,435)])))
g=grab(c,sm,ma,8);out['trung-trac']=(c,np.maximum(a,mem(g)))
import os
os.makedirs('nguoi',exist_ok=True)
for k in LE:
    c,a=out.get(k) or cu(k);a=np.where(cv2.erode((a>25).astype('uint8'),np.ones((9,9)))>0,255,a).astype('uint8');cv2.imwrite(f'nguoi/{k}.png',np.dstack([c,a]))
P=[]
for k in('trung-trac','au-co','lac-long-quan','le-loi'):
    x=cv2.imread(f'nguoi/{k}.png',-1).astype(float);al=x[...,3:]/255;P.append(cv2.resize((x[...,:3]*al+np.array([150,20,190])*(1-al)).astype('uint8'),(480,620)))
cv2.imwrite('nguoi.jpg',np.hstack(P))
