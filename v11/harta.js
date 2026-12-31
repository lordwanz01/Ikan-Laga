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
const hartaSets=[['Budak Kampung',0,{trips:3,vitamin:2}],['Rumah Nenek',1,{trips:3}],['Pusaka',2,{trips:3}]]; // and one fish each: setFish[k]
const hartaFrom=i=>i===PUSAKA?'Dalam peti harta':'Set '+hartaSets[setFish.indexOf(i)][0];
const prizeText=w=>[w.fish?'Anak ikan '+ranks[w.fish].toUpperCase():'',w.trips?'+'+w.trips+' trip':'',w.vitamin?'+'+w.vitamin+' vitamin':''].filter(Boolean).join(', ');
// Fish from a prize wait in the bucket, and are sorted the next time the player opens Eksplorasi.
// A Legendary lives at its own hour only, so a prize borrows the sky of one of them.
function prizeFish(rank,rnd=Math.random){const l=legends[Math.floor(rnd()*legends.length)];return wildFish(0,rank,rnd,rank===3?{slot:l.from<8?'subuh':l.from<20?'senja':'malam',wet:l.wet,h:l.from+.5}:skyNow())}
function prizeGive(w){if(w.trips)user.trip.extra=(user.trip.extra||0)+w.trips;if(w.vitamin)user.items.vitamin+=w.vitamin;if(w.fish)user.trip.bucket.push(typeof w.fish==='object'?w.fish:prizeFish(w.fish))}
const HARTA_ODDS=[68,26,6],HARTA_NEW=[40,120,400],HARTA_OLD=[15,40,150],HARTA_REACH=.36;
const hartaName=['Biasa','Jarang jumpa','Pusaka'],hartaGlow=[5,1,3];
const PETI=20,keyArt=['k1','k2','k3'],hartaPic=i=>'explore/h'+(i+1)+'.webp',hartaHas=i=>user.harta?.[i]||0,hartaCount=()=>hartaAll.filter((_,i)=>hartaHas(i)).length;
const inSet=k=>hartaAll.map((_,i)=>i).filter(i=>hartaAll[i][1]===k),setFull=k=>inSet(k).every(hartaHas),setPaid=k=>!!user.hartaSet?.includes(k);
// The fish of a set comes as a youngster straight into the tank, with a slot of its own. Sets paid before these fish existed get theirs too.
const hasLook=l=>user.owned.some(id=>user.records[id]?.look===l);
function setFishGive(k){if(hasLook(setFish[k]))return;user.slots=Math.min(MAX_SLOTS,user.slots+1);adopt({look:setFish[k],sex:Math.random()<.5?'Jantan':'Betina',hpG:[62,64,72][k],atkG:[64,62,72][k],grow:true,quiet:true});setTimeout(growShots,50)}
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
const hartaBar=()=>'<button id="hartaBar"><img alt="" src="'+(user.peti?petiPic():hartaPic(4))+'"><span><b>Buku Sawah '+hartaCount()+'/'+hartaAll.length+'</b><small>'+(petiReady()?'<b>3 kunci dah cukup! Buka peti</b>':setWaits()?'<b>Set lengkap! Ambil hadiah</b>':user.peti?'Peti berkunci: '+petiKeys()+'/3 kunci':'Cari cahaya emas di sawah')+'</small></span></button>';
function hartaBook(fresh=true){
 for(const k of user.hartaSet||[])setFishGive(k);
 if(fresh!==false){const was=JSON.stringify(petiInfo);loadPeti().then(d=>{if(d&&JSON.stringify(d)!==was&&panel.open&&$('hBack')){const y=panel.scrollTop;hartaBook(false);panel.scrollTop=y}})}
 show('Buku Sawah · '+hartaCount()+'/'+hartaAll.length,'<div class="petiRow pus"><img class="'+(petiInfo?.no?'':'hid9')+'" alt="" src="thumb/'+(PUSAKA+1)+'.webp"><div><b>Pusaka Hitam'+(petiInfo?.no?' · '+noText(petiInfo.no):' · Ikan Legendary dalam peti')+'</b><small>'+(petiInfo?.no?'Milik awak seorang.':'Peti dibuka: '+(petiInfo?.n||0)+'/'+PETI_SURE+'. Peti ke-'+PETI_SURE+' pasti dapat!')+(petiInfo?.all?' '+petiInfo.all+' orang dah ada.':'')+'</small><u class="meter"><i style="width:'+(petiInfo?.no?100:Math.min(100,100*(petiInfo?.n||0)/PETI_SURE))+'%"></i></u></div></div>'+(user.peti?'<div class="petiRow"><img alt="" src="'+petiPic()+'"><div><b>Peti berkunci · '+petiKeys()+'/3 kunci</b>'+keyRow()+(petiReady()?'<button id="petiBook" class="gold">Buka peti!</button>':'')+'</div></div>':'')+hartaSets.map(([name,k,prize])=>{
  const l=inSet(k),n=l.filter(hartaHas).length,paid=setPaid(k),full=n===l.length;
  const f=setFish[k],q=rarity(f);return '<div class="petiRow setRow q'+q+'"><img alt="" src="thumb/'+(f+1)+'.webp"><div><b>Set '+name+' · '+n+'/'+l.length+'</b><small>Hadiah: <b class="r'+q+'">'+types[f]+' '+catalog[f]+'</b></small><small>'+(paid?'Ikan dah masuk akuarium':'dan '+prizeText(prize))+'</small></div><button data-set="'+k+'" class="'+(full&&!paid?'gold':'')+'" '+(full&&!paid?'':'disabled')+'>'+(paid?'Siap ✓':full?'Ambil!':'Tinggal '+(l.length-n))+'</button></div><section class="hGrid">'+l.map(i=>{const c=hartaHas(i);return '<article class="'+(c?'':'hid')+'"><img alt="" src="'+hartaPic(i)+'"><b>'+(c?hartaAll[i][0]:'?')+'</b><small>'+(c?hartaAll[i][2]:hartaName[k])+'</small>'+(c>1?'<i>x'+c+'</i>':'')+'</article>'}).join('')+'</section>'}).join('')+'<button id="hBack">Kembali</button>');
 for(const b of $('inside').querySelectorAll('[data-set]'))b.onclick=()=>{const k=+b.dataset.set;if(!setFull(k)||setPaid(k))return;(user.hartaSet??=[]).push(k);prizeGive(hartaSets[k][2]);setFishGive(k);save();setView(k)};
 if($('petiBook'))$('petiBook').onclick=()=>petiOpen(()=>setTimeout(hartaBook));
 $('hBack').onclick=tripMenu
}

function setView(k){
 const f=setFish[k],q=rarity(f);sfx(q>2?'found4':'found3');
 show('Set '+hartaSets[k][0]+' lengkap!','<img class="big grown pop setBig q'+q+'" alt="" src="fish/'+(f+1)+'.webp"><p><b class="r'+q+'">'+types[f]+'</b> · <b>'+catalog[f]+'</b> · <b>'+prizeText(hartaSets[k][2])+'</b><br>Dia masuk akuarium sebagai <b>anak ikan</b>. Bela sampai besar untuk nampak warna penuh. Tak boleh dijual atau dibiakkan.</p><button id="setOk" class="gold">Lihat dia</button><button id="setBook">Buku Sawah</button>');
 $('setOk').onclick=()=>viewFish(user.owned.find(id=>user.records[id]?.look===f));$('setBook').onclick=()=>hartaBook()
}

// ---- The locked chest ----
// Some trips hide a chest instead of an old thing. It has three locks, and its three keys turn up anywhere a player scoops
// (never in place of a fish). user.peti = {k:[0,1,0], dry: scoops since the last key}; it stays until it is opened.
const keyName=['Kunci Kayu','Kunci Perak','Kunci Emas'],PETI_ODDS=.45,KEY_ODDS=[.2,.13,.09],KEY_SURE=12;
const keyPic=k=>'explore/k'+(k+1)+'.webp',petiPic=open=>'explore/'+(open?'peti2':'h'+(PETI+1))+'.webp';
const petiKeys=()=>user.peti?.k.filter(Boolean).length||0,petiReady=()=>petiKeys()===3,petiDue=(rnd=Math.random)=>!user.peti&&rnd()<PETI_ODDS;
// Which key this scoop brings up, or -1. A spot scooped a moment ago holds none, and a long dry spell ends for sure.
function keyDraw(T,rnd){
 const p=user.peti;if(!p||T.train||petiReady()||T.stale){T.stale=false;return -1}
 p.dry=(p.dry||0)+1;if(p.dry<KEY_SURE&&rnd()>=KEY_ODDS[petiKeys()])return -1;
 p.dry=0;const left=[0,1,2].filter(k=>!p.k[k]);return left[Math.floor(rnd()*left.length)]
}
const keyRow=(hot=-1)=>'<div class="keys3">'+[0,1,2].map(k=>'<span class="'+(k===hot?'hot':'')+'"><img class="'+(user.peti?.k[k]?'':'no3')+'" alt="'+keyName[k]+'" src="'+keyPic(k)+'"></span>').join('')+'</div>';
function petiHud(){const e=$('petiHud'),p=user.peti;e.hidden=!p||!trip?.fp||!!trip.train||!!trip.paya;if(!e.hidden)e.innerHTML='<img alt="Peti" src="'+petiPic()+'">'+[0,1,2].map(k=>'<img class="'+(p.k[k]?'':'no3')+'" alt="" src="'+keyPic(k)+'">').join('')}
function petiShow(img,glow,head,name,text,go){
 const T=trip;T.mode='show';save();tripHud();petiHud();$('sweepAll').hidden=true;$('tripTip').textContent='';
 $('reveal').innerHTML='<img alt="" src="'+img+'"><div><b class="r3">'+head+'</b><h3>'+name+'</h3>'+text+(go?'<button id="petiGo" class="gold">Buka peti!</button>':'')+'<button id="goOn" class="'+(go?'later':'')+'">'+(T.scoops<1||T.time<=0?'Pulang':'Teruskan')+'</button></div>';
 $('reveal').className='glow'+glow+' harta';$('reveal').hidden=false;const on=()=>{if(trip===T&&T.mode==='show')nextScoop()};
 $('goOn').onclick=on;if(go)$('petiGo').onclick=()=>petiOpen(on)
}
function petiFound(){user.peti={k:[0,0,0],dry:0};loadArt(keyArt);petiShow(petiPic(),3,'Peti Harta','Berkunci tiga!','<p>Kunci dia tercicir dalam sawah. <b>Sodok merata tempat</b> untuk cari ketiga-tiganya. Peti ini awak simpan sampai dia terbuka.</p>'+keyRow());setTimeout(()=>sfx('found3'),480)}
function keyFound(){
 const k=trip.basket.id;user.peti.k[k]=1;const n=petiKeys(),all=n===3;
 petiShow(keyPic(k),all?3:k===1?1:3,'Kunci peti',keyName[k]+'!',keyRow(k)+'<p>'+(all?'<b>Cukup tiga kunci!</b> Jom buka peti tu.':'Dah '+n+' daripada 3. Tinggal '+(3-n)+' lagi.')+'</p>',all);setTimeout(()=>sfx(all?'found3':'found2'),480)
}
// The server counts the chests and gives Pusaka Hitam its number (server/peti.sql). Without a server (preview) this phone plays its part.
const PETI_SURE=20,PETI_TRIAL=20;let petiInfo=null,opening5=false;
const petiAsk=async()=>{
 if(NET){if(me)return ask('peti_open',{});notify('Masuk dengan Google dahulu');return null}
 const l=user.petiTry??={n:0,no:null};l.n++;const won=!l.no&&(l.n>=PETI_TRIAL||Math.random()<.03);if(won)l.no=7;return {n:l.n,no:l.no,won,all:7}
};
// The fish that belongs to the account's number is always in the tank, also on a new phone or when the answer was lost on the way.
function petiSync(d){
 if(!d)return;petiInfo=d;if(NET&&(!me||choice||window.saveOff||user.by!==me.uid))return;
 if(d.no&&!user.owned.some(id=>user.records[id]?.look===PUSAKA)){const id=adopt({look:PUSAKA,sex:'Jantan',hpG:72,atkG:72,quiet:true});user.records[id].siri=d.no;user.slots=Math.min(MAX_SLOTS,user.slots+1);save()}
}
const loadPeti=()=>NET&&me?call('peti_info').then(d=>{petiSync(d);return d}).catch(()=>null):Promise.resolve(petiInfo??=user.petiTry?{...user.petiTry,all:7}:{n:0,no:null,all:0});
function pusakaView(done){
 const id=user.owned.find(n=>user.records[n]?.look===PUSAKA),r=id===undefined?null:user.records[id];if(!r)return done();sfx('found4');
 show('PUSAKA HITAM!','<div class="numbered"><img class="big grown pop q3" alt="" src="fish/'+(PUSAKA+1)+'.webp"><b>'+noText(r.siri)+'</b></div><p>Ikan <b class="r3">Legendary</b> dari peti harta. Nombor ini milik awak seorang, dan tak boleh dijual atau dibiakkan.</p><button id="pusOk" class="gold">Ambil</button><button id="pusShare">Kongsi</button>');
 $('pusOk').onclick=done;$('pusShare').onclick=()=>shareView(shareOf(id),done)
}
// What is inside: a youngster of Rare or better, one old thing (one still missing if there is any), three trips or two vitamins, a few coins.
function petiLoot(rnd=Math.random){
 const miss=[0,1,2].map(k=>inSet(k).filter(i=>!hartaHas(i))),odds=[45,40,15].map((v,k)=>miss[k].length?v:0),k=odds.some(Boolean)?pick(odds,rnd):pick([45,40,15],rnd),l=miss[k].length?miss[k]:inSet(k);
 // Always a youngster of Rare or better: that is what the keys are worth. Coins are only on the side.
 const f=[1,2,3][pick([74,22,4],rnd)],bonus=rnd()<.4;
 return {coins:100+Math.floor(rnd()*3)*50,harta:l[Math.floor(rnd()*l.length)],vitamin:bonus?0:2,trips:bonus?3:0,fish:prizeFish(f,rnd)}
}
async function petiOpen(done=()=>panel.close()){
 if(!petiReady()||opening5)return;opening5=true;const d=await petiAsk();opening5=false;if(!d||!petiReady())return;petiSync(d);
 // Given before the show, so nothing is lost when the game closes in the middle of it.
 const w=petiLoot();delete user.peti;user.petis=(user.petis||0)+1;user.coins+=w.coins;user.harta??={};user.harta[w.harta]=hartaHas(w.harta)+1;prizeGive(w);save();petiHud();if(trip)tripHud();
 let shown=false;panel.addEventListener('close',done,{once:true});show('Peti Harta','<img class="petiBig rock" alt="" src="'+petiPic()+'">');sfx('danger');
 const open=()=>{if(shown||!panel.open)return;shown=true;sfx('found4');const it=(pic,text)=>'<div><img alt="" src="'+pic+'"><b>'+text+'</b></div>';
  show('Peti dah terbuka!','<img class="petiBig" alt="" src="'+petiPic(true)+'"><div class="loot">'+'<div class="r'+w.fish.rank+'x"><img alt="" src="fish/'+(BABY+1)+'.webp"><b class="r'+w.fish.rank+'">Anak ikan '+ranks[w.fish.rank].toUpperCase()+'</b></div>'+it(hartaPic(w.harta),hartaAll[w.harta][0])+(w.vitamin?it('ui/vitamin.webp','+'+w.vitamin+' vitamin'):'')+(w.trips?it('rack/jaring.webp','+'+w.trips+' trip sawah'):'')+it('ui/coin.webp','+'+w.coins+' syiling')+'</div>'+(d.won?'<button id="petiOk" class="gold">Ada sesuatu lagi di bawah syiling...</button>':(d.no?'':'<p class="petiN">Peti ke-<b>'+d.n+'</b>. Pusaka Hitam pasti dapat pada peti ke-'+PETI_SURE+'.</p>')+'<button id="petiOk" class="gold">Ambil</button>'));$('petiOk').onclick=()=>d.won?pusakaView(()=>panel.close()):panel.close()};
 setTimeout(open,1500);$('inside').onclick=e=>{if(e.target.classList.contains('rock'))open()}
}
// v273 gave Pusaka Hitam new artwork under the old file name. Those who have it fetch it once, past the picture this phone kept.
const freshPusaka=()=>{try{if(localStorage.getItem('ikan-pusaka2'))return;Promise.all(['fish/','thumb/'].map(p=>fetch(p+(PUSAKA+1)+'.webp',{cache:'reload'}))).then(()=>localStorage.setItem('ikan-pusaka2','1'),()=>{})}catch{}};
if(user.owned.some(i=>user.records[i]?.look===PUSAKA))freshPusaka();
