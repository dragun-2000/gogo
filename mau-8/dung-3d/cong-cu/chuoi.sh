export PYTHONUTF8=1; P=~/video-to-3d/venv/Scripts/python.exe
for t in st lq tg ac ll nh hd; do until grep -q XONG $t-khoi.log 2>/dev/null; do sleep 5; done; sleep 1; [ -f $t-luoi.glb ] || bash nan1.sh $t
$P nen-lung.py $t-nan.glb $t-nguoi.png $t-lung0 vung-$t.json; $P -c "from PIL import Image;a=Image.open('$t-lung0.png').crop((122,0,970,1240));a.save('ve/goc-$t.png')"; done
~/video-to-3d/venv-draw/Scripts/python.exe ~/video-to-3d/draw.py ve all --prompts ve/lenh7.json --style "back view, full body, painted fantasy game character art, clean cloth folds, crisp details, even light" --neg "face, front view, eyes, extra limbs, multiple people, text, watermark, blurry, lowres, weapon, nudity, shadow"
