// Raja 2027, the giant (fish 130, GIANT): bigger than every other fish. It swims like the others; when touched it turns to the player,
// opens its gills for a few seconds and turns back. That act is the owner's own film: fish/130.mp4, 848x640, colour above, mask below
// (work/gk.py cuts it out, gr.py lays it over the side picture, gb.py bakes it). Swimming the other way it is simply mirrored.
const GIANT=129,BIG=1.35,isGiant=id=>designOf(id)===GIANT&&!growOf(id);
const GA={v:null,ok:false,on:false,mix:0,calm:0,age:0,gl:null,bad:false,box:null}; // calm: how far the swimming has settled, mix: how much of the film shows
const GAW=848,GAH=640,GAS=.8,GAX=40,GAY=60; // size of the film, its scale and where the side picture starts in it
function giantLoad(){
 if(GA.v||GA.bad)return GA.ok;
 const v=GA.v=document.createElement('video');v.muted=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.disablePictureInPicture=true;
 v.oncanplaythrough=()=>{GA.ok=!!giantGL()};v.onerror=()=>{GA.bad=true;GA.ok=GA.on=false};
 fetch('fish/130.mp4').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{v.src=URL.createObjectURL(b);v.load()}).catch(()=>{GA.v=null;GA.wait=true;setTimeout(()=>GA.wait=false,8000)});return false
}
function giantGL(){
 if(GA.gl||GA.bad)return GA.gl;
 try{
  const cv=document.createElement('canvas');cv.width=GAW;cv.height=GAH;const g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!g)throw Error('no webgl');
  const P=g.createProgram();for(const [k,s] of [[g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}'],[g.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D a;void main(){vec2 q=vec2(u.x,clamp(u.y*.5,.001,.499));float m=clamp((texture2D(a,q+vec2(0,.5)).g-.03)/.94,0.,1.);gl_FragColor=vec4(texture2D(a,q).rgb*m,m);}']]){const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);g.attachShader(P,o)}
  g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error('link');g.useProgram(P);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);
  cv.addEventListener('webglcontextlost',()=>{GA.gl=null;GA.on=false;GA.mix=0;GA.lost=(GA.lost||0)+1;if(GA.lost>3)GA.bad=true});
  GA.gl={cv,g}
 }catch(e){GA.bad=true;oops.push('giant: '+e.message)}
 return GA.gl
}
function giantStop(){GA.on=false;GA.mix=GA.calm=0;GA.v?.pause()}
// A touch. Nothing happens while the act runs.
function giantTouch(loud=true){
 if(GA.on||GA.mix>0||!giantLoad()||!giantGL())return false;
 GA.on=true;GA.age=0;GA.seen=false;const v=GA.v;try{v.currentTime=0}catch{}v.play().catch(()=>{GA.on=false});if(loud)sfx('flare');return true
}
function giantStep(dt){
 const v=GA.v;if(GA.on){
  GA.age+=dt;GA.calm=Math.min(1,GA.calm+dt*5);
  if(v.ended||GA.age>9)GA.on=false;
  else if(v.readyState>1&&v.currentTime>0){GA.seen=true;if(GA.calm===1)GA.mix=Math.min(1,GA.mix+dt*8)}
  if(GA.on&&v.paused&&!v.ended&&GA.age>.5&&!document.hidden)v.play().catch(()=>{GA.on=false})
 }else{GA.mix=Math.max(0,GA.mix-dt*8);if(!GA.mix)GA.calm=Math.max(0,GA.calm-dt*1.6)}
}
// The fish round the origin; side = the box that pose() fills. `flat` draws the swimming fish.
function giantAt(ctx,side,flat){
 const m=GA.mix;if(m<1){ctx.save();ctx.globalAlpha*=Math.min(1,2*(1-m));flat();ctx.restore()}
 if(m<=0||!GA.gl)return;
 const {cv,g}=GA.gl;if(GA.v.readyState>1&&(GA.v.currentTime!==GA.at||GA.at===undefined)){GA.at=GA.v.currentTime;try{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,GA.v);g.drawArrays(g.TRIANGLE_STRIP,0,4)}catch{GA.bad=true;return giantStop()}}
 const [,,pw,ph]=bounds[GIANT],k=side/1000*840/pw;ctx.save();ctx.globalAlpha*=Math.min(1,2*m);ctx.drawImage(cv,(-GAX-pw/2)*k,(-GAY-ph/2)*k,GAW/GAS*k,GAH/GAS*k);ctx.restore()
}
let ggWho=-1;
function giantLive(dt){if(ggWho!==active){ggWho=active;giantStop()}giantLoad();giantStep(dt)}
document.addEventListener('pointerdown',e=>{
 if(opening||panel.open||!isGiant(active)||!GA.box||arenaOn||tripOn||farmOn||e.target.closest?.('button,input,a'))return;
 const [x,y]=innerHeight>innerWidth?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY],[X,Y,R]=GA.box;
 if(Math.abs(x-X)<R*.48&&Math.abs(y-Y)<R*.32)giantTouch()
},true);
// The window of the edition: there it does its act by itself again and again.
function giantShow(cv){
 const src=document.createElement('canvas'),out=document.createElement('canvas');src.width=src.height=out.width=out.height=1000;const img=new Image;let then=performance.now(),ok=false,tt=0,rest=1;
 img.onload=()=>{normalise(img,GIANT,src.getContext('2d'));ok=true};img.src='fish/'+(GIANT+1)+'.webp';giantStop();cv.onclick=()=>giantTouch();
 const go=now=>{
  if(!cv.isConnected||!panel.open)return giantStop();requestAnimationFrame(go);if(now-then<28||!ok)return;const dt=Math.min(.06,(now-then)/1000);then=now;tt+=dt;giantLoad();giantStep(dt);
  if(!GA.on&&GA.mix===0&&(rest-=dt)<0&&giantLoad()){rest=2.5;giantTouch(false)}
  const k=Math.min(2,devicePixelRatio),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k);if(!W)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const x=cv.getContext('2d'),side=Math.min(H*1.5,W*1.08);x.clearRect(0,0,W,H);x.save();x.translate(W/2,H*.5+H*.012*sin(tt));if(GA.mix<1)pose(src,out.getContext('2d'),tt,6,side,1-GA.calm);
  giantAt(x,side,()=>x.drawImage(out,-side/2,-side/2,side,side));x.restore()
 };requestAnimationFrame(go)
}
