. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# rig.sh TEN: gắn xương, đóng gói (chạy trong thư mục này). Có tệp gan2-TEN thì dùng animate-loose-parts.py (bỏ mảnh rời khi tính trọng số)
S=$PWD; export PYTHONUTF8=1; K=$CCNV/../../video-to-3d-character/scripts; B=$BLD; A="$S/n-$1/model.glb $S/n-$1/joints.json $S/c-$1 run=$S/../tt/clips/run.json idle=$S/../tt/clips/idle.json --in-place --render 5"
if [ -f gan2-$1 ]; then $PYC align-closed-mesh.py $1; $B -b --factory-startup --python-exit-code 1 -P animate-loose-parts.py -- $A > gan-$1.log 2>&1; else $PYC $K/run.py animate $A > gan-$1.log 2>&1; fi; tail -n 3 gan-$1.log | grep DONE
