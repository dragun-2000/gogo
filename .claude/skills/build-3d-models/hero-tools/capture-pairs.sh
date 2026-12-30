. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# capture-pairs.sh IDX... : dựng một lần, chụp tối đa hai người cùng lúc
(cd $GOC/game && node tools/build.mjs); S="$S"
export S; printf '%s\n' "$@" | xargs -P2 -I{} bash -c 'node $S/preview.mjs $S/soi {} & node $S/capture-hero.mjs $S/ra {}; wait'
cd $S; $PYC make-sheets.py
