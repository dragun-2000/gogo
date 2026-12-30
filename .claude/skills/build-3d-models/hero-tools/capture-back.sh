. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# capture-back.sh IDX,IDX [IDX,IDX]: dựng rồi chụp lưng, hai trình duyệt song song
S="$S"; (cd $GOC/game && node tools/build.mjs >/dev/null); for a in "$@"; do node $S/capture-back.mjs $S/soi $a & done; wait
