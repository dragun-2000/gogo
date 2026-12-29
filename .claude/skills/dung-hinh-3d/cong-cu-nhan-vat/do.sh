. "$(dirname "${BASH_SOURCE[0]}")/moi-truong.sh"
# do.sh TEN: đo xương + tờ soi khối
export PYTHONUTF8=1; P=$PYC; t=$1; mkdir -p n-$t; [ -f to-$t.json ]||echo '[]'>to-$t.json; [ -f khop-$t.json ]||echo '{}'>khop-$t.json
$P - $t <<'X'
import sys,json,numpy as np,trimesh
t=sys.argv[1];k=np.load(f'{t}-nan.npz')['k'];V=np.array(trimesh.load(f'{t}-luoi.glb',force='mesh',process=False).vertices);json.dump(dict(k=1.72/np.ptp(V[:,1]),y0=float(V[:,1].min()),s=float(k[0]),tx=float(k[1]),ty=float(k[2]),pc=float(k[3])),open(f'n-{t}/khung.json','w'))
X
$P khop-xuong.py $t-nan.glb $t-nguoi.png n-$t khop-$t.json 2>/dev/null | grep -E "^(0|7|8|11|12|13|14|15|16|23|24|25|26|27|28) "
$P -c "
from PIL import Image
S=Image.new('RGB',(2400,1270));S.paste(Image.open('$t-tran-than.png').resize((1800,660)),(0,0));S.paste(Image.open('$t-tran-mat.png').resize((1800,600)),(0,670));S.paste(Image.open('ve/goc-$t.png').resize((590,863)),(1805,0));S.save('$t-x.png')"
