// Life in the rice field: a python that guards a rare fish, eels in the basket and leeches on the hand.
// The python enters in a short scene that turns the view to it. Its fish is taken by holding Sodok while it looks away.
// Rules first (no page), then drawing. Loaded after sawah.js.
// The python guards Epic, Legendary or Mythic by place: chances in that order.
const guards=[[88,10,2],[75,25,0],[60,40,0],[50,42,8],[35,45,20]],COIL=.62,PEEL=.1,EEL_COINS=120;
const luckyTrip=(T,rnd)=>{T.snakeDue=rnd()<.4?165-rnd()*110:-1;T.leechDue=rnd()<.5?160-rnd()*120:-1};
// By fish kind (Epic, Legendary, Mythic): seconds to hold, seconds looking away, seconds looking, chance of a feint, how long it stays, seconds of warning.
const nerve=[null,[3,1.9,1.4,1.1,.5,0,24,.5],[4.5,1.3,1.2,1,.7,.15,29,.4],[6,.95,1.1,.9,1,.35,36,.32]],SCENE=3.6;
function callSnake(T,rnd=Math.random){
 if(T.snake||T.mode!=='walk')return false;
 for(let i=0;i<260;i++){
  const a=T.a+(rnd()-.5)*(i<120?1.2:6),d=1.85+rnd()*.8,x=T.x+cos(a)*d,y=T.y+sin(a)*d;
  if(onBank(T,x,y,COIL-.1)||!clearWay(T,T.x,T.y,x,y))continue;
  // It must swim in over open water, in plain sight the whole way.
  const from=[1.25,-1.25,.8,-.8,1.7,-1.7].map(v=>a+(i%2?v:-v)).find(v=>{const p=x+cos(v)*1.95,q=y+sin(v)*1.95;return !onBank(T,p,q,.1)&&clearWay(T,p,q,x,y)&&clearWay(T,T.x,T.y,p,q)});
  if(from===undefined)continue;
  const odds=[...guards[T.place]];if(!looksOf(4).length)odds[2]=0;
  const kind=1+pick(odds,rnd),prize={x,y,kind,guard:true,life:98,full:99,fear:0,scares:0,seed:rnd()*9,a:0,v:0,turn:9,stir:9,gas:'',data:wildFish(T.place,kind+1,rnd)};
  T.fish=T.fish.filter(f=>f.kind<0||hop(f.x,f.y,x,y)>1);T.fish.push(prize);
  T.snake={x:x+cos(from)*1.95,y:y+sin(from)*1.95,cx:x,cy:y,ang:from,dir:rnd()<.5?1:-1,phase:'come',t:0,anger:0,stay:nerve[kind][6],hiss:.1,ring:0,trail:[],a:0,prize,fill:0,look:0,gaze:'away',wait:1.6};
  // Rice between the player and the python lies down until it has gone.
  const q=T.snake,off=(g,ax,ay,bx,by)=>{const l=hop(ax,ay,bx,by),k=clamp(((g.x-ax)*(bx-ax)+(g.y-ay)*(by-ay))/l/l,0,1);return hop(g.x,g.y,ax+(bx-ax)*k,ay+(by-ay)*k)};
  for(const g of T.tufts)if(hop(g.x,g.y,x,y)<1||off(g,T.x,T.y,x,y)<.5||off(g,T.x,T.y,q.x,q.y)<.55||off(g,q.x,q.y,x,y)<.4)g.down=true;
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
function beastStep(T,dt,rnd=Math.random){
 const s=T.snake;
 if(T.mode==='scene'){
  // Follow the python in, then settle on what it guards.
  T.scene+=dt;const k=clamp((T.scene-2.4)/.8,0,1),fx=s.x+(s.cx-s.x)*k,fy=s.y+(s.cy-s.y)*k,to=Math.atan2(fy-T.y,fx-T.x),turn=Math.atan2(sin(to-T.a),cos(to-T.a));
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
 if(s.phase==='come'){tx=s.cx+cos(s.ang)*COIL;ty=s.cy+sin(s.ang)*COIL;if(hop(s.x,s.y,tx,ty)<.08){s.phase='circle';s.t=0}const up=T.scene>1.25&&T.scene<2.7?1:0;s.look+=(up-s.look)*Math.min(1,dt*5)}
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
    if(s.gaze==='look'){if((s.seen+=dt)>.2)return snakeStrikes(T,s)}
    else if((s.fill+=dt/n[0])>=1){s.fill=1;T.held=false;startScoop(T);T.events.push(['sneaked',s]);return}
   }
   // It also strikes at someone who wades about under its eyes, or splashes close by.
   s.anger=clamp(s.anger+(d<2.3&&T.v>CREEP*1.08?1.1:d<2&&T.v>.1&&s.gaze==='look'?1.3:-.5)*dt,0,1);
   if(s.anger>=1)return snakeStrikes(T,s);
   if(s.t>s.stay&&!T.held||d>4)snakeLeaves(T,s)
  }
  const want=s.gaze==='look'?1:s.gaze==='warn'?.22:s.gaze==='feint'?.5:0;s.look+=((T.mode==='scene'?0:want)-s.look)*Math.min(1,dt*(s.gaze==='look'?11:6));
  s.ang+=s.dir*dt*(s.rush?1.5:.55)*(1-s.look);tx=s.cx+cos(s.ang)*COIL;ty=s.cy+sin(s.ang)*COIL;speed=.9
 }
 if(s.phase==='leave'){tx=s.x+cos(s.a+s.dir*.5*Math.max(0,1-s.t))*1;ty=s.y+sin(s.a+s.dir*.5*Math.max(0,1-s.t))*1;speed=.75;if(s.t>5){T.snake=null;return}}
 const to=Math.atan2(ty-s.y,tx-s.x),turn=Math.atan2(sin(to-s.a),cos(to-s.a));s.a=s.trail.length?s.a+turn*Math.min(1,dt*6):to;
 const step=Math.min(speed*dt,s.phase==='circle'?hop(s.x,s.y,tx,ty):9),wave=s.phase==='circle'?.05*(1-s.look):.05;s.x+=cos(s.a)*step+(-sin(s.a))*sin(s.t*5)*wave*dt;s.y+=sin(s.a)*step+cos(s.a)*sin(s.t*5)*wave*dt;
 const h=s.trail[0];if(!h||hop(h.x,h.y,s.x,s.y)>.036){s.trail.unshift({x:s.x,y:s.y});if(s.trail.length>54)s.trail.pop()}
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
function snakeParts(T){const s=T.snake;if(!s)return [];const o=[];s.trail.forEach((p,i)=>{const q=s.trail[i+1];if(q)for(const k of [0,.5])o.push({x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,nx:p.x+(q.x-p.x)*(k+.5),ny:p.y+(q.y-p.y)*(k+.5),i:i+k,s})});return o}
// The body is one long photographed skin, laid along the path in short slices. It rises and dips in the water.
function drawSnakePart(o,X,Z,S,hz,W,see){
 const F=LENS*S,x=W/2+X*F/Z,y=hz+EYE*S/Z,{i,s}=o,[NX,NZ]=see(o.nx,o.ny);if(NZ<.2)return;
 const thick=.068*Math.min(1,.62+i*.07)*(1-Math.max(0,i/s.trail.length-.5)/.5*.9),r=thick*F/Z,x2=W/2+NX*F/NZ,y2=hz+EYE*S/NZ,dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy),fade=s.phase==='leave'?clamp((5-s.t)/1.5,0,1):1,skin=art.snakeskin,neck=Math.max(0,1-i/3.5)*s.look;
 const up=i<5?1:clamp(.56+.56*sin(i*.36-s.t*2.6),0,1);
 pc.globalAlpha=Math.min(1,fade)*.1;pc.fillStyle='#0b0f05';pc.beginPath();pc.ellipse(x+dx/2,y+r*.12,Math.abs(dx)/2+r*.9,r*.5,0,0,2*PI);pc.fill();
 if(loaded(skin)){
  // Under the surface only a dim shape is left.
  const show=.34+.66*up,flip=dx<0?-1:1,left=dx<0,tw=2*r*show,src=(i*28)%(skin.naturalWidth-20);
  pc.save();pc.globalAlpha=Math.min(1,fade)*(.3+.7*Math.min(1,up*2.2));pc.translate(x,y-tw*.42-neck*r*.9);pc.rotate(Math.atan2(dy,dx));pc.scale(1,flip);pc.drawImage(skin,src,0,14,skin.naturalHeight*show,-len*.12-r*.12,-tw/2,len*1.24+r*.24,tw);pc.restore()
 }
 if(up>.3&&Math.round(i*2)%7===0){pc.globalAlpha=Math.min(1,fade)*.5;pc.strokeStyle='#f0fff0';pc.lineWidth=Math.max(1,r*.09);pc.beginPath();pc.ellipse(x,y+r*.1,r*1.5,r*.4,0,.3,PI-.3);pc.stroke()}
 if(!i){
  // Looking away: a plain head from above, nose along its path, no eyes. Looking: the whole face rises towards the player.
  const p=spotFace,im=art.snake1,right=-cos(s.a)*sin(p.a)+sin(s.a)*cos(p.a)>=0,l=clamp((s.look-.38)/.5,0,1);if(!loaded(im)||!loaded(skin))return;
  const w=r*(5.2+3.2*l),h=w*im.naturalHeight/im.naturalWidth,rise=l*(2-l),top=y-h*rise*.99+sin(s.t*3)*h*.02;
  if(l<1){
   const [HX,HZ]=see(s.x+cos(s.a)*.2,s.y+sin(s.a)*.2),hx=W/2+HX*F/HZ-x,hy=hz+EYE*S/HZ-y,L=Math.max(r*2.3,Math.hypot(hx,hy)),q=r*1.3;
   pc.save();pc.globalAlpha=Math.min(1,fade)*(1-l);pc.translate(x,y-r*.85);pc.rotate(Math.atan2(hy,hx));
   pc.beginPath();pc.moveTo(-r*.9,-r*.8);pc.bezierCurveTo(0,-q*1.25,L*.45,-q*1.1,L*.9,-q*.42);pc.quadraticCurveTo(L*1.08,0,L*.9,q*.42);pc.bezierCurveTo(L*.45,q*1.1,0,q*1.25,-r*.9,r*.8);pc.closePath();pc.save();pc.clip();
   pc.drawImage(skin,300,0,150,skin.naturalHeight,-r,-q*1.2,L+r*1.4,q*2.4);const g=pc.createLinearGradient(0,-q,0,q);g.addColorStop(0,'#1a100066');g.addColorStop(.4,'#ffe9b022');g.addColorStop(1,'#1a100099');pc.fillStyle=g;pc.fillRect(-r,-q*1.3,L+r*1.6,q*2.6);pc.restore();
   pc.strokeStyle='#1c1206aa';pc.lineWidth=Math.max(1,r*.1);pc.stroke();pc.restore()
  }
  if(l>0){
   pc.save();pc.globalAlpha=Math.min(1,fade)*Math.min(1,l*2.5);pc.translate(x,0);pc.scale(right?1:-1,1);pc.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*rise,-w*.62,top,w,h*rise);pc.restore();
   if(l>.6&&s.phase!=='leave')for(const e of [.37,.883])glow(x+(right?1:-1)*(e-.62)*w,top+h*.574,w*.11,'#ffb02a',(l-.6)*2.4*(.7+.3*sin(t*14)))
  }
  s.sx=x;s.sy=y-Math.max(r*2.6,h*rise*.99);s.sat=t;
  pc.globalAlpha=Math.min(1,fade)*.6;pc.strokeStyle='#f2fff2';pc.lineWidth=Math.max(1.4,r*.12);pc.beginPath();pc.ellipse(x,y+h*.02,w*.34,h*.07,0,.1,PI-.1);pc.stroke()
 }
 pc.globalAlpha=1
}
// The eye over its head: green and shut, yellow and half open, red and wide open.
const gazes={away:['#7dff8e',0],feint:['#ffc22e',.45],warn:['#ffc22e',.45],look:['#ff3b26',1]};
function drawGaze(T,W,H){
 const s=T.snake;if(s?.phase!=='circle')return;const [col,open]=gazes[s.gaze],red=open===1;
 s.lid=(s.lid||0)+(open-(s.lid||0))*.35;
 if(red){const g=pc.createRadialGradient(W/2,H/2,H*.46,W/2,H/2,W*.6);g.addColorStop(0,'#ff200000');g.addColorStop(1,'#ff2000a8');pc.fillStyle=g;pc.globalAlpha=.75+.25*sin(t*12);pc.fillRect(0,0,W,H);pc.globalAlpha=1}
 if(s.sat!==t)return;
 const R=H*(red?.066:open?.056:.044),x=clamp(s.sx,R*2,W-R*2),y=clamp(s.sy-R*1.15,H*.385,H*.8),o=Math.max(.05,s.lid)*R*1.05;
 pc.save();pc.translate(x,y);pc.lineJoin=pc.lineCap='round';
 const lens=()=>{pc.beginPath();pc.moveTo(-R*1.3,0);pc.quadraticCurveTo(0,-o*1.7,R*1.3,0);pc.quadraticCurveTo(0,o*1.7,-R*1.3,0);pc.closePath()};
 pc.fillStyle='#04120ecc';pc.beginPath();pc.ellipse(0,0,R*1.75,R*1.12,0,0,2*PI);pc.fill();pc.strokeStyle=col;pc.lineWidth=R*.12;pc.stroke();
 if(s.lid<.12){pc.lineWidth=R*.2;pc.beginPath();pc.moveTo(-R*1.05,-R*.1);pc.quadraticCurveTo(0,R*.62,R*1.05,-R*.1);for(const a of [-.6,0,.6]){pc.moveTo(a*R,R*.24-Math.abs(a)*R*.12);pc.lineTo(a*R*1.25,R*.6-Math.abs(a)*R*.14)}pc.stroke()}
 else{lens();pc.fillStyle=col;pc.fill();pc.save();pc.clip();pc.fillStyle='#120503';pc.beginPath();pc.ellipse(0,0,R*.2,R*.8,0,0,2*PI);pc.fill();pc.restore()}
 pc.restore()
}
let spotFace={x:0,y:0,a:0};
// Where the scene is looking, and how close: 1 is the ordinary view.
function sceneView(T,see,S,hz){
 if(T.mode!=='scene')return null;const q=T.scene,ease=v=>v*v*(3-2*v),z=1+.95*ease(clamp((q-.25)/.9,0,1))*(1-ease(clamp((q-2.7)/.85,0,1))),[,Z]=see(T.snake.x,T.snake.y);
 return {z,y:hz+EYE*S/Math.max(.8,Z)-S*.05}
}
function drawScene(T,W,H){
 const q=T.scene,bar=H*.115*clamp(q/.35,0,1)*clamp((SCENE-q)/.35,0,1);pc.fillStyle='#000';pc.fillRect(0,0,W,bar);pc.fillRect(0,H-bar,W,bar);
 const a=clamp((q-1.35)/.18,0,1)*clamp((2.95-q)/.3,0,1);
 if(a>0){const k=1+.5*(1-clamp((q-1.35)/.18,0,1));pc.save();pc.globalAlpha=a;pc.translate(W/2,H*.235);pc.scale(k,k);pc.textAlign='center';pc.font='900 '+Math.round(H*.12)+'px Georgia,serif';pc.lineWidth=9;pc.strokeStyle='#1a0800';pc.fillStyle='#ffc93a';pc.strokeText('ULAR SAWA!',0,0);pc.fillText('ULAR SAWA!',0,0);pc.font='700 '+Math.round(H*.046)+'px system-ui';pc.lineWidth=5;const name=signs[T.snake.prize.kind][3].split(' ').pop();pc.fillStyle=signs[T.snake.prize.kind][2];pc.strokeText('Dia jaga ikan '+name,0,H*.065);pc.fillText('Dia jaga ikan '+name,0,H*.065);pc.restore()}
}
// A bite: a small lunge from where it lies, then the screen goes dark with the news. No face in the player's face.
function drawStrike(T,W,H,see,S,hz){
 const q=T.bite,s=T.snake,im=art.snake2,dark=clamp((q-.3)/.4,0,1)*clamp((2.15-q)/.4,0,1);
 if(s&&q<.75&&loaded(im)){const [X,Z]=see(s.x,s.y);if(Z>.3){const k=sin(clamp(q/.6,0,1)*PI),w=.5*LENS*S/Z*(1+.45*k),x=W/2+X*LENS*S/Z,y=hz+EYE*S/Z;pc.drawImage(im,x-w*.6,y-w*.86-k*w*.12,w,w*.94)}}
 if(dark>0){pc.fillStyle='rgba(6,3,2,'+dark*.94+')';pc.fillRect(0,0,W,H)}
 const a=clamp((q-.6)/.2,0,1)*clamp((1.95-q)/.25,0,1);
 if(a>0){pc.save();pc.globalAlpha=a;pc.textAlign='center';pc.fillStyle='#ff8a6b';pc.font='800 '+Math.round(H*.11)+'px Georgia,serif';pc.fillText('KENA PATUK!',W/2,H*.49);pc.fillStyle='#fff1dc';pc.font='600 '+Math.round(H*.05)+'px system-ui';pc.fillText((T.biteNews||'Baldi kosong')+'  ·  −15 saat',W/2,H*.6);pc.restore()}
}
// While the basket sneaks down: how far, and when to let go.
function drawSneak(T,W,H,x,y,R){
 const s=T.snake,over=guarded(T);if(!over&&!(s?.phase==='circle'&&s.fill>0))return false;if(!over)return false;
 const red=s.gaze==='look',warn=s.gaze==='warn',col=red?'#ff4b33':warn?'#ffb03a':'#8dff9a';
 pc.save();pc.lineCap='round';pc.lineWidth=11;pc.strokeStyle='#00140c99';pc.beginPath();pc.ellipse(x,y,R*1.12,R*.5,0,0,2*PI);pc.stroke();
 pc.strokeStyle=col;pc.lineWidth=7;pc.beginPath();pc.ellipse(x,y,R*1.12,R*.5,0,-PI/2,-PI/2+2*PI*Math.max(.004,s.fill));pc.stroke();
 const text=red?(T.held?'LEPAS!':'DIA TENGOK! JANGAN TEKAN'):warn?(T.held?'SEDIA LEPAS':'Dia nak toleh'):T.held?'Senyap... '+Math.round(s.fill*100)+'%':'TAHAN Sodok';
 pc.textAlign='center';pc.font='800 '+Math.round(H*(red?.074:.056))+'px system-ui';pc.lineWidth=6;pc.lineJoin='round';pc.strokeStyle='#00140cd9';pc.fillStyle=col;const ty=H*.3;pc.strokeText(text,W/2,ty);pc.fillText(text,W/2,ty);pc.restore();return true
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
