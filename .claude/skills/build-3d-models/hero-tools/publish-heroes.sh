. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# publish-heroes.sh "TEN ID CAO SO LUNG VIEN" ... : nhiều người song song, một lần dựng, chụp hết
export PYTHONUTF8=1; for x in "$@";do set -- $x; [ -f $2-cu.json ] || cp $GOC/game/src/models/heroes/$2.json $2-cu.json; VIEN=$6 bash build-hero.sh $1 $2 $1-luoi.glb $1-nan.glb $1-nguoi.png $5 $1-lung0.npz $3 > lam-$1.log 2>&1 & done; wait; tail -qn 4 lam-*.log | grep -E "Error|PACK" ; echo
