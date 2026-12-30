# Keeps the owner's new fish pictures, lossless, numbered in the order they came. usage: simpan.py id id ...
import sys,glob,hashlib,json,os
from PIL import Image
D='/home/claude/ikanbaru/art/explore2/';J=D+'senarai.json';L=json.load(open(J)) if os.path.exists(J) else []
for i in sys.argv[1:]:
    im=Image.open(glob.glob('/mnt/user-data/uploads/'+i+'-image.png')[0]).convert('RGB');h=hashlib.sha256(im.tobytes()).hexdigest()[:16]
    d=next((x['n'] for x in L if x['h']==h),None)
    if d:print(i,'sama dengan',d);continue
    n=len(L)+1;im.save(D+'%03d.webp'%n,lossless=True,quality=60,method=4);L.append(dict(n=n,h=h,size=im.size,dari=i))
json.dump(L,open(J,'w'),indent=0);print(len(L))
S=Image.new('RGB',(1500,((len(L)+4)//5)*225))
for k,x in enumerate(L):im=Image.open(D+'%03d.webp'%x['n']);im.thumbnail((298,223));S.paste(im,(k%5*300,k//5*225))
S.save('/home/claude/work/look.png')
