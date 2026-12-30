"""Gắn xương và đóng gói: pack.py TEN [chất lượng webp]. xuong: [tên, cha, gốc, ngọn, bán kính, {điều kiện}] trong config.json, đơn vị mét, x tới y lên z phải."""
import sys,json,io,struct,numpy as np
from PIL import Image,ImageFilter
T=sys.argv[1];ql=int(sys.argv[2]) if len(sys.argv)>2 else 82;C=json.load(open('config.json',encoding='utf8'))[T];z=np.load(f'khoi/{T}-luoi.npz');P,N,U,F=z['P'],z['N'],z['U'],z['F'];X=C['xuong'];L=[]
for ten,cha,a,b,r,*k in X:
    k=k[0] if k else {};a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((P-a)@d)/max(d@d,1e-9),0,1);e=np.linalg.norm(P-a-t[:,None]*d,axis=1)/r;w=1/(e+.05)**C.get('mu',5)
    if 'z' in k:w=w*np.clip(P[:,2]*k['z']/.05+.5,0,1)
    if 'duoi' in k:w=w*np.clip((k['duoi']-P[:,1])/k.get('em',.12)+.5,0,1)
    if 'x' in k:w=w*np.clip((P[:,0]-k['x'][0])/.08+.5,0,1)*np.clip((k['x'][1]-P[:,0])/.08+.5,0,1)
    L.append(w)
W=np.stack(L,1);W=np.pad(W,((0,0),(0,max(0,4-W.shape[1]))));W[W.sum(1)<=0,0]=1;i=np.argsort(-W,1,kind='stable')[:,:4];w=np.take_along_axis(W,i,1);w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1)
i=np.minimum(i,len(X)-1);im=Image.fromarray(z['img']);b=io.BytesIO();im.save(b,'WEBP',quality=ql,method=6);im=b.getvalue();un=np.abs(P).max()/32000
f=F.astype(np.uint16);assert len(P)<65536
ks=[f.tobytes(),np.round(P/un).astype('<i2').tobytes(),np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes(),np.round(N*127).astype('i1').tobytes(),i.astype('u1').tobytes(),w.astype('u1').tobytes(),im]
of=[];B=b''
for k in ks:B+=b'\0'*(-len(B)%4);of.append([len(B),len(k)]);B+=k
h=json.dumps(dict(un=float(un),x=[[x[0],[y[0] for y in X].index(x[1]) if x[1] else -1,*[round(v,3) for v in x[2]],round(float(np.arctan2(x[3][0]-x[2][0],x[2][1]-x[3][1])),3)] for x in X],o=of),separators=(',',':')).encode();h+=b' '*(-len(h)%4)
import os;from pathlib import Path;g=os.environ.get('NOI_GOI',str(Path(__file__).resolve().parents[4]/'game/src/models/mounts'))+'/';os.makedirs(g,exist_ok=True);open(g+{'hac':'crane','ho':'tiger','ngua':'horse','phuong':'phoenix','rong':'dragon','rua':'turtle','voi':'elephant'}.get(T,T)+'.model','wb').write(struct.pack('<I',len(h))+h+B);print(T,'nặng',round((8+len(h)+len(B))/1024),'KB, ảnh',round(len(im)/1024),'KB, xương',len(X))
