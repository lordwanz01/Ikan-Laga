// New Year 2027, 31 December to 3 January: the button of the dated fish (support.js, EDISI) and fireworks. Can be taken out afterwards.
const NEWYEAR=Date.parse('2027-01-01T00:00+08:00'),newYearNow=()=>Date.now()>NEWYEAR-864e5*1.1&&Date.now()<NEWYEAR+864e5*3;
const FWC=['255,210,74','255,106,77','94,224,255','141,255,154','214,160,255'],calmEyes=matchMedia('(prefers-reduced-motion:reduce)');
// One small canvas with its own sparks; `on` says whether it may draw. No blur and no filter: phones pay for those.
function sparks(cv,{every=2.2,size=1,top=.45,sides=false,on=()=>true}={}){
 let l=[],next=0,then=performance.now(),clean=true;const c=cv.getContext('2d');
 const step=()=>{
  if(!cv.isConnected)return clearInterval(go);const now=performance.now(),dt=Math.min(.1,(now-then)/1000);then=now;
  if(document.hidden||calmEyes.matches||!on()){if(!clean){c.clearRect(0,0,cv.width,cv.height);clean=true}l=[];return}
  const W=Math.round(Math.min(640,cv.clientWidth)),H=Math.round(W*cv.clientHeight/Math.max(1,cv.clientWidth));if(!W||!H)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  if((next-=dt)<0){next=every*(.6+Math.random()*.8);const k=Math.random(),x=W*(sides?(k<.5?.08+k*.5:.92-(k-.5)*.5):.15+k*.7),y=H*(.08+Math.random()*top),r=Math.min(W,H)*(.17+Math.random()*.13)*size,col=FWC[Math.floor(Math.random()*FWC.length)];
   for(let i=0;i<44;i++){const a=i/44*Math.PI*2+Math.random()*.1,v=r*(1.4+(i%4)*.4);l.push({x,y,u:Math.cos(a)*v,v:Math.sin(a)*v,t:1,c:i%5?col:'255,255,255',s:Math.max(1.4,r*.03)})}}
  c.clearRect(0,0,W,H);clean=!l.length;c.globalCompositeOperation='lighter';
  for(const p of l){p.x+=p.u*dt;p.y+=p.v*dt;p.u*=1-1.6*dt;p.v=p.v*(1-1.6*dt)+16*dt*size;p.t-=dt*.6;if(p.t<=0)continue;c.strokeStyle='rgba('+p.c+','+Math.min(1,p.t*2)+')';c.lineWidth=p.s;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.u*.11,p.y-p.v*.11);c.stroke()}
  l=l.filter(p=>p.t>0)
 },go=setInterval(step,40);step()
}
{
 const sky=document.createElement('canvas');sky.id='fwHub';$('board').prepend(sky);sparks(sky,{every:1,size:.8,sides:true,top:.45,on:()=>newYearNow()&&!hiddenFish(EDISI)&&user.tut>=9&&!$('hub').hidden&&!panel.open&&!opening&&!tripOn&&!arenaOn&&!farmOn});
 const b=document.createElement('button');b.id='edisi';b.hidden=true;b.setAttribute('aria-label','Ikan edisi Tahun Baru 2027');b.innerHTML='<canvas></canvas><img alt="" src="thumb/'+(EDISI+1)+'.webp"><b>2027</b><small></small>';$('board').append(b);
 sparks(b.querySelector('canvas'),{every:.9,size:1.5,top:.7,on:()=>!b.hidden&&!panel.open&&!$('hub').hidden});
 b.onclick=()=>{if(!sup?.stock)return supportView();supOne(EDISI)};
 const look=()=>{const s=sup?.stock.find(s=>s.fish===EDISI);b.hidden=!s||supShut(s)||user.tut<9;if(!b.hidden){const t=s.left?'Tinggal '+s.left+'/'+s.total:'HABIS';if(b.lastChild.textContent!==t)b.lastChild.textContent=t}};look();setInterval(look,1500);
 // The stock stays fresh for everybody while the edition runs, and visitors without support see it too.
 setInterval(()=>{if(!document.hidden&&me&&newYearNow()&&!$('hub').hidden&&!tripOn&&!arenaOn&&!farmOn)loadSup()},60000);
 // Midnight, for those who are playing.
 let before=Date.now()<NEWYEAR;setInterval(()=>{if(before&&Date.now()>=NEWYEAR){before=false;sfx('found4');notify('Selamat Tahun Baru 2027! 🎆')}},1000)
}
