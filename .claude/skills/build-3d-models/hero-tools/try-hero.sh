. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
(cd $GOC/game && node tools/build.mjs); S="$S"; node $S/preview.mjs $S/soi $1 & node $S/capture-hero.mjs $S/ra $1; wait; cd $S; $PYC make-sheets.py
