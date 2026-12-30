import sys,numpy as np
from PIL import Image
from rembg import remove,new_session
from scipy import ndimage as nd
im=Image.open(sys.argv[1]).convert('RGB');o=remove(im,session=new_session('isnet-general-use'),post_process_mask=False);A=np.array(o)[...,3]
I=np.array(im).astype(int);H,W=A.shape
# nền gần như phẳng: nới mặt nạ tới chỗ khác màu nền (lửa, lông mảnh rembg hay bỏ sót)
v=np.concatenate([I[:12].reshape(-1,3),I[:,:12].reshape(-1,3),I[:,-12:].reshape(-1,3)]);
yy,xx=np.mgrid[:H,:W];M0=np.ones((H,W),bool);M0[H//12:-H//12,W//12:-W//12]=False
X=np.stack([np.ones(M0.sum()),xx[M0]/W,yy[M0]/H,(xx[M0]/W)**2,(yy[M0]/H)**2],1);C,*_=np.linalg.lstsq(X,I[M0],rcond=None)
B=np.stack([np.ones((H,W)),xx/W,yy/H,(xx/W)**2,(yy/H)**2],-1)@C;D=np.abs(I-B);sac=np.abs((I-I.mean(2,keepdims=True))-(B-B.mean(2,keepdims=True))).max(2)
them=(sac>26);m=(A>110)|(them&nd.binary_dilation(A>110,iterations=60));m=nd.binary_opening(m,iterations=1);l,n=nd.label(m);q=np.bincount(l.ravel());q[0]=0;m=l==q.argmax();m=nd.binary_fill_holes(m) if '--dac' in sys.argv else m
a=nd.gaussian_filter(m.astype(float),1)*255;Image.fromarray(np.dstack([np.array(im),a.astype(np.uint8)])).save(sys.argv[2]);Image.fromarray(np.where(m[...,None],np.array(im),(255,0,255)).astype(np.uint8)).save(sys.argv[2][:-4]+'-soi.png')
