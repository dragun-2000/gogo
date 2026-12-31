# Đổi độ sâu (mét) của frame.mjs thành ảnh gần, xa cho picture.py; kèm mặt nạ trời để cho mây trôi.
#   python tools/film/depth.py THƯ_MỤC_CỦA_FRAME cảnh=tên_tranh [cảnh=tên_tranh ...]      (cần numpy, opencv)
import os
import sys
import cv2
import numpy as np

S, O = sys.argv[1] + '/', os.path.dirname(os.path.abspath(__file__)) + '/pictures/'
for a in sys.argv[2:]:
    n,ra=a.split('=');d=cv2.imread(S+n+'-sau.png').astype(np.float32);v=2**((d[...,2]*256+d[...,1])/65535*15);troi=v>30000
    g=1/v;lo,hi=0,np.percentile(g,97);g=np.clip(g/hi,0,1)
    g=cv2.GaussianBlur(cv2.dilate(g.astype(np.float32),np.ones((5,5))),(0,0),2.5)
    cv2.imencode('.webp',(g*255).astype(np.uint8),[64,90])[1].tofile(O+ra+'-depth.webp')
    t=cv2.GaussianBlur(cv2.erode(troi.astype(np.uint8),np.ones((9,9))).astype(np.float32),(0,0),6)
    cv2.imencode('.webp',(t*255).astype(np.uint8),[64,85])[1].tofile(O+ra+'-sky.webp')
