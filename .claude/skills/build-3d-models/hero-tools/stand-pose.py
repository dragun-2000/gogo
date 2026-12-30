"""Dáng đứng đúng ảnh mẫu: stand-pose.py HERO.json THU_MUC_n-T MON.json
Khối gốc nằm đúng dáng của ảnh. So điểm của khối gốc với khối dáng chữ A thì ra góc xoay từng xương (D['stand'])."""
import sys,json,base64,numpy as np,trimesh
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
hj,nd,mj=sys.argv[1:4];D=json.load(open(hj));C=json.load(open(mj,encoding='utf8'));ar=lambda t,s,n:np.frombuffer(base64.b64decode(s),t).reshape(-1,n)
B=json.load(open(__import__('os').environ['GOC']+'/game/src/models/heroes/motions.json'))['bones'];P=ar(np.int16,D['p'],3)/16000;J=ar(np.uint8,D['j'],4);W=ar(np.uint8,D['w'],4)/255;hd=np.array(D['heads']);pa=D['parent']
g=trimesh.load(nd+'/model.glb',process=False,force='mesh');V=np.asarray(g.vertices);uv=np.asarray(g.visual.uv);u=ar(np.uint16,D['u'],2)/65535
e,o=min((cKDTree(q).query(u) for q in(uv,np.c_[uv[:,0],1-uv[:,1]])),key=lambda x:np.median(x[0]));O=V[o];ok=e<6e-4
R=[None]*len(B);err=[]
for i,b in enumerate(B):
    w=(W*(J==i)).sum(1);k=ok&(w>.85)
    if k.sum()<40:k=ok&(w>.6)
    if k.sum()<25 or b.endswith('Shoulder') or b=='Neck':continue
    A,Q=P[k],O[k]
    for _ in range(4):                                          # bỏ dần điểm lệch
        a,q=A.mean(0),Q.mean(0);U,s,Vt=np.linalg.svd((A-a).T@(Q-q));r=Vt.T@np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))])@U.T;d=np.linalg.norm((A-a)@r.T+q-Q,axis=1);t=d<=max(np.percentile(d,85),.004);A,Q=A[t],Q[t]
    R[i]=r;err.append((b,int(k.sum()),round(float(np.median(d))*1000,1),round(np.degrees(Ro.from_matrix(r).magnitude()))))
for i,b in enumerate(B):
    if R[i] is None:R[i]=R[pa[i]] if pa[i]>=0 else np.eye(3)
n,h=B.index('Neck'),B.index('Head');R[n]=Ro.from_matrix(R[B.index('Spine')]).as_matrix()
print(err)
pos=[None]*len(B)
for i in range(len(B)):pos[i]=hd[i] if pa[i]<0 else pos[pa[i]]+R[pa[i]]@(hd[i]-hd[pa[i]])
X=sum(((np.einsum('nij,nj->ni',np.array(R)[J[:,k]],P-hd[J[:,k]])+np.array(pos)[J[:,k]])*W[:,k:k+1] for k in range(4)))
# ảnh mẫu nhìn hơi từ trên xuống nên chân sau cao hơn chân trước: ngả cả người cho hai bàn chân cùng chạm đất
def tinh():
    pos=[None]*len(B)
    for i in range(len(B)):pos[i]=hd[i] if pa[i]<0 else pos[pa[i]]+R[pa[i]]@(hd[i]-hd[pa[i]])
    return sum(((np.einsum('nij,nj->ni',np.array(R)[J[:,k]],P-hd[J[:,k]])+np.array(pos)[J[:,k]])*W[:,k:k+1] for k in range(4)))
X=tinh();ch=[]
for sd in('Left','Right'):
    k=J[:,0]==B.index(sd+'Foot')
    if not k.any():k=J[:,0]==B.index(sd+'Leg')
    f=X[k];ch.append((np.percentile(f[:,1],4),f[f[:,1]<np.percentile(f[:,1],25),2].mean()))
(y1,z1),(y2,z2)=ch;goc=np.degrees(np.arctan2(y1-y2,z1-z2)) if abs(z1-z2)>.06 else 0;goc=0 if 'vay' in C else (goc+90)%180-90;goc=float(np.clip(goc,-14,14));T=Ro.from_euler('x',goc,degrees=True).as_matrix();print('chân cao',round(y1,3),round(y2,3),'sâu',round(z1,3),round(z2,3),'ngả',round(goc,1))
R=[T@r for r in R];hong=B.index('Hips')
# phần còn lệch: co chân thấp hơn bằng cách gập gối
def ban(sd):k=np.isin(J[:,0],[B.index(sd+'Foot')]);k=k if k.any() else J[:,0]==B.index(sd+'Leg');return np.percentile(tinh()[k,1],4)
import itertools
for lan in range(0 if 'vay' in C else 12):
    a,b=ban('Left'),ban('Right')
    if abs(a-b)<.006:break
    sd='Left' if a<b else 'Right';g=np.degrees(min(.06,abs(a-b)*.45));up,le,fo=[B.index(sd+x) for x in('UpLeg','Leg','Foot')]
    dx=np.cross(R[up]@(hd[le]-hd[up]),[0,0,1.]);dx/=np.linalg.norm(dx)
    R[up]=Ro.from_rotvec(np.radians(g)*2*dx).as_matrix()@R[up];R[le]=Ro.from_rotvec(-np.radians(g)*2*dx).as_matrix()@R[le]
print('hai bàn chân',round(ban('Left'),3),round(ban('Right'),3))
X=tinh();y=float(-min(ban('Left'),ban('Right'))) if 'vay' not in C else float(-np.percentile(X[X[:,1]<np.percentile(X[:,1],3),1],8))
D['stand']=dict(q=[[round(float(x),4) for x in Ro.from_matrix(r).as_quat()] for r in R],y=round(y,4))
if 'prop' in D and 'vu_khi' in C:
    c=C['vu_khi'];p=np.array(D['prop']['p']).reshape(-1,3);t=np.array(D['prop'].pop('uv0'));p=p[:len(t)];a,b=np.array(c['truc'],float);L=np.linalg.norm(b-a);d=(b-a)/L;h2=c['nua']
    M=np.c_[t[:,0]*L,(1-t[:,1])*2*h2-h2,np.ones(len(p))];S,*_=np.linalg.lstsq(M,p,rcond=None);dr=S[0]/np.linalg.norm(S[0]);wd=S[1]-dr*(S[1]@dr);wd/=np.linalg.norm(wd);tay=S[2]+S[0]*c['cam'];i=D['prop']['bone']
    ng=c.get('nga',0);td=np.array([d[0],-d[1],np.tan(np.radians(ng))]);td/=np.linalg.norm(td);tw=np.array([-d[1],-d[0],0.]);tw-=td*(tw@td);tw/=np.linalg.norm(tw)
    r=np.c_[td,tw,np.cross(td,tw)]@np.c_[dr,wd,np.cross(dr,wd)].T;D['prop']['stand']=dict(q=[round(float(x),4) for x in Ro.from_matrix(R[i].T@r).as_quat()],c=np.round(tay,4).tolist());print('vũ khí nắm tại',np.round(tay,3))
json.dump(D,open(hj,'w'),separators=(',',':'));print('DUNG',hj,'y',round(y,3))
