// Paya Ketapang: a sampan on a wide swamp, seen from its seat. A trial: only loaded for the owner (owner.js), nothing caught here is kept.
// T.x, T.y is the boat, T.a where its bow points; one unit is about two metres, as in the sawah. Rules first (newPaya, payaStep, payaScoop), then drawing.
// The land is circles joined together, inside an oval shore. work/paya/peta.py draws the same map for the owner.
const PW=48,PH=30,PAYA_TIME=420,PAYA_SCOOPS=20,ROW_SLOW=.42,ROW_FAST=.95,PORT_R=1.35,HULL=.45,PAYA_BAIT=3;
const payaLand=[[24,14.6,2.9],[26.2,15.8,2.2],[22,16,1.9],[12.2,19.2,1.5],[14.2,18.2,1.2],[16.2,24.3,1.5],[17.8,23.6,1.1],[9.6,9.2,1.3],[13.6,7,1.15],[13.9,11.6,1.2],[17.6,8.8,1.3],[9.9,13.6,.9],[17.2,5,.8],[31.2,23.6,1.1],[35.8,21.2,.9],[30.6,5.6,1.5],[32.8,5,1.4],[35.2,5.6,1.3],[32.2,9.8,1.4],[34.6,10,1.4],[37,9.2,1.2],[38.6,13.8,1.3]];
// name, x, y, radius, chance of purple bubbles, share of Rare under white ones, chance of a rival otter
const payaZones=[['Jeti',6,23.2,4.2,.02,.05,0],['Akar Ketapang',13.4,9.6,6,.09,.38,.1],['Kolam Teratai',34.6,23.6,6,.08,.2,.15],['Lorong Nipah',34,7.6,6.4,.12,.25,.6],['Sarang Buaya',24.2,15,5.6,.24,.35,0],['Lubuk Hitam',43.2,15.8,4,.2,.4,0]];
// Every Legendary has a place of its own, the Mythic too. Scooping there may raise it at any time; a gold (red) bubble there makes it far likelier.
const payaPorts=[['Gerbang Akar',20,6.25,'arch',2.7],['Perahu Karam',28.25,25.25,'wreck',1.5],['Teratai Biru',37.5,24.6,'blue',1.05],['Rumah Usang',40.6,5.6,'house',3.1],['Sarang Telur',24.1,19.6,'nest',1.1],['Lubuk Hitam',43.4,15,'',0,1]].map(([name,x,y,pic,size,myth],id)=>({id,name,x,y,pic,size,myth:!!myth}));
const portOdds=[[.01,.1,150],[.001,.01,1000]]; // each scoop, each scoop on its bubble, sure at this scoop. [Legendary, Mythic]
function payaSd(x,y){ // how far from land; below 0 = on land
 let d=99;for(const [a,b,r] of payaLand){const q=Math.hypot(x-a,y-b)-r;if(q<d)d=q}
 const s=(1-((Math.abs(x-PW/2)/22.4)**3.2+(Math.abs(y-PH/2)/13.5)**3.2)**(1/3.2))*16.8;
 return Math.min(d,s)+.17*sin(x*1.9+sin(y*1.3)*1.4)*sin(y*1.7+1)
}
const payaZone=(x,y)=>payaZones.map(z=>[hop(x,y,z[1],z[2])-z[3],z]).filter(z=>z[0]<0).sort((a,b)=>a[0]-b[0])[0]?.[1];
const payaPort=(x,y)=>payaPorts.find(p=>hop(x,y,p.x,p.y)<PORT_R);
// Everything that stands still, made once and always the same, so that players learn the map.
let payaWorld=null;
function makePaya(){
 let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647,all=[],far=(x,y,d)=>!all.some(o=>o.x>x-d&&o.x<x+d&&hop(o.x,o.y,x,y)<d);
 const add=(pic,x,y,size,k={})=>all.push({pic,x,y,size,sway:r()*9,flip:r()<.5,...k});
 add('giant',24.2,14.6,8.6);
 for(let i=0;i<9000;i++){const x=r()*(PW+8)-4,y=r()*(PH+8)-4,d=payaSd(x,y);if(d>-.45||d<-4||hop(x,y,24.2,14.6)<2.4)continue;
  const ne=x>28.5&&y<12.6,sm=d>-1.2;if(!far(x,y,sm?.95:1.25))continue;if(hop(x,y,3.4,23.2)<1.6)continue;
  add(ne?(r()<.85?'nipah1':'tree2'):r()<.62?'tree'+(1+Math.floor(r()*2)):'tree3',x,y,ne?2+r()*.8:2.9+r()*1.5)}
 for(let i=0;i<9000;i++){const x=r()*PW,y=r()*PH,d=payaSd(x,y);if(d<-.18||d>.12||all.some(o=>o.edge&&hop(o.x,o.y,x,y)<.46))continue;if(hop(x,y,4.4,23.2)<1)continue;all.push({pic:r()<.42?'reed':'bank'+(1+Math.floor(r()*4)),x,y,size:.75+r()*.35,sway:r()*9,flip:r()<.5,edge:1})}
 for(let i=0;i<900;i++){const x=28.6+r()*12.4,y=18.6+r()*9.2;if(payaSd(x,y)<.4||((x-34.8)/6)**2+((y-23.4)/4.4)**2>1||Math.abs(y-23.4-1.5*sin(x*.7))<.8||all.some(o=>o.flat&&hop(o.x,o.y,x,y)<.5))continue;add(r()<.2?'lotus':'pads',x,y,.55+r()*.25,{flat:1})}
 for(let i=0;i<60;i++){const x=r()*PW,y=r()*PH,d=payaSd(x,y);if(d<.35||d>1.1||payaZone(x,y)?.[0]==='Jeti'||payaPort(x,y))continue;add('snag',x,y,.8+r()*.6)}
 for(const p of payaPorts)if(p.pic)add(p.pic,p.x,p.y,p.size,{port:p,flip:false,sway:0});
 add('jetty',3.9,22.6,1.5,{flip:false,sway:0});return payaWorld=all
}
// ---- Rules ----
function newPaya(rnd=Math.random,sky=skyNow()){
 const T=newTrip(1,rnd);
 return Object.assign(T,{fp:true,paya:true,sky,time:PAYA_TIME,scoops:PAYA_SCOOPS,x:6,y:23.6,a:-.25,spin:0,v:0,noise:0,side:1,fish:[],bubbles:[],tufts:[],banks:[],clods:[],pools:[],far:[],pail:[],bait:PAYA_BAIT,luck:0,next:5,tries:window.payaTries??={},
  crocs:[[20.4,12.4],[28.6,18.6]].map(([x,y])=>({x,y,hx:x,hy:y,a:0,state:'roam',t:0,up:0,cool:0,tx:x,ty:y})),
  king:null,kingDue:PAYA_TIME-25-rnd()*25,otter:null,lizard:null,lizDue:45+rnd()*30,white:rnd()<.04?{x:42.6,y:17.4,t:0}:null})
}
const croccy=T=>T.crocs.find(c=>c.state==='stare'),hunted=T=>T.crocs.some(c=>c.state==='hunt'||c.state==='stare');
function payaGlide(o,to,s){ // swim round the land
 for(const k of [0,.5,-.5,1,-1,1.6,-1.6]){const x=o.x+cos(to+k)*s,y=o.y+sin(to+k)*s;if(payaSd(x,y)>.12){o.x=x;o.y=y;o.a=to+k;return true}}return false
}
function payaBubble(T,rnd,kind=-1,x,y){
 if(x===undefined)for(let i=0;i<80;i++){const a=T.a+(rnd()-.5)*2,d=2+rnd()*2.8;x=T.x+cos(a)*d;y=T.y+sin(a)*d;if(payaSd(x,y)>.5&&!payaPort(x,y)&&!T.fish.some(f=>hop(f.x,f.y,x,y)<.8))break;x=undefined}
 if(x===undefined)return null;const z=payaZone(x,y);if(kind<0)kind=rnd()<(z?.[4]??.05)?1:0;
 const life=[17,14,12,12][kind],f={x,y,kind,life,full:life,fear:0,seed:rnd()*9,rare:z?.[5]??.12};T.fish.push(f);T.events.push(['bubble',f]);
 if(!T.otter&&kind<2&&rnd()<(z?.[6]??.05)){const a=rnd()*2*PI,o={x:x+cos(a)*3.2,y:y+sin(a)*3.2,a:0,to:f,t:0};if(payaSd(o.x,o.y)>.3){T.otter=o;T.events.push(['pOtter'])}}
 return f
}
function payaStep(T,dt,input,rnd=Math.random){
 if(T.mode==='croc'){T.bite+=dt;T.v*=.9;if(T.bite>2){T.mode='walk';T.events.push(['pFree'])}}
 rainStep(T,dt,rnd);
 const c0=croccy(T);
 if(T.mode==='walk'){
  T.time=Math.max(0,T.time-dt);
  const ring=CALM/RUN,m=Math.min(1,Math.abs(input.y)),fwd=input.y<0;let want=m<.12?0:m<ring||T.slow?Math.min(1,m/ring)*ROW_SLOW:ROW_SLOW+(m-ring)/(1-ring)*(ROW_FAST-ROW_SLOW);if(!fwd)want=-Math.min(want,.36);
  // The boat turns and stops slowly, like a boat.
  T.spin+=(input.x*Math.abs(input.x)*1.15-T.spin)*Math.min(1,dt*2.6);T.a+=T.spin*dt+(T.turn||0)*.75;T.turn=0;
  T.v+=(want-T.v)*Math.min(1,dt*(want?1.5:c0?3:.75));T.push=Math.hypot(input.x,input.y)>.12;
  const nx=T.x+cos(T.a)*T.v*dt,ny=T.y+sin(T.a)*T.v*dt;
  if(payaSd(nx,ny)>HULL||payaSd(nx,ny)>payaSd(T.x,T.y)){T.x=nx;T.y=ny}
  else{const e=.1,gx=payaSd(T.x+e,T.y)-payaSd(T.x-e,T.y),gy=payaSd(T.x,T.y+e)-payaSd(T.x,T.y-e),l=Math.hypot(gx,gy)||1,ux=gx/l,uy=gy/l,k=(cos(T.a)*ux+sin(T.a)*uy)*T.v*dt,ax=nx-ux*(k-.004),ay=ny-uy*(k-.004);
   if(Math.abs(T.v)>.55&&!(T.bump>0)){T.bump=1.2;T.noise=Math.min(1,T.noise+.18);T.shake=1;T.events.push(['pBump'])}T.v*=1-dt*1.6;if(payaSd(ax,ay)>HULL-.12){T.x=ax;T.y=ay}}
  T.bump=(T.bump||0)-dt;
  const was=Math.floor(T.step);T.step+=(Math.abs(want)>.05?.35+Math.abs(want)*.95:0)*dt+Math.abs(T.spin)*dt*.3;
  if(Math.floor(T.step)!==was){const fast=want>ROW_SLOW*1.08;T.side=T.spin>.12?-1:T.spin<-.12?1:-T.side;T.stroke=1;T.noise=Math.min(1,T.noise+(fast?.095:.006));const q={x:T.x+cos(T.a)*.5-sin(T.a)*T.side*.55,y:T.y+sin(T.a)*.5+cos(T.a)*T.side*.55};T.rings.push({...q,t:0,big:fast});T.events.push(['pRow',fast])}
  T.stroke=Math.max(0,(T.stroke||0)-dt*1.5);T.noise=Math.max(0,T.noise-dt*.034);
  // Bubbles
  if((T.next-=dt)<0){T.next=7+rnd()*7;if(!c0&&T.fish.length<3)payaBubble(T,rnd)}
  const p=spotOf(T),port=payaPorts.find(q=>hop(q.x,q.y,T.x,T.y)<3.4);
  if(port&&(T.gold=(T.gold??6)-dt)<0){T.gold=11+rnd()*9;if(rnd()<.24&&!T.fish.some(f=>f.kind>1)){const a=Math.atan2(T.y-port.y,T.x-port.x)+(rnd()-.5);payaBubble(T,rnd,port.myth?3:2,port.x+cos(a)*.7,port.y+sin(a)*.7)}}
  for(const f of T.fish){f.life-=dt;const d=hop(f.x,f.y,T.x,T.y);f.fear=clamp(f.fear+(clamp((T.v-ROW_SLOW*1.1)/.4,0,1)*clamp(1-d/2.4,0,1)*2.2-.15)*dt,0,1);if(f.fear>=1){f.gone=1;T.events.push(['dart',f])}else if(f.life<=0){f.gone=1;if(f.kind)T.events.push(['late',f])}}
  T.fish=T.fish.filter(f=>!f.gone);
  // The otter wants the same fish.
  const o=T.otter;if(o){o.t+=dt;if(!T.fish.includes(o.to)){o.out=(o.out||0)+dt;payaGlide(o,o.a,.5*dt);if(o.out>2.2)T.otter=null}else{payaGlide(o,Math.atan2(o.to.y-o.y,o.to.x-o.x),.36*dt);if(hop(o.x,o.y,o.to.x,o.to.y)<.14){T.fish=T.fish.filter(f=>f!==o.to);o.won=1;T.events.push(['pSnatch'])}}}
  // The kingfisher shows a good place.
  if(T.time<T.kingDue&&!T.king){T.kingDue=T.time-55-rnd()*30;for(let i=0;i<60;i++){const a=rnd()*2*PI,d=4+rnd()*4,x=T.x+cos(a)*d,y=T.y+sin(a)*d;if(x<1||y<1||x>PW-1||y>PH-1||payaSd(x,y)<.7||payaPort(x,y))continue;const f=payaBubble(T,rnd,rnd()<.25?1:0,x,y);f.life=f.full=34;f.rare=1;f.king=1;T.king={x,y,f,t:0};T.events.push(['pKing']);break}}
  if(T.king&&((T.king.t+=dt)>34||!T.fish.includes(T.king.f)))T.king=null;
  // The lizard smells the bucket.
  if(T.pail.length&&!T.lizard&&!hunted(T)&&(T.lizDue-=dt)<0){T.lizDue=55+rnd()*40;for(let i=0;i<40;i++){const a=T.a+(rnd()-.5)*1,d=4+rnd(),x=T.x+cos(a)*d,y=T.y+sin(a)*d;if(payaSd(x,y)>.4){T.lizard={x,y,a:0,hp:2,t:0};T.events.push(['pLizard']);break}}}
  const l=T.lizard;if(l){l.t+=dt;const to=Math.atan2(T.y-l.y,T.x-l.x);if(l.away){payaGlide(l,to+PI,1.1*dt);if((l.away+=dt)>2.5)T.lizard=null}else{payaGlide(l,to,.47*dt);if(hop(l.x,l.y,T.x,T.y)<.75){const f=T.pail.splice(Math.floor(rnd()*T.pail.length),1)[0];l.away=.01;l.has=f;T.events.push(['pStolen',f])}else if(l.t>22)l.away=.01}}
  // Raja putih: who sits still under its eyes is blessed.
  const w=T.white;if(w&&!w.done&&hop(w.x,w.y,T.x,T.y)<4.2){if(!w.t)T.events.push(['pWhite']);w.t+=dt;if(w.t>1.6&&(T.push||T.v>.2)){w.done=1;T.events.push(['pWhiteGone'])}else if(w.t>5){w.done=1;T.luck=5;T.events.push(['pBless'])}}
  if(w?.done)w.out=(w.out||0)+dt
 }
 if(T.mode==='walk'||T.mode==='dip')crocStep(T,dt,rnd);
 if(T.mode==='dip'){T.v*=1-dt*2.5;T.x+=payaSd(T.x+cos(T.a)*T.v*dt,T.y+sin(T.a)*T.v*dt)>HULL?cos(T.a)*T.v*dt:0;T.dip+=dt;if(!T.checked&&T.dip>=.36){T.checked=true;payaScoop(T,rnd)}if(T.dip>=1&&T.mode==='dip')T.mode='basket'}
 for(const [k,n] of [['mud',4],['rings',1.5],['used',14]])T[k]=T[k].filter(o=>(o.t+=dt)<n)
}
const WARN=1.5,LOOK=2.6;
function crocStep(T,dt,rnd){
 const safe=hop(T.x,T.y,6,23.2)<4.2&&!T.test;
 for(const c of T.crocs){
  const d=hop(c.x,c.y,T.x,T.y);c.t+=dt;c.cool=Math.max(0,c.cool-dt);let up=0;
  if(c.state==='roam'){
   if(hop(c.x,c.y,c.tx,c.ty)<.4||c.t>14){c.t=0;for(let i=0;i<20;i++){const a=rnd()*2*PI,r=rnd()*4.5;c.tx=c.hx+cos(a)*r;c.ty=c.hy+sin(a)*r;if(payaSd(c.tx,c.ty)>.5)break}}
   payaGlide(c,Math.atan2(c.ty-c.y,c.tx-c.x),.22*dt);up=(c.t%7)<3.4?1:0;
   if(!safe&&!c.cool&&!T.crocs.some(o=>o!==c&&(o.state==='hunt'||o.state==='stare'))&&(T.noise>.42&&d<3+T.noise*16||d<3.6&&T.noise>.1)){c.state='hunt';c.t=0;c.calm=0;T.events.push(['pHunt'])}
  }else if(c.state==='hunt'){
   payaGlide(c,Math.atan2(T.y-c.y,T.x-c.x),(d>5?1.1:.62)*dt);up=1;c.calm=T.noise<.16?(c.calm||0)+dt:0;
   if(safe||c.calm>7||c.t>40){c.state='roam';c.cool=18;T.events.push(['pLost'])}
   else if(d<2.15&&T.mode==='walk'){c.state='stare';c.t=0;c.sin=0;T.events.push(['pWarn'])}
  }else if(c.state==='stare'){
   up=1;if(T.mode==='walk'&&c.t<1.1){const to=Math.atan2(c.y-T.y,c.x-T.x);T.a+=Math.atan2(sin(to-T.a),cos(to-T.a))*Math.min(1,dt*5)}
   if(c.t>WARN&&!c.eye){c.eye=1;T.events.push(['pLook'])}
   if(c.t>WARN+.25&&c.t<WARN+LOOK){if(T.push||T.v>.3||T.mode==='dip')c.sin+=dt;if(c.sin>.28){payaBite(T,c,rnd);return}}
   if(c.t>WARN+LOOK){Object.assign(c,{state:'roam',cool:40,eye:0,t:0});T.noise=Math.min(T.noise,.1);T.events.push(['pGone'])}
  }else if(c.state==='eat'){payaGlide(c,Math.atan2(c.ty-c.y,c.tx-c.x),hop(c.x,c.y,c.tx,c.ty)>.2?1*dt:0);up=1;if(c.t>11){c.state='roam';c.cool=30;c.t=0}}
  c.up+=(up-c.up)*Math.min(1,dt*3)
 }
}
function payaBite(T,c,rnd){T.mode='croc';T.bite=0;T.v=0;T.time=Math.max(0,T.time-10);Object.assign(c,{state:'roam',cool:50,eye:0,t:0,up:0});T.noise=0;T.lostFish=T.pail.length?T.pail.splice(Math.floor(rnd()*T.pail.length),1)[0]:null;T.events.push(['pBite'])}
function payaThrow(T){ // bait: the crocodile goes there instead
 if(T.mode!=='walk'||T.bait<1)return false;const c=T.crocs.filter(c=>c.state==='hunt'||c.state==='stare').sort((a,b)=>hop(a.x,a.y,T.x,T.y)-hop(b.x,b.y,T.x,T.y))[0];if(!c)return false;
 T.bait--;let x,y;for(let i=0;i<30;i++){const a=T.a+(i%2?1:-1)*(1.1+Math.random()*.7),d=2.6+Math.random();x=T.x+cos(a)*d;y=T.y+sin(a)*d;if(payaSd(x,y)>.3)break}
 Object.assign(c,{state:'eat',t:0,tx:x,ty:y,eye:0});T.thrown={x,y,t:0,sx:T.x,sy:T.y};T.noise*=.3;T.events.push(['pBait']);return true
}
const payaFish=(rank,rnd,extra)=>({rank,sex:rnd()<.5?'Jantan':'Betina',hpG:50,atkG:50,look:0,...extra});
function payaScoop(T,rnd){
 T.slow=false;const p=spotOf(T),f=T.fish.filter(o=>hop(o.x,o.y,p.x,p.y)<.36).sort((a,b)=>b.kind-a.kind)[0],port=payaPort(p.x,p.y);T.used.push({...p,t:0});T.noise=Math.min(1,T.noise+(port?.2:.12));
 if(f)T.fish=T.fish.filter(o=>o!==f);
 if(port){
  const o=portOdds[port.myth?1:0],n=T.tries[port.id]=(T.tries[port.id]||0)+1,odds=Math.min(1,(f?.kind===(port.myth?3:2)?o[1]:o[0])*(T.luck>0?5:1));T.luck=Math.max(0,T.luck-1);
  if(window.payaSure||n>=o[2]||rnd()<odds){T.tries[port.id]=0;window.payaSure=false;return fillBasket(T,'fish',payaFish(port.myth?4:3,rnd,{port}),rnd)}
  T.portNews=port
 }
 if(f&&f.kind<2){const gas=!f.king&&!f.kind&&rnd()<.55;return fillBasket(T,gas?'trash':'fish',gas?null:payaFish(f.kind?2:rnd()<f.rare?1:rnd()<.55?5:0,rnd),rnd)}
 const r=pick([73,20,7],rnd);fillBasket(T,['trash','useful','fish'][r],r===2?payaFish(rnd()<.12?1:rnd()<.5?5:0,rnd):null,rnd);if(T.basket.gift)T.basket.gift=['coins',20]
}

// ---- Screens ----
function payaTrip(){
 loadArt(['sawah','pano','hands','bank1','bank2','bank3','bank4','foam','splash','coin','tuft1','tuft2','tuft3',...covers,...litter]);payaArt();payaWorld||makePaya();
 $('tripName').textContent='Paya Ketapang';$('hub').hidden=true;$('trip').hidden=false;$('reveal').hidden=true;$('sweepAll').hidden=true;$('scoop').hidden=false;$('slow').hidden=$('hurry').hidden=true;tripOn=true;
 if(panel.open)panel.close();clearTimeout(timer);$('notice').textContent='';stick=null;trip=newPaya();trip.last=0;petiHud();rainSound(trip.sky?.wet);
 say('Seret kiri untuk mendayung. Dayung laju buat bising!',6);tripHud()
}
function payaEnd(why=''){
 const T=trip,n=T.pail.length,by=[4,3,2,1,5,0].map(r=>[r,T.pail.filter(f=>f.rank===r).length]).filter(v=>v[1]);
 trip=null;stick=null;tripOn=false;rainSound('');payaButtons(null);$('trip').classList.remove('peril');$('trip').hidden=true;mainMenu();
 show('Balik ke jeti','<p>'+(why?why+' ':'')+(n?'Dapat '+n+' ikan: '+by.map(([r,k])=>'<b class="r'+r+'">'+k+' '+ranks[r]+'</b>').join(', ')+'.':'Baldi kosong.')+'</p><p class="fine">Ini percubaan. Ikan tak masuk akaun, dan trip awak tak berkurang.</p><button id="pyAgain" class="gold">Main lagi</button><button id="pyOk">Siap</button>');
 $('pyAgain').onclick=payaTrip;$('pyOk').onclick=()=>panel.close()
}
function payaReveal(){
 const T=trip,f=T.basket.fish;T.pail.push(f);T.got.fish++;T.mode='show';tripHud();$('sweepAll').hidden=true;$('tripTip').textContent='';
 $('reveal').innerHTML='<img alt="" src="fish/'+(BABY+1)+'.webp"><div><b class="r'+f.rank+'">'+ranks[f.rank]+'</b><h3>'+(f.port?'Ikan '+f.port.name:'Anak ikan rahsia')+'</h3><p>'+(f.port?'Ikan khas port ini! Nama dia belum diberi.':f.sex)+'<br>Baldi '+T.pail.length+' · Sodokan tinggal '+T.scoops+'</p><button id="goOn">'+(T.scoops<1?'Pulang':'Teruskan')+'</button></div>';
 $('reveal').className='glow'+f.rank;$('reveal').hidden=false;setTimeout(()=>sfx('found'+f.rank),480);$('goOn').onclick=()=>{if(trip===T&&T.mode==='show')nextScoop()}
}
function payaEvent([name,x]){
 const T=trip,no=()=>{if(T.pail.length)return ''};
 if(name==='pRow')sfx(x?'wadeFast':'wade');
 if(name==='pBump'){sfx('hit');say('Terlanggar! Bunyi kuat',1.6)}
 if(name==='pHunt'){sfx('beware');say('Katak senyap… ada buaya datang!',3)}
 if(name==='pLost')say('Buaya dah hilang jejak',2);
 if(name==='pWarn'){sfx('danger');$('tripTip').textContent='';T.slow=false;stick=look=null}
 if(name==='pLook')sfx('stare');
 if(name==='pGone')say('Fuh… dia pergi',2);
 if(name==='pBite'){sfx('bitten');$('scoop').hidden=true;$('tripTip').textContent='';stick=look=null}
 if(name==='pFree'){$('scoop').hidden=false;tripHud();if(T.scoops<1||T.time<=0)payaEnd()}
 if(name==='pBait'){sfx('splash');say('Buaya kejar umpan! Cepat pergi',2.5)}
 if(name==='pOtter')say('Memerang nak sambar ikan tu! Cepat!',2.4);
 if(name==='pSnatch'){sfx('miss');say('Alamak, memerang dapat dulu',2)}
 if(name==='pKing'){sfx('sign1');say('Raja udang! Ikut dia, ada ikan bagus',4)}
 if(name==='pLizard'){sfx('snake');say('BIAWAK nak curi ikan! Tekan dia 2 kali',4)}
 if(name==='pStolen'){sfx('bitten');say('Biawak curi seekor ikan '+ranks[x.rank]+'!',2.6);tripHud()}
 if(name==='pShoo'){sfx(x.hp>0?'hit':'flee');if(x.hp<=0)say('Padan muka! Biawak lari',1.8)}
 if(name==='pWhite'){sfx('found2');say('BUAYA PUTIH… duduk diam, jangan dayung',4)}
 if(name==='pBless'){sfx('found4');say('Buaya Putih merestui awak! Peluang port 5x ganda untuk 5 sodokan',5)}
 if(name==='pWhiteGone')say('Buaya Putih menyelam pergi',2.5);
}
// The bait button, and the noise of the boat.
let payaBtn=null,payaRow=null;
function payaButtons(T){
 if(!payaBtn){
  payaBtn=document.createElement('button');payaBtn.style.cssText='position:absolute;right:calc(max(3%,var(--sr) + 8px) + 14px);bottom:122px;width:66px;height:66px;padding:0;border-radius:50%;border:3px solid #ffdc89;background:#7a3b14;color:#fff2cf;font:800 13px/1.1 Nunito,system-ui;z-index:1;touch-action:none';
  payaBtn.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(trip?.paya&&!panel.open&&!payaThrow(trip)&&trip.mode==='walk'){sfx('no');say(trip.bait?'Simpan umpan sampai buaya datang':'Umpan dah habis',1.8)}};
  $('trip').insertBefore(payaBtn,$('reveal'));
  payaRow=document.createElement('div');payaRow.style.cssText='position:absolute;left:3%;top:62px;display:flex;flex-wrap:wrap;gap:6px;z-index:1;max-width:46%';
  for(const [n,f] of [['Buaya',T=>{T.test=1;const c=T.crocs[0];T.noise=.6;c.state='hunt';c.t=0;c.cool=0;for(let i=0;i<60;i++){const a=T.a+(Math.random()-.5),d=3.5;c.x=T.x+cos(a)*d;c.y=T.y+sin(a)*d;if(payaSd(c.x,c.y)>.3)break}T.events.push(['pHunt'])}],['Biawak',T=>{if(!T.pail.length)T.pail.push(payaFish(0,Math.random));T.lizDue=0}],['Memerang',T=>{const f=payaBubble(T,Math.random,1);if(f&&!T.otter){T.otter={x:f.x+1.6,y:f.y+1.6,a:0,to:f,t:0};T.events.push(['pOtter'])}}],['Raja udang',T=>{T.king=null;T.kingDue=T.time}],['Buaya Putih',T=>{T.white={x:T.x+cos(T.a)*3,y:T.y+sin(T.a)*3,t:0}}],['Port pasti dapat',()=>{window.payaSure=true;notify('Sodok seterusnya di mana-mana port pasti dapat')}],['Pergi port',T=>{T.at=((T.at??-1)+1)%6;const p=payaPorts[T.at];for(let i=0;i<40;i++){const a=i*.7,x=p.x+cos(a)*2.4,y=p.y+sin(a)*2.4;if(payaSd(x,y)>.6){T.x=x;T.y=y;T.a=Math.atan2(p.y-y,p.x-x);T.v=0;break}}say(p.name,2)}]]){const e=document.createElement('button');e.textContent=n;e.style.cssText='height:28px;padding:0 9px;border:1px dashed #ffdc89;border-radius:14px;background:#04191e99;color:#ffe1a4;font:700 11px system-ui';e.onclick=()=>{if(trip?.paya&&trip.mode==='walk'){f(trip);payaRow.firstChild.click()}};payaRow.append(e)}
  {const e=document.createElement('button'),show=on=>{for(const b of payaRow.children)if(b!==e)b.hidden=!on};e.textContent='UJI';e.style.cssText='height:28px;padding:0 12px;border:1px dashed #ffdc89;border-radius:14px;background:#04191ecc;color:#ffe1a4;font:800 11px system-ui';let on=false;e.onclick=()=>show(on=!on);payaRow.prepend(e);show(false)}
  $('trip').insertBefore(payaRow,$('reveal'))
 }
 const on=!!T&&T.mode==='walk';payaBtn.hidden=!on;payaRow.style.display=on&&!croccy(T)?'flex':'none';if(!on)return;
 const w='Umpan '+T.bait;if(payaBtn.textContent!==w)payaBtn.textContent=w;const hot=T.bait>0&&hunted(T);payaBtn.style.boxShadow=hot?'0 0 0 6px #ffe16b88,0 0 22px #ffe16b':'';payaBtn.style.opacity=T.bait?1:.45
}
// A touch on the lizard chases it off.
$('water').addEventListener('pointerdown',e=>{const T=trip,l=T?.lizard;if(!T?.paya||!l||l.away||!l.at||T.mode!=='walk')return;const p=spot(e);if(Math.hypot(p.x-l.at[0],p.y-l.at[1])<Math.max(46,l.at[2])){l.hp--;if(l.hp<=0)l.away=.01;l.x+=cos(T.a)*.5;l.y+=sin(T.a)*.5;T.events.push(['pShoo',l]);e.stopImmediatePropagation()}},true);

// ---- Pictures: stand-ins until the artwork is here. Each is one name in PA. ----
const PA={};
function payaArt(){
 if(PA.giant)return;let s=5;const r=()=>(s=(s*48271)%2147483647)/2147483647,put=(n,w,h,b)=>{const i=new Image;i.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+b+'</svg>');PA[n]=i};
 const leafs=(cx,cy,rx,ry,n,cols)=>{let o='';for(let i=0;i<n;i++){const a=r()*7,d=Math.sqrt(r()),x=cx+cos(a)*rx*d,y=cy+sin(a)*ry*d,c=cols[Math.min(cols.length-1,Math.floor((1-(y-cy+ry)/(2*ry))*cols.length*.9+r()*1.2))];o+='<ellipse cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" rx="'+(17+r()*13).toFixed(0)+'" ry="'+(8+r()*6).toFixed(0)+'" fill="'+c+'" transform="rotate('+(r()*70-35).toFixed(0)+' '+x.toFixed(0)+' '+y.toFixed(0)+')"/>'}return o};
 const roots=(x,y,w,n,t)=>{let o='';for(let i=0;i<n;i++){const u=(i/(n-1)*2-1),e=x+u*w;o+='<path d="M'+(x+u*t)+' '+(y-110-r()*40)+'Q'+(x+u*w*.75)+' '+(y-105)+' '+e.toFixed(0)+' '+y+'" fill="none" stroke="'+(i%2?'#4a3420':'#5f452b')+'" stroke-width="'+(9+r()*7).toFixed(0)+'" stroke-linecap="round"/>'}return o};
 const G=['#1c3016','#2a4a1f','#3b6428','#527f33'],K=['#26371a','#3f5a22','#5f7a2b','#8f8a34','#b5622a','#a83c22'];
 const tree=(n,cols,red)=>{const W=520,H=760,x=260;let o='<path d="M'+(x-20)+' '+(H-90)+'Q'+(x-8)+' 430 '+(x-10)+' 160L'+(x+12)+' 160Q'+(x+14)+' 430 '+(x+24)+' '+(H-90)+'Z" fill="#54402a"/><path d="M'+(x+4)+' 160Q'+(x+10)+' 430 '+(x+24)+' '+(H-90)+'L'+(x+6)+' '+(H-90)+'Z" fill="#3a2b1b"/>'+roots(x,H,120,7,14);[[560-90,150],[400-70,205],[270-60,190],[130,130]].forEach(([y,w],i)=>{o+='<path d="M'+x+' '+(y+46)+'L'+(x-w*.8)+' '+y+'M'+x+' '+(y+46)+'L'+(x+w*.8)+' '+y+'" stroke="#473420" stroke-width="9"/>'+leafs(x,y,w,48,64,cols)});put(n,W,H,o)};
 tree('tree1',K);tree('tree2',G);tree('tree3',[...G.slice(1),'#6d8a35','#a5562a']);
 {const W=1200,H=1150,x=600;let o='<path d="M500 1060Q560 760 540 420L660 420Q650 760 715 1060Z" fill="#4c3925"/><path d="M620 420Q640 760 715 1060L640 1060Q610 760 600 420Z" fill="#32251a"/>'+roots(x,H-20,330,13,70);for(const [y,w] of [[620,430],[470,520],[320,470],[180,330]])o+='<path d="M600 '+(y+80)+'L'+(600-w*.8)+' '+y+'M600 '+(y+80)+'L'+(600+w*.8)+' '+y+'" stroke="#3e2d1c" stroke-width="22"/>'+leafs(x,y,w,92,190,K);for(let i=0;i<16;i++){const a=130+r()*940,b=520+r()*150;o+='<path d="M'+a.toFixed(0)+' '+b.toFixed(0)+'q'+(r()*20-10).toFixed(0)+' 120 0 '+(180+r()*190).toFixed(0)+'" stroke="#4b4a2a" stroke-width="5" fill="none"/>'}put('giant',W,H,o)}
 {let o='';const q=[];for(let i=0;i<15;i++){const u=(i-7)/7;q.push([Math.abs(u),u])}q.sort((a,b)=>b[0]-a[0]);for(const [k,u] of q){const x2=300+u*265,y2=70+k*k*260+r()*30,cx=300+u*110,cy=190+k*90,c=['#173b2c','#21533a','#2f6c48','#3f8558'][Math.floor(r()*4)];for(let j=1;j<=17;j++){const t0=j/17,px=(1-t0)**2*300+2*t0*(1-t0)*cx+t0*t0*x2,py=(1-t0)**2*560+2*t0*(1-t0)*cy+t0*t0*y2,l=74*sin(PI*Math.min(1,t0*.9+.12));for(const sd of [-1,1])o+='<path d="M'+px.toFixed(0)+' '+py.toFixed(0)+'l'+(sd*l*.75+u*18).toFixed(0)+' '+(-l*.35+k*18).toFixed(0)+'l'+(-sd*l*.12).toFixed(0)+' 12Z" fill="'+c+'"/>'}o+='<path d="M300 575Q'+cx.toFixed(0)+' '+cy.toFixed(0)+' '+x2.toFixed(0)+' '+y2.toFixed(0)+'" stroke="#7d8a44" stroke-width="7" fill="none"/>'}put('nipah1',600,600,o+'<path d="M230 600q70-60 140 0Z" fill="#3b2c1a"/>')}
 put('arch',560,560,'<g fill="none" stroke-linecap="round"><path d="M70 555Q60 90 280 74Q500 90 490 555" stroke="#2a1b0e" stroke-width="86"/><path d="M70 555Q60 90 280 74Q500 90 490 555" stroke="#6b4a2a" stroke-width="66"/><path d="M52 555Q46 130 270 62M508 555Q516 120 292 60M92 555Q90 200 330 90M470 555Q474 200 230 92" stroke="#8d6539" stroke-width="13"/><path d="M160 555Q150 330 210 170M400 555Q410 330 350 170M20 555Q20 420 60 330M540 555Q540 420 500 330" stroke="#503721" stroke-width="18"/></g><path d="M200 86q14 120-6 190M280 100q-10 90 6 160M350 90q12 90-4 150" stroke="#5f7a34" stroke-width="9" fill="none"/>');
 put('wreck',800,340,'<path d="M30 330L120 96Q160 40 236 60L770 250L740 336Z" fill="#4a3019" stroke="#1f1208" stroke-width="8"/><path d="M96 180L760 280M76 240L748 316" stroke="#2c1b0c" stroke-width="8"/><path d="M150 84L250 74L700 236L640 244Z" fill="#13261f"/><path d="M300 92l-20 60M430 138l-14 56M560 184l-12 46" stroke="#76502a" stroke-width="20"/><path d="M330 330l40-84 30 90M600 336l22-60 34 60" fill="#13261f"/><path d="M110 110q40-30 90-30 30 20-10 40-60 0-80-10z" fill="#5b7a33"/>');
 const flower=(x,y,k,a,b)=>[-78,-52,-26,0,26,52,78].map((g,i)=>'<ellipse cx="'+x+'" cy="'+(y-34*k)+'" rx="'+13*k+'" ry="'+38*k+'" fill="'+(i%2?a:b)+'" transform="rotate('+g+' '+x+' '+y+')"/>').join('')+'<ellipse cx="'+x+'" cy="'+(y-6*k)+'" rx="'+15*k+'" ry="'+9*k+'" fill="#ffe58a"/>',pad=(x,y,w,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+w*.27+'" fill="'+c+'" stroke="#173d22" stroke-width="4"/><path d="M'+x+' '+y+'L'+(x+w*.8)+' '+(y+w*.15)+'" stroke="#173d22" stroke-width="5"/>';
 put('blue',700,330,'<defs><radialGradient id="g"><stop stop-color="#8fe0ff" stop-opacity=".8"/><stop offset="1" stop-color="#4bb4ff" stop-opacity="0"/></radialGradient></defs><ellipse cx="350" cy="190" rx="345" ry="138" fill="url(#g)"/>'+pad(150,270,110,'#2b6b4a')+pad(540,280,120,'#2f7550')+pad(350,250,120,'#276044')+flower(170,250,1.5,'#4fa9f0','#8fd3ff')+flower(350,200,2,'#5bb6ff','#b5e6ff')+flower(530,250,1.6,'#4a9fe8','#94d6ff')+flower(440,300,1.1,'#5bb6ff','#a9e0ff')+flower(262,306,1,'#5bb6ff','#a9e0ff'));
 put('pads',500,130,pad(130,80,112,'#2f6d38')+pad(350,72,124,'#377b3e')+pad(250,106,90,'#296232'));put('lotus',500,260,pad(130,212,112,'#2f6d38')+pad(350,204,124,'#377b3e')+flower(240,200,1.9,'#e9e4d0','#fffdf2'));
 put('house',800,760,'<g stroke="#2a190b" stroke-width="18"><path d="M170 470V755M330 480V755M500 480V755M650 470V755M170 620L330 560M500 560L650 630"/></g><path d="M120 250H690V490H120Z" fill="#6d4a2c" stroke="#1f1208" stroke-width="7"/>'+Array.from({length:17},(_,i)=>'<path d="M'+(150+i*33)+' 254V488" stroke="#3f2914" stroke-width="5"/>').join('')+'<path d="M60 262L190 66L640 56L752 256L700 270L60 276Z" fill="#7b4a34" stroke="#1f1208" stroke-width="7"/>'+Array.from({length:14},(_,i)=>'<path d="M'+(200+i*32)+' 66L'+(90+i*48)+' 266" stroke="#5a2f20" stroke-width="5"/>').join('')+'<path d="M240 330h96v96h-96z" fill="#0c1713" stroke="#2a190b" stroke-width="9"/><path d="M240 330l96 96M288 330v60" stroke="#6d4a2c" stroke-width="8"/><path d="M460 320h100v170h-100z" fill="#0e1a15" stroke="#2a190b" stroke-width="9"/><path d="M460 320l44 20v170l-44-20z" fill="#553820"/><path d="M470 492L430 755M560 492L530 755M462 560h92M452 620h92M444 690h92" stroke="#7a5631" stroke-width="13"/>');
 put('nest',700,300,'<path d="M20 298Q90 120 230 96Q350 60 480 96Q620 124 680 298Z" fill="#54402200"/><path d="M20 298Q90 130 230 100Q350 70 480 100Q620 130 680 298Z" fill="#4d3a20"/>'+Array.from({length:70},()=>{const x=60+r()*580,y=130+Math.abs(x-350)*.3+r()*110;return '<path d="M'+x.toFixed(0)+' '+Math.min(290,y).toFixed(0)+'l'+(r()*80-40).toFixed(0)+' '+(r()*30-15).toFixed(0)+'" stroke="'+['#7a5e30','#93733a','#5f6a2c','#a4532a'][Math.floor(r()*4)]+'" stroke-width="9" stroke-linecap="round"/>'}).join('')+[250,310,372,432,280,345,408].map((x,i)=>'<ellipse cx="'+x+'" cy="'+(i<4?112:134)+'" rx="27" ry="36" fill="'+(i<4?'#d9cfae':'#f2ead0')+'" stroke="#8f8158" stroke-width="4"/>').join(''));
 put('snag',300,420,'<path d="M150 420Q140 250 120 130M146 290Q200 200 250 150M136 210Q90 160 50 150M212 190q30-40 26-90" stroke="#4d3b28" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M144 420Q134 250 116 134" stroke="#6b5437" stroke-width="7" fill="none"/>');
 put('jetty',900,420,'<g stroke="#38230f" stroke-width="8"><path d="M40 160H860V230H40Z" fill="#8b6237"/><path d="M40 195H860" /><path d="M90 60V415H130V60ZM430 200V415H470V200ZM770 60V415H810V60Z" fill="#6a4726"/></g><path d="M110 60h110" stroke="#38230f" stroke-width="9"/><path d="M190 64h44l8 60h-60z" fill="#ffd66b" stroke="#38230f" stroke-width="6"/>');
 const eyes=(c,p='#140800')=>[118,282].map(x=>'<path d="M'+(x-58)+' 118Q'+(x-50)+' 34 '+x+' 34Q'+(x+50)+' 34 '+(x+58)+' 118Z" fill="B1" stroke="B2" stroke-width="6"/><ellipse cx="'+x+'" cy="82" rx="37" ry="28" fill="'+c+'" stroke="#1a1204" stroke-width="5"/><ellipse cx="'+x+'" cy="82" rx="7" ry="26" fill="'+p+'"/><circle cx="'+(x-13)+'" cy="70" r="7" fill="#fffbe0"/>').join('');
 const skin=(o,a,b)=>o.replaceAll('B1',a).replaceAll('B2',b),head=c=>'<path d="M10 180Q40 110 70 112Q200 84 330 112Q360 110 390 180Z" fill="B1" stroke="B2" stroke-width="6"/><path d="M130 130l14-14 14 14M190 122l12-14 12 14M250 130l14-14 14 14" stroke="B2" stroke-width="6" fill="none"/>'+eyes(c);
 put('eyeA',400,180,skin(head('#ffb92e'),'#2c4527','#4f7343'));put('eyeR',400,180,skin(head('#ff4a2a'),'#2c4527','#4f7343'));put('eyeW',400,180,skin(head('#ffd24a'),'#e4e0cf','#b9b08c'));
 {const side=(a,b)=>skin('<path d="M10 96L200 70Q240 40 285 62Q330 40 470 44Q700 40 980 104Q700 128 470 130L20 122Z" fill="B1" stroke="B2" stroke-width="5"/>'+Array.from({length:22},(_,i)=>'<path d="M'+(330+i*28)+' '+(50+Math.max(0,i-7)*3)+'l10-18 12 20z" fill="B2"/>').join('')+'<circle cx="246" cy="60" r="12" fill="#ffc63a"/><path d="M30 108H190" stroke="#efe6c8" stroke-width="6" stroke-dasharray="6 8"/>',a,b);put('crocS',1000,130,side('#33492a','#5b7c47'));put('crocW',1000,130,side('#e8e4d4','#bdb48f'))}
 {const teeth=(y,d,n=11)=>Array.from({length:n},(_,i)=>'<path d="M'+(170+i*62)+' '+(y+Math.abs(i-5)*4*d)+'l24 '+(d*(64+(i%3)*22))+' 24 '+(-d*(64+(i%3)*22))+'z" fill="#f6efd6" stroke="#8a7d55" stroke-width="3"/>').join('');put('jaws',1000,900,'<path d="M90 430Q90 60 500 40Q910 60 910 430Q880 860 500 880Q120 860 90 430Z" fill="#33492a" stroke="#1a2614" stroke-width="12"/><path d="M160 380Q500 260 840 380Q880 800 500 830Q120 800 160 380Z" fill="#7c2a2a"/><path d="M260 640Q500 560 740 640Q700 800 500 808Q300 800 260 640Z" fill="#b8574f"/>'+teeth(330,1)+teeth(800,-1)+[270,730].map(x=>'<ellipse cx="'+x+'" cy="150" rx="70" ry="50" fill="#ff5a2a" stroke="#141c0f" stroke-width="12"/><ellipse cx="'+x+'" cy="150" rx="12" ry="46" fill="#160500"/>').join('')+'<path d="M430 250q20-24 40 0M530 250q20-24 40 0" stroke="#141c0f" stroke-width="14" fill="none"/>')}
 put('lizard',620,240,'<path d="M20 190Q60 110 170 108Q250 96 330 150Q460 200 610 160Q470 240 320 232L60 226Z" fill="#4a4630" stroke="#201d10" stroke-width="6"/><path d="M40 196H176" stroke="#1d1a0d" stroke-width="6"/><circle cx="110" cy="140" r="13" fill="#ffcf4a"/><circle cx="110" cy="140" r="6" fill="#120c00"/><path d="M18 196L-10 186M18 198L-6 208" stroke="#c8457a" stroke-width="6"/>'+Array.from({length:12},(_,i)=>'<circle cx="'+(210+i*28)+'" cy="'+(150+(i%3)*20+i*3)+'" r="9" fill="#a99a55"/>').join(''));
 put('otter',360,260,'<path d="M60 256Q50 80 180 70Q310 80 300 256Z" fill="#5a3f28" stroke="#28190c" stroke-width="6"/><circle cx="86" cy="96" r="24" fill="#4a321e"/><circle cx="274" cy="96" r="24" fill="#4a321e"/><path d="M110 170Q180 120 250 170Q250 240 180 244Q110 240 110 170Z" fill="#cdb591"/><circle cx="130" cy="138" r="13" fill="#120a04"/><circle cx="230" cy="138" r="13" fill="#120a04"/><ellipse cx="180" cy="172" rx="22" ry="15" fill="#23140a"/><path d="M110 190l-60-10M110 204l-58 10M250 190l60-10M250 204l58 10" stroke="#e8dcc4" stroke-width="4"/>');
 put('king',420,300,'<path d="M160 150Q240 0 400 30Q330 120 230 180Z" fill="#1f7fd0" stroke="#0b3560" stroke-width="5"/><path d="M10 148L120 124L120 152Z" fill="#3a2410"/><ellipse cx="190" cy="166" rx="96" ry="52" fill="#ee7f2a" stroke="#0b3560" stroke-width="5"/><path d="M96 130Q150 84 214 124Q280 150 360 200Q250 214 190 160Q140 150 96 130Z" fill="#2a95e6"/><circle cx="138" cy="136" r="11" fill="#0a0a0a"/><circle cx="135" cy="133" r="4" fill="#fff"/><path d="M280 180l110 60-126-22z" fill="#1968ad"/>');
 put('bow',1400,560,'<path d="M0 560Q250 250 620 70Q700 34 780 70Q1150 250 1400 560Z" fill="#5b3b1f" stroke="#24140a" stroke-width="10"/><path d="M120 560Q340 290 650 120Q700 98 750 120Q1060 290 1280 560Z" fill="#83592f"/>'+[-3,-2,-1,0,1,2,3].map(i=>'<path d="M'+(700+i*16)+' 112L'+(700+i*150)+' 560" stroke="#4c3019" stroke-width="7"/>').join('')+'<path d="M330 372H1070L1130 432H270Z" fill="#6b4524" stroke="#24140a" stroke-width="8"/><path d="M330 372H1070" stroke="#b98a54" stroke-width="8"/><path d="M620 70Q700 34 780 70L752 118Q700 98 648 118Z" fill="#8f6438" stroke="#24140a" stroke-width="7"/>');
 put('paddle',360,900,'<path d="M168 60h26v560h-26z" fill="#a57743" stroke="#2f1c0c" stroke-width="6"/><path d="M181 600Q110 660 120 790Q130 880 181 890Q232 880 242 790Q252 660 181 600Z" fill="#b98750" stroke="#2f1c0c" stroke-width="7"/><path d="M181 620V876" stroke="#7d5529" stroke-width="6"/>'+[[60,96],[300,330]].map(([x,y],i)=>'<path d="M'+(i?360:0)+' '+(y+60)+'Q'+(i?290:70)+' '+(y-20)+' 181 '+(y-26)+'L181 '+(y+36)+'Q'+(i?290:80)+' '+(y+60)+' '+(i?360:0)+' '+(y+150)+'Z" fill="#2d5fa8" stroke="#12264a" stroke-width="6"/><path d="M146 '+(y-36)+'h70q14 36 0 76h-70q-14-40 0-76z" fill="#a8703f" stroke="#4b2a12" stroke-width="6"/><path d="M146 '+(y-14)+'h70M146 '+(y+6)+'h70M148 '+(y+24)+'h66" stroke="#4b2a12" stroke-width="4"/>').join(''));
 // Far forest and water in the swamp's colours.
 {const c=document.createElement('canvas');c.width=2048;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#7fa39b');g.addColorStop(.55,'#d9cf9c');g.addColorStop(1,'#a9b184');x.fillStyle=g;x.fillRect(0,0,2048,256);for(const [col,b,h,w] of [['#7f9b7c',150,60,60],['#4f7257',178,56,46],['#2b4a38',206,50,38]])for(let i=0;i<2048/w*2.2;i++){const q=r()*2048,k=h*(.6+r()*.7);x.fillStyle=col;for(const d of [-2048,0,2048]){x.beginPath();x.ellipse(q+d,b+14,w*(.6+r()*.1),k,0,0,2*PI);x.fill()}x.fillRect(0,b+18,2048,256)}const i=new Image;i.src=c.toDataURL('image/jpeg',.9);PA.pano=i}
}
// Smaller, hazier copies for things far off.
const paCopies={};
function paOf(n,h){
 const im=n==='reed'?art.tuft1:n.startsWith('bank')?art[n]:PA[n];if(!loaded(im))return null;const l=paCopies[n]??=[],i=h>330?0:h>160?1:h>74?2:3;if(l[i])return l[i];
 const H=Math.min(im.naturalHeight,[720,330,160,74][i]),c=document.createElement('canvas');c.height=H;c.width=Math.max(1,Math.round(H*im.naturalWidth/im.naturalHeight));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,H);const z=/^(eye|king|otter|lizard)/.test(n)?0:[0,.06,.18,.4][i];if(z){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(132,158,128,'+z+')';x.fillRect(0,0,c.width,H)}return l[i]=c
}
let payaLake=null,payaTile=null,payaMap=null;
function payaWater(T,W,H,hz,ex,ey){
 if(!payaTile&&loaded(art.sawah)){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.drawImage(art.sawah,0,0,1024,512);x.globalCompositeOperation='multiply';x.fillStyle='#5f9a86';x.fillRect(0,0,1024,512);const i=new Image;i.src=c.toDataURL('image/jpeg',.88);payaTile=i}
 if(!loaded(payaTile)||!loaded(PA.pano)){pc.fillStyle='#24493f';pc.fillRect(0,hz,W,H-hz);return}
 const was=[lake,art.sawah,art.pano];lake=payaLake;art.sawah=payaTile;art.pano=PA.pano;T.pools=[{x:43.4,y:15,r:2.2},{x:42.6,y:16.6,r:1.8}];
 try{drawLake(T,W,H,hz,ex,ey)}finally{payaLake=lake;[lake,art.sawah,art.pano]=was}
 const g=pc.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#1f4a3d00');g.addColorStop(1,'#0c2a2466');pc.fillStyle=g;pc.fillRect(0,hz,W,H-hz)
}
function drawPaya(T,W,H){
 const S=H;T.shake=(T.shake||0)*.9;if(!T.life?.place)makeLife(T);if(hunted(T))T.life.frog=2.5; // frogs hold their breath
 const roll=sin(t*.9)*.006+T.spin*.018,hz=(SKY+sin(t*1.25)*.004+T.shake*cos(t*47)*.012)*S,F=LENS*S,ca=cos(T.a),sa=sin(T.a),ex=T.x,ey=T.y,see=(x,y)=>{const a=x-ex,b=y-ey;return [-a*sa+b*ca,a*ca+b*sa]},at=(X,Z)=>[W/2+X*F/Z,hz+EYE*S/Z];
 pc.save();pc.translate(W/2,hz);pc.rotate(roll);pc.scale(1.03,1.03);pc.translate(-W/2,-hz);
 pc.fillStyle='#9fb08a';pc.fillRect(0,0,W,H);
 if(loaded(PA.pano)){const pw=2*PI*F/1.03,x0=W/2-((T.a%(2*PI)+2*PI)%(2*PI))/(2*PI)*pw;for(let x=x0-pw;x<W;x+=pw)if(x+pw>0)pc.drawImage(PA.pano,x,-S*.02,pw+1,hz+3+S*.02)}
 payaWater(T,W,H,hz,ex,ey);
 const all=[],far=quality<.8?15:22,put=(o,k,x,y,lim)=>{const a=x-ex,b=y-ey;if(a>lim||a<-lim||b>lim||b<-lim)return;const Z=a*ca+b*sa;if(Z<.28||Z>lim)return;const X=-a*sa+b*ca;if(Math.abs(X)>Z*1.15+3)return;all.push([Z,X,o,k])};
 for(const o of payaWorld)put(o,0,o.x,o.y,o.pic==='giant'?48:o.flat?9:o.edge?13:far);
 for(const p of payaPorts)put(p,1,p.x,p.y+.001,11);for(const f of T.fish)put(f,2,f.x,f.y,9);for(const c of T.crocs)if(c.up>.05)put(c,3,c.x,c.y,14);
 if(T.otter)put(T.otter,4,T.otter.x,T.otter.y,9);if(T.lizard)put(T.lizard,5,T.lizard.x,T.lizard.y,9);if(T.king)put(T.king,6,T.king.x,T.king.y,16);if(T.white&&!(T.white.out>1.5))put(T.white,7,T.white.x,T.white.y,10);if(T.thrown){T.thrown.t+=.016;if(T.thrown.t>9)T.thrown=null;else put(T.thrown,8,T.thrown.x,T.thrown.y,9)}
 all.sort((a,b)=>b[0]-a[0]);if(T.lizard)T.lizard.at=null;
 const pic=(n,x,y,h,{flip=false,lean=0,al=1,sink=0}={})=>{const im=paOf(n,h);if(!im)return;const w=h*im.width/im.height;if(x+w<0||x-w>W)return;pc.save();pc.translate(x,y);pc.transform(flip?-1:1,0,-lean,1,0,0);pc.globalAlpha=al;const k=1-sink;pc.drawImage(im,0,0,im.width,im.height*k,-w/2,-h*k,w,h*k);pc.restore()};
 const ripple=(x,y,w,a=.5)=>{pc.strokeStyle='#dff5e4';pc.lineWidth=2;for(let i=0;i<2;i++){const q=(t*.6+i/2)%1;pc.globalAlpha=(1-q)*a;pc.beginPath();pc.ellipse(x,y,w*(.5+q*.45),w*(.12+q*.12),0,0,2*PI);pc.stroke()}pc.globalAlpha=1};
 for(const [Z,X,o,k] of all){
  const [x,y]=at(X,Z),u=F/Z,near=clamp((Z-.5)/.7,0,1);
  if(k===0){if(o.edge&&o.pic!=='reed'){const im=paOf(o.pic,o.size*u);if(im){const s=o.size*u*1.35;pc.globalAlpha=near;pc.drawImage(im,x-s/2,y-s*.36,s,s*.5);pc.globalAlpha=1}}else pic(o.pic,x,y+(o.flat?u*.06:u*.03),(o.flat?o.size*(o.pic==='pads'?.26:.52)*1.25:o.size)*u,{flip:o.flip,lean:o.sway?sin(t*.8+o.sway)*(o.edge?.04:.008):0,al:o.size>2?clamp((Z-.7)/1.2,0,1):near})}
  else if(k===1){ // the ring of a port
   const col=o.myth?'#ff5a4a':'#6fd6ff',R=PORT_R*u,on=payaPort(spotOf(T).x,spotOf(T).y)===o;pc.save();pc.translate(x,y);pc.scale(1,.3);pc.globalAlpha=(on?.5:.26)+.07*sin(t*3);const g=pc.createRadialGradient(0,0,R*.3,0,0,R*1.1);g.addColorStop(0,col+'00');g.addColorStop(.8,col);g.addColorStop(1,col+'00');pc.fillStyle=g;pc.beginPath();pc.arc(0,0,R*1.1,0,2*PI);pc.fill();pc.restore();
   for(let i=0;i<7;i++){const q=(t*.3+i*.143)%1,a=i*2.4+t*.2;pc.globalAlpha=(1-q)*.8;pc.fillStyle=col;pc.beginPath();pc.arc(x+cos(a)*R*.8,y+sin(a)*R*.24-q*u*.8,Math.max(1.4,u*.018),0,2*PI);pc.fill()}pc.globalAlpha=1}
  else if(k===2)drawFoam(o,x,y,Z,S);
  else if(k===3){const red=o.state==='stare'&&o.t>WARN,w=.62*u;ripple(x,y,w*1.5,.55*o.up);const side=o.state==='roam'&&Z>4;if(side)pic('crocS',x,y+u*.05,.3*u,{flip:cos(o.a-T.a-PI/2)>0,al:o.up,sink:.3});else pic(red?'eyeR':'eyeA',x,y,(.28+(o.state==='stare'?.07:0))*u,{al:o.up,sink:.12+.1*(1-o.up)})}
  else if(k===4){ripple(x,y,u*.4);pic('otter',x,y,.36*u,{sink:.12+.06*sin(t*5),al:o.out?clamp(2.2-o.out,0,1):1})}
  else if(k===5){ripple(x,y,u*.8);const h=.34*u;o.at=[x,y-h*.5,h*1.1];pic('lizard',x,y+u*.02,h,{flip:!!o.away,lean:sin(t*8)*.05});if(!o.away){pc.strokeStyle='#ffe16b';pc.lineWidth=3;pc.setLineDash([8,7]);pc.lineDashOffset=-t*26;pc.beginPath();pc.arc(x,y-h*.4,Math.max(40,h*.9),0,2*PI);pc.stroke();pc.setLineDash([])}}
  else if(k===6){const up=(1+.12*sin(t*3))*u;pc.strokeStyle='#ffe16b';pc.globalAlpha=.5;pc.lineWidth=2;pc.setLineDash([4,8]);pc.beginPath();pc.moveTo(x,y);pc.lineTo(x,y-up+u*.15);pc.stroke();pc.setLineDash([]);pc.globalAlpha=1;pic('king',x+sin(t*2)*u*.1,y-up+u*.3,Math.max(26,.34*u*(1+.12*sin(t*26))),{flip:sin(t*2)>0})}
  else if(k===7){ripple(x,y,u);const h=.32*u;pc.globalAlpha=.5;glow(x,y-h*.3,h*2.4,'#ffe9a0',.5);pic(o.done?'crocW':'eyeW',x,y,h,{sink:o.out?Math.min(.95,o.out*.7):.08})}
  else if(k===8){ripple(x,y,u*.4);pc.fillStyle='#b85a3a';pc.beginPath();pc.ellipse(x,y-u*.02,u*.09,u*.04,0,0,2*PI);pc.fill()}
 }
 for(const d of T.life.drops){const [X,Z]=see(d.x,d.y);if(Z<.25)continue;const [x,y]=at(X,Z);pc.fillStyle='#f2fffbe0';pc.beginPath();pc.arc(x,y-d.z*F/Z,(1.4+d.r*2)/Math.max(.6,Z),0,2*PI);pc.fill()}
 drawSkyFx(T,W,H,hz,S,see);
 const p=spotOf(T),port=payaPort(p.x,p.y),near=T.mode==='walk'&&(!!port||T.fish.some(f=>hop(f.x,f.y,p.x,p.y)<.36)),[tx,ty]=at(0,AHEAD);
 if(T.mode==='walk'&&!croccy(T)){pc.save();pc.globalAlpha=near?1:.34;pc.strokeStyle=near?'#ffe16b':'#f4ffe8';pc.lineWidth=near?4.5:2;pc.setLineDash(near?[13,9]:[5,11]);pc.lineDashOffset=-t*(near?34:8);const R=.33*F/AHEAD;pc.beginPath();pc.ellipse(tx,ty,R,R*.4,0,0,2*PI);pc.stroke();pc.restore()}
 pc.restore();
 // The boat, the paddle, the basket
 const bob=sin(t*1.25+.6)*.008*S,bw=H*1.04;if(loaded(PA.bow)){pc.save();pc.translate(W/2,H+bob);pc.rotate(-roll*1.2);pc.drawImage(PA.bow,-bw/2,-bw*.285,bw,bw*.4);pc.restore()}
 if(T.mode==='walk'&&loaded(PA.paddle)){const k=T.stroke||0,q=k>0?1-k:0,sd=T.side,row=sin(q*PI),h=H*.74;pc.save();pc.translate(W/2+sd*H*(.36+.05*row),H*(.93+.05*row)+bob);pc.rotate(sd*(.32-.55*(q-.5)*(k>0?1:0)));pc.scale(sd,1);pc.drawImage(PA.paddle,-h*.2,-h*.5,h*.4,h);pc.restore();T.sideSeen=sd}
 if(T.mode==='dip'){const dip=T.dip,mix=(a,b,k)=>a+(b-a)*k,out=Math.min(1,dip/.26)**.75,down=sin(clamp((dip-.12)/.52,0,1)*PI),lift=dip>.64?clamp((dip-.64)/.36,0,1)**.8:0,x=W/2,y=mix(mix(.905*S,ty+.02*S,out),.55*S,lift),r=mix(mix(.2,.17,out),.424,lift)*S,flat=mix(mix(.74,.62,out),1,lift);
  if(dip>.14&&dip<.62&&loaded(art.splash)){const q=(dip-.14)/.48,w=r*(2.1+q*1.3),h=w*art.splash.naturalHeight/art.splash.naturalWidth*(.5+sin(q*PI)*.9);pc.globalAlpha=Math.min(1,q*6,(1-q)*2)*.9;pc.drawImage(art.splash,x-w/2,y-h*.86-r*flat*.25,w,h);pc.globalAlpha=1}
  drawHands(x,y,r,0,flat);if(down>.2&&!lift){pc.globalAlpha=(down-.2)*.8;pc.fillStyle='#24493f';pc.beginPath();pc.ellipse(x,y,r*.99,r*.97*flat,0,0,2*PI);pc.fill();pc.globalAlpha=1}}
 $('scoop').classList.toggle('near',near);if($('scoop').textContent!=='Sodok')$('scoop').textContent='Sodok';payaButtons(T);{const on=T.mode==='walk'&&!!croccy(T);if($('trip').classList.contains('peril')!==on)$('trip').classList.toggle('peril',on)}
 const slow=$('slow');if(slow.hidden)slow.hidden=false;if(slow.classList.contains('on')!==!!T.slow){slow.classList.toggle('on',!!T.slow);slow.setAttribute('aria-pressed',!!T.slow)}
 const v=pc.createRadialGradient(W/2,H*.5,H*.5,W/2,H*.5,W*.68);v.addColorStop(0,'#04120e00');v.addColorStop(1,'#04120e99');pc.fillStyle=v;pc.fillRect(0,0,W,H);
 if(T.mode==='walk'){for(const f of T.fish)drawSideSign(f,see(f.x,f.y),W,H);payaHud(T,W,H,port);payaAlarm(T,W,H)}
 if(T.mode==='croc'){const q=T.bite,k=q<.45?(q/.45)**2:1,s=H*(.3+1.25*k),a=q<1.05?1:clamp((1.4-q)/.35,0,1);pc.fillStyle='rgba(60,6,2,'+.55*a+')';pc.fillRect(0,0,W,H);if(loaded(PA.jaws)){pc.globalAlpha=a;pc.drawImage(PA.jaws,W/2-s*.55+sin(t*60)*4,H*.52-s*.5,s*1.1,s);pc.globalAlpha=1}
  if(q>.7){pc.fillStyle='rgba(4,16,14,'+Math.min(.72,(q-.7)*2)+')';pc.fillRect(0,0,W,H);payaText('NGAP!',W/2,H*.42,H*.17,'#ff6a4a');payaText(T.lostFish?'Buaya ambil seekor ikan '+ranks[T.lostFish.rank]:'Nasib baik baldi kosong',W/2,H*.56,H*.06,'#fff')}}
}
function payaText(s,x,y,size,col){pc.font='900 '+Math.round(size)+'px Nunito,system-ui';pc.textAlign='center';pc.lineJoin='round';pc.lineWidth=Math.max(4,size*.16);pc.strokeStyle='#00140ce8';pc.fillStyle=col;pc.strokeText(s,x,y);pc.fillText(s,x,y)}
// The same order as under the python's eyes: yellow, get ready to sit still; red, do not move.
function payaAlarm(T,W,H){
 const c=croccy(T);if(!c)return;const red=c.t>WARN,moving=T.push||T.v>.3,w=H*.8,h=H*.17,x=W/2-w/2,y=H*.02,k=red?1+.02*sin(t*14):1;pc.save();pc.translate(W/2,y+h/2);pc.scale(k,k);pc.translate(-W/2,-y-h/2);pc.fillStyle=red?'#d3200f':'#ffc22e';pc.strokeStyle=red?'#fff':'#231600';pc.lineWidth=3;pc.beginPath();pc.roundRect?pc.roundRect(x,y,w,h,h*.2):pc.rect(x,y,w,h);pc.fill();pc.stroke();pc.textAlign='center';pc.fillStyle=red?'#fff':'#231600';pc.font='900 '+Math.round(H*.085)+'px Nunito,system-ui';pc.fillText(moving?'BERHENTI!':red?'DIAM!':'JANGAN DAYUNG',W/2,y+h*.52);pc.font='700 '+Math.round(H*.042)+'px Nunito,system-ui';pc.fillText(red?'Buaya tengok awak':T.bait?'Diam, atau baling umpan':'Duduk diam',W/2,y+h*.8);
 const q=clamp(red?(WARN+LOOK-c.t)/LOOK:(WARN-c.t)/WARN,0,1);pc.fillStyle=red?'#fff':'#231600';pc.fillRect(x+h*.2,y+h*.88,(w-h*.4)*q,h*.06);pc.restore()
}
function payaHud(T,W,H,port){
 // Small map
 const k=3.5,w=PW*k,h=PH*k,x=W-w-Math.max(14,W*.03),y=62;
 if(!payaMap){payaMap=document.createElement('canvas');payaMap.width=w*2;payaMap.height=h*2;const c=payaMap.getContext('2d'),d=c.createImageData(w*2,h*2);for(let j=0;j<h*2;j++)for(let i=0;i<w*2;i++){const s=payaSd(i/k/2,j/k/2),n=(j*w*2+i)*4,q=s<0?[70,104,48]:s<.25?[150,150,86]:[24,74,70];d.data.set([...q,255],n)}c.putImageData(d,0,0)}
 pc.save();pc.translate(x,y);pc.globalAlpha=.88;pc.fillStyle='#04191ec4';pc.beginPath();pc.roundRect?.(-5,-5,w+10,h+10,8);pc.fill();pc.drawImage(payaMap,0,0,w,h);
 for(const p of payaPorts){pc.fillStyle=p.myth?'#ff5a4a':'#6fd6ff';pc.strokeStyle='#00161b';pc.lineWidth=1.5;pc.beginPath();pc.arc(p.x*k,p.y*k,4+(port===p?1.5*sin(t*6):0),0,2*PI);pc.fill();pc.stroke()}
 for(const f of T.fish){pc.fillStyle=f.king?'#ffb13a':signs[f.kind][2];pc.beginPath();pc.arc(f.x*k,f.y*k,f.kind||f.king?3.2:2.2,0,2*PI);pc.fill()}
 if(hunted(T))for(const c of T.crocs)if(c.state!=='roam'){pc.fillStyle='#ff3b26';pc.beginPath();pc.arc(c.x*k,c.y*k,3.6+sin(t*9),0,2*PI);pc.fill()}
 pc.translate(T.x*k,T.y*k);pc.rotate(T.a);pc.fillStyle='#fff';pc.strokeStyle='#d33';pc.lineWidth=1.6;pc.beginPath();pc.moveTo(7,0);pc.lineTo(-4,-4);pc.lineTo(-2,0);pc.lineTo(-4,4);pc.closePath();pc.fill();pc.stroke();pc.restore();
 // Noise
 const nw=H*.42,nx=W/2-nw/2,ny=H*.185;if(!croccy(T)){pc.save();pc.globalAlpha=.55+.45*T.noise;pc.fillStyle='#04191ed0';pc.beginPath();pc.roundRect?.(nx-H*.11,ny-H*.028,nw+H*.13,H*.056,H*.028);pc.fill();pc.font='800 '+Math.round(H*.034)+'px Nunito,system-ui';pc.textAlign='left';pc.fillStyle=T.noise>.5?'#ff9a7a':'#cfeede';pc.fillText('Bising',nx-H*.092,ny+H*.012);pc.fillStyle='#ffffff2e';pc.fillRect(nx+H*.015,ny-H*.009,nw-H*.03,H*.018);pc.fillStyle=T.noise>.5?'#ff5a3c':T.noise>.3?'#ffc22e':'#7dff9a';pc.fillRect(nx+H*.015,ny-H*.009,(nw-H*.03)*T.noise,H*.018);pc.fillStyle='#fff';pc.fillRect(nx+H*.015+(nw-H*.03)*.5,ny-H*.016,2,H*.032);pc.restore()}
 if(port&&!croccy(T)){const o=portOdds[port.myth?1:0],n=T.tries[port.id]||0;if(!$('tripTip').textContent)payaText(port.name,W/2,H*.3,H*.062,port.myth?'#ff9a8a':'#a9e6ff');payaText((port.myth?'MYTHIC ':'LEGENDARY ')+(o[0]*100*(T.luck?5:1))+'% setiap sodok · cubaan '+n+'/'+o[2],W/2,H*.355,H*.038,'#ffe7a0')}
 else{const z=payaZone(T.x,T.y)?.[0]||'';if(z!==T.zone){T.zone=z;T.zoneT=2.6}if(T.zoneT>0&&z&&!$('tripTip').textContent){T.zoneT-=.016;pc.globalAlpha=Math.min(1,T.zoneT);payaText(z,W/2,H*.32,H*.07,'#ffe7a0');pc.globalAlpha=1}}
}
window.payaTrip=payaTrip;
