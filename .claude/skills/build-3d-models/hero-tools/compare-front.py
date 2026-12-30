import sys
from PIL import Image
# compare-front.py RA cỡ id...: mẫu | trong game phía trước, cùng cỡ
I=sys.argv[3:];ra=sys.argv[1];n=int(sys.argv[2]);H=1000
R=[]
for i in I:
    a=Image.open(f'soi/so-{i}.jpg');w0=a.width-1920;m=a.crop((0,0,620,800));t=a.crop((620,0,1100,800));o=Image.new('RGB',(620+480,800));o.paste(m,(0,0));o.paste(t,(620,0));R.append(o)
W=1100;o=Image.new('RGB',(W*n,800*((len(R)+n-1)//n)))
for k,r in enumerate(R):o.paste(r,(k%n*W,k//n*800))
o.save(ra,quality=90)
