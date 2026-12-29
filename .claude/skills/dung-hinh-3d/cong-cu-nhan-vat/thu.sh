. "$(dirname "${BASH_SOURCE[0]}")/moi-truong.sh"
(cd $GOC/game && node tools/build.mjs); S="$S"; node $S/soi.mjs $S/soi $1 & node $S/nv.mjs $S/ra $1; wait; cd $S; $PYC ghep.py
