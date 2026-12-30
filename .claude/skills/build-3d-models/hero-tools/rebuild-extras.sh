. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# rebuild-extras.sh IDX,IDX IDX,IDX : dựng lại món rời của những người này (hai luồng), chụp lưng, ghép ảnh
T=(tt st lq tg ac ll nh hd); N=(trung-trac son-tinh lac-long-quan thanh-giong au-co le-loi nguyen-hue hung-dao); cd $S/tsg
for g in "$@"; do (for i in ${g//,/ }; do bash repack-hero.sh ${T[$i]} ${N[$i]} > mr-${T[$i]}.log 2>&1; $PYC swap-texture.py ${T[$i]} ${N[$i]} >> mr-${T[$i]}.log 2>&1; grep -HE "Error|bỏ|ép váy" mr-${T[$i]}.log; done)& done; wait
cd ..; bash capture-back.sh "$@"; $PYC - "$@" <<'P'
import sys;from PIL import Image
N='trung-trac son-tinh lac-long-quan thanh-giong au-co le-loi nguyen-hue hung-dao'.split();n=[N[int(i)] for a in sys.argv[1:] for i in a.split(',')]
for k in range(0,len(n),2):
    o=Image.new('RGB',(2400,1800));[o.paste(Image.open(f'soi/lung-{x}.jpg'),(0,j*900)) for j,x in enumerate(n[k:k+2])];o.save(f'soi/L{k//2}.jpg',quality=90)
P
