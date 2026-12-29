# nền chiều tà vẽ bằng máy + nhân vật -> ảnh đẹp
import sys,numpy as np,cv2
from PIL import Image
O=sys.argv[1]
def nen(w,h):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);d=np.hypot((x-w/2)/w*1.15,(y-h*.40)/h);t=np.clip(d/.72,0,1)[...,None];a=np.array([196,132,104.]);b=np.array([44,28,34.]);I=a*(1-t)**1.3+b*(1-(1-t)**1.3)
    r=np.hypot(x-w/2,y-h*.38)/h
    for q,e in((.33,.004),(.30,.0015),(.36,.0015)):I+=(np.exp(-((r-q)/e)**2)*26)[...,None]*np.array([1,.8,.6])
    return np.clip(I+np.random.default_rng(1).normal(0,1.6,(h,w,1)),0,255).astype(np.uint8)
for n in 'truoc cheo cheosau sau ben nua mat'.split():
    i=Image.open(f'{O}/{n}.png').convert('RGBA');b=Image.fromarray(nen(*i.size)).convert('RGBA');b.alpha_composite(i);b.convert('RGB').save(f'trung-trac-{n}.jpg',quality=94)
def hang(L,h,ra):
    a=[i.resize((round(i.width*h/i.height),h),3) for i in L];o=Image.new('RGB',(sum(i.width for i in a)+8*(len(a)-1),h),(20,16,18));x=0
    for i in a:o.paste(i,(x,0));x+=i.width+8
    o.save(ra,quality=94)
M=Image.open('../dung-3d/trung-trac/tt-nguoi.png').convert('RGB').crop((110,66,980,1178));f=lambda n:Image.open(f'trung-trac-{n}.jpg')
hang([M]+[f(n) for n in('truoc','cheo','sau')],1100,'so-voi-anh-mau.jpg');hang([f(n) for n in('ben','cheosau','nua','mat')],1100,'cac-goc.jpg')
