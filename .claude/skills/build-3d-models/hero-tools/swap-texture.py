"""swap-texture.py T ID : chỉ thay ảnh màu trong tệp anh hùng của game (khối, xương giữ nguyên)"""
import sys,json,io,base64
from PIL import Image
t,i=sys.argv[1:3];im=Image.open(f'n-{t}/mau.png').convert('RGB').resize((1536,1536),Image.LANCZOS);f=io.BytesIO();im.save(f,'WEBP',quality=84,method=6)
for p in(i+'.json',__import__('os').environ['GOC']+'/game/src/models/heroes/'+i+'.json'):
    D=json.load(open(p));D['img']='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode();json.dump(D,open(p,'w'),separators=(',',':'))
print('THAY',i,len(f.getvalue())//1024,'KB')
