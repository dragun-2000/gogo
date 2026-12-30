. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# shape-hero.sh TEN: khớp máy ảnh, nắn theo ảnh, rút lưới, chụp soi
export PYTHONUTF8=1; P=$PYC; B=$BLD; t=$1; mkdir -p soi-$t; S=$PWD
G=$($P -c "import json;print(','.join(map(str,json.load(open('dau7.json'))['$t']+[4])))"); [ -f sua-$t.json ] || echo '{}' > sua-$t.json
[ -f $t-khop.png.npy ] || $P fit-camera.py $t-khoi.glb $t-nguoi.png $t-khop.png; $P shape-to-image.py $t-khoi.glb $t-nguoi.png $t-khop.png.npy $t-mat.npz $t-nan.glb $G sua-$t.json
$B -b -P decimate.py -- $t-nan.glb $t-luoi.glb 16000 2>&1 | grep -E "MAT|Error"
cd soi-$t; $B -b -P ../clay.py -- ../$t-luoi.glb x > /dev/null 2>&1; $P ../make-sheets.py ../$t-tran
