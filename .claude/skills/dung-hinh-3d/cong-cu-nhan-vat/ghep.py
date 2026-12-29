import sys;from PIL import Image
T=Image.new('RGB',(2400,880));[T.paste(Image.open(f'_a{i}.png').convert('RGB'),(i*480,0)) for i in range(5)];T.save(sys.argv[1]+'-than.png')
T=Image.new('RGB',(1800,600));[T.paste(Image.open(f'_b{i}.png').convert('RGB'),(i*600,0)) for i in range(3)];T.save(sys.argv[1]+'-mat.png')
