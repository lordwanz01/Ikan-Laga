const saveKey='ikan-laga-v10',panel=$('panel');
let user={name:'Safwan',coins:1000,owned:[],fish:0,claimed:[]};
try{Object.assign(user,JSON.parse(localStorage.getItem(saveKey)))}catch{}
let timer;
function notify(msg){clearTimeout(timer);$('notice').textContent=msg;timer=setTimeout(()=>$('notice').textContent='',2800)}
function save(){user.peak=Math.max(user.peak||0,user.owned.length);try{localStorage.setItem(saveKey,JSON.stringify(user))}catch{notify('Simpanan peranti tidak tersedia.')}syncLobby()}
const xp=()=>Math.max(user.peak||0,user.owned.length)*25+user.claimed.length*25+(user.arena?.rung||0)*25+(user.show?.open||0)*25;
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
 if(wildOnly(id))return notify('Ikan Mythic hanya ada di paya');
 const price=fishPrice(id);
 if(user.owned.length>=user.slots)return slots();
 if(user.coins<price)return notify('Syiling tak cukup');
 user.coins-=price;user.owned.push(id);const r=record(id),others=user.owned.filter(n=>n!==id).map(n=>record(n).sex);
 if(others.length&&new Set(others).size===1)r.sex=others[0]==='Jantan'?'Betina':'Jantan';
 viewFish(id);notify(catalog[id]+'　+25 XP')
}
function confirmFish(id){
 const price=fishPrice(id);
 if(wildOnly(id))return show(catalog[id],'<img style="width:100%;height:28dvh;object-fit:contain" src="fish/'+(id+1)+'.webp"><p><b class="r4">Mythic</b> · Tidak dijual. Cari buih merah dalam Eksplorasi.</p>');
 if(user.owned.length>=user.slots)return slots();
 show(catalog[id],'<img style="width:100%;height:28dvh;object-fit:contain" src="fish/'+(id+1)+'.webp"><p>'+(price?types[id]+' · Harga '+price+' syiling · Baki '+user.coins:types[id]+' · Ikan pertama percuma. Pilihan ini akan disimpan pada peranti ini.')+'</p><button id="confirm">'+(!price?'Pilih ikan ini':price<=user.coins?'Beli · '+price:'Syiling tak cukup')+'</button>');
 $('confirm').disabled=user.coins<price;$('confirm').onclick=()=>acquire(id)
}
$('start').onclick=()=>{if(active===requested)confirmFish(active)};
function homeBred(){
 const ids=user.owned.filter(id=>id>=100);
 return ids.length?'<h3>Ternakan & liar</h3><section class="grid">'+ids.map(id=>'<button data-id="'+id+'"><img loading="lazy" src="'+thumbImg(id)+'">'+esc(fishName(id))+'<em>'+(id===user.fish?'Dalam akuarium':record(id).wild?'Ikan liar':'Generasi '+record(id).gen)+'</em></button>').join('')+'</section><h3>Katalog</h3>':''
}
function list(shop){
 const seen=new Set(user.owned.map(designOf));
 show(shop?'Kedai ikan':'Koleksi · '+new Set(user.owned.map(designOf)).size+'/'+catalog.length,'<p>'+(shop?'Baki '+user.coins+' syiling':'Pilih ikan untuk dipamerkan dalam akuarium.')+'</p>'+(shop?'':homeBred())+'<section class="grid">'+catalog.map((name,i)=>'<button data-id="'+i+'"><img loading="lazy" decoding="async" alt="" src="thumb/'+(i+1)+'.webp"><small>#'+(i+1)+' · <span class="r'+rarity(i)+'">'+types[i]+'</span></small>'+name+'<em>'+(user.owned.includes(i)?i===user.fish?'Dalam akuarium':'Pamerkan':!shop&&seen.has(i)?'Ada dalam Ternakan & liar':wildOnly(i)?'Hanya di paya':!user.owned.length?'Percuma':shop?fishPrice(i)+' syiling':'Belum dimiliki')+'</em></button>').join('')+'</section>');
 for(const b of $('inside').querySelectorAll('[data-id]'))b.onclick=()=>{const i=+b.dataset.id;if(user.owned.includes(i))viewFish(i);else confirmFish(i)}
}
$('shop').onclick=$('cash').onclick=()=>list(true);$('collection').onclick=()=>list(false);
$('home').onclick=()=>{mode(false);if(stop)$('pause').click();syncLobby()};
$('profile').onclick=()=>{
 show('Profil pemain','<label>Nama pemain<input type="text" maxlength="18" id="nickname"></label><button id="store">Simpan</button><p>Progres disimpan dalam pelayar ini sahaja.</p><button id="backTitle">Menu utama</button>');
 $("backTitle").onclick=()=>location.reload();
 $('nickname').value=user.name;$('store').onclick=()=>{user.name=$('nickname').value.trim()||user.name;panel.close();save()}
};
// Missions count different designs, so free wild fish cannot be repeated for coins.
const kinds=()=>new Set(user.owned.map(designOf)).size,goalPrize=n=>n===1?250:n<=20?300:1000;
$('missions').onclick=()=>{
 const goals=[...Array.from({length:20},(_,i)=>i+1),25,30,40,50,60,70,80,catalog.length],have=kinds();
 show('Misi koleksi',goals.map(n=>'<p>Kumpul '+n+' jenis ikan · +25 XP</p><button data-goal="'+n+'" '+(user.claimed.includes(n)||have<n?'disabled':'')+'>'+(user.claimed.includes(n)?'Sudah dituntut':have<n?have+' / '+n:'Tuntut '+goalPrize(n)+' syiling')+'</button>').join(''));
 for(const b of $('inside').querySelectorAll('[data-goal]'))b.onclick=()=>{const n=+b.dataset.goal,y=panel.scrollTop;if(kinds()>=n&&!user.claimed.includes(n)){user.claimed.push(n);user.coins+=goalPrize(n);save();$('missions').click();panel.scrollTop=y}}
};
syncLobby();
