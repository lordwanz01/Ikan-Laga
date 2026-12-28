// Practice walks in the rice field: scooping, and the python. Nothing is spent and nothing can be lost.
// T.train is 'cedok' or 'ular'. user.trained remembers what was finished. trainStep() runs with coach() in guide.js.
user.trained??={};
const calmSky={slot:'siang',wet:'cerah',h:12};
function startTrain(kind){
 if(!user.owned.length)return starterView();
 startTrip(0,()=>{const T=newSawah(Math.random,calmSky);T.snakeDue=T.leechDue=T.legendDue=-1;T.next=T.spawn=1e9;T.fish=[];return Object.assign(T,{train:kind,time:3600,stage:'jalan',from:[T.x,T.y],turned:0,seenA:T.a})})
}
function trainAsk(){
 show('Pertama kali ke sawah?','<div class="hero">'+icon('chest')+'<div><h3>Latihan 1 minit</h3><p>Belajar berjalan, cari buih dan cedok ikan. Trip awak tak ditolak, dan ikan pertama awak boleh simpan.</p></div></div><button id="trainGo" class="gold">Mula latihan</button><button id="trainNo">Terus masuk sawah</button>');
 $('trainGo').onclick=()=>startTrain('cedok');$('trainNo').onclick=()=>{user.trained.cedok=1;save();startTrip(0)}
}
function endTrain(done){
 const kind=trip.train,first=done&&!user.trained[kind];trip=null;stick=look=null;tripOn=false;rainSound('');$('trip').classList.remove('scene');$('trip').hidden=true;$('reveal').hidden=true;
 if(done)user.trained[kind]=1;if(first)user.coins+=100;save();mainMenu();if(!done)return;
 const bag=user.trip.bucket.length;sfx('found2');
 show(kind==='cedok'?'Dah pandai cedok!':'Ular pun kalah!',(first?'<p class="purse">'+icon('coin')+'+100</p>':'')+(kind==='cedok'
  ?'<p><b>Buih putih</b> ikan biasa. <b class="r2">Buih ungu</b> pasti Epic. <b class="r3">Buih emas</b> pasti Legendary. Jalan laju dekat buih, ikan lari.</p><p>Kadang-kadang <b>ular sawa</b> datang menjaga ikan Epic. Nak belajar cara curi ikan dia?</p><button id="trainNext" class="gold">Latihan ular</button>'
  :'<p>Ingat tiga warna: <b class="r5">hijau</b> tahan, <b class="r3">kuning</b> lepas, <b class="r4">merah</b> diam. Dalam sawah betul, kalau kena patuk awak hilang 15 saat dan seekor ikan dalam baldi.</p>')
  +'<button id="trainEnd" class="'+(kind==='ular'?'gold':'')+'">'+(bag?'Simpan ikan':'Pergi ke sawah')+'</button>');
 if($('trainNext'))$('trainNext').onclick=()=>startTrain('ular');$('trainEnd').onclick=tripMenu
}
// A bubble that waits for the player.
function trainBubble(T){
 for(let i=0;i<60&&!T.fish.some(f=>f.kind===0);i++)sawahBubble(T,Math.random,0);
 const f=T.fish.find(f=>f.kind===0);if(f)Object.assign(f,{gas:'',life:999,full:1000,data:wildFish(0,0,Math.random,calmSky),still:true,v:0,turn:1e9})
}
// Answers [where the hand points, text]. A string is a spot on the water: kiri, kanan or bakul.
function trainStep(T){
 if(T.mode==='basket')return ['bakul',T.basket.open?'Dapat!':'Seret jari untuk <u>selak daun</u>'];
 if(T.mode==='show')return [$('goOn'),''];
 if(T.train==='cedok'){
  if(T.mode!=='walk')return [null,'Cedok!'];
  if(T.stage==='jalan'){if(hop(T.x,T.y,...T.from)>.7){T.stage='pusing';T.seenA=T.a;sfx('coin')}return ['kiri','Seret ibu jari di <u>kiri</u> ke atas untuk berjalan']}
  if(T.stage==='pusing'){T.turned+=Math.abs(Math.atan2(sin(T.a-T.seenA),cos(T.a-T.seenA)));T.seenA=T.a;if(T.turned>.8){T.stage='buih';sfx('coin')}return ['kanan','Seret di <u>kanan</u> untuk pusing pandangan']}
  let f=T.fish.find(f=>f.kind===0);if(f&&hop(f.x,f.y,T.x,T.y)>4.5){T.fish=[];f=null}if(!f){trainBubble(T);f=T.fish.find(f=>f.kind===0);if(!f)return [null,'Jalan sikit lagi']}
  const p=spotOf(T),d=hop(f.x,f.y,p.x,p.y),to=Math.atan2(f.y-T.y,f.x-T.x),off=Math.atan2(sin(to-T.a),cos(to-T.a));
  if(d<GRAB)return [$('scoop'),'Bulatan dah kuning! Tekan <u>Sodok</u>'];
  if(T.v>CREEP&&d<1.4)return [null,'<u>Perlahan!</u> Seret sikit je, nanti ikan lari'];
  const near=hop(f.x,f.y,T.x,T.y)<2.4;T.away=Math.abs(off)>(near?T.away?.07:.16:T.away?.25:.5);if(T.away)return ['kanan',near?'Pusing <u>'+(off<0?'kiri':'kanan')+'</u> sikit, letak buih di tengah':'Ada buih di sebelah <u>'+(off<0?'kiri':'kanan')+'</u>. Pusing pandangan'];
  return ['kiri',hop(f.x,f.y,T.x,T.y)<AHEAD-.2?'Dekat sangat. <u>Undur</u> sikit':'Nampak buih? Jalan <u>perlahan</u> sampai bulatan kena buih']
 }
 return snakeCoach(T)
}
// The python, in practice and for a player's first real ones.
function snakeCoach(T){
 const s=T.snake;
 if(T.train&&T.mode==='walk'&&!s){T.wait3=(T.wait3||0)+1;T.fish=[];if(T.wait3>5){T.wait3=0;if(callSnake(T,Math.random,1)){const q=T.snake;q.stay=1e9;q.prize.life=q.prize.full=1e9;q.prize.data=wildFish(0,0,Math.random,calmSky)}}return [null,T.bitten?'Tak apa, ini latihan. <u>Cuba lagi</u>':'Diam sekejap. Ada sesuatu datang...']}
 if(!s)return null;
 if(T.mode==='scene')return T.train?[null,'']:null;
 if(T.mode==='bite'){T.bitten=true;return [null,'Aduh! Lain kali <u>lepas</u> bila keluar mata kuning']}
 if(T.mode!=='walk')return [null,'Cepat, angkat!'];
 if(s.phase!=='circle')return [null,'Tunggu dia masuk'];
 if(s.gaze==='warn'){if(T.train&&!s.slow){s.slow=true;s.wait*=1.7}return [null,'Mata <u>kuning</u>: angkat semua jari!']}
 s.slow=false;if(s.gaze==='look')return [null,'Mata <u>merah</u>: diam, jangan sentuh apa-apa'];
 if(guarded(T))return T.held?[null,'Bagus, terus tahan...']:[$('scoop'),'Dia tak pandang. <u>Tahan</u> butang ini, jangan lepas'];
 const d=hop(s.cx,s.cy,T.x,T.y),to=Math.atan2(s.cy-T.y,s.cx-T.x),off=Math.atan2(sin(to-T.a),cos(to-T.a));
 T.away=Math.abs(off)>(d<2.4?T.away?.07:.16:T.away?.25:.5);if(T.away)return ['kanan','Pusing <u>'+(off<0?'kiri':'kanan')+'</u> sampai buih ungu di tengah'];
 return ['kiri',d<AHEAD-.2?'Dekat sangat. <u>Undur</u> sikit':'Ular jaga buih ungu. Jalan <u>perlahan</u> ke situ']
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
