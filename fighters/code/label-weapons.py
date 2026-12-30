# python label-weapons.py THU_MUC_ANH_CHUP THU_MUC_RA : thêm tên lên hai bảng vũ khí
import sys
EN={'canh-sat':'police','ke-trom':'thief'} # tên tệp ảnh ra
from PIL import Image,ImageDraw,ImageFont
A,R=sys.argv[1:3]
F=lambda s,b=1:ImageFont.truetype('C:/Windows/Fonts/'+('arialbd.ttf' if b else 'arial.ttf'),s)
B={'canh-sat':('CẢNH SÁT','#4d9bff',[((1900,640),'lm','LÔI PHONG','Súng trường giảm thanh'),((800,1650),'mm','THẦN ƯNG','Súng lục có đèn'),((1840,1650),'mm','SẤM CHỚP','Lựu đạn choáng')]),
 'ke-trom':('TRỘM','#ff7a2e',[((1900,640),'lm','HẮC HỔ','Súng trường băng trống'),((800,1650),'mm','KIM XÀ','Súng lục mạ vàng'),((1840,1650),'mm','TỬ THẦN 13','Bom hẹn giờ')])}
for n,(t,m,D) in B.items():
    o=Image.open(f'{A}/sung-{n}.png').convert('RGB');W=o.width/2600;d=ImageDraw.Draw(o);k=lambda v:int(v*W)
    d.rectangle((k(70),k(70),k(84),k(150)),fill=m);d.text((k(112),k(110)),'VŨ KHÍ '+t,font=F(k(72)),fill='#fff',anchor='lm')
    for (x,y),a,p,q in D:
        d.text((k(x),k(y)),p,font=F(k(60)),fill='#fff',anchor=a);d.text((k(x),k(y+58)),q,font=F(k(36),0),fill='#c9d0dc',anchor=a);w=d.textlength(p,font=F(k(60)))
        x0=k(x) if a=='lm' else k(x)-w/2;d.rectangle((x0,k(y-52),x0+k(70),k(y-46)),fill=m)
    o.save(f'{R}/{EN[n]}-weapons.png')
