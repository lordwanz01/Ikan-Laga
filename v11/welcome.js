// Two things around the game: the player's own name, asked before anything else, and keeping the game on the phone as an app.

// ---- Name ----
let nameWhy='',naming=null;
const noName=()=>plainPlayer.test(user.name),NAME_OK=/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u;
const nameIdeas=[['Tauke','Pendekar','Abang','Raja','Jaguh','Kapten','Wak','Pak'],['Sawah','Paya','Lumpur','Halfmoon','Plakat','Jentik','Parit','Sirip']];
const nameIdea=()=>nameIdeas.map(l=>l[Math.floor(Math.random()*l.length)]).join(' ')+' '+Math.floor(10+Math.random()*90);
// Asks until there is one. then() runs once the name is kept, here and on the server.
function askName(then){
 const d=$('naming'),i=$('nameBox'),tell2=t=>{$('nameNote').textContent=t;$('nameNote').classList.toggle('bad',!!t)};
 naming=then||naming;if(d.open)return;
 i.value='';tell2(nameWhy);nameWhy='';d.showModal();sideKeys(d,i,'Guna nama');
 $('nameIdea').onclick=()=>{i.value=nameIdea();tell2('')};
 $('nameForm').onsubmit=async e=>{
  e.preventDefault();const v=i.value.trim().replace(/\s+/g,' ');
  if(v.length<2||v.length>18)return tell2('Nama 2 hingga 18 huruf.');
  if(!NAME_OK.test(v))return tell2('Guna huruf dan nombor sahaja.');
  if(plainPlayer.test(v))return tell2('Pilih nama awak sendiri.');
  if(me){
   $('nameOk').disabled=true;let r;try{r=await call('rename',{p_name:v})}catch{r={error:'Tiada sambungan. Cuba lagi.'}}
   $('nameOk').disabled=false;if(r.error)return tell2(r.error);me.name=user.name=r.name
  }else user.name=v;
  save();d.close();sfx('found2');notify('Selamat datang, '+user.name+'!');const f=naming;naming=null;f?.()
 }
}
$('naming').addEventListener('cancel',e=>e.preventDefault());

// ---- On the phone ----
// One press installs. The full screen and the turned screen are let go first: an app installed from inside them would not open on the owner's phone.
// Chrome's own menu is the other way, for browsers that offer no button and for whoever's icon does not open.
let installer=null,wasApp=false;
try{if(new URLSearchParams(location.search).has('app'))sessionStorage.setItem('ikan-app','1');wasApp=!!sessionStorage.getItem('ikan-app')}catch{}
const inApp=()=>wasApp||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,canKeep=()=>!!document.querySelector('link[rel=manifest]')&&!inApp()&&matchMedia('(pointer:coarse)').matches;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;if($('keepSteps')&&!$('keepSteps').dataset.menu)keepView()});
addEventListener('appinstalled',()=>{installer=null;show('Siap dipasang!','<div class="keep"><img alt="" src="app/icon-192.png"><div><b>Tutup tab ini dahulu</b><p>Kemudian tekan ikon Ikan Laga di skrin telefon, sekali sahaja.</p></div></div><button id="keepOk" class="gold">Faham</button>');$('keepOk').onclick=()=>{stayThin=false;panel.close()}});
async function letGo(){stayThin=true;try{screen.orientation?.unlock?.()}catch{}if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{})}
async function keepNow(){
 const e=installer;installer=null;$('keepGo').disabled=true;await letGo();
 try{e.prompt();const {outcome}=await e.userChoice;
  if(outcome!=='accepted'){stayThin=false;panel.close();return notify('Boleh pasang nanti di gear')}
  if($('keepGo'))show('Sedang dipasang...','<div class="keep"><img alt="" src="app/icon-192.png"><div><b>Tunggu sekejap</b><p>Jangan tekan ikon lagi. Kami beritahu bila dah siap.</p></div></div>')
 }catch{keepView(true)}
}
function keepView(menu=false){
 const ua=navigator.userAgent,apple=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,other=IN_OTHER.test(ua);
 const steps=other?['Tekan menu <b>tiga titik</b> di bucu atas','Pilih <b>Buka dalam '+(apple?'Safari':'Chrome')+'</b>','Lepas tu tekan <b>Simpan di telefon</b> sekali lagi']
  :apple?['Tekan butang <b>Kongsi</b> <svg viewBox="0 0 24 24"><path d="M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2"/></svg> dalam Safari','Pilih <b>Tambah ke Skrin Utama</b> <small>Add to Home Screen</small>','Tekan <b>Tambah</b> <small>Add</small>','Buka ikon tu dan <b>Masuk dengan Google</b> sekali lagi. Sekali ini sahaja']
  :['Tekan <b>tiga titik ⋮</b> Chrome, di atas atau di bawah skrin','Pilih <b>Tambah pada skrin utama</b> atau <b>Pasang apl</b> <small>Add to Home screen / Install app</small>','Tekan <b>Pasang</b> <small>Install</small> dan tunggu sampai siap','Tutup tab ini, kemudian tekan ikon <b>Ikan Laga</b>'];
 const easy=installer&&!other&&!menu;
 show('Simpan di telefon','<div class="keep"><img alt="" src="app/icon-192.png"><div><b>Main macam app biasa</b><p>Tekan ikon, terus masuk game dengan skrin penuh.'+(apple?' Dalam app, iPhone boleh beritahu awak bila ikan dah dewasa.':'')+'</p></div></div>'
  +(easy?'<button id="keepGo" class="gold">Pasang sekarang</button><button id="keepMenu">Ikon tak boleh buka? Cara lain</button>'
   :(document.fullscreenElement&&!other?'<button id="keepBars" class="gold">Mula: tunjuk menu Chrome</button>':'')+'<ol id="keepSteps" class="keepSteps"'+(menu?' data-menu="1"':'')+'>'+steps.map(s=>'<li><span>'+s+'</span></li>').join('')+'</ol>')
  +'<button id="keepNo">Nanti</button>'+(apple&&!me?'<p class="fine">Masuk dengan Google dahulu, supaya ikan awak ada juga dalam app.</p>':'<p class="fine">Boleh pasang bila-bila masa: tekan gear, Simpan di telefon.</p>'));
 $('keepNo').onclick=()=>{stayThin=false;panel.close()};
 if($('keepBars'))$('keepBars').onclick=()=>{letGo();$('keepBars').remove()};
 if($('keepGo'))$('keepGo').onclick=keepNow;if($('keepMenu'))$('keepMenu').onclick=()=>keepView(true);
}
{const open=$('prefs').onclick;$('prefs').onclick=()=>{open();if(!canKeep())return;const b=document.createElement('button');b.id='keepIt';b.className='gold';b.textContent='Simpan di telefon';b.onclick=()=>keepView();$('inside').append(b)}}

// An iPhone keeps the app's memory apart from Safari's, so a player who already has fish starts empty here until the login.
const firstInApp=()=>{try{return !!NET&&inApp()&&!me&&!user.owned.length&&!localStorage.getItem(AUTH)&&!localStorage.getItem('ikan-hello')}catch{return false}};
function appHello(){
 try{localStorage.setItem('ikan-hello','1')}catch{}
 show('Dah pernah main?','<div class="keep"><img alt="" src="app/icon-192.png"><div><b>Ikan awak tak hilang</b><p>Masuk dengan Google yang sama, dan semua ikan keluar di sini. Sekali ini sahaja.</p></div></div><button id="helloIn" class="gold">Masuk dengan Google</button><button id="helloNew">Saya pemain baru</button>');
 $('helloIn').onclick=login;$('helloNew').onclick=()=>panel.close()
}
// The name first; the app is offered once, to players who know the game and are doing nothing else.
const idle=()=>!opening&&$('turn').hidden&&!$('hub').hidden&&!panel.open&&!tripOn&&!arenaOn&&!farmOn&&!rackOn&&!pvpOn&&!choice&&!$('typing').open&&!$('widen').open&&!$('naming').open&&!cloud.startsWith('Menyambung');
let askedAt=0;
setInterval(()=>{
 if(document.hidden||!idle())return;
 if(firstInApp())return appHello();
 if(needName())return askName();
 // The notices first, and a few quiet minutes before the next question.
 if(pushWaits()){askedAt=Date.now();return pushAsk()}
 if(user.tut>=DONE&&!mustLogin()&&!user.trained.pasang&&canKeep()&&Date.now()-askedAt>240000){askedAt=Date.now();user.trained.pasang=1;save();keepView()}
},700);
