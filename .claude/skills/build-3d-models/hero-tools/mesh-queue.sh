. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
export PYTHONUTF8=1
for t in st lq tg ac ll nh hd; do [ -f $t-khoi.glb ] || $PYV $CCNV/../tools/make-mesh.py $t-nguoi.png $t-khoi --steps 25 --cfg 7 --seed 7 > $t-khoi.log 2>&1; echo "$t $(tail -1 $t-khoi.log)"; done
