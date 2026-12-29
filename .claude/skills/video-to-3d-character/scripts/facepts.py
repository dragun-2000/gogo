# facepts.py PICTURE OUT.npz : 478 face points (pixels, depth in pixels) + triangles
import sys,numpy as np
from PIL import Image
import mediapipe as mp
from pathlib import Path
from mediapipe.tasks import python as T; from mediapipe.tasks.python import vision as v
L=v.FaceLandmarker.create_from_options(v.FaceLandmarkerOptions(base_options=T.BaseOptions(model_asset_buffer=(Path(__import__('os').environ.get('V3D_HOME',Path.home()/'video-to-3d'))/'models/face_landmarker.task').read_bytes()),num_faces=1))
i=Image.open(sys.argv[1]).convert('RGB'); r=L.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.array(i)))
if not r.face_landmarks: sys.exit('no face')
p=np.array([[q.x*i.width,q.y*i.height,q.z*i.width] for q in r.face_landmarks[0]]); c=v.FaceLandmarksConnections.FACE_LANDMARKS_TESSELATION; e=np.array([[x.start,x.end] for x in c]); t=e.reshape(-1,3,2); ok=(t[:,0,1]==t[:,1,0])&(t[:,1,1]==t[:,2,0]); print('points',p.shape,'triangles',len(t),'consistent',ok.mean(),'box',p[:,:2].min(0).round(),p[:,:2].max(0).round(),'depth range',np.ptp(p[:,2]).round(1),'nose tip',p[1].round(1),'chin',p[152].round(1))
np.savez(sys.argv[2],p=p,t=t[:,:,0])
