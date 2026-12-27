// Eksplorasi: stalk shadows with a net you drag. Moving fast near a fish frightens it.
// pondStep() and scoopAt() hold the rules and never touch the page, so they can be tested alone.
// Pond units are screen heights: x runs 0..T.w, y runs .58 (far) to .9 (near).
const places=[
 // name, arena wins needed, chance of Common/Rare/Epic/Legendary, strength bonus
 ['Paya Ketapang',0,[60,32,8,0],0],['Tasik Teratai',2,[42,42,14,2],3],['Sungai Buluh',4,[28,44,23,5],6],['Paya Air Hitam',6,[15,42,33,10],9]];
const ranks=['Common','Rare','Epic','Legendary'],NETS=3,NET_MS=600000,BUCKET=10;
user.trip=Object.assign({nets:NETS,at:Date.now(),bucket:[]},user.trip);
user.trip.nets=Math.min(NETS,user.trip.nets);if(!Array.isArray(user.trip.bucket))user.trip.bucket=[];
const TOP=.58,LOW=.9;
let trip=null;
const netPic=new Image,lilyPic=new Image,pond=$('pond'),pc=pond.getContext('2d');
function nets(){
 const u=user.trip;
 if(u.nets>=NETS){u.at=Date.now();return u.nets}
 const n=Math.max(0,Math.floor((Date.now()-u.at)/NET_MS));
 if(n){u.nets=Math.min(NETS,u.nets+n);u.at+=n*NET_MS}
 return u.nets
}

// ---- Rules ----
// Each catch in a row moves some of the Common chance to better fish.
// Pick a rarity by odds (Common, Rare, Epic, Legendary), then any design of that rarity.
function randomLook(odds,rnd=Math.random){
 let roll=rnd()*100,rank=odds.findIndex(n=>(roll-=n)<0);if(rank<0)rank=0;
 const looks=types.map((v,i)=>v===ranks[rank]?i:-1).filter(i=>i>=0);return looks[Math.floor(rnd()*looks.length)]
}
function wildFish(place,streak=0,rnd=Math.random){
 const odds=[...places[place][2]],move=Math.min(odds[0]-8,streak*4);
 odds[0]-=move;odds[1]+=move*.45;odds[2]+=move*.4;odds[3]+=move*.15;
 const look=randomLook(odds,rnd),rank=ranks.indexOf(types[look]),gene=()=>clamp(Math.round(42+rank*6+places[place][3]+rnd()*14),30,80);
 return {rank,look,sex:rnd()<.5?'Jantan':'Betina',hpG:gene(),atkG:gene(),gen:1,wild:places[place][0]}
}
const bonus=n=>5*n*(n+1)/2;
function newTrip(place,w,rnd=Math.random){
 const T={place,w,mode:'hunt',hearts:3,streak:0,fish:[],leaves:[.16,.46,.74].map((u,i)=>({x:w*(u+(rnd()-.5)*.1),y:[.66,.82,.68][i]+(rnd()-.5)*.05,r:.1+rnd()*.025})),
  net:{x:w/2,y:.8,v:0},dip:0,wait:.6,gap:0,events:[],caught:null};
 for(let i=0;i<3;i++)T.fish.push(spawnFish(T,rnd,true));
 return T
}
function spawnFish(T,rnd,inside){
 const data=wildFish(T.place,T.streak,rnd),roll=rnd(),kind=data.rank===0?(roll<.6?'calm':roll<.8?'shy':'hide'):roll<.3?'shy':roll<.62?'hide':'dash',left=rnd()<.5;
 const s={data,kind,x:inside?.12+rnd()*(T.w-.46):left?-.12:T.w+.12,y:TOP+rnd()*(LOW-TOP),a:left?0:PI,alert:0,bolt:0,scares:0,life:22+rnd()*14,under:null,rest:0,rush:2+rnd()*2,shiver:0,phase:rnd()*9,leaving:false};
 aimFish(T,s,rnd);return s
}
function aimFish(T,s,rnd){
 const leaf=s.kind==='hide'&&!s.toLeaf?T.leaves[Math.floor(rnd()*T.leaves.length)]:null;
 s.toLeaf=leaf;s.gx=leaf?leaf.x:.12+rnd()*(T.w-.46);s.gy=leaf?leaf.y:TOP+rnd()*(LOW-TOP)
}
const temper={calm:.9,shy:2,hide:1.25,dash:1.1};
function pondStep(T,dt,rnd=Math.random){
 T.wait=Math.max(0,T.wait-dt);
 if(T.dip){
  T.dip+=dt;
  if(!T.checked&&T.dip>.24){T.checked=true;scoopAt(T)}
  if(T.dip>.8)T.dip=0
 }
 if(T.mode!=='hunt')return;
 if(T.fish.length<3&&(T.gap-=dt)<=0){T.fish.push(spawnFish(T,rnd));T.gap=1.2+rnd()*1.5}
 const hard=1+Math.min(T.streak,12)*.06,n=T.net;
 for(const s of T.fish){
  s.phase+=dt*(s.bolt>0||s.dash>0?17:6);
  const dx=s.x-n.x,dy=(s.y-n.y)*1.8,dist=Math.hypot(dx,dy)||.001;
  if(!s.leaving&&(s.life-=dt)<=0){s.leaving=true;s.under=null}
  if(!s.under){
   // Speed frightens from afar; a net resting right above a fish worries it slowly.
   s.alert+=(clamp((n.v-.16)/.5,0,1.8)*clamp(1-dist/.62,0,1)*5+clamp(1-dist/.2,0,1)*.42)*temper[s.kind]*hard*dt
  }
  s.alert=Math.max(0,s.alert-dt*.24);
  if(s.alert>=1&&s.bolt<=0){s.alert=.5;s.bolt=.75;s.under=null;s.toLeaf=null;s.away=Math.atan2(dy/1.8,dx);if(++s.scares>=3)s.leaving=true}
  let speed=(.135+s.data.rank*.025)*hard,to;
  if(s.bolt>0){s.bolt-=dt;to=s.away;speed=.85*(.4+s.bolt);if(s.bolt<=0)aimFish(T,s,rnd)}
  else if(s.under){
   if((s.rest-=dt)<=0){s.under=null;aimFish(T,s,rnd)}
   continue
  }else if(s.shiver>0){if((s.shiver-=dt)<=0)s.dash=.5;speed=.02;to=s.a}
  else if(s.dash>0){s.dash-=dt;speed=.62;to=s.a}
  else{
   if(s.leaving){s.gx=s.x<T.w/2?-.3:T.w+.3;s.gy=s.y;speed*=1.7}
   else if(Math.hypot(s.gx-s.x,s.gy-s.y)<.035){
    if(s.toLeaf){s.under=s.toLeaf;s.rest=1.6+rnd()*2;continue}
    aimFish(T,s,rnd)
   }
   to=Math.atan2(s.gy-s.y,s.gx-s.x);
   if(s.kind==='dash'&&!s.leaving&&(s.rush-=dt)<=0){s.rush=2.4+rnd()*2;s.shiver=.45}
  }
  const turn=Math.atan2(sin(to-s.a),cos(to-s.a));s.a+=turn*Math.min(1,dt*(s.bolt>0?14:4));
  s.x+=cos(s.a)*speed*dt;s.y+=sin(s.a)*speed*dt*.7;
  if(!s.leaving){const edge=Math.max(T.w-.3,.5);if(s.x>edge&&s.entered){s.x=edge;s.dash=0}else if(s.x<=edge&&s.x>=.07)s.entered=true;if(s.x<.07&&s.entered){s.x=.07;s.dash=0}}
  s.y=clamp(s.y,TOP,LOW)
 }
 T.fish=T.fish.filter(s=>!(s.leaving&&(s.x<-.11||s.x>T.w+.11)))
}
const hoop=y=>.115+(y-TOP)*.13;
const offset=(T,s)=>{const r=hoop(T.net.y);return Math.hypot((s.x-T.net.x)/(r*.74),(s.y-T.net.y)/(r*.42))};
function startScoop(T){if(T.mode!=='hunt'||T.dip||T.wait>0)return false;T.dip=.001;T.checked=false;return true}
function scoopAt(T){
 const s=T.fish.filter(f=>!f.under).sort((a,b)=>offset(T,a)-offset(T,b))[0];
 if(s&&offset(T,s)<1){
  T.fish.splice(T.fish.indexOf(s),1);T.clean=offset(T,s)<.38;T.caught=s.data;T.mode='lift';T.streak++;
  if(T.clean){s.data.hpG=Math.min(100,s.data.hpG+4);s.data.atkG=Math.min(100,s.data.atkG+4)}
  T.events.push('catch')
 }else{
  T.hearts--;T.wait=.5;
  for(const f of T.fish)if(Math.hypot(f.x-T.net.x,(f.y-T.net.y)*1.8)<.45)f.alert+=.7;
  T.events.push('miss')
 }
}

// ---- Screens ----
function tripMenu(){
 if(!user.owned.length)return confirmFish(requested);
 if(user.trip.bucket.length)return sortView();
 const n=nets(),wait=n<NETS?' · Tambah 1 dalam '+minutes(user.trip.at+NET_MS-Date.now()):'';
 show('Eksplorasi','<p>Trip '+n+'/'+NETS+wait+'</p><section class="places">'+places.map(([name,need],i)=>{const shut=user.arena.rung<need;return '<button data-place="'+i+'" '+(shut?'disabled':'')+' style="background-image:linear-gradient(#0010143a,#001014d9),url(place/'+i+'.webp)"><b>'+name+'</b><em>'+(shut?'Menang '+need+' lawan dahulu':['Mudah','Sederhana','Mencabar','Ikan paling jarang'][i])+'</em></button>'}).join('')+'</section><button id="tripHelp">Cara memburu</button>');
 $('tripHelp').onclick=tripHelp;
 for(const b of $('inside').querySelectorAll('[data-place]'))b.onclick=()=>startTrip(+b.dataset.place)
}
function tripHelp(){
 show('Cara memburu','<p><b>Seret</b> di air untuk gerakkan tangguk. Gerak perlahan bila dekat ikan.</p><p>Tanda <b>!</b> bermaksud ikan mula takut. Berhenti sekejap supaya dia tenang.</p><p>Bila bayang ikan berada dalam gelung, tekan <b>Cedok</b>.</p><p>Ikan menyorok di bawah daun tidak boleh dicedok. Tunggu dia keluar. Ikan yang menggigil akan memecut.</p><p>Setiap tangkapan menambah bonus dan peluang ikan jarang. Kalau tersalah cedok 3 kali, trip tamat dan bonus hilang. Ikan dalam baldi tetap selamat.</p><button id="tripBack">Pilih tempat</button>');
 $('tripBack').onclick=tripMenu
}
function startTrip(i){
 if(user.arena.rung<places[i][1]||user.trip.bucket.length)return;
 if(!nets())return notify('Trip habis. Tunggu sekejap');
 loadShape();if(!netPic.src){netPic.src='place/net.webp';lilyPic.src='place/lily.webp'}
 user.trip.nets--;save();
 $('trip').style.backgroundImage='linear-gradient(#0018202e,transparent 30%,#00121a66),url(place/'+i+'.webp)';
 $('tripName').textContent=places[i][0];$('hub').hidden=true;$('trip').hidden=false;$('reveal').hidden=true;$('scoop').hidden=false;tripOn=true;
 if(panel.open)panel.close();
 trip=newTrip(i,pond.clientWidth/pond.clientHeight||2);trip.last=0;
 say('Seret perlahan untuk gerakkan tangguk',5);tripHud()
}
function say(text,time=1.6){$('tripTip').textContent=text;trip.tip=time}
function tripHud(){
 $('hearts').innerHTML=[0,1,2].map(i=>'<i class="'+(i<trip.hearts?'':'lost')+'"></i>').join('');
 $('hearts').setAttribute('aria-label',trip.hearts+' cubaan tinggal');
 $('nets').textContent='Baldi '+user.trip.bucket.length+' · Bonus '+bonus(trip.streak)
}
function endTrip(safe){
 if(!trip)return;
 const n=trip.streak,extra=safe?bonus(n):0;
 if(extra){user.coins+=extra;sfx('coin')}
 trip=null;tripOn=false;$('trip').hidden=true;save();mainMenu();
 if(user.trip.bucket.length)sortView(safe?'Bonus trip +'+extra+' syiling':'Terlepas 3 kali. Bonus hilang, ikan selamat');
 else notify(safe?'Pulang dengan baldi kosong':'Trip tamat. Cuba gerak lebih perlahan')
}
function reveal(){
 const T=trip,f=T.caught;if(!f)return;
 user.trip.bucket.push(f);T.caught=null;T.mode='show';save();tripHud();
 const full=user.trip.bucket.length>=BUCKET;
 $('scoop').hidden=true;$('tripTip').textContent='';
 $('reveal').innerHTML='<img alt="" src="fish/'+(f.look+1)+'.webp"><div><b class="r'+f.rank+'">'+ranks[f.rank]+'</b><h3>'+catalog[f.look]+'</h3><p>'+f.sex+' · Kekuatan '+strength(f)+(T.clean?'<br>Cedokan tepat! +4 kekuatan':'')+'<br>Bonus sekarang '+bonus(T.streak)+' syiling</p><button id="goOn" '+(full?'disabled':'')+'>'+(full?'Baldi penuh':'Teruskan')+'</button><button id="goBack">Pulang · +'+bonus(T.streak)+'</button></div>';
 $('reveal').className='glow'+f.rank;$('reveal').hidden=false;
 setTimeout(()=>sfx('found'+f.rank),480);
 $('goOn').onclick=()=>{if(trip!==T)return;$('reveal').hidden=true;$('scoop').hidden=false;T.mode='hunt';T.wait=.4;say(T.streak===1?'Makin banyak tangkap, makin jarang ikannya':'Ikan makin peka',2.4)};
 $('goBack').onclick=()=>endTrip(true)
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

// ---- Drawing ----
// Every shadow is the same betta outline, so only a glint hints at what it is.
const shape=document.createElement('canvas');shape.width=shape.height=260;
function loadShape(){
 if(shape.done)return;shape.done=true;
 const img=new Image,big=document.createElement('canvas');big.width=big.height=1000;
 img.onload=()=>{normalise(img,17,big.getContext('2d'));const c=shape.getContext('2d');c.drawImage(big,0,0,260,260);c.globalCompositeOperation='source-atop';c.fillStyle='#06222bd4';c.fillRect(0,0,260,260)};
 img.onerror=()=>shape.done=false;img.src='fish/18.webp'
}
function drawShadow(s,H,now){
 const size=H*(.08+s.data.rank*.007)*(.8+(s.y-TOP)*1.2),shake=s.shiver>0?sin(now/18)*2.5:0;
 if(!s.under){
  pc.save();pc.translate(s.x*H+shake,s.y*H);
  pc.save();pc.scale(1,.72);const m=pc.createRadialGradient(0,0,size*.3,0,0,size*2.3);m.addColorStop(0,'rgba(190,240,225,.5)');m.addColorStop(1,'rgba(190,240,225,0)');pc.fillStyle=m;pc.fillRect(-size*2.3,-size*2.3,size*4.6,size*4.6);pc.restore();
  // The outline faces left. Turn smoothly through a thin edge-on view when it changes direction.
  s.face=(s.face??(cos(s.a)<0?1:-1));s.face+=((cos(s.a)<0?1:-1)-s.face)*.16;
  const flip=Math.abs(s.face)<.15?.15*Math.sign(s.face||1):s.face,d=size*3,n=20,q=260/n;
  pc.scale(flip,1);pc.rotate(clamp(-sin(s.a),-.6,.6)*.5);pc.globalAlpha=1;
  for(let i=0;i<n;i++){const u=i/n,bend=Math.max(0,u-.3)**1.4*size*.6*sin(s.phase-u*3.4);pc.drawImage(shape,i*q,0,q+.6,260,-d/2+u*d,-d/2+bend,d/n+.6,d)}
  pc.restore()
 }
 if(s.under)return;
 if(s.data.rank>1){const q=(t*.9+s.phase*.03)%1;pc.globalAlpha=sin(q*PI)*.9;pc.fillStyle=s.data.rank>2?'#ffd766':'#e6c4ff';const gx=s.x*H+cos(q*9)*size*.5,gy=s.y*H-size*.2;pc.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?1.4:6;pc.lineTo(gx+cos(a)*r,gy+sin(a)*r)}pc.fill();pc.globalAlpha=1}
 if(s.alert>.3||s.bolt>0){pc.font='800 '+Math.round(H*.065)+'px system-ui';pc.textAlign='center';pc.lineWidth=4;pc.strokeStyle='#00161bd0';pc.fillStyle=s.alert>.7||s.bolt>0?'#ff7a5c':'#ffd766';const y=s.y*H-size*1.15;pc.strokeText('!',s.x*H,y);pc.fillText('!',s.x*H,y)}
}
function drawTrip(now){
 const T=trip;if(!T)return;
 const dt=T.last?Math.min(.05,(now-T.last)/1000):0;T.last=now;
 const W=pond.clientWidth,H=pond.clientHeight,k=Math.min(2,devicePixelRatio);if(!W||!H)return;
 if(pond.width!==Math.round(W*k)||pond.height!==Math.round(H*k)){pond.width=Math.round(W*k);pond.height=Math.round(H*k)}
 T.w=W/H;
 if(!panel.open){
  t+=dt;const n=T.net;
  const kx=(held.KeyD||held.ArrowRight||0)-(held.KeyA||held.ArrowLeft||0),ky=(held.KeyS||held.ArrowDown||0)-(held.KeyW||held.ArrowUp||0);
  if(kx||ky)moveNet(kx*dt*.45,ky*dt*.3);
  // Speed comes from how far the net really moved, smoothed over about a tenth of a second.
  if(dt){const v=Math.hypot(n.x-(n.px??n.x),(n.y-(n.py??n.y))*1.8)/dt;n.v+=(v-n.v)*Math.min(1,dt*10);n.px=n.x;n.py=n.y}
  pondStep(T,dt);
  for(const s of T.fish){if(s.alert>.35&&!s.rang){s.rang=1;sfx('alert')}else if(s.alert<.15)s.rang=0;if(s.bolt>0&&!s.fled){s.fled=1;sfx('flee')}else if(s.bolt<=0)s.fled=0}
  if(T.tip>0&&(T.tip-=dt)<=0)$('tripTip').textContent='';
  for(const e of T.events.splice(0)){
   if(e==='catch')sfx('lift');
   if(e==='miss'){sfx(T.hearts>0?'miss':'lose');tripHud();say(T.hearts>0?'Terlepas! Tinggal '+T.hearts+' cubaan':'Trip tamat!');T.over=T.hearts<=0?.9:0}
  }
  if(T.mode==='lift'&&!T.dip)reveal();
  if(T.hearts<=0){T.mode=T.mode==='hunt'?'over':T.mode;if((T.over-=dt)<=0)return endTrip(false)}
 }
 pc.setTransform(k,0,0,k,0,0);pc.clearRect(0,0,W,H);
 for(let i=0;i<26;i++){const y=H*(.55+.44*(i/26)),x=W*((i*.37+t*.006*(1+i%3))%1.1);pc.fillStyle='rgba(235,255,245,'+(.07+.06*sin(t*1.4+i*2))+')';pc.fillRect(x,y,W*(.03+.04*(i/26)),1.3)}
 for(const s of [...T.fish].sort((a,b)=>a.y-b.y))drawShadow(s,H,now);
 for(const l of T.leaves){
  const busy=T.fish.some(s=>s.under===l),d=l.r*H*2.1;
  pc.save();pc.translate(l.x*H+(busy?sin(t*9)*1.6:0),l.y*H);pc.scale(1,.55);pc.rotate(l.x*3+sin(t*.6+l.x)*.04);
  if(lilyPic.naturalWidth)pc.drawImage(lilyPic,-d/2,-d/2,d,d);pc.restore()
 }
 if(T.mode==='show')return;
 const n=T.net,r=hoop(n.y)*H,d=T.dip?Math.min(1,T.dip/.8):0,dive=d?(d<.3?d/.3:1-(d-.3)/.7):0,lift=T.mode==='lift'?clamp((d-.3)/.7,0,1):0,x=n.x*H,y=n.y*H-H*.05*(1-dive)-lift*H*.18+sin(t*2)*1.5;
 pc.fillStyle='#00100f3d';pc.beginPath();pc.ellipse(x,n.y*H+4,r*.95,r*.36,0,0,PI*2);pc.fill();
 if(T.mode==='lift'){pc.fillStyle='#03151ae0';pc.beginPath();pc.ellipse(x+sin(t*30)*3,y+r*.4,r*.5,r*.2,sin(t*24)*.3,0,PI*2);pc.fill()}
 if(netPic.naturalWidth){const m=r/.292;pc.drawImage(netPic,x-m*.3,y-m*.2,m,m)}
 const inside=T.mode==='hunt'&&!T.dip&&T.fish.some(s=>!s.under&&offset(T,s)<1);
 pc.lineWidth=inside?4.5:2;pc.strokeStyle=inside?'#ffd766':n.v>.35?'#ff9b86':'#e2f8efaa';pc.beginPath();pc.ellipse(x,y,r,r*.35,0,0,PI*2);pc.stroke();
 if(d>.15&&d<.9)for(let i=0;i<22;i++){const a=i*2.4,q=clamp((d-.15)/.7-.05*sin(i),0,1);pc.fillStyle='rgba(225,255,250,'+.8*(1-q)+')';pc.beginPath();pc.arc(x+cos(a)*r*(.9+q*.7),n.y*H+sin(a)*r*.3-q*(1-q)*H*(.3+.2*sin(i*7)),2.4,0,PI*2);pc.fill()}
}

// ---- Controls ----
const held={};
let grip=null;
function moveNet(dx,dy){const n=trip.net;if(trip.mode!=='hunt'||trip.dip)return;n.x=clamp(n.x+dx,.08,trip.w-.08);n.y=clamp(n.y+dy,TOP,LOW)}
const doScoop=()=>{if(trip&&!panel.open&&startScoop(trip))sfx('scoop')};
const area=$('water');
area.onpointerdown=e=>{if(!grip){grip=e;area.setPointerCapture(e.pointerId)}};
area.onpointermove=e=>{
 if(!grip||e.pointerId!==grip.pointerId||!trip||panel.open)return;
 const H=pond.clientHeight,turned=innerHeight>innerWidth,a=e.clientX-grip.clientX,b=e.clientY-grip.clientY;grip=e;
 moveNet((turned?b:a)*1.25/H,(turned?-a:b)*1.25/H)
};
area.onlostpointercapture=area.onpointercancel=()=>grip=null;
addEventListener('keydown',e=>{if(!tripOn||panel.open)return;held[e.code]=1;if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();doScoop()}});
addEventListener('keyup',e=>held[e.code]=0);addEventListener('blur',()=>{for(const c in held)held[c]=0});
$('scoop').onpointerdown=e=>{e.preventDefault();doScoop()};
$('scoop').onclick=e=>{if(e.detail===0)doScoop()};
$('goHome').onclick=()=>{if(trip&&trip.hearts>0&&trip.mode!=='lift')endTrip(true)};
