"""align-closed-mesh.py T: khối kín T-nan.glb về đúng khung của model.glb (trục Blender) để tính trọng số xương"""
import sys,json,numpy as np,trimesh
t=sys.argv[1];K=json.load(open(f'n-{t}/khung.json'));g=trimesh.load(f'{t}-nan.glb',process=False,force='mesh');V=np.asarray(g.vertices);k=K['k'];V=np.c_[V[:,0],-V[:,2],V[:,1]-K['y0']]*k
m=trimesh.load(f'n-{t}/model.glb',process=False,force='mesh').bounds;print('kín',g.is_watertight,len(V),V.min(0).round(2),V.max(0).round(2),'model',m.round(2).tolist());np.savez(f'n-{t}/kin.npz',V=V,F=np.asarray(g.faces))
