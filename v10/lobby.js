const saveKey='ikan-laga-v10',panel=$('panel');
let user={name:'Safwan',coins:1000,owned:[],fish:0,claimed:[]};
try{Object.assign(user,JSON.parse(localStorage.getItem(saveKey)))}catch{}
{
 const limit=catalog.length, previous=JSON.stringify(user);
 user.owned=user.owned.filter(id=>id>=0&&id<limit);
 if(user.fish>=limit)user.fish=user.owned[0]??0;
 user.claimed=user.claimed.filter(n=>n<=limit);
 if(user.slots>limit)user.slots=limit;
 for(const id of Object.keys(user.records||{}))if(+id>=limit)delete user.records[id];
 if(previous!==JSON.stringify(user))try{localStorage.setItem(saveKey,JSON.stringify(user))}catch{}
}
let timer;
function notify(msg){clearTimeout(timer);$('notice').textContent=msg;timer=setTimeout(()=>$('notice').textContent='',2800)}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(user))}catch{notify('Simpanan peranti tidak tersedia.')}syncLobby()}
const xp=()=>user.owned.length*25+user.claimed.length*25;
function syncLobby(){
 if(typeof updateHeader==="function")updateHeader();
 $('player').textContent=user.name;$('avatar').textContent=Array.from(user.name)[0].toUpperCase();
 $('cash').textContent=user.coins.toLocaleString('en-US');$('level').textContent='Lv. '+(1+Math.floor(xp()/100))+'　·　'+xp()%100+'/100 XP';
 const owned=user.owned.length>0;
 $('starter').hidden=owned;$('actions').hidden=!owned;$('zoom').hidden=!owned||!focus;
 if(!owned){$('hint').textContent='Pilih 1 daripada '+catalog.length+' ikan secara percuma';$('start').disabled=active!==requested}
}
function show(title,html){$('heading').textContent=title;$('inside').innerHTML=html;if(!panel.open)panel.showModal()}
$('close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel&&e.clientY<panel.getBoundingClientRect().top)panel.close()};
function viewFish(id){
 if(panel.open)panel.close();mode(false);choose(id);
 if(user.owned.includes(id)){user.fish=id;save()}mainMenu(false)
}
function acquire(id){
 if(user.owned.includes(id))return viewFish(id);
 const price=user.owned.length?500:0;
 if(user.owned.length>=user.slots)return slots();
 if(user.coins<price)return notify('Syiling tak cukup');
 user.coins-=price;user.owned.push(id);record(id);viewFish(id);notify(catalog[id]+'　+25 XP')
}
function confirmFish(id){
 const price=user.owned.length?500:0;
 if(user.owned.length>=user.slots)return slots();
 show(catalog[id],'<img style="width:100%;height:28dvh;object-fit:contain" src="fish/'+(id+1)+'.webp"><p>'+(price?'Harga 500 syiling · Baki '+user.coins:'Ikan pertama percuma. Pilihan ini akan disimpan pada peranti ini.')+'</p><button id="confirm">'+(!price?'Pilih ikan ini':price<=user.coins?'Beli · 500':'Syiling tak cukup')+'</button>');
 $('confirm').disabled=user.coins<price;$('confirm').onclick=()=>acquire(id)
}
$('start').onclick=()=>{if(active===requested)confirmFish(active)};
function list(shop){
 show(shop?'Kedai ikan':'Koleksi · '+user.owned.length+'/'+catalog.length,'<p>'+(shop?'Baki '+user.coins+' syiling':'Pilih ikan untuk dipamerkan dalam akuarium.')+'</p><section class="grid">'+catalog.map((name,i)=>'<button data-id="'+i+'"><small>#'+(i+1)+'</small><img loading="lazy" decoding="async" alt="" src="thumb/'+(i+1)+'.webp">'+name+'<em>'+(user.owned.includes(i)?i===user.fish?'Dalam akuarium':'Pamerkan':!user.owned.length?'Percuma':shop?'500 syiling':'Belum dimiliki')+'</em></button>').join('')+'</section>');
 for(const b of $('inside').querySelectorAll('[data-id]'))b.onclick=()=>{const i=+b.dataset.id;if(user.owned.includes(i))viewFish(i);else confirmFish(i)}
}
$('shop').onclick=$('cash').onclick=()=>list(true);$('collection').onclick=()=>list(false);
$('home').onclick=()=>{mode(false);if(stop)$('pause').click();syncLobby()};
$('profile').onclick=()=>{
 show('Profil pemain','<label>Nama pemain<input type="text" maxlength="18" id="nickname"></label><button id="store">Simpan</button><p>Progres disimpan dalam pelayar ini sahaja.</p><button id="backTitle">Menu utama</button>');
 $("backTitle").onclick=()=>location.reload();
 $('nickname').value=user.name;$('store').onclick=()=>{user.name=$('nickname').value.trim()||user.name;panel.close();save()}
};
$('missions').onclick=()=>{
 const goals=Array.from({length:catalog.length},(_,i)=>i+1);
 show('Misi koleksi',goals.map(n=>'<p>Kumpul '+n+' ekor ikan · +25 XP</p><button data-goal="'+n+'" '+(user.claimed.includes(n)||user.owned.length<n?'disabled':'')+'>'+(user.claimed.includes(n)?'Sudah dituntut':user.owned.length<n?user.owned.length+' / '+n:'Tuntut '+(n===1?250:750)+' syiling')+'</button>').join(''));
 for(const b of $('inside').querySelectorAll('[data-goal]'))b.onclick=()=>{const n=+b.dataset.goal;if(user.owned.length>=n&&!user.claimed.includes(n)){user.claimed.push(n);user.coins+=n===1?250:750;save();$('missions').click()}}
};
syncLobby();
