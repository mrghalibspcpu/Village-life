"""copy finished packs + skins into the game"""
import shutil,os;from PIL import Image
T='/home/user/tools/';G=os.path.dirname(os.path.abspath(__file__))+'/../game/assets/';os.makedirs(G+'models',exist_ok=True)
for n in('humans','animals','props','buildings','trees'):
    for e in('.bin','.json'):shutil.copy(T+'out_'+n+e,G+'models/'+n+e)
for f in os.listdir(T+'skins'):Image.open(T+'skins/'+f).resize((512,512),Image.LANCZOS).save(G+'tex/skin_'+f[:-4]+'.jpg',quality=88)
