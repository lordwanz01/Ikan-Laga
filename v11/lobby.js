const saveKey='ikan-laga-v10',panel=$('panel');
let user={name:'Safwan',coins:1000,owned:[],fish:0,claimed:[]};
try{Object.assign(user,JSON.parse(localStorage.getItem(saveKey)))}catch{}
let timer;
function notify(msg){clearTimeout(timer);$('notice').textContent=msg;timer=setTimeout(()=>$('notice').textContent='',2800)}
function save(){user.peak=Math.max(user.peak||0,user.owned.length);try{localStorage.setItem(saveKey,JSON.stringify(user))}catch{notify('Simpanan peranti tidak tersedia.')}syncLobby()}
const xp=()=>Math.max(user.peak||0,user.owned.length)*25+user.claimed.length*25+(user.arena?.rung||0)*25;
function syncLobby(){
 if(typeof updateHeader==="function")updateHeader();
 $('player').textContent=user.name;$('avatar').textContent=Array.from(user.name)[0].toUpperCase();
 $('cash').textContent=user.coins.toLocaleString('en-US');$('level').textContent='Lv. '+(1+Math.floor(xp()/100))+'　·　'+xp()%100+'/100 XP';
 const owned=user.owned.length>0;
 $('starter').hidden=owned;$('actions').hidden=!owned;$('zoom').hidden=!owned||!focus;
 if(!owned){$('hint').textContent='Pilih 1 daripada 20 ikan secara percuma';$('start').disabled=active!==requested}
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
 user.coins-=price;user.owned.push(id);const r=record(id),others=user.owned.filter(n=>n!==id).map(n=>record(n).sex);
 if(others.length&&new Set(others).size===1)r.sex=others[0]==='Jantan'?'Betina':'Jantan';
 viewFish(id);notify(catalog[id]+'　+25 XP')
}
function confirmFish(id){
 const price=user.owned.length?500:0;
 if(user.owned.length>=user.slots)return slots();
 show(catalog[id],'<img style="width:100%;height:28dvh;object-fit:contain" src="fish/'+(id+1)+'.webp"><p>'+(price?'Harga 500 syiling · Baki '+user.coins:'Ikan pertama percuma. Pilihan ini akan disimpan pada peranti ini.')+'</p><button id="confirm">'+(!price?'Pilih ikan ini':price<=user.coins?'Beli · 500':'Syiling tak cukup')+'</button>');
 $('confirm').disabled=user.coins<price;$('confirm').onclick=()=>acquire(id)
}
$('start').onclick=()=>{if(active===requested)confirmFish(active)};
function homeBred(){
 const ids=user.owned.filter(id=>id>=20);
 return ids.length?'<h3>Ternakan & liar</h3><section class="grid">'+ids.map(id=>'<button data-id="'+id+'"><img loading="lazy" src="'+fishImg(id)+'">'+esc(fishName(id))+'<em>'+(id===user.fish?'Dalam akuarium':record(id).wild?'Ikan liar':'Generasi '+record(id).gen)+'</em></button>').join('')+'</section><h3>Katalog</h3>':''
}
function list(shop){
 show(shop?'Kedai ikan':'Koleksi · '+new Set(user.owned.map(designOf)).size+'/20','<p>'+(shop?'Baki '+user.coins+' syiling':'Pilih ikan untuk dipamerkan dalam akuarium.')+'</p>'+(shop?'':homeBred())+'<section class="grid">'+catalog.map((name,i)=>'<button data-id="'+i+'"><img loading="lazy" src="fish/'+(i+1)+'.webp">'+name+'<em>'+(user.owned.includes(i)?i===user.fish?'Dalam akuarium':'Pamerkan':!user.owned.length?'Percuma':shop?'500 syiling':'Belum dimiliki')+'</em></button>').join('')+'</section>');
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
 const goals=Array.from({length:20},(_,i)=>i+1);
 show('Misi koleksi',goals.map(n=>'<p>Kumpul '+n+' ekor ikan · +25 XP</p><button data-goal="'+n+'" '+(user.claimed.includes(n)||user.owned.length<n?'disabled':'')+'>'+(user.claimed.includes(n)?'Sudah dituntut':user.owned.length<n?user.owned.length+' / '+n:'Tuntut '+(n===1?250:750)+' syiling')+'</button>').join(''));
 for(const b of $('inside').querySelectorAll('[data-goal]'))b.onclick=()=>{const n=+b.dataset.goal;if(user.owned.length>=n&&!user.claimed.includes(n)){user.claimed.push(n);user.coins+=n===1?250:750;save();$('missions').click()}}
};
syncLobby();
