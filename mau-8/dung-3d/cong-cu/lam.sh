# lam.sh TEN(tắt) ID LUOI NAN ANH VE LUNG0: phủ màu -> gắn xương -> đóng gói -> món rời -> chép vào game
P=~/video-to-3d/venv/Scripts/python.exe; $P phu2.py $3 $4 $5 $6 $7 n-$1 ${8:-1.72} to-$1.json; [ -f khien-$1.json ] && $P tach-khien.py $1; $P khop-xuong.py $4 $5 n-$1 khop-$1.json > khop-$1.log 2>&1; bash gan.sh $1 | head -1
~/video-to-3d/tools/blender-4.5.18-windows-x64/blender.exe -b -P C:/gogo/game/tools/hero/pack-hero.py -- c-$1/character.blend $2.json --faces 16000 --tex 1536 2>&1 | grep -E "PACK|Error"
$P mon-roi.py $2.json n-$1/khung.json mon-$1.json | tail -n +2 && ~/video-to-3d/venv/Scripts/python.exe dung.py $2.json n-$1 mon-$1.json && cp $2.json /c/gogo/game/src/models/heroes/
