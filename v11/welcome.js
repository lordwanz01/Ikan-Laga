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
 i.value='';tell2(nameWhy);nameWhy='';d.showModal();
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
// Installing goes through Chrome's own menu: an app installed with a button inside the full-screen game would not open on the owner's phone.
let wasApp=false;
try{if(new URLSearchParams(location.search).has('app'))sessionStorage.setItem('ikan-app','1');wasApp=!!sessionStorage.getItem('ikan-app')}catch{}
const inApp=()=>wasApp||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,canKeep=()=>!!document.querySelector('link[rel=manifest]')&&!inApp()&&matchMedia('(pointer:coarse)').matches;
addEventListener('beforeinstallprompt',e=>e.preventDefault());
addEventListener('appinstalled',()=>{show('Siap dipasang!','<div class="keep"><img alt="" src="app/icon-192.png"><div><b>Tutup tab ini dahulu</b><p>Kemudian tekan ikon Ikan Laga di skrin telefon, sekali sahaja.</p></div></div><button id="keepOk" class="gold">Faham</button>');$('keepOk').onclick=()=>{stayThin=false;panel.close()}});
function keepView(){
 const ua=navigator.userAgent,apple=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,other=/FBAN|FBAV|Instagram|musical_ly|TikTok|; wv\)/i.test(ua);
 const steps=other?['Tekan menu <b>tiga titik</b> di bucu atas','Pilih <b>Buka dalam '+(apple?'Safari':'Chrome')+'</b>','Lepas tu tekan <b>Simpan di telefon</b> sekali lagi']
  :apple?['Tekan butang <b>Kongsi</b> <svg viewBox="0 0 24 24"><path d="M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2"/></svg> dalam Safari','Pilih <b>Tambah ke Skrin Utama</b> <small>Add to Home Screen</small>','Tekan <b>Tambah</b> <small>Add</small>']
  :['Tekan <b>tiga titik ⋮</b> di bucu atas Chrome','Pilih <b>Tambah pada skrin utama</b> atau <b>Pasang apl</b> <small>Add to Home screen / Install app</small>','Tekan <b>Pasang</b> <small>Install</small> dan tunggu sampai siap','Tutup tab ini, kemudian tekan ikon <b>Ikan Laga</b>'];
 show('Simpan di telefon','<div class="keep"><img alt="" src="app/icon-192.png"><div><b>Main macam app biasa</b><p>Tekan ikon, terus masuk game dengan skrin penuh.</p></div></div>'
  +(document.fullscreenElement&&!other?'<button id="keepBars" class="gold">Mula: tunjuk menu Chrome</button>':'')
  +'<ol id="keepSteps" class="keepSteps">'+steps.map(s=>'<li><span>'+s+'</span></li>').join('')+'</ol>'
  +'<button id="keepNo">Nanti</button>'+(apple&&!me?'<p class="fine">Masuk dengan Google dahulu, supaya ikan awak ada juga dalam app.</p>':'<p class="fine">Boleh pasang bila-bila masa: tekan gear, Simpan di telefon.</p>'));
 $('keepNo').onclick=()=>{stayThin=false;panel.close()};
 if($('keepBars'))$('keepBars').onclick=()=>{stayThin=true;try{screen.orientation?.unlock?.()}catch{}document.exitFullscreen().catch(()=>{});$('keepBars').remove()};
}
{const open=$('prefs').onclick;$('prefs').onclick=()=>{open();if(!canKeep())return;const b=document.createElement('button');b.id='keepIt';b.className='gold';b.textContent='Simpan di telefon';b.onclick=keepView;$('inside').append(b)}}

// The name first; the app is offered once, to players who know the game and are doing nothing else.
const idle=()=>!opening&&$('turn').hidden&&!$('hub').hidden&&!panel.open&&!tripOn&&!arenaOn&&!farmOn&&!choice&&!$('typing').open&&!$('widen').open&&!$('naming').open&&!cloud.startsWith('Menyambung');
setInterval(()=>{
 if(document.hidden||!idle())return;
 if(noName())return askName();
 if(user.tut>=DONE&&!user.trained.pasang&&canKeep()){user.trained.pasang=1;save();keepView()}
},700);
