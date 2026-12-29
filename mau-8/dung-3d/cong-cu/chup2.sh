# chup2.sh IDX... : dựng một lần, chụp tối đa hai người cùng lúc
(cd /c/gogo/game && node tools/build.mjs); S=C:/Users/TEN-MAY/AppData/Local/Temp/claude/s/955970268421/scratchpad
export S; printf '%s\n' "$@" | xargs -P2 -I{} bash -c 'node $S/soi.mjs $S/soi {} & node $S/nv.mjs $S/ra {}; wait'
cd $S; ~/video-to-3d/venv/Scripts/python.exe ghep.py
