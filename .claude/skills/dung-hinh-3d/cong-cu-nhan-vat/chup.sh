. "$(dirname "${BASH_SOURCE[0]}")/moi-truong.sh"
(cd $GOC/game && node tools/build.mjs); S="$S"; for i in "$@"; do node $S/soi.mjs $S/soi $i & node $S/nv.mjs $S/ra $i; wait; done; cd $S; $PYC ghep.py
