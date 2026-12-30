"""Đo khớp xương: 2D từ ảnh, chiều sâu lấy giữa thân của khối. fit-joints.py NAN.glb ANH.png RA_THU_MUC [SUA.json]"""
import sys,json,numpy as np,trimesh,mediapipe as mp
from pathlib import Path
from PIL import Image
from mediapipe.tasks import python as T;from mediapipe.tasks.python import vision as v
nn,anh,ra=sys.argv[1:4];im=Image.open(anh).convert('RGBA');b=Image.new('RGB',im.size,(200,200,200));b.paste(im,(0,0),im)
L=v.PoseLandmarker.create_from_options(v.PoseLandmarkerOptions(base_options=T.BaseOptions(model_asset_buffer=(Path.home()/'video-to-3d/models/pose_landmarker_heavy.task').read_bytes())))
R=L.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.array(b))).pose_landmarks[0];q=np.array([[p.x*im.width,p.y*im.height] for p in R])
s,tx,ty,k=np.load(nn[:-4]+'.npz')['k'];V=np.array(trimesh.load(nn,force='mesh',process=False).vertices);p=np.stack([tx+s*V[:,0]/(1-k*V[:,2]),ty-s*V[:,1]/(1-k*V[:,2])],1);G=json.load(open(ra+'/khung.json'));SUA=json.load(open(sys.argv[4])) if len(sys.argv)>4 else {}
J=np.zeros((33,3))
for i in range(33):
    a=str(i);q[i]=SUA[a][:2] if a in SUA and SUA[a][0] is not None else q[i];d=np.hypot(*(p-q[i]).T);z=V[d<max(6,np.sort(d)[40]),2];zz=(np.percentile(z,3)+np.percentile(z,97))/2
    if a in SUA and len(SUA[a])>2:zz=SUA[a][2]
    J[i]=[(q[i,0]-tx)/s*(1-k*zz),(ty-q[i,1])/s*(1-k*zz),zz]
    if i in(0,7,8,11,12,13,14,15,16,17,18,19,20,23,24,25,26,27,28,29,30,31,32):print(i,q[i].round().astype(int).tolist(),'z',round(zz,3),'từ',z.min().round(2),z.max().round(2))
O=np.c_[J[:,0],-J[:,2],J[:,1]-G['y0']]*G['k'];json.dump(dict(joints=O.tolist()),open(ra+'/joints.json','w'))
