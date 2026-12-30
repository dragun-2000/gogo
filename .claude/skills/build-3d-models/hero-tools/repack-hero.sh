. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# repack-hero.sh T ID : gắn xương -> đóng gói -> món rời -> chép vào game (không nướng lại màu)
export PYTHONUTF8=1; $BLD -b -P $GOC/game/tools/hero/pack-hero.py -- c-$1/character.blend $2.json --faces 16000 --tex 1536 2>&1 | grep -E "PACK|Error"; $PYC loose-parts.py $2.json n-$1/khung.json mon-$1.json 2>&1 | tail -n +2 && $PYC stand-pose.py $2.json n-$1 mon-$1.json && cp $2.json $GOC/game/src/models/heroes/
