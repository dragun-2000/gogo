import sys
from PIL import Image
O,h=sys.argv[1],900;a=[Image.open('../dung-3d/trung-trac/tt-nguoi.png').convert('RGB').crop((90,40,1010,1190))] if sys.argv[3]=='1' else []
for n in sys.argv[2].split(','):
    i=Image.open(f'{O}/{n}.png').convert('RGBA');b=Image.new('RGBA',i.size,(120,112,112,255));b.alpha_composite(i);a.append(b.convert('RGB'))
a=[i.resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in a];o=Image.new('RGB',(sum(i.width for i in a),h));x=0
for i in a:o.paste(i,(x,0));x+=i.width
o.save(sys.argv[4],quality=93)
