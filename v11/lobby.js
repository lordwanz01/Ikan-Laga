const saveKey='ikan-laga-v10',panel=$('panel');
const START=300; // coins of a new player
let user={name:'Pemain',coins:START,owned:[],fish:0,claimed:[]};
try{Object.assign(user,JSON.parse(localStorage.getItem(saveKey)))}catch{}
// Home-bred fish used to start at 100. They moved to BRED so the catalog can grow; older saves move once.
if(!user.ids){
 const move=id=>+id>=100&&+id<BRED?+id+BRED-100:+id;
 user.owned=user.owned.map(move);user.fish=move(user.fish);if(user.nextId)user.nextId=move(user.nextId);
 if(user.records)user.records=Object.fromEntries(Object.entries(user.records).map(([id,r])=>[move(id),r]));
 user.ids=BRED
}
let timer,rackOn=false,pvpOn=false; // rackOn: the Farm Saya screen (rack.js) is open, pvpOn: the Arena (pvp.js)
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
 window.closeRack?.();window.closePvp?.(); if(panel.open)panel.close();mode(false);choose(id);
 if(user.owned.includes(id)){user.fish=id;save()}mainMenu(false)
}
// Straight into the tank, for the owner's tests.
function acquire(id){if(!user.owned.includes(id)){if(user.owned.length>=user.slots)return slots();user.owned.push(id);record(id)}viewFish(id)}
// A fish that is not owned: what is known, and where to look.
function confirmFish(id){
 if(!user.owned.length)return starterView();
 if(giftFish.has(id))return $('missions').click();
 if(hartaFish(id))return hartaBook();
 if(limitedFish.has(id))return supportView();
 const k=rarity(id),sold=(!wildOnly(id)||kacaFree())&&id!==BABY&&[0,1,5].includes(k);
 show(catalog[id],'<img class="big dark q'+k+'" alt="" src="fish/'+(id+1)+'.webp"><p><b class="r'+k+'">'+types[id]+'</b> · Belum ada. '+(id===BABY?'Ini rupa anak ikan masa kecil.':sold?(kacaFree()?'Tunggu dia keluar di <b>kedai</b>, ':'Besarkan anak ikan <b>'+types[id]+'</b> dari kedai, ')+'biakkan, atau cari di Sawah Padi.':'Cari di Sawah Padi. '+hintOf(id)+'.')+'</p>'+(sold?'<button id="toShop" class="gold">Pergi ke kedai</button>':''));
 if(sold)$('toShop').onclick=kedaiGo
}
$('start').onclick=()=>{if(active===requested)confirmFish(active)};
const tag=(cls,text)=>'<em class="'+cls+'">'+text+'</em>';
function homeBred(){
 const ids=user.owned.filter(id=>id>=BRED);
 return ids.length?'<h3>Ikan awak</h3><section class="grid">'+ids.map(id=>'<button data-id="'+id+'" class="q'+rarity(id)+(id===user.fish?' on':'')+'">'+sexIcon(record(id))+'<img loading="lazy" alt="" src="'+thumbImg(id)+'"><b>'+esc(fishName(id))+'</b>'+tag('',id===user.fish?'Dalam akuarium':growOf(id)?growStage(id):record(id).no||record(id).siri?noOf(id):record(id).wild?'Ikan liar':'Generasi '+record(id).gen)+'</button>').join('')+'</section>':''
}
// Epic and better stay a question mark in the collection until they are found.
const secret=i=>[2,3,4].includes(rarity(i));
function list(){
 const seen=new Set(user.owned.map(designOf)),n=seen.size,all=catalog.map((_,i)=>i).filter(i=>!hiddenFish(i));
 const card=i=>{
  const mine=user.owned.includes(i),far=!mine&&!seen.has(i),head='<button data-id="'+i+'" class="q'+rarity(i)+(mine&&i===user.fish?' on':'')+(far?' far':'')+'">';
  if(far&&secret(i))return head+'<strong>?</strong><b>'+(hintOf(i)||(hartaFish(i)?hartaFrom(i):limitedFish.has(i)?'Limited · Sokong':'Belum jumpa'))+'</b></button>';
  return head+(mine?sexIcon(record(i)):far?icon('lock'):'')+'<img loading="lazy" decoding="async" alt="" src="thumb/'+(i+1)+'.webp"><small>#'+(i+1)+'</small><b>'+catalog[i]+'</b>'+tag('',mine?i===user.fish?'Dalam akuarium':'Pamerkan':seen.has(i)?'Ada dalam Ikan awak':giftFish.has(i)?'Hadiah hari ke-5':hartaFish(i)?hartaFrom(i):limitedFish.has(i)?'Limited':wildOnly(i)&&!(kacaFree()&&[0,1,5].includes(rarity(i)))?'Hanya di sawah':'Belum dimiliki')+'</button>'
 };
 // Common first, Mythic last.
 const rows=[0,5,1,2,3,4].map(k=>{const l=all.filter(i=>rarity(i)===k);return l.length?'<h3 class="r'+k+'">'+ranks[k]+' · '+l.filter(i=>seen.has(i)).length+'/'+l.length+'</h3><section class="grid">'+l.map(card).join('')+'</section>':''}).join('');
 show('Koleksi · '+n+'/'+all.length,'<div class="meter wide-meter"><i style="width:'+100*n/all.length+'%"></i></div>'+(user.owned.filter(id=>!growOf(id)).length>3?'<button id="koGo" class="gold">Kongsi koleksi</button>':'')+homeBred()+rows);
 if($('koGo'))$('koGo').onclick=()=>shareAll(list);
 window.ownerAll?.();
 for(const b of $('inside').querySelectorAll('[data-id]'))b.onclick=()=>{
  const i=+b.dataset.id;if(user.owned.includes(i))return viewFish(i);
  if(!seen.has(i)&&giftFish.has(i))return $('missions').click();
  if(!seen.has(i)&&hartaFish(i))return hartaBook();
  if(!seen.has(i)&&limitedFish.has(i))return supportView();
  if(!seen.has(i)&&secret(i))return notify(ranks[rarity(i)]+' di Sawah Padi. '+hintOf(i));
  confirmFish(i)
 }
}
$('shop').onclick=$('cash').onclick=()=>kedaiGo();$('collection').onclick=list;
$('home').onclick=()=>{mode(false);if(stop)$('pause').click();syncLobby()};
$('profile').onclick=()=>{
 show('Profil pemain','<div class="hero">'+(user.owned.length?'<img alt="" src="'+thumbImg(user.fish)+'">':icon('medal'))+'<div><h3>Tahap '+(1+Math.floor(xp()/100))+'</h3><div class="meter"><i style="width:'+xp()%100+'%"></i></div><p>'+xp()%100+' / 100 XP · '+user.coins.toLocaleString('en-US')+' syiling</p></div></div><label>Nama pemain<input type="text" maxlength="18" id="nickname"></label><button id="store">Simpan</button><div id="cloud"></div><button id="backTitle">Menu utama</button>');
 $("backTitle").onclick=()=>location.reload();
 $('nickname').value=user.name;cloudView();$('store').onclick=()=>renameMe($('nickname').value.trim()||user.name)
};
// Missions count different designs, so free wild fish cannot be repeated for coins.
const goalList=()=>[...Array.from({length:20},(_,i)=>i+1),25,30,40,50,60,70,80,95,110,KINDS],goalsReady=()=>{const have=kinds();return goalList().filter(n=>have>=n||user.claimed.includes(n)).length};
const kinds=()=>new Set(user.owned.map(designOf)).size,goalPrize=n=>n===1?250:n<=20?100:300; // 300 and 1,000 until 3 January: two thirds of all coins came from here
$('missions').onclick=()=>{
 const goals=goalList(),have=kinds();
 // Rewards that wait come first, then what is next, then what is done.
 const rank=n=>user.claimed.includes(n)?2:have>=n?0:1;
 const daily=!learning()&&user.owned.length?taskBox():'',first=giftReady();
 show('Misi & Ganjaran',(first?'':daily)+giftBox()+(first?daily:'')+'<div class="goals">'+[...goals].sort((a,b)=>rank(a)-rank(b)||a-b).map(n=>{const k=rank(n);return '<article class="g'+k+'">'+icon(k===2?'tick':k?'chest':'reward')+'<span><b>Kumpul '+n+' jenis ikan</b><u class="meter"><i style="width:'+Math.min(100,100*have/n)+'%"></i></u></span><button data-goal="'+n+'" class="'+(k?'':'gold')+'" '+(k?'disabled':'')+'>'+(k===2?'Siap':k?have+' / '+n:'Tuntut '+goalPrize(n)+icon('coin'))+'</button></article>'}).join('')+'</div>');
 giftWire();taskWire();
 for(const b of $('inside').querySelectorAll('[data-goal]'))b.onclick=()=>{const n=+b.dataset.goal,y=panel.scrollTop;if(kinds()>=n&&!user.claimed.includes(n)){user.claimed.push(n);user.coins+=goalPrize(n);save();$('missions').click();panel.scrollTop=y}}
};
syncLobby();

// The page itself never moves. Safari on the iPhone scrolls it under the finger even when it says overflow:hidden, and the game slides off the screen.
// A finger may only move what is meant to scroll: a window or list with more in it than it shows.
{const rolls=e=>{for(;e&&e!==document.body&&e.nodeType===1;e=e.parentElement){const s=getComputedStyle(e);if(e.matches('input,textarea,select')||/auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+1||/auto|scroll/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+1)return true}return false};
 let free=false;document.addEventListener('touchstart',e=>{free=rolls(e.target)},{passive:true,capture:true});
 document.addEventListener('touchmove',e=>{if(!free&&e.cancelable)e.preventDefault()},{passive:false});
 const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''),home2=()=>{if(typing())return;if(scrollX||scrollY)scrollTo(0,0);for(const e of [document.documentElement,document.body,document.querySelector('main')])if(e.scrollTop||e.scrollLeft)e.scrollTop=e.scrollLeft=0};
 document.addEventListener('scroll',e=>{const x=e.target;if(x===document||x===document.body||x.tagName==='MAIN'||x.tagName==='HTML')home2();else if(x.nodeType===1&&(x.scrollTop||x.scrollLeft)&&/hidden|clip/.test(getComputedStyle(x).overflowY)&&!typing())x.scrollTop=x.scrollLeft=0},true);
 document.addEventListener('focusout',()=>setTimeout(home2,250));addEventListener('orientationchange',()=>setTimeout(home2,350));window.visualViewport?.addEventListener('resize',()=>setTimeout(home2,120))}
