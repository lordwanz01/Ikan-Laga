// Paya Ketapang: a sampan on a wide swamp, seen from its seat. A trial: only loaded for the owner (owner.js), nothing caught here is kept.
// T.x, T.y is the boat, T.a where its bow points; one unit is about two metres, as in the sawah. Rules first (newPaya, payaStep, payaScoop), then drawing.
// The land is circles joined together, inside an oval shore. work/paya/peta.py draws the same map for the owner.
const PW=48,PH=30,PAYA_TIME=420,PAYA_SCOOPS=20,ROW_SLOW=.42,ROW_FAST=.95,PORT_R=1.35,HULL=.45,PAYA_BAIT=3;
const payaLand=[[24,14.6,2.9],[26.2,15.8,2.2],[22,16,1.9],[12.2,19.2,1.5],[14.2,18.2,1.2],[16.2,24.3,1.5],[17.8,23.6,1.1],[9.6,9.2,1.3],[13.6,7,1.15],[13.9,11.6,1.2],[17.6,8.8,1.3],[9.9,13.6,.9],[17.2,5,.8],[31.2,23.6,1.1],[35.8,21.2,.9],[30.6,5.6,1.5],[32.8,5,1.4],[35.2,5.6,1.3],[32.2,9.8,1.4],[34.6,10,1.4],[37,9.2,1.2],[38.6,13.8,1.3]];
// name, x, y, radius, chance of purple bubbles, share of Rare under white ones, chance of a rival otter
const payaZones=[['Jeti',6,23.2,4.2,.02,.05,0],['Akar Ketapang',13.4,9.6,6,.09,.38,.1],['Kolam Teratai',34.6,23.6,6,.08,.2,.15],['Lorong Nipah',34,7.6,6.4,.12,.25,.6],['Sarang Buaya',24.2,15,5.6,.24,.35,0],['Lubuk Hitam',43.2,15.8,4,.2,.4,0]];
// Every Legendary has a place of its own, the Mythic too. Scooping there may raise it at any time; a gold (red) bubble there makes it far likelier.
const payaPorts=[['Gerbang Akar',20,6.25,'arch',2.5],['Perahu Karam',28.25,25.25,'wreck',1.45],['Teratai Biru',37.5,24.6,'blue',.95],['Rumah Usang',40.6,5.6,'house',2.5],['Sarang Telur',24.1,19.6,'nest',.95],['Lubuk Hitam',43.4,15,'',0,1]].map(([name,x,y,pic,size,myth],id)=>({id,name,x,y,pic,size,myth:!!myth}));
const portOdds=[[.01,.1,150],[.001,.01,1000]]; // each scoop, each scoop on its bubble, sure at this scoop. [Legendary, Mythic]
function payaSd(x,y){ // how far from land; below 0 = on land
 let d=99;for(const [a,b,r] of payaLand){const q=Math.hypot(x-a,y-b)-r;if(q<d)d=q}
 const s=(1-((Math.abs(x-PW/2)/22.4)**3.2+(Math.abs(y-PH/2)/13.5)**3.2)**(1/3.2))*16.8;
 return Math.min(d,s)+.17*sin(x*1.9+sin(y*1.3)*1.4)*sin(y*1.7+1)
}
const payaZone=(x,y)=>payaZones.map(z=>[hop(x,y,z[1],z[2])-z[3],z]).filter(z=>z[0]<0).sort((a,b)=>a[0]-b[0])[0]?.[1];
const payaPort=(x,y)=>payaPorts.find(p=>hop(x,y,p.x,p.y)<PORT_R);
// Everything that stands still, made once and always the same, so that players learn the map.
let payaWorld=null,payaFrogs=[];
function makePaya(){
 let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647,all=[],far=(x,y,d)=>!all.some(o=>o.x>x-d&&o.x<x+d&&hop(o.x,o.y,x,y)<d);
 const add=(pic,x,y,size,k={})=>all.push({pic,x,y,size,sway:r()*9,flip:r()<.5,...k});
 add('giant',24.2,14.6,7.4);
 for(let i=0;i<9000;i++){const x=r()*(PW+8)-4,y=r()*(PH+8)-4,d=payaSd(x,y);if(d>-.45||d<-4||hop(x,y,24.2,14.6)<2.4)continue;
  const ne=x>28.5&&y<12.6,sm=d>-1.2;if(!far(x,y,sm?.95:1.25))continue;if(hop(x,y,3.4,23.2)<1.6)continue;
  add(ne?(r()<.85?'nipah'+(1+Math.floor(r()*2)):'tree2'):'tree'+(1+Math.floor(r()*2)),x,y,ne?1.9+r()*.8:2.8+r()*1.5)}
 for(let i=0;i<9000;i++){const x=r()*PW,y=r()*PH,d=payaSd(x,y);if(d<-.18||d>.12||all.some(o=>o.edge&&hop(o.x,o.y,x,y)<.46))continue;if(hop(x,y,4.4,23.2)<1)continue;all.push({pic:r()<.2?'reed':r()<.32?'tuft':'bank'+(1+Math.floor(r()*4)),x,y,size:.75+r()*.35,sway:r()*9,flip:r()<.5,edge:1})}
 for(let i=0;i<900;i++){const x=28.6+r()*12.4,y=18.6+r()*9.2;if(payaSd(x,y)<.4||((x-34.8)/6)**2+((y-23.4)/4.4)**2>1||Math.abs(y-23.4-1.5*sin(x*.7))<.8||all.some(o=>o.flat&&hop(o.x,o.y,x,y)<.5))continue;add(r()<.2?'lotus':'pads',x,y,.55+r()*.25,{flat:1})}
 for(let i=0;i<60;i++){const x=r()*PW,y=r()*PH,d=payaSd(x,y);if(d<.35||d>1.1||payaZone(x,y)?.[0]==='Jeti'||payaPort(x,y))continue;add('snag',x,y,.8+r()*.6)}
 for(const p of payaPorts)if(p.pic)add(p.pic,p.x,p.y,p.size,{port:p,flip:false,sway:0});
 add('jetty',3.9,22.6,1.5,{flip:false,sway:0});payaFrogs=[];for(let i=0;i<4000&&payaFrogs.length<26;i++){const o=all[Math.floor(r()*all.length)];if(!(o.edge&&o.pic[0]==='b'||o.pic==='pads')||payaFrogs.some(f=>hop(f.x,f.y,o.x,o.y)<2.5))continue;payaFrogs.push({x:o.x,y:o.y,up:o.edge?.16:.02,off:0,sway:r()*9})}return payaWorld=all
}
// ---- Rules ----
function newPaya(rnd=Math.random,sky=skyNow()){
 const T=newTrip(1,rnd);
 return Object.assign(T,{fp:true,paya:true,sky,time:PAYA_TIME,scoops:PAYA_SCOOPS,x:6,y:23.6,a:-.25,spin:0,v:0,noise:0,side:1,fish:[],bubbles:[],tufts:[],banks:[],clods:[],pools:[],far:[],pail:[],bait:PAYA_BAIT,luck:0,next:5,tries:window.payaTries??=(()=>{try{return JSON.parse(localStorage.getItem('ikan-paya-uji'))||{}}catch{return {}}})(),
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
  T.spin+=(input.x*Math.abs(input.x)*1.15-T.spin)*Math.min(1,dt*2.6);T.swing=(T.swing||0)+(T.turn||0)*.8;T.turn=0;{const d=T.swing*Math.min(1,dt*8);T.swing-=d;T.a+=T.spin*dt+d}
  {const pull=T.act>.5&&want?1+.3*sin(2*PI*(T.cyc||0)):1;T.v+=(want*pull-T.v)*Math.min(1,dt*(want?1.7:c0?3:.75))}T.push=Math.hypot(input.x,input.y)>.12;
  const nx=T.x+cos(T.a)*T.v*dt,ny=T.y+sin(T.a)*T.v*dt;
  if(payaSd(nx,ny)>HULL||payaSd(nx,ny)>payaSd(T.x,T.y)){T.x=nx;T.y=ny}
  else{const e=.1,gx=payaSd(T.x+e,T.y)-payaSd(T.x-e,T.y),gy=payaSd(T.x,T.y+e)-payaSd(T.x,T.y-e),l=Math.hypot(gx,gy)||1,ux=gx/l,uy=gy/l,k=(cos(T.a)*ux+sin(T.a)*uy)*T.v*dt,ax=nx-ux*(k-.004),ay=ny-uy*(k-.004);
   if(Math.abs(T.v)>.55&&!(T.bump>0)){T.bump=1.2;T.noise=Math.min(1,T.noise+.18);T.shake=1;T.events.push(['pBump'])}T.v*=1-dt*1.6;if(payaSd(ax,ay)>HULL-.12){T.x=ax;T.y=ay}}
  T.bump=(T.bump||0)-dt;
  // One stroke: cyc 0 to .5 the blade is in the water and pulls, .5 to 1 it comes back through the air. side -1 left, 1 right; sm follows it, so the change of sides takes its time.
  const work=Math.abs(want)>.05||Math.abs(input.x)>.35,turn=Math.abs(T.spin)>.3?-Math.sign(T.spin):0;T.cyc??=.75;T.sm??=T.side;T.strokes??=0;T.act=clamp((T.act||0)+(work?dt*3.2:-dt*2.4),0,1);
  if(T.cyc>.5){if(turn&&turn!==T.side){T.side=turn;T.strokes=0}else if(!turn&&T.strokes>4){T.side=-T.side;T.strokes=0}}
  T.sm+=clamp(T.side-T.sm,-dt*4.4,dt*4.4);
  if(work&&T.act>.6||T.cyc<.5||T.cyc>.5&&T.cyc<.72){
   const hold=Math.abs(T.sm)<.98&&T.cyc>.72;if(!hold){const was=T.cyc;T.cyc+=dt*(.5+.46*Math.abs(want));
    if(T.cyc>=1){T.cyc-=1;const fast=want>ROW_SLOW*1.08;T.strokes++;T.noise=Math.min(1,T.noise+(fast?.13:.008));const q={x:T.x+cos(T.a)*.75-sin(T.a)*T.side*.7,y:T.y+sin(T.a)*.75+cos(T.a)*T.side*.7};T.rings.push({...q,t:0,big:fast});T.events.push(['pRow',fast])}
    else if(was<.5&&T.cyc>=.5)T.rings.push({x:T.x-sin(T.a)*T.side*.7,y:T.y+cos(T.a)*T.side*.7,t:.2,big:false})}}
  T.noise=Math.max(0,T.noise-dt*.034);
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
 if(PU.calm){for(const c of T.crocs)if(c.state==='roam')c.cool=Math.max(c.cool,1);T.lizDue=Math.max(T.lizDue,1)}
 if(T.mode==='walk'||T.mode==='dip')crocStep(T,dt,rnd);
 if(T.mode==='dip'){T.v*=1-dt*2.5;T.x+=payaSd(T.x+cos(T.a)*T.v*dt,T.y+sin(T.a)*T.v*dt)>HULL?cos(T.a)*T.v*dt:0;T.dip+=dt;if(!T.checked&&T.dip>=.36){T.checked=true;payaScoop(T,rnd)}if(T.dip>=1&&T.mode==='dip')T.mode='basket'}
 for(const [k,n] of [['mud',4],['rings',1.5],['used',14]])T[k]=T[k].filter(o=>(o.t+=dt)<n)
}
const WARN=1.5,LOOK=2.6;
function crocStep(T,dt,rnd){
 const safe=hop(T.x,T.y,6,23.2)<4.2&&!T.test;
 for(const c of T.crocs){
  const d=hop(c.x,c.y,T.x,T.y);c.t+=dt;c.cool=Math.max(0,c.cool-dt);let up=0;
  if(c.dive>0){c.dive-=dt;c.up=1;continue}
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
   if(c.t>WARN+LOOK){Object.assign(c,{state:'roam',cool:40,eye:0,t:0});T.noise=Math.min(T.noise,.1);c.dive=1.4;T.events.push(['pGone'])}
  }else if(c.state==='eat'){payaGlide(c,Math.atan2(c.ty-c.y,c.tx-c.x),hop(c.x,c.y,c.tx,c.ty)>.2?1*dt:0);up=1;if(c.t>11){c.state='roam';c.cool=30;c.t=0}}
  c.up+=(up-c.up)*Math.min(1,dt*3)
 }
}
function payaBite(T,c,rnd){T.mode='croc';T.bite=0;T.v=0;T.time=Math.max(0,T.time-10);Object.assign(c,{state:'roam',cool:50,eye:0,t:0,up:0,dive:0});T.noise=0;T.lostFish=T.pail.length?T.pail.splice(Math.floor(rnd()*T.pail.length),1)[0]:null;T.events.push(['pBite'])}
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
 if(port)try{localStorage.setItem('ikan-paya-uji',JSON.stringify(T.tries))}catch{}
 if(f&&f.kind<2){const gas=!f.king&&!f.kind&&rnd()<.55;return fillBasket(T,gas?'trash':'fish',gas?null:payaFish(f.kind?2:rnd()<f.rare?1:rnd()<.55?5:0,rnd),rnd)}
 const r=pick([73,20,7],rnd);fillBasket(T,['trash','useful','fish'][r],r===2?payaFish(rnd()<.12?1:rnd()<.5?5:0,rnd):null,rnd);if(T.basket.gift)T.basket.gift=['coins',20]
}

// ---- Screens ----
function payaTrip(){
 loadArt(['sawah','pano','hands','bank1','bank2','bank3','bank4','foam','splash','coin','tuft1','tuft2','tuft3',...covers,...litter]);payaArt();payaWorld||makePaya();payaReady();
 $('tripName').textContent='Paya Ketapang';$('hub').hidden=true;$('trip').hidden=false;$('reveal').hidden=true;$('sweepAll').hidden=true;$('scoop').hidden=false;$('slow').hidden=$('hurry').hidden=true;tripOn=true;
 if(panel.open)panel.close();clearTimeout(timer);$('notice').textContent='';stick=null;trip=newPaya(Math.random,PU.sky||skyNow());trip.last=0;petiHud();rainSound(trip.sky?.wet);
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
  payaBtn=document.createElement('button');payaBtn.style.cssText='position:absolute;right:calc(max(3%,var(--sr) + 8px) + 14px);bottom:122px;width:72px;height:72px;padding:0;border-radius:50%;border:3px solid #ffdc89;background:#3b2412;color:#fff2cf;font:800 13px/1.1 Nunito,system-ui;z-index:1;touch-action:none';
  payaBtn.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(trip?.paya&&!panel.open&&!payaThrow(trip)&&trip.mode==='walk'){sfx('no');say(trip.bait?'Simpan umpan sampai buaya datang':'Umpan dah habis',1.8)}};
  $('trip').insertBefore(payaBtn,$('reveal'));
  payaRow=document.createElement('button');payaRow.textContent='UJI';payaRow.style.cssText='position:absolute;left:3%;top:64px;height:34px;min-width:58px;padding:0 14px;border:2px dashed #ffdc89;border-radius:17px;background:#04191ed9;color:#ffe1a4;font:900 13px system-ui;z-index:1';payaRow.onclick=()=>{if(trip?.paya&&trip.mode==='walk')payaTest()};
  $('trip').insertBefore(payaRow,$('reveal'))
 }
 const on=!!T&&T.mode==='walk';payaBtn.hidden=!on;payaRow.hidden=!on;if(!on)return;
 if(payaBtn.dataset.n!==''+T.bait){payaBtn.dataset.n=T.bait;payaBtn.innerHTML='<img alt="" src="paya/bait.webp" style="position:absolute;inset:3px 3px auto;width:calc(100% - 6px);height:auto;pointer-events:none"><span style="position:absolute;left:0;right:0;bottom:3px;text-shadow:0 1px 3px #000,0 0 3px #000;pointer-events:none">Umpan '+T.bait+'</span>'}const hot=T.bait>0&&hunted(T);payaBtn.style.boxShadow=hot?'0 0 0 6px #ffe16b88,0 0 22px #ffe16b':'';payaBtn.style.opacity=T.bait?1:.45
}
// A touch on the lizard chases it off.
$('water').addEventListener('pointerdown',e=>{const T=trip,l=T?.lizard;if(!T?.paya||!l||l.away||!l.at||T.mode!=='walk')return;const p=spot(e);if(Math.hypot(p.x-l.at[0],p.y-l.at[1])<Math.max(46,l.at[2])){l.hp--;if(l.hp<=0)l.away=.01;l.x+=cos(T.a)*.5;l.y+=sin(T.a)*.5;T.events.push(['pShoo',l]);e.stopImmediatePropagation()}},true);

// ---- Pictures (paya/*.webp, the owner's, cut by work/paya/potong.py). Only pads, white lotus, dead branch and jetty are still stand-ins. ----
const PA={},payaPics=['eye','snout','snoutR','side','jaws','dive','weye','wcalm','wside','wdive','tree1','tree2','giant','nipah1','nipah2','reed','arch','house','wreck','blue','nest','lizard','lizardF','otter','otterB','kingS','kingF','frog','frogJ','bow','row2','hold','bait','petang','siang','malam','bulan'];
function payaArt(){
 for(const n of payaPics)if(!PA[n]){const i=new Image;i.onerror=()=>delete PA[n];i.src='paya/'+n+'.webp';PA[n]=i}
 if(PA.pads)return;const put=(n,w,h,b)=>{const i=new Image;i.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+b+'</svg>');PA[n]=i};
 const flower=(x,y,k,a,b)=>[-78,-52,-26,0,26,52,78].map((g,i)=>'<ellipse cx="'+x+'" cy="'+(y-34*k)+'" rx="'+13*k+'" ry="'+38*k+'" fill="'+(i%2?a:b)+'" transform="rotate('+g+' '+x+' '+y+')"/>').join('')+'<ellipse cx="'+x+'" cy="'+(y-6*k)+'" rx="'+15*k+'" ry="'+9*k+'" fill="#ffe58a"/>',pad=(x,y,w,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+w*.27+'" fill="'+c+'" stroke="#173d22" stroke-width="4"/><path d="M'+x+' '+y+'L'+(x+w*.8)+' '+(y+w*.15)+'" stroke="#173d22" stroke-width="5"/>';
 put('pads',500,130,pad(130,80,112,'#2f6d38')+pad(350,72,124,'#377b3e')+pad(250,106,90,'#296232'));put('lotus',500,260,pad(130,212,112,'#2f6d38')+pad(350,204,124,'#377b3e')+flower(240,200,1.9,'#e9e4d0','#fffdf2'));
 put('snag',300,420,'<path d="M150 420Q140 250 120 130M146 290Q200 200 250 150M136 210Q90 160 50 150M212 190q30-40 26-90" stroke="#4d3b28" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M144 420Q134 250 116 134" stroke="#6b5437" stroke-width="7" fill="none"/>');
 put('jetty',900,420,'<g stroke="#38230f" stroke-width="8"><path d="M40 160H860V230H40Z" fill="#8b6237"/><path d="M40 195H860" /><path d="M90 60V415H130V60ZM430 200V415H470V200ZM770 60V415H810V60Z" fill="#6a4726"/></g><path d="M110 60h110" stroke="#38230f" stroke-width="9"/><path d="M190 64h44l8 60h-60z" fill="#ffd66b" stroke="#38230f" stroke-width="6"/>');
}
// The far forest: one picture goes four times round. At night one of the four has the moon.
const payaFar=T=>{const h=T.sky?.slot;return h==='malam'?'malam':h==='siang'?'siang':'petang'};
const payaRound={};
function payaPano(n){ // the whole round, small, for the mirror in the water
 if(payaRound[n])return payaRound[n];if(!loaded(PA[n]))return null;const c=document.createElement('canvas');c.width=2048;c.height=256;const x=c.getContext('2d');for(let i=0;i<4;i++)x.drawImage(PA[n],i*512,0,513,256);const i=new Image;i.src=c.toDataURL('image/jpeg',.9);return payaRound[n]=i
}
// Smaller, hazier copies for things far off.
const paCopies={};
const paSize=[600,400,260,170,110,70],paHaze=[0,.03,.07,.13,.21,.31];
function paOf(n,h,make=-1){
 const im=n==='tuft'?art.tuft1:n.startsWith('bank')?art[n]:PA[n];if(!loaded(im))return null;const l=paCopies[n]??=[];let i=make;if(i<0){i=0;while(i<5&&h<paSize[i+1])i++}if(l[i])return l[i];
 const H=Math.min(im.naturalHeight,paSize[i]),c=document.createElement('canvas');c.height=H;c.width=Math.max(1,Math.round(H*im.naturalWidth/im.naturalHeight));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,H);const z=/^(eye|snout|side|dive|w|king|otter|lizard|frog)/.test(n)?0:paHaze[i];if(z){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(132,158,128,'+z+')';x.fillRect(0,0,c.width,H)}return l[i]=c
}
// All copies are made before the boat needs them, one at a time, so that nothing stutters on the way.
function payaReady(){
 const l=[...payaPics.filter(n=>!/^(petang|siang|malam|bulan|bow|row2|hold|bait|jaws)$/.test(n)),'pads','lotus','snag','jetty','tuft','bank1','bank2','bank3','bank4'].flatMap(n=>paSize.map((_,i)=>[n,i]));let tries=0;
 const go=setInterval(()=>{if(!trip?.paya&&tries++>40)return clearInterval(go);const s=performance.now();while(l.length&&performance.now()-s<5){const [n,i]=l[0];if(!paOf(n,0,i)){if(tries++>400)l.shift();else l.push(l.shift());break}l.shift()}if(!l.length)clearInterval(go)},25)
}
let payaLake=null,payaTile=null,payaMap=null;
function payaWater(T,W,H,hz,ex,ey){
 if(!payaTile&&loaded(art.sawah)){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.drawImage(art.sawah,0,0,1024,512);x.globalCompositeOperation='multiply';x.fillStyle='#5f9a86';x.fillRect(0,0,1024,512);const i=new Image;i.src=c.toDataURL('image/jpeg',.88);payaTile=i}
 const round=payaPano(payaFar(T));if(!loaded(payaTile)||!loaded(round)){pc.fillStyle='#24493f';pc.fillRect(0,hz,W,H-hz);return}
 const was=[lake,art.sawah,art.pano];const far=payaFar(T);if(payaLake?.far!==far){payaLake=null}lake=payaLake;art.sawah=payaTile;art.pano=round;T.pools=[{x:43.4,y:15,r:2.2},{x:42.6,y:16.6,r:1.8}];
 try{drawLake(T,W,H,hz,ex,ey)}finally{payaLake=lake;if(payaLake)payaLake.far=far;[lake,art.sawah,art.pano]=was}
 {const g=pc.createLinearGradient(0,hz,0,hz+H*.13);g.addColorStop(0,'#23413add');g.addColorStop(.45,'#23413a88');g.addColorStop(1,'#23413a00');pc.fillStyle=g;pc.fillRect(0,hz,W,H*.13)}
 const g=pc.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#1f4a3d00');g.addColorStop(1,'#0c2a2466');pc.fillStyle=g;pc.fillRect(0,hz,W,H-hz)
}
function drawPaya(T,W,H){
 const S=H;T.shake=(T.shake||0)*.9;if(!T.life?.place)makeLife(T);if(hunted(T))T.life.frog=2.5; // frogs hold their breath
 const roll=sin(t*.9)*.006+T.spin*.018,hz=(SKY+sin(t*1.25)*.004+T.shake*cos(t*47)*.012+(T.act||0)*sin(2*PI*(T.cyc||0))*.0035)*S,F=LENS*S,ca=cos(T.a),sa=sin(T.a),ex=T.x,ey=T.y,see=(x,y)=>{const a=x-ex,b=y-ey;return [-a*sa+b*ca,a*ca+b*sa]},at=(X,Z)=>[W/2+X*F/Z,hz+EYE*S/Z];
 pc.save();pc.translate(W/2,hz);pc.rotate(roll);pc.scale(1.03,1.03);pc.translate(-W/2,-hz);
 pc.fillStyle='#9fb08a';pc.fillRect(0,0,W,H);
 {const n=payaFar(T),pw=2*PI*F/1.03/4,x0=W/2-((T.a%(2*PI)+2*PI)%(2*PI))/(2*PI)*pw*4;for(let i=-4;i<9;i++){const x=x0+i*pw,im=n==='malam'&&(i+4)%4===1&&loaded(PA.bulan)?PA.bulan:PA[n];if(x<W&&x+pw>0&&loaded(im))pc.drawImage(im,x,-S*.02,pw+1,hz+3+S*.02)}}
 payaWater(T,W,H,hz,ex,ey);
 const all=[],far=quality<.8?15:22,put=(o,k,x,y,lim)=>{const a=x-ex,b=y-ey;if(a>lim||a<-lim||b>lim||b<-lim)return;const Z=a*ca+b*sa;if(Z<.28||Z>lim)return;const X=-a*sa+b*ca;if(Math.abs(X)>Z*1.15+3)return;all.push([Z,X,o,k,clamp((lim-Z)/(lim*.16),0,1)])};
 for(const o of payaWorld)put(o,0,o.x,o.y,o.pic==='giant'?48:o.flat?9:o.edge?13:far);
 for(const p of payaPorts)put(p,1,p.x,p.y+.001,11);for(const f of T.fish)put(f,2,f.x,f.y,9);for(const c of T.crocs)if(c.up>.05)put(c,3,c.x,c.y,14);
 if(T.otter)put(T.otter,4,T.otter.x,T.otter.y,9);if(T.lizard)put(T.lizard,5,T.lizard.x,T.lizard.y,9);if(T.king)put(T.king,6,T.king.x,T.king.y,16);for(const f of payaFrogs){if(f.rest>0){f.rest-=.016;f.off=0;continue}if(f.off>0){if((f.off-=.016)<=0)f.rest=14;}else if(hop(f.x,f.y,ex,ey)<1.3||T.crocs.some(c=>c.state!=='roam'&&hop(c.x,c.y,f.x,f.y)<2.6)){f.off=.8;f.dir=Math.random()<.5?1:-1;if(hop(f.x,f.y,ex,ey)<4)sfx('plop')}put(f,9,f.x,f.y-.01,7)}
 if(T.white&&!(T.white.out>1.6))put(T.white,7,T.white.x,T.white.y,10);if(T.thrown){T.thrown.t+=.016;if(T.thrown.t>9)T.thrown=null;else put(T.thrown,8,T.thrown.x,T.thrown.y,9)}
 all.sort((a,b)=>b[0]-a[0]);if(T.lizard)T.lizard.at=null;
 const pic=(n,x,y,h,{flip=false,lean=0,al=1,sink=0}={})=>{const im=paOf(n,h);if(!im)return;const w=h*im.width/im.height;if(x+w<0||x-w>W)return;pc.save();pc.translate(x,y);pc.transform(flip?-1:1,0,-lean,1,0,0);pc.globalAlpha=al;const k=1-sink;pc.drawImage(im,0,0,im.width,im.height*k,-w/2,-h*k,w,h*k);pc.restore()};
 const ripple=(x,y,w,a=.5)=>{pc.strokeStyle='#dff5e4';pc.lineWidth=2;for(let i=0;i<2;i++){const q=(t*.6+i/2)%1;pc.globalAlpha=(1-q)*a;pc.beginPath();pc.ellipse(x,y,w*(.5+q*.45),w*(.12+q*.12),0,0,2*PI);pc.stroke()}pc.globalAlpha=1};
 for(const [Z,X,o,k,fade] of all){
  const [x,y]=at(X,Z),u=F/Z,near=clamp((Z-.5)/.7,0,1);
  if(k===0){if(o.edge&&o.pic[0]==='b'){const im=paOf(o.pic,o.size*u);if(im){const s=o.size*u*1.35;pc.globalAlpha=near*fade;pc.drawImage(im,x-s/2,y-s*.36,s,s*.5);pc.globalAlpha=1}}else pic(o.pic,x,y+(o.flat?u*.06:u*.03),(o.flat?o.size*(o.pic==='pads'?.26:.52)*1.25:o.size)*u,{flip:o.flip,lean:o.sway?sin(t*.8+o.sway)*(o.edge?.04:.008):0,al:fade*(o.size>2?clamp((Z-.7)/1.2,0,1):near)})}
  else if(k===1){ // the ring of a port
   const col=o.myth?'#ff5a4a':'#6fd6ff',R=PORT_R*u,on=payaPort(spotOf(T).x,spotOf(T).y)===o;pc.save();pc.translate(x,y);pc.scale(1,.3);pc.globalAlpha=(on?.5:.26)+.07*sin(t*3);const g=pc.createRadialGradient(0,0,R*.3,0,0,R*1.1);g.addColorStop(0,col+'00');g.addColorStop(.8,col);g.addColorStop(1,col+'00');pc.fillStyle=g;pc.beginPath();pc.arc(0,0,R*1.1,0,2*PI);pc.fill();pc.restore();
   for(let i=0;i<7;i++){const q=(t*.3+i*.143)%1,a=i*2.4+t*.2;pc.globalAlpha=(1-q)*.8;pc.fillStyle=col;pc.beginPath();pc.arc(x+cos(a)*R*.8,y+sin(a)*R*.24-q*u*.8,Math.max(1.4,u*.018),0,2*PI);pc.fill()}pc.globalAlpha=1}
  else if(k===2)drawFoam(o,x,y,Z,S);
  else if(k===3){const st=o.state,red=st==='stare'&&o.t>WARN;ripple(x,y,.9*u,.55*o.up);
   if(o.dive>0)pic('dive',x,y,.8*u*Math.min(1,.5+o.dive),{sink:clamp(1-o.dive*.8,0,.95)});
   else if(st==='stare'||st==='hunt'&&Z<4)pic(red?'snoutR':'snout',x,y,(st==='stare'?.5:.42)*u,{al:o.up,sink:.1+.5*(1-o.up)+.03*sin(t*2.2)});
   else if(st==='roam'&&Z>3.2||st==='eat')pic('side',x,y,.36*u,{flip:sin(o.a-T.a)>0,al:o.up,sink:.34+.4*(1-o.up)});
   else pic('eye',x,y,.17*u,{al:o.up,sink:.6*(1-o.up)})}
  else if(k===4){ripple(x,y,u*.4);if(o.won)pic('otterB',x,y,.24*u,{sink:.22+.05*sin(t*4),al:clamp(2.4-(o.out||0),0,1)});else pic('otter',x,y,.42*u,{sink:.34+.05*sin(t*6),al:o.out?clamp(2.2-o.out,0,1):1})}
  else if(k===5){ripple(x,y,u*.8);if(o.away&&o.has&&o.away<1.1){const h=Math.min(H*.6,.75*u);pic('lizardF',W/2+(x-W/2)*.4+(x<W/2?-.3:.3)*H,Math.min(y,H*.8),h*1.1)}else{const h=.27*u,right=sin(Math.atan2(T.y-o.y,T.x-o.x)-T.a)>0;o.at=[x,y-h*.5,h*1.5];pic('lizard',x,y+u*.02,h,{flip:o.away?!right:right,lean:sin(t*8)*.05,sink:.2});
   if(!o.away){pc.strokeStyle='#ffe16b';pc.lineWidth=3;pc.setLineDash([8,7]);pc.lineDashOffset=-t*26;pc.beginPath();pc.arc(x,y-h*.4,Math.max(40,h*1.2),0,2*PI);pc.stroke();pc.setLineDash([])}}}
  else if(k===6){const land=clamp((o.t-1.6)/.6,0,1),h=Math.max(30,.46*u),up=.95*u;pc.strokeStyle='#ffe16b';pc.globalAlpha=.5;pc.lineWidth=2;pc.setLineDash([4,8]);pc.beginPath();pc.moveTo(x,y);pc.lineTo(x,y-up+h*.3);pc.stroke();pc.setLineDash([]);pc.globalAlpha=1;if(land<1){const q=1-clamp(o.t/2.2,0,1);pc.save();pc.translate(x+q*W*.5,y-up-q*H*.2);pc.scale(1,.72+.28*sin(t*24));pc.drawImage(PA.kingF,-h*.8,-h*.6,h*1.6,h*1.21);pc.restore()}else pic('kingS',x+Math.sin(t*1.3)*2,y-up+h*.6,h,{lean:sin(t*1.7)*.03})}
  else if(k===7){ripple(x,y,u);const h=.62*u;pc.globalAlpha=1;glow(x,y-h*.3,h*1.6,'#ffe9a0',.45+.1*sin(t*2));if(o.done)pic('wdive',x,y,h*.9,{sink:clamp((o.out||0)*.65,0,.96)});else if(Z<3.4||o.t>.6)pic('wcalm',x,y,h,{sink:.16+.5*clamp(1-o.t*1.4,0,1)});else pic('weye',x,y,.2*u)}
  else if(k===9){if(o.off>0){const q=1-o.off/.8;if(q<1)pic('frogJ',x+(o.dir||1)*q*u*.7,y-u*o.up-sin(q*PI)*u*.4,.2*u,{flip:(o.dir||1)>0,al:1-q*.4})}else pic('frog',x,y-u*o.up,.17*u,{lean:sin(t*2+o.sway)*.02})}
  else if(k===8){ripple(x,y,u*.4);pc.fillStyle='#b85a3a';pc.beginPath();pc.ellipse(x,y-u*.02,u*.09,u*.04,0,0,2*PI);pc.fill()}
 }
 for(const d of T.life.drops){const [X,Z]=see(d.x,d.y);if(Z<.25)continue;const [x,y]=at(X,Z);pc.fillStyle='#f2fffbe0';pc.beginPath();pc.arc(x,y-d.z*F/Z,(1.4+d.r*2)/Math.max(.6,Z),0,2*PI);pc.fill()}
 drawSkyFx(T,W,H,hz,S,see);
 const p=spotOf(T),port=payaPort(p.x,p.y),near=T.mode==='walk'&&(!!port||T.fish.some(f=>hop(f.x,f.y,p.x,p.y)<.36)),[tx,ty]=at(0,AHEAD);
 if(T.mode==='walk'&&!croccy(T)){pc.save();pc.globalAlpha=near?1:.34;pc.strokeStyle=near?'#ffe16b':'#f4ffe8';pc.lineWidth=near?4.5:2;pc.setLineDash(near?[13,9]:[5,11]);pc.lineDashOffset=-t*(near?34:8);const R=.33*F/AHEAD;pc.beginPath();pc.ellipse(tx,ty,R,R*.4,0,0,2*PI);pc.stroke();pc.restore()}
 pc.restore();
 // The boat, the paddle, the basket
 const bob=sin(t*1.25+.6)*.008*S,bw=H*.98;if(loaded(PA.bow)){pc.save();pc.translate(W/2,H+bob);pc.rotate(-roll*1.2);pc.drawImage(PA.bow,-bw/2,-H*.33,bw,bw*PA.bow.naturalHeight/PA.bow.naturalWidth);pc.restore()}
 if(T.mode==='walk'&&loaded(PA.row2)&&loaded(PA.hold)){
  const ez=x=>x*x*(3-2*x),act=ez(T.act||0),low=ez(clamp(1-Math.abs(T.sm??1),0,1)),up=act*(1-low),sd=(T.sm??1)<0?-1:1,p=T.cyc??.75,pull=p<.5;
  // resting across the knees
  const rest=1-act;if(rest>.01){const hw=H*.86,hh=hw*PA.hold.naturalHeight/PA.hold.naturalWidth;pc.save();pc.translate(W/2,H*(1+.3*(1-rest))+bob);pc.rotate(-roll*2);pc.drawImage(PA.hold,-hw*.53,-hh*.62,hw,hh);pc.restore()}
  if(up>.01){
   const w=H*.9,k=w/PA.row2.naturalWidth,c=cos(2*PI*p),lift=pull?0:sin((p-.5)*2*PI),bx=W/2+sd*H*(.63-.05*c+.03*lift),by=H*(.95-.085*c-.13*lift+.62*(1-up))+bob,in_=pull?Math.min(1,sin(2*PI*p)*2.4):0;
   pc.save();if(in_>.02&&up>.9){const yw=by+H*(.045-.085*in_);pc.beginPath();pc.rect(0,0,W,yw);pc.rect(sd<0?bx+H*.13:0,yw,sd<0?W-bx-H*.13:bx-H*.13,H-yw);pc.clip()}
   pc.translate(bx,by);pc.scale(-sd,1);pc.rotate(.05-.09*c+.1*lift);pc.drawImage(PA.row2,-75*k,-440*k,w,w*PA.row2.naturalHeight/PA.row2.naturalWidth);pc.restore();
   if(in_>.05&&up>.8){const yw=by+H*(.045-.085*in_);pc.strokeStyle='#e9fff2';for(let i=0;i<3;i++){const q=(p*2+i/3)%1;pc.globalAlpha=in_*(1-q)*.6;pc.lineWidth=2.4-q;pc.beginPath();pc.ellipse(bx-sd*H*.0,yw,H*(.05+q*.12),H*(.012+q*.034),0,0,2*PI);pc.stroke()}pc.globalAlpha=1}
  }}
 if(T.mode==='dip'){const dip=T.dip,mix=(a,b,k)=>a+(b-a)*k,out=Math.min(1,dip/.26)**.75,down=sin(clamp((dip-.12)/.52,0,1)*PI),lift=dip>.64?clamp((dip-.64)/.36,0,1)**.8:0,x=W/2,y=mix(mix(.905*S,ty+.02*S,out),.55*S,lift),r=mix(mix(.2,.17,out),.424,lift)*S,flat=mix(mix(.74,.62,out),1,lift);
  if(dip>.14&&dip<.62&&loaded(art.splash)){const q=(dip-.14)/.48,w=r*(2.1+q*1.3),h=w*art.splash.naturalHeight/art.splash.naturalWidth*(.5+sin(q*PI)*.9);pc.globalAlpha=Math.min(1,q*6,(1-q)*2)*.9;pc.drawImage(art.splash,x-w/2,y-h*.86-r*flat*.25,w,h);pc.globalAlpha=1}
  drawHands(x,y,r,0,flat);if(down>.2&&!lift){pc.globalAlpha=(down-.2)*.8;pc.fillStyle='#24493f';pc.beginPath();pc.ellipse(x,y,r*.99,r*.97*flat,0,0,2*PI);pc.fill();pc.globalAlpha=1}}
 $('scoop').classList.toggle('near',near);if($('scoop').textContent!=='Sodok')$('scoop').textContent='Sodok';payaButtons(T);{const on=T.mode==='walk'&&!!croccy(T);if($('trip').classList.contains('peril')!==on)$('trip').classList.toggle('peril',on)}
 const slow=$('slow');if(slow.hidden)slow.hidden=false;if(slow.classList.contains('on')!==!!T.slow){slow.classList.toggle('on',!!T.slow);slow.setAttribute('aria-pressed',!!T.slow)}
 const v=pc.createRadialGradient(W/2,H*.5,H*.5,W/2,H*.5,W*.68);v.addColorStop(0,'#04120e00');v.addColorStop(1,'#04120e99');pc.fillStyle=v;pc.fillRect(0,0,W,H);
 if(T.mode==='walk'){for(const f of T.fish)drawSideSign(f,see(f.x,f.y),W,H);payaHud(T,W,H,port);payaAlarm(T,W,H);if(PU.info)payaInfo(T,W,H)}
 if(T.mode==='croc'){const q=T.bite,k=q<.45?(q/.45)**2:1,s=H*(.3+1.25*k),a=q<1.05?1:clamp((1.4-q)/.35,0,1);pc.fillStyle='rgba(60,6,2,'+.55*a+')';pc.fillRect(0,0,W,H);if(loaded(PA.jaws)){pc.globalAlpha=a;pc.drawImage(PA.jaws,W/2-s*.62+sin(t*60)*4,H*.5-s*.42,s*1.24,s*1.24*PA.jaws.naturalHeight/PA.jaws.naturalWidth);pc.globalAlpha=1}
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
// ---- Everything the owner may call up while he tries the place. The game stands still while this window is open. ----
const PU=window.payaUji??={info:false,calm:false,sky:null};
const inFront=(T,d,min=.35)=>{for(let i=0;i<80;i++){const a=T.a+(Math.random()-.5)*(i<30?.5:i<55?1.6:6),q=d*(i<55?1:.75),x=T.x+cos(a)*q,y=T.y+sin(a)*q;if(payaSd(x,y)>min)return [x,y]}return [T.x+cos(T.a),T.y+sin(T.a)]};
const payaCall={
 'Buaya datang':T=>{const c=T.crocs[0];T.test=1;[c.x,c.y]=inFront(T,4.5);Object.assign(c,{state:'hunt',t:0,cool:0,dive:0,eye:0});T.noise=.6;T.events.push(['pHunt'])},
 'Buaya terus tengok':T=>{const c=T.crocs[0];T.test=1;[c.x,c.y]=inFront(T,2.1);Object.assign(c,{state:'stare',t:0,sin:0,cool:0,dive:0,eye:0,up:1});T.events.push(['pWarn'])},
 'Buaya ngap':T=>payaBite(T,T.crocs[0],Math.random),
 'Dua-dua buaya':T=>{T.test=1;for(const c of T.crocs){[c.x,c.y]=inFront(T,5);Object.assign(c,{state:'hunt',t:0,cool:0,dive:0,eye:0})}T.noise=.8;T.events.push(['pHunt'])},
 'Buaya berenang':T=>{const c=T.crocs[1];[c.x,c.y]=inFront(T,5);Object.assign(c,{state:'roam',t:0,cool:30,dive:0,tx:c.x+2,ty:c.y})},
 'Buaya Putih':T=>{const [x,y]=inFront(T,3);T.white={x,y,t:0}},
 'Biawak':T=>{if(!T.pail.length)T.pail.push(payaFish(0,Math.random));T.lizard=null;T.lizDue=0;for(const c of T.crocs)if(c.state!=='roam')Object.assign(c,{state:'roam',cool:30,eye:0})},
 'Biawak terus curi':T=>{if(!T.pail.length)T.pail.push(payaFish(0,Math.random));const [x,y]=inFront(T,1.1,.2);T.lizard={x,y,a:0,hp:2,t:0}},
 'Memerang':T=>{const f=payaBubble(T,Math.random,1);if(!f)return;for(let i=0;i<40;i++){const a=Math.random()*7,x=f.x+cos(a)*1.8,y=f.y+sin(a)*1.8;if(payaSd(x,y)>.3){T.otter={x,y,a:0,to:f,t:0};break}}T.events.push(['pOtter'])},
 'Raja udang':T=>{const [x,y]=inFront(T,4,.6),f=payaBubble(T,Math.random,1,x,y);f.life=f.full=34;f.king=1;T.king={x,y,f,t:0};T.events.push(['pKing'])},
 'Katak':T=>{const [x,y]=inFront(T,2.4,.2);payaFrogs.push({x,y,up:0,off:0,sway:1})}};
const payaBub=(T,k)=>{const [x,y]=inFront(T,2.6,.4);payaBubble(T,Math.random,k,x,y)};
const payaGo=(T,x,y,d,from=PI/2)=>{for(let i=0;i<80;i++){const a=i*.7+from,q=d+(i>40?1:0),X=x+cos(a)*q,Y=y+sin(a)*q;if(payaSd(X,Y)>.6){Object.assign(T,{x:X,y:Y,a:Math.atan2(y-Y,x-X),v:0,spin:0});return}}};
function payaReport(T){
 const n=v=>Math.round(v*100)/100;return ['PAYA '+(document.querySelector('script[src^="online.js"]')?.src.split('v=')[1]||'')+' '+new Date().toLocaleString('ms-MY'),navigator.userAgent.replace(/^Mozilla\/5.0 /,'').slice(0,90),'skrin '+innerWidth+'x'+innerHeight+' x'+n(devicePixelRatio)+' · '+Math.round(1/Math.max(.001,slow||.016))+' fps · kualiti '+n(quality),
  'sampan '+n(T.x)+','+n(T.y)+' arah '+n(T.a%(2*PI))+' laju '+n(T.v)+' darat '+n(payaSd(T.x,T.y))+' · '+(payaZone(T.x,T.y)?.[0]||'tengah air'),'bising '+n(T.noise)+' · mod '+T.mode+' · masa '+Math.ceil(T.time)+' · sodok '+T.scoops+' · umpan '+T.bait+' · baldi '+T.pail.length+' · tuah '+T.luck,
  'buaya '+T.crocs.map(c=>c.state+' '+n(hop(c.x,c.y,T.x,T.y))+(c.cool?' rehat '+Math.ceil(c.cool):'')).join(' | '),'buih '+T.fish.map(f=>f.kind).join(',')+' · biawak '+(T.lizard?'ada':'tiada')+' · memerang '+(T.otter?'ada':'tiada')+' · raja udang '+(T.king?'ada':'tiada'),'langit '+T.sky.slot+' '+T.sky.wet+' · port '+JSON.stringify(T.tries),'ralat '+(window.oops?.length||typeof oops!=='undefined'&&oops.length?JSON.stringify(oops):'tiada')].join('\n')
}
function payaTest(){
 const T=trip,b=(k,v,s,c='')=>'<button data-'+k+'="'+v+'" class="'+c+'" style="min-height:38px;padding:6px 12px;margin:0;font-size:13px">'+s+'</button>',sec=(h,l)=>'<h3 style="margin:10px 0 6px">'+h+'</h3><div style="display:flex;flex-wrap:wrap;gap:7px">'+l.join('')+'</div>';
 show('Ujian Paya Ketapang','<p class="fine" style="margin:0">Game berhenti sekejap. Tekan satu, dia terus muncul depan sampan.</p>'
  +sec('Haiwan',Object.keys(payaCall).map(n=>b('call',n,n)))
  +sec('Buih',['Putih','Ungu (Epic)','Emas (Legendary)','Merah (Mythic)'].map((n,i)=>b('bub',i,n)))
  +sec('Pergi ke',[...payaPorts.map(p=>b('go',p.id,p.name)),b('go','jeti','Jeti'),b('go','pokok','Pokok besar')])
  +sec('Port',[b('do','sure','Sodok seterusnya pasti dapat'),b('do','near','Cubaan jadi 149/999'),b('do','zero','Kosongkan cubaan'),b('do','luck','Tuah Buaya Putih')])
  +sec('Waktu',['subuh','siang','senja','malam'].map(n=>b('slot',n,n,T.sky.slot===n?'gold':'')))
  +sec('Cuaca',['cerah','hujan','ribut'].map(n=>b('wet',n,n,T.sky.wet===n?'gold':'')))
  +sec('Tambah',[b('do','bait','Umpan 3'),b('do','scoops','Sodok +20'),b('do','time','Masa +5 minit'),b('do','pail','5 ikan dalam baldi'),b('do','loud','Bising penuh'),b('do','quiet','Senyapkan')])
  +sec('Semak bug',[b('do','info','Tunjuk info: '+(PU.info?'ADA':'TIADA'),PU.info?'gold':''),b('do','calm','Haiwan ganggu: '+(PU.calm?'TUTUP':'BUKA'),PU.calm?'gold':''),b('do','clear','Buang semua haiwan'),b('do','copy','Salin laporan untuk Claude','gold')])
  +'<p></p><button id="puBack" class="gold">Sambung main</button>');
 const on=(k,f,stay)=>{for(const e of $('inside').querySelectorAll('[data-'+k+']'))e.onclick=()=>{f(e.dataset[k],e);if(!stay)panel.close()}};
 on('call',n=>payaCall[n](T));on('bub',k=>payaBub(T,+k));on('go',k=>{const p=k==='jeti'?{x:4.4,y:23,name:'Jeti'}:k==='pokok'?{x:24.2,y:15.4,name:'Pokok besar'}:payaPorts[k];payaGo(T,p.x,p.y,k==='pokok'?5.5:k==='jeti'?3.4:2.5,k==='pokok'?-PI/2:PI/2);say(p.name,2)});
 on('slot',n=>{T.sky=PU.sky={...T.sky,slot:n}});on('wet',n=>{T.sky=PU.sky={...T.sky,wet:n};rainSound(n)});
 on('do',(n,e)=>{const p=payaPorts.map(p=>p.id);
  if(n==='sure')window.payaSure=true;if(n==='near')for(const i of p)T.tries[i]=portOdds[payaPorts[i].myth?1:0][2]-1;if(n==='zero')for(const i of p)T.tries[i]=0;if(n==='luck')T.luck=5;
  if(n==='bait')T.bait=PAYA_BAIT;if(n==='scoops')T.scoops+=20;if(n==='time')T.time+=300;if(n==='pail')for(const r of [0,5,1,2,3])T.pail.push(payaFish(r,Math.random));if(n==='loud')T.noise=1;if(n==='quiet')T.noise=0;
  if(n==='clear'){T.otter=T.lizard=T.king=T.white=null;T.fish=[];for(const c of T.crocs)Object.assign(c,{x:c.hx,y:c.hy,state:'roam',cool:30,eye:0,dive:0})}
  if(n==='info'||n==='calm'){PU[n]=!PU[n];return payaTest()}
  if(n==='copy'){const v=payaReport(T);navigator.clipboard?.writeText(v).then(()=>e.textContent='Disalin ✓ Tampal dalam chat',()=>{e.textContent='Tak boleh salin'});return}
  tripHud();panel.close()},true);
 $('puBack').onclick=()=>panel.close()
}
// Lines and numbers over the picture while "Tunjuk info" is on.
function payaInfo(T,W,H){
 const l=payaReport(T).split('\n').slice(2,7);pc.font='700 11px ui-monospace,monospace';pc.textAlign='left';l.forEach((s,i)=>{pc.fillStyle='#000a';pc.fillRect(8,H-20-(l.length-i)*15,pc.measureText(s).width+10,15);pc.fillStyle='#b6ffce';pc.fillText(s,13,H-9-(l.length-i)*15)})
}
window.payaTrip=payaTrip;
