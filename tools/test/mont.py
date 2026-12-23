import sys
from PIL import Image
ns=sys.argv[2:];W=Image.new('RGB',(1600,375*((len(ns)+1)//2)))
for i,n in enumerate(ns):
    im=Image.open(f'/home/user/tools/s_{n}.jpg');im.thumbnail((800,375));W.paste(im,((i%2)*800,(i//2)*375))
W.save(sys.argv[1],quality=88)
