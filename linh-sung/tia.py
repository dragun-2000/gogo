from PIL import Image,ImageDraw
import numpy as np,cv2
s=lambda L:[(int(x*1.5),int(y*1.5)) for x,y in L]
im=Image.open('khoi/voi.png');d=ImageDraw.Draw(im);d.polygon(s([(338,20),(600,20),(600,132),(560,124),(500,113),(440,112),(405,104),(372,98),(338,100)]),fill=(0,0,0,0));im.save('khoi/voi.png')
im=Image.open('khoi/hac.png');d=ImageDraw.Draw(im);d.rectangle(s([(290,461),(480,590)])[0]+s([(480,590)])[0],fill=(0,0,0,0));im.save('khoi/hac.png')
A=np.array(Image.open('khoi/rua.png'));H,W=A.shape[:2]
mai=s([(147,310),(185,245),(242,196),(312,170),(380,160),(430,163),(482,180),(527,218),(420,300),(250,330)])
M=np.zeros((H,W),np.uint8);cv2.fillPoly(M,[np.array(mai)],1);T=np.zeros((H,W),np.uint8);cv2.fillPoly(T,[np.array(s([(205,40),(560,40),(560,130),(527,216),(480,214),(440,205),(395,178),(330,172),(300,200),(262,205),(225,215),(205,200)]))],1)
A[(T>0)&(M==0),3]=0;v=((T>0)&(M>0)).astype(np.uint8);v=cv2.dilate(v,np.ones((9,9)))*(M>0);A[v>0,3]=255;A[...,:3]=cv2.inpaint(A[...,:3].copy(),v,9,cv2.INPAINT_TELEA)
Image.fromarray(A).save('khoi/rua.png')
o=Image.new('RGB',(2304,597),(255,0,255))
for k,t in enumerate(['voi','hac','rua']):q=Image.open(f'khoi/{t}.png').resize((768,597));o.paste(q,(768*k,0),q)
o.save('xem.png')
