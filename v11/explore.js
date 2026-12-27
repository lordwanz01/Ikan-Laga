// Eksplorasi: wade through a swamp seen from above, scoop with a basket, then brush the leaves aside.
// newTrip(), walkStep(), scoopAt() and basketStep() hold the rules and never touch the page, so they can be tested alone.
// World units: the map is 3 wide and 2 high. The screen shows about one unit from top to bottom.
const MAP_W=3,MAP_H=2,REACH=.14;
const places=[
 // name, rivals beaten to open, menu picture, chance of white/purple/gold/red bubbles, Rare share of white, strength bonus, bubble time, ground note
 ['Sawah Padi',0,'place/sawah.webp',[95,5,0,0],12,0,1,'Mudah, air cetek'],
 ['Paya Ketapang',1,'place/0.webp',[91.5,8,.5,0],16,1,1,'Banyak daun kering'],
 ['Tasik Teratai',2,'place/1.webp',[88,10,2,0],20,3,1,'Buih emas ada di sini'],
 ['Sungai Buluh',4,'place/2.webp',[85,10.5,3.8,.7],24,6,.8,'Buih cepat hilang'],
 ['Paya Air Hitam',6,'place/3.webp',[78,14.5,5.7,1.8],28,9,1,'Ikan paling jarang']];
// Open water on each map, as corners in fractions of the map. Bubbles and the player stay inside.
const shores=[
 [.02,.04,.75,.04,.83,.2,.85,.42,.81,.58,.7,.68,.54,.76,.42,.92,.2,.95,.03,.95],
 [.37,.07,.97,.07,.97,.36,.88,.5,.72,.67,.56,.82,.5,.95,.05,.95,.05,.74,.16,.62,.21,.44,.31,.26],
 [.04,.04,.5,.04,.6,.3,.78,.42,.97,.42,.97,.95,.4,.95,.37,.78,.29,.5,.14,.4,.04,.4],
 [.03,.64,.2,.47,.45,.34,.64,.18,.8,.05,.97,.05,.97,.42,.78,.52,.7,.7,.58,.84,.4,.95,.03,.95],
 [.42,.06,.8,.06,.72,.3,.67,.5,.77,.66,.77,.85,.72,.95,.13,.95,.11,.8,.23,.62,.34,.44]].map(a=>a.reduce((l,v,i)=>(i%2?l[l.length-1].push(v*MAP_H):l.push([v*MAP_W]),l),[]));
function wet(place,x,y){
 let into=false;const w=shores[place];
 for(let i=0,j=w.length-1;i<w.length;j=i++){const [a,b]=w[i],[c,d]=w[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)into=!into}
 return into
}
const NETS=3,NET_MS=600000,BUCKET=10,TRIP_TIME=120,SCOOPS=10;
const RUN=.62,CALM=.36;
// Bubbles by kind: seconds on screen, how easily the fish is frightened, colour, sign.
const signs=[[12,.8,'#ffffff',''],[9,1,'#c98bff','Buih ungu! Ikan Epic'],[7,1.25,'#ffd24a','Buih emas! Ikan Legendary'],[5,1.5,'#ff5a4a','BUIH MERAH! Ikan Mythic']];
// Saves from before the swamp had Paya Ketapang open from the start, so it stays open.
const oldSave=!!user.trip&&user.trip.v!==2;
user.trip=Object.assign({nets:NETS,at:Date.now(),bucket:[]},user.trip,{v:2});
if(oldSave)user.trip.ketapang=true;
user.trip.nets=Math.min(NETS,user.trip.nets);if(!Array.isArray(user.trip.bucket))user.trip.bucket=[];
const placeOpen=i=>user.arena.rung>=places[i][1]||i===1&&!!user.trip.ketapang;
let trip=null;
const pond=$('pond'),pc=pond.getContext('2d');
function nets(){
 const u=user.trip;
 if(u.nets>=NETS){u.at=Date.now();return u.nets}
 const n=Math.max(0,Math.floor((Date.now()-u.at)/NET_MS));
 if(n){u.nets=Math.min(NETS,u.nets+n);u.at+=n*NET_MS}
 return u.nets
}

// ---- Rules ----
const pick=(odds,rnd)=>{let roll=rnd()*odds.reduce((a,b)=>a+b,0);const i=odds.findIndex(n=>(roll-=n)<0);return i<0?0:i};
const looksOf=rank=>types.map((v,i)=>v===ranks[rank]?i:-1).filter(i=>i>=0);
// Pick a rarity by odds (Common, Rare, Epic, Legendary, Mythic), then any design of that rarity.
function randomLook(odds,rnd=Math.random){let r=pick(odds,rnd);while(r&&!looksOf(r).length)r--;const l=looksOf(r);return l[Math.floor(rnd()*l.length)]}
function wildFish(place,rank,rnd=Math.random){
 const odds=[0,0,0,0,0];odds[rank]=1;
 const look=randomLook(odds,rnd),r=ranks.indexOf(types[look]),gene=()=>clamp(Math.round(42+r*6+places[place][5]+rnd()*14),30,85);
 return {rank:r,look,sex:rnd()<.5?'Jantan':'Betina',hpG:gene(),atkG:gene(),gen:1,wild:places[place][0]}
}
function newTrip(place,rnd=Math.random){
 return {place,x:MAP_W/2,y:MAP_H/2,a:-PI/2,v:0,step:0,time:TRIP_TIME,scoops:SCOOPS,mode:'walk',dip:0,next:1.2,bubbles:[],used:[],mud:[],rings:[],events:[],basket:null,got:{fish:0,coins:0,litter:0}}
}
const tip=T=>({x:T.x+cos(T.a)*REACH,y:T.y+sin(T.a)*REACH});
// Rare bubbles always open within reach of a calm walk.
function spawnBubble(T,rnd=Math.random,force=-1){
 const odds=[...places[T.place][3]];if(!looksOf(4).length)odds[3]=0;
 const kind=force>=0?force:pick(odds,rnd),life=signs[kind][0]*places[T.place][6],far=Math.min(1.15,CALM*life*.6),p=tip(T);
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
 const B=T.basket={what,items:[],x:(rnd()-.5)*.5,y:(rnd()-.5)*.44,t:0,open:0,wiggle:.9+rnd()*1.4};
 if(what==='fish')B.fish=wildFish(T.place,rank,rnd);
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
 else if(B.open){B.open+=dt;if(B.open>(B.what==='fish'?.75:1.25)&&!B.done){B.done=true;T.events.push(['done',B])}}
}

// ---- Screens ----
function tripMenu(){
 if(!user.owned.length)return confirmFish(requested);
 if(user.trip.bucket.length)return sortView();
 const n=nets(),wait=n<NETS?' · Tambah 1 dalam '+minutes(user.trip.at+NET_MS-Date.now()):'';
 show('Eksplorasi','<p>Trip '+n+'/'+NETS+wait+'</p><section class="places">'+places.map(([name,need,pic,,,,,note],i)=>{const shut=!placeOpen(i);return '<button data-place="'+i+'" '+(shut?'disabled':'')+' style="background-image:linear-gradient(#0010143a,#001014d9),url('+pic+')"><b>'+name+'</b><em>'+(shut?'Kalahkan lawan '+need+' dahulu':note)+'</em></button>'}).join('')+'</section><button id="tripHelp">Cara mencari ikan</button>');
 $('tripHelp').onclick=tripHelp;
 for(const b of $('inside').querySelectorAll('[data-place]'))b.onclick=()=>startTrip(+b.dataset.place)
}
function tripHelp(){
 const dot=(c,s)=>'<p><i class="dot" style="background:'+c+'"></i>'+s+'</p>';
 show('Cara mencari ikan','<p><b>Seret</b> di sebelah kiri untuk berjalan. Seret sikit untuk jalan perlahan, seret jauh untuk laju.</p><p>Cari <b>buih</b>, pergi dekat, kemudian tekan <b>Sodok</b>. Jalan laju dekat buih buat ikan lari.</p><p>Dalam bakul, <b>selak</b> daun dengan jari untuk tengok apa yang ada.</p>'+dot('#fff','Putih: Common atau Rare, mungkin sampah')+dot('#c98bff','Ungu: Epic')+dot('#ffd24a','Emas: Legendary')+dot('#ff5a4a','Merah: Mythic')+'<p>Satu trip ada '+SCOOPS+' sodokan dan 2 minit. Masa berhenti semasa menyelak bakul. Setiap plastik, botol dan tin bernilai 5 syiling.</p><button id="tripBack">Pilih tempat</button>');
 $('tripBack').onclick=tripMenu
}
const art={};
function loadArt(names){for(const n of names)if(!art[n]){const i=new Image;i.onerror=()=>delete art[n];i.src='explore/'+n+'.webp';art[n]=i}}
const loaded=i=>i&&i.complete&&i.naturalWidth;
function startTrip(i){
 if(!placeOpen(i)||user.trip.bucket.length)return;
 if(!nets())return notify('Trip habis. Tunggu sekejap');
 loadArt(['map'+(i+1),'walk1','walk2','walk3','walk4','scoop','basket','coin',...covers,...litter]);
 user.trip.nets--;save();
 $('tripName').textContent=places[i][0];$('hub').hidden=true;$('trip').hidden=false;$('reveal').hidden=true;$('sweepAll').hidden=true;$('scoop').hidden=false;tripOn=true;
 if(panel.open)panel.close();
 clearTimeout(timer);$('notice').textContent='';
 stick=null;trip=newTrip(i);trip.last=0;
 say('Seret di kiri untuk berjalan. Cari buih!',5);tripHud()
}
function say(text,time=1.8){$('tripTip').textContent=text;trip.tip=time}
function tripHud(){
 const T=trip,s=Math.ceil(T.time),text=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 if($('tripTime').textContent!==text){$('tripTime').textContent=text;$('tripTime').classList.toggle('low',s<=15)}
 const bag='Sodok '+T.scoops+' · Baldi '+user.trip.bucket.length;if($('nets').textContent!==bag)$('nets').textContent=bag
}
function endTrip(why=''){
 const T=trip;if(!T)return;
 user.coins+=T.got.coins;
 const sum=[T.got.fish+' ikan'];if(T.got.coins)sum.push('+'+T.got.coins+' syiling');
 if(T.got.coins)sfx('coin');
 trip=null;stick=null;tripOn=false;$('trip').hidden=true;save();mainMenu();
 const note=(why?why+' ':'')+(T.got.fish||T.got.coins?'Dapat '+sum.join(', '):'Baldi kosong');
 if(user.trip.bucket.length)sortView(note);else notify(note)
}
// Back to walking, or home when the trip is over.
function nextScoop(){
 const T=trip;if(!T)return;
 T.basket=null;$('reveal').hidden=true;$('sweepAll').hidden=true;
 if(user.trip.bucket.length>=BUCKET)return endTrip('Baldi penuh.');
 if(T.scoops<1)return endTrip('Sodokan habis.');
 if(T.time<=0)return endTrip('Masa tamat.');
 T.mode='walk';$('scoop').hidden=false;tripHud()
}
function reveal(){
 const T=trip,f=T.basket.fish;
 user.trip.bucket.push(f);T.got.fish++;T.mode='show';save();tripHud();
 $('sweepAll').hidden=true;$('tripTip').textContent='';
 const last=user.trip.bucket.length>=BUCKET||T.scoops<1||T.time<=0;
 $('reveal').innerHTML='<img alt="" src="fish/'+(f.look+1)+'.webp"><div><b class="r'+f.rank+'">'+ranks[f.rank]+'</b><h3>'+catalog[f.look]+'</h3><p>'+f.sex+' · Kekuatan '+strength(f)+'<br>Masuk baldi. Sodokan tinggal '+T.scoops+'</p><button id="goOn">'+(last?'Pulang':'Teruskan')+'</button></div>';
 $('reveal').className='glow'+f.rank;$('reveal').hidden=false;
 setTimeout(()=>sfx('found'+f.rank),480);
 $('goOn').onclick=()=>{if(trip===T&&T.mode==='show')nextScoop()}
}
const wildPrice=f=>Math.round(bredValue(f)*.4);
function sortView(note=''){
 const b=user.trip.bucket,room=user.slots-user.owned.length;
 if(!b.length){panel.close();return}
 show('Baldi · '+b.length+' ikan','<p>'+(note?note+'. ':'')+(room>0?'Slot kosong: '+room:'Akuarium penuh')+'</p><section class="babies">'+b.map((x,i)=>'<article><img alt="" src="thumb/'+(x.look+1)+'.webp"><b>'+catalog[x.look]+'</b><em><span class="r'+x.rank+'">'+ranks[x.rank]+'</span> · '+x.sex+'<br>Kekuatan '+strength(x)+'</em><button data-keep="'+i+'" '+(room>0?'':'disabled')+'>Simpan</button><button data-sell="'+i+'">Jual '+wildPrice(x)+'</button></article>').join('')+'</section><button id="sellAll">Jual semua · '+b.reduce((n,x)=>n+wildPrice(x),0)+' syiling</button>'+(room>0||user.slots>=MAX_SLOTS?'':'<button id="wSlot" '+(user.coins<250?'disabled':'')+'>Tambah slot · 250</button>'));
 const each=(key,f)=>{for(const e of $('inside').querySelectorAll('[data-'+key+']'))e.onclick=()=>{const y=panel.scrollTop;f(b.splice(+e.dataset[key],1)[0]);save();sortView();panel.scrollTop=y}};
 each('keep',x=>adopt(x));each('sell',x=>user.coins+=wildPrice(x));
 $('sellAll').onclick=()=>{let n=0;for(const x of b.splice(0))n+=wildPrice(x);user.coins+=n;save();panel.close();notify('+'+n+' syiling')};
 if($('wSlot'))$('wSlot').onclick=()=>{if(user.coins<250||user.slots>=MAX_SLOTS)return;user.coins-=250;user.slots++;save();sortView()}
}

// ---- Events from the rules ----
function tripEvent([name,x]){
 const T=trip;
 if(name==='bubble'){if(x.kind){say(signs[x.kind][3],3);sfx('sign'+x.kind)}else sfx('pop')}
 if(name==='step')sfx(x?'splash':'step');
 if(name==='flee'){say(x.kind?'Alamak, ikan lari! Jalan perlahan bila dekat':'Ikan lari. Jalan perlahan sikit');sfx('flee');T.rings.push({x:x.x,y:x.y,t:0,big:true})}
 if(name==='late'){say('Terlambat, dia dah hilang');sfx('miss')}
 if(name==='lift'){
  sfx('lift');tripHud();const B=T.basket;
  if(B.fish){B.pic=new Image;B.pic.src='fish/'+(B.fish.look+1)+'.webp'}
 }
 if(name==='swipe')sfx('swipe');
 if(name==='litter'){(T.floats??=[]).push({x:x.x,y:x.y,t:0,text:'+5'});sfx('coin')}
 if(name==='open'){
  $('sweepAll').hidden=true;
  if(x.what==='fish')say('Ada ikan!',1);
  if(x.what==='trash'){say(['Sampah je...','Kosong. Cuba tempat lain','Rumput dan lumpur je'][Math.floor(Math.random()*3)],1.3);sfx('miss')}
  if(x.what==='useful'){const [k,n]=x.gift;if(k==='coins')T.got.coins+=n;else{user.items.food+=n;save()}say(k==='coins'?'Jumpa '+n+' syiling!':'Jumpa '+n+' makanan ikan!',1.3);sfx('coin')}
 }
 if(name==='done')x.what==='fish'?reveal():nextScoop()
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
 if(b.fear>.3){pc.font='800 '+Math.round(S*.075)+'px system-ui';pc.textAlign='center';pc.lineWidth=4;pc.strokeStyle='#00161bd0';pc.fillStyle=b.fear>.65?'#ff7a5c':'#ffd766';pc.strokeText('!',x,y-R*1.3);pc.fillText('!',x,y-R*1.3)}
}
// Rare bubbles off the screen get an arrow at the edge.
function drawPointer(b,W,H,X,Y){
 const x=X(b.x),y=Y(b.y);if(!b.kind||x>10&&x<W-10&&y>10&&y<H-10)return;
 const px=clamp(x,38,W-38),py=clamp(y,70,H-38),a=Math.atan2(y-py,x-px);
 pc.save();pc.translate(px,py);pc.rotate(a);const s=17+2*sin(t*8);pc.fillStyle=signs[b.kind][2];pc.strokeStyle='#00161b';pc.lineWidth=3;pc.beginPath();pc.moveTo(s,0);pc.lineTo(-s*.7,-s*.8);pc.lineTo(-s*.3,0);pc.lineTo(-s*.7,s*.8);pc.closePath();pc.stroke();pc.fill();pc.restore()
}
function drawSwamp(T,W,H){
 const S=Math.max(H/1.02,W/MAP_W,H/MAP_H),vw=W/S,vh=H/S,cx=clamp(T.x+cos(T.a)*.06,vw/2,MAP_W-vw/2),cy=clamp(T.y,vh/2,MAP_H-vh/2);
 T.cam??={x:cx,y:cy};T.cam.x+=(cx-T.cam.x)*.12;T.cam.y+=(cy-T.cam.y)*.12;
 const l=T.cam.x-vw/2,top=T.cam.y-vh/2,X=x=>(x-l)*S,Y=y=>(y-top)*S,map=art['map'+(T.place+1)];
 pc.fillStyle='#28413a';pc.fillRect(0,0,W,H);
 if(loaded(map))pc.drawImage(map,X(0),Y(0),MAP_W*S,MAP_H*S);
 pc.lineWidth=1.4;
 for(let i=0;i<46;i++){const x=(i*.379+t*.012*(1+i%3))%1*MAP_W,y=(i*.617)%1*MAP_H,q=.5+.5*sin(t*1.3+i*2);pc.strokeStyle='rgba(235,255,248,'+.16*q+')';pc.beginPath();pc.moveTo(X(x),Y(y));pc.quadraticCurveTo(X(x+.035),Y(y)-4*q,X(x+.075),Y(y));pc.stroke()}
 for(const m of T.mud)glow(X(m.x),Y(m.y),S*(.07+.04*m.t),'#6b4e2e',.5*(1-m.t/4));
 for(const u of T.used)glow(X(u.x),Y(u.y),S*.13,'#4a3620',.5*(1-u.t/40));
 for(const r of T.rings){pc.globalAlpha=(1-r.t/1.1)*(r.big?.6:.35);pc.strokeStyle='#f0fffa';pc.lineWidth=r.big?2.4:1.5;pc.beginPath();pc.arc(X(r.x),Y(r.y),S*(.03+r.t*(r.big?.16:.09)),0,2*PI);pc.stroke()}
 pc.globalAlpha=1;
 for(const b of T.bubbles)drawBubble(b,S,X,Y);
 const p=tip(T),near=T.mode==='walk'&&T.bubbles.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<.2);
 const pic=art[T.mode==='walk'?'walk'+(1+(T.v>.04?Math.floor(T.step*2)%4:0)):'scoop'],z=S*.42;
 pc.save();pc.translate(X(T.x),Y(T.y));pc.rotate(T.a+PI/2);pc.fillStyle='#00130f55';pc.beginPath();pc.ellipse(0,S*.012,S*.095,S*.07,0,0,2*PI);pc.fill();
 if(T.mode==='dip')pc.translate(0,-sin(Math.min(1,T.dip/.6)*PI)*S*.05);
 if(loaded(pic))pc.drawImage(pic,-z/2,-z*.57,z,z);pc.restore();
 if(near){pc.strokeStyle='#ffe16b';pc.lineWidth=4;pc.setLineDash([9,7]);pc.lineDashOffset=-t*30;pc.beginPath();pc.arc(X(p.x),Y(p.y),S*.1,0,2*PI);pc.stroke();pc.setLineDash([])}
 $('scoop').classList.toggle('near',near);
 if(T.mode==='dip'&&T.dip>.12)for(let i=0;i<22;i++){const a=i*2.4,q=clamp((T.dip-.12)/.6-.05*sin(i),0,1);pc.fillStyle='rgba(225,255,250,'+.85*(1-q)+')';pc.beginPath();pc.arc(X(p.x)+cos(a)*S*(.07+q*.12),Y(p.y)+sin(a)*S*(.07+q*.12),2.6,0,2*PI);pc.fill()}
 for(const b of T.bubbles)drawPointer(b,W,H,X,Y)
}
const basketBox=(W,H)=>({x:W/2,y:H*.55,r:Math.min(H*.4,W*.3)});
function drawBasket(T,W,H){
 const B=T.basket,o=basketBox(W,H),zoom=Math.min(1,.55+B.t*2.2),r=o.r*(zoom<1?zoom:1);
 pc.fillStyle='rgba(0,14,16,'+Math.min(.72,B.t*3)+')';pc.fillRect(0,0,W,H);
 pc.save();pc.translate(o.x,o.y);
 if(loaded(art.basket))pc.drawImage(art.basket,-r*1.1,-r*1.1,r*2.2,r*2.2);
 const x=B.x*r,y=B.y*r;
 if(B.what==='fish'){
  if(B.open)glow(x,y,r*.9,['#cfeee6','#4fb3ff','#c98bff','#ffd24a','#ff5a4a'][B.fish.rank],Math.min(.9,B.open*2));
  if(loaded(B.pic)){const w=r*.68,h=w*B.pic.naturalHeight/B.pic.naturalWidth,k=Math.min(1,r*.56/h);pc.save();pc.translate(x,y);pc.rotate(sin(t*(B.open?22:9))*(B.open?.16:.05));pc.drawImage(B.pic,-w*k/2,-h*k/2,w*k,h*k);pc.restore()}
 }else if(B.what==='useful'){const coin=B.gift[0]==='coins',s=r*.5;if(coin){if(loaded(art.coin))pc.drawImage(art.coin,x-s/2,y-s/2,s,s)}else for(let i=0;i<16;i++){pc.fillStyle=i%2?'#c9702e':'#e39a4b';pc.beginPath();pc.arc(x+cos(i*2.4)*s*.09*Math.sqrt(i),y+sin(i*2.4)*s*.09*Math.sqrt(i),r*.032,0,2*PI);pc.fill()}}
 for(const i of B.items){
  const im=art[i.kind];if(!loaded(im)||i.off&&Math.hypot(i.x,i.y)>3.4)continue;
  // Something alive underneath nudges the leaves on top of it.
  const alive=B.what==='fish'&&!i.off&&B.t>B.wiggle&&Math.hypot(i.x-B.x,i.y-B.y)<.36&&(B.t-B.wiggle)%1.5<.35,s=i.s*r*1.12;
  pc.save();pc.translate(i.x*r+(alive?sin(t*46)*3.5:0),i.y*r);pc.rotate(i.a);pc.drawImage(im,-s/2,-s/2,s,s);pc.restore()
 }
 for(const f of T.floats||[]){pc.globalAlpha=clamp(1.2-f.t,0,1);pc.font='800 24px system-ui';pc.textAlign='center';pc.lineWidth=4;pc.strokeStyle='#00161b';pc.fillStyle='#ffd766';pc.strokeText(f.text,f.x*r,f.y*r-f.t*40);pc.fillText(f.text,f.x*r,f.y*r-f.t*40)}
 pc.globalAlpha=1;pc.restore()
}
function drawStick(){
 if(!stick||trip.mode!=='walk')return;
 const {x,y,dx,dy}=stick,m=Math.hypot(dx,dy),k=m>1?1/m:1,fast=Math.min(1,m)*RUN>CALM;
 pc.lineWidth=2;pc.fillStyle='#00161b55';pc.strokeStyle='#ffffff77';pc.beginPath();pc.arc(x,y,STICK,0,2*PI);pc.fill();pc.stroke();
 pc.strokeStyle='#9dffc48c';pc.beginPath();pc.arc(x,y,STICK*CALM/RUN,0,2*PI);pc.stroke();
 pc.fillStyle=fast?'#ff9b7aee':'#b9ffd2ee';pc.beginPath();pc.arc(x+dx*k*STICK,y+dy*k*STICK,20,0,2*PI);pc.fill()
}
function drawTrip(now){
 const T=trip;if(!T)return;
 const dt=T.last?Math.min(.05,(now-T.last)/1000):0;T.last=now;
 const W=pond.clientWidth,H=pond.clientHeight,k=Math.min(2,devicePixelRatio);if(!W||!H)return;
 if(pond.width!==Math.round(W*k)||pond.height!==Math.round(H*k)){pond.width=Math.round(W*k);pond.height=Math.round(H*k)}
 if(!panel.open){
  t+=dt;
  const kx=(held.KeyD||held.ArrowRight||0)-(held.KeyA||held.ArrowLeft||0),ky=(held.KeyS||held.ArrowDown||0)-(held.KeyW||held.ArrowUp||0),ks=(held.ShiftLeft||held.ShiftRight?1:CALM/RUN*.97)/(Math.hypot(kx,ky)||1);
  walkStep(T,dt,kx||ky?{x:kx*ks,y:ky*ks}:stick?{x:stick.dx,y:stick.dy}:{x:0,y:0});
  if(T.mode==='basket'){if(T.basket.t===0){say('Selak dengan jari!',2);$('sweepAll').hidden=false}basketStep(T,dt)}
  if(T.floats)T.floats=T.floats.filter(f=>(f.t+=dt)<1.2);
  if(T.tip>0&&(T.tip-=dt)<=0)$('tripTip').textContent='';
  for(const e of T.events.splice(0)){tripEvent(e);if(trip!==T)return}
  tripHud();
  if(T.mode==='walk'&&T.time<=0)return endTrip('Masa tamat.')
 }
 pc.setTransform(k,0,0,k,0,0);
 drawSwamp(T,W,H);
 if(T.mode==='basket')drawBasket(T,W,H);
 drawStick()
}

// ---- Controls ----
const held={},STICK=58;
let stick=null,brush=null;
// Finger position inside the game, which is turned a quarter on an upright phone.
function spot(e){const r=$('trip').getBoundingClientRect();return innerHeight>innerWidth?{x:e.clientY-r.top,y:r.right-e.clientX}:{x:e.clientX-r.left,y:e.clientY-r.top}}
const doScoop=()=>{if(trip&&!panel.open&&startScoop(trip)){$('scoop').hidden=true;stick=null;sfx('scoop')}};
const area=$('water');
area.onpointerdown=e=>{
 if(!trip||panel.open)return;
 const p=spot(e);area.setPointerCapture(e.pointerId);
 if(trip.mode==='basket')brush={id:e.pointerId,...p,left:3};
 else if(trip.mode==='walk'&&!stick)stick={id:e.pointerId,...p,dx:0,dy:0}
};
area.onpointermove=e=>{
 if(!trip||panel.open)return;
 const p=spot(e);
 if(stick&&e.pointerId===stick.id){stick.dx=(p.x-stick.x)/STICK;stick.dy=(p.y-stick.y)/STICK}
 if(brush&&e.pointerId===brush.id&&trip.mode==='basket'){
  const o=basketBox(pond.clientWidth,pond.clientHeight),dx=(p.x-brush.x)/o.r,dy=(p.y-brush.y)/o.r,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.12));
  if(Math.hypot(dx,dy)<.02)return;
  // Check along the whole stroke so a quick swipe does not jump over a leaf. One stroke moves three things at most.
  for(let i=1;i<=n&&brush.left>0;i++)brush.left-=sweep(trip,(brush.x-o.x)/o.r+dx*i/n,(brush.y-o.y)/o.r+dy*i/n,dx,dy,brush.left);
  brush.x=p.x;brush.y=p.y
 }
};
area.onlostpointercapture=area.onpointercancel=e=>{if(stick?.id===e.pointerId)stick=null;if(brush?.id===e.pointerId)brush=null};
function sweepAll(){if(trip?.mode!=='basket')return;for(const i of trip.basket.items)if(!i.off)sweep(trip,i.x,i.y,i.x-trip.basket.x||.1,i.y-trip.basket.y||.1)}
$('sweepAll').onclick=sweepAll;
addEventListener('keydown',e=>{if(!tripOn||panel.open)return;held[e.code]=1;if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();trip.mode==='basket'?sweepAll():doScoop()}});
addEventListener('keyup',e=>held[e.code]=0);addEventListener('blur',()=>{for(const c in held)held[c]=0;stick=null});
$('scoop').onpointerdown=e=>{e.preventDefault();doScoop()};
$('scoop').onclick=e=>{if(e.detail===0)doScoop()};
$('goHome').onclick=()=>{if(trip&&(trip.mode==='walk'||trip.mode==='show'))endTrip()};
