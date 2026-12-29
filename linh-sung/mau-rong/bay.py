"""Tư thế bay: thân, chân vẽ theo đường cong với vảy cá chép, vây lá như ảnh mẫu; đầu và đuôi lửa cắt từ ảnh mẫu. Ra nen-bay-vang.png, nen-bay-xanh.png"""
import numpy as np,cv2
from PIL import Image
from scipy.spatial import cKDTree
X=np.load('mau-rong/xam.npy');W,H=1344,896;S=2;w,h=W*S,H*S
G=np.zeros((h,w),np.float32);A=np.zeros((h,w),np.float32);L=np.zeros((h,w),np.uint8) # L: 1 vảy 2 vây 3 bụng 5 đuôi 6 đầu 7 vuốt 8 lông khuỷu
yy,xx=np.mgrid[:h,:w].astype(np.float32)
def cong(D,n):
    D=np.array(D,float);m=len(D)-1;t=np.linspace(0,m,n);i=np.minimum(t.astype(int),m-1);f=(t-i)[:,None];g=lambda j:D[np.clip(j,0,m)];a,b,c,d=g(i-1),g(i),g(i+1),g(i+2);return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def la(goc,ngon,rong,sang=.62,uon=.16,loai=2,tho=15,toi=1.):
    g,k=np.array(goc,float),np.array(ngon,float);e=k-g;q=np.array([-e[1],e[0]]);q/=np.linalg.norm(q)+1e-9;t=np.linspace(0,1,24)
    c=g+e*t[:,None]+(q*np.linalg.norm(e)*uon)*np.sin(t*np.pi)[:,None];r=rong*(1-t)**.75*(1-.25*np.cos(t*3));P=np.r_[c+q*r[:,None],(c-q*r[:,None])[::-1]].astype(np.int32)
    M=np.zeros((h,w),np.uint8);cv2.fillPoly(M,[P],1);ys,xs=np.where(M>0);s=((xs-g[0])*q[0]+(ys-g[1])*q[1])/rong;G[ys,xs]=(sang-.16+.17*np.cos(s*tho)*(tho>0)+.2*(1-np.abs(s).clip(0,1)))*toi;A[ys,xs]=1;L[ys,xs]=loai;cv2.polylines(G,[P],True,.1,2,cv2.LINE_AA)
def ong(D,kr,rr,cs,vay=0,bung=1,toi=1.,cay=0):
    n=1600;C=cong(D,n)*S;T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);N=np.stack([T[:,1],-T[:,0]],1);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];R=S*np.interp(l/l[-1],kr,rr)
    if vay:
        k=l[-1]*.05
        while k<l[-1]*.93:j=np.searchsorted(l,k);r=R[j];g=C[j]+N[j]*r*.84;la(g,g+N[j]*r*.8-T[j]*r*.7,r*.36);k+=r*.58
    x0,y0=np.maximum((C.min(0)-R.max()-4),0).astype(int);x1,y1=(C.max(0)+R.max()+4).astype(int);sl=np.s_[y0:min(h,y1),x0:min(w,x1)];X_,Y_=xx[sl],yy[sl]
    d,i=cKDTree(C).query(np.stack([X_.ravel(),Y_.ravel()],1),workers=2);d=d.reshape(X_.shape);i=i.reshape(X_.shape);v=((X_-C[i,0])*N[i,0]+(Y_-C[i,1])*N[i,1])/R[i];m=d<R[i];p=l[i];cs*=S
    tr=np.sqrt(np.clip(1-v**2,0,1));q=p/cs;z=np.arcsin(v.clip(-1,1))*R[i]/cs*1.0;ve=np.full(v.shape,.3,np.float32);xong=np.zeros(v.shape,bool)
    for o in(-1,0,1,2):                    # vảy cá chép: nửa tròn chĩa về đuôi, hàng gần đầu đè hàng sau
        r0=np.floor(q)-(-o);zz=z/1.05+.5*(r0%2);dz=(zz-np.round(zz))*1.05;dx=q-r0
        e=np.hypot(np.minimum(dx,0),dz)  # tâm ở dx=0, thân vảy kéo về phía đầu
        c=(e<.56)&(dx<1.2)&(dx>-.6)&~xong if o==-1 else None
        if c is None:continue
    ve[:]=.3;xong[:]=False
    for o in(0,1,2):
        r0=np.floor(q)+o;zz=z/1.05+.5*(r0%2);dz=(zz-np.round(zz))*1.05;dx=q-r0;e=np.hypot(np.minimum(dx+1,9)*.0+np.maximum(-dx-.35,0),dz) if 0 else np.hypot(dx,dz*1.0)
        c=(e<1.02)&(np.abs(dz)<.53)&~xong;k=np.clip(e/1.02,0,1);ve[c]=(.50+.22*k**2-.36*np.clip((k-.86)/.14,0,1)**1.5+.10*np.cos(dz*24)*np.clip(k-.25,0,1)*np.clip(1.2-k,0,1))[c];xong|=c
    a=.40+.66*np.clip(.5*v+.62*tr,0,1);g=ve*a*1.42;b=(v<-.5) if bung else np.zeros(v.shape,bool);kh=(p/(R[i]*.36))%1;g=np.where(b,(.46+.46*np.sin(kh*np.pi)**.55)*(.45+.55*tr)*1.08,g);g=np.where(np.abs(v)>.96,g*.45,g)*toi
    G[sl]=np.where(m,g,G[sl]);A[sl]=np.where(m,1,A[sl]);L[sl]=np.where(m,np.where(b,3,1),L[sl]);return C,T,N,R
def chan(D,rr,huong,toi=1.,co=1.):
    """chân: bắp to thon dần, bàn năm vuốt chim ưng, lông khuỷu"""
    C,T,N,R=ong(D,[0,.25,.55,.85,1],rr,12*co,bung=0,toi=toi);j=int(len(C)*.52);g=C[j]
    for k in range(4):la(g-T[j]*k*13*S*.5,g-T[j]*(k*13*S*.5)+np.array([-1,-.28+.2*k])*(52-7*k)*S*co,8*S*co,.7,-.14,8,12,toi)
    e=C[-1];hv=np.array(huong,float);hv/=np.linalg.norm(hv);qv=np.array([-hv[1],hv[0]])
    cv2.ellipse(G,tuple(int(t) for t in e+hv*8*S),(int(23*S*co),int(18*S*co)),float(np.degrees(np.arctan2(hv[1],hv[0]))),0,360,.5*toi,-1,cv2.LINE_AA);M=np.zeros((h,w),np.uint8);cv2.ellipse(M,tuple(int(t) for t in e+hv*8*S),(int(23*S*co),int(18*S*co)),float(np.degrees(np.arctan2(hv[1],hv[0]))),0,360,1,-1);A[M>0]=1;L[M>0]=1
    for k,t in enumerate((-1.15,-.55,0,.5,2.6)):
        d=hv*np.cos(t)+qv*np.sin(t);b=e+hv*10*S*co+d*13*S*co;c=b+d*26*S*co+qv*7*S*co;d2=d*.72+qv*.7;ong(np.array([b,(b+c)/2-qv*5*S*co,c])/S,[0,.6,1],[9.5*co,9*co,8*co],8*co,bung=0,toi=toi);la(c-d*3*S,c+d2/np.linalg.norm(d2)*27*S*co,7.5*S*co,.98,-.2,7,0,toi)
def dan(poly,neo,den,tile,goc,loai,mo):
    M=np.zeros(X.shape[:2],np.uint8);cv2.fillPoly(M,[np.array(poly,np.int32)-[28,32]],255);M=cv2.GaussianBlur(M.astype(np.float32)/255,(0,0),mo);al=X[...,1]*M;im=X[...,0]
    c,s=np.cos(np.radians(goc))*tile*S,np.sin(np.radians(goc))*tile*S;Q=np.array([[c,-s],[s,c]]);B=np.c_[Q,np.array(den)*S-Q@(np.array(neo,float)-[28,32])]
    a=cv2.warpAffine(al,B,(w,h),flags=cv2.INTER_CUBIC).clip(0,1);g=cv2.warpAffine(im,B,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,1);G[:]=G*(1-a)+g*a;A[:]=np.maximum(A,a);L[a>.5]=loai
if __name__=='__main__':
    chan([(470,560),(505,650),(585,700),(560,775)],[34,30,17,13,13],(.3,1),.62,.95)
    chan([(905,650),(960,730),(1040,735),(1090,770)],[36,30,18,14,13],(1,.35),.62,.95)
    than=[(170,430),(200,520),(275,590),(375,590),(460,520),(560,462),(670,490),(755,580),(850,655),(960,640),(1020,555),(1020,455)]
    ong(than,[0,.08,.28,.5,.7,.86,1],[15,25,46,62,70,68,60],25,vay=1)
    chan([(425,560),(425,665),(345,715),(330,790)],[46,39,20,15,14],(-.1,1))
    chan([(850,650),(815,745),(880,800),(965,800)],[50,42,22,16,15],(1,.25))
    dan([(20,465),(262,505),(255,680),(212,760),(168,838),(85,835),(20,720)],(172,800),(176,452),.86,-24,5,2)
    dan([(350,40),(860,40),(860,480),(775,625),(690,560),(640,610),(575,600),(520,590),(455,560),(350,420)],(560,560),(1015,462),.74,2,6,5)
    np.savez_compressed('mau-rong/bay.npz',G=G[::2,::2],A=A[::2,::2],L=L[::2,::2])
    B={'vang':dict(v=[(0,(38,12,4)),(.3,(140,66,8)),(.6,(226,148,30)),(.85,(253,212,96)),(1,(255,246,200))],f=[(0,(48,4,2)),(.4,(190,34,10)),(.75,(246,112,22)),(1,(255,206,90))],b=[(0,(70,30,14)),(.5,(226,170,96)),(1,(255,240,206))],m=[(0,(60,40,26)),(.6,(236,222,196)),(1,(255,255,248))]),
       'xanh':dict(v=[(0,(4,14,40)),(.3,(10,72,132)),(.6,(34,146,196)),(.85,(122,216,232)),(1,(232,252,255))],f=[(0,(6,30,70)),(.4,(40,140,190)),(.75,(160,230,240)),(1,(255,255,255))],b=[(0,(30,70,90)),(.5,(170,220,226)),(1,(250,255,255))],m=[(0,(60,50,30)),(.6,(240,226,190)),(1,(255,255,248))])}
    # bờm trên đầu mẫu: phần bên trái và râu dưới cằm
    P=[(350,40),(430,60),(540,190),(585,250),(560,300),(552,420),(590,440),(760,480),(780,640),(560,640),(440,580),(350,420)];c,s=np.cos(np.radians(2))*.74*S,np.sin(np.radians(2))*.74*S;Q=np.array([[c,-s],[s,c]]);pp=((np.array(P,float)-[560,560])@Q.T+np.array([1015,462])*S).astype(np.int32);MB=np.zeros((h,w),np.uint8);cv2.fillPoly(MB,[pp],1);MB=cv2.GaussianBlur((MB*(L==6)).astype(np.float32),(0,0),5)
    g=G.clip(0,1);r=lambda M:np.stack([np.interp(g,[p[0] for p in M],[p[1][k] for p in M]) for k in range(3)],-1)
    for t,M in B.items():
        o=r(M['v']);f=r(M['f']);o=np.where(np.isin(L,(2,5,8))[...,None],f,o);o=np.where((L==3)[...,None],r(M['b']),o);o=np.where((L==7)[...,None],r(M['m']),o);o=o*(1-MB[...,None])+f*MB[...,None];o=o*A[...,None]+214*(1-A[...,None]);Image.fromarray(o.clip(0,255).astype(np.uint8)).resize((W,H),Image.LANCZOS).save(f'mau-rong/nen-bay-{t}.png')
