// Raja 2027, the giant (fish 130, GIANT): bigger than every other fish. It swims to the left, turns round, swims to the right, and turns back.
// Touched, it looks at the player with its gills open for a few seconds. Turning and flaring are the owner's own film, fish/130.mp4: colour above,
// mask below (work/gk.py cuts it out, gr2.py lays it over the side pictures, gb2.py bakes it). 130.webp and 130r.webp are its left and right side.
const GIANT=129,BIG=1.35,isGiant=id=>designOf(id)===GIANT&&!growOf(id);
// From gb2.py: where flare, turn to the right, turn to the left, and flare for the right side (drawn mirrored) begin and end; the size of the film, its scale, and where the left picture starts
// in it; how much bigger the right picture is drawn; how far the middle of the fish travels in a turn.
const GF={cut:[0,4.733,8.233,11.733,17.133],w:960,h:672,s:.8,x:130,y:80,big:1.0445,dx:-65.8,dy:9.6};
const GA={v:null,ok:false,gl:null,bad:false,box:null};
// x, y: place, in parts of `side`; dir -1 swims left; act: '', 'flare', 'right', 'left'; step: settle, film, leave; calm: the swimming has settled; mix: how much film shows
const gNew=()=>({x:0,y:0,dir:-1,sx:-1,v:0,act:'',step:'',calm:0,mix:0,age:0});let GS=gNew();
function giantReset(){GA.v?.pause();GS=gNew()}
function giantLoad(){
 if(GA.v||GA.bad||GA.wait)return GA.ok;
 const v=GA.v=document.createElement('video');v.muted=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.disablePictureInPicture=true;
 v.oncanplaythrough=()=>{GA.ok=!!giantGL()&&!!GA.right};v.onerror=()=>{if(v.src){GA.bad=true;GA.ok=false}};
 const r=new Image;r.onload=()=>{const c=document.createElement('canvas'),x=c.getContext('2d'),k=840/1016*GF.big;c.width=c.height=1000;x.translate(500,500);x.scale(-k,k);x.drawImage(r,-r.width/2,-r.height/2);c.half=Math.ceil(r.height*k/2)+4;GA.right=c;GA.ok=!!GA.gl};r.src='fish/130r.webp';
 fetch('fish/130.mp4').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{v.src=URL.createObjectURL(b);v.load()}).catch(()=>{GA.v=null;GA.wait=true;setTimeout(()=>GA.wait=false,8000)});return false
}
function giantGL(){
 if(GA.gl||GA.bad)return GA.gl;
 try{
  const cv=document.createElement('canvas');cv.width=GF.w;cv.height=GF.h;const g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!g)throw Error('no webgl');
  const P=g.createProgram();for(const [k,s] of [[g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}'],[g.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D a;void main(){vec2 q=vec2(u.x,clamp(u.y*.5,.001,.499));float m=clamp((texture2D(a,q+vec2(0,.5)).g-.03)/.94,0.,1.);gl_FragColor=vec4(texture2D(a,q).rgb*m,m);}']]){const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);g.attachShader(P,o)}
  g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error('link');g.useProgram(P);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);
  cv.addEventListener('webglcontextlost',()=>{GA.gl=null;GA.ok=false;giantReset();GA.lost=(GA.lost||0)+1;if(GA.lost>3)GA.bad=true;else setTimeout(()=>{GA.ok=!!giantGL()&&!!GA.right},1500)});
  GA.gl={cv,g}
 }catch(e){GA.bad=true;oops.push('giant: '+e.message)}
 return GA.gl
}
const giantClip=()=>GS.act==='flare'?GS.dir>0?3:0:GS.act==='right'?1:2;
function giantFrame(){const {g}=GA.gl||{};if(!g||GA.v.readyState<2)return false;try{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,GA.v);g.drawArrays(g.TRIANGLE_STRIP,0,4);return true}catch{GA.bad=true;GA.ok=false;giantReset();return false}}
// The film waits on its first picture until the swimming fish has settled into the same pose; only then does it run.
function giantAct(act){
 if(GS.act||!GA.ok)return false;const v=GA.v;GS.act=act;GS.step='settle';GS.age=0;GS.shot=false;v.pause();v.playbackRate=act==='flare'?1:1.25;const t=GF.cut[giantClip()]+.005;if(Math.abs(v.currentTime-t)>.02)v.currentTime=t;return true
}
// A touch in the middle of a turn is kept: it flares as soon as the turn is over.
function giantTouch(loud=true){if(!giantLoad())return false;if(GS.act&&GS.act!=='flare'){GS.wish=true;return false}if(!giantAct('flare'))return false;if(loud)sfx('flare');return true}
// One moment of its life. lim: how far from the middle it may swim, in parts of side; 0 keeps it in place.
function giantStep(dt,lim){
 giantLoad();const G=GS,v=GA.v,toward=(a,b,d)=>a<b?Math.min(b,a+d):Math.max(b,a-d);G.age+=dt;
 if(G.act){
  G.v=toward(G.v,0,dt*.12);
  if(G.step==='settle'){
   G.calm=toward(G.calm,1,dt*4.5);
   if(!v.seeking&&!G.shot)G.shot=giantFrame();
   if(G.shot&&G.calm===1){G.mix=toward(G.mix,1,dt*8);if(G.mix===1){G.step='film';G.age=0;v.play().catch(()=>{G.step='leave'})}}
   else if(G.age>4){G.act='';G.step=''}
  }else if(G.step==='film'){
   const end=GF.cut[giantClip()+1];if(v.currentTime!==G.at&&v.currentTime<end-.02){G.at=v.currentTime;giantFrame()}
   if(v.paused&&!v.ended&&G.age>.5&&!document.hidden)v.play().catch(()=>{G.step='leave'});
   if(v.ended||v.currentTime>=end-.04||G.age>9)G.step='leave';
   if(G.step==='leave'){v.pause();const k=840/1e6;if(G.act==='right'){G.dir=1;G.x+=GF.dx*k;G.y+=GF.dy*k}else if(G.act==='left'){G.dir=-1;G.x-=GF.dx*k;G.y-=GF.dy*k}G.gone=G.act;G.sx=G.dir}
  }else{G.mix=toward(G.mix,0,dt*8);if(!G.mix){G.act=G.step='';if(G.wish){G.wish=false;giantTouch();return}const t=GF.cut[G.dir<0?1:2]+.005;if(Math.abs(v.currentTime-t)>.02)v.currentTime=t}} // stands ready for the next turn
 }else{
  G.calm=toward(G.calm,0,dt*1.4);G.y=toward(G.y,0,dt*.01);
  const go=lim?G.dir*.052*(1-G.calm):0;G.v=toward(G.v,go,dt*.05);G.x+=G.v*dt;if(!lim)G.x=toward(G.x,0,dt*.05);
  if(lim&&G.x*G.dir>lim){if(GA.ok)giantAct(G.dir<0?'right':'left');else if(!GA.v||GA.bad||G.age>6){G.dir=-G.dir;G.age=0}}
  G.sx=toward(G.sx,G.dir,dt*3) // without the film it turns like a sheet of paper
 }
}
const giantOut=[0,1].map(()=>{const c=document.createElement('canvas');c.width=c.height=1000;return c});
// The fish round the origin; side = the box that pose() fills; left = the picture of its left side as normalise() leaves it.
function giantAt(ctx,side,time,px,left){
 const G=GS,m=G.mix,amp=1-G.calm;
 const one=(src,n,a,sx)=>{if(a<=0)return;pose(src,giantOut[n].getContext('2d'),time,6,px,amp);ctx.save();ctx.globalAlpha*=Math.min(1,a);ctx.scale(sx,1);ctx.drawImage(giantOut[n],-side/2,-side/2,side,side);ctx.restore()};
 if(m<1){const a=2*(1-m),sx=Math.abs(G.sx)<.08?.08*Math.sign(G.sx||1):G.sx;if(sx<0||!GA.right)one(left,0,a,-sx);else one(GA.right,1,a,-sx)}
 if(m<=0||!GA.gl)return;
 // While the film leaves, the place already belongs to the end of the turn.
 const k=side/1000*840/1016,ph=661,after=G.step==='leave',ox=G.act==='left'&&!after?-GF.dx:G.act==='right'&&after?-GF.dx:0,oy=G.act==='left'&&!after?-GF.dy:G.act==='right'&&after?-GF.dy:0;
 ctx.save();ctx.globalAlpha*=Math.min(1,2*m);if(G.act==='flare'&&G.dir>0)ctx.scale(-1,1);ctx.drawImage(GA.gl.cv,(ox-GF.x-508)*k,(oy-GF.y-ph/2)*k,GF.w/GF.s*k,GF.h/GF.s*k);ctx.restore()
}
let ggWho='';
function giantLive(dt,lim,where){const who=active+where;if(ggWho!==who){ggWho=who;giantReset()}giantStep(dt,lim)}
document.addEventListener('pointerdown',e=>{
 if(opening||panel.open||!isGiant(active)||!GA.box||arenaOn||tripOn||farmOn||e.target.closest?.('button,input,a'))return;
 const [x,y]=innerHeight>innerWidth?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY],[X,Y,R]=GA.box;
 if(Math.abs(x-X)<R*.48&&Math.abs(y-Y)<R*.32)giantTouch()
},true);
// The window of the edition: there it shows its act by itself again and again.
function giantShow(cv){
 const src=document.createElement('canvas');src.width=src.height=1000;const img=new Image;let then=performance.now(),ok=false,tt=0,rest=1;
 img.onload=()=>{normalise(img,GIANT,src.getContext('2d'));ok=true};img.src='fish/'+(GIANT+1)+'.webp';ggWho='';giantReset();cv.onclick=()=>giantTouch();
 const go=now=>{
  if(!cv.isConnected||!panel.open){ggWho='';return giantReset()}requestAnimationFrame(go);if(now-then<28||!ok)return;const dt=Math.min(.06,(now-then)/1000);then=now;tt+=dt;giantStep(dt,.05);
  if(!GS.act&&(rest-=dt)<0&&giantTouch(false))rest=4;
  const k=Math.min(2,devicePixelRatio),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k);if(!W)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const x=cv.getContext('2d'),side=Math.min(H*1.5,W*1.02);x.clearRect(0,0,W,H);x.save();x.translate(W/2+GS.x*side,H*.5+GS.y*side+H*.012*sin(tt));giantAt(x,side,tt,side,src);x.restore()
 };requestAnimationFrame(go)
}
