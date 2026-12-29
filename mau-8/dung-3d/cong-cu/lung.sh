# lung.sh IDX,IDX [IDX,IDX]: dựng rồi chụp lưng, hai trình duyệt song song
S=C:/Users/TEN-MAY/AppData/Local/Temp/claude/s/955970268421/scratchpad; (cd /c/gogo/game && node tools/build.mjs >/dev/null); for a in "$@"; do node $S/lung.mjs $S/soi $a & done; wait
