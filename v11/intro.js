const splash=$('splash'),screen2d=splash.getContext('2d'),hero=new Image();
let opening=true,moving=true,ready=false;
try{moving=localStorage.getItem('intro-motion')!=='off'}catch{}
if(user.owned.length)$('play').textContent='Sambung Main';
let titled=0;
function titleFrame(now){
 if(!opening)return;
 if(now-titled<28)return requestAnimationFrame(titleFrame);titled=now;
 if(splash.width!==cv.width||splash.height!==cv.height){splash.width=cv.width;splash.height=cv.height}
 const ctx=screen2d;
 ctx.setTransform(cv.width/w,0,0,cv.height/h,0,0);
 ctx.clearRect(0,0,w,h);
 if(moving)t=now/1000;
 const size=Math.min(.86*w,.49*h);
 for(const [u,v,r] of particles){
  ctx.fillStyle='rgba(231,255,233,'+(.05+.28*r)+')';
  ctx.beginPath();ctx.arc(w*u+5*sin(t*.55+u*40),h*((v-t*.012*r%1+1)%1),.4+r*.8,0,PI*2);ctx.fill()
 }
 if(ready){
  const side=size/.84;pose(original,c,t,8,side*cv.width/w);ctx.save();ctx.translate(w/2,h*.454);ctx.rotate(.055);
  ctx.drawImage(layer,-side/2,-side/2,side,side);ctx.restore()
 }
 requestAnimationFrame(titleFrame)
}
hero.onload=()=>{
 if(!opening)return;
 const [x,y,a,b]=bounds[0];
 source.drawImage(hero,x,y,a,b,80,500-420*b/a,840,840*b/a);
 ready=true
};
hero.src='fish/1.webp';requestAnimationFrame(titleFrame);
$('settings').onclick=()=>{
 show('Tetapan','<button id="motion"></button>');
 const btn=$('motion');
 const label=()=>{btn.innerHTML=icon('pause')+'Animasi menu';btn.classList.toggle('off',!moving)};
 soundSettings();
 label();btn.classList.add('switch');btn.onclick=()=>{moving=!moving;label();try{localStorage.setItem('intro-motion',moving?'on':'off')}catch{}}
};
