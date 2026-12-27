// Membesar. A young fish looks like fish 50 (see-through) and hides the design it will become.
// record.grow = {size, hue, day, ds, dh}: body and colour from 0 to 100, and what today added. It is deleted when the fish is full grown.
// While it grows designOf() answers BABY, so its name, rarity and place in the collection stay secret. record.look is the secret.
// The Common fish a youngster can become, as fish numbers. Empty means every Common fish.
const FRY_FISH=[];
const MID=40,DAY_MAX=50,FRY_PRICE=200,GROWN_PRIZE=200;
// What one bite adds: [body, colour]. Pellets alone take 4 to 5 days, live food 2.
const growth={pellet:[1.9,1.7],kutu:[.3,3],jentik:[5,.5],cacing:[3,3]};
const fryPool=()=>FRY_FISH.length?FRY_FISH.map(n=>n-1):types.map((v,i)=>v==='Common'&&i!==BABY?i:-1).filter(i=>i>=0);
const randomFry=(rnd=Math.random)=>{const l=fryPool();return l[Math.floor(rnd()*l.length)]};
const newGrow=()=>({size:0,hue:0,day:'',ds:0,dh:0});
const growStage=id=>{const g=growOf(id);return !g?'Dewasa':g.size<MID?'Kecil':g.size<100?'Sederhana':'Besar, warna belum penuh'};
const growProblem=id=>growOf(id)?'Belum dewasa':'';
// One bite. Answers what changed: 'mid', 'grown', 'cap' (enough for today).
function growFish(r,food){
 const g=r.grow,[a,b]=growth[food],out=[];if(!g)return out;
 const day=new Date().toDateString();if(g.day!==day){g.day=day;g.ds=g.dh=0;g.told=false}
 const old=g.size,s=Math.min(a,DAY_MAX-g.ds,100-g.size),h=Math.min(b,DAY_MAX-g.dh,100-g.hue);
 g.size+=s;g.ds+=s;g.hue+=h;g.dh+=h;
 // Many small steps: 99.99 counts as full.
 for(const k of ['size','hue'])if(g[k]>99.98)g[k]=100;
 if(old<MID&&g.size>=MID)out.push('mid');
 if(g.size>=100&&g.hue>=100){delete r.grow;user.coins+=GROWN_PRIZE;out.push('grown')}
 else if(!g.told&&(g.ds>=DAY_MAX-.01||g.size>=100)&&(g.dh>=DAY_MAX-.01||g.hue>=100)){g.told=true;out.push('cap')}
 return out
}
function adoptFry(extra){
 const gene=()=>50+Math.floor(Math.random()*9),sexes=user.owned.map(n=>record(n).sex),lone=sexes.length&&new Set(sexes).size===1;
 const id=adopt({look:randomFry(),sex:lone?sexes[0]==='Jantan'?'Betina':'Jantan':Math.random()<.5?'Jantan':'Betina',hpG:gene(),atkG:gene(),gen:1,grow:true,...extra});
 record(id).food=40;save();return id
}
const babyPic='<img class="big q0 young" alt="" src="fish/'+(BABY+1)+'.webp">';
// The first fish of every new player.
function starterView(){
 show('Ikan pertama awak',babyPic+'<p>Anak ikan ini masih kecil dan belum ada warna. Beri makan, dia membesar dan warna sebenar dia keluar sikit-sikit. <b>Tiada siapa tahu dia jadi ikan apa.</b></p><button id="confirm" class="gold">Bela ikan ini</button>');
 $('confirm').onclick=()=>{if(user.owned.length)return panel.close();viewFish(adoptFry());notify('Tekan Penjagaan Ikan untuk beri makan')}
}
function buyFry(){
 if(!user.owned.length)return starterView();
 if(user.owned.length>=user.slots)return slots();
 show('Anak ikan',babyPic+'<p>Warna rahsia. Bela sampai dewasa untuk tahu dia ikan apa. Baki '+user.coins+' syiling.</p><button id="confirm" class="gold">Beli · '+FRY_PRICE+icon('coin')+'</button>');
 $('confirm').disabled=user.coins<FRY_PRICE;
 $('confirm').onclick=()=>{if(user.coins<FRY_PRICE||user.owned.length>=user.slots)return;user.coins-=FRY_PRICE;viewFish(adoptFry());notify('Anak ikan baru sampai')}
}
function grownView(id){
 sfx('found4');show('Warna penuh!','<img class="big q'+rarity(id)+'" alt="" src="'+fishImg(id)+'"><p>Anak ikan awak sudah dewasa. Dia ialah <b>'+catalog[designOf(id)]+'</b>! +'+GROWN_PRIZE+' syiling. Sekarang dia boleh berlaga, bertanding dan dibiakkan.</p><button id="grownOk" class="gold">Lihat ikan</button>');
 $('grownOk').onclick=()=>viewFish(id)
}

// ---- Its picture: fish 50 with a hint of colour while small, then its own shape filling with colour from the tail to the head ----
const pictures={},picture=n=>pictures[n]??=new Promise((ok,no)=>{const im=new Image;im.onload=()=>ok(im);im.onerror=()=>{delete pictures[n];no()};im.src='fish/'+(n+1)+'.webp'});
const sheet=()=>{const a=document.createElement('canvas');a.width=a.height=1000;return a.getContext('2d',{willReadFrequently:true})};
let paper,tints,blurs;
const ease=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// A soft copy of the picture: made tiny, then drawn large again.
function soft(ctx,n,out){
 const s=document.createElement('canvas');s.width=s.height=n;const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(ctx.canvas,0,0,n,n);
 out.imageSmoothingQuality='high';out.clearRect(0,0,1000,1000);out.drawImage(s,0,0,1000,1000);return out.getImageData(0,0,1000,1000).data
}
async function growPicture(id){
 const g=growOf(id),look=user.records[id].look,small=g.size<MID,[own,base]=await Promise.all([picture(look),picture(BABY)]);
 paper??=sheet();normalise(small?base:own,small?BABY:look,paper);
 const q=g.hue/100,img=paper.getImageData(0,0,1000,1000),d=img.data;
 let tint;if(small){tints??=sheet();normalise(own,look,tints);blurs??=sheet();tint=soft(tints,30,blurs)}
 else{blurs??=sheet();tint=soft(paper,90,blurs)}
 // The line of the body, taken from the snout.
 let sy=0,sn=0;for(let y=0;y<1000;y+=2)for(let x=100;x<170;x+=6)if(d[(y*1000+x)*4+3]>128){sy+=y;sn++}
 const cy=sn?sy/sn:500;let top=0;while(top<cy-40&&d[(top*1000+250)*4+3]<128)top++;
 const high=clamp((cy-top)*1.12+14,70,200);
 for(let y=0,i=0;y<1000;y++)for(let x=0;x<1000;x++,i+=4){
  const a=d[i+3];if(!a)continue;
  // Colour arrives at the tail first and at the head last, in uneven patches.
  const patch=.09*sin(x*.021+y*.013)+.07*sin(y*.037-x*.017+2),order=clamp((930-x)/850,0,1)*.62+.19+patch,shown=q>=1?1:ease(order-.2,order+.2,q*1.4-.2);
  if(small){
   const k=shown*.62,l=(d[i]+d[i+1]+d[i+2])/645,on=k*Math.min(1,tint[i+3]/160);if(!on)continue;
   for(let c=0;c<3;c++)d[i+c]+=(Math.min(255,tint[i+c]*(.45+.65*l))-d[i+c])*on;
   d[i+3]=a+(255-a)*on*.45;continue
  }
  if(shown>=1)continue;
  // Pale: a pearly fish with see-through fins, keeping the scales, rays and eye of the real picture.
  const l=d[i]*.3+d[i+1]*.55+d[i+2]*.15,m=tint[i]*.3+tint[i+1]*.55+tint[i+2]*.15,e=clamp(1+(l-m)/210,.72,1.12);
  const u=(x-350)/330,v=(y-cy-high*.12)/high,body=1-ease(.35,1.3,u*u+v*v),eye=x<300?ease(95,35,l)*body:0;
  const tone=(168+62*l/255+22*body)*e,f=[tone*(1.02+.06*body),tone*(1.03-.05*body),tone*(1.03-.1*body)],k=shown*(.6+.4*q);
  for(let c=0;c<3;c++){const pale=Math.min(255,f[c])*(1-eye*.92);d[i+c]=pale+(d[i+c]-pale)*k}
  const clear=a*clamp(.5+.48*body+(l-m)/300,.35,1);d[i+3]=clear+(a-clear)*shown
 }
 paper.putImageData(img,0,0);return paper.canvas
}
// Small copies for lists and panels.
async function shoot(id){
 if(!growOf(id))return;const key=()=>{const g=growOf(id);return g&&g.size+'/'+g.hue},was=key(),full=await growPicture(id);
 if(!growOf(id))return;const [, ,w,h]=bounds[picOf(id)],k=Math.min(840/w,862/h),s=document.createElement('canvas');s.width=420;s.height=Math.round(420*h/w);
 s.getContext('2d').drawImage(full,500-w*k/2,500-h*k/2,w*k,h*k,0,0,s.width,s.height);shots[id]=s.toDataURL('image/webp',.86);shotOf[id]=was
}
const shotOf={};
async function growShots(){
 for(const id of user.owned){const g=growOf(id);if(g&&shotOf[id]!==g.size+'/'+g.hue)try{await shoot(id)}catch{}}
 updateHeader()
}
setTimeout(growShots,400);
