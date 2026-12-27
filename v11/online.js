// Online: Google login, cloud saves, global chat and announcements. The game works the same without it.
// The server is the ikan_ part of a shared Supabase project (server/ikan.sql). Only its public key is here; every rule is checked there.
// It runs on the live site only (or when IKAN_TEST is set by a test).
const NET=window.IKAN_TEST||(location.hostname==='lordwanz01.github.io'?{url:'https://mlpqzcunxegueugcydkx.supabase.co',key:'sb_publishable_QQgxDf7-qxps9HdmOK9ZSg_BJmzKQYR'}:null);
const AUTH='ikanlaga.auth',META='ikan-online',PUSH=60000;
let me=null,sb=null,feed=[],lastId=-1,onlineNow=0,unread=0,cloud='',choice=null,shut=false;
const meta=()=>{try{return JSON.parse(localStorage.getItem(META))||{}}catch{return {}}},setMeta=o=>{try{localStorage.setItem(META,JSON.stringify({...meta(),...o}))}catch{}};

// ---- Calls ----
async function token(){return sb?(await sb.auth.getSession()).data.session?.access_token:null}
async function call(fn,args={},keep=false){
 const t=await token(),r=await fetch(NET.url+'/rest/v1/rpc/ikan_'+fn,{method:'POST',keepalive:keep,headers:{apikey:NET.key,'Content-Type':'application/json',...t?{Authorization:'Bearer '+t}:{}},body:JSON.stringify(args)});
 const d=await r.json().catch(()=>null);if(!r.ok)throw new Error(d?.code==='P0001'?d.message:'Server tidak dapat dihubungi.');return d
}
const ask=async(fn,args)=>{try{const d=await call(fn,args);if(d?.error){notify(d.error);return null}return d||{}}catch(e){notify(navigator.onLine===false?'Tiada internet.':e.message);return null}};

// ---- Login ----
function library(){return window.supabase?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/supabase-js-2.120.1.umd.js';s.onload=ok;s.onerror=no;document.head.append(s)})}
async function client(){await library();return sb??=window.supabase.createClient(NET.url,NET.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce',storageKey:AUTH}})}
const home=()=>location.origin+location.pathname;
async function login(){
 if(/FBAN|FBAV|Instagram|musical_ly|TikTok|; wv\)/i.test(navigator.userAgent))return show('Buka dalam Chrome','<p>Google tidak benarkan login dari dalam aplikasi ini. Tekan menu tiga titik, pilih <b>Buka dalam Chrome</b>, kemudian masuk semula.</p>');
 try{save();await client();const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:home(),queryParams:{prompt:'select_account'}}});if(error)throw error}catch{notify('Login tidak dapat dibuka. Semak internet.')}
}
async function logout(){await push();try{await sb.auth.signOut({scope:'local'})}catch{}localStorage.removeItem(META);location.replace(home())}
async function begin(){
 const q=new URLSearchParams(location.search),back=q.has('code')||q.has('error');
 if(!back&&!localStorage.getItem(AUTH))return;
 cloud='Menyambung...';
 try{await client();const {data:{session}}=await sb.auth.getSession();if(back)history.replaceState(null,'',home());
  if(!session){cloud='';badge();if(q.has('error'))notify('Login dibatalkan.');return}
  await hello(session.user.id)
 }catch(e){cloud='Tidak bersambung. Progres disimpan dalam telefon dahulu.';setTimeout(()=>{if(!me)begin()},30000)}
 badge()
}
async function hello(uid){
 const d=await call('hello'),m=meta();me={uid,name:d.name,tag:d.tag,admin:d.admin,banned:d.banned,rev:d.rev};
 if(me.admin){const s=document.createElement('script');s.src='owner.js?v=203';document.head.append(s)}
 const own=user.owned.length>0;
 if(!d.data){if(own)setMeta({uid,rev:0,dirty:true});else setMeta({uid,rev:0,dirty:false})}
 else if(m.uid===uid&&m.rev===d.rev);
 else if(!own||m.uid===uid&&!m.dirty)return pull(d);
 else{choice=d;cloud='Pilih progres dahulu.';if(!opening)choose2();return}
 await nameSync(d);cloud='Progres disimpan online.';await push()
}
async function nameSync(d){
 if(!d.named&&user.name!=='Pemain'){try{const r=await call('rename',{p_name:user.name});if(r.name)me.name=r.name}catch{}}
 if(user.name!==me.name){user.name=me.name;save()}
}

// ---- Saves ----
let pushing=false,pushed=0;
window.onSaved=()=>{if(me&&!choice)setMeta({dirty:true})};
async function push(keep=false){
 const m=meta();if(!me||choice||pushing||!m.dirty||m.uid!==me.uid)return;
 pushing=true;pushed=Date.now();setMeta({dirty:false});
 try{
  const body={p_data:user,p_rev:m.rev},d=await call('save',body,keep&&JSON.stringify(user).length<50000);
  if(d.conflict){choice=d;setMeta({dirty:true});cloud='Pilih progres dahulu.';if(!opening&&!panel.open)choose2()}
  else{setMeta({rev:d.rev});cloud='Progres disimpan online.'}
 }catch{setMeta({dirty:true});cloud='Tidak bersambung. Progres disimpan dalam telefon dahulu.'}
 pushing=false
}
// Take the save from the server and start again with it.
function pull(d){window.saveOff=true;localStorage.setItem(saveKey,JSON.stringify(d.data));setMeta({uid:me.uid,rev:d.rev,dirty:false});location.replace(home())}
const tally=o=>'<b>'+o.owned.length+' ikan</b><small>'+(+o.coins||0).toLocaleString('en-US')+' syiling</small>';
function choose2(){
 const d=choice;if(!d)return;
 show('Ada dua progres','<p>Pilih yang awak nak teruskan. Yang satu lagi akan digantikan.</p><div class="two"><article>'+icon('album')+'Telefon ini'+tally(user)+'<button id="useHere">Guna ini</button></article><article>'+icon('chest')+'Akaun Google'+tally(d.data)+'<button id="useCloud">Guna ini</button></article></div>');
 $('useCloud').onclick=()=>pull(d);
 $('useHere').onclick=async()=>{choice=null;setMeta({uid:me.uid,rev:d.rev,dirty:true});panel.close();await nameSync({named:true});await push();notify(cloud)}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)push(true);else if(NET)poll()});

// ---- Profile ----
window.cloudView=()=>{
 const e=$('cloud');if(!NET){e.innerHTML='<p>Progres disimpan dalam pelayar ini sahaja.</p>';return}
 e.innerHTML=me?'<p>'+icon('tick')+cloud+' Email awak tidak ditunjuk kepada sesiapa.</p>'+(choice?'<button id="pick" class="gold">Pilih progres</button>':'')+'<button id="logout">Log keluar</button>':'<p>'+(cloud||'Masuk dengan Google supaya ikan tak hilang bila tukar telefon, dan boleh berbual.')+'</p><button id="login" class="gold">Masuk dengan Google</button>';
 if(me){$('logout').onclick=logout;if(choice)$('pick').onclick=choose2}else $('login').onclick=login
};
window.renameMe=async name=>{
 if(!me){user.name=name;save();panel.close();return}
 const d=await ask('rename',{p_name:name});if(!d)return;me.name=user.name=d.name;save();panel.close();notify('Nama ditukar')
};
function badge(){const b=$('google');b.hidden=!NET||!!me||!!cloud;$('talk').hidden=!NET||shut}

// ---- Feed: chat, finds and notices ----
const ways={liar:'jumpa',biak:'ternak',beli:'dapat'};
const rankOf=f=>f.rank>3?'MYTHIC':'LEGENDARY',line=f=>f.kind==='find'?f.name+' '+(ways[f.how]||'dapat')+' '+rankOf(f)+' '+(catalog[f.fish]||'ikan misteri')+'!':f.body;
window.onFound=(look,how)=>{const n=ranks.indexOf(types[look]);if(me&&(n===3||n===4))call('find',{p_fish:look,p_rank:n,p_how:how}).then(poll,()=>{})};
let polling=false,nextPoll=0;
async function poll(){
 if(!NET||polling||document.hidden)return;polling=true;
 const talking=panel.open&&$('chatList');nextPoll=Date.now()+(talking?4000:opening||farmOn||arenaOn||tripOn?20000:12000);
 try{
  const first=lastId<0,d=await call('news',{p_after:Math.max(0,lastId)});
  shut=!!d.closed;if(!shut){
   const gone=new Set(d.gone),fresh=d.list.filter(f=>f.id>lastId);onlineNow=d.online;
   feed=[...feed,...fresh].filter(f=>!gone.has(f.id)).slice(-80);if(fresh.length||first)lastId=Math.max(0,lastId,...fresh.map(f=>f.id));
   if(!first)for(const f of fresh){if(f.kind==='chat'){if(f.tag!==me?.tag&&!talking)unread++}else shouts.push(f)}
   ticker();if(panel.open&&$('chatList'))chatRows()
  }
 }catch{}
 polling=false;badge()
}
function ticker(){
 const f=feed[feed.length-1];$('talkText').textContent=f?(f.kind==='chat'?f.name+': ':f.kind==='news'?'📢 ':'')+line(f):'Chat global';
 $('talkNew').textContent=unread>99?'99+':unread;$('talkNew').hidden=!unread
}
// Announcements slide in one at a time, never over the python.
const shouts=[];let shouting=0;
function shoutNext(){
 const e=$('shout');if(shouting>Date.now())return;e.classList.remove('on');
 if(!shouts.length||opening||typeof trip!=='undefined'&&trip?.snake)return;
 const f=shouts.shift();shouting=Date.now()+(shouts.length>3?3000:5500);
 e.className='on '+(f.kind==='news'?'news':'r'+f.rank);
 e.innerHTML=f.kind==='news'?icon('gift')+'<span><b>Pengumuman</b>'+esc(f.body)+'</span>':'<img alt="" src="thumb/'+(+f.fish+1)+'.webp"><span><b>'+rankOf(f)+'!</b>'+esc(f.name)+' '+(ways[f.how]||'dapat')+' '+esc(catalog[f.fish]||'ikan misteri')+'</span>';
 if(f.kind==='find')sfx(f.rank>3?'found4':'found3')
}
const clock=at=>new Date(at).toLocaleTimeString('ms-MY',{hour:'2-digit',minute:'2-digit',hour12:false});
function chatRows(){
 const box=$('chatList'),low=box.scrollHeight-box.scrollTop-box.clientHeight<60;
 $('heading').textContent='Chat global · '+onlineNow+' online';
 box.innerHTML=feed.length?feed.map(f=>f.kind==='chat'?'<div data-say="'+f.id+'" class="'+(f.tag===me?.tag?'mine':'')+'"><b class="'+(f.owner?'boss':'')+'">'+esc(f.name)+(f.owner?' ★':'')+'</b>'+esc(f.body)+'<time>'+clock(f.at)+'</time></div>'
  :f.kind==='news'?'<div class="news">'+icon('gift')+esc(f.body)+'</div>':'<div class="find r'+(+f.rank)+'"><img alt="" src="thumb/'+(+f.fish+1)+'.webp">'+esc(line(f))+'</div>').join(''):'<p>Belum ada mesej. Mulakan dulu!</p>';
 for(const e of box.querySelectorAll('[data-say]'))e.onclick=()=>sayMenu(feed.find(f=>f.id===+e.dataset.say));
 if(low||!box.dataset.seen){box.scrollTop=1e6;box.dataset.seen=1}
}
function chatView(){
 unread=0;ticker();
 show('Chat global','<div id="chatList"></div>'+(me?me.banned?'<p>Akaun ini tidak boleh berbual.</p>':'<button id="write" class="gold">Tulis mesej</button>':'<button id="login" class="gold">Masuk dengan Google untuk berbual</button>'));
 chatRows();if($('write'))$('write').onclick=()=>typeBox('Tulis mesej',160,async v=>{const d=await ask('chat',{p_body:v});if(!d)return false;poll();return true});
 if($('login'))$('login').onclick=login;poll()
}
function sayMenu(f){
 if(!f||f.tag===me?.tag&&!me.admin)return;
 const act=(a,args,msg)=>async()=>{if(await ask('admin',{p_action:a,p_args:args})){feed=feed.filter(x=>a==='mute'||x.id!==f.id&&(a!=='ban'||x.tag!==f.tag));notify(msg)}chatView()};
 show(f.name,'<p>'+esc(f.body)+'</p>'+(me&&f.tag!==me.tag?'<button id="sayBad">Laporkan mesej</button>':'')+(me?.admin?'<button id="sayHide">Padam mesej</button>'+(f.tag!==me.tag?'<button id="sayMute">Senyapkan 1 jam</button><button id="sayBan">Ban pemain</button>':''):'')+'<button id="sayBack">Kembali</button>');
 $('sayBack').onclick=chatView;
 if($('sayBad'))$('sayBad').onclick=async()=>{if(await ask('report',{p_id:f.id}))notify('Laporan dihantar. Terima kasih');chatView()};
 if($('sayHide'))$('sayHide').onclick=act('hide',{id:f.id},'Mesej dipadam');
 if($('sayMute'))$('sayMute').onclick=act('mute',{tag:f.tag,mins:60},'Disenyapkan 1 jam');
 if($('sayBan'))$('sayBan').onclick=act('ban',{tag:f.tag},'Pemain diban')
}
// Typing happens in an upright box at the top of the phone, above the keyboard, even while the game lies on its side.
function typeBox(title,max,send){
 const d=$('typing'),i=$('typed');$('typeName').textContent=title;i.maxLength=max;i.value='';d.showModal();i.focus();
 $('typeNo').onclick=()=>d.close();
 $('typeForm').onsubmit=async e=>{e.preventDefault();const v=i.value.trim();if(!v)return;$('typeOk').disabled=true;const ok=await send(v);$('typeOk').disabled=false;if(ok!==false)d.close();else $('typeName').textContent=$('notice').textContent||title}
}
$('talk').onclick=chatView;$('google').onclick=login;badge();
if(NET){
 begin();poll();
 setInterval(()=>{if(Date.now()>=nextPoll)poll();shoutNext();if(me&&Date.now()-pushed>PUSH)push();if(choice&&!opening&&!panel.open&&!farmOn&&!arenaOn&&!tripOn&&!choice.told){choice.told=true;choose2()}},1000)
}
