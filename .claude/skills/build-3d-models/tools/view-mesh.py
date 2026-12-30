# view-mesh.py TEN : vẽ lưới từ 6 phía bằng phần mềm, kèm lưới toạ độ mét
import sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
T=sys.argv[1];z=np.load(f'khoi/{T}-luoi.npz');P,N,U,F,I=z['P'],z['N'],z['U'],z['F'],z['img'].astype(float);r=np.random.default_rng(0);t=P[F];a=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1);i=r.choice(len(F),2500000,p=a/a.sum());u=np.sort(r.random((len(i),2)),1);w=np.stack([u[:,0],u[:,1]-u[:,0],1-u[:,1]],1)[...,None];p=(t[i]*w).sum(1);n=(N[F[i]]*w).sum(1);uv=(U[F[i]]*w).sum(1);h_,n_=I.shape[:2];c=I[np.clip((uv[:,1]*h_).astype(int),0,h_-1),np.clip((uv[:,0]*n_).astype(int),0,n_-1)]
W,H=560,420;o=Image.new('RGB',(W*3,H*2));S=170;x0=(P[:,0].max()+P[:,0].min())/2;y0=(P[:,1].max()+P[:,1].min())/2
g=lambda ry,rx:(np.array([[1,0,0],[0,np.cos(rx),-np.sin(rx)],[0,np.sin(rx),np.cos(rx)]])@np.array([[np.cos(ry),0,np.sin(ry)],[0,1,0],[-np.sin(ry),0,np.cos(ry)]]))
S=min(500/np.ptp(P[:,0]),380/max(np.ptp(P[:,1]),np.ptp(P[:,2])))
for k,(ry,rx) in enumerate([(0,0),(np.pi,0),(np.pi/2,.25),(-np.pi/2,0),(0,np.pi/2),(.9,.35)]):
    R=g(ry,rx);q=(p-[x0,y0,0])@R.T;m=n@R.T;f=m[:,2]>-.05;x=(W/2+q[f,0]*S).astype(int);y=(H/2-q[f,1]*S).astype(int);ok=(x>=0)&(x<W)&(y>=0)&(y<H);d=np.argsort(q[f,2][ok]);G=np.full((H,W,3),205,np.uint8);col=(c[f][ok]*(.62+.4*np.clip(m[f][ok]@np.array([.3,.7,.6]),0,1))[:,None]).clip(0,255).astype(np.uint8);G[y[ok][d],x[ok][d]]=col[d];G=np.array(Image.fromarray(G));e=Image.fromarray(G);D=ImageDraw.Draw(e)
    if k in(0,4):
        for v in np.arange(-2,2.01,.25):
            X=W/2+(v-x0)*S;D.line([(X,0),(X,H)],fill=(120,120,255) if abs(v)<.01 else (170,170,190));D.text((X+1,1),f'{v:.2f}',fill=(0,0,120))
            Y=(H/2-(v-y0)*S) if k==0 else H/2+v*S;D.line([(0,Y),(W,Y)],fill=(170,170,190));D.text((1,Y),f'{v:.2f}',fill=(120,0,0))
    o.paste(e,(W*(k%3),H*(k//3)))
o.save(f'khoi/{T}-xem.png')
