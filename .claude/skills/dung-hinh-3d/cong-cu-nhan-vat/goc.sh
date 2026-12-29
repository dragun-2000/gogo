. "$(dirname "${BASH_SOURCE[0]}")/moi-truong.sh"
export PYTHONUTF8=1; P=$PYC; $P nen-lung.py $1-nan.glb $1-nguoi.png $1-lung0 vung-$1.json; $P -c "from PIL import Image;a=Image.open('$1-lung0.png').crop((122,0,970,1240));a.save('ve/goc-$1.png')"
