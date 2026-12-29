. "$(dirname "${BASH_SOURCE[0]}")/moi-truong.sh"
# chup2.sh IDX... : dựng một lần, chụp tối đa hai người cùng lúc
(cd $GOC/game && node tools/build.mjs); S="$S"
export S; printf '%s\n' "$@" | xargs -P2 -I{} bash -c 'node $S/soi.mjs $S/soi {} & node $S/nv.mjs $S/ra {}; wait'
cd $S; $PYC ghep.py
