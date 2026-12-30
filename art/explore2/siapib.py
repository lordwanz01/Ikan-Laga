import numpy as np,glob,json,os
from PIL import Image,ImageDraw,ImageFont
D='/home/claude/ikanbaru/art/explore2/';os.makedirs(D+'potong',exist_ok=True);LEFT={7,11,13,18,19,22,26,28,36,37,39,43,44,45,46,47,48,56,60,61}
L=json.load(open(D+'senarai.json'));f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],22);W,H=250,235;S=Image.new('RGB',(W*8,H*8),(12,70,78));d=ImageDraw.Draw(S);bad=[]
for i in range(1,63):
    im=Image.open('ib/%03d.png'%i);im.save(D+'potong/%03d.webp'%i,quality=90,method=6);L[i-1]['kotak']=[0,0,*im.size,i not in LEFT]
    a=np.array(im).astype(int);p=((np.minimum(a[...,0],a[...,2])-a[...,1]>120)&(a[...,3]>60)).sum()/(a[...,3]>60).sum()*100
    if p>.05:bad.append((i,round(p,2)))
    im.thumbnail((W-14,H-14));x,y=(i-1)%8*W,(i-1)//8*H;S.paste(im,(x+(W-im.width)//2,y+(H-im.height)//2),im);d.text((x+7,y+5),str(i),font=f,fill=(255,226,122),stroke_width=2,stroke_fill=(0,0,0))
json.dump(L,open(D+'senarai.json','w'),indent=0);S.save('siap/62 ikan baru.png');print('magenta tinggal',bad)
