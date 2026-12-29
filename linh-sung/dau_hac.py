"""Đầu hạc dựng bằng mã: ống lượn từ cổ qua sọ tới chóp mỏ, ảnh màu vẽ theo toạ độ thật. Gốc (0,0) là chỗ nối cổ, đầu nhìn +x."""
import numpy as np
from PIL import Image
# tâm x,y ; nửa cao, nửa rộng
K=np.array([[-.10,-.10,.062,.055],[0,0,.058,.052],[.07,.085,.056,.050],[.12,.15,.062,.054],[.17,.19,.074,.061],[.225,.203,.078,.064],[.28,.196,.068,.056],[.32,.184,.049,.040],[.345,.177,.034,.026],[.42,.163,.026,.019],[.55,.140,.018,.013],[.68,.118,.010,.008],[.74,.108,.002,.002]])
def cat(t):
    n=len(K)-1;i=np.clip(np.floor(t*n).astype(int),0,n-1);f=(t*n-i)[:,None];g=lambda j:K[np.clip(j,0,n)];a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def mat(t,v):
    q=cat(t);e=1e-3;d=cat(np.clip(t+e,0,1))[:,:2]-cat(np.clip(t-e,0,1))[:,:2];d/=np.linalg.norm(d,axis=1,keepdims=True);a=v*2*np.pi;h,w=np.maximum(q[:,2],.001)*np.cos(a),np.maximum(q[:,3],.001)*np.sin(a)
    return np.stack([q[:,0]-d[:,1]*h,q[:,1]+d[:,0]*h,w],1)
n,m=44,20;T,V=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,m+1),indexing='ij');P=mat(T.ravel(),V.ravel());F=[]
for i in range(n):
    for j in range(m):a=i*(m+1)+j;F+=[[a,a+1,a+m+2],[a,a+m+2,a+m+1]]
F=np.array(F);c=P[F];nf=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]);N=np.zeros_like(P)
for k in range(3):np.add.at(N,F[:,k],nf)
Q=N.reshape(n+1,m+1,3);Q[:,0]+=Q[:,-1];Q[:,-1]=Q[:,0];N=Q.reshape(-1,3);tam=cat(T.ravel())[:,:2]
if ((P[:,:2]-tam)*N[:,:2]).sum()<0:F=F[:,::-1];N=-N
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
S=256;u,v=np.meshgrid((np.arange(S)+.5)/S,(np.arange(S)+.5)/S);u,v=u.ravel(),v.ravel();p=mat(u,v);x,y,z=p.T;r=np.random.default_rng(3);s=lambda a,b,t:(lambda k:k*k*(3-2*k))(np.clip((t-a)/(b-a),0,1))
cao=np.cos(v*2*np.pi);C=np.tile([236.,240,238],(S*S,1));to=.965+.035*np.sin(u*170+2.2*np.sin(v*63));C*=to[:,None]
def ve(c,k):
    global C;k=k[:,None];C=C*(1-k)+np.array(c,float)*k
ve([44,50,54],s(.05,-.35,cao)*s(.02,.09,x)*s(.30,.20,x)*.92)                    # họng đen
ve([200,24,22],s(.35,.62,cao)*s(.13,.165,x)*s(.325,.29,x)*(.86+.14*np.sin(u*330)*np.sin(v*150)))   # chỏm đỏ
mo=s(.318,.345,x-.03*np.abs(cao));ve([222,164,58],mo);ve([150,96,30],mo*s(.09,.0,np.abs(cao+.12))*.85);ve([250,214,130],mo*s(.6,1,cao)*.6);ve([120,84,40],s(.66,.74,x)*.6)  # mỏ vàng, khe miệng
e=np.hypot(x-.268,(y-.212)*1.05);b=s(.02,.03,np.abs(z));ve([30,34,38],s(.034,.024,np.hypot(e,0)+.0)*b);ve([226,150,30],s(.019,.015,e)*b);ve([8,8,10],s(.011,.008,e)*b);ve([255,255,255],s(.0055,.003,np.hypot(x-.273,y-.218))*b)
np.savez('khoi/dau-hac-luoi.npz',P=P,N=N,U=np.stack([T.ravel(),V.ravel()],1),F=F,img=C.clip(0,255).astype(np.uint8).reshape(S,S,3));print('đầu hạc đỉnh',len(P),'mặt',len(F))
