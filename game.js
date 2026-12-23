const $=s=>document.querySelector(s),c=$('canvas'),g=c.getContext('2d'),d=$('dialog'),names=['Candy Multicolor','Leopard Nemo','Pearl Nemo','Royal Blue','Super Red','Snow White','Golden Crowntail','Black Crown','Red Devil','Blue Alien','Green Alien','Copper Alien','Red Koi Galaxy','Midnight Blue','Olive Crown','Turquoise Alien'],pics=[1,5,9,11,13,15,20,21,23,29,30,31,2,14,24,32].map(n=>{let i=new Image;i.src=String(n).padStart(2,'0')+'.webp';return i}),sites=['Paya Ketapang','Tasik Teratai','Sungai Buluh','Paya Air Hitam'],period=['Pagi','Petang','Malam'],hours=[6,18,20],slots=['06–12','12–19','19–06']
const {sin:S,cos:C,PI,hypot:H,random:R}=Math,T=PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),colors=['#ff8e58','#f65238','#ffe7c8','#426aff','#ff4448','#fcffff','#ffbc38','#273448','#ff4946','#389aff','#58f6ab','#ef9766','#f95042','#817aff','#c4e15c','#56faff']
let w,h,F,X=0,Z=0,yaw=0,pitch=.37,A,B,U,V,t=0,time=420,loc=0,p=-1,bag={},fish=[],world=[],q=[],mx=0,mz=0,keys={},casting=0,aim,near,notice=1.2,seed=38
try{bag=JSON.parse(localStorage.paya3||'{}')}catch{}
function resize(){w=c.clientWidth;h=c.clientHeight;F=Math.min(w*1.05,h*.84);let k=Math.min(1.35,devicePixelRatio);c.width=w*k;c.height=h*k;g.setTransform(k,0,0,k,0,0)}
onresize=resize;resize()
function project(x,y,z){x-=X;z-=Z;y=1.22-y;let a=x*A-z*B,b=x*B+z*A,D=b*U+y*V;return D<.08?null:[w/2+a*F/D,h/2+(y*U-b*V)*F/D,D]}
function poly(v,col,line=0){let points=[],depth=0;for(let a of v){let b=project(...a);if(!b)return;points.push(b);depth+=b[2]}q.push([depth/v.length,points,col,line])}
function rand(){return (seed=seed*16807%2147483647)/2147483647}
function asset(path){let img=new Image;img.src=path;return img}
let banks=[0,1,2,3].map(i=>asset('bank'+i+'.webp')),mud=asset('mud.webp'),rock=asset('rock.webp'),plant=asset('fern.webp'),lotus=asset('lily.webp'),netpic=asset('net.webp')
let masters=['hmpk','half','crowntail','alien','dumbo'].map(n=>asset(n+'.webp'))
function prepare(im,mode){
let a=document.createElement('canvas');a.width=im.width;a.height=im.height;let ctx=a.getContext('2d');ctx.drawImage(im,0,0)
let img=ctx.getImageData(0,0,a.width,a.height),b=img.data
for(let j=0;j<b.length;j+=4){
if(mode===9){if(j/4/a.width<a.height*.48&&b[j]>160&&Math.abs(b[j]-b[j+2])<32)b[j+3]*=.23;continue}
let k=Math.max(b[j],b[j+1],b[j+2]-15)
if(mode>=2)b[j+3]*=cl((k-16)/26,0,1)
}
ctx.putImageData(img,0,0);return a
}
function ready(i,fn){if(i.naturalWidth)fn();else i.onload=fn}
ready(netpic,()=>netpic=prepare(netpic,9))
let types=[0,0,0,1,1,1,2,2,2,3,3,3,0,1,2,3,4],filters=['','hue-rotate(-40deg)','hue-rotate(32deg)','','hue-rotate(130deg)','grayscale(1) brightness(2.1)','hue-rotate(48deg) brightness(2.3)','grayscale(1) brightness(.55)','','','hue-rotate(-89deg)','hue-rotate(165deg)','','hue-rotate(14deg) brightness(.65)','hue-rotate(76deg) brightness(2.3)','hue-rotate(-40deg)','']
let sprites=[]
masters.forEach((im,n)=>ready(im,()=>{
let a=prepare(im,n)
types.forEach((v,i)=>{if(v!==n)return
let b=document.createElement('canvas');b.width=680;b.height=Math.round(680*a.height/a.width)
let ctx=b.getContext('2d');ctx.filter=filters[i]||'none';ctx.drawImage(a,0,0,b.width,b.height)
sprites[i]=b;pics[i]=asset(b.toDataURL('image/webp',.94))})
}))
names[12]='Candy Koi';filters[12]='hue-rotate(-62deg) saturate(1.25) brightness(1.12)';names[0]='Multicolor HMPK';names[8]='Super Red Crowntail';names.push('Royal Blue Dumbo');pics[16]??=masters[4]
let bankZ=-1.36,land=()=>Z<bankZ,patterns=new Map(),steps=0,wakes=[]
function build(){seed=loc+77;world=[];habitat()
for(let j=0;j<(loc===1?96:49);j++){
let x=rand()*19-9.5,z=rand()*11+bankZ
if(Math.abs(x)<1.1&&z<4)continue
world.push([x,z,.24+rand()*.6,0])}
for(let j=0;j<41;j++){let a=rand()*T,l=12+rand()*1.2;world.push([S(a)*l,C(a)*l,.65+rand()*1.35,1])}
for(let j=-12;j<=12;j++)if(Math.abs(j)>2)world.push([j*.58,bankZ-rand()*.52,.55+rand()*.95,1])
for(let j=0;j<34;j++)world.push([(rand()>.5?1:-1)*(2+rand()*5),bankZ-rand()*6,1+rand(),1])
}
let floorCanvas=document.createElement('canvas'),fc=floorCanvas.getContext('2d'),prev='',data
function sample(img){
if(patterns.has(img))return patterns.get(img)
let a=document.createElement('canvas');a.width=a.height=512;let b=a.getContext('2d');b.drawImage(img,0,0,512,512)
let out=new Uint32Array(b.getImageData(0,0,512,512).data.buffer);patterns.set(img,out);return out}
function bottomLayer(){
if(!rock.naturalWidth||!mud.naturalWidth)return
let key=[X,Z,pitch,yaw,w,h].join()
if(key!==prev){
prev=key
let scale=Math.min(1,670/Math.max(w,h)),W=Math.ceil(w*scale),D=Math.ceil(h*scale)
if(floorCanvas.width!==W||floorCanvas.height!==D||!data){floorCanvas.width=W;floorCanvas.height=D;data=fc.createImageData(W,D)}
let buf=new Uint32Array(data.data.buffer),soil=sample(mud),stones=sample(rock);buf.fill(0)
for(let j=0;j<D;j++){
let b=(j/D*h-h/2)/F,depth=1.22/(V+U*b),dist=depth*(U-V*b)
if(depth<=0||dist>11)continue
let dx=depth*w/F/W,x=X+dist*B-W*.5*dx*A,z=Z+dist*A+W*.5*dx*B,alpha=(255*cl(.63-dist*.076,0,.65))<<24
for(let i=0;i<W;i++,x+=dx*A,z-=dx*B){
if(z<bankZ+.12*S(x*3)+.08*S(x*8))buf[j*W+i]=soil[((z*128&511)<<9)+(x*128&511)]
else buf[j*W+i]=(stones[((z*95&511)<<9)+(x*95&511)]&16777215)|alpha
}}
fc.putImageData(data,0,0)}
g.drawImage(floorCanvas,0,0,w,h)}
let cache=document.createElement("canvas"),tag=""
function scene(){
let bg=banks[loc],cy=h/2-F*V/U+F*.105,span=F*1.9,bh=span/1.5
let key=[X,Z,yaw,pitch,w,h,loc,p,...[leaf,plant,reed,logpic,lotus,rock,mud,bg].map(im=>im.naturalWidth)].join()
if(key!==tag){tag=key
g.fillStyle='#123f40';g.fillRect(0,0,w,h)
if(bg.naturalWidth){
let pos=w/2-span*(.5+yaw*4/T+(X*A-Z*B)/24)
for(let i=Math.floor(-pos/span);i<Math.ceil((w-pos)/span);i++){
g.save();g.translate(pos+i*span,cy);if(i%2){g.translate(span,0);g.scale(-1,1)}
g.drawImage(bg,0,-bh*.5,span+1,bh);g.restore()}}
let grad=g.createLinearGradient(0,cy-5,0,cy+F*.74);grad.addColorStop(0,'#00352f00');grad.addColorStop(.48,['#084848ba','#0d536eb8','#116256bb','#082f39c7'][loc]);grad.addColorStop(1,'#032f35');g.fillStyle=grad;g.fillRect(0,cy-5,w,h)
bottomLayer()
q=[]
for(let [x,z,s,k] of world){let a=project(x,.02,z);if(a&&a[2]>.4)q.push([a[2],a,[lotus,plant,null,leaf,logpic,reed][k],s,k])}
paint(true)
if(cache.width!==c.width||cache.height!==c.height){cache.width=c.width;cache.height=c.height;}cache.getContext('2d').drawImage(c,0,0);rg.drawImage(c,0,0,420,540)
}else g.drawImage(cache,0,0,w,h)
q=[]
if(!land()){for(let i=0;i<94;i++){let y=cy+F*(.028+i*.008);if(y<0||y>=h)continue
let k=540/h;g.globalAlpha=.39;g.drawImage(reflection,0,(y+1.2*S(i+t))*k,420,k*3,-5+3*S(t*1.6+i*.74)+1.8*C(i*5-t),y,w+10,3);g.globalAlpha=1}}
for(let j=0;j<140;j++){let x=S(j*999)*9,z=C(j*11)*8,b=project(x,.01,z);if(!b||z<bankZ)continue
g.fillStyle='rgba(220,255,249,'+(.16+.14*S(t*2+j))+')';g.fillRect(b[0]+S(j+t)*4,b[1],F*.056/b[2],1)}
for(let b of wakes){let a=project(b.x,0,b.z);if(!a)continue;let r=(t-b.t+.02)*F*.36/a[2];g.beginPath();g.ellipse(a[0],a[1],r,r*Math.min(1,1.2/a[2]),0,0,T);g.strokeStyle='rgba(207,255,240,'+Math.max(0,.4-(t-b.t)*.36)+')';g.stroke()}
wakes=wakes.filter(b=>t-b.t<1.1)

}
const leaf=asset('leaf.webp'),logpic=asset('log.webp'),reed=asset('reed.webp')
const reflection=document.createElement("canvas"),rg=reflection.getContext("2d");reflection.width=420;reflection.height=540;let hideouts=[],bubbles=[],waterClock=0
function habitat(){
 hideouts=[[.53,2.52],[-1.9,3.5],[2.24,4.32],[-3.8,1],[4.7,1],[-3.8,6.2],[.48,6.5],[5.5,5.1],[-7,3],[7.6,3],[3.6,8.9],[-2,9.4],[-6.5,7.2],[7.7,7.1]]
 hideouts.forEach(([x,z],i)=>{
 world.push([x,z,.68,i%3===2?4:0])

 for(let j=0;j<1;j++)world.push([x+.46*rand(),z-.5+rand(),.12+.09*rand(),3])
 })
 for(let i=0;i<68;i++){let x=rand()*23-11.5;if(Math.abs(x)>1.5)world.push([x,bankZ-.21*rand(),.48+rand()*.71,5])}
 for(let i=0;i<29;i++)world.push([rand()*17-8,rand()*10,.12+rand()*.1,3])
}
function spawn(){
fish=hideouts.map(([x,z],i)=>({x,z,hx:x,hz:z,a:0,phase:i*2.48,deep:.14,panic:0,rest:0,id:loc===1&&i%3===1?16:i%3?12+loc:3*loc+p}))
}
function swim(f,dt,moving){
 if(f.rest>t||casting&&aim===f&&casting<1.36)return
 let dx=f.x-X,dz=f.z-Z,dist=H(dx,dz),phase=t*.88+f.phase
 if(moving&&dist<1.43&&!casting)f.panic=t+1.4
 let flee=f.panic>t
 let tx=f.hx-.73*S(phase)-.16,tz=f.hz+.29*C(phase*2)
 if(flee){tx=f.x+dx;tz=f.z+dz}
 let a=Math.atan2(tx-f.x,tz-f.z),turn=a-f.a
 f.a+=Math.atan2(S(turn),C(turn))*Math.min(1,dt*6)
 let speed=Math.min(flee?1.1:.37,H(tx-f.x,tz-f.z)*1.25)
 f.x=cl(f.x+S(f.a)*speed*dt,-9,9);f.z=cl(f.z+C(f.a)*speed*dt,0,10.5)
 f.deep=.11+.055*S(phase*1.4)+(flee?.08:0)
 f.hidden=H(f.x-f.hx,f.z-f.hz)<.23
 if(Math.random()<dt*(flee?6:.27))wakes.push({x:f.x,z:f.z,t})
 let b=project(f.x,-f.deep,f.z)
 f.screen=b
 if(b&&b[2]>.52&&b[2]<7&&sprites[f.id]&&!f.hidden)q.push([b[2],b,sprites[f.id],.365,2,f])
}
function nest(x,z){
 let a=project(x-.32,.005,z-.12);if(!a||a[2]<.5||a[2]>7)return
 let s=F*.12/a[2];g.save();g.translate(a[0],a[1])
 for(let j=0;j<26;j++){
 let b=Math.sqrt(j/26)*s,u=C(2.4*j)*b,v=S(2.4*j)*b*.49,r=s*(.07+.06*(1+S(j*31+t)))
 g.beginPath();g.arc(u,v,r,0,T);g.fillStyle='#dcfff43d';g.fill();g.strokeStyle='#ffffeb85';g.lineWidth=.75;g.stroke()
 g.fillStyle='#ffffffcc';g.fillRect(u-r*.5,v-r*.55,r*.56,r*.5)}
 g.restore()
}
function submerged(f,size,depth){
 let angle=Math.atan2(-C(f.a-yaw)*cl(1.22/depth,.35,1),S(f.a-yaw))
 g.rotate(angle);g.scale(size,size)
 let wave=S(t*(f.panic>t?16:7)+f.phase),sway=.11*wave
 g.globalAlpha=cl(1.1-depth*.1-f.deep*1.7,.15,.79)
 let tint=['#ff9270','#e68357','#c9bd95','#458cfb','#ed4944','#eee','#eebb4c','#586062','#f54442','#4d96fa','#5be6a7','#bca67b','#ef6c48','#6185af','#a8a951','#51cece','#99bffe'][f.id]
 g.fillStyle='#041d20aa';g.beginPath();g.ellipse(0,.12,.37,.094,0,0,T);g.fill()
 g.fillStyle='#082129';g.beginPath();g.moveTo(-.19,0);g.quadraticCurveTo(-.36,sway,-.53,sway-.13);g.quadraticCurveTo(-.63,sway,-.53,sway+.13);g.lineTo(-.19,.04);g.fill()
 g.strokeStyle=tint;g.lineWidth=.009
 for(let j=-3;j<=3;j++){g.beginPath();g.moveTo(-.19,0);g.quadraticCurveTo(-.35,sway,-.55,sway+j*.038);g.stroke()}
 for(let side of [-1,1]){g.fillStyle=f.id===16?'#e9f6eeae':'#173b42ac';g.beginPath();g.moveTo(.19,0);g.lineTo(-.05,side*(.19+.03*S(t*11)));g.lineTo(-.08,0);g.fill()}
 let grad=g.createLinearGradient(0,-.12,0,.12);grad.addColorStop(0,'#021d23');grad.addColorStop(.38,'#24434a');grad.addColorStop(.47,tint);grad.addColorStop(.65,'#133238');grad.addColorStop(1,'#061c22')
 g.fillStyle=grad;g.beginPath();g.moveTo(-.33,sway*.44);g.bezierCurveTo(-.18,-.055,.21,-.21,.38,-.03);g.quadraticCurveTo(.42,0,.38,.03);g.bezierCurveTo(.16,.21,-.14,.06,-.33,sway*.44);g.fill()
 g.save();g.clip();for(let j=0;j<15;j++)for(let k=-2;k<=2;k++){g.fillStyle=(j+k)%3?tint:"#bee7ee";g.globalAlpha*=.32;g.beginPath();g.ellipse(-.22+j*.031,.029*k+.01*S(j+t),.011,.008,0,0,T);g.fill();g.globalAlpha/= .32}g.restore();for(let side of [-1,1]){g.fillStyle='#03121a';g.beginPath();g.arc(.285,side*.063,.026,0,T);g.fill()}
 g.fillStyle='#eefbf686';g.fillRect(.15,-.033,.12,.012)
}
function paint(still){
q.sort((a,b)=>b[0]-a[0])
for(let [depth,a,img,s,k,f] of q){let size=F*s/depth;if(!img.width||a[0]<-size||a[0]>w+size||a[1]>h+size)continue
g.save();g.translate(a[0],a[1])
if(k===2){submerged(f,size,depth)}
else{let flat=k===0||k===3
let hh=flat?size*cl(1.22/depth,.26,1):size*img.height/img.width
if(k===3)g.rotate(S(s*37)*.7)
if(k===5||k===1){
g.save();g.fillStyle='#00160fa6';g.beginPath();g.ellipse(0,0,size*.36,size*.048,0,0,T);g.fill();g.restore()
}
if(k===4)hh*=.63
if(Math.floor(s*32)%2)g.scale(-1,1)
g.drawImage(img,-size/2,flat?-hh*.5:-hh*(k===4?.55:.96),size,hh)}
g.restore()}
if(still)return
lightWater()
if(p===2)for(let j=0;j<45;j++){let a=project(S(j*721)*8,.5+S(t+j)*.3,C(j*14)*8);if(a){g.fillStyle='#fcfa91';g.fillRect(a[0],a[1],2,2)}}
}
function tick(){let hr=time/60,j=hr<6||hr>=19?2:hr<12?0:1;if(j!==p){p=j;spawn()}
$('#map').innerHTML='<small>IKAN LAGA • V6</small>'+sites[loc]+' ⌄'
$('#clock').innerHTML='<small>'+period[p]+'</small>'+String(Math.floor(hr)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0')+' ⌄'
$('#book').textContent='Jurnal '+Object.keys(bag).length+'/17'}
function show(title,body){d.innerHTML='<small>IKAN LAGA</small><h2>'+title+'</h2>'+body+'<button onclick="d.close()">Kembali</button>';if(!d.open)d.showModal();d.scrollTop=0}
function choose(k,i){if(k)time=hours[i]*60;else{loc=i;build()}X=Z=yaw=0;pitch=.37;p=-1;tick();d.close()}
function menu(k){if(casting)return;if(k<2)return show(k?'Tukar waktu':'Pilih lokasi',(k?period:sites).map((s,i)=>'<button onclick="choose('+k+','+i+')">'+s+' · '+names[k?loc*3+i:i*3+p]+'</button>').join(''))
if(k===2)return show('Jurnal tangkapan','<section>'+names.map((n,i)=>'<article><img style="filter:'+(bag[i]?'none':'brightness(.3) grayscale(1)')+'" src="'+pics[i].src+'">'+n+' × '+(bag[i]||0)+'<em>'+sites[i===16?1:i<12?Math.floor(i/3):i-12]+'<br>'+(i<12?slots[i]+' h':'Sepanjang hari')+'</em></article>').join('')+'</section>')
show('Cara main','Gerak dengan joystick kiri. Seret skrin untuk menoleh dan tunduk. Cari sarang buih dekat daun atau kayu. Tunggu ikan keluar dan dekati perlahan hingga gelung jadi kuning, kemudian tekan Cedok.<p>Tekan nama lokasi atau jam untuk tukar kawasan dan waktu. Dumbo ada di Tasik Teratai sepanjang hari. Simpan ikan dalam baldi. Tekan Rumah untuk pindahkan ikan ke bekas dan beri makan. Undur untuk naik ke tebing. Ikan boleh menyorok di bawah daun. Semak Jurnal untuk cari ikan khas.</p>Komputer — WASD, seret tetikus dan tekan ruang.')}
function info(s){$('#hint').textContent=s;notice=2}
function castNet(){if(!casting&&!d.open){lastCast=performance.now();aim=near;casting=1.95;notice=0}}
function catchIt(){if(!near){info('Terlepas! Dekatkan gelung pada ikan.');return}
landCatch(near.id);near.rest=t+7;near.screen=null;near.x=near.hx;near.z=near.hz}
let st=$('#stick'),pointer,look
st.onpointerdown=e=>{st.setPointerCapture(pointer=e.pointerId);st.onpointermove(e)}
st.onpointermove=e=>{if(pointer!==e.pointerId)return;let b=st.getBoundingClientRect(),x=e.clientX-b.left-48,y=e.clientY-b.top-48,l=Math.max(30,H(x,y));mx=x/l;mz=-y/l;$('i').style.transform='translate('+30*mx+'px,'+(-30*mz)+'px)'}
st.onlostpointercapture=()=>{mx=mz=0;pointer=null;$('i').style.transform=''}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);look=e}
c.onpointermove=e=>{if(casting||look?.pointerId!==e.pointerId)return;yaw+=(e.clientX-look.clientX)*.006;pitch=cl(pitch+(e.clientY-look.clientY)*.004,.07,1.18);look=e}
c.onlostpointercapture=()=>look=null
onkeydown=e=>{if(d.open)return;keys[e.code]=1;if(e.code==='Space'){e.preventDefault();$('#net').click()}}
onkeyup=e=>keys[e.code]=0;onblur=()=>keys={}
function hoop(){
let dy=.09*h/F,L=1.22*(U-dy*V)/(V+dy*U),l=cl(L,1.15,3.25),x=X+B*l,z=Z+A*l
let a=project(x,.02,z),r=Math.max(F*.46/a[2],Math.min(w*.78,h*.6)*.292),v=r*.35
near=fish.find(f=>{let b=f.screen;return f.rest<=t&&!f.hidden&&b&&sprites[f.id]&&H(f.x-x,f.z-z)<.96&&H((b[0]-a[0])/r,(b[1]-a[1])/v)<1})
if(z<bankZ)near=null
let elapsed=casting?1.95-casting:0
if(casting===1.95)wakes.push({x,z,t})
let dip=Math.sin(PI*cl(elapsed/.63,0,1)),lift=cl((elapsed-.45)/.63,0,1)
lift=lift*lift*(3-2*lift)
let size=r*3.44*(1-.12*dip+.26*lift),shift=dip*size*.124-lift*h*.18+S(t*2)*2
g.save();g.translate(a[0],a[1]+shift);g.rotate(-.065*dip+.028*lift)
if(netpic.width){
g.save();g.scale(size/netpic.width,size/netpic.height);g.translate(-netpic.width*.30,-netpic.height*.20)
let m=netpic.width
for(let j=14;j>=1;j--)g.drawImage(netpic,m*.77,m*.825,m*.229,m*.15,m*(.77+j*.055),m*(.825+j*.053),m*.24,m*.16)
g.drawImage(netpic,0,0);g.restore()}
g.beginPath();g.ellipse(0,0,size*.292,size*.102,0,0,T)
g.strokeStyle=!casting&&near?'#ffdc75':'#e2f8ef88';g.lineWidth=!casting&&near?3:1.5;g.stroke()
if(dip){g.fillStyle='rgba(21,84,84,'+dip*.5+')';g.fill()}
if(aim&&lift>.08){
 let im=sprites[aim.id],len=size*.21
 g.save();g.globalAlpha=cl(lift*3,0,1);g.translate(0,size*(.145+.006*S(t*12)));g.rotate(.11*S(t*12))
 g.drawImage(im,-len/2,-len*im.height/im.width/2,len,len*im.height/im.width);g.restore()
}
netEffects(size,dip,lift,elapsed)
if(lift>0&&elapsed<1.65)for(let i=0;i<18;i++){
 let y=(elapsed-.56-i*.032);if(y<0)continue
 g.fillStyle='rgba(205,249,255,'+cl(1-y*1.7,0,1)+')'
 g.fillRect(S(i*75)*size*.13,size*(.24+y*y),2,5)}
g.restore()
if(casting||notice<=0)$('#hint').textContent=casting?(lift>.4?(aim?'Dapat!':'Terlepas!'):'Mencedok…'):z<bankZ?'Di tebing · Gerak ke arah air':near?'Dalam jangkauan · Cedok!':'Cari buih di tepi daun · Dekati perlahan'
}
let lastCast=0,last=0
function run(now){requestAnimationFrame(run);let dt=Math.min(.14,(now-last)/1000);last=now;if(d.open)return;t+=dt;notice-=dt;if(!casting)time=(time+dt*1.5)%1440;if(Math.floor(time)!==Math.floor(time-dt*1.5))tick()
A=C(yaw);B=S(yaw);U=C(pitch);V=S(pitch)
let m=mx+(keys.KeyD||0)-(keys.KeyA||0),n=mz+(keys.KeyW||0)-(keys.KeyS||0)
if(casting)m=n=0;X+=dt*2*(A*m+B*n);Z+=dt*2*(A*n-B*m);let l=Math.max(1,H(X,Z)/9.6);X/=l;Z/=l
if(n||m){steps+=dt;if(steps>.43&&!land()){wakes.push({x:X+.48*B,z:Z+.48*A,t});steps=0}}
scene()
for(let f of fish)swim(f,dt,H(m,n)>.35)
paint()
for(let f of fish)if(f.rest<=t)nest(f.hx,f.hz)
hoop()
if(casting>0&&(casting-=cl((now-lastCast)/1000,0,.3))<=0){casting=0;near=aim;aim=null;catchIt();near=null}lastCast=now}
build();tick()
