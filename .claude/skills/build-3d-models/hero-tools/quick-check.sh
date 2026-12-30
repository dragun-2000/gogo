. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# quick-check.sh IDX...: dựng một lần, chụp bốn hướng (hai người cùng lúc), ghép một ảnh soi/N.jpg
S="$S"; (cd $GOC/game && node tools/build.mjs >/dev/null)
printf '%s\n' "$@" | xargs -P3 -I{} node $S/preview.mjs $S/soi {}; cd $S; $PYC make-sheets.py >/dev/null
$PYC - "$@" <<'P'
import sys;from PIL import Image
N='trung-trac son-tinh lac-long-quan thanh-giong au-co le-loi nguyen-hue hung-dao'.split();I=[Image.open(f'soi/so-{N[int(i)]}.jpg') for i in sys.argv[1:]];I=[i.resize((1900,i.height*1900//i.width)) for i in I];o=Image.new('RGB',(1900,sum(i.height for i in I)));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.save('soi/N.jpg')
P
