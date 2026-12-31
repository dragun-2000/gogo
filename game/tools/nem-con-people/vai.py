"""Cắt khuôn mặt và hoa văn vải từ tờ mẫu số 3 thành ảnh phủ cho chibi.js. Dùng: python vai.py TỜ_MẪU_3.webp [THƯ_MỤC_ẢNH_PHÓNG_NÉT]
Thư mục phóng nét (nếu có) chứa mat.png, vay.png: cùng vùng cắt, vẽ lại nét hơn. Ghi ra duyet/vai-{mat,mat-nam,vat,tapde,gam}.webp"""
import sys,os,numpy as np,cv2
from PIL import Image
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'duyet');R=np.array(Image.open(sys.argv[1]).convert('RGB'));T=sys.argv[2] if len(sys.argv)>2 else None
def mo(ten,x0,y0,w,h,W,H):
    """trả ảnh và hàm đổi điểm ảnh tờ mẫu -> điểm ảnh của ảnh đó"""
    f=T and f'{T}/{ten}.png'
    if f and os.path.exists(f):
        a=np.array(Image.open(f).convert('RGB'))[:H];k=W/w;kh=H/h
        g=cv2.resize(R[y0:y0+h,x0:x0+w],(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32);b=a.astype(np.float32)
        b+=cv2.GaussianBlur(g,(0,0),14)-cv2.GaussianBlur(b,(0,0),14)      # giữ đúng màu tờ mẫu, chỉ lấy nét của ảnh vẽ lại
        return np.clip(b,0,255).astype(np.uint8),lambda x,y:((x-x0)*k,(y-y0)*kh)
    return R,lambda x,y:(x,y)
def nan(a,d,goc,W,H):
    q=np.float32([d(*p) for p in goc]);return cv2.warpPerspective(a,cv2.getPerspectiveTransform(q,np.float32([[0,0],[W,0],[W,H],[0,H]])),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def phang(a,s,muc=.8):
    """bỏ sáng tối lớn do đèn, giữ hoa văn"""
    a=a.astype(np.float32);l=a.mean(2);n=cv2.GaussianBlur(l,(0,0),s);return np.clip(a*((l.mean()/np.maximum(n,8))**muc)[...,None],0,255).astype(np.uint8)
def ghi(ten,a):Image.fromarray(a).save(f'{O}/vai-{ten}.webp',quality=94,method=6);print(ten,a.shape)
# ---- mặt: 0.56 m quanh tâm, đỉnh y=1.42; mắt tờ mẫu ở (275|419, 845), cằm 972
A,d=mo('mat',130,700,432,371,1024,880);A=A.astype(np.float32);A=np.clip(A*1.6-cv2.GaussianBlur(A,(0,0),2)*.6,0,255).astype(np.uint8);N=1024;m=.56/N
X,Y=np.meshgrid((np.arange(N)+.5)*m-.28,1.42-(np.arange(N)+.5)*m);tX,tY=X,Y
phong=.10*np.clip(1-(((np.abs(X)-.109)/.105)**2+((Y-1.142)/.085)**2),0,1)**.8;X,Y=X-(X-np.sign(X)*.109)*phong,Y-(Y-1.142)*phong  # mắt to thêm một chút
u,v=d(347+X*660,845-(Y-1.145)*698)
I=cv2.remap(A,u.astype(np.float32),v.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32);X,Y=tX,tY
E=lambda x,y,a,b:((np.abs(X)-x)/a)**2+((Y-y)/b)**2
net=((np.abs((np.abs(X)-.122)/.090)**3+np.abs((Y-1.148)/.068)**3)<1)|(E(.108,1.226,.072,.036)<1)|(E(0,1.024,.066,.030)<1)|(E(0,1.064,.030,.022)<1)
trong=(E(0,1.13,.205,.165)<1);skin=trong&~net&(I.min(2)>138)
def lap(ch,s=30):
    w=cv2.GaussianBlur(skin.astype(np.float32),(0,0),s);tb=ch[skin].mean();return (cv2.GaussianBlur(ch*skin,(0,0),s)+tb*.03)/(w+.03)
Sk=np.stack([lap(I[...,i]) for i in range(3)],2)
da=np.array([246,205,184],np.float32);hong=np.exp(-(((np.abs(X)-.142)/.050)**2+((Y-1.066)/.036)**2))[...,None];nen=da+hong*np.array([-3,-34,-31])
mem=cv2.GaussianBlur(net.astype(np.float32),(0,0),9)[...,None];la=I[:,::-1];lm=(X<0)&(Y>1.198);wm=((X<0)*np.clip((Y-1.196)/.014,0,1))[...,None];wm=wm*wm*(3-2*wm);I=I*(1-wm)+la*wm;Sk=Sk*(1-wm)+Sk[:,::-1]*wm;toi=(I.max(2)<110)&(Y>1.264);mem*=1-cv2.GaussianBlur(cv2.dilate(toi.astype(np.float32),np.ones((9,9))),(0,0),3)[...,None];ra=nen+(I-Sk)*mem
ghi('mat',np.clip(ra,0,255).astype(np.uint8))
# mặt bạn nam: bỏ lông mi dài, lông mày dày hơn, má và môi nhạt hơn
nam=ra+hong*np.array([3,20,18])*1.
U=np.abs(tX);mi=(((U-.109)/.070)**2+((tY-1.150)/.053)**2>1)&(U>.085)&(tY>1.126)&(tY<1.212);mi=cv2.GaussianBlur(mi.astype(np.float32),(0,0),2.2)[...,None]
nam=nam*(1-mi)+np.minimum(nen+hong*np.array([3,20,18]),nam+400*mi)*mi
may=((tY>1.208)&(tY<1.27)).astype(np.float32);may=cv2.GaussianBlur(may,(0,0),3)[...,None];nam=nam*(1-may)+cv2.erode(np.clip(nam,0,255).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,13))).astype(np.float32)*may
moi=cv2.GaussianBlur((((tX/.075)**2+((tY-1.022)/.030)**2)<1).astype(np.float32),(0,0),6)[...,None]*.45;nam=nam*(1-moi)+(nam.mean(2,keepdims=True)*np.array([1.16,.94,.87]))*moi
ghi('mat-nam',np.clip(nam,0,255).astype(np.uint8))
# ---- vạt áo: cắt thẳng (880,645) rộng 230 cao 190
b=R[645:835,880:1110];b=cv2.resize(b,(1150,950),interpolation=cv2.INTER_LANCZOS4);b=np.clip(b.astype(np.float32)*1.6-cv2.GaussianBlur(b,(0,0),4)*.6,0,255).astype(np.uint8);ghi('vat',b)
# ---- tạp dề: hình thang nắn thẳng; bông xanh ở đỉnh thay bằng vải nâu bên dưới
A,d=mo('vay',805,849,432,222,1024,696)
t=nan(A,d,[(945,896),(1033,896),(1068,1048),(887,1054)],720,800);ghi('tapde',phang(t,120,.5))
# ---- gấm gấu váy: một đoạn, soi gương để nối liền
g=nan(R,lambda x,y:(x,y),[(1112,824),(1186,797),(1198,816),(1120,847)],1000,300);g=np.clip(g*1.7-cv2.GaussianBlur(g,(0,0),7)*.7,0,255).astype(np.uint8);g=phang(g,60);ghi('gam',np.concatenate([g,g[:,::-1]],1))
o=Image.new('RGB',(2100,1000));x=0
for k in('mat','vat','tapde','gam'):
    i=Image.open(f'{O}/vai-{k}.webp');i.thumbnail((560,980));o.paste(i,(x,0));x+=i.width+8
o.save(os.environ.get('XEM',O+'/../xem.png'))
