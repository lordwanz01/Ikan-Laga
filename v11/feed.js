// Makanan. Feeding by hand in the tank, and catching live food behind the house: daphnia, mosquito larvae, silk worms.
// Rules first (no page), then drawing. Lengths are in screen heights: the view is 1 high and K.w wide.
// Pellets: user.items.food packs of five plus user.loose. Live food: user.live[kind] = [[count, caught at], ...], kept one day.
const PACK=5,DAY=86400000,LIVE_MAX=40,REFILL=1800000,CATCH_TIME=25,BELLY=8;
const foods={
 pellet:{name:'Pelet',dot:'#d9803a',fill:5,joy:0,health:0},
 kutu:{name:'Kutu air',dot:'#ffb48a',fill:2,joy:0,health:2,gift:'shine',plus:6,place:'Kolam',stock:24},
 jentik:{name:'Jentik-jentik',dot:'#8b7a5a',fill:4,joy:3,health:0,gift:'vigor',plus:10,place:'Tempayan',stock:14},
 cacing:{name:'Cacing sutera',dot:'#d8323c',fill:6,joy:2,health:0,gift:'ripe',plus:12,place:'Parit',stock:12}};
const gifts={shine:'Warna',vigor:'Tenaga laga',ripe:'Sedia biak'},liveKinds=['kutu','jentik','cacing'];
user.live=Object.assign({kutu:[],jentik:[],cacing:[]},user.live);user.wild=Object.assign({},user.wild);user.loose=user.loose||0;
const freshLive=k=>(user.live[k]=(user.live[k]||[]).filter(([n,at])=>n>0&&Date.now()-at<DAY));
const foodLeft=k=>k==='pellet'?user.items.food*PACK+user.loose:freshLive(k).reduce((n,b)=>n+b[0],0);
function takeFood(k){
 if(foodLeft(k)<1)return false;
 if(k==='pellet'){if(!user.loose){user.items.food--;user.loose=PACK}user.loose--}
 else{const b=user.live[k][0];if(--b[0]<1)user.live[k].shift()}
 return true
}
function storeLive(k,n){n=Math.min(n,LIVE_MAX-foodLeft(k));if(n>0)user.live[k].push([n,Date.now()]);return Math.max(0,n)}
// What is out there now; it grows back over half an hour.
function wildStock(k){
 const w=user.wild[k];if(!w)return foods[k].stock;
 return Math.min(foods[k].stock,Math.floor(w[0]+(Date.now()-w[1])/REFILL*foods[k].stock))
}

// ---- Feeding ----
const newTank=(id,w)=>({kind:'tank',id,w,items:[],murk:0,time:0,events:[],eaten:0,wasted:0,fish:{x:w*.5,y:.5,vx:0,vy:0,dir:-1,gulp:0,wait:0,tx:w*.3,ty:.45,tilt:0,size:.62}});
const TOP=.15,FLOOR=.83;
function dropFood(K,k,x,y,rnd=Math.random){
 K.items.push({k,x:clamp(x,.12,K.w-.12),y:Math.max(TOP,Math.min(y,k==='pellet'?TOP:FLOOR)),vx:(rnd()-.5)*.05,vy:0,t:0,seed:rnd()*9,rest:0,up:false})
}
function eatFood(K,o){
 const r=record(K.id),f=foods[o.k];K.items.splice(K.items.indexOf(o),1);K.eaten++;
 r.food=Math.min(100,r.food+f.fill);r.joy=Math.min(100,r.joy+f.joy);r.health=Math.min(100,r.health+f.health);
 if(f.gift)r[f.gift]=Math.min(100,(r[f.gift]||0)+f.plus);
 if(o.k==='cacing'){
  // Too many rich worms in half a day upset the stomach.
  if(Date.now()-(r.wormAt||0)>DAY/2){r.wormAt=Date.now();r.worms=0}
  if(++r.worms===BELLY+1){r.health=Math.max(15,r.health-15);K.events.push(['belly'])}
 }
 K.events.push(['eat',o])
}
function tankStep(K,dt,rnd=Math.random){
 K.time+=dt;const F=K.fish,r=record(K.id),full=r.food>=100;
 for(const o of [...K.items]){
  o.t+=dt;
  if(o.k==='pellet'){if(o.t>1.4&&o.y<FLOOR)o.vy+=(.085-o.vy)*dt*2;o.x+=(o.vx*Math.exp(-o.t)+sin(o.t*3+o.seed)*.012)*dt}
  else if(o.k==='kutu'){ // short hops, up and then sinking
   if((o.hop=(o.hop||0)-dt)<0){o.hop=.25+rnd()*.5;o.vx=(rnd()-.5)*.2;o.vy=-.06-rnd()*.1}
   o.vx*=1-dt*3;o.vy+=(.05-o.vy)*dt*3.5;o.x+=o.vx*dt;if(o.y<TOP+.03)o.vy=.05;if(o.y>.78)o.vy=-.14
  }else if(o.k==='jentik'){ // wriggles down when chased, hangs at the top to breathe
   const near=hop(o.x,o.y,mouthOf(F).x,mouthOf(F).y)<.3;if(near)o.flee=.5;o.flee=(o.flee||0)-dt;
   o.vy+=((o.flee>0?.16:o.y>TOP+.02?-.07:0)-o.vy)*dt*4;o.x+=(o.flee>0?sin(o.t*17+o.seed)*.22:sin(o.t*4+o.seed)*.02)*dt
  }else if(o.y<FLOOR)o.vy+=(.13-o.vy)*dt*3;
  o.y=clamp(o.y+o.vy*dt,TOP,FLOOR);o.x=clamp(o.x,.05,K.w-.05);
  if(o.y>=FLOOR&&(o.k==='pellet'||o.k==='cacing')){o.rest+=dt;if(o.k==='pellet'&&o.rest>9)K.murk=Math.min(1,K.murk+dt*.012);if(o.k==='cacing'&&o.rest>25){K.items.splice(K.items.indexOf(o),1);K.events.push(['hid'])}}
 }
 K.murk=Math.max(0,K.murk-dt*.004);
 // The fish picks the nearest bite; anything on the bed counts as further away.
 F.gulp=Math.max(0,F.gulp-dt*4);F.wait-=dt;const m=mouthOf(F);let goal=null,best=9;
 if(!full&&F.wait<=0)for(const o of K.items){const d=hop(o.x,o.y,m.x,m.y)+(o.y>=FLOOR?.25:0)+((o.x-F.x)*F.dir<0?.12:0);if(d<best){best=d;goal=o}}
 let tx,ty,speed;
 if(goal){
  if((goal.x-F.x)*F.dir<-.08)F.dir*=-1;
  tx=goal.x-F.dir*F.size*.42;ty=goal.y;speed=best<.2?.75:.5;
  if(hop(goal.x,goal.y,mouthOf(F).x,mouthOf(F).y)<.045){F.gulp=1;F.wait=.22;eatFood(K,goal)}
 }else{
  if(hop(F.x,F.y,F.tx,F.ty)<.08||(F.idle=(F.idle||0)-dt)<0){F.idle=4+rnd()*4;F.tx=.4+rnd()*Math.max(.1,K.w-.8);F.ty=.32+rnd()*.36}
  tx=F.tx;ty=F.ty;speed=.13;if(Math.abs(tx-F.x)>.1)F.dir=tx<F.x?-1:1
 }
 const dx=tx-F.x,dy=ty-F.y,l=Math.hypot(dx,dy)||1,v=Math.min(speed,l*3.2);
 F.vx+=(dx/l*v-F.vx)*Math.min(1,dt*5);F.vy+=(dy/l*v-F.vy)*Math.min(1,dt*5);F.x+=F.vx*dt;F.y+=F.vy*dt;
 F.tilt+=(clamp(F.vy*1.1,-.5,.5)-F.tilt)*Math.min(1,dt*6);F.face=(F.face??F.dir)+(F.dir-(F.face??F.dir))*Math.min(1,dt*9)
}
const mouthOf=F=>({x:F.x+F.dir*F.size*.42*cos(F.tilt),y:F.y+F.size*.42*sin(F.tilt)});
// Left-overs foul the water: one health for each, twelve at most.
function closeTank(K){
 const left=K.items.filter(o=>o.k==='pellet').length,r=record(K.id);
 for(const o of K.items)if(o.k!=='pellet')storeLive(o.k,1);
 if(left>3){const n=Math.min(12,left-3);r.health=Math.max(15,r.health-n);return n}
 return 0
}

// ---- Catching ----
function newCatch(k,w,rnd=Math.random){
 const n=wildStock(k),K={kind:k,w,time:CATCH_TIME,got:0,items:[],events:[],start:n,net:{x:w/2,y:.55,px:w/2,py:.55,on:false,v:0}};
 if(k==='kutu'){K.swarms=[0,1,2].map(i=>({x:w*(.22+.28*i),y:.35+rnd()*.4,a:rnd()*6}));for(let i=0;i<n;i++){const s=K.swarms[i%3];K.items.push({s:i%3,x:s.x+(rnd()-.5)*.3,y:s.y+(rnd()-.5)*.25,vx:0,vy:0,hop:rnd(),in:0})}}
 if(k==='jentik')for(let i=0;i<n;i++)K.items.push({x:w*(.24+.52*rnd()),y:.3+rnd()*.5,state:'down',wait:rnd()*2.5,seed:rnd()*9});
 if(k==='cacing'){const m=Math.ceil(n/2);for(let i=0;i<m;i++){const u=(i+.5)/m;K.items.push({x:w*(.14+.72*u)+(rnd()-.5)*.06,y:.5+.3*((i*.618)%1),n:Math.min(2,n-i*2),out:.6+rnd()*.4,hide:0,pull:0,seed:rnd()*9})}}
 return K
}
const NET_R=.12,CALM_NET=.75,DIPPER=.115,SURFACE=.27;
function catchStep(K,dt,rnd=Math.random){
 if(K.done)return;
 K.time-=dt;const N=K.net;N.v+=((dt?hop(N.x,N.y,N.px,N.py)/dt:0)-N.v)*Math.min(1,dt*9);N.px=N.x;N.py=N.y;
 if(K.kind==='kutu'){
  K.swarms.forEach((s,i)=>{s.a+=(rnd()-.5)*dt*3;s.x=clamp(s.x+cos(s.a)*.05*dt,.3,K.w-.3);s.y=clamp(s.y+sin(s.a)*.05*dt,.32,.78);if(s.x<=.3||s.x>=K.w-.3||s.y<=.32||s.y>=.78)s.a+=PI*dt*2});
  const wild=N.on&&N.v>CALM_NET;
  for(const o of [...K.items]){
   const s=K.swarms[o.s],d=hop(o.x,o.y,N.x,N.y);
   if((o.hop-=dt)<0){o.hop=.2+rnd()*.5;o.vx+=(rnd()-.5)*.16+(s.x-o.x)*.35;o.vy+=(rnd()-.5)*.16+(s.y-o.y)*.35}
   // A fast net pushes the water, and them, away in front of it.
   if(wild&&d<NET_R*2&&d>.001){o.vx+=(o.x-N.x)/d*2.6*dt;o.vy+=(o.y-N.y)/d*2.6*dt;o.in=0}
   o.vx*=1-dt*2.6;o.vy*=1-dt*2.6;o.x=clamp(o.x+o.vx*dt,.05,K.w-.05);o.y=clamp(o.y+o.vy*dt,.2,.92);
   if(N.on&&!wild&&d<NET_R){if((o.in+=dt)>.25){K.items.splice(K.items.indexOf(o),1);K.got++;K.events.push(['got',o.x,o.y,1])}}else o.in=Math.max(0,o.in-dt)
  }
 }
 if(K.kind==='jentik'){
  N.dip=Math.max(0,(N.dip||0)-dt);
  for(const o of K.items){
   o.wait-=dt;
   if(o.state==='down'){o.y+=((.45+.35*((o.seed*7)%1))-o.y)*dt*1.4;o.x+=sin(t*9+o.seed*5)*.03*dt;if(o.wait<0)o.state='rise'}
   else if(o.state==='rise'){o.y-=.17*dt;o.x+=sin(t*13+o.seed)*.16*dt;if(o.y<=SURFACE+.012){o.y=SURFACE+.012;o.state='air';o.wait=1.3+rnd()*1.7}}
   else if(o.state==='air'){if(o.wait<0){o.state='flee';o.wait=.8}}
   else{o.y+=.42*dt;o.x+=sin(t*24+o.seed)*.3*dt;if(o.wait<0||o.y>.8){o.state='down';o.wait=1+rnd()*2.2}}
   o.x=clamp(o.x,K.w*.22,K.w*.78);o.y=Math.min(o.y,.84)
  }
 }
 if(K.kind==='cacing'){
  const o=N.on&&N.hold;
  for(const w of K.items){w.hide=Math.max(0,w.hide-dt);w.out+=((w.hide>0?0:1)-w.out)*dt*(w.hide>0?14:1.1)}
  if(o){
   // Pull up slowly. A jerk, and it snaps back into the mud with its neighbours.
   o.pull=clamp((N.y0-N.y)/.24,0,1);o.lean=clamp(N.x-o.x,-.08,.08);
   if(N.v>.46){N.hold=null;o.pull=0;for(const w of K.items)if(w===o||hop(w.x,w.y,o.x,o.y)<.34)w.hide=w===o?3:1.6;K.events.push(['snap',o.x,o.y])}
   else if(o.pull>=1){K.items.splice(K.items.indexOf(o),1);K.got+=o.n;N.hold=null;K.events.push(['got',o.x,o.y-.2,o.n])}
  }
 }
 if(K.time<=0||!K.items.length){K.done=true;K.events.push(['end'])}
}
function catchDown(K,x,y){
 const N=K.net;if(K.done)return;N.x=N.px=x;N.y=N.py=y;N.v=0;N.on=true;
 if(K.kind==='jentik'&&!(N.dip>0)){
  N.dip=.55;const hit=K.items.filter(o=>Math.abs(o.x-x)<DIPPER&&o.y<SURFACE+.05&&y<SURFACE+.2);
  for(const o of hit)K.items.splice(K.items.indexOf(o),1);
  // The ripple sends the others down.
  for(const o of K.items)if(Math.abs(o.x-x)<.34&&o.y<.5){o.state='flee';o.wait=.5+Math.random()*.6}
  if(hit.length){K.got+=hit.length;K.events.push(['got',x,SURFACE,hit.length])}else K.events.push(['miss',x,SURFACE])
 }
 if(K.kind==='cacing'){const o=K.items.filter(o=>o.out>.45&&hop(o.x,o.y-.05,x,y)<.12).sort((a,b)=>hop(a.x,a.y,x,y)-hop(b.x,b.y,x,y))[0];N.hold=o||null;N.y0=y;if(o)K.events.push(['grip'])}
}
function catchUp(K){const N=K.net;N.on=false;if(N.hold){N.hold.pull=0;N.hold=null}}
function finishCatch(K){
 const k=K.kind,kept=storeLive(k,K.got);user.wild[k]=[Math.max(0,K.start-K.got),Date.now()];return kept
}

// ---- Page ----
let farm=null,farmOn=false,farmFood='pellet',farmPops=[];
const yard=$('yard'),yc=yard.getContext('2d'),yardArt={};
for(const n of ['mud','leaf1','leaf2','leaf3','twig'])(yardArt[n]=new Image).src='explore/'+n+'.webp';
(yardArt.lagoon=new Image).src='lagoon.webp';
const farmTip=(text,time=2.2)=>{$('farmTip').textContent=text;if(farm)farm.tip=time};
const yardSize=()=>({W:yard.clientWidth,H:yard.clientHeight});
function openFarm(){if(panel.open)panel.close();$('hub').hidden=true;$('farm').hidden=false;farmOn=true;farmPops=[]}
function closeFarm(){farm=null;farmOn=false;$('farm').hidden=true;save();mainMenu()}
async function feedRoom(){
 if(!user.owned.length)return confirmFish(requested);
 const id=user.fish;decay(record(id));
 try{await loadFighter(fighters[0],id)}catch{return notify('Gagal memuatkan ikan. Cuba lagi.')}
 openFarm();const {W,H}=yardSize();farm=newTank(id,W/H);
 if(foodLeft(farmFood)<1)farmFood=Object.keys(foods).find(k=>foodLeft(k)>0)||'pellet';
 $('farmName').textContent=fishName(id);$('farmTray').hidden=false;tray();gauges();
 farmTip(foodLeft(farmFood)?'Tekan air untuk tabur makanan':'Makanan habis. Beli pelet atau cari makanan hidup',3.5)
}
function catchRoom(k){
 if(wildStock(k)<1)return foodMenu();
 openFarm();const {W,H}=yardSize();farm=newCatch(k,W/H);$('farmTray').hidden=true;$('farmName').textContent=foods[k].place;gauges();
 farmTip({kutu:'Tahan dan gerakkan jaring PERLAHAN ikut kumpulan kutu air',jentik:'Tunggu dia naik ambil nafas, kemudian tekan atas dia',cacing:'Tekan cacing, kemudian tarik PERLAHAN ke atas'}[k],4)
}
function tray(){
 $('farmTray').innerHTML=Object.entries(foods).map(([k,f])=>'<button data-food="'+k+'" aria-pressed="'+(k===farmFood)+'"><i style="background:'+f.dot+'"></i>'+f.name+'<b>'+foodLeft(k)+'</b></button>').join('');
 for(const b of $('farmTray').children)b.onclick=()=>{const k=b.dataset.food;if(foodLeft(k)<1){k==='pellet'?buyPellets():leaveFarm(foodMenu);return}farmFood=k;tray();farmTip({pellet:'Pelet terapung, kemudian tenggelam',kutu:'Kutu air: sihat dan warna cantik',jentik:'Jentik-jentik: tenaga untuk Laga Ikan',cacing:'Cacing sutera: sedia untuk biak. Jangan lebih '+BELLY}[k])}
}
function buyPellets(){
 if(user.coins<20)return farmTip('Pelet habis dan syiling tak cukup');
 user.coins-=20;user.items.food+=5;save();farmFood='pellet';tray();farmTip('Beli 25 pelet · 20 syiling');sfx('coin')
}
function gauges(){
 if(!farm)return;
 if(farm.kind==='tank'){const r=record(farm.id);$('farmMeter').innerHTML=[['Kenyang',r.food,'#ffc46b'],['Sihat',r.health,'#7fe08d'],...Object.entries(gifts).map(([k,n],i)=>[n,Math.round(r[k]||0),['#7cc8ff','#ff8d6e','#ff9fd0'][i]])].map(([n,v,c])=>'<span>'+n+'<em><i style="width:'+v+'%;background:'+c+'"></i></em></span>').join('')}
 else $('farmMeter').innerHTML='<strong>'+Math.max(0,Math.ceil(farm.time))+' saat · Dapat '+farm.got+'</strong>'
}
function leaveFarm(next){
 const K=farm;if(!K)return;let msg='';
 if(K.kind==='tank'){const n=closeTank(K);if(n)msg='Sisa pelet mengotorkan air. Kesihatan −'+n}
 else if(!K.done)finishCatch(K);
 closeFarm();if(next)next();if(msg)notify(msg)
}
$('farmBack').onclick=()=>leaveFarm(farm?.kind==='tank'?care:foodMenu);
function foodMenu(){
 show('Cari makanan hidup','<p>Percuma, tetapi tahan sehari sahaja. Setiap tempat penuh semula dalam 30 minit.</p><div class="yards">'+liveKinds.map(k=>{const f=foods[k],n=wildStock(k),have=foodLeft(k),full=have>=LIVE_MAX;return '<button data-yard="'+k+'" '+(n<1||full?'disabled':'')+'><i style="background:'+f.dot+'"></i><b>'+f.place+'</b><span>'+f.name+'</span><em>'+(full?'Simpanan penuh':n<1?'Tunggu sekejap':'Ada '+n)+' · Simpan '+have+'</em><small>'+{kutu:'Sihat dan warna cantik',jentik:'Lebih kuat masa Laga Ikan',cacing:'Lebih banyak anak masa Pembiakan'}[k]+'</small></button>'}).join('')+'</div><button id="toFeed" class="gold">Beri makan ikan</button>');
 for(const b of $('inside').querySelectorAll('[data-yard]'))b.onclick=()=>catchRoom(b.dataset.yard);
 $('toFeed').onclick=feedRoom
}
function catchResult(){
 const K=farm,k=K.kind,kept=finishCatch(K);closeFarm();sfx(K.got?'found2':'lose');
 show(K.got?'Dapat '+K.got+' '+foods[k].name.toLowerCase()+'!':'Tak dapat apa-apa','<p>'+(K.got?(kept<K.got?'Simpanan penuh, '+kept+' sahaja disimpan. ':'')+'Tahan sehari. Bagi makan sementara dia hidup.':'Cuba lagi, perlahan-lahan.')+'</p><button id="toFeed" class="gold">Beri makan ikan</button><button id="toYard">Cari lagi</button>');
 $('toFeed').onclick=feedRoom;$('toYard').onclick=foodMenu
}

// ---- Touch ----
function yardSpot(e){const r=$('farm').getBoundingClientRect(),tall=innerHeight>innerWidth,{H}=yardSize(),x=tall?e.clientY-r.top:e.clientX-r.left,y=tall?r.right-e.clientX:e.clientY-r.top;return {x:x/H,y:y/H}}
let sprinkle=0;
function pour(p){
 const K=farm;if(p.y>.82||performance.now()-sprinkle<150)return;
 if(K.items.length>=40)return;
 if(!takeFood(farmFood)){if(farmFood==='pellet')farmTip('Pelet habis. Tekan butang Pelet untuk beli');else farmTip(foods[farmFood].name+' habis');return}
 sprinkle=performance.now();dropFood(K,farmFood,p.x+(Math.random()-.5)*.05,p.y);sfx('plop');tray()
}
yard.onpointerdown=e=>{
 if(!farm)return;const p=yardSpot(e);yard.setPointerCapture(e.pointerId);farm.touch=p;
 if(farm.kind!=='tank')return catchDown(farm,p.x,p.y);
 const old=farm.items.find(o=>o.k==='pellet'&&o.y>=FLOOR&&hop(o.x,o.y,p.x,p.y)<.09);
 if(old){farm.items=farm.items.filter(o=>!(o.k==='pellet'&&o.y>=FLOOR&&hop(o.x,o.y,p.x,p.y)<.13));farm.murk=Math.max(0,farm.murk-.08);sfx('swipe');farmPops.push({x:p.x,y:p.y,text:'Bersih',t:0});return}
 pour(p)
};
yard.onpointermove=e=>{if(!farm?.touch)return;const p=yardSpot(e);farm.touch=p;if(farm.kind==='tank')pour(p);else if(farm.net.on){farm.net.x=p.x;farm.net.y=p.y}};
for(const n of ['pointerup','pointercancel','lostpointercapture'])yard.addEventListener(n,()=>{if(!farm)return;farm.touch=null;if(farm.kind!=='tank')catchUp(farm)});

// ---- Drawing ----
function drawBite(k,s,seed,time){
 if(k==='pellet'){yc.fillStyle='#7a3d16';yc.beginPath();yc.arc(0,0,s*.0125,0,2*PI);yc.fill();yc.fillStyle='#e08a42';yc.beginPath();yc.arc(-s*.003,-s*.004,s*.0085,0,2*PI);yc.fill();return}
 if(k==='kutu'){const b=sin(time*22+seed)*.5;yc.fillStyle='#ffc6a0e6';yc.beginPath();yc.ellipse(0,0,s*.0085,s*.0115,.2,0,2*PI);yc.fill();yc.fillStyle='#b4502d';yc.beginPath();yc.arc(0,s*.002,s*.0038,0,2*PI);yc.fill();yc.fillStyle='#1c0f0b';yc.beginPath();yc.arc(-s*.003,-s*.007,s*.0022,0,2*PI);yc.fill();yc.strokeStyle='#ffd9bd';yc.lineWidth=Math.max(1,s*.0022);yc.beginPath();yc.moveTo(0,-s*.006);yc.lineTo(-s*.013,-s*(.013+b*.008));yc.moveTo(0,-s*.006);yc.lineTo(s*.012,-s*(.014+b*.008));yc.stroke();return}
 // Larvae and worms: a bending line.
 const worm=k==='cacing',n=9,len=worm?.06:.042;yc.lineCap='round';yc.lineJoin='round';
 for(const [w,c] of worm?[[.0075,'#7d1119'],[.0045,'#ef5a5f']]:[[.0085,'#3b3122'],[.005,'#a08e68']]){yc.lineWidth=s*w;yc.strokeStyle=c;yc.beginPath();for(let i=0;i<=n;i++){const u=i/n,q=sin(time*(worm?4:11)+seed+u*(worm?7:5))*(worm?.009:.011)*(worm?1:.3+u);worm?yc.lineTo((u-.5)*len*s,q*s):yc.lineTo(q*s,(u-.35)*len*s)}yc.stroke()}
 if(!worm){yc.fillStyle='#4a3c28';yc.beginPath();yc.arc(sin(time*11+seed+5)*.0143*s,.65*len*s,s*.0085,0,2*PI);yc.fill()}
}
function drawFarm(now){
 const K=farm;if(!K)return;const dt=K.last?clamp((now-K.last)/1000,0,.05):0;K.last=now;t+=dt;
 const {W,H}=yardSize(),q=Math.min(2,devicePixelRatio);if(!W||!H)return;
 if(yard.width!==Math.round(W*q)||yard.height!==Math.round(H*q)){yard.width=Math.round(W*q);yard.height=Math.round(H*q)}
 if(!panel.open)K.kind==='tank'?tankStep(K,dt):catchStep(K,dt);
 for(const [name,a,b,n] of K.events.splice(0)){
  if(name==='eat'){sfx('gulp');const f=foods[a.k];farmPops.push({x:a.x,y:a.y,text:f.gift?'+'+gifts[f.gift]:'Ngap!',t:0});gauges();if(record(K.id).food>=100)farmTip('Dia dah kenyang. Jangan tambah lagi',3)}
  if(name==='belly'){sfx('lose');farmTip('Terlebih cacing! Dia sakit perut. Kesihatan −15',4);gauges()}
  if(name==='got'){sfx('coin');farmPops.push({x:a,y:b,text:'+'+n,t:0})}
  if(name==='miss'){sfx('splash');farmTip('Terlepas! Tunggu dia berkumpul di permukaan')}
  if(name==='snap'){sfx('no');farmTip('Laju sangat! Tarik perlahan')}
  if(name==='grip')sfx('swipe');
  if(name==='end'){catchResult();return}
 }
 if(K.tip>0&&(K.tip-=dt)<=0)$('farmTip').textContent='';
 if(K.kind!=='tank'&&K.shown!==Math.ceil(K.time)+K.got*100){K.shown=Math.ceil(K.time)+K.got*100;gauges()}
 yc.setTransform(q,0,0,q,0,0);yc.clearRect(0,0,W,H);
 ({tank:drawTank,kutu:drawPondside,jentik:drawJar,cacing:drawDrain})[K.kind](K,W,H);
 farmPops=farmPops.filter(p=>(p.t+=dt)<1);yc.textAlign='center';yc.font='800 '+Math.round(H*.045)+'px system-ui';yc.lineJoin='round';
 for(const p of farmPops){yc.globalAlpha=1-p.t;yc.lineWidth=4;yc.strokeStyle='#00161b';yc.fillStyle='#ffe28a';yc.strokeText(p.text,p.x*H,p.y*H-p.t*H*.1-H*.03);yc.fillText(p.text,p.x*H,p.y*H-p.t*H*.1-H*.03)}
 yc.globalAlpha=1
}
function drawTank(K,W,H){
 const F=K.fish,f=fighters[0];if(yardArt.lagoon.naturalWidth)yc.drawImage(yardArt.lagoon,0,0,W,H);
 // Light on the surface.
 yc.strokeStyle='#d8fff266';yc.lineWidth=2;yc.beginPath();for(let x=0;x<=W;x+=8)yc.lineTo(x,TOP*H-6+sin(x*.03+t*1.6)*2.4+sin(x*.011-t)*2);yc.stroke();
 const draw=o=>{yc.save();yc.translate(o.x*H,o.y*H);drawBite(o.k,H,o.seed,t);yc.restore()};
 for(const o of K.items)if(o.y<FLOOR)draw(o);
 const speed=Math.hypot(F.vx,F.vy);K.swim=(K.swim||0)+(.012+speed*.045);pose(f.src,f.oc,K.swim,8);
 const s=F.size*H,g=1+F.gulp*.05;yc.save();yc.translate(F.x*H,F.y*H+sin(t*1.1)*H*.006);yc.scale(-(Math.abs(F.face)<.12?.12*Math.sign(F.face||1):F.face)*g,g);yc.rotate(-F.tilt);yc.shadowColor='#00171b66';yc.shadowBlur=10;yc.shadowOffsetY=7;yc.drawImage(f.out,-s/2,-s/2,s,s);yc.restore();
 for(const o of K.items)if(o.y>=FLOOR)draw(o);
 if(K.murk>0){yc.fillStyle='rgba(94,92,34,'+K.murk*.6+')';yc.fillRect(0,0,W,H)}
}
function drawHint(x,y,r,H,color,dash){yc.strokeStyle=color;yc.lineWidth=3;yc.setLineDash(dash?[9,7]:[]);yc.lineDashOffset=-t*26;yc.beginPath();yc.arc(x,y,r,0,2*PI);yc.stroke();yc.setLineDash([])}
function drawPondside(K,W,H){
 const g=yc.createRadialGradient(W*.5,H*.45,H*.1,W*.5,H*.5,W*.6);g.addColorStop(0,'#7d9a4e');g.addColorStop(.6,'#4e6b36');g.addColorStop(1,'#26391e');yc.fillStyle=g;yc.fillRect(0,0,W,H);
 yc.strokeStyle='#e9ffc414';yc.lineWidth=2;for(let i=0;i<14;i++){yc.beginPath();for(let x=0;x<=W;x+=16)yc.lineTo(x,H*(i+.5)/14+sin(x*.012+i*1.7+t*.7)*9+sin(x*.03-t+i)*3);yc.stroke()}
 // Duckweed and leaves around the edge.
 for(let i=0;i<150;i++){const a=i*2.399,e=.5+.09*sin(i*7.3),x=W*(.5+cos(a)*e*1.02),y=H*(.5+sin(a)*e*1.06);yc.fillStyle=i%3?'#8fbf45':'#6fa238';yc.beginPath();yc.ellipse(x+sin(t*.5+i)*2,y,H*.011,H*.008,a,0,2*PI);yc.fill()}
 [['leaf1',.04,.86,.3],['leaf2',.96,.2,.26],['leaf3',.93,.92,.28],['leaf1',.08,.2,.2]].forEach(([n,x,y,s],i)=>{const im=yardArt[n];if(im.naturalWidth){yc.save();yc.translate(x*W,y*H);yc.rotate(i*1.7+sin(t*.4+i)*.04);yc.drawImage(im,-s*H/2,-s*H/2,s*H,s*H);yc.restore()}});
 for(const o of K.items){yc.save();yc.translate(o.x*H,o.y*H);yc.scale(1+o.in,1+o.in);drawBite('kutu',H,o.x*9,t);yc.restore()}
 const N=K.net,fast=N.on&&N.v>CALM_NET,R=NET_R*H;yc.globalAlpha=N.on?1:.6;const x=N.x*H,y=N.y*H;
 yc.lineCap='round';yc.lineWidth=H*.022;yc.strokeStyle='#7a5430';yc.beginPath();yc.moveTo(x+R*.75,y+R*.75);yc.lineTo(x+R*2.4,y+R*2.4);yc.stroke();
 yc.fillStyle='#f4fff030';yc.beginPath();yc.arc(x,y,R,0,2*PI);yc.fill();yc.save();yc.clip();yc.strokeStyle='#ffffff3a';yc.lineWidth=1;for(let i=-9;i<10;i++){yc.beginPath();yc.moveTo(x+i*R/9,y-R);yc.lineTo(x+i*R/9,y+R);yc.moveTo(x-R,y+i*R/9);yc.lineTo(x+R,y+i*R/9);yc.stroke()}yc.restore();
 drawHint(x,y,R,H,fast?'#ff5b3d':N.on?'#8dff9a':'#fff6d8',!N.on);yc.globalAlpha=1;
 if(fast){yc.textAlign='center';yc.font='900 '+Math.round(H*.055)+'px system-ui';yc.lineWidth=5;yc.strokeStyle='#00161b';yc.fillStyle='#ff7a5c';yc.strokeText('PERLAHAN!',x,y-R-H*.03);yc.fillText('PERLAHAN!',x,y-R-H*.03)}
}
function drawJar(K,W,H){
 yc.fillStyle='#2c2a1d';yc.fillRect(0,0,W,H);
 // The jar, cut open.
 const l=W*.17,r=W*.83,wall=yc.createLinearGradient(l,0,r,0);for(const [a,c] of [[0,'#5a2d17'],[.09,'#b4663a'],[.5,'#8c4a28'],[.91,'#a85c33'],[1,'#4c2613']])wall.addColorStop(a,c);
 yc.fillStyle=wall;yc.beginPath();yc.moveTo(l+H*.05,H*.12);yc.bezierCurveTo(l-H*.12,H*.4,l-H*.04,H*.86,l+H*.12,H*.99);yc.lineTo(r-H*.12,H*.99);yc.bezierCurveTo(r+H*.04,H*.86,r+H*.12,H*.4,r-H*.05,H*.12);yc.closePath();yc.fill();
 const il=W*.2,ir=W*.8,top=SURFACE*H,w=yc.createLinearGradient(0,top,0,H*.93);w.addColorStop(0,'#9fae6f');w.addColorStop(.35,'#5f7443');w.addColorStop(1,'#232c1a');yc.fillStyle=w;yc.beginPath();yc.moveTo(il,top);yc.bezierCurveTo(il-H*.05,H*.5,il,H*.84,il+H*.1,H*.93);yc.lineTo(ir-H*.1,H*.93);yc.bezierCurveTo(ir,H*.84,ir+H*.05,H*.5,ir,top);yc.closePath();yc.fill();
 yc.fillStyle='#1b150c';for(let i=0;i<26;i++){yc.beginPath();yc.ellipse(il+H*.12+(ir-il-H*.24)*((i*.618)%1),H*(.9+.02*sin(i*5)),H*.03,H*.008,sin(i),0,2*PI);yc.fill()}
 const calm=K.items.filter(o=>o.state==='air');
 for(const o of K.items){yc.save();yc.translate(o.x*H,o.y*H);if(o.state==='air')yc.rotate(sin(t*2+o.seed)*.12+.35);drawBite('jentik',H*1.35,o.seed,o.state==='air'?t*.25:o.state==='flee'?t*2:t);yc.restore()}
 yc.strokeStyle='#e8ffd0b0';yc.lineWidth=3;yc.beginPath();for(let x=il;x<=ir;x+=8)yc.lineTo(x,top+sin(x*.05+t*2)*1.6*(1+(K.net.dip||0)*5));yc.stroke();
 for(const o of calm){yc.fillStyle='#ffffffc0';yc.beginPath();yc.ellipse(o.x*H,top,H*.014,H*.004,0,0,2*PI);yc.fill()}
 const N=K.net,d=N.dip||0;
 if(d>0){const k=sin(clamp(1-d/.55,0,1)*PI),x=N.x*H,y=top-H*.09+k*H*.11,R=DIPPER*H;yc.strokeStyle='#8a6238';yc.lineWidth=H*.024;yc.lineCap='round';yc.beginPath();yc.moveTo(x+R,y);yc.lineTo(x+R*2.2,y-H*.3);yc.stroke();yc.fillStyle='#e7e2d2f0';yc.beginPath();yc.moveTo(x-R,y);yc.quadraticCurveTo(x-R*.9,y+R*.95,x,y+R*.95);yc.quadraticCurveTo(x+R*.9,y+R*.95,x+R,y);yc.closePath();yc.fill();yc.strokeStyle='#8c8672';yc.lineWidth=3;yc.stroke()}
}
function drawDrain(K,W,H){
 const g=yc.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5d7156');g.addColorStop(.3,'#4b4c31');g.addColorStop(.42,'#3c2c1b');g.addColorStop(1,'#1f150c');yc.fillStyle=g;yc.fillRect(0,0,W,H);
 const im=yardArt.mud;if(im.naturalWidth)for(let i=0;i<34;i++){const s=H*(.34+.16*((i*.37)%1));yc.save();yc.globalAlpha=.55;yc.translate(W*((i*.618)%1),H*(.44+.62*((i*.271)%1)));yc.rotate(i*2.1);yc.drawImage(im,-s/2,-s/2,s,s);yc.restore()}
 yc.strokeStyle='#dcf5d422';yc.lineWidth=2;for(let i=0;i<9;i++){yc.beginPath();for(let x=0;x<=W;x+=14)yc.lineTo(x,H*(.06+i*.1)+sin(x*.015+i*2+t*1.4)*6);yc.stroke()}
 const N=K.net;
 for(const o of [...K.items].sort((a,b)=>a.y-b.y)){
  const x=o.x*H,y=o.y*H,up=o.out*H*.085+o.pull*H*.2;yc.fillStyle='#120b06c0';yc.beginPath();yc.ellipse(x,y,H*.05,H*.018,0,0,2*PI);yc.fill();
  yc.lineCap='round';for(let i=0;i<11;i++){const a=(i-5)/5,h=up*(.65+.35*sin(i*4.1+o.seed)**2),b=sin(t*3.4+i*1.3+o.seed)*H*.01*(1-o.pull*.7);for(const [w,c] of [[.0085,'#7d1119'],[.005,i%2?'#f0676a':'#d8434b']]){yc.lineWidth=H*w;yc.strokeStyle=c;yc.beginPath();yc.moveTo(x+a*H*.03,y);yc.quadraticCurveTo(x+a*H*.045+b,y-h*.5,x+a*H*(.04-.03*o.pull)+b*1.8+(o.lean||0)*H*o.pull,y-h);yc.stroke()}}
  if(N.hold===o){const fast=N.v>.32;yc.lineWidth=9;yc.strokeStyle='#00140cb0';yc.beginPath();yc.arc(x,y-H*.06,H*.12,0,2*PI);yc.stroke();yc.strokeStyle=fast?'#ff5b3d':'#8dff9a';yc.lineWidth=6;yc.beginPath();yc.arc(x,y-H*.06,H*.12,-PI/2,-PI/2+2*PI*Math.max(.01,o.pull));yc.stroke()}
 }
}
