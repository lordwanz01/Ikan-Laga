// Sawah Padi, seen through the player's own eyes: two hands and a basket over the water.
// sawahStep() and sawahScoop() hold the rules and never touch the page. One unit is the height of the screen.
// T.x, T.y is the spot in front of the player where the basket lands; the hands rest IDLE_Y below it.
// The field is six plots with grassy banks between them; every trip gets new gaps, rice and dark pools.
const FIELD_W=12,FIELD_H=6.6,WADE=.34,CREEP=WADE*CALM/RUN,GRAB=.19,SAWAH_TIME=180,HOLD=.2,AIM=.46,IDLE_Y=.3;
const hop=(a,b,c,d)=>Math.hypot(a-c,b-d);
function newSawah(rnd=Math.random){
 const T=newTrip(0,rnd);
 Object.assign(T,{fp:true,time:SAWAH_TIME,bubbles:[],fish:[],tufts:[],banks:[],clods:[],pools:[],spawn:.4,warned:0});
 const wall=(x1,y1,x2,y2)=>{T.banks.push([x1,y1,x2,y2]);const n=Math.max(1,Math.round(hop(x1,y1,x2,y2)/.17));for(let i=0;i<=n;i++)T.clods.push({x:x1+(x2-x1)*i/n+(rnd()-.5)*.05,y:y1+(y2-y1)*i/n+(rnd()-.5)*.05,pic:1+Math.floor(rnd()*4),a:(rnd()-.5)*.7,s:.4+rnd()*.1})};
 wall(0,0,FIELD_W,0);wall(0,FIELD_H,FIELD_W,FIELD_H);wall(0,0,0,FIELD_H);wall(FIELD_W,0,FIELD_W,FIELD_H);
 const mid=FIELD_H/2,gap=1.15;T.gaps=[];
 for(const x of [4,8])for(const y of [0,mid]){const g=y+.75+rnd()*(mid-1.5);wall(x,y,x,g-gap/2);wall(x,g+gap/2,x,y+mid);T.gaps.push([x,g])}
 for(const x of [0,4,8]){const g=x+1+rnd()*2;wall(x,mid,g-gap/2,mid);wall(g+gap/2,mid,x+4,mid);T.gaps.push([g,mid])}
 T.clods.sort((a,b)=>a.y-b.y);
 // From thick rice to nearly open water.
 const kinds=[.95,.88,.75,.62,.42,.26].map(v=>[rnd(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 // Start in thick rice.
 const home=kinds.indexOf(Math.max(...kinds));T.x=home%3*4+1.3+rnd()*1.4;T.y=(Math.floor(home/3)+.5)*mid;
 for(let p=0;p<6;p++){
  const px=p%3*4,py=Math.floor(p/3)*mid;
  T.pools.push({x:px+1+rnd()*2,y:py+.9+rnd()*(mid-1.8),r:.5+rnd()*.3});
  for(let y=.45;y<mid-.35;y+=.37)for(let x=.5;x<3.6;x+=.45){
   const g={x:px+x+(rnd()-.5)*.17,y:py+y+(rnd()-.5)*.14,pic:1+Math.floor(rnd()*3),size:.36+rnd()*.16,sway:rnd()*9,bend:0,flip:rnd()<.5};
   if(rnd()>kinds[p]||hop(g.x,g.y,T.x,T.y)<.5||T.gaps.some(q=>hop(g.x,g.y,q[0],q[1])<.62)||T.pools.some(q=>hop(g.x,g.y,q.x,q.y)<q.r))continue;
   T.tufts.push(g)
  }
 }
 T.tufts.sort((a,b)=>a.y-b.y);
 for(let i=0;i<7;i++)addFish(T,rnd,-1,true);
 return T
}
// True when a circle at x, y touches a bank.
function onBank(T,x,y,r=.13){
 if(x<.2||y<.2||x>FIELD_W-.2||y>FIELD_H-.2)return true;
 for(const [a,b,c,d] of T.banks){const l=(c-a)**2+(d-b)**2,k=l?clamp(((x-a)*(c-a)+(y-b)*(d-b))/l,0,1):0;if(hop(x,y,a+(c-a)*k,b+(d-b)*k)<.15+r)return true}
 return false
}
// The straight way between two points is free of banks.
function clearWay(T,x,y,a,b){const n=Math.ceil(hop(x,y,a,b)/.12);for(let i=1;i<=n;i++)if(onBank(T,x+(a-x)*i/n,y+(b-y)*i/n,.1))return false;return true}
// kind -1: a fish on its own. 0 to 3: a fish under white, purple, gold or red bubbles.
function addFish(T,rnd,kind,start=false){
 const life=kind<0?25+rnd()*30:signs[kind][0]*1.15,far=kind<0?2.4:clamp(CREEP*life*.62,.62,1.7);
 for(let i=0;i<120;i++){
  const a=rnd()*2*PI,d=(kind<0?(start?.7:1.15):.55)+rnd()*Math.max(.05,far-(kind<0?1.15:.55)),x=T.x+cos(a)*d,y=T.y+sin(a)*d;
  if(onBank(T,x,y,.22)||kind>=0&&!clearWay(T,T.x,T.y,x,y)||T.fish.some(f=>hop(f.x,f.y,x,y)<.3))continue;
  const roll=kind===0?pick([25,10,65],rnd):2,rank=kind>0?kind+1:rnd()<(kind<0?.12:places[0][4]/65)?1:0;
  // Some white bubbles are only gas from the mud, with rubbish or something useful below.
  const f={x,y,kind,life,full:life,fear:0,scares:0,seed:rnd()*9,a:rnd()*2*PI,v:.04,turn:rnd()*2,face:rnd()<.5?1:-1,size:.19+rnd()*.05+(rank>1?.03:0),gas:roll<2?['trash','useful'][roll]:'',data:roll<2?null:wildFish(0,rank,rnd)};
  T.fish.push(f);if(kind>=0)T.events.push(['bubble',f]);return f
 }
 return null
}
function sawahBubble(T,rnd=Math.random,force=-1){const odds=[...places[0][3]];return addFish(T,rnd,force>=0?force:pick(odds,rnd))}
const senseOf=f=>f.kind<0?1.1:signs[f.kind][1];
// Frighten a fish: it shoots to the nearest rice clump and hides there, or leaves after the third time.
function bolt(T,f,rnd){
 if(f.gas||f.dash>0)return;
 f.fear=.35;f.scares++;f.dash=.9;f.away=Math.atan2(f.y-T.y,f.x-T.x)+(rnd()-.5)*.5;f.home=null;
 if(f.scares<3){let best=1.5;for(const g of T.tufts){const d=hop(g.x,g.y,f.x,f.y),out=hop(g.x,g.y,T.x,T.y);if(d<best&&d>.18&&out>.4&&clearWay(T,f.x,f.y,g.x,g.y)){best=d;f.home=g}}}
 T.events.push(['dart',f])
}
function sawahStep(T,dt,input,rnd=Math.random){
 if(T.mode==='walk'||T.mode==='dip'){
  if(T.mode==='walk'){
   T.time=Math.max(0,T.time-dt);
   const m=Math.min(1,Math.hypot(input.x,input.y)),want=m<.12?0:m*WADE;
   T.v+=(want-T.v)*Math.min(1,dt*(want>T.v?3.2:5));
   if(want)T.dir=Math.atan2(input.y,input.x);
   if(T.v>.01){
    // Mud holds the foot: each stride surges, then slows.
    const was=Math.floor(T.step);T.step+=T.v*dt*3.4;const push=.62+.76*Math.abs(sin(T.step*PI))**1.5,d=T.dir??0,s=T.v*push*dt,nx=T.x+cos(d)*s,ny=T.y+sin(d)*s;
    if(!onBank(T,nx,ny)){T.x=nx;T.y=ny}else if(!onBank(T,nx,T.y))T.x=nx;else if(!onBank(T,T.x,ny))T.y=ny;else T.v*=.8;
    if(Math.floor(T.step)!==was){const side=Math.floor(T.step)%2?1:-1,q={x:T.x+side*.13,y:T.y+.5};T.events.push(['wade',T.v>CREEP]);T.rings.push({...q,t:0,big:T.v>CREEP});T.mud.push({...q,t:T.v>CREEP?0:1.6})}
   }
   if((T.next-=dt)<=0){T.next=6+rnd()*9;if(T.fish.filter(f=>f.kind>=0).length<3)sawahBubble(T,rnd)}
   if((T.spawn-=dt)<=0){T.spawn=1.2+rnd()*2;if(T.fish.filter(f=>f.kind<0).length<8)addFish(T,rnd,-1)}
  }
  for(const f of T.fish){
   const d=hop(f.x,f.y,T.x,T.y);
   if(T.mode==='walk')f.life-=dt;
   if(!f.gas){
    const near=clamp(1-d/.85,0,1);
    if(!f.hidden)f.fear=clamp(f.fear+((clamp((T.v-CREEP)/(WADE-CREEP),0,1)*near*2.5+(d<.3?.36:0))*senseOf(f)-.2)*dt,0,1);
    if(f.fear>=1)bolt(T,f,rnd);
    if(f.dash>0){
     f.dash-=dt;const to=f.home?Math.atan2(f.home.y-f.y,f.home.x-f.x):f.away,s=1.05*Math.min(1,f.dash+.35)*dt;f.a=to;
     if(!onBank(T,f.x+cos(to)*s,f.y+sin(to)*s,.05)){f.x+=cos(to)*s;f.y+=sin(to)*s}
     if(f.home&&hop(f.x,f.y,f.home.x,f.home.y)<.05){f.dash=0;f.hidden=4+rnd()*4}
     else if(f.dash<=0){if(f.scares>=3)f.gone=1;else if(f.home)f.dash=.3}
    }else if(f.hidden){f.hidden-=dt;f.fear=0;if(f.hidden<=0){f.hidden=0;f.home=null}}
    else{
     if((f.turn-=dt)<0){f.turn=1.2+rnd()*2.6;f.a+=(rnd()-.5)*2;f.v=rnd()<.35?.008:(f.kind<0?.055:.03)+rnd()*.03}
     const x=f.x+cos(f.a)*f.v*dt,y=f.y+sin(f.a)*f.v*.6*dt;if(onBank(T,x,y,.12))f.a+=2+rnd();else{f.x=x;f.y=y}
    }
   }
   if(f.life<=0){f.gone=1;if(f.kind>0)T.events.push(['late',f])}
   if(f.kind<0&&d>3)f.gone=1
  }
  T.fish=T.fish.filter(f=>!f.gone);
  for(const g of T.tufts){const dx=g.x-T.x,dy=g.y-T.y;if(Math.abs(dx)>1.2||Math.abs(dy)>1.2)continue;const d=Math.hypot(dx,(dy+.02)*1.1),n=d<.36;if(n&&!g.near&&T.v>.05)T.events.push(['brush']);g.near=n;g.bend+=((n?(dx<0?-1:1)*clamp((.36-d)*4.5,0,1):0)-g.bend)*Math.min(1,dt*6)}
 }
 if(T.mode==='dip'){
  T.v*=.85;T.dip+=dt;
  // A fish that is already nervous may bolt while the basket goes down.
  if(!T.felt&&T.dip>.1){T.felt=true;for(const f of T.fish)if(!f.hidden&&hop(f.x,f.y,T.x,T.y)<.5&&f.fear>.5&&rnd()<(f.fear-.35)*1.3)bolt(T,f,rnd)}
  if(!T.checked&&T.dip>=.32){T.checked=true;sawahScoop(T,rnd)}
  if(T.dip>=.95){T.mode='basket';T.felt=false}
 }
 for(const [k,n] of [['mud',4],['rings',1.4],['used',40]])T[k]=T[k].filter(o=>(o.t+=dt)<n)
}
function sawahScoop(T,rnd=Math.random){
 const f=T.fish.filter(o=>hop(o.x,o.y,T.x,T.y)<GRAB).sort((a,b)=>b.kind-a.kind)[0];
 for(const o of T.fish)if(o!==f&&!o.hidden&&hop(o.x,o.y,T.x,T.y)<.8){o.fear+=.55;if(o.fear>=1)bolt(T,o,rnd)}
 // In the rice there is room to slip away: about half the time it shoots out again.
 if(f&&f.hidden&&rnd()<.5){f.hidden=0;f.home=null;f.dash=0;bolt(T,f,rnd);T.events.push(['slip']);T.used.push({x:T.x,y:T.y,t:0});return fillBasket(T,'trash',null,rnd)}
 if(f){T.fish.splice(T.fish.indexOf(f),1);T.used.push({x:T.x,y:T.y,t:0});return fillBasket(T,f.gas||'fish',f.data,rnd)}
 const stale=T.used.some(o=>hop(o.x,o.y,T.x,T.y)<.3),r=pick(stale?[95,5,0,0]:[60,15,20,5],rnd);
 T.used.push({x:T.x,y:T.y,t:0});
 fillBasket(T,['trash','useful','fish','fish'][r],r>1?wildFish(0,r-2,rnd):null,rnd)
}

// ---- Drawing ----
const murky={};
function murkyFish(look){
 if(murky[look])return murky[look];
 const c=document.createElement('canvas');c.width=c.height=220;murky[look]=c;
 const im=new Image;im.onload=()=>{const x=c.getContext('2d'),k=200/Math.max(im.width,im.height),w=im.width*k,h=im.height*k;x.save();if(bounds[look][4]){x.translate(220,0);x.scale(-1,1)}x.drawImage(im,110-w/2,110-h/2,w,h);x.restore();x.globalCompositeOperation='source-atop';x.fillStyle='#4e4c1e73';x.fillRect(0,0,220,220);c.done=true};im.src='thumb/'+(look+1)+'.webp';return c
}
const shade=document.createElement('canvas');shade.width=shade.height=64;
function drawSwimmer(T,f,S,X,Y){
 if(f.gas||f.hidden||!f.data)return;
 const d=hop(f.x,f.y,T.x,T.y),seen=clamp(1.5-d*1.05,f.kind>0?.55:.16,.86)*Math.min(1,(f.full-f.life)*1.5,f.life/1.5),c=murkyFish(f.data.look);if(!c.done||seen<=0)return;
 const z=f.size*S*1.25,x=X(f.x),y=Y(f.y),want=cos(f.a)<0?1:-1,quick=f.dash>0;f.face+=(want-f.face)*(quick?.4:.07);
 const flip=Math.abs(f.face)<.18?.18*Math.sign(f.face||1):f.face,wave=t*(quick?26:5+f.v*50)+f.seed;
 pc.save();pc.translate(x+S*.02,y+S*.045);pc.scale(flip,.5);const sa=seen*.6;glow(0,0,z*.52,'#0a1406',sa);pc.restore();
 pc.save();pc.translate(x,y+sin(t*1.3+f.seed)*S*.004);pc.scale(flip,1);pc.rotate(clamp(-sin(f.a),-.5,.5)*.6);pc.globalAlpha=seen;
 for(let i=0;i<14;i++){const u=i/14,b=Math.max(0,u-.28)**1.3*z*.16*sin(wave-u*4);pc.drawImage(c,u*220,0,220/14+.4,220,-z/2+u*z,-z/2+b,z/14+.5,z)}
 pc.restore();
 if(f.fear>.35&&!quick&&f.kind<0){pc.font='800 '+Math.round(S*.055)+'px system-ui';pc.textAlign='center';pc.lineWidth=4;pc.strokeStyle='#00161bd0';pc.fillStyle=f.fear>.65?'#ff7a5c':'#ffd766';pc.strokeText('!',x,y-z*.42);pc.fillText('!',x,y-z*.42)}
}
function drawRice(T,g,S,X,Y){
 const im=art['tuft'+g.pic],dark=copyOf('tuft'+g.pic,'#000',1);if(!loaded(im)||!dark)return;
 const fish=T.fish.find(f=>f.hidden&&f.home===g),shake=fish&&(t+fish.seed)%.9<.45?sin(t*40)*.12:0,s=g.size*S,x=X(g.x),y=Y(g.y),lean=sin(t*1.4+g.sway)*.05+g.bend*.75+shake;
 if(fish){pc.strokeStyle='#eafff4';pc.lineWidth=1.8;for(let i=0;i<2;i++){const q=(t*.9+i/2)%1;pc.globalAlpha=(1-q)*.55;pc.beginPath();pc.ellipse(x,y-s*.06,s*(.12+q*.32),s*(.08+q*.22),0,0,2*PI);pc.stroke()}}
 pc.save();pc.translate(x,y);pc.globalAlpha=.3;pc.transform(1,0,lean-.55,.5,0,0);pc.drawImage(dark,-s/2,-s*.94,s,s);pc.restore();
 pc.globalAlpha=1;pc.save();pc.translate(x,y);pc.transform(g.flip?-1:1,0,g.flip?lean:-lean,1-Math.abs(g.bend)*.4,0,0);pc.drawImage(im,-s/2,-s*.94,s,s);pc.restore();pc.globalAlpha=1
}
function drawHands(x,y,r,tilt=0){
 const im=art.hands;if(!loaded(im))return;const k=r/256.3;pc.save();pc.translate(x,y);pc.rotate(tilt);pc.drawImage(im,-556.5*k,-270*k,im.naturalWidth*k,im.naturalHeight*k);pc.restore()
}
// Broad light and dark, deep pools and the shade beside the banks, painted once at low size for the whole field.
function toneOf(T){
 if(T.tone)return T.tone;
 const k=26,c=T.tone=document.createElement('canvas');c.width=(FIELD_W+2)*k;c.height=(FIELD_H+2)*k;const x=c.getContext('2d');
 const dot=(px,py,rad,color,al)=>{px=(px+1)*k;py=(py+1)*k;rad*=k;const m=x.createRadialGradient(px,py,0,px,py,rad);m.addColorStop(0,color);m.addColorStop(1,color+'00');x.globalAlpha=al;x.fillStyle=m;x.fillRect(px-rad,py-rad,rad*2,rad*2)};
 for(let i=0;i<70;i++)dot(Math.random()*FIELD_W,Math.random()*FIELD_H,.6+Math.random()*.7,i%2?'#2f3410':'#b39a4a',i%2?.4:.18);
 for(const p of T.pools)dot(p.x,p.y,p.r*1.6,'#141c0c',.8);
 for(const q of T.clods)dot(q.x+.05,q.y+.08,.34,'#0c1404',.42);
 return c
}
function drawSawah(T,W,H){
 const S=H;T.shake=(T.shake||0)*.88;if(!T.life)makeLife(T);
 const walk=T.v/WADE,bobY=Math.abs(sin(T.step*PI))*.016*walk,bobX=sin(T.step*PI)*.02*walk;
 T.cam??={x:T.x,y:T.y};T.cam.x+=(T.x-T.cam.x)*.2;T.cam.y+=(T.y-T.cam.y)*.2;
 const l=T.cam.x-W/S/2+T.shake*sin(t*61)*.01+bobX*.35,top=T.cam.y-AIM+T.shake*cos(t*53)*.01+bobY*.5,X=x=>(x-l)*S,Y=y=>(y-top)*S,sees=(x,y,m)=>X(x)>-m*S&&X(x)<W+m*S&&Y(y)>-m*S&&Y(y)<H+m*S;
 pc.fillStyle='#6b6630';pc.fillRect(0,0,W,H);
 const tile=art.sawah;
 if(loaded(tile)){const tw=2.15*S,th=tw*tile.naturalHeight/tile.naturalWidth,ox=((X(0)%tw)+tw)%tw-tw,oy=((Y(0)%th)+th)%th-th;for(let y=oy;y<H;y+=th)for(let x=ox;x<W;x+=tw)pc.drawImage(tile,x,y,tw+.6,th+.6)}
 pc.drawImage(toneOf(T),X(-1),Y(-1),(FIELD_W+2)*S,(FIELD_H+2)*S);
 for(const u of T.used)glow(X(u.x),Y(u.y),S*.3,'#5a4020',.6*(1-u.t/40));
 for(const m of T.mud)glow(X(m.x),Y(m.y),S*(.13+.07*m.t),'#6a4d28',.62*(1-m.t/4));
 drawFry(T,S,X,Y);
 for(const f of T.fish)if(sees(f.x,f.y,.4))drawSwimmer(T,f,S,X,Y);
 // Sun on the water.
 if(sun.width!==256)makeSun();
 pc.save();pc.globalCompositeOperation='lighter';for(const [z,a,dx,dy] of [[.62,.11,.02,.014],[.85,.08,-.023,.017]]){pc.globalAlpha=a;const g=z*S,ox=((X(t*dx)%g)+g)%g-g,oy=((Y(t*dy)%g)+g)%g-g;for(let y=oy;y<H;y+=g)for(let x=ox;x<W;x+=g)pc.drawImage(sun,x,y,g+.5,g+.5)}pc.restore();
 for(const r of T.rings)for(let i=0;i<2;i++){const q=r.t/1.4-i*.16;if(q<0)continue;pc.globalAlpha=(1-q)*(r.big?.42:.26)*(1-i*.4);pc.strokeStyle='#f4fff0';pc.lineWidth=(r.big?3:2)*(1-q*.6);pc.beginPath();pc.ellipse(X(r.x),Y(r.y),S*(.08+q*(r.big?.4:.28)),S*(.06+q*(r.big?.32:.22)),0,0,2*PI);pc.stroke()}
 pc.globalAlpha=1;
 for(const f of T.life.leaves)if(sees(f.x,f.y,.2)){const im=art[f.pic];if(!loaded(im))continue;const s=f.s*S*1.9;pc.save();pc.translate(X(f.x),Y(f.y));pc.globalAlpha=.3;pc.fillStyle='#000';pc.beginPath();pc.ellipse(5,7,s*.42,s*.24,f.a,0,2*PI);pc.fill();pc.globalAlpha=1;pc.rotate(f.a+.08*sin(t*1.4+f.p));pc.drawImage(im,-s/2,-s/2,s,s);pc.restore()}
 for(const c of T.clods)if(sees(c.x,c.y,.3)){const im=art['bank'+c.pic];if(!loaded(im))continue;const s=c.s*S;pc.save();pc.translate(X(c.x),Y(c.y));pc.rotate(c.a);pc.drawImage(im,-s/2,-s/2,s,s);pc.restore()}
 for(const f of T.fish)if(f.kind>=0&&!f.hidden&&!(f.dash>0)&&sees(f.x,f.y,.3))drawBubble(f,S*1.35,x=>X(x),y=>Y(y)-S*.05);
 for(const g of T.tufts)if(sees(g.x,g.y,.5))drawRice(T,g,S,X,Y);
 // Hands and basket.
 const near=T.mode==='walk'&&T.fish.some(f=>(f.kind>=0||!f.hidden)&&hop(f.x,f.y,T.x,T.y)<GRAB),x=X(T.x)+bobX*S,dip=T.mode==='dip'?T.dip:0,down=dip?sin(clamp(dip/.62,0,1)*PI):0,lift=dip>.62?clamp((dip-.62)/.33,0,1):0;
 // At rest the hands wait low; a scoop throws them forward to the ring, under, and back up to the eyes.
 const out=dip?(dip<.62?Math.min(1,dip/.24)**.7:1):0,back=IDLE_Y*(1-out),y=Y(T.y)+(back+bobY+sin(t*1.5)*.003+lift*(.55-AIM))*S,r=(HOLD*(1-down*.08)+lift*(.424-HOLD))*S,tilt=sin(T.step*PI)*.035*walk,hx=x+(1-out)*sin(T.step*PI)*.006*S;
 if(T.mode==='walk'){const R=S*GRAB*.95,cx=X(T.x),cy=Y(T.y);pc.save();pc.globalAlpha=near?1:.4;pc.strokeStyle=near?'#ffe16b':'#f4ffe8';pc.lineWidth=near?4.5:2;pc.setLineDash(near?[13,9]:[5,11]);pc.lineDashOffset=-t*(near?34:8);pc.beginPath();pc.ellipse(cx,cy,R*(near?1+.04*sin(t*9):1),R*.94,0,0,2*PI);pc.stroke();pc.restore()}
 if(T.mode!=='basket'){
  const high=1-down;glow(hx+S*.045*high,y+S*.075*high,r*1.25,'#0a1204',.6);
  drawHands(hx,y,r,tilt);
  if(down>.35&&!lift){const q=(down-.35)/.65;pc.save();pc.globalAlpha=q*.62;pc.fillStyle='#6d6630';pc.beginPath();pc.ellipse(hx,y,r*.99,r*.97,0,0,2*PI);pc.fill();pc.globalAlpha=q*.8;pc.strokeStyle='#f6fff2';pc.lineWidth=5;pc.beginPath();for(let i=0;i<=40;i++){const a=i/40*2*PI,e=1.02+.03*sin(a*7+t*20);pc.lineTo(hx+cos(a)*r*e,y+sin(a)*r*e*.98)}pc.stroke();pc.restore()}
 }
 $('scoop').classList.toggle('near',near);
 drawAbove(T,W,H,S,X,Y);
 for(const f of T.fish)if(f.kind>=0)drawPointer(f,W,H,X,Y);
 if(T.mode==='walk')drawPlots(T,W)
}
// Small plan of the plots, so nobody gets lost behind the banks.
function drawPlots(T,W){
 const k=8.2,w=FIELD_W*k,h=FIELD_H*k,x=W-w-Math.max(14,W*.03),y=62;
 pc.save();pc.translate(x,y);pc.globalAlpha=.85;pc.fillStyle='#04191ec4';pc.beginPath();pc.roundRect?.(-5,-5,w+10,h+10,8);pc.fill();
 pc.strokeStyle='#8fbf52';pc.lineWidth=2;for(const [a,b,c,d] of T.banks){pc.beginPath();pc.moveTo(a*k,b*k);pc.lineTo(c*k,d*k);pc.stroke()}
 for(const f of T.fish)if(f.kind>=0){pc.fillStyle=signs[f.kind][2];pc.beginPath();pc.arc(f.x*k,f.y*k,f.kind?3.4:2.4,0,2*PI);pc.fill()}
 pc.fillStyle='#fff';pc.strokeStyle='#d33';pc.lineWidth=2.4;pc.beginPath();pc.arc(T.x*k,T.y*k,3.2,0,2*PI);pc.fill();pc.stroke();pc.restore()
}
