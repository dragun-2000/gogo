# Cắt 8 nhân vật từ ảnh mẫu, phóng 3 lần
from PIL import Image,ImageFilter
D='art-source/mau-8/';im=Image.open(D+'anh-mau.webp').convert('RGB')
O={'lac-long-quan':(22,165,320,548),'trung-trac':(312,178,604,548),'son-tinh':(637,182,904,548),'thanh-giong':(938,190,1200,548),'au-co':(28,705,320,1082),'le-loi':(312,700,606,1082),'nguyen-hue':(612,700,914,1082),'hung-dao':(940,700,1202,1082)}
S=Image.new('RGB',(2400,1640),'#222')
for i,(k,b) in enumerate(O.items()):
    c=im.crop(b);c=c.resize((c.width*3,c.height*3),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,60,2));c.save(D+f'cat/{k}.png')
    t=c.copy();t.thumbnail((600,820));S.paste(t,(i%4*600,i//4*820))
S.save('C:/Users/TEN-MAY/AppData/Local/Temp/claude/s/904096824985/scratchpad/tk/cat8.png')
