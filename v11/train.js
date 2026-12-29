// Practice walks in the rice field: scooping, and the python. Nothing is spent and nothing can be lost.
// T.train is 'cedok' or 'ular'. user.trained remembers what was finished. trainStep() runs with coach() in guide.js.
user.trained??={};
const calmSky={slot:'siang',wet:'cerah',h:12};
function startTrain(kind){
 if(!user.owned.length)return starterView();
 startTrip(0,()=>{const T=newSawah(Math.random,calmSky);T.snakeDue=T.leechDue=T.legendDue=-1;T.next=T.spawn=1e9;T.fish=[];openField(T);return Object.assign(T,{train:kind,time:3600,stage:'jalan',from:[T.x,T.y],turned:0,seenA:T.a})})
}
// Room to learn in: the first two plots become one, with little rice, so nothing hides the bubble or stands in the way.
function openField(T){
 const right=T.x>FIELD_W/2,wall=right?FIELD_W-PLOT:PLOT,lo=T.y-DEEP2/2,hi=T.y+DEEP2/2,inside=o=>o.y>lo+.05&&o.y<hi-.05&&(right?o.x>wall-PLOT+.05:o.x<wall+PLOT-.05);
 T.banks=T.banks.filter(([a,b,c,d])=>!(a===wall&&c===wall&&b>=lo-.01&&d<=hi+.01));T.clods=T.clods.filter(o=>!(Math.abs(o.x-wall)<.1&&o.y>lo+.1&&o.y<hi-.1));
 T.tufts=T.tufts.filter((g,i)=>!inside(g)||i%3===0&&Math.abs(g.y-T.y)>.75)
}
function trainAsk(){
 show('Belajar dulu, baru masuk sawah','<div class="hero">'+icon('chest')+'<div><h3>Latihan 1 minit</h3><p>Belajar berjalan, cari buih dan cedok ikan. Trip awak tak ditolak, dan ikan pertama awak boleh simpan. Siap latihan, sawah terus dibuka.</p></div></div><button id="trainGo" class="gold">Mula latihan</button>');
 $('trainGo').onclick=()=>startTrain('cedok');
}
function endTrain(done){
 const kind=trip.train,first=done&&!user.trained[kind];trip=null;stick=look=null;tripOn=false;rainSound('');$('trip').classList.remove('scene');$('trip').hidden=true;$('reveal').hidden=true;
 if(done)user.trained[kind]=1;if(first)user.coins+=100;save();mainMenu();if(!done)return;
 const bag=user.trip.bucket.length;sfx('found2');
 show(kind==='cedok'?'Dah pandai cedok!':'Ular pun kalah!',(first?'<p class="purse">'+icon('coin')+'+100</p>':'')+(kind==='cedok'
  ?(user.trip.lucky?'':'<p class="lucky">Kejutan! Trip pertama awak <b class="r2">pasti ada ikan EPIC</b>.</p>')+'<p><b>Buih putih</b> mungkin ikan, mungkin syiling atau sampah. <b class="r2">Buih ungu</b> pasti Epic. <b class="r3">Buih emas</b> pasti Legendary. <b class="r4">Buih merah</b> pasti Mythic. Jalan laju dekat buih, ikan lari.</p><p>Kadang-kadang <b>ular sawa</b> datang menjaga ikan Epic. Nak belajar cara curi ikan dia?</p><button id="trainNext">Latihan ular</button>'
  :'<p>Ingat tiga warna: <b class="r5">hijau</b> tahan, <b class="r3">kuning</b> lepas, <b class="r4">merah</b> diam. Dalam sawah betul, kalau kena patuk awak hilang 15 saat dan seekor ikan dalam baldi.</p>')
  +'<button id="trainEnd" class="gold">'+(bag?'Simpan ikan':'Pergi ke sawah')+'</button>');
 if($('trainNext'))$('trainNext').onclick=()=>startTrain('ular');$('trainEnd').onclick=()=>!bag&&nets()?startTrip(0):tripMenu()
}
// A bubble that waits right in front of the player, a few steps away.
function trainBubble(T){
 let best=null;
 for(let k=0;k<64&&!best;k++){
  const a=T.a+(k%2?-1:1)*Math.ceil(k/2)*.1,d=k<20?2.1:1.8,x=T.x+cos(a)*d,y=T.y+sin(a)*d;
  if(!onBank(T,x,y,.22)&&clearWay(T,T.x,T.y,x,y)&&(k>30||!T.tufts.some(g=>hop(g.x,g.y,x,y)<.45)))best={x,y}
 }
 if(!best)return;
 T.fish=[{...best,kind:0,life:999,full:1000,fear:0,scares:0,seed:1,a:0,v:0,turn:1e9,stir:0,gas:'',still:true,data:wildFish(0,0,Math.random,calmSky)}];T.events.push(['bubble',T.fish[0]])
}
// Answers [where the hand points, text]. A string is a spot on the water: kiri, kanan or bakul.
function trainStep(T){
 if(T.mode==='basket')return ['bakul',T.basket.open?'Dapat!':'Seret jari untuk <u>selak daun</u>'];
 if(T.mode==='show')return [$('goOn'),''];
 if(T.train==='cedok'){
  if(T.mode!=='walk')return [null,'Cedok!'];
  if(T.stage==='jalan'){if(hop(T.x,T.y,...T.from)>.7){T.stage='pusing';T.seenA=T.a;sfx('coin')}return ['kiri','Seret ibu jari di <u>kiri</u> ke atas untuk berjalan']}
  if(T.stage==='pusing'){T.turned+=Math.abs(Math.atan2(sin(T.a-T.seenA),cos(T.a-T.seenA)));T.seenA=T.a;if(T.turned>.8){T.stage='buih';sfx('coin')}return ['kanan','Seret di <u>kanan</u> untuk pusing pandangan']}
  let f=T.fish.find(f=>f.kind===0);if(f&&hop(f.x,f.y,T.x,T.y)>3.4)f=null;if(!f){trainBubble(T);f=T.fish.find(f=>f.kind===0);if(!f)return ['kiri','Jalan sikit lagi']}
  T.aim=f;const p=spotOf(T),far=hop(f.x,f.y,T.x,T.y),off=turnTo(T,f),left=far-AHEAD;
  if(hop(f.x,f.y,p.x,p.y)<GRAB)return [$('scoop'),'Bulatan dah kuning! Tekan <u>Sodok</u>'];
  // Which way first, then how far. Walking turns the view by itself, so this hardly ever asks to turn twice.
  T.away=Math.abs(off)>(T.away?.3:.8);if(T.away){const to=off<0?'kiri':'kanan';return ['kanan','Buih di sebelah '+to+'. Seret sini <u>ke '+to+'</u> sampai nampak anak panah']}
  if(left<-GRAB*.6)return ['undur','Terlebih sikit! Seret <u>ke bawah</u> untuk undur'];
  if(!T.slow&&left>-GRAB*.6)return [$('slow'),'Dah dekat buih. Tekan <u>Perlahan</u> supaya ikan tak lari'];
  return ['kiri',left>.45?'Itu buih, mungkin ada ikan! Seret <u>ke atas</u> untuk <u>maju</u>':'Maju <u>sikit lagi</u>, sampai bulatan kena buih']
 }
 return snakeCoach(T)
}
// The python, in practice and for a player's first real ones.
function snakeCoach(T){
 const s=T.snake;if(!s)T.aim=null;
 if(T.train&&T.mode==='walk'&&!s){T.wait3=(T.wait3||0)+1;T.fish=[];if(T.wait3>5){T.wait3=0;if(callSnake(T,Math.random,1)){const q=T.snake;q.stay=1e9;q.prize.life=999;q.prize.full=1000;q.prize.data=wildFish(0,0,Math.random,calmSky)}}return [null,T.bitten?'Tak apa, ini latihan. <u>Cuba lagi</u>':'Diam sekejap. Ada sesuatu datang...']}
 if(!s)return null;
 if(T.mode==='scene')return T.train?[null,'']:null;
 if(T.mode==='bite'){T.bitten=true;return [null,'Aduh! Lain kali <u>lepas</u> bila keluar mata kuning']}
 if(T.mode!=='walk')return [null,'Cepat, angkat!'];
 if(s.phase!=='circle')return [null,'Tunggu dia masuk'];
 if(s.gaze==='warn'){if(T.train&&!s.slow){s.slow=true;s.wait*=1.7}return [null,'']}
 s.slow=false;if(s.gaze==='look')return [null,''];
 if(guarded(T))return T.held?[null,'Bagus, terus tahan...']:[$('scoop'),'Dia tak pandang. <u>Tahan</u> butang ini, jangan lepas'];
 const d=hop(s.cx,s.cy,T.x,T.y),off=turnTo(T,{x:s.cx,y:s.cy});if(T.train)T.aim={x:s.cx,y:s.cy};
 T.away=T.train?Math.abs(off)>(T.away?.3:.8):Math.abs(off)>(d<2.4?T.away?.07:.16:T.away?.25:.5);if(T.away)return ['kanan','Pusing <u>'+(off<0?'kiri':'kanan')+'</u> sampai buih ungu di tengah'];
 return ['kiri',d<AHEAD-.2?'Dekat sangat. <u>Undur</u> sikit':T.slow?'Ular jaga buih ungu. <u>Maju perlahan</u> ke situ':'Tekan <u>Perlahan</u>, kemudian maju ke buih ungu']
}
// The first breeding: rub the nest, tap on the beat, drag the male to the eggs.
function spawnCoach(K){
 const at=(x,y,move='')=>({x:x/K.w*100,y:y*100,move});
 if(K.phase==='nest')return [K.touch?null:at(K.cx,.3,'side'),'<u>Gosok</u> jari di bawah daun untuk buat sarang'];
 if(K.phase==='dance')return K.rest<=0&&Math.abs(K.ring-HEART)<.05?[at(K.cx,.5),'<u>Tekan sekarang!</u>']:[null,'Gelung makin kecil. Tekan bila ia <u>sama besar dengan hati</u>'];
 if(K.phase==='hug')return [null,'Bagus! Betina nak bertelur...'];
 if(K.phase==='try')return K.eggs.some(e=>e.home)?[null,'Pandai! Dia hantar telur ke sarang']:K.eggs.length?[null,'Bawa <u>mulut jantan</u> ke telur ini']:[K.touch?null:at(K.male.x,K.male.y,'side'),'Ini <u>jantan</u>. Tahan jari pada dia dan seret'];
 if(K.phase==='catch')return [null,K.hugs?'Tangkap semua telur sebelum jatuh':'Sekarang betul-betul. Tangkap <u>4 telur</u> sebelum jatuh'];
 return [null,'Siap! Telur selamat <u>'+K.saved+'</u>']
}
