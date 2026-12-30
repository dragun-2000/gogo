"""split-shield.py T : cắt khiên khỏi khối đã phủ màu trước khi gắn xương (khien-T.json: đa giác trên ảnh T-nguoi.png + khoảng sâu).
Ghi n-T/khien.npz; loose-parts.py gắn lại, dính cứng vào cẳng tay."""
import sys,json,os,numpy as np,trimesh,cv2
t=sys.argv[1];c=json.load(open(f'khien-{t}.json'));K=json.load(open(f'n-{t}/khung.json'));g=trimesh.load(f'n-{t}/model.glb',process=False,force='mesh')
V=np.asarray(g.vertices);F=np.asarray(g.faces);uv=np.asarray(g.visual.uv);k=K['k']/K['s'];px=V[:,0]/k+K['tx'];py=K['ty']-(V[:,1]/K['k']+K['y0'])*K['s'];print('ảnh x',px.min().round(),px.max().round(),'y',py.min().round(),py.max().round(),'z',V[:,2].min().round(2),V[:,2].max().round(2))
m=np.zeros((1240,1100),np.uint8);cv2.fillPoly(m,[np.array(c['hinh'],np.int32)],1);tr=m[py.astype(int).clip(0,1239),px.astype(int).clip(0,1099)]>0;tr&=(V[:,2]>c['z'][0])&(V[:,2]<c['z'][1])
f=tr[F].sum(1)>=2;_,r=np.unique(np.round(V,5),axis=0,return_inverse=True);r=r.ravel()
import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
def manh(sel):
    q=r[F[sel]];n=r.max()+1;G=sp.coo_matrix((np.ones(len(q)*2),(np.r_[q[:,0],q[:,1]],np.r_[q[:,1],q[:,2]])),(n,n));l=cc(G,False)[1][q[:,0]];return np.flatnonzero(sel),l,np.bincount(l)
i,l,s=manh(~f);nho=i[s[l]<c.get('nho',250)];xx=px[F].mean(1);nho=nho[xx[nho]>c.get('x_nho',700)];f[nho]=True      # mảnh vụn còn sót cạnh khiên
i,l,s=manh(f);print('khiên',f.sum(),'mặt, mảnh lớn',sorted(s[s>0])[-6:]);ro=i[s[l]<c.get('bo',40)]
u,inv=np.unique(F[np.setdiff1d(np.flatnonzero(f),ro)],return_inverse=True);np.savez(f'n-{t}/khien.npz',V=V[u],uv=uv[u],F=inv.reshape(-1,3),N=np.asarray(g.vertex_normals)[u])
g.update_faces(~f);g.remove_unreferenced_vertices();g.export(f'n-{t}/model.glb');print('thân còn',len(g.faces))
