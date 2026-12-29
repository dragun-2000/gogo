# nan1.sh TEN: khớp máy ảnh, nắn theo ảnh, rút lưới, chụp soi
export PYTHONUTF8=1; P=~/video-to-3d/venv/Scripts/python.exe; B=~/video-to-3d/tools/blender-4.5.18-windows-x64/blender.exe; t=$1; mkdir -p soi-$t; S=$PWD
G=$($P -c "import json;print(','.join(map(str,json.load(open('dau7.json'))['$t']+[4])))"); [ -f sua-$t.json ] || echo '{}' > sua-$t.json
[ -f $t-khop.png.npy ] || $P khop.py $t-khoi.glb $t-nguoi.png $t-khop.png; $P nan.py $t-khoi.glb $t-nguoi.png $t-khop.png.npy $t-mat.npz $t-nan.glb $G sua-$t.json
$B -b -P luoi.py -- $t-nan.glb $t-luoi.glb 16000 2>&1 | grep -E "MAT|Error"
cd soi-$t; $B -b -P ../dat.py -- ../$t-luoi.glb x > /dev/null 2>&1; $P ../ghep.py ../$t-tran
