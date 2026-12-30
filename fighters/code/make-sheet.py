# python make-sheet.py THU_MUC_ANH_CHUP THU_MUC_RA : ghép bốn hướng và cận mặt thành một bảng, có tên
import sys
EN={'canh-sat':'police','ke-trom':'thief'} # tên tệp ảnh ra
from PIL import Image,ImageDraw,ImageFont
A,R=sys.argv[1:3]
F=lambda s:ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',s)
for n,t,m in(('canh-sat','CẢNH SÁT','#3f7dff'),('ke-trom','TRỘM','#ff5a1f')):
    o=Image.new('RGB',(1100*5,1640),'#0d0f13');d=ImageDraw.Draw(o)
    for i,k in enumerate((f'mat-{n}',*(f'xoay-{n}-{j}' for j in range(4)))):o.paste(Image.open(f'{A}/{k}.png').convert('RGB'),(1100*i,140))
    d.rectangle((40,36,54,106),fill=m);d.text((80,72),t,font=F(72),fill='#fff',anchor='lm')
    for i,s in enumerate(('Trước','Chéo','Ngang','Sau')):d.text((1100*(i+1)+550,72),s,font=F(42),fill='#8f98a6',anchor='mm')
    o.resize((4400,1312),3).save(f'{R}/{EN[n]}-sheet.png')
    Image.open(f'{A}/bia-{n}.png').convert('RGB').save(f'{R}/{EN[n]}.png')
Image.open(f'{A}/poster.png').convert('RGB').save(f'{R}/both.png')
