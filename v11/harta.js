// Harta Kampung: one old thing lies buried in every field trip, far from the start. A column of golden light shows
// the way over the rice; one scoop on the mound brings it up. user.harta = {id: how many}, user.hartaSet = sets already paid.
const hartaAll=[ // name, tier (0 easy, 1 rare, 2 heirloom), what the player reads
 ['Guli',0,'Main tepi longkang sampai Maghrib. Kalah, guli habis.'],
 ['Batu Seremban',0,'Lambung satu, sambut lima. Nenek paling handal.'],
 ['Getah',0,'Sambung getah panjang-panjang, lepas tu lompat sampai pusat.'],
 ['Tempurung',0,'Jalan atas tempurung. Yang jatuh kena gelak.'],
 ['Gasing',0,'Lilit tali ketat, baling, dan tengok siapa pusing paling lama.'],
 ['Lastik',0,'Dahan jambu bercabang dua paling sedap buat lastik.'],
 ['Mangkuk Tingkat',1,'Bekal ayah ke sawah. Nasi bawah, lauk atas.'],
 ['Pelita Ayam',1,'Bila letrik putus, satu rumah berkumpul keliling pelita.'],
 ['Congkak',1,'Tujuh lubang, dua rumah, dan sepupu yang suka main tipu.'],
 ['Radio Lama',1,'Kena ketuk sikit baru keluar suara.'],
 ['Wau Bulan',2,'Berdengung atas sawah selepas musim menuai.'],
 ['Tepak Sirih',2,'Tembaga lama, turun-temurun. Entah siapa yang tanam di sini.']];
const hartaSets=[['Budak Kampung',0,300],['Rumah Nenek',1,700],['Pusaka',2,1500]];
const HARTA_ODDS=[68,26,6],HARTA_NEW=[40,120,400],HARTA_OLD=[15,40,150],HARTA_REACH=.36;
const hartaName=['Biasa','Jarang jumpa','Pusaka'],hartaGlow=[5,1,3];
const hartaPic=i=>'explore/h'+(i+1)+'.webp',hartaHas=i=>user.harta?.[i]||0,hartaCount=()=>hartaAll.filter((_,i)=>hartaHas(i)).length;
const inSet=k=>hartaAll.map((_,i)=>i).filter(i=>hartaAll[i][1]===k),setFull=k=>inSet(k).every(hartaHas),setPaid=k=>!!user.hartaSet?.includes(k);
const setWaits=()=>hartaSets.some((_,k)=>setFull(k)&&!setPaid(k));
// ---- Rules (no page) ----
// Something already found is drawn again once, so the book fills up instead of repeating.
function hartaDraw(has,rnd=Math.random){
 const l=inSet(pick(HARTA_ODDS,rnd)),one=()=>l[Math.floor(rnd()*l.length)];let i=one();if(has(i))i=one();return i
}
function hartaPlace(T,id,rnd=Math.random){
 for(let n=0;n<900;n++){
  const x=.6+rnd()*(FIELD_W-1.2),y=.6+rnd()*(FIELD_H-1.2),d=hop(x,y,T.x,T.y);
  if(d<5.5||d>(n<600?9.5:14)||onBank(T,x,y,.4))continue;
  // Room to stand around it: the rice right on top of it is gone.
  T.tufts=T.tufts.filter(g=>hop(g.x,g.y,x,y)>.42);T.harta={x,y,id,next:SAWAH_TIME-9,show:0};return T.harta
 }
 return null
}
function hartaStep(T,dt){
 const h=T.harta;if(!h||T.mode!=='walk')return;
 if(h.show>0)h.show-=dt;
 const d=hop(h.x,h.y,T.x,T.y);
 if(T.time<h.next&&!T.snake&&!T.leech&&d>2){h.next=T.time-(h.told?55:40);h.show=7;T.events.push(['glint',h.told]);h.told=true}
 if(d<2&&!h.close){h.close=true;T.events.push(['dig'])}
 // Close by, the stems in the way lie down.
 if(d<2.2)for(const g of riceBefore(T,h.x,h.y))g.down=true
}
const hartaNear=T=>T.harta&&hop(T.harta.x,T.harta.y,spotOf(T).x,spotOf(T).y)<HARTA_REACH;
function hartaScoop(T,rnd){const id=T.harta.id;T.harta=null;fillBasket(T,'harta',null,rnd);T.basket.id=id;T.basket.items=T.basket.items.map(i=>i.over&&i.kind!=='leaf2'?{...i,kind:'mud'}:i)}
// ---- Picture ----
function drawMound(h,X,Z,S,W,hz){
 const F=LENS*S/Z,x=W/2+X*F,y=hz+EYE*F,s=F*.42,im=art.mud,a=clamp((Z-.3)/.3,0,1);
 pc.save();pc.globalAlpha=a;pc.translate(x,y);pc.save();pc.scale(1,.42);glow(0,0,s*1.5,'#ffcf4a',.6*a);pc.globalAlpha=a;if(loaded(im))pc.drawImage(im,-s*.6,-s*.75,s*1.2,s*1.2);pc.restore();
 // A corner of it sticks out of the mud.
 const o=art['h'+(h.id+1)];if(loaded(o)){pc.save();pc.beginPath();pc.rect(-s,-s,2*s,s*.93);pc.clip();pc.rotate(-.35);const c=copyOf('h'+(h.id+1),'#3a2710d8');if(c)pc.drawImage(c,-s*.24,-s*.4,s*.48,s*.48);pc.restore()}
 pc.restore()
}
// The light stands over the rice, so it is seen from far. Outside the view an arrow points to it for a few seconds.
function drawGlint(T,see,S,W,H,hz){
 const h=T.harta;if(!h||T.mode!=='walk'&&T.mode!=='dip')return;
 const [X,Z]=see(h.x,h.y),d=Math.hypot(X,Z),F=LENS*S/Math.max(Z,.3),x=W/2+X*F,seen=Z>.35&&x>-20&&x<W+20;
 const star=(px,py,r,al)=>{pc.save();pc.translate(px,py);pc.globalAlpha=al;pc.fillStyle='#fff6cf';for(let i=0;i<2;i++){pc.rotate(PI/2*i+.12*sin(t*2));pc.beginPath();pc.moveTo(0,-r);pc.quadraticCurveTo(r*.09,-r*.09,r,0);pc.quadraticCurveTo(r*.09,r*.09,0,r);pc.quadraticCurveTo(-r*.09,r*.09,-r,0);pc.quadraticCurveTo(-r*.09,-r*.09,0,-r);pc.fill()}pc.restore()};
 if(seen){
  const y=hz+EYE*F,w=clamp(F*.13,7,S*.09),top=Math.min(hz*.25,y-F*.9),k=(.82+.16*sin(t*2.2))*clamp((d-.7)/1.6,.3,1),g=pc.createLinearGradient(0,top,0,y);
  g.addColorStop(0,'#ffe48a00');g.addColorStop(.45,'#ffdf7a');g.addColorStop(1,'#ffc93a');glow(x,top+(y-top)*.3,S*.17,'#ffd95e',.45*k);pc.save();pc.globalAlpha=k*.62;pc.fillStyle=g;pc.beginPath();pc.moveTo(x-w*.5,y);pc.lineTo(x-w*1.1,top);pc.lineTo(x+w*1.1,top);pc.lineTo(x+w*.5,y);pc.fill();pc.globalAlpha=k;pc.beginPath();pc.moveTo(x-w*.16,y);pc.lineTo(x-w*.3,top);pc.lineTo(x+w*.3,top);pc.lineTo(x+w*.16,y);pc.fill();pc.restore();
  for(let i=0;i<4;i++){const q=(t*.22+i*.27)%1;star(x+sin(i*3+t)*w*.9,y+(top-y)*q*.8,S*(.012+.009*((i*.61)%1)),sin(q*PI)*.95)}
 }else if(h.show>0){
  const right=Math.atan2(X,Z)>0,px=right?W-S*.12:S*.12,py=H*.46,a=Math.min(1,h.show),s=S*(.045+.006*sin(t*7));
  pc.save();pc.globalAlpha=a;pc.translate(px,py);if(!right)pc.scale(-1,1);glow(0,0,S*.12,'#ffcf4a',.5*a);pc.globalAlpha=a;pc.fillStyle='#ffd24a';pc.strokeStyle='#3a1c02';pc.lineWidth=4;pc.lineJoin='round';pc.beginPath();pc.moveTo(s,0);pc.lineTo(-s*.6,-s);pc.lineTo(-s*.15,0);pc.lineTo(-s*.6,s);pc.closePath();pc.stroke();pc.fill();pc.restore()
 }
 pc.globalAlpha=1
}
// ---- Found ----
function hartaFound(){
 const T=trip,i=T.basket.id,[name,k,line]=hartaAll[i],fresh=!hartaHas(i),coins=(fresh?HARTA_NEW:HARTA_OLD)[k];
 user.harta??={};user.harta[i]=hartaHas(i)+1;T.got.coins+=coins;T.mode='show';save();tripHud();$('sweepAll').hidden=true;$('tripTip').textContent='';
 const l=inSet(k),n=l.filter(hartaHas).length,full=fresh&&n===l.length;
 $('reveal').innerHTML='<img alt="" src="'+hartaPic(i)+'"><div><b class="r'+hartaGlow[k]+'">Harta Kampung · '+hartaName[k]+'</b><h3>'+name+(fresh?' <i class="hNew">BARU</i>':'')+'</h3><p>'+line+'<br><b>+'+coins+' syiling</b> · '+(full?'Set '+hartaSets[k][0]+' LENGKAP! Ambil hadiah di Buku Sawah':'Set '+hartaSets[k][0]+' '+n+'/'+l.length)+'</p><button id="goOn">'+(T.scoops<1||T.time<=0?'Pulang':'Teruskan')+'</button></div>';
 $('reveal').className='glow'+hartaGlow[k]+' harta';$('reveal').hidden=false;setTimeout(()=>sfx(full?'found3':['found0','found1','found3'][k]),480);
 $('goOn').onclick=()=>{if(trip===T&&T.mode==='show')nextScoop()}
}
// ---- Buku Sawah ----
const hartaBar=()=>'<button id="hartaBar"><img alt="" src="'+hartaPic(4)+'"><span><b>Buku Sawah '+hartaCount()+'/'+hartaAll.length+'</b><small>'+(setWaits()?'<b>Set lengkap! Ambil hadiah</b>':'Cari cahaya emas di sawah')+'</small></span></button>';
function hartaBook(){
 show('Buku Sawah · '+hartaCount()+'/'+hartaAll.length,hartaSets.map(([name,k,prize])=>{
  const l=inSet(k),n=l.filter(hartaHas).length,paid=setPaid(k),full=n===l.length;
  return '<div class="hSet"><h3 class="r'+hartaGlow[k]+'">'+name+' · '+n+'/'+l.length+'</h3><button data-set="'+k+'" class="'+(full&&!paid?'gold':'')+'" '+(full&&!paid?'':'disabled')+'>'+(paid?'Siap ✓':(full?'Ambil ':'Hadiah ')+prize.toLocaleString('en-US')+icon('coin'))+'</button></div><section class="hGrid">'+l.map(i=>{const c=hartaHas(i);return '<article class="'+(c?'':'hid')+'"><img alt="" src="'+hartaPic(i)+'"><b>'+(c?hartaAll[i][0]:'?')+'</b><small>'+(c?hartaAll[i][2]:hartaName[k])+'</small>'+(c>1?'<i>x'+c+'</i>':'')+'</article>'}).join('')+'</section>'}).join('')+'<button id="hBack">Kembali</button>');
 for(const b of $('inside').querySelectorAll('[data-set]'))b.onclick=()=>{const k=+b.dataset.set;if(!setFull(k)||setPaid(k))return;(user.hartaSet??=[]).push(k);user.coins+=hartaSets[k][2];save();sfx('found3');const y=panel.scrollTop;hartaBook();panel.scrollTop=y;notify('Set '+hartaSets[k][0]+' lengkap! +'+hartaSets[k][2].toLocaleString('en-US')+' syiling')};
 $('hBack').onclick=tripMenu
}
