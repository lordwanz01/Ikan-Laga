// Membesar. A young fish looks like fish 50 (see-through) and hides the design it will become.
// record.grow = {size, hue, at, fast}: body and colour from 0 to 100, when time was last counted, and fast for a player's first fish.
// It grows by the clock while it is fed, also with the game closed; bites, wins, trips and vitamins speed it up. grow is deleted when it is full grown.
// While it grows designOf() answers BABY, so its name, rarity and place in the collection stay secret. record.look is the secret.
// The Common fish a youngster can become, as fish numbers. Empty means every Common fish.
const FRY_FISH=[];
const MID=40,GROWN_PRIZE=200,VITAMIN=25,HUNGRY=10;
// Minutes from nothing to full grown when only waiting, and belly used each minute.
// Home-bred young take twenty minutes, and what they hatch with in the belly lasts them that long. The server has the same numbers (ikan_h_push).
const pace=g=>g.fast?[30,1.6]:g.bred?[20,2.94]:[180,.55];
// What one bite adds at once: [body, colour].
const growth={pellet:[.5,.5],kutu:[.2,1.6],jentik:[2.6,.3],cacing:[2,2]};
const fryPool=()=>FRY_FISH.length?FRY_FISH.map(n=>n-1):types.map((v,i)=>v==='Common'&&i!==BABY?i:-1).filter(i=>i>=0);
const randomFry=(rnd=Math.random)=>{const l=fryPool();return l[Math.floor(rnd()*l.length)]};
const newGrow=()=>({size:0,hue:0,at:Date.now()});
const growStage=id=>{const g=growOf(id);return !g?'Dewasa':g.size<MID?'Kecil':g.size<100?'Sederhana':'Besar, warna belum penuh'};
const growProblem=id=>growOf(id)?'Belum dewasa':'';
// Add to body and colour. Answers what changed: 'mid' or 'full'.
function addGrow(g,a,b){
 const old=g.size;g.size=Math.min(100,g.size+a);g.hue=Math.min(100,g.hue+b);
 for(const k of ['size','hue'])if(g[k]>99.98)g[k]=100;
 return [...old<MID&&g.size>=MID?['mid']:[],...g.size>=100&&g.hue>=100?['full']:[]]
}
// Count the time since the last look. A hungry fish waits; it never shrinks.
function growTime(r,now=Date.now()){
 const g=r.grow;if(!g)return [];g.at??=now;if(r.gen>1&&!r.wild)g.bred=1;
 const [total,belly]=pace(g),fed=Math.max(0,Math.min((now-g.at)/60000,(r.food-HUNGRY)/belly));g.at=now;
 if(!fed)return [];r.food-=belly*fed;return addGrow(g,100/total*fed,100/total*fed)
}
// Bred and caught young pay little, or a pair would be a coin machine.
const grownPrize=r=>r.gen>1||r.wild?50:GROWN_PRIZE;
function finishGrow(r){delete r.grow;user.coins+=grownPrize(r)}
// One bite. Answers 'mid' or 'grown'.
function growFish(r,food){
 window.did?.('makan');
 const g=r.grow;if(!g)return [];
 return addGrow(g,...growth[food]).map(v=>{if(v!=='full')return v;finishGrow(r);return 'grown'})
}
// A win or a trip helps every youngster at home.
function growBoost(n){const l=user.owned.map(growOf).filter(Boolean);l.forEach(g=>addGrow(g,n,n));return l.length?' Anak ikan membesar +'+n+'%.':''}
const spell=m=>(m=m<1?m:Math.ceil(m))<1?'kurang seminit':m<60?Math.ceil(m)+' minit':Math.floor(m/60)+' jam'+(Math.round(m%60)?' '+Math.round(m%60)+' minit':'');
function growNote(id){
 const r=record(id),g=r.grow,[total,belly]=pace(g),left=(100-Math.min(g.size,g.hue))*total/100,fed=Math.max(0,(r.food-HUNGRY)/belly);
 return fed<.5?'<b>Dia lapar.</b> Beri makan supaya dia terus membesar.':'Siap dalam <b>'+spell(left)+'</b>'+(fed<left?', makanan cukup untuk '+spell(fed):'')+'.'
}
function useVitamin(id){
 const r=record(id);if(!r.grow||user.items.vitamin<1)return;
 user.items.vitamin--;const got=addGrow(r.grow,user.tut===3?Math.max(VITAMIN,MID+4-r.grow.size):VITAMIN,VITAMIN);if(user.tut===3)nextTut(4);sfx('found2');save();
 if(got.includes('full'))return grownNow(id);
 growRedraw(id);care()
}
function grownNow(id){finishGrow(record(id));save();choose(user.fish);grownView(id)}
// Swap in the new picture without disturbing how it swims.
async function growRedraw(id){try{await shoot(id);if(growOf(id)&&active===id){source.clearRect(0,0,1000,1000);source.drawImage(await growPicture(id),0,0)}}catch{}updateHeader()}
const growSeen={},growLater=new Set;let growBusy=false;
// One picture at a time, with room for the game in between.
async function growWork(){if(growBusy)return;growBusy=true;try{while(growLater.size){const [id]=growLater;growLater.delete(id);if(growOf(id))await growRedraw(id);await new Promise(ok=>setTimeout(ok,120))}}finally{growBusy=false}}
function growTick(){
 if(opening||farmOn||arenaOn||tripOn||rackOn||pvpOn)return;
 const watching=panel.open&&$('growNote');
 for(const id of user.owned){
  const r=record(id),g=r.grow;if(!g)continue;
  const got=growTime(r),key=(g.size>=MID)+'/'+Math.floor(g.hue/4);
  if(g.size>=100&&g.hue>=100){if(!panel.open||watching){grownNow(id);return}continue}
  if(r.food>HUNGRY+.5)g.told=false;else if(!g.told&&!panel.open){g.told=true;notify('Anak ikan lapar! Beri makan')}
  if(got.includes('mid')&&!panel.open){sfx('found2');notify('Anak ikan dah sederhana! Bentuk dia dah nampak')}
  if(growSeen[id]!==key){growSeen[id]=key;growLater.add(id);growWork()}
  if(watching&&id===user.fish){watching.innerHTML=growNote(id);for(const [k,v] of [['Kenyang',r.food],['Membesar',growing(g)]]){const e=$('inside').querySelector('[data-bar="'+k+'"]');if(e){e.querySelector('b').textContent=Math.round(v)+'%';e.querySelector('i').style.width=v+'%'}}}
 }
}
function adoptFry(extra){
 const gene=()=>50+Math.floor(Math.random()*9),sexes=user.owned.map(n=>record(n).sex),lone=sexes.length&&new Set(sexes).size===1;
 const id=adopt({look:randomFry(),sex:lone?sexes[0]==='Jantan'?'Betina':'Jantan':Math.random()<.5?'Jantan':'Betina',hpG:gene(),atkG:gene(),gen:1,grow:true,...extra});
 record(id).food=40;if(user.owned.length===1)record(id).grow.fast=true;save();return id
}
const babyPic='<img class="big q0 young" alt="" src="fish/'+(BABY+1)+'.webp">';
// The first fish of every new player.
function starterView(){
 show('Ikan pertama awak',babyPic+'<p>Anak ikan ini masih kecil dan belum ada warna. Beri makan, dia membesar dan warna sebenar dia keluar sikit-sikit. <b>Tiada siapa tahu dia jadi ikan apa.</b></p><button id="confirm" class="gold">Bela ikan ini</button>');
 $('confirm').onclick=()=>{if(user.owned.length)return panel.close();viewFish(adoptFry());coach()}
}
function grownView(id){
 if(bakaFish(designOf(id)))return bakaBorn(id);
 {const l=designOf(id),r=record(id);if(!r.uji)window.onFound?.(l,r.wild?'liar':r.gen>1?'biak':'beli');if(whenOf[l]||types[l]==='Mythic'||legends.some(q=>q.id===l)){user.met??=[];if(!user.met.includes(l))user.met.push(l)}}sfx('found4');show('Warna penuh!','<img class="big grown q'+rarity(id)+'" alt="" src="'+fishImg(id)+'"><p>Anak ikan awak sudah dewasa. Dia ialah <b>'+catalog[designOf(id)]+'</b>! +'+grownPrize(record(id))+' syiling. Sekarang dia boleh berlaga'+(rarity(id)===4?'. Dalam 200 trip, cuma lebih kurang seekor Mythic muncul!':' dan dibiakkan.')+'</p><button id="grownShare" class="'+([3,4].includes(rarity(id))?'gold':'')+'">Kongsi</button><button id="grownOk" class="'+([3,4].includes(rarity(id))?'':'gold')+'">Lihat ikan</button>');
 $('grownShare').onclick=()=>shareView(shareOf(id),()=>viewFish(id));$('grownOk').onclick=()=>viewFish(id)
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
// Eyes the search below cannot find by itself.
const eyeAt={0:[125,531],1:[142,365],29:[140,530],57:[163,473],64:[161,489],65:[161,443],75:[127,476],96:[160,498],100:[162,495],104:[151,436],105:[151,489],9:[158,464],13:[134,461],19:[140,508],20:[149,477],22:[151,454],42:[152,469],43:[154,451],50:[143,479],52:[147,442],55:[147,461],61:[145,487],62:[159,477],68:[125,493],74:[146,501],88:[127,509],14:[140,390],15:[148,472],60:[140,454],111:[148,466]};
// Painting one takes a phone up to half a second, so the last one is kept until the fish has changed.
let painted='';const growKey=(id,g=growOf(id))=>g&&id+'/'+g.size+'/'+g.hue;
async function growPicture(id){
 const g=growOf(id),look=user.records[id].look,small=g.size<MID,[own,base]=await Promise.all([picture(look),picture(BABY)]);
 const mine=growKey(id,g)+'/'+look;if(painted===mine)return paper.canvas;painted='';paper??=sheet();normalise(small?base:own,small?BABY:look,paper);
 // Newly hatched: nothing of its colour shows yet.
 if(small&&g.hue<2){painted=mine;return paper.canvas}
 const q=g.hue/100,img=paper.getImageData(0,0,1000,1000),d=img.data;
 let tint;if(small){tints??=sheet();normalise(own,look,tints);blurs??=sheet();tint=soft(tints,30,blurs)}
 else{blurs??=sheet();tint=soft(paper,90,blurs)}
 // The line of the body, taken from the snout.
 let sy=0,sn=0;for(let y=0;y<1000;y+=2)for(let x=100;x<170;x+=6)if(d[(y*1000+x)*4+3]>128){sy+=y;sn++}
 const cy=sn?sy/sn:500;let top=0;while(top<cy-40&&d[(top*1000+250)*4+3]<128)top++;
 const high=clamp((cy-top)*1.12+14,70,200);
 // The eye: the disc near the snout that is darkest next to the ring around it. It keeps its own look.
 let [ex,ey]=eyeAt[look]||[0,0];if(!small&&!ex){
  const L=(x,y)=>{const i=(Math.round(y)*1000+Math.round(x))*4;return d[i+3]<200?-1:d[i]*.3+d[i+1]*.55+d[i+2]*.15};let best=-1e9;
  for(let y=cy-110;y<cy+50;y+=4)for(let x=108;x<250;x+=4){
   let a=0,b=0,ok=true;for(let k=0;k<12&&ok;k++){const t=k*PI/6,p=L(x+9*cos(t),y+9*sin(t)),q=L(x+31*cos(t),y+31*sin(t));if(p<0||q<0)ok=false;a+=p;b+=q}
   if(!ok)continue;const c=L(x,y),v=b/12-a/12*.8-c*.2-Math.abs(y-cy+22)*.12;if(v>best){best=v;ex=x;ey=y}
  }
 }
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
  const u=(x-350)/330,v=(y-cy-high*.12)/high,body=1-ease(.35,1.3,u*u+v*v),eye=ex&&!small?ease(27,19,Math.hypot(x-ex,y-ey)):0;
  const tone=(168+62*l/255+22*body)*e,f=[tone*(1.02+.06*body),tone*(1.03-.05*body),tone*(1.03-.1*body)],k=shown*(.6+.4*q);
  for(let c=0;c<3;c++){const p0=Math.min(255,f[c]),pale=p0+(d[i+c]*.9-p0)*eye;d[i+c]=pale+(d[i+c]-pale)*k}
  const clear=a*Math.max(eye,clamp(.5+.48*body+(l-m)/300,.35,1));d[i+3]=clear+(a-clear)*shown
 }
 paper.putImageData(img,0,0);painted=mine;return paper.canvas
}
// Small copies for lists and panels.
async function shoot(id){
 if(!growOf(id))return;const key=()=>{const g=growOf(id);return g&&g.size+'/'+g.hue},was=key();if(shotOf[id]===was&&shots[id])return;
 if(growOf(id).size<MID&&growOf(id).hue<2){delete shots[id];shotOf[id]=was;return}
 const full=await growPicture(id);
 if(!growOf(id))return;const [, ,w,h]=bounds[picOf(id)],k=Math.min(840/w,862/h),s=document.createElement('canvas');s.width=420;s.height=Math.round(420*h/w);
 s.getContext('2d').drawImage(full,500-w*k/2,500-h*k/2,w*k,h*k,0,0,s.width,s.height);shots[id]=s.toDataURL('image/webp',.86);shotOf[id]=was
}
const shotOf={};
let shooting=null;
function growShots(){return shooting??=(async()=>{for(const id of [...user.owned]){const g=growOf(id);if(g&&shotOf[id]!==g.size+'/'+g.hue)try{await shoot(id);await new Promise(ok=>setTimeout(ok,50))}catch{}}updateHeader()})().finally(()=>shooting=null)}
setTimeout(growShots,400);setInterval(growTick,2000);setInterval(()=>{if(user.owned.some(growOf))save()},30000);
