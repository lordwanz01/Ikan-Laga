// Raja 2027, the giant (fish 130, GIANT): bigger than every other fish. It swims to the left, turns round, swims to the right, and turns back.
// The turns are the owner's own film, fish/130.mp4: colour above, mask below (work/gk.py cuts it out, gr2.py lays it over the side pictures, gb3.py bakes it).
// Touched, it turns its head to the player at once and opens its gills. That is his drawing 130f.webp: the side picture is bent into it, and 130f.json
// (work/gf.py) tells how every point travels. 130.webp and 130r.webp are its left and right side.
const GIANT=129,BIG=1.35,isGiant=id=>designOf(id)===GIANT&&!growOf(id);
// From gb2.py: where the turn to the right and the turn to the left begin and end; the size of the film, its scale, and where the left picture starts
// in it; how much bigger the right picture is drawn; how far the middle of the fish travels in a turn.
const GF={cut:[0,3.5,7],w:960,h:672,s:.8,x:130,y:80,big:1.0445,dx:-65.8,dy:9.6};
const GA={v:null,ok:false,gl:null,bad:false,box:null};
// x, y: place, in parts of `side`; dir -1 swims left; act: '', 'flare', 'right', 'left'; step: settle, film, leave; calm: the swimming has settled; mix: how much film shows
const gNew=()=>({x:0,y:0,dir:-1,sx:-1,v:0,act:'',step:'',calm:0,mix:0,age:0,u:0,g:0});let GS=gNew();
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
const giantClip=()=>GS.act==='right'?0:1;
function giantFrame(){const {g}=GA.gl||{};if(!g||GA.v.readyState<2)return false;try{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,GA.v);g.drawArrays(g.TRIANGLE_STRIP,0,4);return true}catch{GA.bad=true;GA.ok=false;giantReset();return false}}
// The film waits on its first picture until the swimming fish has settled into the same pose; only then does it run.
function giantAct(act){
 if(GS.act||!GA.ok)return false;const v=GA.v;GS.act=act;GS.step='settle';GS.age=0;GS.shot=false;v.pause();v.playbackRate=1.25;const t=GF.cut[giantClip()]+.005;if(Math.abs(v.currentTime-t)>.02)v.currentTime=t;return true
}
// ---- The flare ----
const GB={gl:null,bad:false,p:{}},GH=.3; // GH: how far the gills are folded in before they open
function flareLoad(){
 if(GB.gl||GB.bad)return !!GB.gl;
 if(!GB.p.s){for(const [k,f] of [['s','130'],['r','130r'],['f','130f']]){const i=GB.p[k]=new Image;i.src='fish/'+f+'.webp'}fetch('fish/130f.json').then(r=>r.json()).then(m=>GB.map=m,()=>{GB.p={}})}
 const M=GB.map;if(!M||!['s','r','f'].every(k=>GB.p[k]?.complete&&GB.p[k].naturalWidth))return false;
 try{
  const cv=document.createElement('canvas'),g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)throw Error('no webgl2');
  const VS=`#version 300 es
in vec2 p,d;uniform float kind,right,u,t,gill;uniform vec2 eye;out vec2 uv;const float K=.8268;const vec2 C=vec2(520,450);
float sm(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
// The same swimming as pose() in reef.js, so the first picture of the flare is the last one of the swimming fish.
vec2 wave(vec2 s){float x=(s.x-C.x)*K+500.,y=(s.y-C.y)*K,q=clamp((x-300.)/620.,0.,1.),v=clamp((x-655.)/265.,0.,1.),a=min(1.,q/.32),f=a*a*(3.-2.*a),b=3.55*t+.36*sin(t),h=b-4.1*q+1.1;
 float dy=f*(10.+14.*q)*sin(h)+7.*v*v*sin(b*1.7-q),dx=3.5*f*(1.-q)*sin(h+.7)-17.*v*v*(1.+cos(b-2.)),c=-.041*v*v*(1.+cos(b-2.))+.025*q*q*sin(b-4.*q);return vec2(dx,dy+y*c)/K;}
void main(){
 uv=kind>.5?p/vec2(1040,900):right>.5?vec2(1.-((p.x-C.x)/1.0445+508.)/1016.,((p.y-C.y)/1.0445+353.5)/707.):vec2((p.x-C.x+508.)/1016.,(p.y-C.y+330.5)/661.);
 vec2 s=kind<.5?p:p+d,f=kind<.5?p+d:p; // where this point is in the side picture and in the drawing
 float U=sm(u*1.35-.35*clamp(s.x/1040.,0.,1.)); // the head leads, the tail follows
 // The drawing alive: the tail end sways behind, the gills and the beard open round the face and breathe.
 vec2 e=f-eye;float r=length(e*vec2(1.,1.05)),ring=sm((r-45.)/110.)*(1.-sm((r-215.)/110.))*sm((f.y-eye.y+130.)/90.),up=clamp((560.-f.y)/460.,0.,1.);
 f=eye+e*(1.+ring*(gill+.022*sin(t*3.3)));f.x+=up*up*15.*sin(t*2.2-up*1.8);f.y+=up*4.*sin(t*1.5+1.);
 vec2 o=mix(s+wave(s),f,U);gl_Position=vec4(o.x/520.-1.,1.-o.y/450.,0,1);}`,
  FS=`#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D a;out vec4 c;void main(){if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)discard;c=texture(a,uv);}`,
  MV=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p;gl_Position=vec4(p*2.-1.,0,1);}`,
  MF=`#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D a,b;uniform float w;out vec4 c;void main(){vec4 x=texture(a,uv),y=texture(b,uv),n=x*(1.-w)+y*w;float A=max(x.a*min(1.,2.*(1.-w)),y.a*min(1.,2.*w));c=n.a>.002?n/n.a*A:vec4(0);}`;
  const prog=(v,f)=>{const P=g.createProgram();for(const [k,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(P,o)}g.bindAttribLocation(P,0,'p');g.bindAttribLocation(P,1,'d');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P));const u={};for(let i=0;i<g.getProgramParameter(P,g.ACTIVE_UNIFORMS);i++){const q=g.getActiveUniform(P,i).name;u[q]=g.getUniformLocation(P,q)}return {P,u}};
  const cloth=prog(VS,FS),blend=prog(MV,MF),buf=(d,t=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b},pts=[],idx=[];
  for(let y=0;y<M.rows;y++)for(let x=0;x<M.cols;x++){pts.push(x*M.step,y*M.step);if(x&&y){const i=y*M.cols+x;idx.push(i,i-1,i-M.cols,i-1,i-M.cols,i-M.cols-1)}}
  const tex=(img,w,h)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const [a,b] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_MIN_FILTER,img?g.LINEAR_MIPMAP_LINEAR:g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);if(img){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);g.generateMipmap(g.TEXTURE_2D)}else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);return t};
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const pic={},way={};for(const k of ['s','r','f'])pic[k]=tex(GB.p[k]);for(const k of ['lf','fl','rf','fr'])way[k]=buf(new Float32Array(M[k]));
  cv.addEventListener('webglcontextlost',()=>{GB.gl=null;giantReset();GB.lost=(GB.lost||0)+1;if(GB.lost>3)GB.bad=true});
  GB.gl={cv,g,cloth,blend,pic,way,tex,grid:buf(new Float32Array(pts)),quad:buf(new Float32Array([0,0,1,0,0,1,1,1])),ix:buf(new Uint16Array(idx),g.ELEMENT_ARRAY_BUFFER),n:idx.length,desk:[0,1].map(()=>({f:g.createFramebuffer(),t:null})),size:0}
 }catch(e){GB.bad=true;oops.push(('kembang: '+e.message).slice(0,140))}
 return !!GB.gl
}
function flareDraw(ctx,side,time){
 const G=GB.gl;if(!G)return;const {g,cv}=G,M=GB.map,k=side/1000*840/1016,m=ctx.getTransform(),q=clamp(Math.ceil(Math.hypot(m.a,m.b)*k*8)/8,.25,1.25),W=Math.round(1040*q),H=Math.round(900*q);
 if(G.size!==W){G.size=W;cv.width=W;cv.height=H;for(const d of G.desk){if(d.t)g.deleteTexture(d.t);d.t=G.tex(null,W,H);g.bindFramebuffer(g.FRAMEBUFFER,d.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,d.t,0)}}
 g.viewport(0,0,W,H);g.clearColor(0,0,0,0);const R=GS.dir>0;
 const layer=(to,pic,way,kind)=>{const {P,u}=G.cloth;g.useProgram(P);g.bindFramebuffer(g.FRAMEBUFFER,to);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.bindBuffer(g.ARRAY_BUFFER,G.grid);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindBuffer(g.ARRAY_BUFFER,G.way[way]);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,2,g.FLOAT,false,0,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,G.ix);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,G.pic[pic]);g.uniform1i(u.a,0);g.uniform1f(u.kind,kind);g.uniform1f(u.right,+R);g.uniform1f(u.u,GS.u);g.uniform1f(u.t,time);g.uniform1f(u.gill,GS.g);g.uniform2f(u.eye,M.eye[0],M.eye[1]);g.drawElements(g.TRIANGLES,G.n,g.UNSIGNED_SHORT,0)};
 const A=[R?'r':'s',R?'rf':'lf',0],B=['f',R?'fr':'fl',1],x=clamp((GS.u-.3)/.34,0,1),w=x*x*(3-2*x);
 if(w<=0||w>=1)layer(null,...(w<=0?A:B));
 else{layer(G.desk[0].f,...A);layer(G.desk[1].f,...B);const {P,u}=G.blend;g.bindFramebuffer(g.FRAMEBUFFER,null);g.clear(g.COLOR_BUFFER_BIT);g.disable(g.BLEND);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,G.quad);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.disableVertexAttribArray(1);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,G.desk[1].t);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,G.desk[0].t);g.uniform1i(u.a,0);g.uniform1i(u.b,1);g.uniform1f(u.w,w);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
 ctx.save();if(R)ctx.scale(-1,1);ctx.drawImage(cv,-520*k,-450*k,1040*k,900*k);ctx.restore()
}
// Head round in half a second, then the gills burst open; it holds for three seconds and folds up again.
const FLARE={turn:.6,hold:3.6,back:.75};
function flareStep(dt){
 const G=GS,a=G.age,e=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},F=FLARE;G.v*=1-Math.min(1,dt*4);
 if(a<F.hold){G.u=.45*e(a/F.turn)+.55*clamp(a/F.turn,0,1);const s=a-F.turn*.62;G.g=s<0?-GH:-GH*Math.exp(-6.5*s)*cos(12*s)*1.1+.05*e(s*3)}
 else{const s=a-F.hold;G.g=.05-(.05+GH)*e(s/.3);G.u=1-.45*e((s-.12)/F.back)-.55*clamp((s-.12)/F.back,0,1);if(s>F.back+.12){G.act=G.step='';G.u=0;G.wish=false}}
}
// A touch in the middle of a turn is kept: it flares as soon as the turn is over.
function giantTouch(loud=true){
 if(!flareLoad()||GS.act==='flare')return false;if(GS.act&&(GS.step!=='settle'||GS.mix>0)){GS.wish=true;return false}
 GA.v?.pause();GS.act='flare';GS.step='flare';GS.mix=0;GS.age=0;GS.u=0;GS.g=-GH;if(loud)sfx('flare');return true
}
// One moment of its life. lim: how far from the middle it may swim, in parts of side; 0 keeps it in place.
function giantStep(dt,lim){
 giantLoad();const G=GS,v=GA.v,toward=(a,b,d)=>a<b?Math.min(b,a+d):Math.max(b,a-d);G.age+=dt;flareLoad();
 if(G.act==='flare'){G.calm=toward(G.calm,0,dt*3);flareStep(dt)}
 else if(G.act){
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
  }else{G.mix=toward(G.mix,0,dt*8);if(!G.mix){G.act=G.step='';if(G.wish){G.wish=false;giantTouch();return}const t=GF.cut[G.dir<0?0:1]+.005;if(Math.abs(v.currentTime-t)>.02)v.currentTime=t}} // stands ready for the next turn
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
 if(G.act==='flare')return flareDraw(ctx,side,time);
 if(m<1){const a=2*(1-m),sx=Math.abs(G.sx)<.08?.08*Math.sign(G.sx||1):G.sx;if(sx<0||!GA.right)one(left,0,a,-sx);else one(GA.right,1,a,-sx)}
 if(m<=0||!GA.gl)return;
 // While the film leaves, the place already belongs to the end of the turn.
 const k=side/1000*840/1016,ph=661,after=G.step==='leave',ox=G.act==='left'&&!after?-GF.dx:G.act==='right'&&after?-GF.dx:0,oy=G.act==='left'&&!after?-GF.dy:G.act==='right'&&after?-GF.dy:0;
 ctx.save();ctx.globalAlpha*=Math.min(1,2*m);ctx.drawImage(GA.gl.cv,(ox-GF.x-508)*k,(oy-GF.y-ph/2)*k,GF.w/GF.s*k,GF.h/GF.s*k);ctx.restore()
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
