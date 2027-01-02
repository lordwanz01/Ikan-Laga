// Two rooms on the farm canvas: spawn (Pembiakan) and show (Pertandingan Kecantikan).
// A room has step, event, draw, meter, down, move and leave; feed.js calls them. Rules never touch the page.

// ---- Pembiakan: build the nest, embrace on the beat, catch the falling eggs ----
const EGGS=12,HUGS=3,BEATS=6,HEART=.1,NEST_Y=.215,BED=.89;
function newSpawn(w){
 const cx=w*.475;return {kind:'spawn',w,cx,phase:'nest',nest:0,beats:0,hugs:0,saved:0,eggs:[],puffs:[],events:[],time:0,ring:.4,
  male:{x:w*.3,y:.45,dir:1,face:1,vx:0,vy:0},fem:{x:w*.86,y:.62,dir:-1,face:-1,vx:0,vy:0}}
}
const eggYoung=saved=>saved>=10?3:saved>=5?2:1;
function glide(F,x,y,speed,dt){const dx=x-F.x,dy=y-F.y,l=Math.hypot(dx,dy)||1,v=Math.min(speed,l*4);F.vx+=(dx/l*v-F.vx)*Math.min(1,dt*7);F.vy+=(dy/l*v-F.vy)*Math.min(1,dt*7);F.x+=F.vx*dt;F.y+=F.vy*dt;if(Math.abs(dx)>.03)F.dir=dx<0?-1:1;F.face+=(F.dir-F.face)*Math.min(1,dt*9)}
const LIP=.15,lips=F=>({x:F.x+F.dir*LIP,y:F.y});
function spawnStep(K,dt,rnd=Math.random){
 K.time+=dt;if(K.learn&&K.phase==='dance')dt*=.62;const M=K.male,F=K.fem,p=K.touch;
 K.puffs=K.puffs.filter(o=>(o.t+=dt)<.7);
 if(K.phase==='nest'){
  if(p)glide(M,p.x-M.dir*LIP,clamp(p.y,NEST_Y+.05,.8),1.2,dt);else glide(M,K.w*.32+.05*sin(K.time),.42,.3,dt);
  glide(F,K.w*.84,.6+.03*sin(K.time*.8),.2,dt);
  // Bubbles are blown while the finger rubs under the leaf.
  if(p&&Math.abs(p.x-K.cx)<K.w*.2&&p.y<.42){K.nest=Math.min(1,K.nest+dt*.05+(K.rub||0)*.28);if((K.rub||0)>.002&&(K.puff=(K.puff||0)-dt)<0){K.puff=.07;K.puffs.push({x:p.x+(rnd()-.5)*.05,y:p.y,t:0});K.events.push(['puff'])}}
  K.rub=0;if(K.nest>=1){K.phase='dance';K.ring=.42;K.rest=1.1;K.events.push(['nestDone'])}
 }else if(K.phase==='dance'){
  const a=K.time*1.5,x=K.cx+cos(a)*.27,y=.52+sin(a)*.09;glide(M,x,y,.7,dt);glide(F,K.cx-cos(a)*.27,.52-sin(a)*.09,.7,dt);
  if((K.rest=(K.rest||0)-dt)<=0){K.ring-=dt*(.2+.035*K.hugs);if(K.ring<HEART-.055)missBeat(K)}
 }else if(K.phase==='hug'){
  glide(M,K.cx-.02,.47,.6,dt);glide(F,K.cx+.02,.5,.6,dt);
  if((K.hug-=dt)<=0){K.phase='catch';if(K.learn&&!K.taught){K.phase='try';K.moved=0;K.from=M.x;K.last2=null;return}
  layEggs(K,rnd)}
 }else if(K.phase==='try'){
  // The first time: move the male, then take one egg that costs nothing.
  if(p)glide(M,p.x-M.dir*LIP*.6,clamp(p.y,.3,BED-.03),1.5,dt);else glide(M,M.x,M.y,.1,dt);glide(F,K.w*.86,.42,.5,dt);
  if(p)K.moved+=Math.hypot(M.vx,M.vy)*dt+dt*.05;
  if(K.moved>.2&&!K.eggs.length)K.eggs.push({x:clamp(M.x+(M.x>K.cx?-.4:.4),.3,K.w-.5),y:.36,vy:.045,wait:0,seed:0,home:0,toy:true});
  eggStep(K,dt)
 }else if(K.phase==='catch'){
  if(p)glide(M,p.x-M.dir*LIP*.6,clamp(p.y,.3,BED-.03),1.5,dt);else glide(M,M.x,M.y,.1,dt);
  glide(F,K.w*.86,.42,.5,dt);eggStep(K,K.learn?dt*.75:dt);
  if(!K.eggs.length){K.hugs++;if(K.hugs>=HUGS||K.beats>=BEATS){K.phase='done';K.rest=1.2}else{K.phase='dance';K.ring=.42;K.rest=.7}}
 }else if(K.phase==='done'){glide(M,K.cx-.12,.36,.4,dt);if((K.rest-=dt)<0&&!K.over){K.over=true;K.events.push(['finish'])}}
}
function layEggs(K,rnd=Math.random){K.phase='catch';for(let i=0;i<4;i++)K.eggs.push({x:K.cx+(i-1.5)*.17+(rnd()-.5)*.08,y:.5,vy:.1+rnd()*.07,wait:i*.28,seed:rnd()*9,home:0});K.events.push(['eggs'])}
function eggStep(K,dt){
 const M=K.male,m=lips(M);
 for(const e of [...K.eggs]){
  if(e.home>0){e.home+=dt*2;if(e.home>=1){K.eggs.splice(K.eggs.indexOf(e),1);if(e.toy){K.taught=true;layEggs(K);for(const q of K.eggs)q.wait+=1.6}else K.saved++;K.events.push(['saved'])}continue}
  if((e.wait-=dt)>0)continue;
  e.y+=e.vy*dt;e.x+=sin(K.time*2.4+e.seed)*.03*dt;
  if(hop(e.x,e.y,m.x,m.y)<.085||hop(e.x,e.y,M.x,M.y)<.07){e.home=.01;e.fx=e.x;e.fy=e.y;K.events.push(['snatch',e.x,e.y])}
  else if(e.y>BED){K.eggs.splice(K.eggs.indexOf(e),1);if(!e.toy)K.events.push(['lost',e.x,BED])}
 }
}
function missBeat(K){if(!K.learn||K.hugs)K.beats++;K.ring=.42;K.rest=.8;K.events.push(['shy']);if(K.beats>=BEATS){K.phase='done';K.rest=1.2}}
function tapBeat(K){
 if(K.phase!=='dance'||K.rest>0)return;
 if(Math.abs(K.ring-HEART)<.05){K.beats++;K.phase='hug';K.hug=1.3;K.events.push(['hug'])}else missBeat(K)
}
const spawnRoom={
 step:spawnStep,
 meter:K=>K.phase==='nest'?'Sarang '+Math.round(K.nest*100)+'%':K.phase==='try'?'Cuba dahulu':'Telur selamat '+K.saved+' / '+EGGS,
 down(K,p){K.last2=p;if(K.phase==='dance')tapBeat(K)},
 move(K,p){const q=K.last2||p;K.rub=(K.rub||0)+Math.min(.12,hop(p.x,p.y,q.x,q.y));K.last2=p},
 leave(K){spawnDone(K)},
 event(K,name,x,y){
  if(name==='puff')sfx('plop');
  if(name==='nestDone'){sfx('found1');farmTip('Sarang siap! Tekan bila gelung kena HATI',3.5)}
  if(name==='shy'){sfx('no');farmTip('Betina malu. Tunggu gelung sama besar dengan hati')}
  if(name==='hug'){sfx('sign2');farmTip('Berpeluk!',1.2)}
  if(name==='eggs')farmTip('Tahan dan gerakkan jantan, tangkap telur!',2.6);
  if(name==='snatch'){sfx('gulp');farmPops.push({x,y,text:'+1',t:0})}
  if(name==='lost'){sfx('miss');farmPops.push({x,y:y-.05,text:'Terlepas',t:0})}
  if(name==='finish')spawnDone(K)
 },
 draw(K,W,H){
  scene('biak',W,H);if(window.bakaOn){const t={nest:'1/3 Buat sarang',dance:'2/3 Peluk',hug:'2/3 Peluk',catch:'3/3 Tangkap telur',try:'3/3 Tangkap telur',done:'Siap!'}[K.phase];if($('farmName').textContent!==t)$('farmName').textContent=t}const M=K.male,F=K.fem,f=yardArt.foam;
  if(ready2('foam')&&K.nest>0){const w=H*(.1+.42*K.nest),h=w*.24;yc.save();yc.globalAlpha=.95;yc.drawImage(f,K.cx*H-w/2,NEST_Y*H-h*.42,w,h);yc.restore();
   for(let i=0;i<K.saved;i++)sprite('telur',(K.cx+((i*.618)%1-.5)*.36)*H,(NEST_Y+.012+.022*((i*.37)%1))*H,H*.027)}
  const love=K.phase==='hug'?1-Math.abs(K.hug/1.3-.5)*2:0;
  drawFishy(1,F,.4,H,love?-.9*love:0,.92);drawFishy(0,M,.42,H,love?.9*love:0,1);
  // Whose turn it is: a ring round the male until he is held.
  if((K.phase==='catch'||K.phase==='try')&&!K.touch){yc.strokeStyle='#ffe16b';yc.lineWidth=4;yc.setLineDash([11,8]);yc.lineDashOffset=-t*30;yc.beginPath();yc.ellipse(M.x*H,M.y*H,H*.25,H*.2,0,0,2*PI);yc.stroke();yc.setLineDash([]);drawWord('SERET JANTAN',M.x*H,(M.y-.24)*H,H*.05,'#ffe16b')}
  if(K.phase==='try'&&K.touch)for(const e of K.eggs)if(!e.home){const m=lips(M);yc.strokeStyle='#ffe16b';yc.lineWidth=4;yc.setLineDash([9,9]);yc.lineDashOffset=-t*40;yc.beginPath();yc.moveTo(m.x*H,m.y*H);yc.lineTo(e.x*H,e.y*H);yc.stroke();yc.beginPath();yc.arc(e.x*H,e.y*H,H*.05,0,2*PI);yc.stroke();yc.setLineDash([])}
  for(const o of K.puffs){yc.globalAlpha=1-o.t/.7;yc.strokeStyle='#fffbe8';yc.lineWidth=2;yc.beginPath();yc.arc(o.x*H,(o.y-o.t*.12)*H,H*.009,0,2*PI);yc.stroke()}yc.globalAlpha=1;
  for(const e of K.eggs){if(e.wait>0)continue;const q=e.home;sprite('telur',(q?e.fx+(K.cx-e.fx)*q:e.x)*H,(q?e.fy+(NEST_Y-e.fy)*q:e.y)*H,H*.036)}
  if(K.phase==='nest'){yc.strokeStyle='#fff3c0';yc.lineWidth=3;yc.setLineDash([10,8]);yc.lineDashOffset=-t*26;yc.beginPath();yc.ellipse(K.cx*H,.27*H,W*.19,H*.085,0,0,2*PI);yc.stroke();yc.setLineDash([])}
  if(K.phase==='dance'){
   const x=K.cx*H,y=.52*H,r=HEART*H,near=K.rest<=0&&Math.abs(K.ring-HEART)<.05;yc.fillStyle=near?'#ff4d6d':'#ff8fa3cc';yc.beginPath();yc.moveTo(x,y+r*.8);yc.bezierCurveTo(x-r*1.5,y-r*.15,x-r*.75,y-r*1.15,x,y-r*.4);yc.bezierCurveTo(x+r*.75,y-r*1.15,x+r*1.5,y-r*.15,x,y+r*.8);yc.fill();
   yc.strokeStyle=near?'#fff':'#ffffffaa';yc.lineWidth=2;yc.beginPath();yc.arc(x,y,r,0,2*PI);yc.stroke();
   if(K.rest<=0){yc.strokeStyle='#00161b88';yc.lineWidth=10;yc.beginPath();yc.arc(x,y,Math.max(.02,K.ring)*H,0,2*PI);yc.stroke();yc.strokeStyle=near?'#8dff9a':'#ffe16b';yc.lineWidth=6;yc.stroke()}
   if(near)drawWord('TEKAN!',x,y-r*1.7,H*.07,'#8dff9a')
  }
 }
};
// One of the two loaded fish, head towards F.dir.
function drawFishy(i,F,size,H,turn=0,scale=1,flare=0){
 const f=fighters[i],s=size*H*scale;F.swim=(F.swim||i*2)+.012+Math.hypot(F.vx||0,F.vy||0)*.04;pose(f.src,f.oc,F.swim,8,s*yc.getTransform().a);
 yc.save();yc.translate(F.x*H,F.y*H+sin(t*1.2+i*2)*H*.005);yc.scale(-(Math.abs(F.face)<.12?.12*Math.sign(F.face||1):F.face)*(1+flare*.06),1+flare*.24);yc.rotate(turn-clamp((F.vy||0)*.6,-.4,.4));yc.shadowColor=flare?'#ffe08a':'#0a060066';yc.shadowBlur=flare?26:9;yc.shadowOffsetY=flare?0:6;yc.drawImage(f.out,-s/2,-s/2,s,s);yc.restore()
}
async function spawnOpen(a,b,pool,extra){
 try{await Promise.all([loadFighter(fighters[0],a),loadFighter(fighters[1],b)])}catch{notify('Gagal memuatkan ikan.');return broodView()}
 openFarm();const {W,H}=yardSize();farm=Object.assign(newSpawn(W/H),{room:spawnRoom,pool,extra,learn:!user.trained.biak});$('farmTray').hidden=true;$('farmName').textContent='Pembiakan';gauges();farmTip('Gosok bawah daun, tolong jantan buat sarang buih',4)
}
function spawnDone(K){
 if(farm!==K)return;const n=Math.min(K.pool.length,eggYoung(K.saved)+K.extra);
 if(K.over)user.trained.biak=1;
 if(user.brood){user.brood.babies=K.pool.slice(0,n);user.brood.at=Date.now()}
 closeFarm();sfx('found2');broodView();notify(K.saved+' telur selamat · '+n+' anak')
}

// ---- Pertandingan Kecantikan: spread the fins while the spotlight is on the fish ----
const stages=[
 // name, fee, prizes for gold/silver/bronze, range of rival marks
 ['Kampung',50,[150,60,20],[32,58]],['Negeri',150,[400,160,50],[60,88]],['Kebangsaan',400,[900,400,120],[80,106]]];
const cups=['emas','perak','gangsa'],POSES=5,SHOW_REST=600000;
user.show=Object.assign({open:0,cups:[0,0,0]},user.show);
function looksMarks(id){const r=record(id);return {Rarity:[8,12,17,23,28,10][rarity(id)],Warna:Math.round((r.shine||0)*.25),Kesihatan:Math.round(r.health*.15),Gembira:Math.round(r.joy*.12)}}
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const newShow=(id,tier,w)=>({kind:'show',id,tier,w,time:0,left:30,tries:POSES,marks:0,cool:1.2,events:[],beam:w*.35,bp:0,flare:0,fish:{x:w*.6,y:.5,dir:-1,face:-1,vx:0,vy:0,p:2}});
function showStep(K,dt){
 K.time+=dt;K.left-=dt;K.cool-=dt;K.flare=Math.max(0,K.flare-dt*1.1);const F=K.fish,pace=1+.13*(POSES-K.tries)+K.tier*.12;
 // The fish and the light cross the tank at different speeds.
 K.bp+=dt*1.05*pace;K.beam=K.w*(.5+.215*sin(K.bp));
 if(K.flare<.45){F.p+=dt*.62*pace;const x=K.w*(.5+.19*sin(F.p)+.03*sin(F.p*2.7)),y=.49+.05*sin(F.p*1.7);F.vx=(x-F.x)/Math.max(dt,.001)*.3;F.vy=(y-F.y)/Math.max(dt,.001)*.3;if(Math.abs(x-F.x)>.0006)F.dir=x<F.x?-1:1;F.x+=(x-F.x)*Math.min(1,dt*8);F.y+=(y-F.y)*Math.min(1,dt*8)}
 F.face+=(F.dir-F.face)*Math.min(1,dt*9);
 if((K.tries<1&&K.cool<0||K.left<=0)&&!K.over){K.over=true;K.events.push(['finish'])}
}
const inLight=K=>Math.abs(K.fish.x-K.beam)/K.w;
function strike(K){
 if(K.cool>0||K.tries<1)return;const d=inLight(K),n=d<.028?6:d<.06?4:d<.1?2:0;K.tries--;K.cool=1.25;K.flare=1;K.marks+=n;K.events.push(['pose',n])
}
const showRoom={
 step:showStep,meter:K=>'Gaya '+(POSES-K.tries)+'/'+POSES+' · '+K.marks+' markah',down:strike,move(){},
 leave(K){K.over=true;showDone(K)},
 event(K,name,n){
  if(name==='pose'){sfx('flare');if(n)sfx(n>5?'sign3':'coin');farmPops.push({x:K.fish.x,y:K.fish.y-.2,text:n>5?'CANTIK! +6':n?'+'+n:'Tak kena lampu',t:0})}
  if(name==='finish')showDone(K)
 },
 draw(K,W,H){
  scene('pentas',W,H);const F=K.fish,x=K.beam*H,hit=inLight(K),on=K.cool<=0&&K.tries>0,ok=on&&hit<.06;
  yc.save();yc.globalCompositeOperation='lighter';const g=yc.createLinearGradient(0,0,0,H*.7);g.addColorStop(0,ok?'#fff2b0b0':'#ffd97a88');g.addColorStop(1,ok?'#fff0a066':'#ffc85030');yc.fillStyle=g;yc.beginPath();yc.moveTo(W/2-H*.02,0);yc.lineTo(W/2+H*.02,0);yc.lineTo(x+H*.13,H*.695);yc.lineTo(x-H*.13,H*.695);yc.closePath();yc.fill();yc.restore();
  yc.strokeStyle=ok?'#fff6c0':'#ffe9a066';yc.lineWidth=ok?4:2;yc.beginPath();yc.ellipse(x,H*.668,H*.125,H*.02,0,0,2*PI);yc.stroke();
  drawFishy(0,F,.5,H,0,1,sin(Math.min(1,K.flare)*PI));
  for(let i=0;i<POSES;i++){yc.globalAlpha=i<K.tries?1:.25;sprite('bintang',W/2+(i-2)*H*.075,H*.855,H*.06)}yc.globalAlpha=1;
  if(ok)drawWord('TEKAN!',F.x*H,(F.y+.24)*H,H*.055,'#8dff9a')
 }
};
// Closed to players for now; the owner's test menu sets allPlaces.
const SHOW_OPEN=false;
function showMenu(){
 if(!SHOW_OPEN&&!window.allPlaces)return show('Pertandingan Kecantikan','<div class="soon"><img alt="" src="farm/emas.webp"><b>Akan datang</b><p>Pentas sedang disiapkan. Besarkan dan kumpul ikan cantik dahulu!</p></div>');
 if(!user.owned.length)return confirmFish(requested);
 const id=user.fish,r=record(id);decay(r);const m=looksMarks(id),wait=(r.showAt||0)+SHOW_REST-Date.now(),bad=growOf(id)?'Ikan belum dewasa. Beri makan sampai warna penuh dahulu.':r.food<20?'Ikan lapar. Beri makan dahulu.':r.health<50?'Ikan kurang sihat. Rawat dahulu.':wait>0?'Ikan berehat '+minutes(wait)+'.':'';
 show('Pertandingan Kecantikan','<div class="hero"><img alt="" src="'+fishImg(id)+'"><div><h3>'+esc(fishName(id))+' · '+sum(m)+' markah</h3><p class="chips">'+[['medal','Rarity'],['shine','Warna'],['health','Kesihatan'],['joy','Gembira']].map(([i,k])=>'<span>'+icon(i)+k+' '+m[k]+'</span>').join('')+'</p></div></div><p>'+(bad||'Tekan 5 kali bila ikan kena lampu, sampai 30 markah lagi.')+'</p><div class="stages">'+stages.map(([n,fee,prize],i)=>{const shut=i>user.show.open;return '<button data-stage="'+i+'" '+(shut||bad||user.coins<fee?'disabled':'')+'><img alt="" src="farm/'+cups[2-i]+'.webp"><b>'+n+'</b><em>'+(shut?'Menang '+stages[i-1][0]+' dahulu':'Yuran '+fee)+'</em>Emas +'+prize[0]+'</button>'}).join('')+'</div><p class="chips">'+cups.map((c,i)=>'<span><img class="ic" alt="" src="farm/'+c+'.webp">'+user.show.cups[i]+'</span>').join('')+'</p>'+(bad?'<button id="showCare">Jaga ikan</button>':''));
 if(bad)$('showCare').onclick=care;for(const b of $('inside').querySelectorAll('[data-stage]'))b.onclick=()=>showOpen(+b.dataset.stage)
}
async function showOpen(tier){
 const id=user.fish,r=record(id),fee=stages[tier][1];if(growOf(id)||user.coins<fee||tier>user.show.open||farmOn)return;
 try{await loadFighter(fighters[0],id)}catch{return notify('Gagal memuatkan ikan. Cuba lagi.')}
 if(farmOn)return;user.coins-=fee;r.showAt=Date.now();r.food=Math.max(0,r.food-10);save();
 openFarm();const {W,H}=yardSize();farm=Object.assign(newShow(id,tier,W/H),{room:showRoom});$('farmTray').hidden=true;$('farmName').textContent='Pentas '+stages[tier][0];gauges();farmTip('Tekan bila ikan masuk dalam lampu',3.5)
}
// Three rivals, better on the bigger stages.
function judge(id,tier,marks,rnd=Math.random){
 const mine=sum(looksMarks(id))+marks,[lo,hi]=stages[tier][3],used=[designOf(id)],rows=[{me:true,look:designOf(id),name:fishName(id),score:mine}];
 for(let i=0;i<3;i++){let look;do look=randomLook([[45,20,5,0,0,30],[10,35,28,7,0,20],[0,25,45,25,0,5]][tier],rnd);while(used.includes(look));used.push(look);rows.push({look,name:catalog[look],score:Math.round(lo+(hi-lo)*rnd())})}
 rows.sort((a,b)=>b.score-a.score||(b.me?1:0)-(a.me?1:0));return {rows,place:rows.findIndex(o=>o.me)}
}
function showDone(K){
 if(farm!==K)return;const {rows,place}=judge(K.id,K.tier,K.marks),r=record(K.id),prize=stages[K.tier][2][place]||0;let news='';
 r.shine=Math.max(0,(r.shine||0)-10);r.joy=clamp(r.joy+(place?0:10),0,100);user.coins+=prize;
 if(place<3){user.show.cups[place]++;r.medals=r.medals||[0,0,0];r.medals[place]++}
 if(!place&&K.tier===user.show.open&&K.tier<stages.length-1){user.show.open++;news='Pentas '+stages[K.tier+1][0]+' dibuka! '}
 closeFarm();sfx(place<3?'win':'lose');
 show(place?place<3?'Dapat piala '+cups[place]+'!':'Tempat keempat':'JUARA!','<p>'+news+(prize?'+'+prize+' syiling. ':'')+(place?'Beri kutu air untuk warna, dan kena lampu tepat untuk markah gaya.':'Anak dari juara lebih kuat masa Pembiakan.')+'</p><div class="podium">'+rows.map((o,i)=>'<div'+(o.me?' class="mine"':'')+'>'+(i<3?'<img class="cup" alt="" src="farm/'+cups[i]+'.webp">':'<b>4</b>')+'<img alt="" src="thumb/'+(o.look+1)+'.webp"><span>'+esc(o.name)+(o.me?' (awak)':'')+'<u><i style="width:'+Math.min(100,o.score*.9)+'%"></i></u></span><strong>'+o.score+'</strong></div>').join('')+'</div><button id="showAgain" class="gold">Pilih pentas</button><button id="showCare">Jaga ikan</button>');
 $('showAgain').onclick=showMenu;$('showCare').onclick=care
}
