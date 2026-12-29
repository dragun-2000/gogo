import cv2,numpy as np,os
N=384;SP='C:/gogo/game/src/race/skills/effects/spirits/';rng=np.random.default_rng(2)
hx=lambda s:np.array([int(s[i:i+2],16) for i in(5,3,1)],'float32')/255
yy,xx=((np.mgrid[:N,:N]+.5)/N*2-1).astype('float32');rr=np.hypot(xx,yy);aa=np.arctan2(yy,xx)
SPR={k:cv2.imread(SP+k+'.webp').astype('float32')/255 for k in 'phoenix mountain dragon horse crane sword tiger turtle burst slash vortex'.split()}
def tr(k,s=1.,x=0,y=0,g=0,lat=0):   # s: cỡ; x,y: lệch (-1..1); g: góc
    s*=dict(dragon=.68,horse=.7,mountain=.66,slash=.62,turtle=.64,sword=.68,phoenix=.78,crane=.8).get(k,1);a=SPR[k];h,w=a.shape[:2];a=a[:,::-1] if lat else a;M=cv2.getRotationMatrix2D((w/2,h/2),g,s*N/w*1.);M[:,2]+=[N/2*(1+x)-w/2,N/2*(1+y)-h/2];return cv2.warpAffine(a,M,(N,N),flags=cv2.INTER_AREA if s*N<w else cv2.INTER_CUBIC).clip(0,1)
def nen(a,b,t=0):   # nền xoáy màu của anh hùng
    n=cv2.resize(rng.random((9,9)).astype('float32'),(N,N),interpolation=cv2.INTER_CUBIC);v=.5+.5*np.sin(aa*9+rr*7+n*4)
    k=np.clip(1.15-rr*.95,0,1)[...,None];return hx(b)*.9*k**1.6*(.75+.35*v[...,None])+hx(a)*.55*(1-k*.6)
sc=lambda a,b,k=1.:1-(1-a.clip(0,1))*(1-(b*k).clip(0,1))
def to(img,c1,c2,k=.6):    # nhuộm tranh theo hai màu
    l=img.max(-1,keepdims=True);t=hx(c1)*np.clip(l*1.6,0,1)*(1-l)+hx(c2)*l;return img*(1-k)+t*k
def net(f,mo=0):
    m=np.zeros((N*2,N*2),'uint8');f(m);m=cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA).astype('float32')/255;return cv2.GaussianBlur(m,(0,0),mo) if mo else m
P=lambda x,y:(int((x+1)*N),int((y+1)*N))
def quang(a,m,c,k=1.):return sc(sc(a,cv2.GaussianBlur(m,(0,0),13)[...,None]*hx(c),1.6*k),cv2.GaussianBlur(m,(0,0),4)[...,None]*hx(c),.8*k)
def phu(a,m,c):return a*(1-m[...,None])+c*m[...,None]
def tia(a,c,n=26,r0=.25,k=.5):
    m=net(lambda q:[cv2.line(q,P(np.cos(g)*r0,np.sin(g)*r0),P(np.cos(g)*l,np.sin(g)*l),255,int(w)) for g,l,w in zip(rng.uniform(0,6.28,n),rng.uniform(.6,1.1,n),rng.uniform(2,7,n))],1.2);return sc(a,m[...,None]*hx(c),k)
def tocdo(a,c,n=22,k=.55):
    m=net(lambda q:[cv2.line(q,P(x,y),P(x+l,y+l*.32),255,int(w)) for x,y,l,w in zip(rng.uniform(-1.2,.6,n),rng.uniform(-1.1,.9,n),rng.uniform(.3,.9,n),rng.uniform(1,6,n))],1);return sc(a,m[...,None]*hx(c),k)
def long(a,x,y,s,g,c1,c2):   # một chiếc lông vũ rơi
    u=np.linspace(0,1,20);w=np.sin(u**.75*3.14)*.13*s;p=np.c_[w,u*s-s/2];q=np.c_[-w,u*s-s/2][::-1];R=np.float32([[np.cos(g),-np.sin(g)],[np.sin(g),np.cos(g)]]);D=np.r_[p,q]@R.T+[x,y];L=np.float32([[0,-s*.62],[0,s*.5]])@R.T+[x,y]
    m=net(lambda k:cv2.fillPoly(k,[np.int32((D+1)*N)],255));v=net(lambda k:cv2.line(k,P(*L[0]),P(*L[1]),255,5));t=np.clip(((xx-x)*-np.sin(g)+(yy-y)*np.cos(g))/s+.5,0,1)[...,None];a=quang(a,m,c1,.5);a=phu(a,m,hx(c1)*(1-t)+hx(c2)*t);return phu(a,v,hx('#fff0c0'))
def khung(a):
    a=(a.clip(0,1)*(1-.55*np.clip((rr-.55)/.4,0,1)[...,None]));k=lambda r0,r1:np.clip((rr-r0)*N/2,0,1)*np.clip((r1-rr)*N/2,0,1)
    v=(.62+.38*np.sin(-yy*2.4-xx*1.1+.5))[...,None];a=phu(a,k(.875,.985),hx('#f0c876')*v+.03);a=phu(a,k(.905,.918),hx('#5e3b14'));a=phu(a,k(.862,.878),hx('#2a1508'));a=sc(a,(k(.955,.972)*np.clip(-yy,0,1))[...,None]*hx('#fff6d8'),.8)
    return np.dstack([(a*255),np.clip((.985-rr)*N/2,0,1)*255])
D=('#3a0505','#d8261a');I={}
a=nen(*D);a=tia(a,'#ff7a3a',16,.1,.35)
for q in[(-.52,-.35,.62,.5),(.5,-.5,.6,.35),(-.1,-.12,1.0,.45),(.55,.28,.72,.55),(-.5,.45,.66,.4),(.08,.66,.5,.6)]:a=long(a,*q,'#ff3a20','#ffb347')
I['hong-vu']=a
def vong(a,x,y,R1,c,g):
    d=np.hypot((xx-x)*np.cos(g)+(yy-y)*np.sin(g),(-(xx-x)*np.sin(g)+(yy-y)*np.cos(g))*1.25);k=np.clip((d-R1)*N/2,0,1)*np.clip((R1+.17-d)*N/2,0,1);s=np.clip(1-np.abs(d-R1-.065)/.085,0,1);t=np.arctan2(yy-y,xx-x);v=.45+.55*s+.12*(np.abs(np.sin(t*14))>.86);return quang(a,k,'#ff6a1a',.7),k,hx(c)*v[...,None]
a=nen(*D);a=tia(a,'#ffb060',30,.2,.4);a,k1,c1=vong(a,-.24,-.1,.33,'#f2b45a',.3);a,k2,c2=vong(a,.26,.12,.33,'#e59a45',.3);a=phu(a,k1,c1);a=phu(a,k2,c2);a=phu(a,k1*(xx*.4+yy<-.04)*(xx>-.1),c1);I['song-khoa']=a
I['hong-phi']=sc(nen(*D),tr('phoenix',1.75,0,-.02),1.25)
S_=('#07140a','#4f8f22')
def nutdat(a,c):
    def f(m):
        for g in np.arange(9)*.698+.3:
            p=np.array([0,.12]);
            for i in range(6):
                q=p+np.array([np.cos(g+rng.uniform(-.5,.5)),np.sin(g+rng.uniform(-.5,.5))*.7])*.2;cv2.line(m,P(*p),P(*q),255,int(26-i*4));p=q
                if rng.random()<.5:cv2.line(m,P(*p),P(*(p+rng.uniform(-.18,.18,2))),255,6)
    m=net(f);k=net(lambda m:cv2.ellipse(m,P(0,.12),(int(.36*N),int(.24*N)),0,0,360,255,-1));k=np.maximum(m,k);n=cv2.resize(rng.random((26,26)).astype('float32'),(N,N),interpolation=cv2.INTER_CUBIC)
    a=hx('#4a4334')*(.45+.6*n[...,None])*np.clip(1.25-rr,0,1)[...,None];v=np.clip(cv2.dilate(k,np.ones((9,9)))-k,0,1);a=phu(a,v,hx('#1c160e'));a=quang(a,k,c,1.1);a=phu(a,k,hx(c)*.95);return phu(a,cv2.erode(k,np.ones((15,15))),hx('#f4ffc0'))
a=nutdat(None,'#8fe028')
for x,y,s in((-.5,-.45,.17),(.42,-.52,.21),(.02,-.62,.13),(.66,-.12,.12),(-.7,-.05,.11)):
    p=np.array([[x+np.cos(g)*s*r,y+np.sin(g)*s*r] for g,r in zip(np.arange(7)*.9,rng.uniform(.75,1.1,7))]);m=net(lambda k:cv2.fillPoly(k,[np.int32((p+1)*N)],255));a=quang(a,m,'#7ec32a',.25);a=phu(a,m,hx('#8d8168')*np.clip(.65-(yy-y)/s*.45+(xx-x)/s*.2,0,1)[...,None])
I['thach-ham']=a
a=nen(*S_)
for s,x,y,k in((1.15,-.42,.05,.75),(1.15,.42,.05,.75),(1.75,0,.1,1.15)):a=np.maximum(a*(1-.75*np.clip(tr('mountain',s,x,y).max(-1,keepdims=True)*2,0,1)),0)+to(tr('mountain',s,x,y),'#3b6b1e','#d8ff9a',.35)*k
I['son-phong']=a
a=tocdo(nen(*S_),'#d9ff9a',30,.6);I['son-bo']=sc(a*(1-.8*np.clip(tr('mountain',1.35,.08,-.12,-12).max(-1,keepdims=True)*2,0,1)),to(tr('mountain',1.35,.08,-.12,-12),'#4c8a25','#e6ffb0',.3),1.3)
L_=('#031330','#1577c8');blu=lambda i,k=.75:to(i,'#0a6fd0','#d0fbff',k)
a=nen(*L_)
for r in(.45,.62,.8):a=sc(a,(np.exp(-((rr-r)/.022)**2)*(.5+.5*np.sin(aa*3)))[...,None]*hx('#8fe6ff'),.6)
I['long-uy']=sc(a,blu(tr('dragon',2.6,-.12,.85)),1.35)
def cuon(a):
    t=np.linspace(0,1,500);X=np.cos(t*15)*(.5-.12*t);Y=.66-t*1.25+np.sin(t*15)*.14
    for truoc in(0,1):
        idx=[i for i in range(499) if (np.sin(t[i]*15)>0)==bool(truoc)];m=net(lambda k:[cv2.line(k,P(X[i],Y[i]),P(X[i+1],Y[i+1]),255,int(56-26*t[i])) for i in idx]);d=cv2.distanceTransform((m>.5).astype('uint8'),cv2.DIST_L2,5);s=np.clip(d/12,0,1)[...,None];v=np.ones_like(xx);a=quang(a,m,'#2fb4ff',.4);a=phu(a,m,(hx('#0b5fb0')*(1-s)+hx('#b8f4ff')*s)*(v[...,None])*(1 if truoc else .55))
    return a
I['long-troi']=sc(cuon(nen(*L_)),blu(tr('dragon',1.3,.02,-.42)),1.2);I['long-hanh']=sc(tocdo(nen(*L_),'#bff2ff',34,.6),blu(tr('dragon',1.55,0,0)),1.3)
G_=('#2a1400','#d98a12')
a=nen(*G_);a=sc(a,tr('burst',1.5,-.45,.25)*hx('#ffb040')*2,.8);I['thiet-ky']=sc(a*(1-.6*np.clip(tr('horse',2.5,.5,.42).max(-1,keepdims=True)*2,0,1)),tr('horse',2.5,.5,.42),1.3);I['than-ma']=sc(tocdo(nen(*G_),'#ffd980',26,.5),tr('horse',1.55,0,0),1.3)
def tre(a):
    for x,w,b in((-.62,.09,.6),(.6,.09,.6),(-.34,.11,.8),(.34,.11,.8),(0,.13,1)):
        k=net(lambda m:cv2.rectangle(m,P(x-w,-1),P(x+w,1),255,-1));s=np.clip(1-np.abs(xx-x+w*.3)/w,0,1)[...,None];d=(((yy+x*1.7)*2.1)%1);dot=(np.exp(-((d-.5)/.035)**2))[...,None];a=quang(a,k,'#ffb020',.35);a=phu(a,k,(hx('#7a4a08')*(1-s)+hx('#ffe27a')*s)*b*(1-.55*dot)+dot*.0)
    def la(m):
        for x,y,g,l in((-.36,-.5,.5,.42),(-.36,-.5,2.6,.4),(.34,-.2,.4,.45),(.34,-.2,2.7,.36),(-.02,.25,.6,.44),(-.02,.25,2.5,.42),(-.6,.5,.3,.36),(.6,.45,2.8,.4)):
            e=np.array([x+np.cos(g)*l,y+np.sin(g)*l]);n=np.array([-np.sin(g),np.cos(g)])*.055;c=np.array([x,y]);cv2.fillPoly(m,[np.int32((np.array([c,c*.6+e*.4+n,e,c*.6+e*.4-n])+1)*N)],255)
    k=net(la);a=quang(a,k,'#a8e030',.5);return phu(a,k,hx('#d6f06a')*np.clip(1-rr*.3,0,1)[...,None])
I['dap-son']=tre(nen(*G_))
A_=('#032422','#1fa390')
def may(a):
    k=np.zeros((N,N),'float32')
    for x,y,s in((-.5,.35,.3),(-.15,.2,.38),(.25,.28,.36),(.6,.42,.27),(0,.55,.45),(-.7,.6,.25),(.7,.65,.28),(-.4,.65,.3)):
        d=np.hypot(xx-x,yy-y)/s;m=np.clip((1-d)*9,0,1);v=np.clip(.55-(yy-y)/s*.5-(xx-x)/s*.15,.2,1)[...,None];a=phu(a,m,hx('#4fc7b8')*(1-v)+hx('#fbfff8')*v)
    return a
a=sc(nen(*A_),tr('vortex',2.0)*hx('#7fffe6'),.7);a=sc(a,to(tr('crane',1.15,.02,-.28),'#1fa390','#ffffff',.5),1.35);I['may-tien']=may(a)
a=tia(nen(*A_),'#c8fff0',30,.3,.45)
for x,y,s in((-.42,-.2,.25),(.4,-.22,.25),(0,-.42,.26),(-.56,.24,.25),(.56,.22,.25),(-.2,.1,.29),(.22,.08,.29),(0,.48,.29),(-.34,.52,.25),(.36,.5,.25)):
    d=np.hypot((xx-x)/s,(yy-y)/(s*1.28));m=np.clip((1-d)*s*N/2,0,1);h=np.exp(-(((xx-x)/s+.32)**2+((yy-y)/s+.45)**2)/.12);v=np.clip(1-d*.75,0,1)[...,None];a=a*(1-.45*np.clip(1.35-d,0,1)*(d>1))[...,None];a=phu(a,m,hx('#157c74')*(1-v)+hx('#c9fff0')*v+h[...,None]*.5)
I['boc-trung']=a;I['canh-tien']=sc(nen(*A_),to(tr('crane',1.7,0,.02),'#1fa390','#ffffff',.35),1.35)
X_=('#070a35','#3550e0')
a=nen(*X_)
for s,x,y,g in((1.5,-.25,-.2,20),(1.5,.02,.05,0),(1.5,.28,.28,-20)):a=sc(a,to(tr('slash',s,x,y,g),'#2f5bff','#eaf4ff',.8),1.3)
I['thuan-thien']=a;I['rua-vang']=sc(nen(*X_),to(tr('turtle',1.75),'#b8750c','#fff0b0',.85),1.35);I['kiem-quang']=sc(tocdo(nen(*X_),'#a8c4ff',30,.6),to(tr('sword',1.75,.02,-.02,-52),'#2f5bff','#f2f8ff',.4),1.45)
H_=('#2c0700','#e2490c');I['hoa-ho']=sc(nen(*H_),tr('tiger',1.75),1.35)
I['than-toc']=sc(sc(tocdo(nen(*H_),'#ffc070',40,.8),tr('burst',1.4,-.3,.2)*hx('#ff7a20'),.9),tr('tiger',1.2,.22,-.12,14,1),1.45)
def trong(a):
    for r in(.62,.74,.86):a=sc(a,(np.exp(-((rr-r)/.018)**2))[...,None]*hx('#ffd070'),.7)
    d=np.hypot(xx,yy*1.02);a=quang(a,(d<.55).astype('float32'),'#ff5a10',.6);a=phu(a,np.clip((.55-d)*N/2,0,1),hx('#a01810')*np.clip(1.1-(yy+.3)*.6,.4,1.3)[...,None])
    a=phu(a,np.clip((.45-d)*N/2,0,1),hx('#f0d49a')*np.clip(1.05-d*.7-yy*.2,0,1)[...,None])
    m=net(lambda k:[cv2.circle(k,P(np.cos(g)*.5,np.sin(g)*.5),13,255,-1) for g in np.arange(20)*.31416]);a=phu(a,m,hx('#ffd873'))
    s=net(lambda k:cv2.fillPoly(k,[np.int32([P(np.cos(i*.31416-1.5708)*(.3 if i%2==0 else .13),np.sin(i*.31416-1.5708)*(.3 if i%2==0 else .13)) for i in range(20)])],255));o=net(lambda k:[cv2.circle(k,P(0,0),int(r*N),255,5) for r in(.36,.4)]);return phu(phu(a,o,hx('#a8361a')),s,hx('#c02a14'))
I['trong-tran']=trong(nen(*H_))
B_=('#04201a','#c98d1e')
def hich(a):
    a=tia(a,'#ffe08a',34,.2,.6);k=net(lambda m:cv2.fillPoly(m,[np.int32([P(-.56,-.4),P(.56,-.48),P(.56,.4),P(-.56,.48)])],255));a=quang(a,k,'#ffc030',.8);a=phu(a,k,hx('#f7e2ab')*np.clip(1.05-rr*.35,0,1)[...,None])
    n=net(lambda m:[cv2.line(m,P(x+q*.02,y+rng.uniform(-.02,.02)),P(x+rng.uniform(-.05,.05),y+.075),255,8) for x in(-.4,-.22,-.04,.32) for y in np.arange(-.3,.3,.115) for q in(-2,2)]);a=phu(a,n,hx('#4a2008'));s=net(lambda m:cv2.rectangle(m,P(.1,.1),P(.25,.26),255,-1));a=phu(a,s,hx('#c22a18'))
    for x,g in((-.6,1),(.6,1)):
        m=net(lambda q:cv2.line(q,P(x,-.56),P(x,.56),255,46));a=phu(a,m,hx('#b0701c')*np.clip(1.25-np.abs(xx-x+.02)*14,.3,1.3)[...,None]);m=net(lambda q:[cv2.circle(q,P(x,y),30,255,-1) for y in(-.62,.62)]);a=phu(a,m,hx('#ffd873'))
    return a
I['hich']=hich(nen(*B_))
def coc(a):
    a=a*(yy<.3)[...,None]+(hx('#0c5a52')*(.7+.3*np.sin(yy*60+np.sin(xx*9)*2))[...,None])*(yy>=.3)[...,None];a=sc(a,(np.exp(-((yy-.3)/.05)**2))[...,None]*hx('#ffe6a0'),.6)
    for x,h,w,t in((-.62,.75,.09,-.1),(.62,.8,.09,.1),(-.34,1.05,.11,-.06),(.36,1.1,.11,.06),(0,1.32,.14,0)):
        y=.52+w;Q=[P(x-w,y),P(x-w*.85+t,y-h*.74),P(x+t,y-h),P(x+w*.85+t,y-h*.74),P(x+w,y)];k=net(lambda m:cv2.fillPoly(m,[np.int32(Q)],255));u=np.clip(1-np.abs(xx-x-t*.5+w*.4)/w/1.3,0,1)[...,None];v=(.85+.15*np.sin(xx*95+np.sin(yy*8)))[...,None];tip=np.clip((y-h*.72-yy)*N/8,0,1)[...,None];a=quang(a,k,'#ffb84a',.22);a=phu(a,k,(hx('#38200e')*(1-u)+hx('#c98a4a')*u)*v*(1-tip)+(hx('#6a7078')*(1-u)+hx('#f6fbff')*u)*tip)
        d=np.hypot((xx-x)/w/1.9,(yy-y)/.07);a=sc(a,np.exp(-((d-1)/.25)**2)[...,None]*hx('#d8fff4'),.7)
    return a
I['bach-dang']=coc(nen(*B_));I['dong-a']=sc(tia(nen(*B_),'#ffe08a',30,.2,.4),to(tr('dragon',1.6),'#c87a08','#fff3b0',.85),1.4)
O='C:/gogo/game/src/ui/icons/';L=[]
for k in sorted(I):
    q=khung(I[k]);q=cv2.resize(q,(192,192),interpolation=cv2.INTER_AREA).clip(0,255).astype('uint8');cv2.imwrite(O+k+'.webp',q,[cv2.IMWRITE_WEBP_QUALITY,86]);al=q[...,3:]/255.;L.append((q[...,:3]*al+np.array([30,22,26])*(1-al)).astype('uint8'))
print(len(L),len([f for f in os.listdir(O) if f.endswith('webp')]),sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB');cv2.imwrite('ic.png',np.vstack([np.hstack(L[i:i+6]) for i in range(0,24,6)]))
