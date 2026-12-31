# Cuts the new fish out of the magenta. Glassy fins get real transparency instead of the pink that shone through.
import numpy as np,sys,json
from PIL import Image
from scipy import ndimage as nd
from multiprocessing import Pool
A='/home/claude/ikanbaru/art/explore2/';M=np.array([255,0,255.])
WIDE={78:110,68:120,15:125,20:90,21:115,22:125,23:125,58:100,40:80} # bluish glass
BODY={78:(80,415,905,690),68:(535,440,1240,665),11:(80,60,1440,1090),14:(500,520,1220,760),15:(480,468,1240,700),17:(560,470,1235,725),20:(470,440,1235,680),21:(440,428,1240,697),22:(30,455,735,692),23:(430,466,1242,737),24:(490,463,1240,708),25:(560,510,1225,768),34:(380,452,1222,712),47:(50,455,822,702),49:(355,443,1208,720),52:(410,480,1205,720)} # the pink here is the fish's own
WHITE={29:(880,735),42:(958,713)} # white gaps between the fins
STR={73:0,74:0,75:0,76:0,77:0,79:0,80:0,81:0,82:0,83:0,84:0,6:.0,13:.0,63:0,64:0,67:0,69:0,70:0,72:0}  # how much of the tint inside the fins is taken away (1 = all); set per fish after looking
def cut(i,info=False):
    C=np.array(Image.open(A+'%03d.webp'%i).convert('RGB')).astype(np.float32);bgc=np.median(np.concatenate([C[:12].reshape(-1,3),C[-12:].reshape(-1,3)]),0)
    m=np.minimum(C[...,0],C[...,2])-C[...,1];top=min(bgc[0],bgc[2])-bgc[1]
    a0=np.clip((top-8-m)/(top-70),0,1);l,n=nd.label(a0>.35);z=nd.sum(a0>.35,l,range(1,n+1));fish=l==1+int(np.argmax(z));near=nd.binary_dilation(fish,iterations=3)
    bg=~fish;d=nd.distance_transform_edt(fish)
    # edge pixels: how much is fish, judged from the colour a little further in
    inner=d>4;ix=nd.distance_transform_edt(~inner,return_distances=False,return_indices=True);F=nd.median_filter(C,size=(3,3,1))[ix[0],ix[1]];mf=np.clip(np.minimum(F[...,0],F[...,2])-F[...,1],0,110)
    a=np.where(d>6,1,np.clip((top-m)/(top-mf),0,1));a=np.clip((a-.06)/.9,0,1)*near
    U=np.clip((C-(1-np.maximum(a,.06)[...,None])*bgc)/np.maximum(a,.06)[...,None],0,255);w=np.clip((a-.35)/.5,0,1)[...,None];U=U*w+F*(1-w)
    # glass: tint that is as red as it is blue, reached from the outside without leaving tinted fin
    e=np.minimum(U[...,0],U[...,2])-U[...,1];es=nd.gaussian_filter(e*fish,2)/np.maximum(nd.gaussian_filter(fish.astype(np.float32),2),.05)
    even=np.exp(-(nd.gaussian_filter(U[...,0]-U[...,2],2)/WIDE.get(i,55))**2);t=(es>16)&(even>.35)&fish
    t=nd.binary_closing(t,iterations=4)&fish;l,n=nd.label(t);touch=np.unique(l[(d>0)&(d<9)&t]);reach=np.isin(l,touch[touch>0])
    s=nd.gaussian_filter(reach.astype(np.float32),3)*STR.get(i,1.)
    if i in BODY:
        x0,y0,x1,y1=BODY[i];b=np.zeros(fish.shape,np.float32);yy,xx=np.mgrid[0:b.shape[0],0:b.shape[1]];b[np.abs((xx-(x0+x1)/2)/((x1-x0)/2))**3+np.abs((yy-(y0+y1)/2)/((y1-y0)/2))**3<1]=1
        if i==11:b[:]=1
        s=s*(1-nd.gaussian_filter(b,7))
    ex=np.clip(e-4,0,None)*np.clip(even*1.25,0,1)*s;g=np.clip(ex/235,0,.55) # share of water seen through
    V=np.clip((U-g[...,None]*M)/(1-g[...,None]),0,255);left=np.clip(np.minimum(V[...,0],V[...,2])-V[...,1]-10,0,None)*s;V[...,0]-=left*.9;V[...,2]-=left*.75
    if i in (15,20,21,22,23): # the blue that is left of the tint in clear fin
        k=np.clip(ex/22,0,1)*np.clip((nd.gaussian_filter(V.min(-1),2)-95)/50,0,1);V[...,2]-=np.clip(V[...,2]-V[...,1]-8,0,None)*.7*k
    al=a*(1-g*.75)
    # the thin rim
    r=np.clip((5-d)/3,0,1)*(a>0);ex=np.clip(np.minimum(V[...,0],V[...,2])-V[...,1]-np.minimum(mf,40)-6,0,None)*r;V[...,0]-=ex;V[...,2]-=ex
    # pink that stayed in small holes between the fins
    hole=(m>150)&near;al[hole]*=np.clip((210-m[hole])/60,0,1)
    if i in WHITE:
        x,y=WHITE[i];w=C.min(-1)>150;w[:y-45]=0;w[y+45:]=0;w[:,:x-45]=0;w[:,x+45:]=0;l,n=nd.label(w);c=np.bincount(l[y-14:y+14,x-14:x+14].ravel(),minlength=n+1);c[0]=0;al*=1-np.clip(nd.gaussian_filter(nd.binary_dilation(l==int(c.argmax()),iterations=3).astype(np.float32),1)*1.3,0,1)
    im=Image.fromarray(np.dstack([V,al*255]).clip(0,255).astype(np.uint8),'RGBA');b=im.getchannel('A').point(lambda v:255*(v>20)).getbbox();im=im.crop(b);k=min(1000/im.width,1000/im.height)
    im=im.convert('RGBa').resize((round(im.width*k),round(im.height*k)),Image.LANCZOS).convert('RGBA');q=Image.new('RGBA',(im.width+16,im.height+16));q.paste(im,(8,8));q.save('/home/claude/work/ib/%03d.png'%i)
    return i,q.size,round(100*float((reach&(es>16)).sum()/fish.sum()),1)
def sheet(l,f,cols=4,w=500,h=430):
    S=Image.new('RGB',(cols*w,((len(l)+cols-1)//cols)*h),(12,70,78))
    from PIL import ImageDraw
    d=ImageDraw.Draw(S)
    for k,i in enumerate(l):im=Image.open('ib/%03d.png'%i);im.thumbnail((w-6,h-6));x,y=k%cols*w,k//cols*h;S.paste(im,(x+3,y+3),im);d.text((x+6,y+6),str(i),fill='yellow')
    S.save(f)
if __name__=='__main__':
    l=[int(x) for x in sys.argv[1:]] or list(range(1,63))
    with Pool(4) as P:R=P.map(cut,l)
    print(R)
