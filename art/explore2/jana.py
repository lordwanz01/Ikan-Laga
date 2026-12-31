# Makes the festival's list of fish from the owner's choices: python3 jana.py picks.json. picks = {'001':[rank,name,'joran'],...} (user.pilih).
# Writes kailFish and the counts, the catalog, the pictures and server/ikan_kail_fish rows. The order is by map, then rank.
import json,re,sys
from PIL import Image
V='/home/claude/repos/il/v11/';D='/home/claude/ikanbaru/art/explore2/';H='/home/claude/work/kail/'
P=json.load(open(sys.argv[1]));L=json.load(open(D+'senarai.json'));Q=json.load(open(H+'quips.json'))
# Each rank is heavier than the one before, without overlap: on the board a Mythic beats every Legendary, and Mythics are weighed against each other.
LO=[1,2.5,4,6,9,13];HI=[2.4,3.9,5.9,8.9,12.9,20];CL=[3.4,4.4,5.4,6.6,8.2,10];CH=[4.6,5.6,6.8,8.2,9.8,12.4]
MAPS=[[0,1,2],[0,1,2],[0,1,2],[1,2],[2],[2]];rows=[]
for r in range(6):
    k=sorted(x for x,v in P.items() if len(v)>2 and v[2]=='joran' and v[0]==r);assert k,'tiada rank %d'%r
    m=MAPS[r];assert len(k)>=len(m),(r,len(k))
    for j,x in enumerate(k):
        t=m[j%len(m)];a=t if r<4 else 0;assert P[x][1],'tiada nama '+x
        assert x in Q,'tiada kata atuk '+x
        rows.append((t,r,x,P[x][1],LO[r],HI[r],CL[r],CH[r],Q[x]))
rows.sort(key=lambda t:t[:3]);n=len(rows);names=[t[3] for t in rows];assert len(set(names))==n
js=lambda s:"'"+s.replace("'","\\'")+"'";f=lambda v:'%g'%v
s=open(V+'pancing.js').read();a=s.index('const kailFish=[')+len('const kailFish=[');b=s.index(" ['Selipar Jepun'")
s=s[:a]+'\n'+''.join(' [%s,%d,%s,%s,%s,%s,%d,%s,%s],\n'%(js(N),r,f(lo),f(hi),f(cl),f(ch),t,js(x),js(q)) for t,r,x,N,lo,hi,cl,ch,q in rows)+s[b:]
open(V+'pancing.js','w').write(s)
s=open(V+'reef.js').read();a=s.index(' // Joran Atuk (pancing.js), in the order');a=s.index('\n',a)+1;b=s.index('const KINDS=130')
cat=re.search(r'const catalog=.*',s);old=s[:a]
for N in names:assert '"'+N+'"' not in old,'nama sudah ada '+N
s=s[:a]+' '+',\n '.join('["%s",%s]'%(t[3],json.dumps(L[int(t[2])-1]['kotak'],separators=(',',':'))) for t in rows)+'];\n'+re.sub(r'const KINDS=130(,KAIL=\d+)?','const KINDS=130,KAIL=%d'%n,s[b:],count=1)
open(V+'reef.js','w').write(s)
s=open(V+'wide.js').read();m=re.search(r"const types='([A-Z]+)'",s);s=s.replace(m.group(1),m.group(1)[:130]+''.join('CUREL M'.replace(' ','')[t[1]] for t in rows),1);open(V+'wide.js','w').write(s)
for i,t in enumerate(rows):
    im=Image.open(D+'potong/%s.webp'%t[2]).convert('RGBA');assert list(im.size)==L[int(t[2])-1]['kotak'][2:4];im.save(V+'fish/%d.webp'%(131+i),quality=88,method=4)
    p=im.convert('RGBa')
    for box,o in (((210,175),'thumb/%d.webp'%(131+i)),((640,460),'pancing/%s.webp'%t[2])):
        q=p.copy();q.thumbnail(box,Image.LANCZOS);q.convert('RGBA').save(V+o,quality=88,method=4)
sql='delete from public.ikan_kail_fish;\ninsert into public.ikan_kail_fish (i, rank, lo, hi) values '+', '.join('(%d,%d,%s,%s)'%(i,t[1],f(t[4]),f(t[5])) for i,t in enumerate(rows))+';\n'
p=V+'../server/pancing.sql';s=open(p).read();s=re.sub(r'(-- FISH\n).*?(-- END FISH\n)',lambda m:m.group(1)+sql.split('\n',1)[1]+m.group(2),s,flags=re.S);open(p,'w').write(s);open(H+'ikan.sql','w').write(sql)
print(n,'ikan');[print(['Jeti','Kabus','Purba'][m],' '.join('CUREL M'.replace(' ','')[r]+str(sum(t[0]==m and t[1]==r for t in rows)) for r in range(6))) for m in range(3)]
