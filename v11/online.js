// Online: Google login, cloud saves, global chat and announcements. The game works the same without it.
// The server is the ikan_ part of a shared Supabase project (server/ikan.sql). Only its public key is here; every rule is checked there.
// It runs on the live site only (or when IKAN_TEST is set by a test).
const NET=window.IKAN_TEST||(/^(lordwanz01\.github\.io|ikan-?laga[a-z0-9-]*\.(pages|[a-z0-9-]+\.workers)\.dev)$/.test(location.hostname)?{url:'https://mlpqzcunxegueugcydkx.supabase.co',key:'sb_publishable_QQgxDf7-qxps9HdmOK9ZSg_BJmzKQYR'}:null);
const AUTH='ikanlaga.auth',META='ikan-online',PUSH=60000;
let me=null,sb=null,feed=[],lastId=-1,onlineNow=0,unread=0,cloud='',choice=null,shut=false;
const meta=()=>{try{return JSON.parse(localStorage.getItem(META))||{}}catch{return {}}},setMeta=o=>{try{localStorage.setItem(META,JSON.stringify({...meta(),...o}))}catch{}};

// ---- Calls ----
async function token(){return sb?(await sb.auth.getSession()).data.session?.access_token:null}
let renewed=0;
// What the menu waits for never hangs on a dead connection: these give up after 12 seconds and are asked again.
const QUICK=new Set(['hello','support_info','kail_now']),soon=fn=>QUICK.has(fn)&&window.AbortSignal?.timeout?{signal:AbortSignal.timeout(12000)}:{};
async function call(fn,args={},keep=false,again=true){
 const t=await token(),r=await fetch(NET.url+'/rest/v1/rpc/ikan_'+fn,{method:'POST',keepalive:keep,...soon(fn),headers:{apikey:NET.key,'Content-Type':'application/json',...t?{Authorization:'Bearer '+t}:{}},body:JSON.stringify(args)});
 // A phone whose clock is slow takes an old login for a good one. The server's word counts: renew it, at most once in half a minute, and ask again.
 if(r.status===401&&t&&again&&!keep&&Date.now()-renewed>30000){renewed=Date.now();const {data,error}=await sb.auth.refreshSession();if(!error&&data.session&&data.session.access_token!==t)return call(fn,args,keep,false)}
 const d=await r.json().catch(()=>null);if(!r.ok)throw new Error(d?.code==='P0001'?d.message:'Server tidak dapat dihubungi.');return d
}
const ask=async(fn,args)=>{try{const d=await call(fn,args);if(d?.error){notify(d.error);return null}return d||{}}catch(e){notify(navigator.onLine===false?'Tiada internet.':e.message);return null}};

// ---- Login ----
function library(){return window.supabase?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/supabase-js-2.120.1.umd.js';s.onload=ok;s.onerror=no;document.head.append(s)})}
async function client(){await library();return sb??=window.supabase.createClient(NET.url,NET.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce',storageKey:AUTH}})}
const home=()=>location.origin+location.pathname;
// Google refuses a login inside TikTok, Facebook and the like: the game has to be opened in the phone's own browser first.
const IN_OTHER=/FBAN|FBAV|FB_IAB|Instagram|musical_ly|TikTok|BytedanceWebview|trill|Snapchat|Barcelona|Line\/|; wv\)/i;
const openChrome=u=>{location.href='intent://'+u.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;end'};
// A visitor inside such an app (Android), new or halfway through the tutorial, is offered Chrome on the title already: of those who finished the tutorial inside
// the app, about three in four never came over for the login. iPhones have no link that opens Safari, so they play first as before.
const atDoor=()=>IN_OTHER.test(navigator.userAgent)&&/Android/i.test(navigator.userAgent)&&guestNow()&&opening&&!mustLogin()&&user.owned.length<3&&!user.by;let tried=false;
function outside(){
 trailStep('keluar');
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent),name=apple?'Safari':'Chrome';
 show('Buka dalam '+name,'<p>Google tak benarkan login dari dalam aplikasi ini. Buka game dalam <b>'+name+'</b> dulu, sekali sahaja.'+(user.owned.length?' <b>Ikan awak ikut sekali.</b>':'')+'</p>'+(apple?'':'<button id="outGo" class="gold">Buka dalam Chrome</button>')+'<button id="outCopy" class="'+(apple?'gold':'')+'">Salin link</button><p>'+(apple?'Salin link, buka Safari, kemudian tampal di atas.':'Kalau tak terbuka: tekan <b>tiga titik</b> di atas dan pilih <b>Buka dalam pelayar</b>, atau salin link dan tampal dalam Chrome.')+'</p>');
 if($('outGo'))$('outGo').onclick=()=>{openChrome(fishLink())};
 $('outCopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(fishLink());ok=true}catch{const i=document.createElement('input');i.value=fishLink();$('inside').append(i);i.select();try{ok=document.execCommand('copy')}catch{}i.remove()}$('outCopy').textContent=ok?'Disalin ✓':fishLink()}
}
// Without an account only the tutorial can be played (guest.js). A phone that has logged in before may play while the server cannot be reached.
// GUESTS=false brings the old rule back: login first.
const GUESTS=true,guestNow=()=>!!NET&&!NET.guest&&!me&&!localStorage.getItem(AUTH),mustLogin=()=>guestNow()&&(!GUESTS||!!user.by||!learning()),joining=()=>!me&&cloud.startsWith('Menyambung')&&location.search.includes('code=');
async function login(){
 if(IN_OTHER.test(navigator.userAgent))return outside();
 try{save();await client();loginGo();const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:home(),queryParams:{prompt:'select_account'}}});if(error)throw error}catch{loginEnd();notify('Login tidak dapat dibuka. Semak internet.')}
}
// The progress belongs to the account, so it leaves the phone with it. Never before it is safely online.
async function logout(){
 while(pushing)await new Promise(r=>setTimeout(r,100));
 await push();if(meta().dirty&&!choice)return notify('Progres belum naik. Semak internet dan cuba lagi.');
 try{await sb.auth.signOut({scope:'local'})}catch{}
 window.saveOff=true;localStorage.removeItem(saveKey);localStorage.removeItem(META);location.replace(home())
}
const blank=()=>({name:user.name,coins:START,owned:[],fish:0,claimed:[],ids:BRED,rv:1,by:me?.uid,wipe:user.wipe});
function restart(data){window.saveOff=true;if(data)localStorage.setItem(saveKey,JSON.stringify(data));else localStorage.removeItem(saveKey);location.replace(home())}
let begun=0;
async function begin(){
 const q=new URLSearchParams(location.search),back=q.has('code')||q.has('error');
 if(!back&&!localStorage.getItem(AUTH))return;
 cloud='Menyambung...';badge();
 try{await client();const {data:{session}}=await sb.auth.getSession();if(back)history.replaceState(null,'',home());
  if(!session){cloud='';badge();if(back)window.loginStuck?.(true);return}
  window.loginEnd?.(true);
  await hello(session.user.id)
 }catch(e){cloud='Tidak bersambung. Progres disimpan dalam telefon dahulu.';setTimeout(()=>{if(!me)begin()},[3000,8000,15000][begun++]||30000)}
 badge()
}
// The first Back stays in the game. Behind it lies Google's page, and choosing an account there again fails and lands on the other game of this project.
let guard=false;
addEventListener('pointerdown',()=>{if(guard||location.search.includes('code='))return;guard=true;history.pushState({game:1},'')},true);
addEventListener('popstate',()=>{if(!guard)return;guard=false;if(panel.open)panel.close();else notify('Tekan Back sekali lagi untuk keluar')});
async function hello(uid){
 const d=await call('hello'),m=meta();me={uid,name:d.name,tag:d.tag,admin:d.admin,banned:d.banned,rev:d.rev};
 if(me.admin){const s=document.createElement('script');s.src='owner.js?v=390';document.head.append(s)}
 // Another account's progress never moves into this one.
 if(user.by&&user.by!==uid){if(d.data)return pull(d);setMeta({uid,rev:0,dirty:false,sent:[]});return restart()}
 // The owner's reset on the server wins over whatever this phone holds.
 if(user.by===uid&&d.data?.wipe&&d.data.wipe!==user.wipe)return pull(d);
 const own=user.owned.length>0;
 if(!d.data){trailStep('login');setTimeout(()=>tell(0,0,'baru'),1500)}
 if(!d.data){if(own)setMeta({uid,rev:0,dirty:true});else setMeta({uid,rev:0,dirty:false})}
 else if(m.uid===uid&&m.rev===d.rev);
 // Our own save arrived although the answer got lost: this phone is still the newest.
 else if(m.uid===uid&&m.sent?.includes(d.data.sid))setMeta({rev:d.rev,dirty:true});
 else if(!own||m.uid===uid&&!m.dirty)return pull(d);
 // A trial fish never puts an account's game at risk: whichever of the two got further is kept, without asking.
 else if(!user.by&&user.owned.length<3){const far=o=>(o.tut??DONE)*100+(o.owned?.length||0);if(far(d.data)>=far(user)){try{sessionStorage.setItem('kembali','1')}catch{}return pull(d)}setMeta({uid,rev:d.rev,dirty:true})}
 else{choice=d;cloud='Pilih progres dahulu.';if(!opening)choose2();return}
 user.by=uid;await nameSync(d);cloud='Progres disimpan online.';await push();window.onHello?.()
}
async function nameSync(d){
 if(!d.named&&!noName()){try{const r=await call('rename',{p_name:user.name});if(r.name)me.name=r.name;else nameWhy=r.error||''}catch{}}
 if(user.name!==me.name){user.name=me.name;save()}
}

// ---- Saves ----
let pushing=false,pushed=0;
window.onSaved=()=>{if(me&&!choice)setMeta({dirty:true})};
async function push(keep=false){
 const m=meta();if(!me||choice||pushing||window.saveOff||!m.dirty||m.uid!==me.uid)return;
 const sid=Math.random().toString(36).slice(2),sent=[...m.sent||[],sid].slice(-8);let again=false;
 pushing=true;pushed=Date.now();setMeta({dirty:false,sent});
 try{
  const body={p_data:{...user,by:me.uid,sid},p_rev:m.rev},d=await call('save',body,keep&&JSON.stringify(user).length<50000);
  if(d.conflict&&sent.includes(d.data.sid)){setMeta({rev:d.rev,dirty:true});again=!keep}
  else if(d.conflict&&d.data.wipe&&d.data.wipe!==user.wipe)return pull(d);
  else if(d.conflict){choice=d;setMeta({dirty:true});cloud='Pilih progres dahulu.';if(!opening&&!panel.open)choose2()}
  else{setMeta({rev:d.rev});cloud='Progres disimpan online.'}
 }catch{setMeta({dirty:true});cloud='Tidak bersambung. Progres disimpan dalam telefon dahulu.'}
 pushing=false;if(again)await push()
}
// The same game in a tab left behind must not save over this one: it stops, and starts afresh when it is looked at again.
let behind=false;
addEventListener('storage',e=>{if(document.hidden&&(e.key===saveKey||e.key===null)){behind=true;window.saveOff=true}});
// Take the save from the server and start again with it.
function pull(d){window.saveOff=true;localStorage.setItem(saveKey,JSON.stringify(d.data));setMeta({uid:me.uid,rev:d.rev,dirty:false});location.replace(home())}
// The day the last fish of a save came tells which of two saves was played last; clocks of saving do not, since opening the game already saves.
const lastFish=o=>Math.max(0,...Object.values(o.records||{}).map(r=>+r?.born||0).filter(t=>t<Date.now()+36e5));
const dayOf=t=>t?new Date(t).toLocaleString('ms-MY',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'belum ada';
const tally=o=>'<b>'+o.owned.length+' ikan</b><small>'+(+o.coins||0).toLocaleString('en-US')+' syiling<br>Ikan terakhir: '+dayOf(lastFish(o))+'</small>';
// Two saves and no answer yet: nothing goes to the server until the player chooses, so the question comes back every three minutes (v377).
function choose2(){
 const d=choice;if(!d)return;d.told=Date.now();const a=lastFish(user),b=lastFish(d.data),best=a===b?'':a>b?'useHere':'useCloud',tag=k=>best===k?'<em class="newest">PALING BARU</em>':'';
 show('Pilih progres awak','<p><b>Progres awak belum disimpan online!</b> Ada dua progres. Pilih satu, yang satu lagi akan digantikan.</p><div class="two"><article>'+tag('useHere')+icon('album')+'Telefon ini'+tally(user)+'<button id="useHere"'+(best==='useHere'?' class="gold"':'')+'>Guna ini</button></article><article>'+tag('useCloud')+icon('chest')+'Akaun Google'+tally(d.data)+'<button id="useCloud"'+(best==='useCloud'?' class="gold"':'')+'>Guna ini</button></article></div>');
 const ask2=(k,go)=>{$(k).onclick=()=>{if(best&&best!==k&&!$(k).dataset.sure){$(k).dataset.sure=1;$(k).textContent='Ini yang LAMA. Tekan lagi kalau pasti';sfx('no');return}go()}};
 ask2('useCloud',()=>{try{localStorage.setItem('ikan-laga-ganti',JSON.stringify(user))}catch{}pull(d)});
 ask2('useHere',async()=>{choice=null;if(d.data.wipe)user.wipe=d.data.wipe;setMeta({uid:me.uid,rev:d.rev,dirty:true});panel.close();await nameSync({named:true});await push();notify(cloud)})
}
document.addEventListener('visibilitychange',()=>{if(behind){if(!document.hidden)location.reload();return}if(document.hidden)push(true);else if(NET)poll()});

// ---- Profile ----
window.cloudView=()=>{
 const e=$('cloud');if(!NET){e.innerHTML='<p>Progres disimpan dalam pelayar ini sahaja.</p>';freshButton();return}
 e.innerHTML=me?'<p>'+icon('tick')+cloud+' Email awak tidak ditunjuk kepada sesiapa.</p>'+(choice?'<button id="pick" class="gold">Pilih progres</button>':'')+'<button id="logout">Log keluar</button>':'<p>'+(cloud||'Masuk dengan Google supaya ikan tak hilang bila tukar telefon, dan boleh berbual.')+'</p><button id="login" class="gold">Masuk dengan Google</button>';
 freshButton();
 if(me){$('logout').onclick=logout;if(choice)$('pick').onclick=choose2}else $('login').onclick=login
};
// Start over, after a second press.
function freshButton(){
 const b=document.createElement('button');b.id='fresh';b.textContent='Mula dari awal';$('cloud').append(b);
 b.onclick=()=>{
  show('Mula dari awal?','<p><b>Semua '+user.owned.length+' ikan dan '+user.coins.toLocaleString('en-US')+' syiling akan hilang'+(me?', dalam telefon dan akaun Google ini':'')+'.</b> Tidak boleh undur.</p><button id="freshNo" class="gold">Batal</button><button id="freshYes">Ya, padam dan mula semula</button>');
  $('freshNo').onclick=()=>panel.close();$('freshYes').onclick=()=>{if(me)setMeta({dirty:true});restart(blank())}
 }
}
window.renameMe=async name=>{
 if(!me){user.name=name;save();panel.close();return}
 const d=await ask('rename',{p_name:name});if(!d)return;me.name=user.name=d.name;save();panel.close();notify('Nama ditukar')
};
const playText=$('play').textContent;
function badge(){
 const b=$('google'),gate=mustLogin(),wait=joining();b.hidden=!NET||!!me||!!cloud||gate||atDoor();
 $('play').textContent=wait?'Menyambung...':gate?'Masuk dengan Google':atDoor()?'Buka dalam Chrome':playText;$('stay').hidden=!atDoor();$('stay').textContent=user.owned.length?'Sambung di sini':'Main di sini';$('intro').classList.toggle('door',atDoor());$('play').classList.toggle('gate',gate||wait||atDoor());$('gateNote').hidden=!(guestNow()||wait);$('gateNote').textContent=gate&&user.owned.length&&!user.by?'Ikan awak menunggu. Masuk untuk simpan dia dan sambung main.':gate||wait?'Percuma. Ikan awak selamat dalam akaun.':atDoor()?(tried?'Tak terbuka? Tekan tiga titik di atas, pilih Buka dalam pelayar. Atau main di sini.':user.owned.length?'Ikan awak ikut sekali, dan terus boleh disimpan.':'Lebih lancar, dan ikan awak boleh disimpan.'):'Percuma. Terus main, tak perlu daftar dulu.';$('talk').hidden=!NET||shut}

// ---- Feed: chat, finds and notices ----
const plain3=new Set(['baru','sokong','rank','koleksi','juara']),silent=new Set(['laga','besar']); // small lines, never announced; silent: not told any more
const ways={liar:'besarkan',biak:'ternak',beli:'dapat',besar:'berjaya besarkan',nombor:'ambil',siri:'dapat',pancing:'berjaya pancing'},champ=f=>f.how==='juara'||f.how==='rank'&&f.fish===5,big=f=>f.kind==='find'&&(champ(f)||f.how==='sokong'||f.rank>2&&f.rank<5&&!plain3.has(f.how));
const rankOf=f=>(ranks[f.rank]||'').toUpperCase(),line=f=>lineOf({...f,name:f.name?realName(f):f.name}),lineOf=f=>f.kind!=='find'?f.body:f.how==='baru'?f.name+' baru masuk. Selamat datang!':f.how==='sokong'?f.name+' dah sokong Ikan Laga. Terima kasih! ❤️':f.how==='juara'?f.name+' JUARA Arena minggu lepas!':f.how==='koleksi'?f.name+' dah kumpul '+f.fish+' jenis ikan!':f.how==='rank'?f.fish===5?f.name+' sekarang Juara Arena!':f.name+' naik rank '+(RANKS[f.fish]?.[0]||'')+' di Arena!':f.how==='siri'?f.name+' buka peti harta dan dapat '+rankOf(f)+' '+catalog[f.fish]+' '+noText(f.body)+'!':+f.fish===MOYANG?f.name+' lengkapkan '+KAIL+' ikan Joran Atuk dan dapat GIANT '+catalog[MOYANG]+' '+noText(f.body)+'!':f.how==='nombor'?f.name+' ambil '+catalog[f.fish]+' No. '+f.body+'!':f.name+(catalog[f.fish]?' '+(ways[f.how]||'dapat')+' '+rankOf(f)+' '+catalog[f.fish]+(f.how==='pancing'&&f.body?' '+noText(f.body):''):' jumpa anak ikan '+rankOf(f))+'!';
const tell=(fish,rank,how)=>{if(me)call('find',{p_fish:fish,p_rank:rank,p_how:how}).then(poll,()=>{})};
// Epic and better from the wild or bred, and Rare or better raised from the shop. Common catches stay private.
window.onFound=(look,how)=>{const n=ranks.indexOf(types[look]);
 // A wild one is news twice: when caught, still a secret (fish 999), and when grown.
 if(how==='mula'){if(n>1&&n<5)tell(999,n,'liar');return}
 if(n===3||n===4)tell(look,n,how);else if(n===2&&how!=='beli')tell(look,n,how)};
// 25, 50 and 100 kinds of fish are told once. What a player had before this existed stays quiet.
setInterval(()=>{if(!me||opening||window.saveOff||user.by!==me.uid||user.tried)return;const n=[100,50,25].find(n=>kinds()>=n)||0;if(user.kolek===undefined)user.kolek=n;else if(n>user.kolek){user.kolek=n;save();tell(n,0,'koleksi')}},5000);
// What the sky does goes into the talk too. Every phone works it out for itself from the same schedule.
let skyKept=[],skyAt=0;const skyLines=()=>Date.now()-skyAt<30000?skyKept:(skyAt=Date.now(),skyKept=skyWork());
function skyWork(){
 const out=[],step=300000,now=Math.floor(Date.now()/step)*step;let was=null;
 for(let at=now-6*3600000;at<=now;at+=step){const s=skyNow(at,true),l=legendNow(s);
  if(was){if(l&&l.id!==was.l?.id)out.push([at,'Legendary '+(l.wet==='ribut'?'ribut':'waktu '+hoursOf[s.slot][0].toLowerCase())+' dah keluar di Sawah Padi!',1]);if(s.wet!==was.s.wet){if(s.wet==='ribut')out.push([at,'Ribut petir di sawah!']);else if(s.wet==='hujan')out.push([at,'Hujan turun di sawah. Epic hujan keluar!'])}}
  was={s,l}}
 return out.map(([at,body,gold])=>({kind:'sky',body,at:new Date(at).toISOString(),gold}))
}
const talkList=()=>[...feed,...skyLines().slice(-8)].sort((a,b)=>new Date(a.at)-new Date(b.at));
let polling=false,nextPoll=0,again=false;const had=new Set();
async function poll(){
 if(!NET||polling||document.hidden)return;polling=true;
 const talking=panel.open&&$('chatList');nextPoll=Date.now()+(talking?4000:opening||farmOn||arenaOn||tripOn||rackOn||pvpOn?20000:12000);
 try{
  const first=lastId<0,d=await call('news',{p_after:Math.max(0,lastId-(again?8:0))});
  shut=!!d.closed;if(!shut){
   d.list=d.list.filter(f=>!silent.has(f.how));const gone=new Set(d.gone),fresh=d.list.filter(f=>!had.has(f.id));for(const f of fresh)had.add(f.id);again=fresh.length>0;onlineNow=d.online;
   feed=[...feed,...fresh].filter(f=>!gone.has(f.id)).sort((a,b)=>a.id-b.id);const pin=feed.filter(f=>f.kind==='news').pop();feed=feed.slice(-80);if(pin&&!feed.includes(pin))feed.unshift(pin);if(fresh.length||first)lastId=Math.max(0,lastId,...fresh.map(f=>f.id));
   if(!first)for(const f of fresh){if(f.how==='sokong'&&f.tag===me?.tag)loadSup();if(f.kind==='chat'){if(f.tag!==me?.tag&&!talking)unread++}else if(f.kind==='news')shouts.unshift(f);else if(big(f))shouts.push(f)}
   // A notice sent while this player was away still slides in once, on the next visit.
   const news=d.list.filter(f=>f.kind==='news').pop();
   if(news){try{if(first&&+(localStorage.getItem('ikan-news')||0)<news.id&&Date.now()-new Date(news.at)<86400000)shouts.unshift(news)}catch{}}
   // On a lucky evening only the last few are called out.
   while(shouts.length>5)shouts.pop();
   ticker(fresh.length&&!first?false:null);if(panel.open&&$('chatList'))chatRows()
  }
 }catch{}
 polling=false;badge()
}
// The strip on the main menu turns over: newest talk first, then what is going on in the field, then a tip.
let turn=0;const hints=['Buih ungu pasti Epic','Jentik-jentik buat anak ikan cepat besar','Ikan sawah bertukar ikut waktu dan cuaca','Tekan sini untuk sembang dengan semua'];
function ticker(next=false){
 const say=f=>(f.kind==='chat'?realName(f)+': ':f.kind==='news'?'📢 ':f.kind==='sky'?'🌾 ':'🎉 ')+line(f),day=Date.now()-86400000,recent=feed.filter(f=>new Date(f.at)>day).slice(-3).reverse(),s=skyNow(),list=[...recent.map(say),...skyLines().slice(-1).map(say),'🌾 Sawah: '+hoursOf[s.slot][0].toLowerCase()+', '+wets[s.wet].toLowerCase(),'💡 '+hints[Math.floor(Date.now()/60000)%hints.length]];
 if(next)turn++;else if(next===false)turn=0;const e=$('talkText'),text=list[turn%list.length]||'Chat global';if(e.textContent!==text){e.classList.add('swap');setTimeout(()=>{e.textContent=text;e.classList.remove('swap')},e.textContent?240:0)}
 $('talkOn').textContent=onlineNow||1;$('talkNew').textContent=unread>99?'99+':unread;$('talkNew').hidden=!unread
}
setInterval(()=>{if(NET&&!document.hidden&&!opening&&!$('hub').hidden&&!panel.open)ticker(true)},6000);
// Announcements slide in one at a time, never over the python.
const shouts=[];let shouting=0;
function shoutNext(){
 const e=$('shout');if(shouting>Date.now())return;e.classList.remove('on');
 if(!shouts.length||opening||window.kailBusy?.()||typeof trip!=='undefined'&&trip?.snake)return;
 const f=shouts.shift();if(f.kind==='news')try{localStorage.setItem('ikan-news',f.id)}catch{}
 shouting=Date.now()+(shouts.length>3?3000:5500);
 e.className='on '+(f.kind==='news'?'told':f.how==='nombor'&&+f.fish===EDISI?'kingS':champ(f)||f.how==='sokong'?'r3':'r'+f.rank);
 e.innerHTML=f.how==='sokong'?'<img alt="" src="ui/sup'+(f.sup||1)+'.webp"><span><b>PENYOKONG BARU!</b>Terima kasih '+esc(realName(f))+' ❤️</span>':champ(f)?'<img alt="" src="pvp/'+(f.how==='juara'?'cup':'rank5')+'.webp"><span><b>'+(f.how==='juara'?'JUARA MINGGU LEPAS!':'JUARA ARENA!')+'</b>'+esc(realName(f))+(f.how==='juara'?' paling hebat di Arena':' sampai ke rank tertinggi')+'</span>':f.how==='nombor'&&+f.fish===EDISI?'<img alt="" src="ui/raja.webp"><span><b>RAJA LUBUK '+noText(...f.body.split('/').map(Number))+'!</b>'+esc(realName(f))+' raja lubuk yang baru 👑</span>':f.kind==='news'?icon('gift')+'<span><b>Pengumuman</b>'+esc(f.body)+'</span>':'<img alt="" src="thumb/'+((catalog[f.fish]?+f.fish:BABY)+1)+'.webp"><span><b>'+rankOf(f)+'!</b>'+esc(realName(f))+' '+(catalog[f.fish]?(ways[f.how]||'dapat')+' '+esc(catalog[f.fish])+(f.how==='nombor'?' No. '+esc(f.body):f.how==='siri'||f.how==='pancing'&&f.body?' '+esc(noText(f.body)):''):'jumpa anak ikan rahsia')+'</span>';
 if(f.kind==='find')sfx(f.rank>3||f.how==='sokong'?'found4':'found3')
}
// Newcomers who came one after another share one line, the latest first.
function welcomes(l){
 const out=[];for(const f of l){const was=out[out.length-1];if(f.how==='baru'&&was?.how==='baru')out[out.length-1]={...f,crowd:[realName(f),...(was.crowd||[realName(was)])]};else out.push(f)}
 return out
}
const crowdLine=c=>'<b>'+esc(c[0])+'</b>'+(c.length===2?' dan <b>'+esc(c[1])+'</b>':', <b>'+esc(c[1])+'</b> dan '+(c.length-2)+' lagi')+' baru masuk. Selamat datang!';
const clock=at=>new Date(at).toLocaleTimeString('ms-MY',{hour:'2-digit',minute:'2-digit',hour12:false});
// One message. f.h says what its writer hides (border.js): 1 rank, 2 supporter, 4 Raja Lubuk.
const hueOf=f=>(+f.tag*137)%360;
function talkRow(f){const hide=f.h||0,king=f.king&&!(hide&4)&&!f.owner;return '<div data-say="'+f.id+'" class="row '+(f.tag===me?.tag?'mine':'')+(king?' king':'')+'">'+(window.faceOf?.(f)||'<i class="'+(f.sup>2?'sup'+f.sup:'')+'" style="background:hsl('+hueOf(f)+' 55% 38%)">'+esc(Array.from(f.name)[0].toUpperCase())+'</i>')+'<p>'+(f.owner&&!(hide&2)?'<em class="chip ownC"><svg viewBox="0 0 20 14" aria-hidden="true"><path d="M1 2l5 4 4-6 4 6 5-4-2 9H3zM3 12h14v2H3z"/></svg>OWNER</em>':'')+(king?'<img class="mdl king27" alt="Pemilik Raja Lubuk" src="ui/raja.webp"><em class="chip kingC">RAJA '+noText(f.king,27)+'</em>':'')+(f.sup&&!king&&!f.owner&&!(hide&2)?'<img class="mdl" alt="" src="ui/sup'+f.sup+'.webp"><em class="chip sup'+f.sup+'">PENYOKONG</em>':'')+(f.r&&!(hide&1)?'<img class="mdl" alt="'+RANKS[f.r][0]+'" src="pvp/r'+f.r+'.webp">':'')+'<b class="'+(f.owner?'boss':f.sup>1?'goldName':'')+'"'+(f.owner?'':' style="color:hsl('+hueOf(f)+' 75% 74%)"')+'>'+esc(realName(f))+(f.owner?' ★':'')+'</b><time>'+clock(f.at)+'</time><br>'+esc(f.body)+'</p>'+(window.frameOf?.(f)||'')+'</div>'}
function chatRows(){
 const box=$('chatList'),low=box.scrollHeight-box.scrollTop-box.clientHeight<60;
 $('heading').textContent='Chat global · '+onlineNow+' online';
 const list=welcomes(talkList());
 const rows=list.length?list.map(f=>f.kind==='chat'?talkRow(f)
  :f.kind==='sky'?'<div class="sky2 '+(f.gold?'gold2':'')+'">'+esc(f.body)+' · '+clock(f.at)+'</div>'
  :f.kind==='news'?'<div class="notice"'+(me?.admin?' data-say="'+f.id+'"':'')+'>'+icon('gift')+'<span><small>PENGUMUMAN<time>'+clock(f.at)+'</time></small>'+esc(f.body)+(/channel whatsapp/i.test(f.body)?waButton('Ikut sekarang'):'')+'</span></div>'
  :f.how==='sokong'?'<div class="thanks lv'+(f.sup||1)+'" data-cheer="'+f.id+'">'+'<img alt="" src="ui/sup'+(f.sup||1)+'.webp"><span><small>PENYOKONG BARU</small><b>'+esc(realName(f))+'</b><em>dah sokong Ikan Laga. Terima kasih! ❤️</em></span></div>':plain3.has(f.how)?'<div class="deed'+(f.how==='baru'?'':' proud')+'" data-cheer="'+f.id+'">'+(f.how==='rank'?'<img class="mdl" alt="" src="pvp/r'+f.fish+'.webp">':f.how==='juara'?'<img class="mdl" alt="" src="pvp/cup.webp">':'')+(f.crowd?crowdLine(f.crowd):esc(line(f)))+'</div>':f.how==='nombor'&&+f.fish===EDISI?'<div class="thanks kingB" data-cheer="'+f.id+'"><img alt="" src="thumb/'+(EDISI+1)+'.webp"><span><small>RAJA LUBUK · '+noText(...f.body.split('/').map(Number))+'</small><b>'+esc(realName(f))+' 👑</b></span></div>':'<div class="find r'+(+f.rank)+'" data-cheer="'+f.id+'"><img alt="" src="thumb/'+((catalog[f.fish]?+f.fish:BABY)+1)+'.webp">'+esc(line(f))+'</div>').join(''):'<p>Belum ada mesej. Mulakan dulu!</p>';
 if(rows===box.rows)return;box.rows=rows;box.innerHTML=rows;window.facesIn?.(box);
 for(const e of box.querySelectorAll('[data-cheer]'))e.onclick=()=>{const f=feed.find(f=>f.id===+e.dataset.cheer);if(f)profileView(f)};
 for(const e of box.querySelectorAll('[data-say]'))e.onclick=()=>sayMenu(feed.find(f=>f.id===+e.dataset.say));
 if(low||!box.dataset.seen){box.scrollTop=1e6;box.dataset.seen=1}
}
const quick=['Hi semua! 👋','Jom masuk sawah! 🌾','Tahniah! 🎉','Cantiknya ikan tu 😍','Siapa dapat Legendary?','Nasib baik! 😂','Good luck! 🍀'];
async function sendTalk(v){const d=await ask('chat',{p_body:v});if(!d)return false;sfx('pop');const b=$('chatList');if(b)delete b.dataset.seen;poll();return true}
function chatView(){
 unread=0;ticker();
 show('Chat global','<div id="chatList"></div>'+(me?me.banned?'<p>Akaun ini tidak boleh berbual.</p>':'<div class="quick">'+quick.map((q,i)=>'<button data-quick="'+i+'">'+q+'</button>').join('')+'</div><button id="write" class="gold">Tulis mesej</button>':'<button id="login" class="gold">Masuk dengan Google untuk berbual</button>')+waButton('Channel WhatsApp'));
 chatRows();if($('write'))$('write').onclick=()=>typeBox('Tulis mesej',160,sendTalk);
 for(const b of $('inside').querySelectorAll('[data-quick]'))b.onclick=()=>sendTalk(quick[+b.dataset.quick]);
 if($('login'))$('login').onclick=login;poll()
}
function sayMenu(f){
 if(!f)return;if(f.kind==='chat')return profileView(f);
 if(!me?.admin)return;
 show('Pengumuman','<p>'+esc(f.body)+'</p><button id="sayHide">Padam mesej</button><button id="sayBack">Kembali</button>');
 $('sayBack').onclick=chatView;$('sayHide').onclick=async()=>{if(await ask('admin',{p_action:'hide',p_args:{id:f.id}})){feed=feed.filter(x=>x.id!==f.id);notify('Mesej dipadam')}chatView()}
}
// Typing happens in an upright box at the top of the phone, above the keyboard, even while the game lies on its side.
function typeBox(title,max,send,first='',go='Hantar'){
 const d=$('typing'),i=$('typed');$('typeName').textContent=title;i.maxLength=max;i.value=first;$('typeOk').textContent=go;d.showModal();i.focus();sideKeys(d,i,go);
 $('typeNo').onclick=()=>d.close();
 $('typeForm').onsubmit=async e=>{e.preventDefault();const v=i.value.trim();if(!v)return;$('typeOk').disabled=true;const ok=await send(v);$('typeOk').disabled=false;if(ok!==false)d.close();else $('typeName').textContent=$('notice').textContent||title}
}
{const go=$('play').onclick;$('play').onclick=()=>{if(joining())return notify('Sekejap, sedang menyambung...');if(atDoor()){trailStep('keluar');openChrome(user.owned.length?fishLink():home()+'?dari=app');setTimeout(()=>{tried=true;badge()},1500);return}mustLogin()?login():go()};$('stay').onclick=()=>go()}
$('talk').onclick=chatView;$('google').onclick=login;badge();
if(NET){
 begin();poll();
 setInterval(()=>{if(Date.now()>=nextPoll)poll();shoutNext();if(me&&Date.now()-pushed>PUSH)push();if(choice&&!opening&&!panel.open&&!farmOn&&!rackOn&&!pvpOn&&!arenaOn&&!tripOn&&Date.now()-(choice.told||0)>180000)choose2()},1000)
}
