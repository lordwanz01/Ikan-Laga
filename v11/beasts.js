// Life in the rice field: a python that guards a rare fish, eels in the basket and leeches on the hand.
// Rules first (no page), then drawing. Loaded after sawah.js.
// The python guards Epic, Legendary or Mythic by place: chances in that order.
const guards=[[90,10,0],[75,25,0],[60,40,0],[50,42,8],[35,45,20]],COIL=.62,PEEL=.1,EEL_COINS=120;
const luckyTrip=(T,rnd)=>{T.snakeDue=rnd()<.4?165-rnd()*110:-1;T.leechDue=rnd()<.5?160-rnd()*120:-1};
function callSnake(T,rnd=Math.random){
 if(T.snake)return false;
 for(let i=0;i<220;i++){
  const a=T.a+(rnd()-.5)*(i<150?1.3:6),d=1.9+rnd()*1.1,x=T.x+cos(a)*d,y=T.y+sin(a)*d;
  if(onBank(T,x,y,COIL-.1)||!clearWay(T,T.x,T.y,x,y))continue;
  const odds=[...guards[T.place]];if(!looksOf(4).length)odds[2]=0;
  const kind=1+pick(odds,rnd),prize={x,y,kind,guard:true,life:98,full:99,fear:0,scares:0,seed:rnd()*9,a:0,v:0,turn:9,stir:9,gas:'',data:wildFish(T.place,kind+1,rnd)};
  T.fish.push(prize);const from=a+(rnd()<.5?1:-1)*1.1;
  T.snake={x:x+cos(from)*2.6,y:y+sin(from)*2.6,cx:x,cy:y,ang:from,dir:rnd()<.5?1:-1,phase:'come',t:0,anger:0,stay:9+rnd()*7,hiss:.1,ring:0,trail:[],a:0,prize};
  T.events.push(['snake',T.snake]);return true
 }
 return false
}
// The python is on the player's side of what it guards.
const snakeNear=T=>{const s=T.snake;if(!s||s.phase!=='circle')return false;const a=T.x-s.cx,b=T.y-s.cy,l=Math.hypot(a,b)||1;return ((s.x-s.cx)*a+(s.y-s.cy)*b)/l>-.1};
function snakeLeaves(T,s){s.phase='leave';s.t=0;if(T.fish.includes(s.prize)){s.prize.guard=false;s.prize.life=5.5;s.prize.full=5.9;T.events.push(['snakeGone',s])}}
function snakeStrikes(T,s){
 T.mode='bite';T.bite=0;T.v=0;T.time=Math.max(0,T.time-15);T.fish=T.fish.filter(f=>f!==s.prize);s.phase='leave';s.t=0;T.events.push(['bite',s])
}
function beastStep(T,dt,rnd=Math.random){
 if(T.mode==='bite'){if((T.bite+=dt)>1.25){T.mode='walk';T.events.push(['freed'])}return}
 if(T.mode==='walk'){
  if(T.time<T.snakeDue){T.snakeDue=-1;if(!callSnake(T,rnd))T.snakeDue=T.time-4}
  if(!T.leech&&T.time<T.leechDue&&T.v>.08)callLeech(T)
 }
 if(T.leech&&(T.leech.t+=dt)>16)dropLeech(T,false);
 const s=T.snake;if(!s)return;
 s.t+=dt;let tx,ty,speed=.62;
 if(s.phase==='come'){tx=s.cx+cos(s.ang)*COIL;ty=s.cy+sin(s.ang)*COIL;if(hop(s.x,s.y,tx,ty)<.08){s.phase='circle';s.t=0}}
 if(s.phase==='circle'){
  s.ang+=s.dir*dt*.62;tx=s.cx+cos(s.ang)*COIL;ty=s.cy+sin(s.ang)*COIL;speed=.9;
  // Standing still calms it. Wading fast nearby, or bumping into it, makes it strike.
  const d=hop(s.x,s.y,T.x,T.y);
  s.anger=clamp(s.anger+(T.v>CREEP*1.08&&d<2.2?1.1:T.v>.06&&d<.8?.5:-.45)*dt,0,1);
  if(s.anger>=1&&T.mode==='walk')return snakeStrikes(T,s);
  if(s.t>s.stay)snakeLeaves(T,s)
 }
 if(s.phase==='leave'){tx=s.x+cos(s.a+s.dir*.5*Math.max(0,1-s.t))*1;ty=s.y+sin(s.a+s.dir*.5*Math.max(0,1-s.t))*1;speed=.75;if(s.t>5){T.snake=null;return}}
 const to=Math.atan2(ty-s.y,tx-s.x),turn=Math.atan2(sin(to-s.a),cos(to-s.a));s.a=s.trail.length?s.a+turn*Math.min(1,dt*6):to;
 const step=Math.min(speed*dt,s.phase==='circle'?hop(s.x,s.y,tx,ty):9);s.x+=cos(s.a)*step+(-sin(s.a))*sin(s.t*5)*.05*dt;s.y+=sin(s.a)*step+cos(s.a)*sin(s.t*5)*.05*dt;
 const h=s.trail[0];if(!h||hop(h.x,h.y,s.x,s.y)>.036){s.trail.unshift({x:s.x,y:s.y});if(s.trail.length>54)s.trail.pop()}
 if((s.ring-=dt)<0){s.ring=.22;T.rings.push({x:s.x,y:s.y,t:.2,fast:true})}
 if(s.phase!=='leave'&&(s.hiss-=dt)<0){s.hiss=2.6-s.anger;T.events.push(['hiss'])}
}
// Scooping what it guards: safe only while the python is on the far side, and even then not always.
function robSnake(T,f,rnd){const s=T.snake;if(!s||!f?.guard)return false;if(snakeNear(T)||s.phase==='come'||rnd()<.12){snakeStrikes(T,s);return true}f.guard=false;s.phase='leave';s.t=0;return false}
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
 const thick=.068*Math.min(1,.62+i*.07)*(1-Math.max(0,i/54-.5)/.5*.86),r=thick*F/Z,x2=W/2+NX*F/NZ,y2=hz+EYE*S/NZ,dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy),fade=clamp((5-s.t)/1.5,0,s.phase==='leave'?1:9),skin=art.snakeskin;
 const up=i<5?1:clamp(.56+.56*sin(i*.36-s.t*2.6),0,1);
 pc.globalAlpha=Math.min(1,fade)*.1;pc.fillStyle='#0b0f05';pc.beginPath();pc.ellipse(x+dx/2,y+r*.12,Math.abs(dx)/2+r*.9,r*.5,0,0,2*PI);pc.fill();
 if(loaded(skin)){
  // Under the surface only a dim shape is left.
  const show=.34+.66*up,flip=dx<0?-1:1,left=dx<0,tw=2*r*show,src=(i*28)%(skin.naturalWidth-20);
  pc.save();pc.globalAlpha=Math.min(1,fade)*(.3+.7*Math.min(1,up*2.2));pc.translate(x,y-tw*.42);pc.rotate(Math.atan2(dy,dx));pc.scale(1,flip);pc.drawImage(skin,src,0,14,skin.naturalHeight*show,-len*.12-r*.12,-tw/2,len*1.24+r*.24,tw);pc.restore()
 }
 if(up>.3&&Math.round(i*2)%7===0){pc.globalAlpha=Math.min(1,fade)*.5;pc.strokeStyle='#f0fff0';pc.lineWidth=Math.max(1,r*.09);pc.beginPath();pc.ellipse(x,y+r*.1,r*1.5,r*.4,0,.3,PI-.3);pc.stroke()}
 if(!i){
  // Head: the photo looks at the player. Swimming away, the thick neck alone is what one sees.
  const p=spotFace,toward=cos(s.a-Math.atan2(p.y-s.y,p.x-s.x)),im=art.snake1;
  if(toward>-.55&&loaded(im)){const w=r*6.2,h=w*im.naturalHeight/im.naturalWidth,right=-cos(s.a)*sin(p.a)+sin(s.a)*cos(p.a)>=0;pc.globalAlpha=Math.min(1,fade);pc.save();pc.translate(x,y-h*.9+sin(s.t*3)*h*.03);pc.scale(right?1:-1,1);pc.drawImage(im,-w*.62,0,w,h*.97);pc.restore();pc.globalAlpha=Math.min(1,fade)*.6;pc.strokeStyle='#f2fff2';pc.lineWidth=Math.max(1.4,r*.12);pc.beginPath();pc.ellipse(x,y+h*.03,w*.34,h*.07,0,.1,PI-.1);pc.stroke()}
 }
 pc.globalAlpha=1
}
let spotFace={x:0,y:0,a:0};
function drawStrike(T,W,H){
 const q=T.bite,k=clamp(q/.28,0,1),out=clamp((q-.55)/.5,0,1),im=art.snake2;
 pc.fillStyle='rgba(8,4,0,'+.62*k*(1-out)+')';pc.fillRect(0,0,W,H);
 if(loaded(im)&&out<1){const s=H*(.14+1.5*k**2.2)*(1+out*.25);pc.globalAlpha=1-out;pc.save();pc.translate(W/2-s*.1+sin(q*70)*6*(1-out),H*.5);pc.rotate(sin(q*30)*.05);pc.drawImage(im,-s/2,-s*.47,s,s*.94);pc.restore();pc.globalAlpha=1}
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
