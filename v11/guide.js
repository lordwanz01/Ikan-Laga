// Tutorial for new players. user.tut is the step; DONE means finished. Each step looks at what is on the screen
// and points a hand at the next press, so it can be left and taken up again anywhere.
const DONE=9,STEPS=5;
user.tut??=user.owned.length?DONE:0;
const learning=()=>user.tut<DONE;
// What opens when: main menu button and the step it needs.
const opens={0:0,7:4,5:5,2:DONE,6:DONE,4:DONE,3:DONE,1:DONE},grown=()=>user.brood||user.owned.some(id=>!growOf(id));
const shutTile=i=>user.tut<opens[i]?'Terbuka selepas langkah ini':i===1&&!grown()?'Terbuka bila ikan pertama awak dewasa':'';
const shutId=id=>['album','look','bag','balance','limited'].includes(id)&&learning();
$('board').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const why=b.dataset.tile?shutTile(+b.dataset.tile):shutId(b.id)?'Terbuka selepas langkah ini':'';
 if(why){e.stopPropagation();e.preventDefault();sfx('no');notify(why)}
},true);
const bar3=document.createElement('div');bar3.id='coach';const hand=document.createElement('i');hand.className='hand';hand.textContent='👆';let pointed=null,greeted=false;
const inn=s=>$('inside').querySelector(s),tileOf=i=>$('tiles').querySelector('[data-tile="'+i+'"]');
function unpoint(){pointed?.classList.remove('pointed','still');pointed=null;hand.remove()}
function pointAt(el){
 if(el&&el.move!==undefined&&!el.nodeType){if(hand.parentElement!==$('farm')){unpoint();pointed=$('farm');pointed.append(hand)}hand.className='hand at-free '+el.move;hand.style.left=el.x+'%';hand.style.top=el.y+'%';return}hand.style.left=hand.style.top='';
 if(typeof el==='string'){const at='hand at-'+el;if(pointed===$('trip')&&hand.className===at&&hand.parentElement)return;unpoint();hand.className=at;pointed=$('trip');pointed.append(hand);return}hand.className='hand';
 if(el===pointed&&(!el||hand.parentElement===el))return;unpoint();if(!el)return;
 pointed=el;el.classList.add('pointed');if(el!==$('farm')&&getComputedStyle(el).position==='static')el.classList.add('still');
 el.append(hand);if(panel.contains(el)&&el!==$('close'))el.scrollIntoView({block:'nearest'})
}
function say3(text,mark=user.tut&&learning()?user.tut+'/'+STEPS:''){
 if(!text)return bar3.remove();
 const home=tripOn?$('trip'):farmOn?$('farm'):arenaOn?$('arena'):panel.open?panel:$('board');
 if(bar3.parentElement!==home||panel.open&&bar3.nextSibling!==$('inside'))home===panel?panel.insertBefore(bar3,$('inside')):home.append(bar3);
 const full=(mark?'<b>'+mark+'</b>':'')+text;if(bar3.dataset.t!==full){bar3.dataset.t=full;bar3.innerHTML=full}
}
function nextTut(n){
 user.tut=n;user.tutN=0;const r=user.owned.length&&record(user.fish);
 if(r){r.food=Math.max(40,Math.min(r.food,75));r.health=Math.max(r.health,70)}
 if(n===3)user.items.vitamin=Math.max(1,user.items.vitamin);
 save();if(n>1)sfx('found2')
}
window.coachEat=k=>{if(user.tut===1||user.tut===2&&k==='jentik')user.tutN=(user.tutN||0)+1};
const toCare=text=>!panel.open?[tileOf(0),text]:null,shut3=[()=>$('close'),'Tutup ini dahulu'];
const plan={
 0(){
  if(user.owned.length){nextTut(1);return}
  if(!panel.open){if(!greeted){greeted=true;starterView()}return [$('pet'),'Tekan sini untuk ambil ikan pertama']}
  return inn('#confirm')?[inn('#confirm'),'Ini ikan pertama awak!']:shut3
 },
 1(){
  const fed=(user.tutN||0)>=5;
  if(farmOn)return fed?[$('farmBack'),'Bagus, dia suka! Tekan <u>Siap</u>']:[$('farm'),'Tekan air untuk tabur makanan. Lagi <u>'+(5-(user.tutN||0))+'</u>'];
  if(fed){nextTut(2);return}
  return toCare('Dia lapar. Tekan <u>Penjagaan Ikan</u>')||(inn('#todoGo')?[inn('#todoGo'),'Tekan <u>Beri makan</u>']:shut3)
 },
 2(){
  const n=user.tutN||0,have=foodLeft('jentik'),fed=n&&(n>=3||!have);
  if(farmOn&&farm?.kind==='tank'){
   const inWater=farm.items.some(o=>o.k==='jentik');if(farmFood!=='jentik'&&have){farmFood='jentik';tray()}
   if(!fed||inWater&&n<3)return [$('farm'),have?'Sekarang tabur <u>jentik-jentik</u> dalam air':'Tunggu dia makan'];
   return [$('farmBack'),'Tengok, dia membesar! Tekan <u>Siap</u>']
  }
  if(farmOn)return [null,'Bila jentik naik ke atas, <u>tekan dia</u>. Dapat '+(farm?.got||0)];
  if(fed){nextTut(3);return}
  if(!have&&wildStock('jentik')<3)user.wild={};
  return toCare('Makanan hidup buat dia cepat besar. Tekan <u>Penjagaan Ikan</u>')||(have?inn('#toFeed')?[inn('#toFeed'),'Dapat! Sekarang beri dia makan']:inn('#feed')&&[inn('#feed'),'Beri jentik-jentik tadi']:
   inn('#wildFood')?[inn('#wildFood'),'Makanan hidup buat dia cepat besar. Tekan <u>Cari makanan</u>']:inn('[data-yard="jentik"]')?[inn('[data-yard="jentik"]'),'Pilih <u>Tempayan</u>']:inn('#toYard')&&[inn('#toYard'),'Tak apa, cuba sekali lagi'])||shut3
 },
 3(){
  if(!growOf(user.fish)||growOf(user.fish).size>=MID&&!user.items.vitamin){nextTut(4);return}
  return farmOn?[$('farmBack'),'Tekan <u>Siap</u>']:toCare('Vitamin buat dia terus membesar. Tekan <u>Penjagaan Ikan</u>')||(inn('#vitamin')?[inn('#vitamin'),'Vitamin buat dia terus membesar. Tekan <u>Vitamin</u>']:shut3)
 },
 4(){
  if(arenaOn){
   return [null,'Sedia...']
  }
  if(user.arena.wins>0){nextTut(5);return}
  if(!panel.open)return [tileOf(7),'Dia dah cukup besar! Tekan <u>Laga Ikan</u>'];
  return inn('[data-rung="0"]:enabled')?[inn('[data-rung="0"]'),'Pilih lawan pertama']:inn('#arenaCare')?(nextTut(4),shut3):inn('#again')&&$('heading').textContent!=='Pakej Limited'?[inn('#again'),'Tak apa, cuba sekali lagi']:shut3
 },
 5(){
  // With a login the server keeps the daily gift and user.day never changes: nobody may wait here for it.
  const one=user.claimed.includes(1),gift=NET&&me?!giftReady():user.day===today();
  if(one&&gift){finishTut();return}
  if(!panel.open)return [tileOf(5),'Awak ada hadiah! Tekan <u>Misi & Ganjaran</u>'];
  return !gift&&inn('#free')?[inn('#free'),'Hadiah percuma setiap hari']:!one&&inn('[data-goal="1"]')?[inn('[data-goal="1"]'),'Ambil ganjaran misi']:shut3
 }
};
function finishTut(){
 user.trained.jaga=1;nextTut(DONE);say3('');unpoint();if(guestNow()){sfx('found4');return gateView()}doneView()
}
function doneView(){
 sfx('found4');
 show('Awak dah pandai!','<div class="unlocked">'+[['coin','Kedai','Anak ikan baru setiap hari'],['chest','Eksplorasi','Cari ikan liar di Sawah Padi'],['album','Koleksi','Kumpul '+catalog.length+' jenis ikan'],['bowl','Beg Barang','Semua barang awak']].map(([i,a,b])=>'<div>'+icon(i)+'<b>'+a+'</b><small>'+b+'</small></div>').join('')+'</div><p class="lucky">Trip pertama ke sawah <b class="r2">pasti ada ikan EPIC</b>!</p><p>Semua ini baru dibuka. Ikan awak <b>terus membesar</b> walaupun game ditutup. Bila dia dewasa, baru nampak dia ikan apa. Bila tak pasti, tekan butang emas <b>Seterusnya</b>.</p><button id="tutGo" class="gold">Cari ikan di sawah sekarang!</button><button id="tutEnd">Nanti dulu</button>');
 $('tutEnd').onclick=()=>panel.close();$('tutGo').onclick=()=>user.trained.cedok?tripMenu():trainAsk()
}
function coach(){
 for(const b of $('tiles').children)b.classList.toggle('shut',!!shutTile(+b.dataset.tile));
 for(const id of ['album','look','bag'])$(id).classList.toggle('shut',shutId(id));
 app.classList.toggle('learning',learning());
 if(tripOn&&trip&&!panel.open&&(trip.train||trip.snake&&!user.trained.ular)){const s=trip.train?trainStep(trip):snakeCoach(trip);app.classList.toggle('training',!!s);say3(s?.[1]||'',trip.train?'Latihan':'Ular');pointAt(s?.[0]||null);return}
 if(farmOn&&farm?.kind==='spawn'&&farm.learn){const s=spawnCoach(farm);app.classList.add('training','low3');say3(s[1],'Pertama kali');pointAt(s[0]);return}
 app.classList.remove('training','low3');
 if(arenaOn&&duel?.learn&&!panel.open){const s=learnTell(duel);say3(s[1],'Latihan '+(duel.learn.n+1)+'/'+lesson.length);pointAt(s[0]);return}
 if(!learning()||opening||$('naming').open||needName()||tripOn||!$('turn').hidden||$('hub').hidden&&!farmOn&&!arenaOn&&!panel.open||typeof choice!=='undefined'&&choice){say3('');unpoint();return}
 const s=plan[user.tut]?.();if(!s)return;
 const el=typeof s[0]==='function'?s[0]():s[0];say3(s[1]);pointAt(el)
}
setInterval(coach,200);
// Skip it from the settings.
{const open=$('prefs').onclick;$('prefs').onclick=()=>{open();if(!learning())return;const b=document.createElement('button');b.id='skipTut';b.textContent='Langkau tutorial';b.onclick=()=>{if(!user.owned.length)viewFish(adoptFry());nextTut(DONE);panel.close();coach();if(mustLogin())gateView()};$('inside').append(b)}}
