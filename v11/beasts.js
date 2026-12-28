// Life in the rice field: a python that guards a rare fish, eels in the basket and leeches on the hand.
// The python enters in a short scene that turns the view to it. Its fish is taken by holding Sodok while it looks away.
// Rules first (no page), then drawing. Loaded after sawah.js.
// The python guards Epic, Legendary or Mythic by place: chances in that order.
const guards=[[100,0,0],[75,25,0],[60,40,0],[50,42,8],[35,45,20]],PEEL=.1,EEL_COINS=120;
const luckyTrip=(T,rnd)=>{T.snakeDue=rnd()<.25?300-rnd()*210:-1;T.leechDue=rnd()<.55?320-rnd()*260:-1};
// By fish kind (Epic, Legendary, Mythic): seconds to hold, seconds looking away, seconds looking, chance of a feint, how long it stays, seconds of warning.
const nerve=[null,[3,1.9,1.4,1.1,.5,0,30,1.25],[4.5,1.3,1.2,1,.7,.15,36,1.05],[6,.95,1.1,.9,1,.35,44,.9]],SCENE=3.6;
// The python swims a long, flat loop behind its fish: q runs round the loop, LANE is half its width, DEEP half its depth.
const LANE=.66,DEEP=.3,FARTHER=.9,LONG=1.5;
const loopAt=(x,y,away,dir,q)=>{const side=dir*LANE*sin(q),deep=FARTHER+DEEP*cos(q);return [x+cos(away)*deep-sin(away)*side,y+sin(away)*deep+cos(away)*side]};
const enter=(x,y,away,dir)=>{const [a,b]=loopAt(x,y,away,dir,0);return [a+sin(away)*dir*1.45,b-cos(away)*dir*1.45]};
function callSnake(T,rnd=Math.random,force=0){
 if(T.snake||T.mode!=='walk')return false;
 for(let i=0;i<2000;i++){
  const a=T.a+(rnd()-.5)*(i<300?1.2:6),d=(i<450?1.85:1.2)+rnd()*.8,x=T.x+cos(a)*d,y=T.y+sin(a)*d;
  if(onBank(T,x,y,i<300?.5:.25)||!clearWay(T,T.x,T.y,x,y))continue;
  // It keeps to the far side of its fish, so that side must be open water too, and it swims in along it, never across the bubbles.
  const away=Math.atan2(y-T.y,x-T.x),on=q=>loopAt(x,y,away,1,q),room=i<300?.3:i<900?.18:.08;if([0,.8,1.6,2.4,3.14,3.9,4.7,5.5].some(q=>onBank(T,...on(q),room)))continue;
  const dir=[1,-1].sort(()=>rnd()-.5).find(q=>{const [p,o]=enter(x,y,away,q);return i>=1700||!onBank(T,p,o,.15)&&clearWay(T,p,o,...on(0))&&clearWay(T,T.x,T.y,p,o)});
  if(!dir)continue;const [sx,sy]=enter(x,y,away,dir);
  const odds=[...guards[T.place]];if(!looksOf(4).length)odds[2]=0;
  const kind=force||1+pick(odds,rnd),prize={x,y,kind,guard:true,life:98,full:99,fear:0,scares:0,seed:rnd()*9,a:0,v:0,turn:9,stir:9,gas:'',data:wildFish(T.place,kind+1,rnd,T.sky)};
  T.fish=T.fish.filter(f=>f.kind<0||hop(f.x,f.y,x,y)>1);T.fish.push(prize);
  T.snake={x:sx,y:sy,cx:x,cy:y,ang:away,dir,phase:'come',t:0,anger:0,stay:nerve[kind][6],hiss:.1,ring:0,trail:[],a:0,prize,fill:0,look:0,gaze:'away',wait:1.6};
  // Rice between the player and the python lies down until it has gone.
  const q=T.snake,off=(g,ax,ay,bx,by)=>{const l=hop(ax,ay,bx,by),k=clamp(((g.x-ax)*(bx-ax)+(g.y-ay)*(by-ay))/l/l,0,1);return hop(g.x,g.y,ax+(bx-ax)*k,ay+(by-ay)*k)};
  for(const g of T.tufts)if(hop(g.x,g.y,x,y)<1||hop(g.x,g.y,...on(0))<1.15||off(g,T.x,T.y,x,y)<.5||off(g,T.x,T.y,q.x,q.y)<.55||off(g,q.x,q.y,x,y)<.4)g.down=true;
  T.mode='scene';T.scene=0;T.v=0;T.held=false;T.events.push(['snake',T.snake]);return true
 }
 return false
}
const liftRice=T=>{for(const g of T.tufts)g.down=false};
function snakeLeaves(T,s){s.phase='leave';s.t=0;s.look=0;T.held=false;liftRice(T);if(T.fish.includes(s.prize)){T.fish=T.fish.filter(f=>f!==s.prize);T.events.push(['snakeGone',s])}}
function snakeStrikes(T,s){T.mode='bite';T.bite=0;T.v=0;T.held=false;T.time=Math.max(0,T.time-15);T.fish=T.fish.filter(f=>f!==s.prize);T.events.push(['bite',s])}
// The guarded fish, when the basket is right over it.
function guarded(T){const s=T.snake,p=spotOf(T);return s&&s.phase==='circle'&&T.fish.includes(s.prize)&&hop(s.cx,s.cy,p.x,p.y)<GRAB?s.prize:null}
const endScene=T=>{const s=T.snake;T.mode='walk';T.scene=null;if(s&&s.phase==='come'){s.phase='circle';s.t=0}T.events.push(['sceneEnd'])};
// In the scene it stops once and rears up at the player.
const rearing=T=>T.scene>1.25&&T.scene<2.75;
function beastStep(T,dt,rnd=Math.random){
 const s=T.snake;
 if(T.mode==='scene'){
  // Follow the python in, then settle on what it guards.
  T.scene+=dt;const k=clamp((T.scene-2.4)/.8,0,1),up=s.pose==='stare',px=up?s.mx:s.x,py=up?s.my:s.y,fx=px+(s.cx-px)*k,fy=py+(s.cy-py)*k,to=Math.atan2(fy-T.y,fx-T.x),turn=Math.atan2(sin(to-T.a),cos(to-T.a));
  T.a+=turn*Math.min(1,dt*(T.scene<.5?4:7));if(T.scene>=SCENE){T.a+=Math.atan2(sin(Math.atan2(s.cy-T.y,s.cx-T.x)-T.a),cos(Math.atan2(s.cy-T.y,s.cx-T.x)-T.a));endScene(T)}
 }
 if(T.mode==='bite'){if((T.bite+=dt)>1&&s&&s.phase!=='leave'){s.phase='leave';s.t=2;s.look=0;liftRice(T)}if(T.bite>2.15){T.mode='walk';T.events.push(['freed'])}return}
 if(T.mode==='walk'){
  if(T.time<T.snakeDue){T.snakeDue=-1;if(!callSnake(T,rnd))T.snakeDue=T.time-4;return}
  if(!T.leech&&!s&&T.time<T.leechDue&&T.v>.08)callLeech(T)
 }
 if(T.leech&&T.mode==='walk'&&(T.leech.t+=dt)>16)dropLeech(T,false);
 if(!s)return;
 s.t+=dt;let tx,ty,speed=.66;
 if(s.phase==='come'){[tx,ty]=loopAt(s.cx,s.cy,s.ang,s.dir,0);if(hop(s.x,s.y,tx,ty)<.08){s.phase='circle';s.t=0;s.q=.12}speed=1.15*(1-s.look)}
 if(T.mode==='scene')s.look+=((rearing(T)?1:0)-s.look)*Math.min(1,dt*9);
 if(s.phase==='circle'){
  const n=nerve[s.prize.kind],d=hop(s.cx,s.cy,T.x,T.y),calm=s.gaze==='away'||s.gaze==='feint';
  if(T.mode==='walk'){
   // Away, a warning hiss, then a look at the player. A feint only turns halfway.
   // It never turns while its head is close by the player's basket, where it could not be seen; it hurries past there.
   const toMe=Math.atan2(T.y-s.cy,T.x-s.cx),front=cos(s.ang-toMe)>.42,soon=cos(s.ang+s.dir*.45-toMe)>.42;s.rush=front;
   if((s.wait-=dt)<=0&&!(s.gaze==='away'&&(front||soon))){
    if(s.gaze==='away'){s.gaze='warn';s.wait=n[7];T.events.push(['warn'])}
    else if(s.gaze==='warn'){if(rnd()<n[5]){s.gaze='feint';s.wait=.45}else{s.gaze='look';s.wait=n[3]+rnd()*n[4];s.seen=0;T.events.push(['look'])}}
    else{s.gaze='away';s.wait=n[1]+rnd()*n[2]}
   }
   const over=guarded(T);if(!over)T.held=false;
   if(T.held){
    if(s.gaze==='look'){if((s.seen+=dt)>.35)return snakeStrikes(T,s)}
    else if((s.fill+=dt/n[0])>=1){s.fill=1;T.held=false;startScoop(T);T.events.push(['sneaked',s]);return}
   }
   // Fair play: it only ever strikes while its red eye is open, always after the yellow one.
   // Splashing close by makes it turn sooner. Wading on under its eyes for a second makes it strike.
   s.fuss=d<2.3&&T.v>CREEP*1.08?(s.fuss||0)+dt:0;if(s.fuss>.35&&s.gaze==='away'){s.fuss=0;s.gaze='warn';s.wait=n[7];T.events.push(['warn'])}
   s.anger=clamp(s.anger+(d<2.1&&T.v>.1&&s.gaze==='look'?1:-2.5)*dt,0,1);
   if(s.anger>=1)return snakeStrikes(T,s);
   if(s.t>s.stay&&!T.held||d>4)snakeLeaves(T,s)
  }
  const want=s.gaze==='look'?1:s.gaze==='away'?0:.85;if(T.mode!=='scene')s.look+=(want-s.look)*Math.min(1,dt*(s.gaze==='look'?11:6));
  // Round and round on the side away from the player, wherever the player goes.
  const off=Math.atan2(s.cy-T.y,s.cx-T.x)-s.ang;s.ang+=clamp(Math.atan2(sin(off),cos(off))*2,-.45,.45)*dt*(1-s.look);
  s.q=(s.q||0)+dt*1.15*(1-s.look);[tx,ty]=loopAt(s.cx,s.cy,s.ang,s.dir,s.q);speed=1.1
 }
 if(s.phase==='leave'){tx=s.x+cos(s.a+s.dir*.5*Math.max(0,1-s.t))*1;ty=s.y+sin(s.a+s.dir*.5*Math.max(0,1-s.t))*1;speed=.75;if(s.t>5){T.snake=null;return}}
 if(s.phase==='circle'){
  // It glides along the loop itself. Steering at a moving point made it overshoot and curl up.
  const g=Math.min(1,dt*7)*(1-s.look),mx=(tx-s.x)*g,my=(ty-s.y)*g;s.x+=mx;s.y+=my;if(Math.hypot(mx,my)>1e-5)s.a=Math.atan2(my,mx)
 }else{
 const to=Math.atan2(ty-s.y,tx-s.x),turn=Math.atan2(sin(to-s.a),cos(to-s.a));s.a=s.trail.length?s.a+turn*Math.min(1,dt*6):to;
 const step=Math.min(speed*dt,s.phase==='circle'?hop(s.x,s.y,tx,ty):9),wave=s.phase==='circle'?.05*(1-s.look):.05;s.x+=cos(s.a)*step+(-sin(s.a))*sin(s.t*5)*wave*dt;s.y+=sin(s.a)*step+cos(s.a)*sin(s.t*5)*wave*dt;
 }
 const h=s.trail[0];if(!h||hop(h.x,h.y,s.x,s.y)>.036){s.trail.unshift({x:s.x,y:s.y});s.run=(s.run||0)+.036;if(s.trail.length>54)s.trail.pop()}
 if((s.ring-=dt)<0){s.ring=.22;if(s.look<.5)T.rings.push({x:s.x,y:s.y,t:.2,fast:true})}
 if(s.phase==='come'&&(s.hiss-=dt)<0){s.hiss=1.5;T.events.push(['hiss'])}
}
function callLeech(T){if(T.leech)return;T.leechDue=-1;T.leech={t:0};T.events.push(['leech'])}
function dropLeech(T,byHand){if(!T.leech)return;T.leech=null;T.events.push(['leechOff',byHand])}
const newEel=rnd=>({x:0,y:0,a:rnd()*6.3,hp:3,left:5.5,held:0,phase:0});
function eelStep(T,B,dt,rnd=Math.random){
 const e=B.eel;e.phase+=dt*(e.held>0?26:13);
 if(B.over){B.over+=dt;if(B.over>1.1&&!B.done){B.done=true;T.events.push(['done',B])}return}
 e.left-=dt;if(e.held>0){e.held-=dt;return}
 e.a+=(rnd()-.5)*9*dt;const v=1.15+(3-e.hp)*.28;e.x+=cos(e.a)*v*dt;e.y+=sin(e.a)*v*dt;
 const d=Math.hypot(e.x,e.y);if(d>.62){e.x*=.62/d;e.y*=.62/d;e.a=Math.atan2(-e.y,-e.x)+(rnd()-.5)*1.6}
 if(e.left<=0){B.over=.001;T.events.push(['eelLost'])}
}
function grabEel(T,x,y){
 const B=T.basket,e=B?.eel;if(!B?.open||!e||B.over||e.held>0||Math.hypot(e.x-x,e.y-y)>.34)return false;
 e.held=.16;e.a+=2+Math.random()*2;if(--e.hp<=0){B.over=.001;B.won=true;T.got.coins+=EEL_COINS}T.events.push(['eelGrab',B]);return true
}

// ---- Drawing ----
// Two photographs of the coiled python: half turned, and reared up facing the player. Swimming, it is snakeside, the body laid straight, bent along its own track.
// Each: width in the world, how far its lower edge reaches below the point it lies on, where the head is.
const poses={turn:['snaketurn',.92,.2,.84],stare:['snakestare',.94,.2,.46]};
function poseOf(T,s){
 if(T.mode==='scene'?rearing(T):s.phase==='circle'&&s.gaze==='look')return 'stare';
 if(T.mode!=='scene'&&s.phase==='circle'&&s.gaze!=='away')return 'turn';
 return 'side'
}
// The body follows the track of the head, so it turns the way it swam. A small wave keeps it moving.
function drawSwim(T,s,S,hz,W,see,alpha){
 const im=art.snakeside;if(!loaded(im)||alpha<=0||!s.trail.length)return;
 const iw=im.naturalWidth,ih=im.naturalHeight,F=LENS*S,n=60,long=Math.min(LONG,(s.run||0)+.12),pts=[],line=[{x:s.x,y:s.y},...s.trail];
 let seg=0,done=0,len=hop(line[0].x,line[0].y,line[1].x,line[1].y)||1e-6;
 for(let i=0;i<=n;i++){
  const d=i/n*long;while(d>done+len&&seg<line.length-2){done+=len;seg++;len=hop(line[seg].x,line[seg].y,line[seg+1].x,line[seg+1].y)||1e-6}
  if(d>done+len+.04)break;
  const a=line[seg],b=line[seg+1],m=clamp((d-done)/len,0,1),[X,Z]=see(a.x+(b.x-a.x)*m,a.y+(b.y-a.y)*m);if(Z<.3)break;
  const k=F/Z,u=d/LONG,wave=sin(((s.run||0)-d)*8.5-s.ph*.55)*(.018+.03*Math.min(1,u*1.6))*Math.min(1,.35+u*4);
  pts.push({x:W/2+X*k,y:hz+EYE*S/Z+wave*k,h:.166*k,u,Z})
 }
 if(pts.length<4)return;const show=long/LONG;
 // Even out the corners.
 for(let r=0;r<5;r++)for(let i=1;i<pts.length-1;i++){pts[i].x=(pts[i-1].x+2*pts[i].x+pts[i+1].x)/4;pts[i].y=(pts[i-1].y+2*pts[i].y+pts[i+1].y)/4}
 pc.save();pc.lineCap=pc.lineJoin='round';pc.strokeStyle='#0a1006';pc.globalAlpha=alpha*.09;pc.lineWidth=pts[0].h*.8;pc.beginPath();for(const p of pts)pc.lineTo(p.x,p.y+p.h*.16);pc.stroke();
 // A plain body under the slices closes the gaps on the outside of a bend.
 pc.strokeStyle='#5a4320';for(let i=7;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],q=pts[i-1],thin=Math.min(1,(1-a.u)*3.4,(show-a.u)*6);if(thin<=0)continue;const bend=Math.abs((a.x-q.x)*(b.y-a.y)-(a.y-q.y)*(b.x-a.x))/(Math.hypot(a.x-q.x,a.y-q.y)*Math.hypot(b.x-a.x,b.y-a.y)+.01);if(bend<.12)continue;pc.globalAlpha=alpha;pc.lineWidth=a.h*.46*thin;pc.beginPath();pc.moveTo(q.x,q.y-a.h*.08);pc.lineTo(a.x,a.y-a.h*.08);pc.lineTo(b.x,b.y-a.h*.08);pc.stroke()}
 const bits=[];for(let i=0;i<pts.length-1;i++)bits.push(i);bits.sort((a,b)=>pts[b].Z-pts[a].Z||b-a);
 for(const i of bits){
  const a=pts[i],b=pts[i+1],dx=a.x-b.x,dy=a.y-b.y,l=Math.hypot(dx,dy)||.01,h=(a.h+b.h)/2*(show<1?clamp((show-a.u)*5,.15,1):1);
  // Across the body, always with the back up and the belly in the water.
  let nx=-dy/l,ny=dx/l;if(ny<0){nx=-nx;ny=-ny}
  const sx=(1-b.u)*iw,sw=Math.min((b.u-a.u)*iw+2,iw-sx),end=show<1?clamp((show-a.u)*9,0,1):1;if(sw<=0)continue;
  pc.save();pc.globalAlpha=alpha*end;pc.transform(dx/l,dy/l,nx,ny,b.x,b.y);pc.drawImage(im,sx,0,sw,ih,-.4,-h/2,l+h*.05+1,h);pc.restore()
 }
 pc.restore();return [pts[0].x,Math.min(pts[0].y,pts[3].y)-pts[0].h*.6]
}
// Coiled: the neck is drawn in rows, so it rises and sways.
function drawPose(s,name,flip,x,y,k,alpha){
 const [pic,w0,sink,head]=poses[name],im=art[pic];if(!loaded(im)||alpha<=0)return;
 const iw=im.naturalWidth,ih=im.naturalHeight,w=w0*k,h=w*ih/iw,n=48,rise=name==='stare'?1-(1-(s.up||0))**3:1,neck=name==='stare'?.5:.42,top=h*neck*(.3+.7*rise),low=h-h*neck,y0=h*sink-low-top,at=q=>q<neck?q/neck*top:top+(q-neck)*h;
 pc.save();pc.globalAlpha=alpha;pc.translate(x,y);
 pc.save();pc.translate(0,h*sink*.55);pc.scale(1,.16);const g=pc.createRadialGradient(0,0,w*.1,0,0,w*.56);g.addColorStop(0,'#0a100666');g.addColorStop(1,'#0a100600');pc.fillStyle=g;pc.fillRect(-w*.6,-w*.6,w*1.2,w*1.2);pc.restore();
 pc.scale(flip,1);
 for(let i=0;i<n;i++){const v=i/n,bend=v<neck?(sin(s.t*1.5)*.022+sin(s.t*2.7+v*3)*.008)*w*((neck-v)/neck)**1.4*(name==='turn'?.6:1.3):0;pc.drawImage(im,0,v*ih,iw,ih/n+1.5,-w/2+bend,y0+at(v),w,at(v+1/n)-at(v)+.8)}
 pc.restore();return [x+flip*(head-.5)*w,y+y0]
}
function drawSnake(T,s,X,Z,S,hz,W,see){
 const F=LENS*S,fade=s.phase==='leave'?clamp((5-s.t)/1.5,0,1):1,want=poseOf(T,s);
 if(T.mode==='bite'&&T.bite<.75)return;
 if(want!==s.pose){
  s.old=s.pose;s.pose=want;s.mix=s.old?0:1;
  // It coils up where the middle of its body lies.
  if(s.old==='side'||!s.old){const q=s.trail[Math.min(s.trail.length-1,18)]||s;s.mx=q.x;s.my=q.y;s.flip=see(s.x,s.y)[0]>=see(q.x,q.y)[0]?1:-1}
 }
 const dt=clamp(t-(s.pt??t),0,.1);s.pt=t;s.ph=(s.ph||0)+dt*4;s.up=want==='stare'?Math.min(1,(s.up||0)+dt*4.5):0;s.mix=Math.min(1,s.mix+dt*(want==='stare'?9:6)+.02);
 const [mX,mZ]=see(s.mx??s.x,s.my??s.y),k=F/Math.max(.5,mZ),x=W/2+mX*k,y=hz+EYE*S/Math.max(.5,mZ);
 const one=(name,al)=>name==='side'?drawSwim(T,s,S,hz,W,see,al):drawPose(s,name,s.flip||1,x,y,k,al);
 if(s.mix<1&&s.old)one(s.old,fade*(1-s.mix));
 const at=one(s.pose,fade*Math.min(1,.3+s.mix));if(at){s.sx=at[0];s.sy=at[1];s.sat=t;s.head=k*.1}pc.globalAlpha=1
}
// The eye by its head: none while it looks away, half open and yellow, wide open and red.
const gazes={feint:['eye2','#ffc22e',.125],warn:['eye2','#ffc22e',.125],look:['eye3','#ff2a14',.155]};
function drawGaze(T,W,H){
 const s=T.snake;if(s?.phase!=='circle'||s.gaze==='away'){if(s)s.eye=0;return}const [pic,col,size]=gazes[s.gaze],im=art[pic],red=s.gaze==='look';
 if(s.gaze!=='feint'){const g=pc.createRadialGradient(W/2,H/2,H*.46,W/2,H/2,W*.6);g.addColorStop(0,red?'#ff200000':'#ffb40000');g.addColorStop(1,red?'#ff2000a8':'#ffb40088');pc.fillStyle=g;pc.globalAlpha=.75+.25*sin(t*12);pc.fillRect(0,0,W,H);pc.globalAlpha=1}
 if(s.sat!==t||!loaded(im))return;
 s.eye=(s.eye||size*.4)+(size-(s.eye||size))*.3;const w=H*s.eye*(red?1+.05*sin(t*12):1),h=w*im.naturalHeight/im.naturalWidth,beside=s.pose==='stare',way=beside?(s.sx>W/2?-1:1):0,
  // Beside a raised head, never over its face.
  x=clamp(s.sx+way*(w*.55+s.head),w,W-w),y=clamp(beside?s.sy+s.head*.8:s.sy-h*.85,H*.26,H*.8);
 pc.save();pc.translate(x,y);pc.scale(1,.72);glow(0,0,w*.72,col,.7);pc.restore();pc.drawImage(im,x-w/2,y-h/2,w,h)
}
let spotFace={x:0,y:0,a:0};
// Where the scene is looking, and how close: 1 is the ordinary view.
function sceneView(T,see,S,hz){
 if(T.mode!=='scene')return null;const q=T.scene,ease=v=>v*v*(3-2*v),z=1+.6*ease(clamp((q-.25)/.9,0,1))*(1-ease(clamp((q-2.7)/.85,0,1))),[,Z]=see(T.snake.x,T.snake.y);
 return {z,y:hz+EYE*S/Math.max(.8,Z)-S*.02}
}
function drawScene(T,W,H){
 const q=T.scene,bar=H*.115*clamp(q/.35,0,1)*clamp((SCENE-q)/.35,0,1);pc.fillStyle='#000';pc.fillRect(0,0,W,bar);pc.fillRect(0,H-bar,W,bar);
 const a=clamp((q-1.35)/.18,0,1)*clamp((2.95-q)/.3,0,1);
 if(a>0){const k=1+.5*(1-clamp((q-1.35)/.18,0,1));pc.save();pc.globalAlpha=a;pc.translate(W/2,H*.78);pc.scale(k,k);pc.textAlign='center';pc.font='900 '+Math.round(H*.12)+'px Lilita,Georgia,serif';pc.lineWidth=9;pc.strokeStyle='#1a0800';pc.fillStyle='#ffc93a';pc.strokeText('ULAR SAWA!',0,0);pc.fillText('ULAR SAWA!',0,0);pc.font='700 '+Math.round(H*.046)+'px Nunito,system-ui';pc.lineWidth=5;const name=signs[T.snake.prize.kind][3].split(' ').pop();pc.fillStyle=signs[T.snake.prize.kind][2];pc.strokeText('Dia jaga ikan '+name,0,H*.065);pc.fillText('Dia jaga ikan '+name,0,H*.065);pc.restore()}
}
// A bite: a small lunge from where it lies, then the screen goes dark with the news. No face in the player's face.
function drawStrike(T,W,H,see,S,hz){
 const q=T.bite,s=T.snake,im=art.snake2,dark=clamp((q-.3)/.4,0,1)*clamp((2.15-q)/.4,0,1);
 if(s&&q<.75&&loaded(im)){const [X,Z]=see(s.x,s.y);if(Z>.3){const k=sin(clamp(q/.6,0,1)*PI),w=.5*LENS*S/Z*(1+.45*k),x=W/2+X*LENS*S/Z,y=hz+EYE*S/Z;pc.drawImage(im,x-w*.6,y-w*.86-k*w*.12,w,w*.94)}}
 if(dark>0){pc.fillStyle='rgba(6,3,2,'+dark*.94+')';pc.fillRect(0,0,W,H)}
 const a=clamp((q-.6)/.2,0,1)*clamp((1.95-q)/.25,0,1);
 if(a>0){pc.save();pc.globalAlpha=a;pc.textAlign='center';pc.fillStyle='#ff8a6b';pc.font='800 '+Math.round(H*.11)+'px Lilita,Georgia,serif';pc.fillText('KENA PATUK!',W/2,H*.49);pc.fillStyle='#fff1dc';pc.font='600 '+Math.round(H*.05)+'px Nunito,system-ui';pc.fillText((T.biteNews||'Baldi kosong')+'  ·  −15 saat',W/2,H*.6);pc.restore()}
}
// While the basket sneaks down: how far, and when to let go.
// The state of danger near the python: '' none, 'warn' about to look, 'look' looking.
const peril=T=>{const s=T.snake;return T.mode==='walk'&&s?.phase==='circle'&&(s.gaze==='warn'||s.gaze==='look')&&hop(s.cx,s.cy,T.x,T.y)<2.3?s.gaze:''};
// One solid board with the order on it, the time left, and a no-walking sign where the thumb rests.
function drawBeware(T,W,H){
 const state=peril(T),s=T.snake;if(!state)return;
 const red=state==='look',moving=T.v>.08,word=T.held?'LEPAS!':moving?'BERHENTI!':red?'DIAM!':'JANGAN GERAK',under=red?'Dia tengok kau':'Dia nak toleh',ink=red?'#fff':'#231600',base=red?'#d3200f':'#ffc22e',w=H*.78,h=H*.165,x=W/2-w/2,y=H*.02,beat=red?1+.02*sin(t*14):1;
 pc.save();pc.translate(W/2,y+h/2);pc.scale(beat,beat);pc.translate(-W/2,-y-h/2);
 pc.fillStyle=base;pc.strokeStyle=red?'#fff':'#231600';pc.lineWidth=3;pc.beginPath();pc.roundRect?pc.roundRect(x,y,w,h,h*.2):pc.rect(x,y,w,h);pc.fill();pc.stroke();
 pc.textAlign='center';pc.fillStyle=ink;pc.font='900 '+Math.round(H*.085)+'px Nunito,system-ui';pc.fillText(word,W/2,y+h*.53);pc.font='700 '+Math.round(H*.04)+'px Nunito,system-ui';pc.fillText(under,W/2,y+h*.79);
 if(!red){const q=clamp(s.wait/nerve[s.prize.kind][7],0,1);pc.fillStyle='#23160055';pc.fillRect(x+h*.2,y+h*.86,w-h*.4,h*.07);pc.fillStyle='#231600';pc.fillRect(x+h*.2,y+h*.86,(w-h*.4)*q,h*.07)}
 pc.restore();
 // Footprints under a bar, at the walking thumb.
 const R=H*.115*(red?1+.05*sin(t*14):1),cx=W*.15,cy=H*.7;pc.save();pc.translate(cx,cy);
 pc.fillStyle='#fffbe9';pc.beginPath();pc.arc(0,0,R,0,2*PI);pc.fill();
 pc.fillStyle='#2a2116';for(const [a,b] of [[-.27,.18],[.27,-.2]]){pc.save();pc.translate(a*R,b*R);pc.beginPath();pc.ellipse(0,-.08*R,.17*R,.27*R,0,0,2*PI);pc.fill();pc.beginPath();pc.ellipse(0,.3*R,.12*R,.14*R,0,0,2*PI);pc.fill();pc.restore()}
 pc.strokeStyle=red?'#e0210f':'#f0a400';pc.lineWidth=R*.2;pc.beginPath();pc.arc(0,0,R*.94,0,2*PI);pc.stroke();pc.beginPath();pc.moveTo(-R*.62,-R*.62);pc.lineTo(R*.62,R*.62);pc.stroke();
 pc.textAlign='center';pc.font='900 '+Math.round(H*.048)+'px Nunito,system-ui';pc.lineWidth=6;pc.lineJoin='round';pc.strokeStyle='#00140ce0';pc.fillStyle='#fff';pc.strokeText('JANGAN GERAK',0,R+H*.062);pc.fillText('JANGAN GERAK',0,R+H*.062);pc.restore()
}
function drawSneak(T,W,H,x,y,R){
 const s=T.snake,over=guarded(T);if(!over&&!(s?.phase==='circle'&&s.fill>0))return false;if(!over)return false;
 const red=s.gaze==='look',warn=s.gaze==='warn',col=red?'#ff4b33':warn?'#ffb03a':'#8dff9a';
 pc.save();pc.lineCap='round';pc.lineWidth=11;pc.strokeStyle='#00140c99';pc.beginPath();pc.ellipse(x,y,R*1.12,R*.5,0,0,2*PI);pc.stroke();
 pc.strokeStyle=col;pc.lineWidth=7;pc.beginPath();pc.ellipse(x,y,R*1.12,R*.5,0,-PI/2,-PI/2+2*PI*Math.max(.004,s.fill));pc.stroke();
 if(!peril(T)){const text=T.held?'Senyap... '+Math.round(s.fill*100)+'%':'TAHAN Sodok';pc.textAlign='center';pc.font='800 '+Math.round(H*.062)+'px Nunito,system-ui';pc.lineWidth=6;pc.lineJoin='round';pc.strokeStyle='#00140cd9';pc.fillStyle=col;pc.strokeText(text,W/2,H*.235);pc.fillText(text,W/2,H*.235)}
 pc.restore();return true
}
const leechSpot=(W,H)=>({x:W/2-.205*H,y:.875*H});
function drawLeech(T,W,H){
 const im=art.leech,p=leechSpot(W,H);if(!loaded(im))return;const s=H*.15,peel=T.leech.pull||0;pc.save();pc.translate(p.x+(T.leech.dx||0),p.y+(T.leech.dy||0));pc.rotate(-.5+sin(t*5)*.08);pc.scale(1+.09*sin(t*6)+peel*.8,1-.07*sin(t*6)-peel*.25);pc.drawImage(im,-s/2,-s*.2,s,s*.4);pc.restore();
 const R=H*(.105+.008*sin(t*7));pc.strokeStyle='#ffe16b';pc.lineWidth=3;pc.setLineDash([8,7]);pc.lineDashOffset=-t*26;pc.beginPath();pc.arc(p.x,p.y,R,0,2*PI);pc.stroke();pc.setLineDash([])
}
function drawEel(T,B,r){
 const im=art.eel,e=B.eel;if(!loaded(im))return;const w=r*1.0,h=w*im.naturalHeight/im.naturalWidth,n=16,gone=B.over&&!B.won?B.over*2.4:0;
 pc.save();pc.translate(e.x*r,(e.y-gone)*r);pc.rotate(e.a+PI);if(B.won)pc.scale(1.12,1.12);
 for(let i=0;i<n;i++){const u=i/n,b=sin(e.phase-u*5)*h*.12*(B.won?.25:1);pc.drawImage(im,u*im.naturalWidth,0,im.naturalWidth/n+.6,im.naturalHeight,-w/2+u*w,-h/2+b,w/n+.6,h)}
 pc.restore();
 if(B.open&&!B.over)for(let i=0;i<3;i++){pc.fillStyle=i<3-e.hp?'#ffe16b':'#ffffff55';pc.beginPath();pc.arc((i-1)*26,-r*.84,8,0,2*PI);pc.fill()}
}
