const saveKey='ikan-laga-v10',panel=$('panel');
let user={name:'Pemain',coins:1000,owned:[],fish:0,claimed:[]};
try{Object.assign(user,JSON.parse(localStorage.getItem(saveKey)))}catch{}
// Home-bred fish used to start at 100. They moved to BRED so the catalog can grow; older saves move once.
if(!user.ids){
 const move=id=>+id>=100&&+id<BRED?+id+BRED-100:+id;
 user.owned=user.owned.map(move);user.fish=move(user.fish);if(user.nextId)user.nextId=move(user.nextId);
 if(user.records)user.records=Object.fromEntries(Object.entries(user.records).map(([id,r])=>[move(id),r]));
 user.ids=BRED
}
let timer;
function notify(msg){clearTimeout(timer);$('notice').textContent=msg;timer=setTimeout(()=>$('notice').textContent='',2800)}
function save(){
 if(window.saveOff)return;user.peak=Math.max(user.peak||0,user.owned.length);try{localStorage.setItem(saveKey,JSON.stringify(user))}catch{notify('Simpanan peranti tidak tersedia.')}
 window.onSaved?.();syncLobby()
}
const xp=()=>Math.max(user.peak||0,user.owned.length)*25+user.claimed.length*25+(user.arena?.rung||0)*25+(user.show?.open||0)*25;
function syncLobby(){
 if(typeof updateHeader==="function")updateHeader();
 $('player').textContent=user.name;$('avatar').textContent=Array.from(user.name)[0].toUpperCase();
 $('cash').textContent=user.coins.toLocaleString('en-US');$('level').textContent='Lv. '+(1+Math.floor(xp()/100))+'　·　'+xp()%100+'/100 XP';
 const owned=user.owned.length>0;
 $('starter').hidden=owned;$('actions').hidden=!owned;$('zoom').hidden=!owned||!focus;
 if(!owned){$('prev').hidden=$('next').hidden=true;$('hint').textContent='Ikan pertama awak menunggu';$('start').disabled=active!==requested}
}
// Pictures for the panels.
const icon=n=>'<img class="ic" alt="" src="ui/'+n+'.webp">',sexIcon=r=>icon(r.sex==='Jantan'?'male':'female'),purse=()=>'<p class="purse">'+icon('coin')+user.coins.toLocaleString('en-US')+'</p>';
function show(title,html){const fresh=!panel.open||$('heading').textContent!==title;$('heading').textContent=title;$('inside').innerHTML=html;if(!panel.open)panel.showModal();if(fresh)for(const e of [panel,$('inside'),$('inside').parentElement])e.scrollTop=0}
$('close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel&&e.clientY<panel.getBoundingClientRect().top)panel.close()};
function viewFish(id){
 if(panel.open)panel.close();mode(false);choose(id);
 if(user.owned.includes(id)){user.fish=id;save()}mainMenu(false)
}
function acquire(id){
 if(user.owned.includes(id))return viewFish(id);
 if(limitedFish.has(id))return gachaView();
 if(wildOnly(id))return notify('Ikan ini hanya ada dalam Eksplorasi');
 if(id===BABY)return buyFry();
 const price=user.owned.length?fishPrice(id):0;
 if(user.owned.length>=user.slots)return slots();
 if(user.coins<price)return notify('Syiling tak cukup');
 user.coins-=price;user.owned.push(id);const r=record(id),others=user.owned.filter(n=>n!==id).map(n=>record(n).sex);
 if(others.length&&new Set(others).size===1)r.sex=others[0]==='Jantan'?'Betina':'Jantan';
 viewFish(id);notify(catalog[id]+'　+25 XP');window.onFound?.(id,'beli')
}
function confirmFish(id){
 if(!user.owned.length)return starterView();
 if(id===BABY)return buyFry();
 const price=fishPrice(id);
 if(limitedFish.has(id))return gachaView();
 if(wildOnly(id))return show(catalog[id],'<img class="big q'+rarity(id)+'" alt="" src="fish/'+(id+1)+'.webp"><p><b class="r'+rarity(id)+'">'+types[id]+'</b> · Tidak dijual. Cari '+({2:'buih ungu',3:'buih emas',4:'buih merah'}[rarity(id)]||'buih putih')+' dalam Eksplorasi.</p>');
 if(user.owned.length>=user.slots)return slots();
 show(catalog[id],'<img class="big q'+rarity(id)+'" alt="" src="fish/'+(id+1)+'.webp"><p>'+types[id]+' · Harga '+price+' syiling · Baki '+user.coins+'</p><button id="confirm">'+(price<=user.coins?'Beli · '+price:'Syiling tak cukup')+'</button>');
 $('confirm').disabled=user.coins<price;$('confirm').onclick=()=>acquire(id)
}
$('start').onclick=()=>{if(active===requested)confirmFish(active)};
const tag=(cls,text)=>'<em class="'+cls+'">'+text+'</em>';
function homeBred(){
 const ids=user.owned.filter(id=>id>=BRED);
 return ids.length?'<h3>Ternakan & liar</h3><section class="grid">'+ids.map(id=>'<button data-id="'+id+'" class="q'+rarity(id)+(id===user.fish?' on':'')+'">'+sexIcon(record(id))+'<img loading="lazy" alt="" src="'+thumbImg(id)+'"><b>'+esc(fishName(id))+'</b>'+tag('',id===user.fish?'Dalam akuarium':growOf(id)?growStage(id):record(id).wild?'Ikan liar':'Generasi '+record(id).gen)+'</button>').join('')+'</section>':''
}
// Epic and better stay a question mark in the collection until they are found.
const secret=i=>[2,3,4].includes(rarity(i));
function list(shop){
 const seen=new Set(user.owned.map(designOf)),n=seen.size;
 const card=i=>{
  const mine=user.owned.includes(i),far=!mine&&!shop&&!seen.has(i),head='<button data-id="'+i+'" class="q'+rarity(i)+(mine&&i===user.fish?' on':'')+(far?' far':'')+'">';
  if(far&&secret(i))return head+'<strong>?</strong><b>Belum jumpa</b></button>';
  return head+(mine?sexIcon(record(i)):far||wildOnly(i)||limitedFish.has(i)?icon('lock'):'')+'<img loading="lazy" decoding="async" alt="" src="thumb/'+(i+1)+'.webp"><small>#'+(i+1)+'</small><b>'+catalog[i]+'</b>'+tag('',mine?i===user.fish?'Dalam akuarium':'Pamerkan':!shop&&seen.has(i)?'Ada dalam Ternakan & liar':limitedFish.has(i)?'Limited':wildOnly(i)?'Hanya di sawah':shop?icon('coin')+fishPrice(i).toLocaleString('en-US'):'Belum dimiliki')+'</button>'
 };
 // Common first, Mythic last.
 const rows=[0,5,1,2,3,4].map(k=>{const l=catalog.map((_,i)=>i).filter(i=>rarity(i)===k);return l.length?'<h3 class="r'+k+'">'+ranks[k]+(shop?'':' · '+l.filter(i=>seen.has(i)).length+'/'+l.length)+'</h3><section class="grid">'+l.map(card).join('')+'</section>':''}).join('');
 show(shop?'Kedai ikan':'Koleksi · '+n+'/'+catalog.length,(shop?purse():'<div class="meter wide-meter"><i style="width:'+100*n/catalog.length+'%"></i></div>')+(shop?'':homeBred())+rows);
 if(shop)window.limitedTop?.();
 for(const b of $('inside').querySelectorAll('[data-id]'))b.onclick=()=>{
  const i=+b.dataset.id;if(user.owned.includes(i))return viewFish(i);
  if(!shop&&!seen.has(i)&&secret(i))return notify(ranks[rarity(i)]+' yang belum dijumpai. Cari di kedai, sawah atau pakej Limited');
  confirmFish(i)
 }
}
$('shop').onclick=$('cash').onclick=()=>list(true);$('collection').onclick=()=>list(false);
$('home').onclick=()=>{mode(false);if(stop)$('pause').click();syncLobby()};
$('profile').onclick=()=>{
 show('Profil pemain','<div class="hero">'+(user.owned.length?'<img alt="" src="'+thumbImg(user.fish)+'">':icon('medal'))+'<div><h3>Tahap '+(1+Math.floor(xp()/100))+'</h3><div class="meter"><i style="width:'+xp()%100+'%"></i></div><p>'+xp()%100+' / 100 XP · '+user.coins.toLocaleString('en-US')+' syiling</p></div></div><label>Nama pemain<input type="text" maxlength="18" id="nickname"></label><button id="store">Simpan</button><div id="cloud"></div><button id="backTitle">Menu utama</button>');
 $("backTitle").onclick=()=>location.reload();
 $('nickname').value=user.name;cloudView();$('store').onclick=()=>renameMe($('nickname').value.trim()||user.name)
};
// Missions count different designs, so free wild fish cannot be repeated for coins.
const goalList=()=>[...Array.from({length:20},(_,i)=>i+1),25,30,40,50,60,70,80,95,110,catalog.length],goalsReady=()=>{const have=kinds();return goalList().filter(n=>have>=n||user.claimed.includes(n)).length};
const kinds=()=>new Set(user.owned.map(designOf)).size,goalPrize=n=>n===1?250:n<=20?300:1000;
$('missions').onclick=()=>{
 const goals=goalList(),have=kinds();
 // Rewards that wait come first, then what is next, then what is done.
 const rank=n=>user.claimed.includes(n)?2:have>=n?0:1;
 show('Misi koleksi','<div class="goals">'+[...goals].sort((a,b)=>rank(a)-rank(b)||a-b).map(n=>{const k=rank(n);return '<article class="g'+k+'">'+icon(k===2?'tick':k?'chest':'reward')+'<span><b>Kumpul '+n+' jenis ikan</b><u class="meter"><i style="width:'+Math.min(100,100*have/n)+'%"></i></u></span><button data-goal="'+n+'" class="'+(k?'':'gold')+'" '+(k?'disabled':'')+'>'+(k===2?'Siap':k?have+' / '+n:'Tuntut '+goalPrize(n)+icon('coin'))+'</button></article>'}).join('')+'</div>');
 for(const b of $('inside').querySelectorAll('[data-goal]'))b.onclick=()=>{const n=+b.dataset.goal,y=panel.scrollTop;if(kinds()>=n&&!user.claimed.includes(n)){user.claimed.push(n);user.coins+=goalPrize(n);save();$('missions').click();panel.scrollTop=y}}
};
syncLobby();
