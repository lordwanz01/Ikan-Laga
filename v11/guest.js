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
