// Eksplorasi: wade through a swamp seen from above, scoop with a basket, then brush the leaves aside.
// newTrip(), walkStep(), scoopAt() and basketStep() hold the rules and never touch the page, so they can be tested alone.
// World units: the map is 3 wide and 2 high. The screen shows VIEW units from top to bottom.
const MAP_W=3,MAP_H=2,REACH=.14,VIEW=.8;
const places=[
 // name, rivals beaten to open, menu picture, chance of white/purple/gold/red bubbles, Rare share of white, strength bonus, bubble time, ground note
 ['Sawah Padi',0,'place/sawah.webp',[95.5,4.5,0,0],12,0,1,'Luas, ikan ikut waktu dan cuaca'],
 ['Paya Ketapang',1,'place/0.webp',[91.5,8,.5,0],16,1,1,'Banyak daun kering'],
 ['Tasik Teratai',2,'place/1.webp',[88,10,2,0],20,3,1,'Buih emas ada di sini'],
 ['Sungai Buluh',4,'place/2.webp',[85,10.5,3.8,.7],24,6,.8,'Buih cepat hilang'],
 ['Paya Air Hitam',6,'place/3.webp',[78,14.5,5.7,1.8],28,9,1,'Ikan paling jarang']];
// Open water on each map, as corners in fractions of the map. Bubbles and the player stay inside.
const shores=[
 [.02,.04,.75,.04,.83,.2,.85,.42,.81,.58,.7,.68,.54,.76,.42,.92,.29,.88,.23,.74,.22,.62,.1,.58,.09,.45,.03,.4],
 [.37,.07,.97,.07,.97,.36,.88,.5,.72,.67,.56,.82,.5,.95,.05,.95,.05,.74,.16,.62,.21,.44,.31,.26],
 [.04,.04,.5,.04,.54,.16,.64,.32,.78,.42,.97,.42,.97,.95,.44,.95,.43,.86,.4,.72,.32,.5,.2,.4,.04,.38],
 [.03,.64,.2,.47,.45,.34,.64,.18,.8,.05,.97,.05,.97,.42,.78,.52,.7,.7,.58,.84,.4,.95,.03,.95],
 [.42,.06,.8,.06,.72,.3,.67,.5,.77,.66,.77,.85,.72,.95,.13,.95,.11,.8,.23,.62,.34,.44]].map(a=>a.reduce((l,v,i)=>(i%2?l[l.length-1].push(v*MAP_H):l.push([v*MAP_W]),l),[]));
function wet(place,x,y){
 let into=false;const w=shores[place];
 for(let i=0,j=w.length-1;i<w.length;j=i++){const [a,b]=w[i],[c,d]=w[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)into=!into}
 return into
}
// Grass that sways and can hide a fish: x, y in fractions of the map, picture, size.
const reeds=[
 [[.34,.3,1,.27],[.47,.2,2,.27],[.62,.42,3,.22],[.3,.52,2,.24],[.71,.3,1,.26],[.44,.72,3,.22],[.58,.62,2,.24]],
 [[.4,.32,3,.22],[.56,.2,2,.24],[.8,.2,1,.25],[.3,.62,2,.25],[.52,.74,3,.22],[.74,.5,2,.24]],
 [[.2,.2,2,.24],[.42,.24,3,.22],[.62,.45,2,.25],[.8,.62,1,.26],[.56,.72,3,.22],[.72,.84,2,.25]],
 [[.16,.66,2,.25],[.36,.52,3,.22],[.6,.34,2,.24],[.84,.2,1,.25],[.46,.78,1,.24],[.7,.5,3,.22]],
 [[.5,.22,3,.21],[.66,.2,2,.23],[.4,.56,2,.24],[.6,.64,1,.24],[.28,.78,3,.22],[.7,.8,2,.24]]];
const NETS=3,NET_MS=600000,BUCKET=10,TRIP_TIME=120,SCOOPS=10;
const RUN=.62,CALM=.36;
// Bubbles by kind: seconds on screen, how easily the fish is frightened, colour, sign.
const signs=[[12,.8,'#ffffff',''],[9,1,'#c98bff','Buih ungu! Ikan Epic'],[7,1.25,'#ffd24a','Buih emas! Ikan Legendary'],[8,1.5,'#ff5a4a','BUIH MERAH! Ikan Mythic']];
// Saves from before the swamp had Paya Ketapang open from the start, so it stays open.
const oldSave=!!user.trip&&user.trip.v!==2;
user.trip=Object.assign({nets:NETS,at:Date.now(),bucket:[]},user.trip,{v:2});
if(oldSave)user.trip.ketapang=true;
user.trip.nets=Math.min(NETS,user.trip.nets);if(!Array.isArray(user.trip.bucket))user.trip.bucket=[];
// Only the first place is open to players for now; the others are being remade like it. The owner's test menu sets allPlaces.
const OPEN_PLACES=1,placeOpen=i=>i<OPEN_PLACES||!!window.allPlaces||i===1&&!!window.payaTrip; // payaTrip: paya.js, only loaded for the owner
let trip=null;
const pond=$('pond'),pc=pond.getContext('2d');
// Trips that wait. extra: trips given as a gift; they come on top and are used last.
function nets(){return ownNets()+(user.trip.extra||0)}
function ownNets(){
 const u=user.trip;
 if(u.nets>=NETS){u.at=Date.now();return u.nets}
 const n=Math.max(0,Math.floor((Date.now()-u.at)/NET_MS));
 if(n){u.nets=Math.min(NETS,u.nets+n);u.at+=n*NET_MS}
 return u.nets
}

// ---- Rules ----
const pick=(odds,rnd)=>{let roll=rnd()*odds.reduce((a,b)=>a+b,0);const i=odds.findIndex(n=>(roll-=n)<0);return i<0?0:i};
const looksOf=rank=>types.map((v,i)=>v===ranks[rank]&&i!==BABY&&!limitedFish.has(i)?i:-1).filter(i=>i>=0);
// Pick a rarity by odds (in the order of ranks: Common, Rare, Epic, Legendary, Mythic, Uncommon), then any design of that rarity.
function randomLook(odds,rnd=Math.random){let r=pick(odds,rnd);while(r&&!looksOf(r).length)r--;const l=looksOf(r);return l[Math.floor(rnd()*l.length)]}
function wildFish(place,rank,rnd=Math.random,sky=null,group=''){
 // Of the plain ones more than half are Uncommon.
 const odds=[0,0,0,0,0,0];odds[rank===0&&rnd()<.55?5:rank]=1;
 // Half of the plain fish of the field are parents the player still needs for the Buku Baka, in the sex he lacks.
 const want=!place&&rank===0&&rnd()<.5?window.bakaWant?.(sky||skyNow()):null,wish=want?.length?want[Math.floor(rnd()*want.length)]:null;
 const look=wish?wish[0]:place?randomLook(odds,rnd):skyLook(rank,sky||skyNow(),rnd,group),r=ranks.indexOf(types[look]),gene=()=>clamp(Math.round(42+step(r)*6+places[place][5]+rnd()*14),30,85);
 return {rank:r,look,sex:wish?.[1]||(rnd()<.5?'Jantan':'Betina'),hpG:gene(),atkG:gene(),gen:1,wild:places[place][0]}
}
function newTrip(place,rnd=Math.random){
 return {place,x:MAP_W/2,y:MAP_H/2,a:-PI/2,v:0,step:0,time:TRIP_TIME,scoops:SCOOPS,mode:'walk',dip:0,next:1.2,bubbles:[],used:[],mud:[],rings:[],events:[],basket:null,tufts:reeds[place].map(([x,y,pic,size])=>({x:x*MAP_W,y:y*MAP_H,pic,size,bend:0,near:0})),got:{fish:0,coins:0,litter:0}}
}
const tip=T=>T.fp?spotOf(T):({x:T.x+cos(T.a)*REACH,y:T.y+sin(T.a)*REACH});
// Rare bubbles always open within reach of a calm walk.
function spawnBubble(T,rnd=Math.random,force=-1){
 if(T.fp)return sawahBubble(T,rnd,force);
 const odds=[...places[T.place][3]];if(!looksOf(4).length)odds[3]=0;
 const kind=force>=0?force:pick(odds,rnd),life=signs[kind][0]*places[T.place][6],far=Math.min(1.15,CALM*life*.6),p=tip(T);
 // About a third of the plain ones hide in a clump of grass, which shakes.
 const free=T.tufts.filter(g=>{const d=Math.hypot(g.x-p.x,g.y-p.y);return d>.3&&d<1.2&&!T.bubbles.some(b=>Math.hypot(b.x-g.x,b.y-g.y)<.3)});
 if(!kind&&free.length&&rnd()<.35){const g=free[Math.floor(rnd()*free.length)],b={x:g.x,y:g.y,kind,life,full:life,fear:0,seed:rnd()*9,tuft:g};T.bubbles.push(b);T.events.push(['bubble',b]);return b}
 for(let i=0;i<150;i++){
  const a=rnd()*2*PI,d=.42+rnd()*Math.max(.08,far-.42),x=p.x+cos(a)*d,y=p.y+sin(a)*d*(kind?1:.75);
  if(!wet(T.place,x,y)||T.bubbles.some(b=>Math.hypot(b.x-x,b.y-y)<.32))continue;
  const b={x,y,kind,life,full:life,fear:0,seed:rnd()*9};T.bubbles.push(b);T.events.push(['bubble',b]);return b
 }
 return null
}
// input: x, y direction and how hard the stick is pushed (0 to 1).
function walkStep(T,dt,input,rnd=Math.random){
 if(T.mode==='walk'){
  T.time=Math.max(0,T.time-dt);
  const m=Math.min(1,Math.hypot(input.x,input.y)),want=m<.12?0:m*RUN;
  T.v+=(want-T.v)*Math.min(1,dt*9);
  if(want){const to=Math.atan2(input.y,input.x),turn=Math.atan2(sin(to-T.a),cos(to-T.a));T.a+=turn*Math.min(1,dt*9);
   // Slide along the bank instead of stopping dead.
   const nx=T.x+cos(to)*T.v*dt,ny=T.y+sin(to)*T.v*dt;if(wet(T.place,nx,ny)){T.x=nx;T.y=ny}else if(wet(T.place,nx,T.y))T.x=nx;else if(wet(T.place,T.x,ny))T.y=ny}
  const was=Math.floor(T.step);T.step+=T.v*dt*9;
  if(T.v>.05&&Math.floor(T.step)!==was){T.events.push(['step',T.v>CALM]);T.rings.push({x:T.x,y:T.y,t:0,big:T.v>CALM});if(T.v>CALM)T.mud.push({x:T.x+(rnd()-.5)*.08,y:T.y+(rnd()-.5)*.08,t:0})}
  if((T.next-=dt)<=0){T.next=6+rnd()*9;if(T.bubbles.length<3)spawnBubble(T,rnd)}
  const p=tip(T);
  for(const g of T.tufts){const n=Math.hypot(g.x-T.x,g.y-T.y)<.15&&T.v>.05;if(n&&!g.near)T.events.push(['rustle']);g.near=n;g.bend+=((n?clamp((g.x-T.x)*7,-1,1)||.6:0)-g.bend)*Math.min(1,dt*7)}
  for(const b of T.bubbles){
   b.life-=dt;
   const near=clamp(1-Math.hypot(b.x-p.x,b.y-p.y)/.8,0,1);
   b.fear=clamp(b.fear+(clamp((T.v-CALM)/(RUN-CALM),0,1)*near*2.4*signs[b.kind][1]-.15)*dt,0,1);
   if(b.fear>=1){b.gone=1;T.events.push(['flee',b])}else if(b.life<=0){b.gone=1;if(b.kind)T.events.push(['late',b])}
  }
  T.bubbles=T.bubbles.filter(b=>!b.gone)
 }
 if(T.mode==='dip'){T.v*=.8;T.dip+=dt;if(!T.checked&&T.dip>=.35){T.checked=true;scoopAt(T,rnd)}if(T.dip>=.85)T.mode='basket'}
 for(const k of ['mud','rings','used'])T[k]=T[k].filter(o=>(o.t+=dt)<(k==='mud'?4:k==='rings'?1.1:40))
}
function startScoop(T){if(T.mode!=='walk'||T.scoops<1||T.time<=0)return false;T.mode='dip';T.dip=0;T.checked=false;T.scoops--;return true}
const covers=['leaf1','leaf2','leaf3','grass','mud','twig'],litter=['plastic','bottle','can'];
// What a scoop holds: a fish, something useful, or rubbish.
function scoopAt(T,rnd=Math.random){
 const p=tip(T),b=T.bubbles.filter(o=>Math.hypot(o.x-p.x,o.y-p.y)<.2).sort((m,n)=>n.kind-m.kind)[0],stale=T.used.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<.26),rare=places[T.place][4];
 let what='fish',rank=0;
 if(b){
  T.bubbles.splice(T.bubbles.indexOf(b),1);
  if(b.kind)rank=b.kind+1;
  else{const r=pick([25,10,65-rare,rare],rnd);what=['trash','useful','fish','fish'][r];rank=r===3?1:0}
 }else{const r=pick(stale?[95,5,0,0]:[60,15,20,5],rnd);what=['trash','useful','fish','fish'][r];rank=r===3?1:0}
 T.used.push({...p,t:0});
 fillBasket(T,what,what==='fish'?wildFish(T.place,rank,rnd):null,rnd)
}
function fillBasket(T,what,fish,rnd=Math.random){
 const key=T.fp&&!T.paya&&(what==='trash'||what==='useful')?keyDraw(T,rnd):-1;if(key>=0)what='kunci';
 const B=T.basket={what,items:[],x:(rnd()-.5)*.5,y:(rnd()-.5)*.44,t:0,open:0,wiggle:.9+rnd()*1.4};
 if(what==='fish')B.fish=fish;if(key>=0)B.id=key;
 if(what==='eel')B.eel=newEel(rnd);
 if(what==='useful')B.gift=rnd()<.6?['coins',20+Math.floor(rnd()*5)*10]:['food',2];
 const add=(kind,x,y,s,over=false)=>B.items.push({kind,x,y,s,over,a:rnd()*2*PI,vx:0,vy:0,spin:0});
 // Nine wide covers in a ring, a middle one on top, so the catch is well hidden.
 const wide=['leaf1','leaf3','leaf2','mud','grass'],a0=rnd()*6;
 for(let i=0;i<9;i++){const a=a0+i*2.4,d=i<5?.23:.1;add(wide[Math.floor(rnd()*(i<5?3:5))],B.x+cos(a)*d,B.y+sin(a)*d,.74+rnd()*.12,true)}
 add(rnd()<.5?'mud':'leaf3',B.x,B.y,.8,true);
 for(let i=0;i<4;i++){const a=rnd()*2*PI,d=.4+rnd()*.25;add(covers[Math.floor(rnd()*covers.length)],cos(a)*d,sin(a)*d,.42+rnd()*.16)}
 const n=what==='trash'?1+Math.floor(rnd()*2):rnd()<.2?1:0;
 for(let i=0;i<n;i++)add(litter[Math.floor(rnd()*3)],B.x+(rnd()-.5)*.6,B.y+(rnd()-.5)*.5,.5);
 T.events.push(['lift',what])
}
// A stroke pushes everything it touches the way the finger moves. Basket units: 1 is the rim.
function sweep(T,x,y,dx,dy,most=99){
 const B=T.basket;if(!B||B.open)return 0;
 const d=Math.hypot(dx,dy);if(d<.012)return 0;
 let hit=0;
 for(let n=B.items.length-1;n>=0&&hit<most;n--){
  const i=B.items[n];if(i.off||Math.hypot(i.x-x,i.y-y)>=i.s*.42)continue;
  i.off=true;i.vx=dx/d*(2.2+Math.random());i.vy=dy/d*(2.2+Math.random());i.spin=(Math.random()-.5)*9;hit++;
  if(litter.includes(i.kind)){T.got.litter++;T.got.coins+=5;T.events.push(['litter',i])}
 }
 if(hit)T.events.push(['swipe']);
 return hit
}
const uncovered=B=>!B.items.some(i=>!i.off&&i.over);
function basketStep(T,dt){
 const B=T.basket;if(!B)return;
 B.t+=dt;
 for(const i of B.items)if(i.off){i.x+=i.vx*dt;i.y+=i.vy*dt;i.a+=i.spin*dt}
 if(!B.open&&uncovered(B)){B.open=.001;T.events.push(['open',B])}
 else if(B.open&&B.eel)eelStep(T,B,dt);
 else if(B.open){B.open+=dt;if(B.open>(B.what==='fish'?.75:1.25)&&!B.done){B.done=true;T.events.push(['done',B])}}
}

// ---- Screens ----
function tripMenu(){
 if(!user.owned.length)return confirmFish(requested);
 if(user.trip.bucket.length)return sortView();
 if(!user.trained.cedok&&!window.allPlaces)return trainAsk(); // the first visit is always the practice
 const n=nets(),wait=ownNets()<NETS?' · Tambah 1 dalam '+minutes(user.trip.at+NET_MS-Date.now()):'';
 show('Eksplorasi','<p>Trip '+n+'/'+NETS+wait+'</p>'+skyBar()+'<div class="twoBars">'+hartaBar()+mythBar()+'</div>'+'<section class="places">'+places.map(([name,,pic,,,,,note],i)=>{const shut=!placeOpen(i);return '<button data-place="'+i+'" '+(shut?'disabled':'')+' style="background-image:linear-gradient(#0010143a,#001014d9),url('+pic+')"><b>'+name+'</b><em>'+(shut?'Akan datang':i===1&&window.payaTrip?'<span class="r3">Percubaan OWNER</span>':!i&&!user.trip.lucky?'<span class="r2">Trip pertama: EPIC pasti keluar!</span>':!i&&user.trip.dry>=DRY?'<span class="r2">Trip ini: EPIC pasti keluar!</span>':!i&&user.trip.dry>1?'<span class="r2">EPIC pasti dalam '+(DRY+1-user.trip.dry)+' trip</span>':note)+'</em></button>'}).join('')+'</section><button id="tripHelp">Cara mencari ikan</button>');
 $('mythBar').onclick=mythView;$('hartaBar').onclick=()=>hartaBook();$('tripHelp').onclick=tripHelp;$('skyList').onclick=skyList;
 for(const b of $('inside').querySelectorAll('[data-place]'))b.onclick=()=>startTrip(+b.dataset.place)
}
// The Mythic is teased, never shown: a shadow with a beam that uncovers a little at a time. Who has raised one sees it whole.
function mythPic(size){const id=looksOf(4)[0],src=(size==='big'?'fish/':'thumb/')+(id+1)+'.webp';return foundKind(id)?'<span class="myth '+size+'"><img alt="'+catalog[id]+'" src="'+src+'"></span>':'<span class="myth '+size+' hid"><img alt="" src="'+src+'"><img class="lit" alt="" src="'+src+'"></span>'}
function mythBar(){const id=looksOf(4)[0],met=foundKind(id);return '<button id="mythBar">'+mythPic('small')+'<span><b>'+(met?catalog[id]:'Ikan Misteri')+'</b><small>'+(met?'Mythic · Awak antara yang bertuah!':'Mythic · Paling susah dijumpai di sawah')+'</small></span></button>'}
function mythView(){
 const id=looksOf(4)[0],met=foundKind(id);
 show(met?catalog[id]:'Mythic misteri',mythPic('big')+'<p>'+(met?'Awak dah jumpa ikan paling langka di Sawah Padi.':'Lebih kurang <b>sekali dalam 200 trip</b>, bila-bila masa dan di mana-mana.')+' Nampak <b>kelibat merah</b> melompat? Dia mungkin lalu saja, tapi kadang-kadang <b>buih merah</b> menyusul. Pergi perlahan, dia mudah terkejut.</p><button id="mythBack" class="gold">Kembali</button>');
 $('mythBack').onclick=tripMenu
}
function tripHelp(){
 const dot=(c,s)=>'<p><i class="dot" style="background:'+c+'"></i>'+s+'</p>';
 show('Cara mencari ikan','<button id="trainA" class="gold">Latihan cedok</button><button id="trainB" class="gold">Latihan ular</button><p><b>Seret</b> di sebelah kiri untuk berjalan. Seret jauh untuk laju.</p><p>Cari <b>buih</b>. Dah dekat, tekan <b>Perlahan</b>, kemudian <b>Sodok</b>. Jalan laju dekat buih buat ikan lari.</p><p><b>Epic dan Legendary</b> keluar ikut waktu dan cuaca, dan setiap kumpulan ada tempat kegemaran. Buih ungu tak muncul? Jalan ke kawasan lain. Tengok <b>Jadual</b>.</p><p>Di <b>Sawah Padi</b>, seret kanan untuk pusing pandangan. Ikan tak nampak: cari buih, air berkocak, atau padi yang bergegar.</p><p><b>Ular sawa</b> menjaga ikan rare. Dekati perlahan, kemudian <b>tahan Sodok</b> masa dia tak pandang. Keluar <b>mata kuning</b>: lepas atau berhenti berjalan sebelum bar kuning habis. <b>Mata merah</b>: diam, jangan tekan, jangan berjalan. Bar penuh, ikan dapat.</p><p><b>Harta Kampung</b>: setiap trip ada satu barang lama tertimbus. Ikut <b>cahaya emas</b>, sodok, dan kumpul dalam <b>Buku Sawah</b>. Kadang-kadang ada <b>peti berkunci</b>: sodok merata sawah untuk cari 3 kunci dia.</p><p><b>Belut</b>: tekan 3 kali cepat, dapat '+EEL_COINS+' syiling. <b>Lintah</b>: leret jari untuk buang.</p><p>Dalam bakul, <b>selak</b> daun dengan jari untuk tengok apa yang ada.</p>'+dot('#fff','Putih: Common atau Rare, mungkin sampah')+dot('#c98bff','Ungu: Epic')+dot('#ffd24a','Emas: Legendary')+dot('#ff5a4a','Merah: Mythic')+'<p>Satu trip ada '+SCOOPS+' sodokan dan 2 minit. Sawah Padi ada 3 minit. Masa berhenti semasa menyelak bakul. Setiap plastik, botol dan tin bernilai 5 syiling.</p><button id="tripBack">Pilih tempat</button>');
 $('tripBack').onclick=tripMenu;$('trainA').onclick=()=>startTrain('cedok');$('trainB').onclick=()=>startTrain('ular')
}
const art={};
function loadArt(names){for(const n of names)if(!art[n]){const i=new Image;i.onerror=()=>delete art[n];i.src='explore/'+n+'.webp';art[n]=i}}
const loaded=i=>i&&i.complete&&i.naturalWidth;
function startTrip(i,practice=null){
 if(i===1&&!practice&&window.payaTrip)return payaTrip();
 if(!practice){if(!placeOpen(i)||user.trip.bucket.length)return;
 if(!nets())return notify('Trip habis. Tunggu sekejap');
 if(!i&&!user.trained.cedok&&!window.allPlaces)return trainAsk()}
 loadArt([...(i?['map'+(i+1)]:['sawah','pano','hands','bank1','bank2','bank3','bank4','rice1','rice2','rice3','rice4','snakeside','snaketurn','snakestare','snake2','eye2','eye3','foam','lay1','lay2','dragonfly','splash','eel','leech']),'walk1','walk2','walk3','walk4','scoop','basket','coin','tuft1','tuft2','tuft3',...covers,...litter]);
 if(!practice){ownNets()?user.trip.nets--:user.trip.extra--;save()}
 $('tripName').textContent=places[i][0];$('hub').hidden=true;$('trip').hidden=false;$('reveal').hidden=true;$('sweepAll').hidden=true;$('scoop').hidden=false;$('slow').hidden=$('hurry').hidden=true;tripOn=true;
 if(panel.open)panel.close();
 clearTimeout(timer);$('notice').textContent='';
 stick=null;trip=practice?practice():i?newTrip(i):newSawah();if(!practice&&!i&&!user.trip.lucky)firstTrip(trip);else{if(!practice&&!i&&(user.trip.dry||0)>=DRY)sureTrip(trip);if(!practice&&!i&&hartaPlace(trip,petiDue()?PETI:hartaDraw(hartaHas)))loadArt(['h'+(trip.harta.id+1),...keyArt])}petiHud();trip.last=0;rainSound(trip.sky?.wet);
 say(i?'Seret di kiri untuk berjalan. Cari buih!':'Cari buih! Dekat buih, tekan Perlahan',practice?.01:5);tripHud()
}
function say(text,time=1.8){$('tripTip').textContent=text;trip.tip=time}
function tripHud(){
 const T=trip,s=Math.ceil(T.time),text=T.train?'Latihan':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 if($('tripTime').textContent!==text){$('tripTime').textContent=text;$('tripTime').classList.toggle('low',s<=15)}
 const bag='Sodok '+T.scoops+' · Baldi '+(T.pail||user.trip.bucket).length;if($('nets').textContent!==bag)$('nets').textContent=bag
}
function endTrip(why=''){
 const T=trip;if(!T)return;if(T.paya)return payaEnd(why);if(T.train)return endTrain(false);
 const help=T.got.fish||T.got.coins?growBoost(8):'';
 user.coins+=T.got.coins;
 // Trips of a minute or more without an Epic or better are counted; after five of them the next one holds an Epic for sure.
 if(T.fp&&!T.got.epic&&T.time<SAWAH_TIME-60)user.trip.dry=(user.trip.dry||0)+1;
 const sum=[T.got.fish+' ikan'];if(T.got.coins)sum.push('+'+T.got.coins+' syiling');
 if(T.got.coins)sfx('coin');
 trip=null;stick=null;tripOn=false;rainSound('');$('trip').classList.remove('scene');$('trip').hidden=true;save();mainMenu();
 const note=(why?why+' ':'')+(T.got.fish||T.got.coins?'Dapat '+sum.join(', '):'Baldi kosong')+(help?'.'+help:'');
 if(user.trip.bucket.length)sortView(note);else notify(note)
}
// Back to walking, or home when the trip is over.
function nextScoop(){
 const T=trip;if(!T)return;
 T.basket=null;$('reveal').hidden=true;$('sweepAll').hidden=true;
 if(T.train&&T.got.fish)return endTrain(true);
 if(user.trip.bucket.length>=BUCKET)return endTrip('Baldi penuh.');
 if(T.scoops<1)return endTrip('Sodokan habis.');
 if(T.time<=0)return endTrip('Masa tamat.');
 T.mode='walk';$('scoop').hidden=false;tripHud()
}
function reveal(){
 if(trip.paya)return payaReveal();
 const T=trip,f=T.basket.fish,keep=!T.train||T.train==='cedok'&&!user.trained.cedok;
 if(keep)user.trip.bucket.push(f);knowSpot(f);T.got.fish++;if(!T.train){did('ikan');if([2,3,4].includes(f.rank)){T.got.epic=1;user.trip.dry=0}}if(T.gotFirst)user.trip.lucky=1;T.mode='show';save();tripHud();
 $('sweepAll').hidden=true;$('tripTip').textContent='';
 const last=user.trip.bucket.length>=BUCKET||T.scoops<1||T.time<=0;
 $('reveal').innerHTML='<img alt="" src="fish/'+(BABY+1)+'.webp"><div><b class="r'+f.rank+'">'+ranks[f.rank]+'</b><h3>Anak ikan rahsia</h3><p>'+f.sex+' · Kekuatan '+strength(f)+'<br>'+(!T.train?'Besarkan dia untuk tahu dia ikan apa.<br>Sodokan tinggal '+T.scoops:keep?'Ikan pertama awak dari sawah!':'Ini latihan, ikan dilepaskan.')+'</p><button id="goOn">'+(last?'Pulang':'Teruskan')+'</button>'+(!T.train&&f.rank>2&&f.rank<5?'<button id="revShare">Kongsi</button>':'')+'</div>';if($('revShare'))$('revShare').onclick=()=>shareView({look:BABY,rank:f.rank,power:strength(f)});
 $('reveal').className='glow'+f.rank;$('reveal').hidden=false;
 setTimeout(()=>sfx('found'+f.rank),480);
 $('goOn').onclick=()=>{if(trip===T&&T.mode==='show')nextScoop()}
}
// Catching one shows where its group keeps; what it is stays hidden until it is grown.
function knowSpot(f){const k=whenOf[f.look]??(legends.some(l=>l.id===f.look)?'L'+f.look:'');user.spots??=[];if(k&&!user.spots.includes(k))user.spots.push(k)}
const wildPrice=f=>Math.round(WILD_VALUE[f.rank]*.4); // a youngster not yet grown: less than half
function sortView(note=''){
 const b=user.trip.bucket,room=user.slots-user.owned.length;
 if(!b.length){panel.close();return}
 show('Baldi · '+b.length+' ikan','<p>'+(note?note.replace(/\.$/,'')+'. ':'')+(room>0?'Slot kosong: '+room:'Akuarium penuh')+'. Besarkan dulu, harga jual dia lebih dua kali ganda.</p><section class="babies">'+b.map((x,i)=>'<article><img alt="" src="thumb/'+(BABY+1)+'.webp"><b>Anak ikan rahsia</b><em><span class="r'+x.rank+'">'+ranks[x.rank]+'</span> · '+x.sex+'<br>Kekuatan '+strength(x)+'</em><button data-keep="'+i+'" '+(room>0?'':'disabled')+'>Simpan</button><button data-sell="'+i+'">Jual '+wildPrice(x)+'</button></article>').join('')+'</section><button id="sellAll">Jual semua · '+b.reduce((n,x)=>n+wildPrice(x),0)+' syiling</button>'+(room>0||user.slots>=MAX_SLOTS?'':'<button id="wSlot" '+(user.coins<250?'disabled':'')+'>Tambah slot · 250</button>')+(room>0?'':'<button id="wSell">Jual ikan lama</button>'));if($('wSell'))$('wSell').onclick=()=>sellView(()=>sortView());
 const each=(key,f)=>{for(const e of $('inside').querySelectorAll('[data-'+key+']'))e.onclick=()=>{const y=panel.scrollTop;f(b.splice(+e.dataset[key],1)[0]);save();sortView();panel.scrollTop=y}};
 each('keep',x=>adopt({...x,grow:true}));each('sell',x=>user.coins+=wildPrice(x));
 $('sellAll').onclick=()=>{if(b.some(x=>x.rank===4)&&!b.sure){b.sure=1;sfx('no');$('sellAll').textContent='Ada ikan Mythic! Tekan lagi kalau betul nak jual semua';return}let n=0;for(const x of b.splice(0))n+=wildPrice(x);user.coins+=n;save();panel.close();notify('+'+n+' syiling')};
 if($('wSlot'))$('wSlot').onclick=()=>{if(user.coins<250||user.slots>=MAX_SLOTS)return;user.coins-=250;user.slots++;save();sortView()}
}

// ---- Events from the rules ----
function tripEvent([name,x]){
 const T=trip;if(T.paya){payaEvent([name,x]);if(trip!==T)return}
 if(name==='bubble'){if(x.tuft)sfx('swipe');else if(x.kind){say(signs[x.kind][3],3);sfx('sign'+x.kind)}else sfx('pop')}
 if(name==='slip')T.slipped=true;
 if(name==='lucky')say('Buih UNGU! Ikut anak panah, jalan perlahan',7);
 if(name==='glint')say(x?'Cahaya emas tu masih menunggu':'Ada cahaya emas! Harta Kampung tertimbus di situ',4);
 if(name==='dig')say('Harta dalam lumpur! Dekat lagi, kemudian Sodok',4);
 if(name==='peek'){$('tripTip').textContent='';sfx('splash');sfx('flee')}
 if(name==='peeked')say('Kelibat merah tadi... Mythic!',3)
 if(name==='snake'){sfx('danger');$('trip').classList.add('scene');$('tripTip').textContent='';stick=look=peel=null}
 if(name==='hiss')sfx('snake');if(name==='warn')sfx('beware');
 if(name==='look')sfx('stare');
 if(name==='sceneEnd'){if(!T.train)T.slow=true;$('trip').classList.remove('scene');say('Dekat perlahan-lahan. Tahan Sodok. Keluar kuning, lepas!',4)}
 if(name==='sneaked'){if(!T.train&&!user.trained.ular){user.trained.ular=1;save()}$('scoop').hidden=true;sfx('scoop');say('Senyap gila! Dapat!',1.4)}
 if(name==='snakeGone')say('Ular dah pergi, ikan pun lari',2.4);
 if(name==='bite'){sfx('bitten');$('scoop').hidden=true;$('tripTip').textContent='';stick=look=null;const b=T.train?[]:user.trip.bucket,f=b.length?b.splice(Math.floor(Math.random()*b.length),1)[0]:null;if(f)T.got.fish=Math.max(0,T.got.fish-1);T.biteNews=f?'Seekor anak ikan '+ranks[f.rank]+' terlepas':'Nasib baik baldi kosong';save();tripHud()}
 if(name==='freed')nextScoop();
 if(name==='leech'){say('Lintah! Leret jari untuk buang',4);sfx('leech')}
 if(name==='leechOff'){sfx(x?'leechOff':'leech');say(x?'Eee! Dah buang':'Lintah dah kenyang, dia jatuh sendiri',1.6)}
 if(name==='eelGrab'){sfx(x.won?'coin':'eel');say(x.won?'Dapat belut! +'+EEL_COINS+' syiling':'Licin! Lagi '+x.eel.hp+' kali',1.2)}
 if(name==='eelLost'){sfx('miss');say('Belut terlepas!',1.2)}
 if(name==='step'){sfx(x?'splash':'step');if(x)spray(T,5,T.x,T.y,.45)}
 if(name==='rustle'||name==='brush')sfx('rustle');
 if(name==='wade'){sfx(x?'wadeFast':'wade');if(x)spray(T,6,T.x+cos(T.a)*.6,T.y+sin(T.a)*.6,.5)}
 if(name==='stir')sfx('pop')
 if(name==='dart'){sfx('flee');T.rings.push({x:x.x,y:x.y,t:0,big:true});if(x.kind>=0||T.warned<2){T.warned++;say(x.home?'Dia lari! Cari padi yang bergegar':'Dia dah lari! Jalan perlahan bila dekat',2.2)}}
 if(name==='flee'){say(x.kind?'Alamak, ikan lari! Jalan perlahan bila dekat':'Ikan lari. Jalan perlahan sikit');sfx('flee');T.rings.push({x:x.x,y:x.y,t:0,big:true})}
 if(name==='late'){say('Terlambat, dia dah hilang');sfx('miss')}
 if(name==='lift'){
  sfx('lift');tripHud();const B=T.basket;
  if(B.fish){B.pic=new Image;B.pic.src='fish/'+(BABY+1)+'.webp'} // what it is stays secret until it is grown
 }
 if(name==='swipe')sfx('swipe');
 if(name==='lift'&&!T.train&&!T.paya)did('cedok');
 if(name==='litter'){if(!T.train&&!T.paya)did('sampah');(T.floats??=[]).push({x:x.x,y:x.y,t:0,text:'+5'});sfx('coin')}
 if(name==='open'){
  $('sweepAll').hidden=true;
  if(x.what==='fish')say('Ada ikan!',1);
  if(x.what==='harta')say(x.id===PETI?'PETI HARTA!':'Eh, apa benda ni?',1.2);
  if(x.what==='kunci'){say('KUNCI!',1.2);sfx('found2')}
  if(x.what==='eel'){say('BELUT! Tekan dia 3 kali cepat!',2.2);sfx('eel')}
  if(x.what==='trash'){if(T.slipped){T.slipped=false;say('Aduh, ikan terlepas celah padi!',1.6)}else say(['Sampah je...','Kosong. Cuba tempat lain','Rumput dan lumpur je'][Math.floor(Math.random()*3)],1.3);sfx('miss')}
  if(x.what==='useful'){const [k,n]=x.gift;if(k==='coins')T.got.coins+=n;else{user.items.food+=n;save()}say(k==='coins'?'Jumpa '+n+' syiling!':'Jumpa '+n+' makanan ikan!',1.3);sfx('coin')}
 }
 if(name==='done')x.what==='fish'?reveal():x.what==='harta'?x.id===PETI?petiFound():hartaFound():x.what==='kunci'?keyFound():nextScoop()
}

// ---- Drawing ----
function glow(x,y,r,color,alpha){const m=pc.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,color);m.addColorStop(1,color+'00');pc.globalAlpha=alpha;pc.fillStyle=m;pc.fillRect(x-r,y-r,2*r,2*r);pc.globalAlpha=1}
function drawBubble(b,S,X,Y){
 const k=b.kind,c=signs[k][2],age=b.full-b.life,fade=Math.min(1,age*3,b.life/2),x=X(b.x)+(b.fear>.35?sin(t*40)*2:0),y=Y(b.y),R=S*(.055+k*.014);
 if(k)glow(x,y,R*(2.6+.4*sin(t*5)),c,.55*fade);
 pc.lineWidth=k?2.5:1.8;pc.strokeStyle=c;
 for(let i=0;i<2+k;i++){const q=(t*(.45+k*.12)+i/(2+k)+b.seed)%1;pc.globalAlpha=(1-q)*.75*fade;pc.beginPath();for(let j=0;j<=28;j++){const a=j/28*2*PI,r=R*(.5+q*1.5)*(1+(k>2?.09:k?.04:0)*sin(a*5+t*7+i));pc.lineTo(x+cos(a)*r,y+sin(a)*r)}pc.stroke()}
 for(let i=0;i<9+k*4;i++){
  const q=(t*(.7+.3*sin(i*5+b.seed))+i*.618)%1,a=i*2.4+b.seed,d=R*.75*Math.sqrt((i*.37)%1),r=S*(.006+.009*((i*.53)%1))*(.4+q);
  const px=x+cos(a)*d,py=y+sin(a)*d;pc.globalAlpha=fade*(q>.85?(1-q)/.15:.95);
  pc.beginPath();pc.arc(px,py,r,0,2*PI);pc.fillStyle=k?c+'99':'#eaffff88';pc.fill();pc.lineWidth=1.2;pc.strokeStyle='#ffffffee';pc.stroke();pc.fillStyle='#fff';pc.fillRect(px-r*.45,py-r*.5,1.6,1.6)
 }
 pc.globalAlpha=1;
 if(b.fear>.3){pc.font='800 '+Math.round(S*.075)+'px Nunito,system-ui';pc.textAlign='center';pc.lineWidth=4;pc.strokeStyle='#00161bd0';pc.fillStyle=b.fear>.65?'#ff7a5c':'#ffd766';pc.strokeText('!',x,y-R*1.3);pc.fillText('!',x,y-R*1.3)}
}
// Bubbles off the screen get an arrow at the edge; white ones only a small pale one.
function drawPointer(b,W,H,X,Y){
 const x=X(b.x),y=Y(b.y);if(b.tuft||x>10&&x<W-10&&y>10&&y<H-10)return;
 const px=clamp(x,38,W-38),py=clamp(y,70,H-38),a=Math.atan2(y-py,x-px);
 pc.save();pc.translate(px,py);pc.rotate(a);const s=b.kind?17+2*sin(t*8):9;pc.globalAlpha=b.kind?1:.6;pc.fillStyle=signs[b.kind][2];pc.strokeStyle='#00161b';pc.lineWidth=3;pc.beginPath();pc.moveTo(s,0);pc.lineTo(-s*.7,-s*.8);pc.lineTo(-s*.3,0);pc.lineTo(-s*.7,s*.8);pc.closePath();pc.stroke();pc.fill();pc.restore()
}
// How each place feels: water colour over the legs, light strength, current x and y, drifting leaves, sounds.
const mood=[
 {tint:'#5d5a2b',light:.5,flow:[.012,.004],leaves:3,frog:.5,bug:.8},{tint:'#6b3a0c',light:.42,flow:[.01,.006],leaves:8,frog:.8,bug:.6},
 {tint:'#0c5a50',light:.34,flow:[.008,.008],leaves:3,frog:.9,bug:.5},{tint:'#1c5742',light:.36,flow:[-.09,.045],leaves:6,frog:.3,bug:.7},
 {tint:'#06181a',light:.26,flow:[.006,.003],leaves:5,frog:1,bug:1,fire:16}];
// Sunlight on the bottom: one seamless tile, moved in two directions and kept inside the water.
const sun=document.createElement('canvas'),lit=document.createElement('canvas'),lc=lit.getContext('2d'),banks=[];
function makeSun(){
 const n=sun.width=sun.height=256,c=sun.getContext('2d'),d=c.createImageData(n,n),q=2*PI/n;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x*q,v=y*q,a=u+.9*sin(v*2+1)+.5*sin(u+v*3),b=v+.9*sin(u*2)+.5*sin(v-u*2+2);
  const k=Math.max(0,1-Math.abs(sin(a*2+sin(b*2)))*1.9)**2+Math.max(0,1-Math.abs(sin(b*2+1.3*sin(a)))*1.9)**2,i=(y*n+x)*4;
  d.data[i]=255;d.data[i+1]=250;d.data[i+2]=215;d.data[i+3]=Math.min(255,k*120)
 }
 c.putImageData(d,0,0)
}
function bankOf(i){
 if(banks[i])return banks[i];
 const m=document.createElement('canvas');m.width=48;m.height=32;const c=m.getContext('2d');c.fillStyle='#fff';c.beginPath();for(const [x,y] of shores[i])c.lineTo(x*16,y*16);c.fill();return banks[i]=m
}
function drawLight(T,W,H,S,X,Y){
 if(!sun.width||sun.width!==256)makeSun();
 const w=Math.ceil(W/4),h=Math.ceil(H/4),f=mood[T.place].flow;if(lit.width!==w||lit.height!==h){lit.width=w;lit.height=h}
 lc.globalCompositeOperation='source-over';lc.clearRect(0,0,w,h);
 const size=S*.5/4,fill=(dx,dy,alpha,z)=>{lc.globalAlpha=alpha;const g=size*z,ox=((X(dx)/4)%g+g)%g-g,oy=((Y(dy)/4)%g+g)%g-g;for(let y=oy;y<h;y+=g)for(let x=ox;x<w;x+=g)lc.drawImage(sun,x,y,g+.5,g+.5)};
 fill(t*(.018+f[0]),t*(.012+f[1]),.75,1);fill(-t*.022+f[0]*t,t*.016+f[1]*t,.55,1.37);
 lc.globalAlpha=1;lc.globalCompositeOperation='destination-in';lc.drawImage(bankOf(T.place),X(0)/4,Y(0)/4,MAP_W*S/4,MAP_H*S/4);
 pc.globalCompositeOperation='lighter';pc.globalAlpha=mood[T.place].light*.42;pc.drawImage(lit,0,0,W,H);pc.globalCompositeOperation='source-over';pc.globalAlpha=1
}
// Small things that live in the swamp. None of them can be caught; they only make it feel alive.
function makeLife(T){
 const L=T.life={fry:[],leaves:[],drops:[],fly:null,wait:3,frog:2+Math.random()*3,bug:1};
 const place=()=>{for(let i=0;i<60;i++){const x=Math.random()*MAP_W,y=Math.random()*MAP_H;if(T.fp){const a=T.x+(x/MAP_W-.5)*4,b=T.y+(y/MAP_H-.5)*2.6;if(!onBank(T,a,b))return [a,b]}else if(wet(T.place,x,y))return [x,y]}return T.fp?[T.x,T.y]:[MAP_W/2,MAP_H/2]};
 for(let g=0;g<5;g++){const [x,y]=place(),a=Math.random()*2*PI;for(let i=0;i<6;i++)L.fry.push({g,x:x+(Math.random()-.5)*.14,y:y+(Math.random()-.5)*.14,a,v:.05,turn:Math.random()*3,s:.016+Math.random()*.012,p:Math.random()*9})}
 for(let i=0;i<mood[T.place].leaves;i++){const [x,y]=place();L.leaves.push({x,y,a:Math.random()*6,pic:'leaf'+(1+i%3),s:.055+Math.random()*.03,vx:0,vy:0,p:Math.random()*9})}
 L.place=place;return L
}
function lifeStep(T,dt){
 const L=T.life||makeLife(T),m=mood[T.place],free=(x,y)=>T.fp?!onBank(T,x,y,.03):wet(T.place,x,y);
 for(const f of L.fry){
  const d=Math.hypot(f.x-T.x,f.y-T.y),scare=.24+T.v*.35;
  if(d<scare){f.a=Math.atan2(f.y-T.y,f.x-T.x)+sin(f.p)*.5;f.v=.75}
  f.v+=((.04+.02*sin(t+f.p))-f.v)*Math.min(1,dt*2.2);
  if((f.turn-=dt)<0){f.turn=.8+Math.random()*2.4;f.a+=(Math.random()-.5)*1.3}
  const x=f.x+cos(f.a)*f.v*dt,y=f.y+sin(f.a)*f.v*dt;if(T.fp&&d>2.4)[f.x,f.y]=L.place();else if(free(x,y)){f.x=x;f.y=y}else f.a+=PI*.6+Math.random()
 }
 for(const l of L.leaves){
  const dx=l.x-T.x,dy=l.y-T.y,d=Math.hypot(dx,dy)||1;if(d<.2){l.vx+=dx/d*(.25+T.v)*dt*3;l.vy+=dy/d*(.25+T.v)*dt*3}
  l.vx*=1-dt*1.3;l.vy*=1-dt*1.3;l.a+=(.05+l.vx*2)*dt;const x=l.x+(m.flow[0]+l.vx)*dt,y=l.y+(m.flow[1]+l.vy)*dt;
  if(free(x,y)&&!(T.fp&&d>2.6)){l.x=x;l.y=y;l.out=0}else if((l.out=(l.out||0)+dt)>(T.fp?.5:4))[l.x,l.y]=L.place(),l.out=0
 }
 for(const d of L.drops){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vz-=2.6*dt}
 L.drops=L.drops.filter(d=>d.z>0&&d.t<1.4);
 if(L.fly){L.fly.t+=dt;if(L.fly.t>L.fly.end)L.fly=null}else if((L.wait-=dt)<0){L.wait=5+Math.random()*8;const a=Math.random()*2*PI;L.fly={t:0,end:7,x:T.x-cos(a)*1.3,y:T.y-sin(a)*1.3,a,p:Math.random()*9}}
 if((L.frog-=dt)<0){L.frog=(2+Math.random()*6)/m.frog;sfx('frog')}
 if((L.bug-=dt)<0){L.bug=(1.6+Math.random()*3)/m.bug;sfx('cricket')}
}
function spray(T,n,x,y,power){for(let i=0;i<n;i++){const a=Math.random()*2*PI,v=(.1+Math.random()*.4)*power;T.life?.drops.push({x:x+cos(a)*.05,y:y+sin(a)*.05,z:.01,vx:cos(a)*v,vy:sin(a)*v,vz:(.35+Math.random()*.7)*power,t:0,r:.4+Math.random()})}}
function drawFry(T,S,X,Y){
 pc.fillStyle='#0a1a14';
 for(const f of T.life.fry){const s=f.s*S,x=X(f.x),y=Y(f.y);pc.save();pc.globalAlpha=.5;pc.translate(x,y);pc.rotate(f.a);const w=sin(t*(8+f.v*30)+f.p)*s*.3;pc.beginPath();pc.moveTo(s,0);pc.quadraticCurveTo(s*.2,-s*.42,-s*.7,w*.4);pc.lineTo(-s*1.25,w-s*.28);pc.lineTo(-s*1.25,w+s*.28);pc.lineTo(-s*.7,w*.4);pc.quadraticCurveTo(s*.2,s*.42,s,0);pc.fill();pc.restore()}
 pc.globalAlpha=1
}
// Copies of a picture in one flat colour (shadows) or darkened, made once. Canvas filters are slow and missing on iPhones.
const copies={};
function copyOf(name,color,flat){
 const key=name+color+flat;if(copies[key])return copies[key];
 const im=art[name];if(!loaded(im))return null;
 const c=document.createElement('canvas'),n=flat?96:256,x=c.getContext('2d');c.width=c.height=n;x.drawImage(im,0,0,n,n);x.globalCompositeOperation='source-atop';x.fillStyle=color;x.fillRect(0,0,n,n);return copies[key]=c
}
function drawTuft(T,g,S,X,Y){
 const name='tuft'+g.pic,im=T.place===4?copyOf(name,'#06100ca0'):T.place?copyOf(name,'#12281c4d'):art[name],dark=copyOf(name,'#000',1);if(!dark||!im)return;
 const hides=T.bubbles.find(b=>b.tuft===g),shake=hides&&(t+hides.seed)%1.1<.5?sin(t*38)*.11:0,s=g.size*S,x=X(g.x),y=Y(g.y);
 if(hides)for(let i=0;i<3;i++){const q=(t*.8+i/3)%1;pc.globalAlpha=(1-q)*.5*Math.min(1,hides.life/2);pc.strokeStyle='#eafff4';pc.lineWidth=1.6;pc.beginPath();pc.ellipse(x,y,s*(.12+q*.28),s*(.08+q*.2),0,0,2*PI);pc.stroke()}
 pc.globalAlpha=1;
 const lean=sin(t*1.5+g.x*5)*.06+g.bend*.5+shake;
 pc.save();pc.translate(x,y);pc.globalAlpha=.28;pc.transform(1,0,lean-.5,.55,0,0);pc.drawImage(dark,-s/2,-s*.96,s,s);pc.restore();
 pc.save();pc.translate(x,y);pc.transform(1,0,-lean,1-Math.abs(g.bend)*.25,0,0);pc.drawImage(im,-s/2,-s*.96,s,s);pc.restore();pc.globalAlpha=1
}
// The player stands in the water: legs fade under it, the body breaks the surface, the basket stays above.
const body=document.createElement('canvas');body.width=body.height=640;const bc=body.getContext('2d');
function drawPlayer(T,S,X,Y){
 const walking=T.mode==='walk',go=walking&&T.v>.04,pic=art[walking?'walk'+(1+(go?Math.floor(T.step*2)%4:0)):'scoop'],z=S*.48,x=X(T.x),y=Y(T.y),bob=go?sin(T.step*PI*2)*.045:sin(t*1.6)*.012,dive=T.mode==='dip'?sin(Math.min(1,T.dip/.62)*PI):0;
 // Wake: a soft V of foam behind the waist.
 pc.save();pc.translate(x,y);pc.rotate(T.a+PI/2);
 const wake=clamp(T.v/RUN,0,1);
 for(const sd of [-1,1])for(let i=0;i<3;i++){pc.globalAlpha=wake*(.34-.1*i);pc.strokeStyle='#f3fff6';pc.lineWidth=2.4-i*.6;pc.beginPath();pc.moveTo(sd*z*.16,z*(.18+i*.03));pc.bezierCurveTo(sd*z*(.23+i*.04),z*.26,sd*z*(.2+i*.06),z*.36,sd*z*(.27+i*.08+.02*sin(t*9+i)),z*(.44+i*.1*wake));pc.stroke()}
 pc.globalAlpha=1;
 // Shadow of the body on the bottom, off to one side.
 pc.save();pc.rotate(-T.a-PI/2);pc.translate(S*.03,S*.04);pc.rotate(T.a+PI/2);glow(0,z*.07,z*.38,'#00100c',.8);glow(0,-z*.29,z*.22,'#00100c',.6);pc.restore();
 if(loaded(pic)){
  bc.globalCompositeOperation='source-over';bc.clearRect(0,0,640,640);bc.drawImage(pic,0,0,640,640);
  // Tint, then thin out, everything below the waist.
  bc.globalCompositeOperation='source-atop';let m=bc.createLinearGradient(0,425,0,505);m.addColorStop(0,mood[T.place].tint+'00');m.addColorStop(1,mood[T.place].tint+'e6');bc.fillStyle=m;bc.fillRect(0,420,640,220);if(T.place===4){bc.fillStyle='#04100f73';bc.fillRect(0,0,640,640)}
  bc.globalCompositeOperation='destination-out';m=bc.createLinearGradient(0,455,0,560);m.addColorStop(0,'#0000');m.addColorStop(1,'#000e');bc.fillStyle=m;bc.fillRect(0,450,640,190);
  pc.rotate(bob);pc.translate(0,-dive*z*.12);pc.drawImage(body,-z/2,-z*.492,z,z)
 }
 // Broken waterline around the waist.
 pc.lineCap='round';
 for(const [wide,alpha] of [[S*.012,.13],[S*.005,.3]]){pc.globalAlpha=alpha+.05*sin(t*3);pc.strokeStyle='#f3fff6';pc.lineWidth=wide;pc.beginPath();for(let i=0;i<=24;i++){const a=.12+i/24*(PI-.24),r=1+.035*sin(t*4+i*.9);pc.lineTo(cos(a)*z*.165*r,z*.2+sin(a)*z*.085*r)}pc.stroke()}
 for(let i=0;i<4;i++){const a=.4+((i*.61+t*.07)%1)*(PI-.8);pc.globalAlpha=.45*Math.max(0,sin(t*2.6+i*2.1));pc.lineWidth=2;pc.beginPath();pc.ellipse(0,z*.2,z*.168,z*.088,0,a,a+.16);pc.stroke()}
 pc.restore();pc.globalAlpha=1
}
function drawAbove(T,W,H,S,X,Y){
 const L=T.life;
 for(const d of L.drops){const x=X(d.x),y=Y(d.y)-d.z*S;pc.fillStyle='#0004';pc.fillRect(X(d.x)-1,Y(d.y),2,1);pc.fillStyle='#f2fffbe0';pc.beginPath();pc.arc(x,y,1.2+d.r*1.6,0,2*PI);pc.fill()}
 const f=L.fly;
 if(f){const x=X(f.x+cos(f.a)*f.t*.42+.1*sin(f.t*2+f.p)),y=Y(f.y+sin(f.a)*f.t*.42+.1*cos(f.t*1.7)),s=S*.034,b=sin(t*70)*.25;
  for(const sh of [1,0]){pc.save();pc.translate(x+sh*S*.05,y+sh*S*.08);pc.rotate(f.a+PI/2+.4*sin(f.t*2));pc.globalAlpha=sh?.22:1;pc.fillStyle=sh?'#000':'#e9fbffa0';for(const sd of [-1,1])for(const k of [-.25,.3]){pc.save();pc.scale(sd,1);pc.rotate(k+b*(k>0?1:-1));pc.beginPath();pc.ellipse(s*.85,-s*.1,s*.85,s*.17,0,0,2*PI);pc.fill();pc.restore()}
   pc.strokeStyle=sh?'#000':'#c22f22';pc.lineWidth=s*.17;pc.lineCap='round';pc.beginPath();pc.moveTo(0,-s*.3);pc.lineTo(0,s*1.35);pc.stroke();pc.fillStyle=sh?'#000':'#5b1712';pc.beginPath();pc.arc(0,-s*.42,s*.2,0,2*PI);pc.fill();pc.restore()}}
 for(let i=0;i<(mood[T.place].fire||0);i++){const x=((i*.381+.02*sin(t*.5+i*3))%1)*MAP_W,y=((i*.617+.03*cos(t*.4+i*5))%1)*MAP_H;glow(X(x),Y(y),S*.045,'#e8ff7a',.75*Math.max(0,sin(t*1.3+i*2.3)))}
 pc.globalAlpha=1;
 const v=pc.createRadialGradient(W/2,H*.52,H*.42,W/2,H*.52,W*.66);v.addColorStop(0,'#000a0800');v.addColorStop(1,T.place===4?'#000806b8':'#00140f94');pc.fillStyle=v;pc.fillRect(0,0,W,H)
}
function drawSwamp(T,W,H){
 // Lean in while the basket goes down.
 const push=T.mode==='dip'?1+.3*clamp(T.dip/.8,0,1)**2:T.mode==='basket'?1.3:1,S=Math.max(H/VIEW,W/MAP_W,H/MAP_H)*push,vw=W/S,vh=H/S;
 const cx=clamp(T.x+cos(T.a)*(.06+T.v*.16),vw/2,MAP_W-vw/2),cy=clamp(T.y+sin(T.a)*(.04+T.v*.1),vh/2,MAP_H-vh/2);
 T.cam??={x:cx,y:cy};T.cam.x+=(cx-T.cam.x)*.09;T.cam.y+=(cy-T.cam.y)*.09;
 T.shake=(T.shake||0)*.88;const l=T.cam.x-vw/2+T.shake*sin(t*61)*.012,top=T.cam.y-vh/2+T.shake*cos(t*53)*.012,X=x=>(x-l)*S,Y=y=>(y-top)*S,map=art['map'+(T.place+1)];
 if(!T.life)makeLife(T);
 pc.fillStyle='#28413a';pc.fillRect(0,0,W,H);
 if(loaded(map))pc.drawImage(map,X(0),Y(0),MAP_W*S,MAP_H*S);
 drawFry(T,S,X,Y);
 for(const m of T.mud)glow(X(m.x),Y(m.y),S*(.09+.05*m.t),'#5f4526',.62*(1-m.t/4));
 for(const u of T.used)glow(X(u.x),Y(u.y),S*.14,'#4a3620',.55*(1-u.t/40));
 drawLight(T,W,H,S,X,Y);
 for(const r of T.rings)for(let i=0;i<2;i++){const q=r.t/1.1-i*.16;if(q<0)continue;pc.globalAlpha=(1-q)*(r.big?.36:.26)*(1-i*.4);pc.strokeStyle='#f0fffa';pc.lineWidth=(r.big?2.6:1.8)*(1-q*.6);pc.beginPath();pc.arc(X(r.x),Y(r.y),S*(.05+q*(r.big?.2:.13)),0,2*PI);pc.stroke()}
 pc.globalAlpha=1;
 for(const f of T.life.leaves){const im=art[f.pic];if(!loaded(im))continue;const s=f.s*S;pc.save();pc.translate(X(f.x),Y(f.y));pc.globalAlpha=.3;pc.fillStyle='#000';pc.beginPath();pc.ellipse(3,4,s*.42,s*.24,f.a,0,2*PI);pc.fill();pc.globalAlpha=1;pc.rotate(f.a+.08*sin(t*1.4+f.p));pc.drawImage(im,-s/2,-s/2,s,s);pc.restore()}
 for(const b of T.bubbles)if(!b.tuft)drawBubble(b,S,X,Y);
 const p=tip(T),near=T.mode==='walk'&&T.bubbles.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<.2),tall=[...T.tufts].sort((a,b)=>a.y-b.y);
 for(const g of tall)if(g.y<=T.y+.1)drawTuft(T,g,S,X,Y);
 drawPlayer(T,S,X,Y);
 if(near){pc.strokeStyle='#ffe16b';pc.lineWidth=3.5;pc.setLineDash([9,7]);pc.lineDashOffset=-t*30;pc.beginPath();pc.arc(X(p.x),Y(p.y),S*.1,0,2*PI);pc.stroke();pc.setLineDash([])}
 for(const g of tall)if(g.y>T.y+.1)drawTuft(T,g,S,X,Y);
 for(const b of T.bubbles)if(b.tuft&&b.fear>.3){pc.font='800 '+Math.round(S*.06)+'px Nunito,system-ui';pc.textAlign='center';pc.lineWidth=4;pc.strokeStyle='#00161bd0';pc.fillStyle='#ffd766';pc.strokeText('!',X(b.x),Y(b.y-.2));pc.fillText('!',X(b.x),Y(b.y-.2))}
 $('scoop').classList.toggle('near',near);
 drawAbove(T,W,H,S,X,Y);
 for(const b of T.bubbles)drawPointer(b,W,H,X,Y)
}
const basketBox=(W,H)=>({x:W/2,y:H*.55,r:Math.min(H*.4,W*.3)});
function drawBasket(T,W,H){
 const B=T.basket,o=basketBox(W,H),zoom=T.fp?1:Math.min(1,.55+B.t*2.2),r=o.r*(zoom<1?zoom:1);
 pc.fillStyle='rgba(0,14,16,'+Math.min(.72,B.t*3)+')';pc.fillRect(0,0,W,H);
 const sway=Math.exp(-B.t*2.6)*sin(B.t*17);
 pc.save();pc.translate(o.x+sway*9,o.y);pc.rotate(sway*.035);
 for(let i=0;i<46;i++){const q=(B.t*(1.1+i%5*.13)+i*.618)%1,k=Math.max(0,1-B.t/2.8)*(1-q),a=i*2.4;if(k>.02){pc.globalAlpha=k*.85;pc.fillStyle='#dffaf4';pc.beginPath();pc.ellipse(cos(a)*r*(1.02+q*.32),sin(a)*r*(1.02+q*.32),2.6*(1-q*.4),2.6*(1-q*.4)+q*4,a+PI/2,0,2*PI);pc.fill()}}
 pc.globalAlpha=1;
 if(T.fp)drawHands(0,0,r*1.06);else if(loaded(art.basket))pc.drawImage(art.basket,-r*1.1,-r*1.1,r*2.2,r*2.2);
 const x=B.x*r,y=B.y*r;
 if(B.what==='fish'){
  if(B.open)glow(x,y,r*.9,['#cfeee6','#4fb3ff','#c98bff','#ffd24a','#ff5a4a','#7fe08d'][B.fish.rank],Math.min(.9,B.open*2));
  if(loaded(B.pic)){const w=r*.68,h=w*B.pic.naturalHeight/B.pic.naturalWidth,k=Math.min(1,r*.56/h);pc.save();pc.translate(x,y);pc.rotate(sin(t*(B.open?22:9))*(B.open?.16:.05));pc.drawImage(B.pic,-w*k/2,-h*k/2,w*k,h*k);pc.restore()}
 }else if(B.what==='harta'||B.what==='kunci'){const im=art[B.what==='kunci'?'k'+(B.id+1):'h'+(B.id+1)],s=r*(B.what==='kunci'?.6:.8)*(1+.06*Math.min(1,B.open*3)*sin(t*6));if(B.open)glow(x,y,r*.95,'#ffd24a',Math.min(.85,B.open*2));if(loaded(im))pc.drawImage(im,x-s/2,y-s/2,s,s)}
 else if(B.eel)drawEel(T,B,r);
 else if(B.what==='useful'){const coin=B.gift[0]==='coins',s=r*.5;if(coin){if(loaded(art.coin))pc.drawImage(art.coin,x-s/2,y-s/2,s,s)}else for(let i=0;i<16;i++){pc.fillStyle=i%2?'#c9702e':'#e39a4b';pc.beginPath();pc.arc(x+cos(i*2.4)*s*.09*Math.sqrt(i),y+sin(i*2.4)*s*.09*Math.sqrt(i),r*.032,0,2*PI);pc.fill()}}
 // Water still pooled in the bottom.
 const pool=Math.max(0,.5-B.t*.16);if(pool){pc.globalAlpha=pool;pc.fillStyle=mood[T.place].tint;pc.beginPath();pc.arc(0,0,r*.92,0,2*PI);pc.fill();pc.globalAlpha=1}
 for(const [n,i] of B.items.entries()){
  const im=art[i.kind];if(!loaded(im)||i.off&&Math.hypot(i.x,i.y)>3.4)continue;
  // Something alive underneath nudges the leaves on top of it.
  const alive=B.what==='fish'&&!i.off&&B.t>B.wiggle&&Math.hypot(i.x-B.x,i.y-B.y)<.36&&(B.t-B.wiggle)%1.5<.35,s=i.s*r*1.12;
  pc.save();pc.translate(i.x*r+(alive?sin(t*46)*3.5:0),i.y*r);pc.rotate(i.a);
  const land=1+Math.max(0,.45-B.t+n*.012)*.9;pc.save();pc.globalAlpha=.32;pc.translate(3,5);const dark=copyOf(i.kind,'#000',1);if(!i.off&&dark)pc.drawImage(dark,-s/2,-s/2,s,s);pc.restore();
  pc.drawImage(im,-s*land/2,-s*land/2,s*land,s*land);pc.restore()
 }
 for(const f of T.floats||[]){pc.globalAlpha=clamp(1.2-f.t,0,1);pc.font='800 24px Nunito,system-ui';pc.textAlign='center';pc.lineWidth=4;pc.strokeStyle='#00161b';pc.fillStyle='#ffd766';pc.strokeText(f.text,f.x*r,f.y*r-f.t*40);pc.fillText(f.text,f.x*r,f.y*r-f.t*40)}
 pc.globalAlpha=1;pc.restore()
}
function drawStick(){
 if(!stick||trip.mode!=='walk')return;
 const {x,y,dx,dy}=stick,m=Math.hypot(dx,dy),k=m>1?1/m:1,fast=!trip.slow&&Math.min(1,m)*RUN>CALM;
 pc.lineWidth=2;pc.fillStyle='#00161b55';pc.strokeStyle='#ffffff77';pc.beginPath();pc.arc(x,y,STICK,0,2*PI);pc.fill();pc.stroke();
 pc.strokeStyle='#9dffc48c';pc.beginPath();pc.arc(x,y,STICK*CALM/RUN,0,2*PI);pc.stroke();
 pc.fillStyle=fast?'#ff9b7aee':'#b9ffd2ee';pc.beginPath();pc.arc(x+dx*k*STICK,y+dy*k*STICK,20,0,2*PI);pc.fill()
}
function drawTrip(now){
 const T=trip;if(!T)return;
 const dt=T.last?clamp((now-T.last)/1000,0,.05):0;T.last=now;
 const W=pond.clientWidth,H=pond.clientHeight;if(!W||!H)return;
 if(T.fp&&dt){slow+=(dt-slow)*.03;if(slow>.034&&quality>.55&&T.time<(T.paya?PAYA_TIME:SAWAH_TIME)-2){quality-=.22;slow=.016}}
 const k=Math.min(2,devicePixelRatio)*(T.fp?quality:1);
 if(pond.width!==Math.round(W*k)||pond.height!==Math.round(H*k)){pond.width=Math.round(W*k);pond.height=Math.round(H*k)}
 if(!panel.open){
  t+=dt;regrip();
  const kx=(held.KeyD||held.ArrowRight||0)-(held.KeyA||held.ArrowLeft||0),ky=(held.KeyS||held.ArrowDown||0)-(held.KeyW||held.ArrowUp||0),ks=(held.ShiftLeft||held.ShiftRight?1:CALM/RUN*.97)/(Math.hypot(kx,ky)||1);
  if(T.fp&&(held.KeyQ||held.KeyE))T.turn=(T.turn||0)+((held.KeyE||0)-(held.KeyQ||0))*1.5*dt;
  (T.paya?payaStep:T.fp?sawahStep:walkStep)(T,dt,kx||ky?{x:kx*ks,y:ky*ks}:stick?{x:stick.dx,y:stick.dy}:{x:0,y:0});
  lifeStep(T,dt);
  // Water flies when the basket goes in and again when it comes out.
  if(T.mode==='dip'){const p=tip(T);if(T.wetAt!==T.scoops&&T.dip>.16){T.wetAt=T.scoops;T.shake=1;spray(T,T.fp?46:34,p.x,p.y,T.fp?1.5:1);T.rings.push({...p,t:0,big:true})}else if(T.upAt!==T.scoops&&T.dip>.5){T.upAt=T.scoops;T.shake=.5;spray(T,18,p.x,p.y,T.fp?1.1:.6);T.rings.push({...p,t:0,big:true})}}
  if(T.mode==='basket'){if(T.basket.t===0){say('Selak dengan jari!',2);$('sweepAll').hidden=false}basketStep(T,dt)}
  if(T.floats)T.floats=T.floats.filter(f=>(f.t+=dt)<1.2);
  if(T.fp&&T.mode==='walk'&&guarded(T))T.tip=Math.min(T.tip,.001);
  if(T.tip>0&&(T.tip-=dt)<=0)$('tripTip').textContent='';
  for(const e of T.events.splice(0)){tripEvent(e);if(trip!==T)return}
  tripHud();
  if(T.mode==='walk'&&T.time<=0)return endTrip('Masa tamat.')
 }
 pc.setTransform(k,0,0,k,0,0);
 T.paya?drawPaya(T,W,H):T.fp?drawSawah(T,W,H):drawSwamp(T,W,H);
 if(T.mode==='basket')drawBasket(T,W,H);
 drawStick()
}

// ---- Controls ----
const held={},STICK=58;
let stick=null,brush=null,look=null,peel=null;
// The finger that steers, for as long as it stays down: after a scoop or a scene it goes on steering without being lifted.
let grip=null;
const lift=()=>{stick=brush=look=peel=grip=null;if(trip){trip.held=false;if(trip.leech)Object.assign(trip.leech,{dx:0,dy:0,pull:0})}};
const regrip=()=>{if(grip&&!stick&&trip?.mode==='walk')stick={id:grip.id,x:grip.x,y:grip.y,dx:(grip.px-grip.x)/STICK,dy:(grip.py-grip.y)/STICK}};
// Finger position inside the game, which is turned a quarter on an upright phone.
function spot(e){const r=$('trip').getBoundingClientRect();return innerHeight>innerWidth?{x:e.clientY-r.top,y:r.right-e.clientX}:{x:e.clientX-r.left,y:e.clientY-r.top}}
const doScoop=()=>{
 // Pressing under its eyes does nothing; only holding on does harm.
 if(trip?.fp&&!panel.open&&peril(trip)){sfx('no');return}
 if(trip?.fp&&trip.mode==='walk'&&!panel.open&&guarded(trip)){trip.held=true;return}if(trip?.fp&&trip.mode==='walk'&&!panel.open&&dryNet(trip)){sfx('no');say('Itu batas tanah. Sodok di air',2);return}if(trip&&!panel.open&&startScoop(trip)){$('scoop').hidden=true;stick=null;sfx('scoop')}};
const area=$('water');
area.onpointerdown=e=>{
 if(!trip||panel.open)return;
 if(trip.mode==='scene'){if(trip.scene>.6)trip.scene=Math.max(trip.scene,SCENE-.75);return}
 // A first finger means no other is down: whatever is still held got lost on the way (a call, a system gesture) and would block the stick.
 if(e.isPrimary&&e.pointerType!=='mouse'&&!trip.held)lift();
 const p=spot(e);try{area.setPointerCapture(e.pointerId)}catch{}
 if(trip.mode==='basket'){brush={id:e.pointerId,...p,left:3};if(trip.basket.eel){const o=basketBox(pond.clientWidth,pond.clientHeight);grabEel(trip,(p.x-o.x)/o.r,(p.y-o.y)/o.r)}}
 else if(trip.leech&&trip.mode==='walk'&&!peel&&(q=>Math.hypot(q.x-p.x,q.y-p.y)<pond.clientHeight*.13)(leechSpot(pond.clientWidth,pond.clientHeight)))peel={id:e.pointerId,...p};
 else if(trip.fp&&(stick||p.x>pond.clientWidth*.5)){if(!look)look={id:e.pointerId,...p}}
 else if(trip.mode==='walk'&&!stick){stick={id:e.pointerId,...p,dx:0,dy:0};grip={id:e.pointerId,...p,px:p.x,py:p.y}}
};
area.onpointermove=e=>{
 if(!trip||panel.open)return;
 const p=spot(e);
 if(grip&&e.pointerId===grip.id){grip.px=p.x;grip.py=p.y}
 if(stick&&e.pointerId===stick.id){stick.dx=(p.x-stick.x)/STICK;stick.dy=(p.y-stick.y)/STICK}
 if(peel&&e.pointerId===peel.id){const l=trip.leech;if(!l)peel=null;else{l.dx=p.x-peel.x;l.dy=p.y-peel.y;l.pull=Math.min(1,Math.hypot(l.dx,l.dy)/pond.clientHeight/PEEL);if(l.pull>=1){dropLeech(trip,true);peel=null}}}
 if(look&&e.pointerId===look.id){trip.turn=(trip.turn||0)+(p.x-look.x)/pond.clientHeight*1.9;look.x=p.x}
 if(brush&&e.pointerId===brush.id&&trip.mode==='basket'){
  const o=basketBox(pond.clientWidth,pond.clientHeight),dx=(p.x-brush.x)/o.r,dy=(p.y-brush.y)/o.r,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.12));
  if(Math.hypot(dx,dy)<.02)return;
  // Check along the whole stroke so a quick swipe does not jump over a leaf. One stroke moves three things at most.
  for(let i=1;i<=n&&brush.left>0;i++)brush.left-=sweep(trip,(brush.x-o.x)/o.r+dx*i/n,(brush.y-o.y)/o.r+dy*i/n,dx,dy,brush.left);
  brush.x=p.x;brush.y=p.y
 }
};
$('trip').addEventListener('contextmenu',e=>e.preventDefault()); // a long press is steering, not a menu
for(const n of ['touchend','touchcancel'])addEventListener(n,e=>{if(tripOn&&!e.touches.length)lift()},{passive:true,capture:true});
area.onpointerup=area.onlostpointercapture=area.onpointercancel=e=>{if(grip?.id===e.pointerId)grip=null;if(stick?.id===e.pointerId)stick=null;if(brush?.id===e.pointerId)brush=null;if(look?.id===e.pointerId)look=null;if(peel?.id===e.pointerId){peel=null;if(trip?.leech)Object.assign(trip.leech,{dx:0,dy:0,pull:0})}};
function sweepAll(){if(trip?.mode!=='basket')return;for(const i of trip.basket.items)if(!i.off)sweep(trip,i.x,i.y,i.x-trip.basket.x||.1,i.y-trip.basket.y||.1)}
$('sweepAll').onclick=sweepAll;
addEventListener('keydown',e=>{if(!tripOn||panel.open)return;held[e.code]=1;if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();trip.mode==='basket'?trip.basket.open&&trip.basket.eel?grabEel(trip,trip.basket.eel.x,trip.basket.eel.y):sweepAll():doScoop()}});
addEventListener('keyup',e=>{held[e.code]=0;if(e.code==='Space'&&trip)trip.held=false});addEventListener('blur',()=>{for(const c in held)held[c]=0;lift()});
$('scoop').onpointerdown=e=>{e.preventDefault();doScoop();if(trip?.held)$('scoop').setPointerCapture(e.pointerId)};
for(const n of ['pointerup','pointercancel','lostpointercapture'])$('scoop').addEventListener(n,()=>{if(trip)trip.held=false});
$('scoop').onclick=e=>{if(e.detail===0)doScoop()};
// Pressed with the right thumb while the left one keeps walking.
$('slow').onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(trip?.fp&&trip.mode==='walk'&&!panel.open){trip.slow=!trip.slow;sfx('swipe')}};$('slow').onclick=e=>{if(e.detail===0&&trip?.mode==='walk')trip.slow=!trip.slow};
$('goHome').onclick=()=>{if(trip&&(trip.mode==='walk'||trip.mode==='show'))endTrip()};
