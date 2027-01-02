// Sawah Padi: a walk through tall rice seen through the player's own eyes.
// Fish are never shown in the water. Bubbles, a stir on the surface and shaking rice are the only signs.
// The rules (newSawah, sawahStep, sawahScoop) never touch the page. T.x, T.y is where the player stands and T.a is
// where he looks; one unit is about two metres. The basket lands AHEAD of him.
// The field is COLS by ROWS plots of PLOT by DEEP2, wide enough to get lost in.
const COLS=8,ROWS=5,PLOT=4,DEEP2=3.3,FIELD_W=COLS*PLOT,FIELD_H=ROWS*DEEP2,WADE=.68,CREEP=.26,GRAB=.27,AHEAD=1.5,SAWAH_TIME=360,SAWAH_SCOOPS=18;
// How fast a push of the stick walks: up to the green ring is calm, beyond it fast. The Perlahan button (T.slow) never goes past calm.
const gait=(T,m)=>{const ring=CALM/RUN;return m<.12?0:T.slow?m*CREEP*.96:m<ring?m/ring*CREEP:CREEP+(m-ring)/(1-ring)*(WADE-CREEP)};
const hop=(a,b,c,d)=>Math.hypot(a-c,b-d);
function newSawah(rnd=Math.random,sky=skyNow()){
 const T=newTrip(0,rnd),off=!legendNow(sky)&&rnd()<LEGEND_OFF;if(off)sky={...sky,leg:legends[Math.floor(rnd()*legends.length)]};
 Object.assign(T,{fp:true,sky,time:SAWAH_TIME,scoops:SAWAH_SCOOPS,bubbles:[],fish:[],tufts:[],banks:[],clods:[],pools:[],far:[],spawn:6,next:6+rnd()*7,warned:0,a:0});
 const wall=(x1,y1,x2,y2)=>{T.banks.push([x1,y1,x2,y2]);const n=Math.max(1,Math.round(hop(x1,y1,x2,y2)/.2));for(let i=0;i<=n;i++)T.clods.push({x:x1+(x2-x1)*i/n+(rnd()-.5)*.05,y:y1+(y2-y1)*i/n+(rnd()-.5)*.05,pic:1+Math.floor(rnd()*4),s:.5+rnd()*.14,flip:rnd()<.5})};
 wall(0,0,FIELD_W,0);wall(0,FIELD_H,FIELD_W,FIELD_H);wall(0,0,0,FIELD_H);wall(FIELD_W,0,FIELD_W,FIELD_H);
 const gap=1.15,all=COLS*ROWS;T.gaps=[];
 for(let c=1;c<COLS;c++)for(let r=0;r<ROWS;r++){const x=c*PLOT,y=r*DEEP2,g=y+.75+rnd()*(DEEP2-1.5);wall(x,y,x,g-gap/2);wall(x,g+gap/2,x,y+DEEP2);T.gaps.push([x,g])}
 for(let r=1;r<ROWS;r++)for(let c=0;c<COLS;c++){const x=c*PLOT,y=r*DEEP2,g=x+1+rnd()*2;wall(x,y,g-gap/2,y);wall(g+gap/2,y,x+PLOT,y);T.gaps.push([g,y])}
 // From thick rice to nearly open water, shuffled. The walk starts in thick rice at one end of the field.
 const mix=[.97,.94,.88,.8,.6,.35];T.thickOf=Array.from({length:all},(_,i)=>[rnd(),mix[i%6]]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 const side=rnd()<.5?0:COLS-1,home=Math.floor(rnd()*ROWS)*COLS+side;T.thickOf[home]=.97;
 T.x=side*PLOT+(side?PLOT-.7:.7);T.y=(Math.floor(home/COLS)+.5)*DEEP2;T.a=side?PI:0;
 const mid=p=>[(p%COLS+.5)*PLOT,(Math.floor(p/COLS)+.5)*DEEP2];
 // The far end: the quarter of the plots furthest from the start.
 T.ends=new Set([...Array(all).keys()].sort((a,b)=>hop(...mid(b),T.x,T.y)-hop(...mid(a),T.x,T.y)).slice(0,Math.round(all/4)));
 const clump=(x,y,far)=>({x,y,pic:1+Math.floor(rnd()*4),size:.86+rnd()*.34,sway:rnd()*9,part:0,flip:rnd()<.5,far});
 for(let p=0;p<all;p++){
  const px=p%COLS*PLOT,py=Math.floor(p/COLS)*DEEP2,pool={x:px+1.3+rnd()*1.6,y:py+1+rnd()*(DEEP2-2),r:.5+rnd()*.38},gaps=T.gaps.filter(q=>hop(q[0],q[1],px+2,py+1.65)<4);T.pools.push(pool);
  for(let y=.42;y<DEEP2-.3;y+=.52)for(let x=.42;x<3.7;x+=.4){
   const g=clump(px+x+(rnd()-.5)*.17,py+y+(rnd()-.5)*.13);
   if(rnd()>T.thickOf[p]||hop(g.x,g.y,T.x,T.y)<.5||gaps.some(q=>hop(g.x,g.y,q[0],q[1])<.5)||hop(g.x,g.y,pool.x,pool.y)<pool.r)continue;
   T.tufts.push(g)
  }
 }
 // Rice outside the field, only to look at.
 for(let i=0;i<1500;i++){const x=-5+rnd()*(FIELD_W+10),y=-5+rnd()*(FIELD_H+10);if(x<-.35||y<-.35||x>FIELD_W+.35||y>FIELD_H+.35)T.far.push(clump(x,y,true))}
 addFish(T,rnd,-1,true);
 luckyTrip(T,rnd);
 // Some trips, when hour and weather are right, hold one Legendary. It comes up once the player is in its kind of place.
 T.legend=legendNow(sky);T.legendDue=T.legend&&(off||window.skyForce?.sure||rnd()<LEGEND_ODDS)?SAWAH_TIME-20-rnd()*120:-1;
 // Whoever has not walked to its place after a good minute still meets it: a Legendary that was drawn is never lost.
 T.legendBy=T.legendDue-75;
 T.mythDue=window.mythForce||rnd()<MYTH_ODDS?SAWAH_TIME-25-rnd()*170:-1;
 // A far glimpse of the Mythic. It always comes before a real one, and in some other trips it only passes by.
 T.peekDue=T.mythDue>0?T.mythDue+18:rnd()<PEEK_ODDS?300-rnd()*200:-1;
 return T
}
const PEEK_ODDS=.25,PEEK=1.7;
// One trip in two hundred holds the Mythic, at any hour and in any place.
const DRY=5,LEGEND_ODDS=.08,LEGEND_OFF=.015,MYTH_ODDS=.005;
// Percent trash, useful, fish. Plain fish come easily since the Buku Baka needs them as parents (v374); the Rare share is set so that Rare stays as scarce as before.
const BUBBLE_ODDS=[30,20,50],STIR_ODDS=[48,17,35],BLIND_ODDS=[70.5,14.5,15,0];
// Is this spot the kind of place a group keeps to?
function inZone(T,zone,x,y){
 const p=clamp(Math.floor(y/DEEP2),0,ROWS-1)*COLS+clamp(Math.floor(x/PLOT),0,COLS-1);
 if(zone==='mana')return true;if(zone==='tebal')return T.thickOf[p]>.9;if(zone==='hujung')return T.ends.has(p);
 if(zone==='lopak')return T.thickOf[p]<.4||T.pools[p].r>.62&&hop(x,y,T.pools[p].x,T.pools[p].y)<T.pools[p].r+.1;
 return T.banks.some(b=>offBank(b,x,y)<.75)
}
const offBank=([a,b,c,d],x,y)=>{const l=(c-a)**2+(d-b)**2,k=l?clamp(((x-a)*(c-a)+(y-b)*(d-b))/l,0,1):0;return hop(x,y,a+(c-a)*k,b+(d-b)*k)};
const turnTo=(T,o)=>{const to=Math.atan2(o.y-T.y,o.x-T.x);return Math.atan2(sin(to-T.a),cos(to-T.a))};
const spotOf=T=>({x:T.x+cos(T.a)*AHEAD,y:T.y+sin(T.a)*AHEAD});
// True when a circle at x, y touches a bank.
function onBank(T,x,y,r=.13){
 if(T.paya)return payaSd(x,y)<r;
 if(x<.2||y<.2||x>FIELD_W-.2||y>FIELD_H-.2)return true;
 for(const [a,b,c,d] of T.banks){if(x<a-.6||x>c+.6||y<b-.6||y>d+.6)continue;const l=(c-a)**2+(d-b)**2,k=l?clamp(((x-a)*(c-a)+(y-b)*(d-b))/l,0,1):0;if(hop(x,y,a+(c-a)*k,b+(d-b)*k)<.15+r)return true}
 return false
}
// The net would land on a bank: nothing to scoop there, so no scoop is spent.
function dryNet(T){if(!T.banks||T.train||guarded(T))return false;const p=spotOf(T);return onBank(T,p.x,p.y,-.03)&&!hartaNear(T)&&!T.fish.some(f=>hop(f.x,f.y,p.x,p.y)<GRAB)}
function clearWay(T,x,y,a,b){const n=Math.ceil(hop(x,y,a,b)/.12);for(let i=1;i<=n;i++)if(onBank(T,x+(a-x)*i/n,y+(b-y)*i/n,.1))return false;return true}
// kind -1: something moving on its own. 0 to 3: under white, purple, gold or red bubbles, mostly in front of the player.
// From the top of a bank both sides are in reach, so there the way need not be free of banks.
// ahead: only where the player can see it now, and the best of several such spots, with the least rice in the way.
// first: the Epic of the very first trip. It comes up anywhere, waits long and cannot be frightened away.
function addFish(T,rnd,kind,start=false,ahead=false,first=false){
 const life=first?75:kind<0?25+rnd()*30:signs[kind][0]*1.3,far=kind<0?3:AHEAD+clamp(CREEP*life*.75,.6,2.7),low=kind<0?(start?1.2:1.9):1.75,good=[],high=onBank(T,T.x,T.y,.12);let group='';
 for(let i=0;i<(ahead?220:140)&&good.length<(ahead?7:1);i++){
  const a=T.a+(rnd()-.5)*(ahead?1.15:kind>=0&&rnd()<.8?1.7:2*PI),d=low+rnd()*(far-low),x=T.x+cos(a)*d,y=T.y+sin(a)*d;
  if(onBank(T,x,y,.22)||kind>=0&&!high&&!clearWay(T,T.x,T.y,x,y)||T.fish.some(f=>hop(f.x,f.y,x,y)<.35))continue;
  // Rare kinds only come up where they like to be.
  let g='';if(first){const l=groupsNow(T.sky);g=l[Math.floor(rnd()*l.length)]}else if(kind===1){const l=groupsNow(T.sky).filter(k=>inZone(T,zones[k],x,y));if(!l.length)continue;g=l[Math.floor(rnd()*l.length)];if(g==='siang'&&rnd()<.4)return null}
  if(kind===2&&!(T.legend&&(T.time<T.legendBy||inZone(T,T.legend.zone,x,y))))continue;
  good.push([ahead?riceBefore(T,x,y).length:0,x,y,g])
 }
 if(!good.length)return null;const [,x,y,g]=good.sort((p,q)=>p[0]-q[0])[0];group=g;
 const roll=kind===0?pick(BUBBLE_ODDS,rnd):kind<0?pick(STIR_ODDS,rnd):2,rank=kind>0?kind+1:rnd()<(kind<0?.017:.072)?1:0;
 // Some bubbles are only gas from the mud, and some stirs are only a frog.
 const f={x,y,kind,life,full:life,fear:0,scares:0,seed:rnd()*9,a:rnd()*2*PI,v:.04,turn:rnd()*2,stir:rnd()*4,gas:roll<2?['trash','useful'][roll]:'',data:roll<2?null:wildFish(0,rank,rnd,T.sky,group)};
 // The last stems that would still hide it lie down.
 if(ahead)for(const o of riceBefore(T,x,y))o.down=true;
 T.fish.push(f);if(kind>=0)T.events.push(['bubble',f]);return f
}
// The rice between the player's eyes and a spot on the water.
function riceBefore(T,x,y){
 const dx=x-T.x,dy=y-T.y,d=Math.hypot(dx,dy)||1;
 return T.tufts.filter(g=>{const k=((g.x-T.x)*dx+(g.y-T.y)*dy)/d;return !g.down&&k>.3&&k<d+.05&&Math.abs((g.x-T.x)*dy-(g.y-T.y)*dx)/d<.2})
}
function sawahBubble(T,rnd=Math.random,force=-1){
 const k=force>=0?force:pick(places[0][3],rnd),far=(T.blind||0)>5,f=addFish(T,rnd,k,false,!far)||(force<0&&k?addFish(T,rnd,0,false,!far):null);
 // Facing a bank there is no room ahead: try again a moment later, and after a few times take any spot.
 T.blind=f?0:(T.blind||0)+1;return f
}
// The first trip of a player: an Epic, for sure, a few seconds after the start.
function firstTrip(T){T.firstDue=SAWAH_TIME-14;T.snakeDue=T.leechDue=-1;return T}
// After DRY trips without an Epic: one comes up during the second or third minute, the same way.
function sureTrip(T,rnd=Math.random){T.sureDue=SAWAH_TIME-50-rnd()*80;T.snakeDue=T.leechDue=-1;return T}
const senseOf=f=>f.kind<0?1:signs[f.kind][1];
// Frighten a fish: it shoots into the nearest rice clump and hides, or leaves after the third time.
function bolt(T,f,rnd){
 if(f.dash>0)return;
 f.fear=.35;f.scares++;f.dash=.9;f.away=Math.atan2(f.y-T.y,f.x-T.x)+(rnd()-.5)*.5;f.home=null;
 if(f.scares<3){let best=1.5;for(const g of T.tufts){const d=hop(g.x,g.y,f.x,f.y);if(d<best&&d>.18&&hop(g.x,g.y,T.x,T.y)>.8&&clearWay(T,f.x,f.y,g.x,g.y)){best=d;f.home=g}}}
 T.events.push(['dart',f])
}
// input: x to the side, y forward (up is minus). turn: how far the view was dragged, in radians.
function sawahStep(T,dt,input,rnd=Math.random){
 if(T.mode!=='basket'&&T.mode!=='show')beastStep(T,dt,rnd);
 rainStep(T,dt,rnd);if(T.harta)hartaStep(T,dt);
 if(T.held){input={x:0,y:0};T.turn=0}
 if(T.mode==='walk'||T.mode==='dip'){
  if(T.mode==='walk'){
   T.time=Math.max(0,T.time-dt);
   T.a+=(T.turn||0)+input.x*Math.abs(input.x)*1.1*dt;T.turn=0;
   // In practice the view leans towards the bubble by itself while the player walks.
   if(T.aim){const off=turnTo(T,T.aim);if(Math.abs(off)<1&&(Math.hypot(input.x,input.y)>.12||Math.abs(off)<.35))T.a+=off*Math.min(1,dt*2)}
   const m=Math.min(1,Math.hypot(input.x,input.y)),want=gait(T,m);let thick=0;
   for(const g of T.tufts){const n=hop(g.x,g.y,T.x+cos(T.a)*.25,T.y+sin(T.a)*.25)<.34;if(n){thick++;if(!g.near&&T.v>.05)T.events.push(['brush'])}g.near=n}
   T.thick=(T.thick||0)+((thick?1:0)-(T.thick||0))*Math.min(1,dt*4);
   const up=onBank(T,T.x,T.y,.02);if(up&&!T.up&&T.v>.05)T.events.push(['brush']);T.up=up;T.climb=(T.climb||0)+((up?1:0)-(T.climb||0))*Math.min(1,dt*6);
   T.v+=(want*(1-T.thick*.3)*(1-T.climb*.35)*(T.leech?.6:1)-T.v)*Math.min(1,dt*(want>T.v?3.2:5));
   if(want)T.dir=T.a+Math.atan2(input.x*.75,-input.y);
   if(T.v>.01){
    // Mud holds the foot: each stride surges, then slows.
    const was=Math.floor(T.step);T.step+=T.v*dt*2.6;const push=.62+.76*Math.abs(sin(T.step*PI))**1.5,d=T.dir??T.a,s=T.v*push*dt,nx=T.x+cos(d)*s,ny=T.y+sin(d)*s;
    // The banks between the plots are low: the player steps over them, a little slower. Only the edge of the field stops him.
    const inside=(x,y)=>x>.3&&y>.3&&x<FIELD_W-.3&&y<FIELD_H-.3;if(inside(nx,T.y))T.x=nx;if(inside(T.x,ny))T.y=ny;
    if(Math.floor(T.step)!==was){const side=Math.floor(T.step)%2?1:-1,q={x:T.x+cos(T.a)*.45-sin(T.a)*side*.16,y:T.y+sin(T.a)*.45+cos(T.a)*side*.16};T.events.push(['wade',T.v>CREEP]);T.rings.push({...q,t:0,big:T.v>CREEP});T.mud.push({...q,t:T.v>CREEP?0:1.6})}
   }
   if((T.next-=dt)<=0){T.next=18+rnd()*16;if(T.fish.filter(f=>f.kind>=0).length<2&&!T.snake&&!T.firstDue&&!T.first&&!sawahBubble(T,rnd))T.next=1.2}
   if(T.first&&!T.fish.includes(T.first)){T.first=T.aim=null;if(!T.gotFirst)T.firstDue=T.time-4}
   if(T.sureDue&&T.time<T.sureDue){T.sureDue=0;T.firstDue=T.time}
   if(T.firstDue&&T.time<T.firstDue){T.firstDue=T.time-1.2;const f=addFish(T,rnd,1,false,true,true);if(f){f.still=true;T.first=T.aim=f;T.firstDue=0;T.events.push(['lucky'])}}
   if(T.time<T.legendDue&&!T.snake){T.legendDue=T.time-2;if(T.time<T.legendBy||inZone(T,T.legend.zone,T.x+cos(T.a),T.y+sin(T.a))||inZone(T,T.legend.zone,T.x,T.y))if(rnd()<.35?callSnake(T,rnd,2):sawahBubble(T,rnd,2))T.legendDue=-1}
   if(T.time<T.peekDue&&!T.snake&&!T.train){T.peekDue=-1;const dir=rnd()<.5?1:-1,a=T.a+(rnd()-.5)*.5;T.peek={t:0,dir,x:T.x+cos(a)*4.3,y:T.y+sin(a)*4.3};T.events.push(['peek'])}
   if(T.time<T.mythDue&&!T.snake){T.mythDue=T.time-2;if(rnd()<.35?callSnake(T,rnd,3):sawahBubble(T,rnd,3))T.mythDue=-1}
   if((T.spawn-=dt)<=0){T.spawn=9+rnd()*9;if(T.fish.filter(f=>f.kind<0).length<3)addFish(T,rnd,-1)}
  }
  const p=spotOf(T);
  for(const f of T.fish){
   if(f.guard)continue;
   const d=Math.min(hop(f.x,f.y,p.x,p.y),hop(f.x,f.y,T.x,T.y));
   if(T.mode==='walk')f.life-=dt;
   const near=clamp(1-d/.95,0,1);
   if(!f.hidden)f.fear=clamp(f.fear+(clamp((T.v-CREEP)/(WADE-CREEP),0,1)*near*3.4*senseOf(f)-.2)*dt,0,1);
   if(f.still)f.fear=Math.min(f.fear,.8);
   if(f.fear>=1)bolt(T,f,rnd);
   if(f.dash>0){
    f.dash-=dt;const to=f.home?Math.atan2(f.home.y-f.y,f.home.x-f.x):f.away,s=1.05*Math.min(1,f.dash+.35)*dt;
    if(!onBank(T,f.x+cos(to)*s,f.y+sin(to)*s,.05)){f.x+=cos(to)*s;f.y+=sin(to)*s}
    if((f.wake=(f.wake||0)-dt)<0){f.wake=.07;T.rings.push({x:f.x,y:f.y,t:.25,big:false,fast:true})}
    if(f.home&&hop(f.x,f.y,f.home.x,f.home.y)<.05){f.dash=0;f.hidden=5+rnd()*5}
    else if(f.dash<=0){if(f.scares>=3)f.gone=1;else if(f.home)f.dash=.3}
   }else if(f.hidden){f.hidden-=dt;f.fear=0;if(f.hidden<=0){f.hidden=0;f.home=null}}
   else{
    if((f.turn-=dt)<0){f.turn=1.5+rnd()*3;f.a+=(rnd()-.5)*2;f.v=f.kind<0&&rnd()<.6?.03+rnd()*.03:.006}
    const x=f.x+cos(f.a)*f.v*dt,y=f.y+sin(f.a)*f.v*dt;if(onBank(T,x,y,.12))f.a+=2+rnd();else{f.x=x;f.y=y}
    if(f.kind<0&&(f.stir-=dt)<0){f.stir=5+rnd()*6;f.shown=1.6;T.rings.push({x:f.x,y:f.y,t:0,big:true,stir:true});T.events.push(['stir',f])}
   }
   if(f.shown>0)f.shown-=dt;
   if(f.life<=0){f.gone=1;if(f.kind>0)T.events.push(['late',f])}
   if(f.kind<0&&hop(f.x,f.y,T.x,T.y)>4)f.gone=1
  }
  T.fish=T.fish.filter(f=>!f.gone)
 }
 if(T.mode==='dip'){
  T.v*=.85;T.dip+=dt;
  if(!T.checked&&T.dip>=.36){T.checked=true;sawahScoop(T,rnd)}
  if(T.dip>=1&&T.mode==='dip')T.mode='basket'
 }
 if(T.peek&&(T.peek.t+=dt)>PEEK){T.peek=null;T.events.push(['peeked'])}
 for(const [k,n] of [['mud',4],['rings',1.5],['used',40]])T[k]=T[k].filter(o=>(o.t+=dt)<n)
}
function sawahScoop(T,rnd=Math.random){
 T.slow=false;const p=spotOf(T),f=T.fish.filter(o=>hop(o.x,o.y,p.x,p.y)<GRAB).sort((a,b)=>b.kind-a.kind)[0],stale=T.used.some(o=>hop(o.x,o.y,p.x,p.y)<.3);
 for(const o of T.fish)if(o!==f&&!o.hidden&&!o.guard&&hop(o.x,o.y,p.x,p.y)<.8){o.fear+=.5;if(o.fear>=1)bolt(T,o,rnd)}
 T.used.push({...p,t:0});
 // The python's fish only comes up after a full, quiet hold.
 if(f?.guard&&!(T.snake?.fill>=1))return fillBasket(T,'trash',null,rnd);
 if(f?.guard){const s=T.snake;f.guard=false;T.fish=T.fish.filter(o=>o!==f);snakeLeaves(T,s);return fillBasket(T,'fish',f.data,rnd)}
 // In the rice there is room to slip away: about half the time it shoots out again.
 if(f&&f.hidden&&rnd()<.5){f.hidden=0;f.home=null;f.dash=0;bolt(T,f,rnd);T.events.push(['slip']);return fillBasket(T,'trash',null,rnd)}
 if(f){T.fish.splice(T.fish.indexOf(f),1);if(f===T.first){T.gotFirst=true;T.first=T.aim=null}return fillBasket(T,f.gas==='trash'&&rnd()<.14?'eel':f.gas||'fish',f.data,rnd)}
 if(T.harta&&hartaNear(T))return hartaScoop(T,rnd);
 let r=pick(stale?[95,5,0,0]:BLIND_ODDS,rnd);T.stale=stale;
 if(!r&&!stale&&rnd()<.14)r=4;
 fillBasket(T,['trash','useful','fish','fish','eel'][r],r===2||r===3?wildFish(0,r-2,rnd,T.sky):null,rnd)
}

// ---- Water, drawn by the graphics chip ----
// Falls back to a plain colour where WebGL is missing.
// Drops by steps when the phone cannot keep up.
let quality=1,slow=0;
const SKY=.272,EYE=.65,LENS=.95;
let lake=null;
const waterCode=`precision highp float;
uniform vec2 size,eye;uniform float yaw,sky,t;uniform sampler2D tile,pano;uniform vec4 ring[14],mud[10],pool[6];
float wob(vec2 p){return sin(p.x*7.+t*1.3+sin(p.y*5.-t))*.5+sin(p.y*9.-t*1.7+sin(p.x*6.))*.5;}
void main(){
 vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);float down=q.y-sky*size.y;if(down<.5){gl_FragColor=vec4(0.);return;}
 float F=.95*size.y,z=.65*size.y/down,sx=(q.x-size.x*.5)/F;vec2 f=vec2(cos(yaw),sin(yaw)),r=vec2(-f.y,f.x),w=eye+f*z+r*sx*z;
 float bump=0.,foam=0.;
 for(int i=0;i<14;i++){vec4 g=ring[i];if(g.w<=0.)continue;float d=distance(w,g.xy),R=.05+g.z*.42,b=(d-R)/(.02+g.z*.03);float e=exp(-b*b)*g.w*(1.-g.z/1.5);bump+=e*sin(b*3.);foam+=e*(.55+.45*sin(atan(w.y-g.y,w.x-g.x)*5.+t*3.))*.6+.2*exp(-pow((d-R*.55)/.02,2.))*g.w*(1.-g.z/1.5);}
 float calm=1./(1.+z*z*.12);vec2 shift=vec2(wob(w),wob(w.yx+3.))*.012+bump*.035;
 vec3 c=texture2D(tile,(w+shift)*vec2(.465,.95)).rgb;
 c*=.86+.16*sin(w.x*1.7+sin(w.y*1.3)*2.)*sin(w.y*2.1+w.x*.6);
 for(int i=0;i<6;i++){float d=distance(w,pool[i].xy)/pool[i].z;c*=1.-.62*exp(-d*d*1.4);}
 for(int i=0;i<10;i++){vec4 m=mud[i];if(m.w<=0.)continue;float d=distance(w+shift*3.,m.xy)/(.16+.1*m.z);c=mix(c,vec3(.42,.30,.15),.72*exp(-d*d)*(1.-m.z/4.));}
 // Broken sun on the bottom, then sky and trees mirrored more strongly further away.
 float s=pow(max(0.,1.-abs(sin(w.x*6.+sin(w.y*8.+t)*1.2+t*.5))),7.)+pow(max(0.,1.-abs(sin(w.y*7.+sin(w.x*7.-t)*1.3-t*.4))),7.);c+=vec3(1.,.9,.55)*s*.10*calm;
 float mir=clamp((z-.9)/5.,0.,.62)+.07;vec2 u=vec2((yaw+atan(sx)*1.03)/6.28318+shift.x*(1.+z*.4)*.35,1.-min(.98,down/size.y*1.25+shift.y*3.));
 c=mix(c,texture2D(pano,u).rgb*vec3(.86,.92,.78),mir);
 c+=vec3(.9,1.,.88)*foam*.42;
 c=mix(c,vec3(.52,.60,.30),clamp((z-5.)/9.,0.,.75));
 gl_FragColor=vec4(c,1.);
}`;
function makeLake(){
 const can=document.createElement('canvas'),gl=can.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return {can:null};
 const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 try{
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,waterCode));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const L={can,gl,u:n=>gl.getUniformLocation(p,n),ready:0},an=gl.getExtension('EXT_texture_filter_anisotropic');
  L.at={};for(const n of ['size','eye','yaw','sky','t','ring','mud','pool'])L.at[n]=L.u(n);
  const tex=(slot,img,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.uniform1i(L.u(slot?'pano':'tile'),slot)};
  L.load=()=>{if(L.ready||!loaded(art.sawah)||!loaded(art.pano))return;tex(0,art.sawah,1024,512);tex(1,art.pano,2048,256);L.ready=1};
  can.addEventListener('webglcontextlost',e=>{e.preventDefault();lake=null});return L
 }catch{return {can:null}}
}
function drawLake(T,W,H,hz,ex,ey){
 lake??=makeLake();const L=lake;if(!L.can||(L.load(),!L.ready)){const m=pc.createLinearGradient(0,hz,0,H);m.addColorStop(0,'#8d9a5a');m.addColorStop(.4,'#6d6a30');m.addColorStop(1,'#4f4a1e');pc.fillStyle=m;pc.fillRect(0,hz,W,H-hz);return}
 const {gl,can,at}=L,k=Math.min(1.5,devicePixelRatio)*quality,w=Math.round(W*k),h=Math.round(H*k);if(can.width!==w||can.height!==h){can.width=w;can.height=h}gl.viewport(0,0,w,h);
 const pack=(list,n,f)=>{const a=new Float32Array(n*4);list.slice(-n).forEach((o,i)=>a.set(f(o),i*4));return a};
 gl.uniform2f(at.size,w,h);gl.uniform2f(at.eye,ex,ey);gl.uniform1f(at.yaw,T.a%(2*PI));gl.uniform1f(at.sky,hz/H);gl.uniform1f(at.t,t%1000);
 gl.uniform4fv(at.ring,pack(T.rings,14,r=>[r.x,r.y,r.t,r.stir?1.1:r.fast?.9:r.big?.8:.5]));gl.uniform4fv(at.mud,pack([...T.used.map(u=>({x:u.x,y:u.y,t:u.t/10})),...T.mud],10,m=>[m.x,m.y,m.t,1]));gl.uniform4fv(at.pool,pack([...T.pools].sort((a,b)=>hop(b.x,b.y,ex,ey)-hop(a.x,a.y,ex,ey)),6,p=>[p.x,p.y,p.r*1.3,1]));
 gl.drawArrays(gl.TRIANGLES,0,3);pc.drawImage(can,0,0,W,H)
}

// ---- The rest of the picture ----
// Smaller copies for rice further off, already hazy. Nearest first in each list.
const riceSet={};
function riceOf(pic){
 if(riceSet[pic])return riceSet[pic];const im=art['rice'+pic];if(!loaded(im))return null;
 const make=(h,haze)=>{const c=document.createElement('canvas');c.height=h;c.width=Math.round(h*.64);const x=c.getContext('2d');x.drawImage(im,0,0,c.width,h);if(haze){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(158,176,104,'+haze+')';x.fillRect(0,0,c.width,h)}return c};
 return riceSet[pic]=[make(1000,0),make(460,.05),make(230,.15),make(110,.34)]
}
// How the rice in front opens: 0 closed, 1 pushed right aside.
const openAt=(X,Z)=>clamp((1.75-Z)/.8,0,1)*clamp(1-(Math.abs(X)-.3)/.45,0,1);
function drawClump(T,g,X,Z,S,W,H,hz){
 const set=riceOf(g.pic);if(!set)return;
 const F=LENS*S,h=g.size*F/Z,w=h*.64,fish=!g.far&&T.fish.find(f=>f.hidden&&f.home===g),shake=(fish&&(t+fish.seed)%.95<.5?sin(t*38)*.07:0)+(T.snake&&!g.far&&hop(g.x,g.y,T.snake.x,T.snake.y)<.34?sin(t*30+g.x*9)*.1:0);
 if(!g.far){const want=openAt(X,Z);g.part+=(want-g.part)*.16}
 if(!g.side||g.part<.05)g.side=X<0?-1:1;
 if(!g.far)g.flat=(g.flat||0)+((g.down?1:0)-(g.flat||0))*.07;const flat=g.flat||0,side=g.side,part=g.part,x=W/2+(X+side*part*.2)*F/Z,y=hz+EYE*S/Z;if(x<-w*1.6||x>W+w*1.6)return;
 const im=set[h>520?0:h>250?1:h>120?2:3],lean=sin(t*1.25+g.x*1.1+g.sway*.3)*.035+shake+side*part*(.8+.1*sin(t*2+g.sway)),low=1-part*.3,lay=art[g.pic%2?'lay1':'lay2'];
 if(flat>.02&&loaded(lay)&&Math.floor(g.sway*97)%3===0){const q=h*(g.pic%2?.5:.62),v=q*lay.naturalHeight/lay.naturalWidth*.62,c=lay.naturalWidth*.07;pc.save();pc.globalAlpha=Math.min(1,flat*1.3)*clamp((Z-.42)/.28,0,1);pc.translate(x-side*q*.12,y+sin(t*1.4+g.sway)*h*.004);pc.scale(side,1);pc.drawImage(lay,c,0,lay.naturalWidth-c,lay.naturalHeight,0,-v*.72,q,v);pc.restore()}
 const stand=clamp(1-flat*1.5,0,1);if(stand<=0){pc.globalAlpha=1;return}
 if(Z<4.5*quality&&!g.far){pc.save();pc.globalAlpha=.26*(1-part*.6)*stand;pc.translate(x,y-h*.012);pc.transform(g.flip?-1:1,0,-lean*.8,-.42,0,0);pc.drawImage(set[2],-w/2,-h,w,h);pc.restore()}
 if(fish&&Z<4){pc.strokeStyle='#eafff4';pc.lineWidth=2;for(let i=0;i<2;i++){const q=(t*.9+i/2)%1;pc.globalAlpha=(1-q)*.6;pc.beginPath();pc.ellipse(x,y,h*(.07+q*.2),h*(.02+q*.06),0,0,2*PI);pc.stroke()}}
 pc.save();pc.globalAlpha=clamp((Z-.42)/.28,0,1)*stand;pc.translate(x,y);pc.transform(g.flip?-1:1,0,-lean,low,0,0);pc.drawImage(im,-w/2,-h*.985,w,h);pc.restore();pc.globalAlpha=1
}
// The white nest, tinted once for each kind of bubble.
const foamSet=[];
function foamOf(k){
 if(foamSet[k])return foamSet[k];const im=art.foam;if(!loaded(im))return null;
 const c=document.createElement('canvas'),x=c.getContext('2d');c.width=im.naturalWidth;c.height=im.naturalHeight;x.drawImage(im,0,0);
 if(k){x.globalCompositeOperation='multiply';x.fillStyle=signs[k][2];x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0)}
 return foamSet[k]=c
}
function drawFoam(f,x,y,Z,S){
 // Bubbles lie flat on the water: wide rings, small round bubbles.
 const k=f.kind,c=signs[k][2],F=LENS*S/Z,R=F*(.07+k*.014),fade=Math.min(1,(f.full-f.life)*3,f.life/2),jit=f.fear>.35?sin(t*40)*2:0;x+=jit;
 if(k){pc.save();pc.translate(x,y);pc.scale(1,.42);glow(0,0,R*(3+.4*sin(t*5)),c,.6*fade);pc.restore()}
 pc.strokeStyle=c;pc.lineWidth=k?2.6:1.9;
 for(let i=0;i<2+k;i++){const q=(t*(.45+k*.12)+i/(2+k)+f.seed)%1;pc.globalAlpha=(1-q)*.75*fade;pc.beginPath();for(let j=0;j<=30;j++){const a=j/30*2*PI,r=R*(.6+q*1.7)*(1+(k>2?.09:k?.04:0)*sin(a*5+t*7+i));pc.lineTo(x+cos(a)*r,y+sin(a)*r*.36)}pc.stroke()}
 const nest=foamOf(k);if(nest){const w=R*(1.75+.05*sin(t*3+f.seed)),h=w*.5;pc.globalAlpha=fade*.95;pc.drawImage(nest,x-w/2,y-h/2-R*.04,w,h)}
 for(let i=0;i<4+k;i++){const q=(t*(.7+.3*sin(i*5+f.seed))+i*.618)%1,a=i*2.4+f.seed,d=R*.85*Math.sqrt((i*.37)%1),r=F*(.005+.007*((i*.53)%1))*(.4+q),px=x+cos(a)*d,py=y+sin(a)*d*.4-r*.5;pc.globalAlpha=fade*(q>.85?(1-q)/.15:.95);pc.beginPath();pc.arc(px,py,r,0,2*PI);pc.fillStyle=k?c+'99':'#eaffff88';pc.fill();pc.lineWidth=1.2;pc.strokeStyle='#ffffffee';pc.stroke();pc.fillStyle='#fff';pc.fillRect(px-r*.45,py-r*.5,Math.max(1.5,r*.3),Math.max(1.5,r*.3))}
 pc.globalAlpha=1;
 if(f.fear>.3){pc.font='800 '+Math.round(S*.075)+'px Nunito,system-ui';pc.textAlign='center';pc.lineWidth=4;pc.strokeStyle='#00161bd0';pc.fillStyle=f.fear>.65?'#ff7a5c':'#ffd766';pc.strokeText('!',x,y-R-S*.03);pc.fillText('!',x,y-R-S*.03)}
}
function drawHands(x,y,r,tilt=0,flat=1){
 const im=art.hands;if(!loaded(im))return;const k=r/256.3;pc.save();pc.translate(x,y);pc.rotate(tilt);pc.scale(1,flat);pc.drawImage(im,-556.5*k,-270*k,im.naturalWidth*k,im.naturalHeight*k);pc.restore()
}
// The button for walking slowly. It glows near anything that is easily frightened, and who hurries towards it is told in time.
const HURRY=3.4,hurryText=['BUIH di depan','Buih UNGU di depan','Buih EMAS di depan','Buih MERAH! MYTHIC!'];
function ahead(T){
 if(T.mode!=='walk')return null;const s=T.snake;
 if(s?.phase==='circle'&&hop(s.cx,s.cy,T.x,T.y)<HURRY)return {id:s,text:'ULAR SAWA di depan',ink:'#ffc22e'};
 const f=T.fish.filter(f=>f.kind>=0&&!f.hidden&&!f.guard&&!(f.dash>0)&&hop(f.x,f.y,T.x,T.y)<HURRY&&Math.abs(turnTo(T,f))<.8).sort((a,b)=>b.kind-a.kind||hop(a.x,a.y,T.x,T.y)-hop(b.x,b.y,T.x,T.y))[0];
 return f?{id:f,text:hurryText[f.kind],ink:signs[f.kind][2]}:null
}
function slowLook(T){
 const b=$('slow'),e=$('hurry'),on=!!T.slow,it=on?null:ahead(T),fast=!!it&&T.v>CREEP*1.05&&!T.train&&!peril(T);
 if(b.hidden)b.hidden=false;if(b.classList.contains('on')!==on){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}b.classList.toggle('ask',!!it);b.classList.toggle('now',fast);
 if(e.hidden===fast)e.hidden=!fast;
 if(fast){if(e.dataset.say!==it.text){e.dataset.say=it.text;e.style.setProperty('--ink',it.ink);e.lastElementChild.textContent=it.text}if(T.hurried!==it.id){T.hurried=it.id;sfx('beware')}}
}
function drawSawah(T,W,H){
 const S=H;T.shake=(T.shake||0)*.88;if(!T.life)T.life={fry:[],leaves:[],drops:[],fly:null,wait:3,frog:2,bug:1};
 const walk=T.v/WADE,bob=Math.abs(sin(T.step*PI))*.013*walk,swing=sin(T.step*PI),hz=(SKY+.045*(T.climb||0)+bob+T.shake*cos(t*53)*.012+sin(t*1.1)*.0015)*S,F=LENS*S,ca=cos(T.a),sa=sin(T.a);
 const ex=T.x-sa*swing*.012*walk,ey=T.y+ca*swing*.012*walk;
 const see=(x,y)=>{const a=x-ex,b=y-ey;return [-a*sa+b*ca,a*ca+b*sa]},at=(X,Z)=>[W/2+X*F/Z,hz+EYE*S/Z];
 // Hills, trees and the house: the house always lies the same way, so it helps to find north.
 const cam=sceneView(T,see,S,hz);if(cam){pc.save();pc.translate(W/2,cam.y);pc.scale(cam.z,cam.z);pc.translate(-W/2,-cam.y)}
 pc.fillStyle='#93a35c';pc.fillRect(0,0,W,H);
 if(loaded(art.pano)){const pw=2*PI*F/1.03,ph=hz+3,x0=W/2-((T.a%(2*PI)+2*PI)%(2*PI))/(2*PI)*pw;for(let x=x0-pw;x<W;x+=pw)if(x+pw>0)pc.drawImage(art.pano,x,-S*.02,pw+1,ph+S*.02)}
 drawLake(T,W,H,hz,ex,ey);
 // Everything that stands up, far to near.
 const all=[];
 const put=(o,kind,x,y,limit)=>{if(Math.abs(x-ex)>limit||Math.abs(y-ey)>limit)return;const [X,Z]=see(x,y);if(!kind&&Z>8&&o.sway>4)return;if(Z>.3&&Z<limit&&Math.abs(X)<Z*1.12+.9)all.push([Z,X,o,kind])};
 for(const g of T.far)put(g,0,g.x,g.y,quality<.8?8:13);for(const g of T.tufts)put(g,0,g.x,g.y,quality<.6?8:13);for(const c of T.clods)put(c,1,c.x,c.y,10);for(const f of T.fish)if(f.kind>=0&&!f.hidden&&!(f.dash>0))put(f,2,f.x,f.y,8);
 if(T.harta)put(T.harta,4,T.harta.x,T.harta.y,7);spotFace={x:T.x,y:T.y,a:T.a};if(T.snake)put(T.snake,3,T.snake.x,T.snake.y,9);
 // Rice that lies down is under the python, not in front of it.
 const deep=o=>o[0]+(!o[3]&&o[2].flat>.4?.8:0);all.sort((a,b)=>deep(b)-deep(a));
 for(const [Z,X,o,kind] of all){
  if(!kind)drawClump(T,o,X,Z,S,W,H,hz);
  else if(kind===1){const im=art['bank'+o.pic],[x,y]=at(X,Z),s=o.s*F/Z*1.25;if(loaded(im)){pc.save();pc.translate(x,y);pc.scale(o.flip?-1:1,1);pc.globalAlpha=clamp((Z-.3)/.3,0,1);pc.drawImage(im,-s/2,-s*.36,s,s*.5);const w=art['tuft'+(1+o.pic%3)];if(o.pic!==4&&Z<6&&loaded(w)){const h=s*(.5+o.pic*.06);pc.transform(1,0,-sin(t*1.3+o.x*2)*.06,1,0,0);pc.drawImage(w,-h*.5+s*(o.pic-2)*.14,-s*.2-h*.9,h,h)}pc.restore();pc.globalAlpha=1}}
  else if(kind===4)drawMound(o,X,Z,S,W,hz);
  else if(kind===3)drawSnake(T,o,X,Z,S,hz,W,see);
  else{const [x,y]=at(X,Z);drawFoam(o,x,y,Z,S)}
 }
 for(const d of T.life.drops){const [X,Z]=see(d.x,d.y);if(Z<.25)continue;const [x,y]=at(X,Z);pc.fillStyle='#f2fffbe0';pc.beginPath();pc.arc(x,y-d.z*F/Z,(1.4+d.r*2)/Math.max(.6,Z),0,2*PI);pc.fill()}
 if(T.aim&&T.mode==='walk'){const [X,Z]=see(T.aim.x,T.aim.y);if(Z>.4){const [x,y]=at(X,Z),s=S*.05,up=y-S*(.17+.02*sin(t*6));pc.fillStyle='#ffd24a';pc.strokeStyle='#3a1c02';pc.lineWidth=4;pc.lineJoin='round';pc.beginPath();pc.moveTo(x,up+s*1.5);pc.lineTo(x-s,up);pc.lineTo(x-s*.4,up);pc.lineTo(x-s*.4,up-s*1.2);pc.lineTo(x+s*.4,up-s*1.2);pc.lineTo(x+s*.4,up);pc.lineTo(x+s,up);pc.closePath();pc.stroke();pc.fill()}}
 drawDragonflies(T,at,S,F);
 // Hands and basket: low and tilted while walking, forward and under for a scoop, then up to the eyes.
 const p=spotOf(T),near=T.mode==='walk'&&(hartaNear(T)||T.fish.some(f=>(f.kind>=0||f.hidden||f.shown>0)&&hop(f.x,f.y,p.x,p.y)<GRAB)),[tx,ty]=at(0,AHEAD);const sneaky=!!guarded(T);
 if(cam)pc.restore();
 if(T.mode==='walk'&&!sneaky){pc.save();pc.globalAlpha=near?1:.34;pc.strokeStyle=near?'#ffe16b':'#f4ffe8';pc.lineWidth=near?4.5:2;pc.setLineDash(near?[13,9]:[5,11]);pc.lineDashOffset=-t*(near?34:8);const R=GRAB*F/AHEAD*(near?1+.04*sin(t*9):1);pc.beginPath();pc.ellipse(tx,ty,R,R*.42,0,0,2*PI);pc.stroke();pc.restore()}
 if(T.mode!=='basket'){
  const dip=T.mode==='dip'?T.dip:0,sneak=sneaky?T.snake.fill*.8:0,hide=T.mode==='scene'?clamp(T.scene/.4,0,1)*clamp((SCENE-T.scene)/.5,0,1):0,out=dip?Math.max(sneak,Math.min(1,dip/.26)**.75):(T.sneakOut=(T.sneakOut||0)+(sneak-(T.sneakOut||0))*.15),down=dip?sin(clamp((dip-.12)/.52,0,1)*PI):0,lift=dip>.64?clamp((dip-.64)/.36,0,1)**.8:0,open=T.thick||0,mix=(a,b,k)=>a+(b-a)*k;
  // Pushing through rice: the basket tips from side to side and clears the way.
  const sway=swing*walk*(1+open*1.6),x=W/2+(sway*.014+(1-out)*open*sin(T.step*PI*.5)*.05)*S,y=mix(mix((T.leech?.83:.905)*S+Math.abs(swing)*.014*walk*S+sin(t*1.5)*.004*S+hide*.5*S,ty+.02*S,out),.55*S,lift),r=mix(mix(.2,.17,out),.424,lift)*S,flat=mix(mix(.74,.62,out),1,lift);
  if(dip>.14&&dip<.62&&loaded(art.splash)){const q=(dip-.14)/.48,w=r*(2.1+q*1.3),h=w*art.splash.naturalHeight/art.splash.naturalWidth*(.5+sin(q*PI)*.9);pc.globalAlpha=Math.min(1,q*6,(1-q)*2)*.9;pc.drawImage(art.splash,x-w/2,y-h*.86-r*flat*.25,w,h);pc.globalAlpha=1}
  drawHands(x,y,r,(1-out)*(sway*.045+open*sin(T.step*PI*.5)*.1),flat);
  if(down>.2&&!lift){const q=(down-.2)/.8;pc.save();pc.globalAlpha=q*.66;pc.fillStyle='#69602c';pc.beginPath();pc.ellipse(x,y,r*.99,r*.97*flat,0,0,2*PI);pc.fill();pc.globalAlpha=q*.85;pc.strokeStyle='#f6fff2';pc.lineWidth=5;pc.beginPath();for(let i=0;i<=40;i++){const a=i/40*2*PI,e=1.03+.035*sin(a*7+t*20);pc.lineTo(x+cos(a)*r*e,y+sin(a)*r*e*flat)}pc.stroke();pc.restore()}
 }
 drawSkyFx(T,W,H,hz,S,see);if(T.harta)drawGlint(T,see,S,W,H,hz);if(T.peek)drawPeek(T.peek,see,at,S,F);
 $('scoop').classList.toggle('near',near);slowLook(T);
 const v=pc.createRadialGradient(W/2,H*.5,H*.5,W/2,H*.5,W*.68);v.addColorStop(0,'#0a140400');v.addColorStop(1,'#0a140480');pc.fillStyle=v;pc.fillRect(0,0,W,H);
 if(T.leech&&T.mode==='walk')drawLeech(T,W,H);
 if(T.mode==='walk')drawGaze(T,W,H);
 if(sneaky&&T.mode==='walk')drawSneak(T,W,H,tx,ty,GRAB*F/AHEAD);
 drawBeware(T,W,H);
 if(T.mode==='bite')drawStrike(T,W,H,see,S,hz);
 if(T.mode==='scene')drawScene(T,W,H);
 const risk=peril(T),mood=risk||(sneaky&&T.mode==='walk'?'away':''),word=risk?(T.held?'Lepas!':'Jangan tekan'):sneaky?'Tahan':'Sodok';if($('scoop').textContent!==word){$('scoop').textContent=word;$('scoop').dataset.say=word.toUpperCase()}if($('scoop').dataset.gaze!==mood){$('scoop').dataset.gaze=mood;$('trip').classList.toggle('peril',!!risk)}
 if(risk&&$('tripTip').textContent)$('tripTip').textContent='';
 if(T.mode==='walk'){for(const f of T.fish)if(f.kind>=0)drawSideSign(f,see(f.x,f.y),W,H);drawPlots(T,W)}
}
// The Mythic leaps far away: a dark shape with a red shine, and a hint of its colours at the top of the leap.
let peekPics=null;
function drawPeek(o,see,at,S,F){
 const im=art.myth??=(()=>{const i=new Image;i.src='thumb/'+(looksOf(4)[0]+1)+'.webp';return i})();if(!loaded(im))return;
 peekPics??=(()=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.width=im.naturalWidth;c.height=im.naturalHeight;x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#1c0408';x.fillRect(0,0,c.width,c.height);return c})();
 const [X,Z]=see(o.x,o.y);if(Z<1)return;const [x,y]=at(X,Z),q=o.t/PEEK,u=q*2-1,k=F/Z,px=x+o.dir*u*k*1.1,py=y-(1-u*u)*k*.8,w=k*.95,h=w*im.naturalHeight/im.naturalWidth,a=clamp(Math.min(q,1-q)*9,0,1);
 pc.save();pc.globalCompositeOperation='lighter';glow(px,py,w*1.05,'#ff4a3a',.6*a);glow(x-o.dir*k*1.1,y,w*.6,'#ff4a3a',.5*(1-q));pc.globalCompositeOperation='source-over';
 for(const [sx,from] of [[-1,0],[1,.86]]){const s=(q-from)*2.6;if(s<=0||s>=1)continue;pc.strokeStyle='#fff2ee';pc.lineWidth=2;pc.globalAlpha=1-s;pc.beginPath();pc.ellipse(x+sx*o.dir*k*1.1,y,k*(.1+s*.7),k*(.04+s*.2),0,0,2*PI);pc.stroke();pc.fillStyle='#fff2ee';for(let i=0;i<9;i++){const v=(i-4)*.13;pc.beginPath();pc.arc(x+sx*o.dir*k*1.1+v*s*k*1.6,y-(s*1.6-s*s*1.9)*k*(.6+.06*((i*5)%7)),2.2,0,2*PI);pc.fill()}}
 pc.translate(px,py);pc.scale(o.dir,1);pc.rotate(u*.75);pc.globalAlpha=a;pc.drawImage(peekPics,-w/2,-h/2,w,h);pc.globalAlpha=a*.42*Math.max(0,1-Math.abs(u)*2.2);pc.drawImage(im,-w/2,-h/2,w,h);pc.restore();pc.globalAlpha=1
}
function drawDragonflies(T,at,S,F){
 if(T.snake||T.sky?.wet!=='cerah'||T.sky.slot==='malam')return;
 for(let i=0;i<2;i++){const X=sin(t*.31+i*2.6)*1.1,Z=2.1+.7*sin(t*.23+i*4),[x,y]=at(X,Z),up=(.55+.12*sin(t*1.7+i))*F/Z,s=F*.03/Z,b=sin(t*70+i)*.3,dir=cos(t*.31+i*2.6)>0?1:-1;
  // Still body, blurred wings: the picture is squeezed quickly between its two wing beats.
  const im=art.dragonfly;if(!loaded(im))continue;const w=s*2.7,h=w*im.naturalHeight/im.naturalWidth;pc.save();pc.translate(x,y-up);pc.scale(dir,.86+.14*Math.abs(b)/.3);pc.drawImage(im,-w/2,-h*.55,w,h);pc.restore()}
}
// An arrow for bubbles outside the view: at the side to turn to.
function drawSideSign(f,[X,Z],W,H){
 if(Z>.4&&Math.abs(X/Z*LENS*H)<W/2-20)return;
 const side=X<0?-1:1,x=side<0?26:W-26,y=H*(Z<0?.52:.4),s=f.kind?17+2*sin(t*8):9;
 pc.save();pc.translate(x,y);pc.scale(side,1);pc.globalAlpha=f.kind?1:.7;pc.fillStyle=signs[f.kind][2];pc.strokeStyle='#00161b';pc.lineWidth=3;pc.beginPath();pc.moveTo(s,0);pc.lineTo(-s*.7,-s*.8);pc.lineTo(-s*.3,0);pc.lineTo(-s*.7,s*.8);pc.closePath();pc.stroke();pc.fill();pc.restore()
}
// Small plan of the plots with the way the player faces.
function drawPlots(T,W){
 const k=4.4,w=FIELD_W*k,h=FIELD_H*k,x=W-w-Math.max(14,W*.03),y=62;
 pc.save();pc.translate(x,y);pc.globalAlpha=.85;pc.fillStyle='#04191ec4';pc.beginPath();pc.roundRect?.(-5,-5,w+10,h+10,8);pc.fill();
 pc.strokeStyle='#8fbf52';pc.lineWidth=1.3;for(const [a,b,c,d] of T.banks){pc.beginPath();pc.moveTo(a*k,b*k);pc.lineTo(c*k,d*k);pc.stroke()}
 for(const f of T.fish)if(f.kind>=0){pc.fillStyle=signs[f.kind][2];pc.beginPath();pc.arc(f.x*k,f.y*k,f.kind?3.4:2.4,0,2*PI);pc.fill()}
 pc.translate(T.x*k,T.y*k);pc.rotate(T.a);pc.fillStyle='#fff';pc.strokeStyle='#d33';pc.lineWidth=1.6;pc.beginPath();pc.moveTo(6,0);pc.lineTo(-3.5,-4);pc.lineTo(-1.6,0);pc.lineTo(-3.5,4);pc.closePath();pc.fill();pc.stroke();pc.restore()
}
