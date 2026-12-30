# Tách nền 8 nhân vật bằng ISNet có sẵn trong nhan-vat-3d
import numpy as np,onnxruntime as ort,cv2
from PIL import Image
D='art-source/mau-8/';so=ort.SessionOptions();so.intra_op_num_threads=4
s=ort.InferenceSession('nhan-vat-3d/cong_cu/models/u2net/isnet-general-use.onnx',so,providers=['CPUExecutionProvider']);n=s.get_inputs()[0].name
T=['lac-long-quan','trung-trac','son-tinh','thanh-giong','au-co','le-loi','nguyen-hue','hung-dao']
S=Image.new('RGB',(2400,1640),(205,205,205))
for i,k in enumerate(T):
    im=Image.open(D+f'cat/{k}.png').convert('RGB');a=np.asarray(im.resize((1024,1024),Image.LANCZOS),np.float32)/255
    m=s.run(None,{n:(a-.5).transpose(2,0,1)[None]})[0][0,0];m=(m-m.min())/(m.max()-m.min())
    m=cv2.resize(m,im.size,interpolation=cv2.INTER_CUBIC);m=np.clip((m-.15)/.7,0,1)
    q,l,st,_=cv2.connectedComponentsWithStats((m>.3).astype(np.uint8));b=1+st[1:,4].argmax();keep=np.isin(l,[j for j in range(1,q) if st[j,4]>st[b,4]*.004]);m*=cv2.dilate(keep.astype(np.uint8),np.ones((7,7)))
    o=im.convert('RGBA');o.putalpha(Image.fromarray((m*255).astype(np.uint8)))
    W=Image.new('RGBA',(1100,1240),(0,0,0,0));W.paste(o,((1100-o.width)//2,(1240-o.height)//2));W.save(D+f'{k}.png')
    t=W.resize((600,676));S.paste(t,(i%4*600,i//4*820+70),t)
S.save('C:/Users/TEN-MAY/AppData/Local/Temp/claude/s/904096824985/scratchpad/tk/tach8.png')
