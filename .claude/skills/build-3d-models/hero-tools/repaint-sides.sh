. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# repaint-sides.sh T ID CAO VIEN : phủ màu lại với lưng + hai hông, không gắn xương lại (dùng xương đã có)
export PYTHONUTF8=1 VIEN=$4 BEN=ve/ben-$1 BENTU=${5:-.5}; P=$PYC
$P paint.py $1-luoi.glb $1-nan.glb $1-nguoi.png ve/$1_s7.png $1-lung0.npz n-$1 $3 to-$1.json && { [ -f khien-$1.json ] && $P split-shield.py $1; $P swap-texture.py $1 $2; }
