# ảnh mẫu phóng 4 lần: làm nét vừa phải, vẽ lại nét mặt bằng đường cong theo đúng vị trí trong ảnh mẫu
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.interpolate import splprep,splev
A=np.array(Image.open('../dung-3d/trung-trac/tt-nguoi.png').convert('RGBA'));I=A[...,:3]
yy,xx=np.where(A[...,3]>100);x0,x1,y0,y1=max(xx.min()-6,0),xx.max()+6,max(yy.min()-6,0),yy.max()+6
C=cv2.bilateralFilter(I[y0:y1,x0:x1],5,16,2.0);G=cv2.resize(C,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC).astype(np.float32)/255;B=G.copy()
for k in range(9):
    g=cv2.GaussianBlur(cv2.cvtColor(B,cv2.COLOR_RGB2GRAY),(0,0),2.2);gx=cv2.Sobel(g,5,1,0)/8;gy=cv2.Sobel(g,5,0,1)/8;s=gx*gx*cv2.Sobel(g,5,2,0)+2*gx*gy*cv2.Sobel(g,5,1,1)+gy*gy*cv2.Sobel(g,5,0,2)
    m=np.hypot(gx,gy);w=(np.tanh(s/(m*m+1e-6)*100)*np.clip(m*60,0,1))[...,None]*.3;K=np.ones((3,3));B=np.where(w<0,B+(cv2.dilate(B,K)-B)*-w,B-(B-cv2.erode(B,K))*w).astype(np.float32)
B=cv2.GaussianBlur(B*.75+G*.25,(0,0),.7)
F=np.array(Image.fromarray(I).resize((I.shape[1]*4,I.shape[0]*4),3));F[y0*4:y1*4,x0*4:x1*4]=(B*255).clip(0,255)
# ---- mặt
X0,Y0,w,h,S=586,188,84,92,16
f=F[Y0*4:(Y0+h)*4,X0*4:(X0+w)*4].copy();M=np.zeros(f.shape[:2],np.uint8)
def poly(D,p,v,cong=True):
    p=np.array(p,float)
    if cong:
        t,_=splprep(np.r_[p,p[:1]].T,s=0,per=1);p=np.array(splev(np.linspace(0,1,160),t)).T
    D.polygon([tuple(q) for q in (p-[X0,Y0])*S],fill=v)
def lop(p,c,mo=.35,a=1.,cong=True,kep=None):
    global f
    L=Image.new('L',(w*S,h*S));poly(ImageDraw.Draw(L),p,255,cong)
    if kep is not None:
        k=Image.new('L',L.size);poly(ImageDraw.Draw(k),kep,255);L=Image.fromarray(np.minimum(np.array(L),np.array(k)))
    L=np.array(L.filter(ImageFilter.GaussianBlur(mo*S)).resize((w*4,h*4),Image.BOX)).astype(np.float32)[...,None]/255*a;f=(f*(1-L)+np.array(c,float)*L)
# xoá mắt, mày, môi cũ bằng màu da xung quanh
for e in([(596,220),(608,213),(621,223),(608,229)],[(638,221),(648,214),(658,218),(657,227),(648,231)],[(599,208),(608,203.5),(618,209),(625,217),(616,214)],[(632,218),(640,208.5),(649,207),(659,210),(657,213),(642,213)],[(615,255),(627,249.5),(639,254),(637,264),(627,267.5),(619,262)]):
    L=Image.new('L',(w*4,h*4));q=[tuple(v) for v in (np.array(e)-[X0,Y0])*4];ImageDraw.Draw(L).polygon(q,fill=255);M|=np.array(L)
M=cv2.dilate(M,np.ones((5,5)));f=cv2.inpaint(f.astype(np.uint8),M,9,cv2.INPAINT_TELEA);da=cv2.GaussianBlur(f,(0,0),5).astype(np.float32);mm=cv2.GaussianBlur(M,(0,0),3)[...,None]/255.;f=f*(1-mm)+da*mm
sang=np.clip((f.min(2)-165)/60,0,1)[...,None]*(f.max(2)>200)[...,None]*.6;f=f*(1-sang)+np.array([246,200,166.])*sang
den=(28,14,12)
def mat(tr,ph,cao,thap,tt,ngoai):
    (ax,ay),(bx,by)=tr,ph;mx,my=(ax+bx)/2,(ay+by)/2;hinh=[(ax,ay),(ax+(mx-ax)*.55,ay-cao*.72+(by-ay)*.2),(mx,my-cao),(mx+(bx-mx)*.55,by-cao*.68),(bx,by),(mx+(bx-mx)*.5,by+thap*.75),(mx,my+thap),(ax+(mx-ax)*.5,ay+thap*.72)]
    lop([(p[0]+(p[0]-mx)*.16,p[1]+(p[1]-my)*.55-.7) for p in hinh],(150,88,70),1.0,.55)          # bóng quanh mắt
    lop(hinh,(222,206,196),.18);lop([(p[0],p[1]-1.2) for p in hinh],(120,84,74),.7,.55,kep=hinh);r=cao+thap;r*=.58;ix=mx+tt;iy=my-.35
    e=lambda r,dx=0,dy=0:[(ix+dx+r*np.cos(t),iy+dy+r*np.sin(t)) for t in np.linspace(0,6.28,13)[:-1]]
    lop(e(r),(52,26,16),.15,kep=hinh);lop(e(r*.72,0,r*.22),(118,66,34),.4,.85,kep=hinh);lop(e(r*.42),(8,5,5),.12,kep=hinh);lop(e(r*.22,-r*.32,-r*.38),(255,250,244),.08)
    tren=[hinh[0],hinh[1],hinh[2],hinh[3],hinh[4]];d=[1.5,1.7,1.7,1.6,1.1] if ngoai<0 else [1.1,1.6,1.7,1.7,1.5]
    lop(tren+[(p[0],p[1]-q) for p,q in list(zip(tren,d))[::-1]],den,.16,cong=False)
    k=hinh[0] if ngoai<0 else hinh[4];lop([(k[0],k[1]+.3),(k[0]+ngoai*2.6,k[1]-2.4),(k[0]-ngoai*2,k[1]-1.9)],den,.18,cong=False)
    du=[hinh[4],hinh[5],hinh[6],hinh[7],hinh[0]];lop(du+[(p[0],p[1]+.55) for p in du[::-1]],(74,36,28),.18,.85,cong=False)
    lop([(p[0],p[1]-3.0) for p in tren]+[(p[0],p[1]-3.5) for p in tren[::-1]],(128,66,50),.25,.7,cong=False)
lop([(622,216),(628,213),(635,216),(636.5,228),(636,238),(622.5,238),(621.5,228)],(238,186,146),1.6,.62);lop([(654.5,226),(659,222),(660,236),(657,252),(650,266),(651,252)],(226,164,128),1.6,.75)
mat((599.5,220.6),(618.5,222.8),3.3,3.0,2.0,-1);mat((640,222.6),(655.5,219.8),3.2,3.1,1.3,1)
lop([(600,208.6),(606,205.2),(613,207),(620,211.6),(623.6,216.4),(617,212.8),(609,208.9),(603,208.9)],(44,20,16),.35,.95)
lop([(634,216.6),(638.5,211.2),(645,208),(652,207.8),(657,210.4),(651,210.6),(644.5,211.4),(638.5,214.4)],(44,20,16),.35,.95)
moi=[(617,255.6),(622,252.4),(625.8,251.1),(628.4,252),(631,251.1),(634.6,252.6),(637.6,254.8),(633,256.4),(627.6,257),(621.5,256.6)];duoi=[(617.6,255.8),(622,256.9),(627.6,257.4),(633,256.8),(637.2,255.2),(635,260.6),(630.8,264),(626.6,264.3),(621.6,261.2)]
lop(duoi,(190,74,64),.5,.9);lop(moi,(150,46,44),.4,.9);lop([(617,255.4),(622,256.5),(627.6,257),(633,256.4),(637.8,254.6),(633,257.3),(627.6,258),(622,257.4)],(70,12,16),.2,cong=False);lop([(624,260),(628,259.2),(632,259.8),(630,261.6),(626,261.7)],(246,150,136),.7,.75);lop([(621,266.2),(627,267.4),(633,266),(627,268.6)],(160,92,74),.8,.5)
m=np.zeros(f.shape[:2],np.float32);m[8:-8,8:-8]=1;m=cv2.GaussianBlur(m,(0,0),3)[...,None];q=F[Y0*4:(Y0+h)*4,X0*4:(X0+w)*4];q[:]=(q*(1-m)+f*m).clip(0,255);Image.fromarray(F).save('net4.png')
b=Image.fromarray(F);o=Image.new('RGB',(1840,1000));o.paste(b.crop((560*4,140*4,690*4,300*4)).resize((812,1000),3),(0,0));o.paste(b.crop((400*4,180*4,800*4,569*4)).resize((1028,1000),3),(812,0));o.save('C:/Users/TEN-MAY/AppData/Local/Temp/claude/s/955970268421/scratchpad/dn/net.jpg',quality=92)
