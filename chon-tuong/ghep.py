import cv2,numpy as np
W,H=1152,768;rng=np.random.default_rng(5)
rd=lambda f:cv2.imread(f).astype('float32')/255
T,ST,LQ,G=rd('nen/trung-trac_s7.png'),rd('nen/son-tinh_s7.png'),rd('nen/lac-long-quan_s7.png'),rd('bo/thanh-giong_s7.png')
hx=lambda s:np.array([int(s[i:i+2],16) for i in(5,3,1)],'float32')/255
def cat(a,x0,y0,w):
    h=w/W*H;M=np.float32([[W/w,0,-x0*W/w],[0,H/h,-y0*H/h]]);return cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT).clip(0,1)
def mau(a,cs,k):   # đổi tông theo độ sáng
    l=(a@np.float32([.11,.59,.3])).clip(0,1);x=np.linspace(0,1,len(cs));c=np.stack([np.interp(l,x,[hx(q)[i] for q in cs]) for i in range(3)],-1);return a*(1-k)+c*k
def ve(f,mo=0):    # nét vẽ khử răng cưa trên lớp riêng, trả về độ phủ
    m=np.zeros((H*2,W*2),'uint8');f(m);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype('float32')/255
    return cv2.GaussianBlur(m,(0,0),mo) if mo else m
def dan(a,m,c):return a*(1-m[...,None])+np.asarray(c,'float32')*m[...,None]
def cong(a,m,c):return 1-(1-a)*(1-m[...,None]*hx(c))
yy,xx=np.mgrid[:H,:W].astype('float32');vet=lambda x,y,rx,ry:np.exp(-((xx-x)/rx)**2-((yy-y)/ry)**2)
def tan(a,n,c,ymin=0):   # tàn lửa, đom đóm
    m=np.zeros((H,W),'float32')
    for _ in range(n):cv2.circle(m,(int(rng.integers(W)),int(rng.integers(ymin,H))),int(rng.choice([1,1,2,2,3])),float(rng.uniform(.4,1)),-1,cv2.LINE_AA)
    return cong(cong(a,cv2.GaussianBlur(m,(0,0),7)*2.2,c),cv2.GaussianBlur(m,(0,0),.8),c)
R={}
# Âu Cơ: núi ngọc trong mây
a=mau(ST[:,::-1],['#062a30','#1b6f74','#7fd3c8','#f2fff8'],.72);a=a*1.05+.04
for y,s in((560,60),(650,90),(420,40)):a=cong(a,cv2.GaussianBlur(vet(rng.uniform(300,850),y,520,s),(0,0),3)*.5,'#bff5ea')
R['au-co']=tan(a,60,'#c8fff2')
# Lê Lợi: hồ Gươm đêm, cột sáng gươm thần
a=mau(cat(LQ[:,::-1],0,60,1060),['#03061c','#152a78','#5d86f0','#e6efff'],.74)*.92
st=np.zeros((H,W),'float32')
for _ in range(170):st[int(rng.integers(0,330)),int(rng.integers(W))]=rng.uniform(.4,1)
l=(a.mean(-1)<.32);a=cong(a,cv2.GaussianBlur(st*l,(0,0),.9)*5,'#dfe8ff')
a=cong(a,np.exp(-((xx-560)/26)**2)*np.clip((560-yy)/420,0,1)**.5*(yy<560)*.75,'#cfe0ff');a=cong(a,np.exp(-((xx-560)/120)**2)*(yy<560)*.4,'#5d86ff');a=cong(a,vet(560,565,260,26)*.8,'#9cbcff')
R['le-loi']=tan(a,50,'#9fc0ff',250)
# Hưng Đạo: bãi cọc Bạch Đằng lúc rạng đông
a=mau(LQ,['#1c0d05','#7a3f12','#e39a37','#fff0c0'],.82);a=cong(a,vet(420,470,420,150)*.55,'#ffc860')
for lop,(n,y0,cao,rg,m0,c) in enumerate([(22,520,70,7,1.6,(.16,.26,.42)),(16,590,130,13,.8,(.07,.12,.22)),(11,700,230,24,.4,(.03,.05,.1))]):
    X=np.linspace(-20,W+20,n)+rng.uniform(-22,22,n);C=[]
    for x in X:
        if lop==2 and 330<x<820:continue
        h=cao*rng.uniform(.7,1.15);t=rng.uniform(-.22,.22)*h;w=rg*rng.uniform(.8,1.2);y=y0+rng.uniform(-14,14);C.append((x,y,h,t,w))
    def f(m):
        for x,y,h,t,w in C:cv2.fillPoly(m,[np.int32(np.array([[x-w,y],[x-w*.8+t*.8,y-h*.78],[x+t,y-h],[x+w*.8+t*.8,y-h*.78],[x+w,y]])*2)],255)
    k=ve(f,m0);a=dan(a,k,c);vs=np.clip(k-np.roll(k,3,1),0,1);a=cong(a,vs*.6,'#ffc56a')
    for x,y,h,t,w in C:a=cong(a,vet(x,y+3,w*2.4,5)*.45,'#ffe2a0')
R['hung-dao']=tan(a,40,'#ffdf90')
# Nguyễn Huệ: cờ trận trong khói lửa
a=mau(cat(T,330,60,822)[:,::-1],['#160304','#7d1408','#f05a18','#ffd98a'],.55);a=cong(a,vet(600,620,620,130)*.45,'#ff4a10')
for (L,m0,c,kk) in(([(70,560,300,1),(250,540,250,1),(430,535,230,1),(760,540,250,1),(930,545,270,1),(1090,560,300,1)],1.6,(.08,.08,.36),.7),([(20,760,560,1.7),(215,770,470,1.5),(985,770,520,1.7),(1130,770,450,1.5)],.7,(.04,.03,.2),1)):
    def cay(m):
        for x,y,h,s in L:cv2.line(m,(int(x*2),int(y*2)),(int((x+8*s)*2),int((y-h)*2)),255,int(7*s));cv2.fillPoly(m,[np.int32(np.array([[x+8*s-5*s,y-h],[x+8*s,y-h-24*s],[x+8*s+5*s,y-h]])*2)],255)
    def co(m):
        for x,y,h,s in L:
            u=np.linspace(0,1,40);X=x+8*s+u*92*s;w=np.sin(u*7+x)*9*s*u;top=y-h+10*s+w;bot=y-h+118*s+w+u*14*s;r=np.abs(((u*5)%1)-.5)*0
            P=np.r_[np.c_[X,top],np.c_[X[::-1]-0,bot[::-1]]];d=[[X[-1]-26*s,(top[-1]*.35+bot[-1]*.65)],[X[-1]-20*s,(top[-1]*.7+bot[-1]*.3)]]
            P=np.r_[P[:40],np.array(d)[::-1],P[40:]];cv2.fillPoly(m,[np.int32(P*2)],255)
    k=ve(co,m0);nh=.55+.45*np.sin(xx/11+yy/70);a=dan(a,k,(np.float32([.05,.07,.62])*kk));a=cong(a,k*nh*.35,'#ff5a30');v=np.clip(k-cv2.erode(k,np.ones((7,7))),0,1);a=cong(a,v*.75,'#ffc050');a=dan(a,ve(cay,m0),c)
for x in(120,480,820,1080):a=cong(a,cv2.GaussianBlur(vet(x,700,110,90),(0,0),4)*.45,'#ff7a1a')
R['nguyen-hue']=tan(a,170,'#ffb050')
# Thánh Gióng: bình minh sau rặng tre làng Phù Đổng
a=cat(G,560,150,592);a=cv2.bilateralFilter(a.astype('float32'),7,.08,4);a=mau(a,['#1d1003','#8a5210','#f3b340','#fff3c4'],.5);a=cong(a,vet(600,230,420,260)*.5,'#ffcf60')
def tre(n,x0,x1,w0,seed):
    q=np.random.default_rng(seed)
    def f(m):
        for x in np.sort(q.uniform(x0,x1,n)):
            nghieng=q.uniform(-90,90);w=w0*q.uniform(.7,1.25);p=lambda t:(x+nghieng*t*t,H+20-t*(H+60));seg=q.uniform(58,86);k=0
            while k*seg<H+60:
                t0,t1=k*seg/(H+60),((k+1)*seg-4)/(H+60);A,B=p(t0),p(t1);cv2.line(m,(int(A[0]*2),int(A[1]*2)),(int(B[0]*2),int(B[1]*2)),255,max(1,int(w*2)));cv2.circle(m,(int(A[0]*2),int(A[1]*2)),int(w*1.35),255,-1);k+=1
                if k>4 and q.random()<.75:
                    for _ in range(6):
                        g=q.uniform(-.2,1.2);s=q.choice([-1,1]);l=q.uniform(40,95);e=np.array([A[0]+s*np.cos(g)*l,A[1]+np.sin(g)*l]);n_=np.array([-np.sin(g),s*np.cos(g)])*q.uniform(5,8);mid=np.array(A)*.55+e*.45;cv2.fillPoly(m,[np.int32(np.array([A,mid+n_,e,mid-n_])*2)],255)
    return f
for n,x0,x1,w,mo,c,s in((16,560,1190,5,2.2,(.10,.36,.52),1),(9,-30,420,5,2.2,(.10,.36,.52),2),(10,720,1190,9,.9,(.03,.16,.24),3),(5,-30,260,9,.9,(.03,.16,.24),4)):
    k=ve(tre(n,x0,x1,w,s),mo);a=dan(a,k,c);a=cong(a,np.clip(k-np.roll(k,-4,1),0,1)*.55,'#ffd566')
R['thanh-giong']=tan(a,90,'#ffd070')
R.update({'trung-trac':T,'son-tinh':ST,'lac-long-quan':LQ})
O='C:/gogo/game/src/ui/hero-select/backdrops/';sh=[]
for k in 'trung-trac son-tinh lac-long-quan thanh-giong au-co le-loi nguyen-hue hung-dao'.split():
    im=(R[k].clip(0,1)*255).astype('uint8');cv2.imwrite(O+k+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,74])
    if k not in('trung-trac','son-tinh','lac-long-quan'):sh.append(cv2.resize(im,(768,512),interpolation=cv2.INTER_AREA))
sh.append(sh[0]*0);cv2.imwrite('n5.jpg',np.vstack([np.hstack(sh[i:i+2]) for i in(0,2,4)]))
