// Guests: a visitor may play the tutorial before the login. After it the fish goes into an account, or the game waits.
const needName=()=>noName()&&!(guestNow()&&learning()); // the name can wait until there is an account

// ---- How far new visitors get: plain counts, once for each phone ----
const STEP_KEY='ikan-langkah',stepSrc=()=>IN_OTHER.test(navigator.userAgent)?'app':'web';
const stepsDone=()=>{try{return JSON.parse(localStorage.getItem(STEP_KEY))||[]}catch{return []}};
function trailStep(k){
 if(!NET||NET.guest)return;const l=stepsDone();if(l.includes(k)||k!=='buka'&&!l.includes('buka'))return;
 try{localStorage.setItem(STEP_KEY,JSON.stringify([...l,k]))}catch{return}
 fetch(NET.url+'/rest/v1/rpc/ikan_step',{method:'POST',keepalive:true,headers:{apikey:NET.key,'Content-Type':'application/json'},body:JSON.stringify({p_step:k,p_src:stepSrc()})}).catch(()=>{})
}
if(guestNow()&&!user.owned.length&&!user.by)trailStep('buka');
try{if(sessionStorage.getItem('bawa')){sessionStorage.removeItem('bawa');trailStep('pindah');setTimeout(()=>notify('Ikan awak ikut sekali! Masuk dengan Google untuk simpan dia'),1200)}}catch{}
// Came over from the title of the same game inside an app.
if(location.search.includes('dari=app')){trailStep('pindah');history.replaceState(null,'',location.pathname)}
setInterval(()=>{
 if(!stepsDone().includes('buka'))return;
 if(!opening)trailStep('main');if(user.owned.length)trailStep('ikan');if(user.tut>1)trailStep('makan');if(user.tut>4)trailStep('laga');if(user.tut>=DONE)trailStep('habis')
},1500);

// ---- The fish travels in the link, from inside TikTok or Facebook to the phone's own browser. Read again, and checked, in index.html ----
function fishLink(){
 const id=user.owned[0],r=user.records?.[id];if(!guestNow()||user.by||!r||user.owned.length>2)return home();
 const g=r.grow||{},n=v=>Math.round(+v||0),l=[1,noName()?'':user.name,user.tut,user.coins,r.look,r.sex==='Jantan'?1:0,r.hpG,r.atkG,n(g.size),n(g.hue),n(r.food),n(r.health),n(r.joy),user.arena.wins,user.items.food,user.items.medicine,user.items.toy,user.items.vitamin,user.day||'',user.trained.laga?1:0,user.claimed.includes(1)?1:0];
 return home()+'?bawa='+btoa(unescape(encodeURIComponent(JSON.stringify(l)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}

// ---- Login not finished ----
// Whoever goes to Google and comes back without an account gets help, once for each try. Counted without names: google = went there, masuk = came back
// with an account, balik = came back without; src "ikon" = the game was opened from its own icon on the phone.
const LOGIN_KEY='ikan-login';
function loginMark(k){
 if(!NET||NET.guest)return;const l=stepsDone();if(l.includes(k))return;
 try{localStorage.setItem(STEP_KEY,JSON.stringify([...l,k]))}catch{return}
 fetch(NET.url+'/rest/v1/rpc/ikan_step',{method:'POST',keepalive:true,headers:{apikey:NET.key,'Content-Type':'application/json'},body:JSON.stringify({p_step:k,p_src:inApp()?'ikon':'web'})}).catch(()=>{})
}
function loginGo(){try{localStorage.setItem(LOGIN_KEY,Date.now())}catch{}loginMark('google')}
function loginEnd(ok=false){let was;try{was=localStorage.getItem(LOGIN_KEY);localStorage.removeItem(LOGIN_KEY)}catch{}if(ok&&was)loginMark('masuk')}
function loginStuck(sure=false){
 let at=0;try{at=+localStorage.getItem(LOGIN_KEY)||0}catch{}
 if(me){loginEnd(true);return}
 if(document.hidden||joining()||!sure&&(!at||Date.now()-at<2500))return;
 // The login was finished in another window of this phone: just join in.
 if(localStorage.getItem(AUTH)){if(!sure&&!cloud)begin();return}
 loginEnd();if(!sure&&Date.now()-at>36e5)return;loginMark('balik');walledAt=Date.now();loginHelp()
}
// report: what to do when the steps did not help either (bug.js). A guest has no account, so an answer could never reach him: the steps come first.
function loginHelp(report){
 walledAt=Date.now();
 const ua=navigator.userAgent,apple=/iPhone|iPad|iPod/.test(ua),has=user.owned.length;let tries=1;try{tries=(+sessionStorage.getItem('ikan-cuba')||0)+1;sessionStorage.setItem('ikan-cuba',tries)}catch{}
 // The way out through the phone's own browser: from an installed icon, from the Google app and other browsers on an iPhone, and for everybody once a second try has failed.
 const other=(apple||/Android/i.test(ua))&&(inApp()||/GSA\/|CriOS|FxiOS|EdgiOS/.test(ua)||tries>1);
 show('Login tak jadi?','<p>'+(has?'<b>Ikan awak masih selamat</b> dalam telefon ini. ':'')+'Ikut langkah ini:</p><ol class="lgHow"><li><i>1</i><span>Tekan <b>Cuba lagi</b></span></li><li><i>2</i><span>Pilih <b>akaun Google</b> awak. Guna email yang sama dengan Play Store atau YouTube</span></li><li><i>3</i><span>Tekan <b>Teruskan</b> (Continue) sampai balik ke game</span></li></ol>'+(other?'<p>Masih tersangkut? Buka game dalam <b>'+(apple?'Safari':'Chrome')+'</b>.</p>':'')+'<button id="lgAgain" class="gold">Cuba lagi</button>'+(other?'<button id="lgOut">'+(apple?'Salin link untuk Safari':'Buka dalam Chrome')+'</button>':'')+'<button id="lgLater">'+(mustLogin()?'Nanti':'Main dulu')+'</button><p class="fine">Google minta kata laluan dan awak lupa? Tekan Back, kemudian pilih atau tambah akaun lain.</p>');
 $('lgAgain').onclick=login;$('lgLater').onclick=()=>panel.close();if(report){const e=document.createElement('button');e.textContent='Masih tak boleh, lapor';e.onclick=report;$('lgLater').after(e)}
 if($('lgOut'))$('lgOut').onclick=async()=>{if(!apple)return openChrome(fishLink());try{await navigator.clipboard.writeText(fishLink());$('lgOut').textContent='Disalin ✓ Tampal dalam Safari'}catch{outside()}}
}
addEventListener('pageshow',()=>setTimeout(()=>loginStuck(),700));document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>loginStuck(),700)});

// ---- The end of the trial ----
let walledAt=0;
function gateView(){
 walledAt=Date.now();user.greet=1;user.news=NEWS;save();
 const id=user.fish,has=user.owned.length&&record(id);
 show('Simpan ikan awak!','<div class="wallBox">'+(has?'<figure><img alt="" src="'+fishImg(id)+'"><figcaption>Dah menang laga pertama!</figcaption></figure>':'')+'<div><p class="lucky">Masuk sekarang, dan trip pertama ke sawah <b class="r2">pasti ada ikan EPIC</b>!</p><ul><li>'+icon('tick')+'Ikan tak hilang bila tukar telefon</li><li>'+icon('tick')+'Buka Kedai, Sawah Padi, Farm dan Pembiakan</li><li>'+icon('tick')+'Lawan pemain lain di Arena</li></ul></div></div><button id="wallGo" class="gold">Masuk dengan Google</button><p class="fine">Percuma. Email awak tidak ditunjuk kepada sesiapa.</p>');
 $('wallGo').onclick=login
}
// After the trial every button of the main menu asks for the login.
$('board').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!mustLogin()||['google','prefs','full'].includes(b.id))return;
 e.stopImmediatePropagation();e.preventDefault();gateView()
},true);
setInterval(()=>{
 if(document.hidden||opening||!idle())return;
 if(mustLogin()){if(Date.now()-walledAt>40000)gateView();return}
 try{if(me&&sessionStorage.getItem('kembali')){sessionStorage.removeItem('kembali');notify('Selamat kembali! Ini ikan dalam akaun awak')}}catch{}
 // The first look around after the login.
 if(user.greet&&giftSafe()&&!noName()&&!learning()){delete user.greet;save();doneView()}
},800);
badge();
