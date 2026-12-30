. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# publish-hero.sh TEN ID CAO SO LUNG.png : vào game rồi chụp
export PYTHONUTF8=1 VIEN=1; [ -f $2-cu.json ] || cp $GOC/game/src/models/heroes/$2.json $2-cu.json
bash build-hero.sh $1 $2 $1-luoi.glb $1-nan.glb $1-nguoi.png $5 $1-lung0.npz $3; bash try-hero.sh $4
