// Raja 2027, the giant (fish 130, GIANT): bigger than every other fish, and it turns to look at the player with its gills open.
// Pictures: fish/130 side, 130a and 130b the two looks to the front, 130t the 21 steps between them (made by work/gm.py and gx.py).
// One turn runs over f: 0 side, head left · 8 looks at the player · 16 the same with the tail on the other side · 24 side, head right.
const GIANT=129,BIG=1.4,isGiant=id=>designOf(id)===GIANT&&!growOf(id);
const giantArt={},GF=[1040,740,560,398],GK=.8843; // size of a front picture, of a step, and one pixel of it in pose() units
function giantLoad(){if(!giantArt.t)for(const k of ['a','b','t']){const i=giantArt[k]=new Image;i.src='fish/130'+k+'.webp'}return ['a','b','t'].every(k=>giantArt[k].complete&&giantArt[k].naturalWidth)}
// The front look, alive: the tail end sways behind the head, the open gills swell and rest.
function giantFront(ctx,img,time,open){
 const [W,H]=GF,hx=img===giantArt.a?W/2-155:W/2+231,n=5;
 for(let y=0;y<H;y+=n){
  const up=clamp((470-y)/420,0,1),s=1+up*up*.02*sin(time*1.7)+(1-clamp(Math.abs(y-590)/150,0,1))*(.05*open+.022*sin(time*3.1)),dx=up*up*17*sin(time*2.1-up*1.9);
  ctx.drawImage(img,0,y,W,n+.6,hx*(1-s)+dx-W/2,y-H/2,W*s,n+.6)
 }
}
// Paint one moment of the turn round the origin; side = the box that pose() fills. Side views are drawn by the caller through `flat`.
function giantAt(ctx,side,f,time,flat,open=1){
 const one=(n,a)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=Math.min(1,a);
  if(n===0||n===24){if(n)ctx.scale(-1,1);flat()}
  else{const k=side/1000*GK;ctx.scale(k,k);if(n===8||n===16)giantFront(ctx,n===8?giantArt.a:giantArt.b,time,open);else{const i=n-1-(n>8)-(n>16),[W,H,w,h]=GF;ctx.drawImage(giantArt.t,i%5*w,Math.floor(i/5)*h,w,h,-W/2,-H/2,W,H)}}
  ctx.restore()};
 const i=Math.floor(f),u=f-i;if(u<.02)return one(i,1);one(i,2*(1-u));one(i+1,2*u)
}
// What it does by itself: swims, turns to the front, stays there a while, and goes on round or back. `round` = may end up facing the other way.
const newGiant=()=>({f:0,goal:0,from:0,go:1,wait:4,t:0});
const giantRest=G=>G.f===0||G.f===24,giantEase=u=>u*u*(3-2*u);
function giantTurn(G,to){G.from=G.f;G.goal=to;G.go=0;G.long=Math.abs(to-G.f)*.1}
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
  if(giantRest(G)||G.go<1&&(G.f<1||G.f>23))pose(src,out.getContext('2d'),G.t*.75,6,side);
  giantAt(x,side,G.f,G.t,()=>x.drawImage(out,-side/2,-side/2,side,side));x.restore()
 };requestAnimationFrame(go)
}
