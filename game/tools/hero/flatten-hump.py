"""Ép phẳng cục gù sau lưng Hưng Đạo (khối đoán sai từ mảng tóc và áo choàng). Chạy một lần trên m-hung-dao, trước render-back.py."""
import numpy as np,trimesh,json
D='m-hung-dao/';z=dict(np.load(D+'work.npz'));Z=[.70,.80,.95,1.1,1.2,1.3,1.38];L=[.3,.09,.06,.04,0,-.09,.1];K=.08
def ep(y,h):
    l=np.interp(h,Z,L);l=np.where((h<.70)|(h>1.38),9,l);g=y>l;return np.where(g,l+(y-l)*K,y),g
p,n=z['pos'],z['nrm'];p[:,1],g=ep(p[:,1],p[:,2]);n[g]*=[K,1,K];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;np.savez(D+'work.npz',**z)
m=trimesh.load(D+'model.glb',force='mesh',process=False);V=np.array(m.vertices);y,g=ep(-V[:,2],V[:,1]);V[:,2]=-y;print('đỉnh bị ép',g.sum())
trimesh.Trimesh(V,np.array(m.faces),process=False,visual=m.visual).export(D+'model.glb')
J=np.array(json.load(open(D+'joints.json'))['joints']);print({k:J[i].round(2).tolist() for k,i in dict(Lsh=11,Rsh=12,Lel=13,Rel=14,Lhip=23,Rhip=24,Lkn=25,Rkn=26).items()})
