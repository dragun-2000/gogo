. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
# build-hero.sh TEN(tắt) ID LUOI NAN ANH VE LUNG0: phủ màu -> gắn xương -> đóng gói -> món rời -> chép vào game
P=$PYC; $P paint.py $3 $4 $5 $6 $7 n-$1 ${8:-1.72} to-$1.json; [ -f khien-$1.json ] && $P split-shield.py $1; $P fit-joints.py $4 $5 n-$1 khop-$1.json > khop-$1.log 2>&1; bash rig.sh $1 | head -1
$BLD -b -P $GOC/game/tools/hero/pack-hero.py -- c-$1/character.blend $2.json --faces 16000 --tex 1536 2>&1 | grep -E "PACK|Error"
$P loose-parts.py $2.json n-$1/khung.json mon-$1.json | tail -n +2 && $PYC stand-pose.py $2.json n-$1 mon-$1.json && cp $2.json $GOC/game/src/models/heroes/
