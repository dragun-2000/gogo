. "$(dirname "${BASH_SOURCE[0]}")/moi-truong.sh"
# lung.sh IDX,IDX [IDX,IDX]: dựng rồi chụp lưng, hai trình duyệt song song
S="$S"; (cd $GOC/game && node tools/build.mjs >/dev/null); for a in "$@"; do node $S/lung.mjs $S/soi $a & done; wait
