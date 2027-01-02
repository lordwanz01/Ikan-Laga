// Raja Lubuk, the giant (fish 130, GIANT): bigger than every other fish. In the main menu and the aquarium it swims about as fish do in the feeding room
// (tankStep in feed.js): to the left, to the right, with a quick flip. Touched, it turns its head to the player and opens its gills.
// Only two pictures, both the owner's drawings: 130.webp from the side and 130f.webp from the front (cut by work/gf.py). The side picture is bent into
// the front one by the graphics chip; 130f.json tells how every point travels. Facing right both are mirrored.
// GFLARE: the giants with a front picture, by catalog number: Raja Lubuk and Hulubalang (work/giant2/peta.py). giNow is the one being shown.
const GIANT=129,BIG=1.35,GFLARE={[GIANT]:'130',[HULU]:'243'},isRaja=id=>designOf(id)===GIANT&&!growOf(id),canFlare=id=>!!GFLARE[designOf(id)]&&!growOf(id),isGiant=id=>canFlare(id)||designOf(id)===MOYANG&&!growOf(id);let giNow=GIANT; // Moyang Atuk swims like him but has no front picture: touched, it darts round (act 'pusing')
const GA={box:null}; // where it is on the glass, for touches
// x, y: place, in parts of `side`; dir -1 swims left; face: the flip on its way; swim: the clock of its fins; u: how far it has turned to the player; g: the gills
const gNew=()=>({x:0,y:0,vx:0,vy:0,tx:0,ty:0,idle:0,dir:-1,face:-1,tilt:0,swim:0,act:'',age:0,u:0,g:0});let GS=gNew();
const giantReset=()=>{GS=gNew()};
// ---- The flare ----
const GBS={},gbOf=f=>GBS[f]??={gl:null,bad:false,p:{}},GH=.3; // GH: how far the gills are folded in before they open
function flareLoad(){
 const name=GFLARE[giNow];if(!name)return false;const GB=gbOf(giNow);
 if(GB.gl||GB.bad)return !!GB.gl;
 if(!GB.p.s){for(const [k,f] of [['s',name],['f',name+'f']]){const i=GB.p[k]=new Image;i.src='fish/'+f+'.webp'}fetch('fish/'+name+'f.json').then(r=>r.json()).then(m=>GB.map=m,()=>{GB.p={}})}
 const M=GB.map;if(!M||!['s','f'].every(k=>GB.p[k]?.complete&&GB.p[k].naturalWidth))return false;
 try{
  const cv=document.createElement('canvas'),g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)throw Error('no webgl2');
  const VS=`#version 300 es
in vec2 p,d;uniform float kind,u,t,gill,R,Z;uniform vec2 eye,Q;out vec2 uv;const float K=.8268;
#define C (Q*.5)
float sm(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
// The same swimming as pose() in reef.js, so the first picture of the flare is the last one of the swimming fish.
vec2 wave(vec2 s){float x=(s.x-C.x)*K+500.,y=(s.y-C.y)*K,q=clamp((x-300.)/620.,0.,1.),v=clamp((x-655.)/265.,0.,1.),a=min(1.,q/.32),f=a*a*(3.-2.*a),b=3.55*t+.36*sin(t),h=b-4.1*q+1.1;
 float dy=f*(10.+14.*q)*sin(h)+7.*v*v*sin(b*1.7-q),dx=3.5*f*(1.-q)*sin(h+.7)-17.*v*v*(1.+cos(b-2.)),c=-.041*v*v*(1.+cos(b-2.))+.025*q*q*sin(b-4.*q);return vec2(dx,dy+y*c)/K;}
void main(){
 uv=kind>.5?p/Q:vec2((p.x-C.x+508.)/1016.,(p.y-C.y+R*.5)/R);
 vec2 s=kind<.5?p:p+d,f=kind<.5?p+d:p; // where this point is in the side picture and in the drawing
 float U=sm(u*1.35-.35*clamp(s.x/1040.,0.,1.)); // the head leads, the tail follows
 // The drawing alive: the tail end sways behind, the gills and the beard open round the face and breathe.
 vec2 e=f-eye;float r=length(e*vec2(1.,1.05))/Z,ring=sm((r-45.)/110.)*(1.-sm((r-215.)/110.))*sm((f.y-eye.y+130.*Z)/(90.*Z)),up=clamp((.622*Q.y-f.y)/(.511*Q.y),0.,1.);
 f=eye+e*(1.+ring*(gill+.022*sin(t*3.3)));f.x+=up*up*15.*sin(t*2.2-up*1.8);f.y+=up*4.*sin(t*1.5+1.);
 vec2 o=mix(s+wave(s),f,U);gl_Position=vec4(o.x/C.x-1.,1.-o.y/C.y,0,1);}`,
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
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const pic={},way={};for(const k of ['s','f'])pic[k]=tex(GB.p[k]);for(const k of ['there','back'])way[k]=buf(new Float32Array(M[k]));
  cv.addEventListener('webglcontextlost',()=>{GB.gl=null;giantReset();GB.lost=(GB.lost||0)+1;if(GB.lost>3)GB.bad=true});
  GB.gl={cv,g,cloth,blend,pic,way,tex,grid:buf(new Float32Array(pts)),quad:buf(new Float32Array([0,0,1,0,0,1,1,1])),ix:buf(new Uint16Array(idx),g.ELEMENT_ARRAY_BUFFER),n:idx.length,desk:[0,1].map(()=>({f:g.createFramebuffer(),t:null})),size:0}
 }catch(e){GB.bad=true;GB.why=e.message.slice(0,200);oops.push(('kembang: '+e.message).slice(0,140))}
 return !!GB.gl
}
function flareDraw(ctx,side,time){
 const GB=gbOf(giNow),G=GB.gl;if(!G)return;const {g,cv}=G,M=GB.map,MW=M.w||1040,MH=M.h||900,k=side/1000*840/1016,m=ctx.getTransform(),q=clamp(Math.ceil(Math.hypot(m.a,m.b)*k*8)/8,.25,1.25),W=Math.round(MW*q),H=Math.round(MH*q);
 if(G.size!==W){G.size=W;cv.width=W;cv.height=H;for(const d of G.desk){if(d.t)g.deleteTexture(d.t);d.t=G.tex(null,W,H);g.bindFramebuffer(g.FRAMEBUFFER,d.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,d.t,0)}}
 g.viewport(0,0,W,H);g.clearColor(0,0,0,0);
 const layer=(to,pic,way,kind)=>{const {P,u}=G.cloth;g.useProgram(P);g.bindFramebuffer(g.FRAMEBUFFER,to);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.bindBuffer(g.ARRAY_BUFFER,G.grid);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindBuffer(g.ARRAY_BUFFER,G.way[way]);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,2,g.FLOAT,false,0,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,G.ix);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,G.pic[pic]);g.uniform1i(u.a,0);g.uniform1f(u.kind,kind);g.uniform1f(u.u,GS.u);g.uniform1f(u.t,time);g.uniform1f(u.gill,GS.g);g.uniform2f(u.eye,M.eye[0],M.eye[1]);g.uniform2f(u.Q,MW,MH);g.uniform1f(u.R,M.sh||707);g.uniform1f(u.Z,M.sh?1.25:1);g.drawElements(g.TRIANGLES,G.n,g.UNSIGNED_SHORT,0)};
 const A=['s','there',0],B=['f','back',1],x=clamp((GS.u-.3)/.34,0,1),w=x*x*(3-2*x);
 if(w<=0||w>=1)layer(null,...(w<=0?A:B));
 else{layer(G.desk[0].f,...A);layer(G.desk[1].f,...B);const {P,u}=G.blend;g.bindFramebuffer(g.FRAMEBUFFER,null);g.clear(g.COLOR_BUFFER_BIT);g.disable(g.BLEND);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,G.quad);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.disableVertexAttribArray(1);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,G.desk[1].t);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,G.desk[0].t);g.uniform1i(u.a,0);g.uniform1i(u.b,1);g.uniform1f(u.w,w);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
 ctx.drawImage(cv,-MW/2*k,-MH/2*k,MW*k,MH*k)
}
// Without the graphics chip: the side picture narrows, the front one widens out of it.
const flareFlatOk=()=>{const B=gbOf(giNow);return B.bad&&!!B.p.f?.naturalWidth};
function flareFlat(ctx,side){const M=gbOf(giNow).map||{},k=side/1000*840/1016,W=(M.w||1040)*k,H=(M.h||900)*k,z=1+GS.g*.12;ctx.save();ctx.scale(clamp(GS.u*1.6-.6,.1,1)*z,z);ctx.drawImage(gbOf(giNow).p.f,-W/2,-H/2,W,H);ctx.restore()}
// Head round in half a second, then the gills burst open; it holds for three seconds and folds up again.
const FLARE={turn:.6,hold:3.6,back:.75};
function flareStep(dt){
 const G=GS,a=G.age+=dt,e=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},F=FLARE;
 if(a<F.hold){G.u=.45*e(a/F.turn)+.55*clamp(a/F.turn,0,1);const s=a-F.turn*.62;G.g=s<0?-GH:-GH*Math.exp(-6.5*s)*cos(12*s)*1.1+.05*e(s*3)}
 else{const s=a-F.hold;G.g=.05-(.05+GH)*e(s/.3);G.u=1-.45*e((s-.12)/F.back)-.55*clamp((s-.12)/F.back,0,1);if(s>F.back+.12){G.act='';G.u=0}}
}
function giantTouch(loud=true){if(GS.act)return false;if(!GFLARE[giNow]){GS.act='pusing';GS.age=0;GS.turns=0;if(loud)sfx('splash');return true}if(!flareLoad()&&!flareFlatOk()){GS.wish=1;return false}GS.wish=0;if(me?.admin&&loud){const B=gbOf(giNow);user.giNote={t:Date.now(),gl:!!B.gl,bad:B.bad,lost:B.lost||0,why:B.why||'',n:(user.giNote?.n||0)+1};save()}GS.act='flare';GS.age=0;GS.u=0;GS.g=-GH;if(loud)sfx('flare');return true}
// One moment of its life. lim: how far from the middle it may swim, in parts of side; 0 keeps it in place.
function giantStep(dt,lim){
 const G=GS;flareLoad();if(G.wish&&!G.act)giantTouch();let tx=0,ty=0;
 if(G.act==='pusing'){const n=Math.floor((G.age+=dt)/.42);if(n>G.turns){G.turns=n;G.dir=-G.dir}G.swim+=dt*2.2;tx=G.x;ty=G.y-.02*sin(G.age*7);if(n>=4)G.act=''}
 else if(G.act){flareStep(dt);tx=G.x;ty=G.y}
 else if(lim){
  if(Math.hypot(G.tx-G.x,G.ty-G.y)<.03||(G.idle-=dt)<0){G.idle=9;const to=G.x>0||!G.x&&G.dir<0?-1:1;G.tx=to*lim*(.7+Math.random()*.3);G.ty=(Math.random()-.5)*.05}
  tx=G.tx;ty=G.ty;if(Math.abs(tx-G.x)>.04)G.dir=tx<G.x?-1:1
 }
 const dx=tx-G.x,dy=ty-G.y,l=Math.hypot(dx,dy)||1,v=Math.min(.085,l*1.6);
 G.vx+=(dx/l*v-G.vx)*Math.min(1,dt*2.5);G.vy+=(dy/l*v-G.vy)*Math.min(1,dt*2.5);G.x+=G.vx*dt;G.y+=G.vy*dt;
 G.tilt+=((G.act?0:clamp(G.vy*2,-.12,.12))-G.tilt)*Math.min(1,dt*5);G.face+=(G.dir-G.face)*Math.min(1,dt*9);G.swim+=dt*(.8+Math.hypot(G.vx,G.vy)*3)
}
const giantOut=document.createElement('canvas');giantOut.width=giantOut.height=1000;
// The fish round the origin; side = the box that pose() fills; left = its side picture as normalise() leaves it.
function giantAt(ctx,side,px,left){
 const G=GS;ctx.save();ctx.scale(-(Math.abs(G.face)<.12?.12*Math.sign(G.face||1):G.face),1);ctx.rotate(-G.tilt);
 if(G.act==='flare'&&gbOf(giNow).gl)flareDraw(ctx,side,G.swim);else if(G.act==='flare'&&G.u>.5)flareFlat(ctx,side);else{if(G.act==='flare')ctx.scale(1-G.u*1.5,1);pose(left,giantOut.getContext('2d'),G.swim,6,px);ctx.drawImage(giantOut,-side/2,-side/2,side,side)}
 ctx.restore()
}
let ggWho='';
function giantLive(dt,lim,where){giNow=designOf(active);const who=active+where;if(ggWho!==who){ggWho=who;giantReset()}giantStep(dt,lim)}
document.addEventListener('pointerdown',e=>{
 if(opening||panel.open||!isGiant(active)||!GA.box||arenaOn||tripOn||farmOn||e.target.closest?.('button,input,a'))return;
 const [x,y]=innerHeight>innerWidth?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY],[X,Y,R]=GA.box;
 if(Math.abs(x-X)<R*.5&&Math.abs(y-Y)<R*(designOf(active)===HULU?.5:.34))giantTouch()
},true);
// The window of the edition: there it shows its act by itself again and again.
function giantShow(cv,fish=GIANT){
 giNow=fish;
 const src=document.createElement('canvas');src.width=src.height=1000;const img=new Image;let then=performance.now(),ok=false,tt=0,rest=1;
 img.onload=()=>{normalise(img,fish,src.getContext('2d'),HD[fish]||1000);ok=true};img.src='fish/'+(fish+1)+'.webp';ggWho='';giantReset();cv.onclick=()=>giantTouch();
 const go=now=>{
  if(!cv.isConnected||!panel.open){ggWho='';return giantReset()}requestAnimationFrame(go);if(now-then<28||!ok)return;giNow=fish;const dt=Math.min(.06,(now-then)/1000);then=now;tt+=dt;giantStep(dt,.05);
  if(!GS.act&&(rest-=dt)<0&&giantTouch(false))rest=4;
  const k=Math.min(2,devicePixelRatio),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k);if(!W)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const x=cv.getContext('2d'),side=Math.min(H*1.5,W*1.02);x.clearRect(0,0,W,H);x.save();x.translate(W/2+GS.x*side,H*.5+GS.y*side+H*.012*sin(tt));giantAt(x,side,side,src);x.restore()
 };requestAnimationFrame(go)
}
