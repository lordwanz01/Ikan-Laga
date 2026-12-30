// Raja 2027, the giant (fish 130, GIANT): bigger than every other fish, and it turns to look at the player with its gills open.
// Pictures: fish/130 side, 130a and 130b the two looks to the front (cut by work/gi.py and gx.py), 130.json the way between them (gj.py).
// One turn runs over f: 0 side, head left · 8 looks at the player · 16 the same with the tail on the other side · 24 side, head right.
const GIANT=129,BIG=1.4,isGiant=id=>designOf(id)===GIANT&&!growOf(id);
const giantArt={},GK=.8843; // GK: one pixel of the front pictures (1040x740) in pose() units
function giantLoad(){
 if(!giantArt.a){for(const [k,f] of [['s','130'],['a','130a'],['b','130b']]){const i=giantArt[k]=new Image;i.src='fish/'+f+'.webp'}fetch('fish/130.json').then(r=>r.json()).then(m=>giantArt.map=m,()=>{})}
 return !!giantArt.map&&['s','a','b'].every(k=>giantArt[k].complete&&giantArt[k].naturalWidth)&&!!giantGL()
}
// The fish is a cloth of small squares bent by the graphics chip, so there are no steps in the turn: every picture is a new one.
// 130.json tells how each point of one drawing travels to the next. The head leads and the tail follows.
const GVS=`#version 300 es
in vec2 p,d;uniform float kind,u,dir,t,swing,mir,flip;uniform vec2 hx;out vec2 uv;
const float K=.8843;
float sm(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
// The same swimming as pose() in reef.js.
vec2 wave(vec2 s){float x=(s.x-520.)*K+500.,y=(s.y-370.)*K,q=clamp((x-300.)/620.,0.,1.),v=clamp((x-655.)/265.,0.,1.),a=min(1.,q/.32),f=a*a*(3.-2.*a),T=t*.75,b=3.55*T+.36*sin(T),h=b-4.1*q+1.1;
 float dy=f*(10.+14.*q)*sin(h)+7.*v*v*sin(b*1.7-q),dx=3.5*f*(1.-q)*sin(h+.7)-17.*v*v*(1.+cos(b-2.)),c=-.041*v*v*(1.+cos(b-2.))+.025*q*q*sin(b-4.*q);return vec2(dx,dy+y*c)/K;}
void main(){
 uv=kind<.5?((p-vec2(520,370))/.933+vec2(508,307))/vec2(1016,614):p/vec2(1040,740);
 vec2 o=p;float U=1.,h=hx.x;
 if(swing<0.){vec2 s=kind<.5?p:p+d;float q=clamp(s.x/1040.,0.,1.);U=sm(dir>0.?u*1.5-.5*q:u*1.5-.5*(1.-q));o=p+d*(kind<.5?U:1.-U)+wave(s)*(1.-U);}
 else{  if(mir>.5)o.x=1040.-o.x;float own=mir>.5?1040.-hx.x:hx.x,k=.06+.94*abs(cos(3.14159*swing)),c=8.+122.*(1.-sm((hx.y-60.-p.y)/240.)),e=o.x-own,m=abs(e)<c?e:sign(e)*(c+(abs(e)-c)*k);
  h=mix(HA,1040.-HB,sm(swing));o.x=h+m;}
 // Looking at the player: the tail end sways behind, the gills open and rest.
 float up=clamp((470.-o.y)/420.,0.,1.),g=1.-clamp(abs(o.y-590.)/150.,0.,1.);
 o.x=mix(o.x,h+(o.x-h)*(1.+up*up*.02*sin(t*1.7)+g*(.05+.024*sin(t*3.1)))+up*up*17.*sin(t*2.1-up*1.9),U);
 if(flip>.5)o.x=1040.-o.x;
 gl_Position=vec4(o.x/520.-1.,1.-o.y/370.,0,1);}`,
GFS=`#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D a;out vec4 c;void main(){if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)discard;c=texture(a,uv);}`,
MVS=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p;gl_Position=vec4(p*2.-1.,0,1);}`,
MFS=`#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D a,b;uniform float w;out vec4 c;
void main(){vec4 x=texture(a,uv),y=texture(b,uv),n=x*(1.-w)+y*w;float A=max(x.a*min(1.,2.*(1.-w)),y.a*min(1.,2.*w));c=n.a>.002?n/n.a*A:vec4(0);}`;
let gGL=null,gBad=0;
function giantGL(){
 if(gGL||gBad>2)return gGL;const M=giantArt.map;if(!M)return null;
 try{
  const cv=document.createElement('canvas');cv.width=1040;cv.height=740;const g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g){gBad=9;return null}
  const prog=(v,f)=>{const P=g.createProgram();for(const [k,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(P,o)}g.bindAttribLocation(P,0,'p');g.bindAttribLocation(P,1,'d');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P));const u={},n=g.getProgramParameter(P,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const q=g.getActiveUniform(P,i).name;u[q]=g.getUniformLocation(P,q)}return {P,u}};
  const cloth=prog(GVS.replace('HA',M.ha[0].toFixed(1)).replace('HB',M.hb[0].toFixed(1)),GFS),blend=prog(MVS,MFS);
  const buf=(d,t=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b};
  const pts=[],idx=[];for(let y=0;y<M.rows;y++)for(let x=0;x<M.cols;x++){pts.push(x*M.step,y*M.step);if(x&&y){const i=y*M.cols+x;idx.push(i,i-1,i-M.cols,i-1,i-M.cols,i-M.cols-1)}}
  const grid=buf(new Float32Array(pts)),quad=buf(new Float32Array([0,0,1,0,0,1,1,1])),ix=buf(new Uint16Array(idx),g.ELEMENT_ARRAY_BUFFER),way={};for(const k of ['sa','as','sb','bs'])way[k]=buf(new Float32Array(M[k]));
  const tex=(img,w,h)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const [a,b] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_MIN_FILTER,img?g.LINEAR_MIPMAP_LINEAR:g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);if(img){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);g.generateMipmap(g.TEXTURE_2D)}else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);return t};
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const pic={s:tex(giantArt.s),a:tex(giantArt.a),b:tex(giantArt.b)},desk=[0,1].map(()=>({f:g.createFramebuffer(),t:null}));
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gGL=null;gBad++});
  gGL={cv,g,cloth,blend,grid,quad,ix,n:idx.length,way,pic,desk,tex,size:0}
 }catch(e){gBad=9;oops.push(('giant: '+e.message).slice(0,140));gGL=null}
 return gGL
}
// Draw the moment f into the shared canvas; q = pixels for each pixel of the drawings.
function giantBend(f,time,dir,q){
 const G=gGL,{g,cv}=G,W=Math.round(1040*q),H=Math.round(740*q),M=giantArt.map;
 if(G.size!==W){G.size=W;cv.width=W;cv.height=H;for(const d of G.desk){if(d.t)g.deleteTexture(d.t);d.t=G.tex(null,W,H);g.bindFramebuffer(g.FRAMEBUFFER,d.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,d.t,0)}}
 g.viewport(0,0,W,H);g.clearColor(0,0,0,0);
 const layer=(to,k,way,set)=>{
  const {P,u}=G.cloth;g.useProgram(P);g.bindFramebuffer(g.FRAMEBUFFER,to);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.bindBuffer(g.ARRAY_BUFFER,G.grid);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindBuffer(g.ARRAY_BUFFER,G.way[way]);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,2,g.FLOAT,false,0,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,G.ix);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,G.pic[k]);g.uniform1i(u.a,0);for(const n of ['kind','u','dir','t','swing','mir','flip'])g.uniform1f(u[n],set[n]??0);const h=k==='b'||way==='sb'?M.hb:M.ha;g.uniform2f(u.hx,h[0],h[1]);
  g.drawElements(g.TRIANGLES,G.n,g.UNSIGNED_SHORT,0)};
 let A,B,w;const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 if(f<8){const u=f/8,s={u,dir,t:time,swing:-1};w=sm((u-.36)/.3);A=['s','sa',{...s,kind:0}];B=['a','as',{...s,kind:1}]}
 else if(f<=16){const u=(f-8)/8,s={t:time,dir,swing:u,kind:1,u:1};w=sm((u-.43)/.14);A=['a','as',s];B=['b','bs',{...s,mir:1}]}
 else{const u=(24-f)/8,s={u,dir:-dir,t:time,swing:-1,flip:1};w=1-sm((u-.36)/.3);A=['b','bs',{...s,kind:1}];B=['s','sb',{...s,kind:0}]}
 if(w<=0||w>=1)return layer(null,...(w<=0?A:B)),cv;
 layer(G.desk[0].f,...A);layer(G.desk[1].f,...B);
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.clear(g.COLOR_BUFFER_BIT);g.disable(g.BLEND);const {P,u}=G.blend;g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,G.quad);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.disableVertexAttribArray(1);
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,G.desk[1].t);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,G.desk[0].t);g.uniform1i(u.a,0);g.uniform1i(u.b,1);g.uniform1f(u.w,w);g.drawArrays(g.TRIANGLE_STRIP,0,4);return cv
}
// Paint one moment of the turn round the origin; side = the box that pose() fills. `flat` draws the plain side view for phones that cannot bend the cloth.
function giantAt(ctx,side,G,time,flat){
 if(!giantLoad()){ctx.save();if(G.f>12)ctx.scale(-1,1);flat();ctx.restore();return}
 const m=ctx.getTransform(),k=side/1000*GK,q=clamp(Math.ceil(Math.hypot(m.a,m.b)*k*8)/8,.25,1.25),pic=giantBend(G.f,time,G.goal<G.from?-1:1,q);
 ctx.drawImage(pic,-520*k,-370*k,1040*k,740*k)
}
// What it does by itself: swims, turns to the front, stays there a while, and goes on round or back. `round` = may end up facing the other way.
const newGiant=()=>({f:0,goal:0,from:0,go:1,wait:4,t:0});
const giantRest=G=>G.f===0||G.f===24,giantEase=u=>u+(u*u*(3-2*u)-u)*.75;
function giantTurn(G,to){G.from=G.f;G.goal=to;G.go=0;G.long=Math.abs(to-G.f)*(to&&to<24&&G.f&&G.f<24?.18:.15)}
function giantStep(G,dt,round=true,ready=true){
 G.t+=dt;
 if(G.go<1){G.go=Math.min(1,G.go+dt/G.long);G.f=G.from+(G.goal-G.from)*giantEase(G.go);if(G.go===1){G.f=G.goal;G.wait=giantRest(G)?6+Math.random()*5:2.4+Math.random();G.look=!giantRest(G)}return}
 if((G.wait-=dt)>0)return;
 if(G.f===0||G.f===24){if(ready)giantTurn(G,G.f?16:8);return}
 if(!round)return giantTurn(G,0);
 const other=G.f===8?16:8;if(!G.swung&&Math.random()<.5){G.swung=true;return giantTurn(G,other)}G.swung=false;giantTurn(G,G.f===8?0:24)
}
// A touch: from the side it turns at once; when it looks already, the tail swings round.
function giantTouch(G,round=true){if(G.go<1)return;sfx('flare');G.touch=1;if(giantRest(G))giantTurn(G,G.f?16:8);else if(round)giantTurn(G,G.f===8?16:8);else G.wait=2.5}
const GG=newGiant();let ggWho=-1;
function giantLive(dt,round,ready){if(ggWho!==active||GG.round!==round){ggWho=active;GG.round=round;Object.assign(GG,newGiant(),{wait:2})}if(giantLoad())giantStep(GG,dt,round,ready);GG.touch=Math.max(0,(GG.touch||0)-dt*1.4)}
document.addEventListener('pointerdown',e=>{
 if(opening||panel.open||!isGiant(active)||!GG.box||arenaOn||tripOn||farmOn||e.target.closest?.('button,input,a'))return;
 const [x,y]=innerHeight>innerWidth?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY],[X,Y,R,round]=GG.box;
 if(!focus&&Math.abs(x-X)<R*.45&&Math.abs(y-Y)<R*.3&&giantLoad())giantTouch(GG,round)
},true);
// The window of the edition: the fish turns there for everybody who looks.
function giantShow(cv){
 const src=document.createElement('canvas'),out=document.createElement('canvas');src.width=src.height=out.width=out.height=1000;const G=Object.assign(newGiant(),{wait:1.2}),img=new Image;let then=performance.now(),ok=false;
 img.onload=()=>{normalise(img,GIANT,src.getContext('2d'));ok=true};img.src='fish/'+(GIANT+1)+'.webp';
 const go=now=>{
  if(!cv.isConnected||!panel.open)return;requestAnimationFrame(go);if(now-then<28||!ok)return;const dt=Math.min(.06,(now-then)/1000);then=now;
  if(giantLoad())giantStep(G,dt);if(giantRest(G)&&G.wait>3)G.wait=3;
  const k=Math.min(2,devicePixelRatio),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k);if(!W)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const x=cv.getContext('2d'),side=Math.min(H*1.42,W*.95);x.clearRect(0,0,W,H);x.save();x.translate(W/2,H*.5+H*.012*sin(G.t));
  if(!giantLoad())pose(src,out.getContext('2d'),G.t*.75,6,side);
  giantAt(x,side,G,G.t,()=>x.drawImage(out,-side/2,-side/2,side,side));x.restore()
 };requestAnimationFrame(go)
}
