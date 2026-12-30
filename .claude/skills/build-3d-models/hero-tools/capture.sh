. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
(cd $GOC/game && node tools/build.mjs); S="$S"; for i in "$@"; do node $S/preview.mjs $S/soi $i & node $S/capture-hero.mjs $S/ra $i; wait; done; cd $S; $PYC make-sheets.py
