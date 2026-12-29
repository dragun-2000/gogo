. "$(dirname "${BASH_SOURCE[0]}")/moi-truong.sh"
# ben2.sh T ID CAO VIEN : phủ màu lại với lưng + hai hông, không gắn xương lại (dùng xương đã có)
export PYTHONUTF8=1 VIEN=$4 BEN=ve/ben-$1 BENTU=${5:-.5}; P=$PYC
$P phu2.py $1-luoi.glb $1-nan.glb $1-nguoi.png ve/$1_s7.png $1-lung0.npz n-$1 $3 to-$1.json && { [ -f khien-$1.json ] && $P tach-khien.py $1; $P thay-mau.py $1 $2; }
