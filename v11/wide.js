const app=document.querySelector('main');
const labels=['Penjagaan Ikan','Pembiakan','Kedai','Pertandingan Kecantikan','Farm Saya','Misi & Ganjaran','Eksplorasi','Laga Ikan'];
const previews=['Beri makan dan periksa kesihatan ikan.','Pilih pasangan dan besarkan anak ikan.','','Hantar ikan ke pertandingan kecantikan.','','','Terokai sungai dan paya Malaysia.','Pilih ikan untuk berlawan secara simulasi.'];
const wideScreen=()=>innerWidth>innerHeight;
async function immersive(){
 try{
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  if(screen.orientation?.lock)await screen.orientation.lock('landscape')
 }catch{}
}
$('full').onclick=async()=>{
 if(document.fullscreenElement){stayThin=true;try{await document.exitFullscreen()}catch{}return}
 stayThin=false;
 await immersive();
 if(!document.fullscreenElement)show('Skrin penuh','<p>Paparan ini tidak menyokong skrin penuh. Buka pautan game dalam Chrome dan putar telefon untuk lebih ruang.</p>')
};
function updateHeader(){
 refreshPet();
 $('nick').textContent=user.name;window.dressUp?.();
 $('rank').textContent='Lv. '+(1+Math.floor(xp()/100));
 $('progress').style.width=xp()%100+'%';$('xp').title=xp()%100+' / 100 XP';$('portrait').style.backgroundImage='url('+thumbImg(user.owned.length?user.fish:BABY)+'),radial-gradient(#156164,#001419)';
 $('balance').textContent=user.coins.toLocaleString('en-US')
}
function mainMenu(load=true){
 if(panel.open)panel.close();
 app.classList.add('wide');
 $('turn').hidden=true;$('hub').hidden=false;$('returnHub').hidden=true;
 app.classList.add("live");stop=false;updateHeader();resize();if(load)choose(user.owned.length?user.fish:requested)
}
function enterTank(load=true){
 app.classList.remove("live");stop=false;wReset();
 if(panel.open)panel.close();
 $('hub').hidden=true;$('returnHub').hidden=false;
 resize();mode(false);syncLobby();
 if(load&&active<0)choose(user.fish)
}
// An iPhone does not let a page turn the screen, and its keyboard follows the phone: turned by hand, all of it lies sideways.
const noLock=/iPhone|iPod/.test(navigator.userAgent);
if(noLock){$('turn').querySelector('h3').textContent='Pusing telefon awak melintang';$('turn').querySelector('p').innerHTML='Kalau skrin tak ikut pusing, buka Pusat Kawalan dan matikan <b>kunci putaran</b>.';$('land').textContent='Main terus'}
function startGame(){
 if(!opening)return;
 opening=false;app.classList.remove('opening');t=last=0;
 if(sessionStorage.getItem('pindah')){sessionStorage.removeItem('pindah');setTimeout(()=>notify(user.by?'Alamat game dah bertukar. Masuk dengan Google semula ya':'Alamat game dah bertukar. Semua ikan awak ikut sekali'),1800)}
 if(wideScreen()){mainMenu();immersive()}else $('turn').hidden=false
}
$('play').onclick=startGame;
$('land').onclick=async()=>{
 mainMenu();
 try{
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  if(!wideScreen()&&screen.orientation?.lock)await screen.orientation.lock('landscape')
 }catch{/* The rotated layout remains available without orientation lock. */}
};
window.addEventListener('resize',()=>{
 if(!opening&&!$('turn').hidden&&wideScreen())mainMenu()
});
// A phone turned by hand keeps the browser's bars and leaves the game a thin strip. One press gives it the whole screen.
let stayThin=false;
const thin=()=>wideScreen()&&!document.fullscreenElement&&document.fullscreenEnabled&&matchMedia('(pointer:coarse)').matches&&document.activeElement?.tagName!=='INPUT'&&innerHeight<Math.min(screen.width,screen.height)*.82;
function checkThin(){
 const d=$('widen'),busy=opening||$('typing').open||$('naming').open||typeof tripOn!=='undefined'&&(tripOn||arenaOn||farmOn||rackOn||pvpOn);
 if(d.open){if(!thin())d.close()}else if(!stayThin&&!busy&&thin())d.showModal()
}
$('widen').onclick=async e=>{if(e.target.id==='widenNo'){stayThin=true;$('widen').close();return}await immersive();if(!document.fullscreenElement)stayThin=true;$('widen').close()};
// Chrome drops the full screen when the player looks at another app. The next press in the game brings it back, unless the player turned it off.
addEventListener('click',e=>{
 if(opening||stayThin||document.fullscreenElement||!document.fullscreenEnabled||!$('turn').hidden||!matchMedia('(pointer:coarse)').matches||matchMedia('(display-mode: fullscreen)').matches)return;
 if(e.target.closest?.('dialog,#full,#google,#play,#land')||document.querySelector('dialog[open]')&&!panel.open)return;
 immersive()
});
addEventListener('resize',()=>setTimeout(checkThin,350));document.addEventListener('fullscreenchange',()=>setTimeout(checkThin,600));setInterval(()=>{if(!document.hidden)checkThin()},1500);
$('returnHub').onclick=mainMenu;
$('account').onclick=()=>$('profile').click();
$('balance').onclick=()=>kedaiGo();
$('prefs').onclick=()=>{
 $('settings').click();
 const back=document.createElement('button');back.innerHTML=icon('house')+'Skrin mula';back.onclick=()=>location.reload();$('inside').append(back);window.ownerButtons?.()
};
user.slots=Math.max(3,user.slots||0,user.owned.length);
const MAX_SLOTS=300;
user.records??={};user.items??={food:10,medicine:3,toy:5};user.items.vitamin??=1;
// Chosen by the owner, one letter for each fish. The five numbered fish are all Legendary. The one Mythic is number 124.
const types='LLCUEERREURUUUCCCLRRUCREURULEEELCRURCRURRRUUEUUURCUERRERREERCRRREEEEUURRRRUEEREERERRRURURUERCELLRUECURURULUUEEUCCCLUUUUUURUMLLEELLCCCCUUUUURRRRRRRRRCCCCUUUURRRRRRRREEEEEEEECCCCUUUURRRRRRRREEEEEEEELLLLLLLLLMMMMMRURUELRUERUUUUERRRERERELRELMMMMML'.split('').map(k=>({C:'Common',U:'Uncommon',R:'Rare',E:'Epic',L:'Legendary',M:'Mythic'})[k]);
// Numbers in saves, styles, sounds and on the server follow this list, so Uncommon came last. step() puts it between Common and Rare.
const ranks=['Common','Rare','Epic','Legendary','Mythic','Uncommon'],step=r=>r===5?.5:r;
// PUSAKA only comes out of the locked chest (harta.js), with a running number in record.siri.
// setFish are the prizes of the three sets in Buku Sawah, one each; hartaFish(id): any fish that only the book gives.
// Mythic and swampFish only live in the swamps; limitedFish only come from support.js, giftFish from the five-day gift (gift.js).
const PUSAKA=125,setFish=[126,127,128],hartaFish=id=>id===PUSAKA||setFish.includes(id),giftFish=new Set([124]),limitedFish=new Set([17,31,94,95,114,129,...Array.from({length:KAIL+BAKA+2},(_,i)=>KINDS+i),...giftFish,PUSAKA,...setFish]),swampFish=new Set([96,98,100,101,104,105,106,108,115,116,118,119,121,122]),wildOnly=id=>types[id]==='Mythic'||swampFish.has(id);
function record(id){
 return user.records[id]??={nickname:'',sex:Math.random()<.5?'Jantan':'Betina',born:Date.now(),last:Date.now(),food:65,health:90,joy:75,weight:1+Math.random()*1.6,length:3+Math.random()*1.7,wins:0}
}
user.owned=user.owned.filter(id=>id>=0&&id<catalog.length||id>=BRED&&user.records[id]);
if(user.owned.length&&!user.owned.includes(user.fish))user.fish=user.owned[0];
user.owned.forEach(record);
// Rarities changed on 27 December 2026. Fish bought before that keep the strength they had.
if(!user.rv){for(const id of user.owned){const r=user.records[id];if(id<BRED&&id!==BABY&&r.hpG==null)r.hpG=r.atkG=50+5*'CRELM'.indexOf('ERRERCRCERRCCERLREELCCECCECCRMRLRCCCRCRCCCCRCCCCCCRERRCRCRCCERCCRRRRLCEECEEEEERRLLERRCCCLELCRMMELEMRLLEEMLLELERRMEELMELLELM'[id])}user.rv=1}
// Fish 50 used to be Legendary. Players who had one keep its strength.
if(user.records[BABY]&&user.records[BABY].hpG==null)user.records[BABY].hpG=user.records[BABY].atkG=65;
function refreshPet(){
 const owned=user.owned.length,id=owned?user.fish:requested;
 $('pet').innerHTML=owned?esc(fishName(id))+(user.records[id]?.no?' <u class="no">No. '+String(user.records[id].no).padStart(2,'0')+'/'+user.records[id].of+'</u>':user.records[id]?.siri?' <u class="no">'+noText(user.records[id].siri)+'</u>':''):'Ambil ikan pertama';
 $('older').disabled=$('newer').disabled=owned===1;
 $('older').hidden=$('newer').hidden=owned<2;
}
function wReset(){if($('pause').getAttribute('aria-pressed')==='true')$('pause').click()}
// The background of the main menu that comes with Raja Lubuk. It lies under the water of the tank.
const lubuk=document.createElement('div');lubuk.id='lubuk';$('tank').before(lubuk);let lubukOn=false;
function lubukShow(on){if(on!==lubukOn){lubukOn=on;if(on)lubuk.classList.add('has');lubuk.classList.toggle('on',on)}}
function drawLive(now){
 lubukShow(isRaja(active));
 const step=Math.min(.06,(now-last)/1000);t+=step;last=now;
 g.clearRect(0,0,w,h);
 for(const [u,v,r] of particles){
  const x=w*u+6*sin(t+v*33),y=h*((v+1-t*(.016+.027*r)%1)%1);
  g.beginPath();g.arc(x,y,r>.9?h*.006:r*.9,0,2*PI);
  if(r>.9){g.strokeStyle='#d3ffff65';g.stroke();g.fillStyle='#edffffa1';g.fillRect(x-1,y-1,1,1)}
  else{g.fillStyle='#ddffff48';g.fill()}
 }
 if(active!==requested)return;
 const size=Math.min(w*.43,h*.69,h*.56*bounds[picOf(active)][2]/bounds[picOf(active)][3])*sizeOf(active);
 const side=size/.84,big=isGiant(active);if(!big)pose(original,c,t,8,side*cv.width/w);else giantLive(step,w*.1/side,'menu');
 g.save();g.translate(big?w*.48+GS.x*side:w*(.5+.033*sin(t*.48)),h*((big?.455:.44)+(big?.01:.018)*sin(t*.94))+(big?GS.y*side:0));g.rotate(tilt);
 if(big){GA.box=[w*.48+GS.x*side,h*.455,size];giantAt(g,side,side*cv.width/w,original)}
 else g.drawImage(layer,-side/2,-side/2,side,side);g.restore()
}
function cycle(delta){
 const ids=user.owned,n=ids.length;
 if(!n){choose(requested+delta);refreshPet();return}
 if(n>1)viewFish(ids[(ids.indexOf(user.fish)+delta+n)%n])
}
$('older').onclick=()=>cycle(-1);$('newer').onclick=()=>cycle(1);
$('pet').onclick=()=>user.owned.length?care():confirmFish(requested);
$('album').onclick=list;
$('look').onclick=()=>enterTank();
function slots(){
 show('Tangki ikan',purse()+'<div class="hero">'+icon('tank')+'<div><h3>'+user.owned.length+' / '+user.slots+' slot</h3><div class="meter"><i style="width:'+100*user.owned.length/user.slots+'%"></i></div><p>Tiga slot pertama percuma. Setiap ikan guna satu slot.</p></div></div><button id="upgrade" class="gold">Tambah 1 slot · 250'+icon('coin')+'</button><button id="slotSell">Jual ikan</button><button id="mine">Buka Farm Saya</button>');$('slotSell').onclick=()=>sellView(slots);
 $('upgrade').disabled=user.slots>=MAX_SLOTS||user.coins<250;
 if(user.slots>=MAX_SLOTS)$('upgrade').textContent='Slot maksimum';
 $('upgrade').onclick=()=>{if(user.coins<250||user.slots>=MAX_SLOTS)return;user.slots++;user.coins-=250;save();slots()};
 $('mine').onclick=()=>openRack()
}
const supplies=[['food','Pelet (bungkus 5 biji)',5,20],['medicine','Ubat',2,40],['toy','Mainan',3,15],['vitamin','Vitamin',1,300]];
const goods=[['bowl','Pelet','Makanan ikan','bungkus'],['medicine','Ubat','Untuk ikan sakit','botol'],['mirror','Cermin','Untuk ikan bosan','keping'],['vitamin','Vitamin','Anak ikan cepat besar','botol']];
function decay(r){
 const hours=Math.max(0,Math.floor((Date.now()-r.last)/3600000));
 if(hours){if(!r.grow)r.food=Math.max(0,r.food-hours*4);r.joy=Math.max(0,r.joy-hours*2);for(const k of ['shine','vigor','ripe'])if(r[k])r[k]=Math.max(0,r[k]-hours*2);r.health=Math.max(15,r.health-Math.max(0,hours-2)*(r.food<25&&!r.grow?2:0));r.last+=hours*3600000;save()}
}
const bredValue=x=>Math.max(15,50+(strength(x)-50)*4+step(ranks.indexOf(types[x.look]))*15)+(types[x.look]==='Mythic'?2000:0);
// Fish of Joran Atuk go for a small fixed price (by rarity, in the order of ranks), or catching and selling would beat everything else.
const JORAN_VALUE=[20,50,90,200,0,30];
// A fish the player found in the field himself is worth the walk: its price goes by rarity (order of ranks). Bred ones and those of the shop keep the small price, or breeding would print coins.
const WILD_VALUE=[50,200,500,2000,5000,80],fromField=x=>!!x.wild&&!(x.gen>1)&&x.look<KINDS;
const fishValue=id=>id>=BRED&&fromField(record(id))&&!pancingFish(designOf(id))&&designOf(id)!==MOYANG?Math.round(Math.max(WILD_VALUE[rarity(id)],bredValue(record(id)))*record(id).health/100):pancingFish(designOf(id))?JORAN_VALUE[rarity(id)]:Math.round((id<BRED?200+step(rarity(id))*70:bredValue(record(id)))*record(id).health/100);
// Fish that can be neither sold nor bred: numbered ones and the gift.
const kept=id=>!!record(id).no||designOf(id)===MOYANG||designOf(id)===HULU||giftFish.has(designOf(id))||hartaFish(record(id).look)||pancingFish(designOf(id))&&(rarity(id)===4||!!record(id).siri);
// Before they leave: the free tank each came with goes too, and the next one of the kind that bites is kept again (kailStock).
function joranSold(ids){for(const id of ids){const look=designOf(id);if(growOf(id)||!pancingFish(look))continue;user.slots=Math.max(3,user.slots-1);if(user.pancing&&!user.owned.some(n=>!ids.includes(n)&&designOf(n)===look))(user.pancing.sold??={})[look-KINDS]=1}}
// Selling many at once: grown fish only, by rarity and then by kind, the strongest of a kind first. One fish always stays, and the rare ones ask twice.
const sellable=id=>!growOf(id)&&!kept(id);
let sellTab=-1;
function sellView(back=null,done=0){
 const all=user.owned.filter(sellable),tabs=[0,5,1,2,3,4].filter(k=>all.some(id=>rarity(id)===k));if(!tabs.includes(sellTab))sellTab=-1;
 const ids=all.filter(id=>sellTab<0||rarity(id)===sellTab).sort((a,b)=>step(rarity(a))-step(rarity(b))||designOf(a)-designOf(b)||strength(genes(b))-strength(genes(a))),pick=new Set;let sure=false;
 // Spare fish: of every kind the strongest male and the strongest female stay, and the fish in the tank.
 const best=new Map;for(const id of user.owned.filter(id=>!growOf(id))){const k=designOf(id)+record(id).sex,was=best.get(k);if(was===undefined||strength(genes(id))>strength(genes(was)))best.set(k,id)}
 const stay=new Set([...best.values(),user.fish]),spare=ids.filter(id=>!stay.has(id));
 const cell=id=>'<button data-pick="'+id+'" aria-pressed="false"><img alt="" loading="lazy" src="'+thumbImg(id)+'"><b>'+esc(fishName(id))+'</b><span>'+sexIcon(record(id))+strength(genes(id))+(id===user.fish?' · Utama':'')+'</span><i>'+icon('coin')+fishValue(id)+'</i></button>';
 show('Jual ikan',(done?'<p><b>+'+done.toLocaleString('en-US')+' syiling!</b></p>':'')+(all.length?'<div class="sellTabs">'+[-1,...tabs].map(k=>'<button data-tab="'+k+'" class="'+(k<0?'':'r'+k)+'" aria-pressed="'+(k===sellTab)+'">'+(k<0?'Semua':ranks[k])+' '+(k<0?all.length:all.filter(id=>rarity(id)===k).length)+'</button>').join('')+'</div>'
  +tabs.filter(k=>sellTab<0||k===sellTab).map(k=>(sellTab<0?'<h3 class="r'+k+'">'+ranks[k]+'</h3>':'')+'<section class="sellGrid">'+ids.filter(id=>rarity(id)===k).map(cell).join('')+'</section>').join('')+'<p class="sellTip">Ikan yang awak cari sendiri di <b>Sawah</b> paling mahal. Lagi rare, lagi tinggi.</p>':'<p>Belum ada ikan dewasa yang boleh dijual. Anak ikan boleh dijual bila dah besar.</p>')
  +'<div id="sellBar"><button id="sellGo" class="gold" disabled>Pilih ikan dahulu</button>'+(spare.length?'<button id="sellSpare">Pilih berulang ('+spare.length+')</button>':'')+'<small id="sellNote" hidden>Setiap jenis, jantan dan betina paling kuat tak dipilih.</small><button id="sellBack" hidden>Kembali</button></div>');$('sellBack').onclick=back||(()=>panel.close());
 for(const b of $('inside').querySelectorAll('[data-tab]'))b.onclick=()=>{sellTab=+b.dataset.tab;sfx('swipe');sellView(back);panel.scrollTop=0};
 if($('sellSpare'))$('sellSpare').onclick=()=>{const on=spare.some(id=>!pick.has(id));pick.clear();if(on)for(const id of spare)pick.add(id);for(const e of $('inside').querySelectorAll('[data-pick]'))e.setAttribute('aria-pressed',pick.has(+e.dataset.pick));sfx('tap');draw();$('sellNote').hidden=!on};
 const total=()=>[...pick].reduce((n,id)=>n+fishValue(id),0),draw=()=>{sure=false;$('sellGo').disabled=!pick.size;$('sellGo').textContent=pick.size?'Jual '+pick.size+' ikan · '+total().toLocaleString('en-US')+' syiling':'Pilih ikan dahulu'};
 for(const e of $('inside').querySelectorAll('[data-pick]')){e.onclick=()=>{const id=+e.dataset.pick;if(pick.has(id))pick.delete(id);else if(user.owned.length-pick.size<2){sfx('no');return notify('Simpan sekurang-kurangnya seekor ikan')}else pick.add(id);sfx('tap');e.setAttribute('aria-pressed',pick.has(id));draw()}}
 $('sellGo').onclick=()=>{
  if(!sure){const rare=[...pick].filter(id=>step(rarity(id))>=2).length;sure=true;sfx(rare?'no':'tap');$('sellGo').textContent=(rare?'Ada '+rare+' ikan Epic ke atas! ':'')+'Tekan sekali lagi untuk jual';return}
  const out=[...pick].filter(id=>user.owned.includes(id)&&sellable(id));if(!out.length||user.owned.length-out.length<1)return;
  const sum=out.reduce((n,id)=>n+fishValue(id),0);joranSold(out);user.owned=user.owned.filter(id=>!pick.has(id)||!out.includes(id));for(const id of out)delete user.records[id];user.coins+=sum;
  if(!user.owned.includes(user.fish)){user.fish=user.owned[0];choose(user.fish)}
  save();sfx('coin');if(typeof rackOn!=='undefined'&&rackOn)drawRack();sellView(back,sum)
 };
}
function sell(id,back=care){
 const price=fishValue(id);
 show('Jual '+fishName(id)+'?','<p>Awak akan dapat '+price+' syiling. Rekod ikan ini akan dipadam dan tidak boleh dikembalikan.</p>'+(pancingFish(designOf(id))?'<p><b>Ikan Joran Atuk:</b> tangki percuma dia ikut pergi. Album tetap dikira, dan kalau awak pancing dia lagi, dia masuk akuarium semula.</p>':'')+'<button id="sellYes">Jual · '+price+' syiling</button><button id="sellNo">Batal</button>');
 $('sellNo').onclick=back;
 $('sellYes').onclick=()=>{
  if(user.owned.length<2||!user.owned.includes(id)||kept(id))return;
  joranSold([id]);user.owned=user.owned.filter(n=>n!==id);user.coins+=price;delete user.records[id];
  viewFish(user.owned[0]);notify('Ikan dijual　+'+price+' syiling')
 }
}
// Medicine and food for every fish at once. One bottle makes a fish all well here; what is missing is bought. With too few coins as many as they pay for.
const sickFish=()=>user.owned.filter(id=>record(id).health<SICK),hungryFish=()=>user.owned.filter(id=>record(id).food<70);
function careAll(back=null,some=user.owned){
 user.owned.forEach(id=>decay(record(id)));
 const sick=sickFish().filter(id=>some.includes(id)),hungry=hungryFish().filter(id=>some.includes(id)),close=()=>{if(back)back();else{panel.close();if(rackOn)drawRack()}};
 if(!sick.length&&!hungry.length){notify('Semua ikan sihat dan kenyang');return close()}
 const buy=Math.max(0,sick.length-user.items.medicine),food=Math.max(0,hungry.reduce((n,id)=>n+pelletsFor(id),0)-foodLeft('pellet')),packs=Math.ceil(food/PACK/PELLET_PACKS),cost=buy*BOTTLE+packs*PACK_COST,poor=user.coins<cost;
 show('Jaga semua ikan',purse()+'<div class="caAll">'+(sick.length?'<div>'+icon('medicine')+'<b>'+sick.length+'</b><span>ikan sakit</span></div>':'')+(hungry.length?'<div>'+icon('bowl')+'<b>'+hungry.length+'</b><span>ikan lapar</span></div>':'')+'</div><p>'+(sick.length?'Sebotol ubat untuk seekor, terus sihat 100%. ':'')+'Barang yang ada dalam beg diguna dulu.'+(poor?' <b>Syiling tak cukup untuk semua</b>, jadi kita jaga seberapa yang boleh.':'')+'</p><button id="caGo" class="gold">'+(poor?'Jaga seberapa boleh':sick.length?hungry.length?'Rawat dan beri makan':'Rawat semua':'Beri makan semua')+(cost&&!poor?' · '+cost.toLocaleString('en-US')+icon('coin'):'')+'</button>');
 $('caGo').onclick=()=>{
  let well=0;const fed=new Set;
  for(const id of sick){if(user.items.medicine>0)user.items.medicine--;else if(user.coins>=BOTTLE)user.coins-=BOTTLE;else break;record(id).health=100;well++}
  for(const id of hungry){while(pelletsFor(id)>0){if(!foodLeft('pellet')){if(user.coins<PACK_COST)break;user.coins-=PACK_COST;user.items.food+=PELLET_PACKS}if(!feedOne(id))break;fed.add(id)}}
  save();sfx(well||fed.size?'found2':'no');notify(well||fed.size?[well?well+' ikan dah sihat':'',fed.size?fed.size+' ikan dah makan':''].filter(Boolean).join(' · '):'Syiling tak cukup');close()
 }
}
const BOTTLE=20;
// The one thing worth doing for this fish now: [why, button, action].
function nextCare(id){
 const r=record(id),g=growOf(id),want=g&&g.hue<g.size?['kutu','cacing','jentik']:['jentik','cacing','kutu'],live=want.find(k=>foodLeft(k)>0),feed=()=>{farmFood=live||'pellet';feedRoom()};
 if(r.food<=25)return ['Dia lapar!','Beri makan',feed];
 if(r.health<SICK)return ['Dia kurang sihat.',user.items.medicine?'Beri ubat':'Beli ubat',()=>user.items.medicine?treat('medicine'):shopView()];
 if(g){
  if(r.food<70)return [live?'Beri makanan hidup, dia cepat besar.':'Beri makan supaya dia terus membesar.','Beri makan',feed];
  if(live&&r.food<96)return ['Beri makanan hidup, dia cepat besar.','Beri makan',feed];
  if(user.items.vitamin>0)return ['Guna vitamin, terus membesar +25%.','Guna',()=>useVitamin(id)];
  return ['Dia kenyang dan sedang membesar. Sambil tunggu:','Cari makanan',foodMenu]
 }
 if(r.food<70)return ['Beri makan supaya dia kuat.','Beri makan',feed];
 if(r.joy<BORED&&user.items.toy)return ['Dia bosan. Tunjuk cermin.','Main',()=>treat('toy')];
 return ['Dia sihat dan kuat!','Pergi berlaga',arenaMenu]
}
// Below these a fish needs medicine or its mirror; above them neither can be used up.
const SICK=70,BORED=50;
// The same for the whole game, shown on the main menu.
function nextStep(){
 if(!user.owned.length)return ['Ambil ikan pertama awak',()=>confirmFish(requested)];
 if(user.trip?.bucket.length)return ['Simpan ikan dalam baldi',()=>tripMenu()];
 if(broodStage()?.key==='ready')return ['Anak ikan sudah besar',breedMenu];
 const id=user.fish,r=record(id),g=growOf(id);
 if(r.food<=(g?50:25))return ['Beri makan ikan',care];
 if(!learning()&&!user.trip.lucky&&nets()>0&&user.owned.length<user.slots)return ['Ikan EPIC menunggu di sawah!',()=>tripMenu()];
 if(user.claimed.length<goalsReady())return ['Ambil ganjaran misi',()=>$('missions').click()];
 if(giftReady())return ['Ambil hadiah harian',()=>$('missions').click()];
 if(taskWaits())return ['Ambil ganjaran misi harian',()=>$('missions').click()];
 if(legendNow(skyNow())&&nets()>0&&user.owned.length<user.slots)return ['Legendary sedang keluar di sawah!',()=>tripMenu()];
 if(g&&g.size>=MID&&user.arena.rung<=YOUNG_RUNG&&r.health>=SICK)return ['Lawan '+rivals[user.arena.rung][0],()=>arenaMenu()];
 const job=nextTask();if(job)return job;
 if(user.owned.length<2&&user.owned.length<user.slots&&user.coins>=(kacaFree()?KACA_COST:FRY_COST)[0])return [kacaFree()?'Beli seekor lagi ikan':'Beli seekor lagi anak ikan',kedaiGo];
 if(nets()>0&&user.owned.length<user.slots)return ['Cari ikan di Sawah Padi',()=>tripMenu()];
 if(g)return [g.size<MID?'Besarkan anak ikan':'Besarkan ikan sampai dewasa',care];
 return ['Lawan seterusnya di Laga Ikan',()=>arenaMenu()]
}
function guide(){const b=$('todo');if(!b||typeof broodStage!=='function'||typeof growth==='undefined'||typeof giftReady!=='function'||$('hub').hidden)return;const [t,f]=nextStep();b.textContent='Seterusnya: '+t;b.onclick=f}
setInterval(guide,1000);
const growing=g=>(g.size+g.hue)/2;
function careHelp(){
 user.trained.jaga=1;save();
 show('Cara jaga ikan','<div class="howto">'+[['bowl','Lapar','Beri makan. Ikan kenyang membesar, ikan lapar berhenti membesar.'],['shine','Membesar','Kecil, sederhana, dewasa. Masa dewasa baru nampak rupa sebenar.'],['vitamin','Nak cepat?','Tangkap jentik-jentik atau kutu air, atau guna vitamin.'],['medicine','Kurang sihat','Ubat cuma boleh guna bila kesihatan bawah '+SICK+'%.'],['mirror','Bosan','Cermin cuma boleh guna bila gembira bawah '+BORED+'%.']].map(([i,a,b])=>'<div>'+icon(i)+'<span><b>'+a+'</b>'+b+'</span></div>').join('')+'</div><button id="careOk" class="gold">Faham</button>');
 $('careOk').onclick=care
}
function care(){
 if(!user.owned.length)return confirmFish(requested);
 if(!learning()&&!user.trained.jaga)return careHelp();
 const id=user.fish,r=record(id),now=Date.now(),age=Math.max(0,Math.floor((now-r.born)/86400000));
 decay(r);growTime(r);if(r.grow&&r.grow.size>=100&&r.grow.hue>=100)return grownNow(id);
 const older=Math.min(age,60),g=growOf(id),big=sizeOf(id),sick=r.health<SICK,bored=r.joy<BORED;
 // Two bars. Illness and boredom show up only when they are a problem.
 const bars=[['bowl','Kenyang',r.food],...g?[['shine','Membesar',growing(g)]]:sick?[]:[['health','Kesihatan',r.health]],...sick?[['health','Sakit! Kesihatan',r.health]]:[],...bored?[['joy','Bosan! Gembira',r.joy]]:[]];
 const extra=g?[]:[['shine','Warna cantik',r.shine||0,'kutu air'],['vigor','Tenaga laga',r.vigor||0,'jentik-jentik'],['ripe','Sedia biak',r.ripe||0,'cacing sutera']];
 const data=[['Umur',age+' hari'],['Kekuatan',strength(genes(id))],r.wild?['Asal',r.wild]:['Generasi',genes(id).gen],['Berat',((r.weight+older*.018)*big**2).toFixed(2)+' g'],['Panjang',((r.length+older*.03)*big).toFixed(1)+' cm'],['Menang laga',r.wins],['Piala',(r.medals||[]).reduce((a,b)=>a+b,0)],...r.no?[['Nombor',noOf(id)]]:kept(id)?[['Asal',pancingFish(designOf(id))||designOf(id)===MOYANG?'Joran Atuk':hartaFish(designOf(id))?'Harta Kampung':'Hadiah hari ke-5']]:[['Nilai jual',fishValue(id)+' syiling']]];
 const [say,label,act]=nextCare(id),at=g?g.size<MID?0:1:2;
 show('Penjagaan',(window.bakaOn&&!learning()&&young().some(n=>n!==id)?kidBox(young()):'')+'<div class="keeper"><figure class="q'+rarity(id)+'"><img alt="" style="transform:scale('+Math.min(1.12,big)+')" src="'+fishImg(id)+'"><figcaption>'+sexIcon(r)+'<b>'+esc(fishName(id))+'</b><em class="r'+rarity(id)+'">'+(g?'':types[designOf(id)]+(r.no?' · '+noOf(id):''))+'</em></figcaption></figure><div>'
  +(g?'<ol class="steps">'+['Kecil','Sederhana','Dewasa'].map((n,k)=>'<li class="'+(k<at?'done':k===at?'now':'')+'">'+n+'</li>').join('')+'</ol>':'')
  +'<div class="bars">'+bars.map(([i,n,v])=>'<div data-bar="'+n+'">'+icon(i)+'<span>'+n+'<b>'+Math.round(v)+'%</b><u class="meter"><i style="width:'+v+'%"></i></u></span></div>').join('')+'</div>'+(g?'<p id="growNote">'+growNote(id)+'</p>':'')
  +'<div class="todo" '+(user.tut>1&&user.tut<9?'hidden':'')+'><span><small>Buat sekarang</small><b id="todoSay">'+say+'</b></span><button id="todoGo" class="gold">'+label+'</button></div>'+'</div></div>'
  +'<div class="acts"><button id="feed">'+icon('bowl')+'Beri makan</button><button id="wildFood">Cari makanan</button>'+(g?'<button id="vitamin">'+icon('vitamin')+'Vitamin · '+user.items.vitamin+'</button>':'')+(sick?'<button id="heal">'+icon('medicine')+'Ubat · '+user.items.medicine+'</button>':'')+(!learning()&&sickFish().length>1?'<button id="healAll">'+icon('medicine')+'Rawat semua · '+sickFish().length+'</button>':'')+(bored?'<button id="playpet">'+icon('mirror')+'Cermin · '+user.items.toy+'</button>':'')+'<button id="careHow">Cara jaga ikan</button>'+(user.owned.length>1&&sellable(id)?'<button id="sellFish">Jual ikan · '+fishValue(id)+icon('coin')+'</button>':'')+'</div>'
  +'<details class="more"><summary>Maklumat dan nama ikan</summary>'+(extra.length?'<div class="bars">'+extra.map(([i,n,v,f])=>'<div>'+icon(i)+'<span>'+n+' · beri '+f+'<b>'+Math.round(v)+'%</b><u class="meter"><i style="width:'+v+'%"></i></u></span></div>').join('')+'</div>':'')+'<div class="care">'+data.map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div><input type="text" id="petname" placeholder="Nama ikan" maxlength="20" aria-label="Nama ikan"><button id="rename">Simpan nama</button><button id="stock">Beg Barang</button>'+(user.owned.length>1&&!kept(id)&&g?'<button id="sellFish">Jual anak ikan</button>':'')+'</details>');
 fishArrows(id,n=>{user.fish=n;save();choose(n);care()});
 $('todoGo').onclick=act;$('careHow').onclick=careHelp;
 if(user.owned.length>1&&!kept(id))$('sellFish').onclick=()=>sell(id);
 $('petname').value=fishName(id);$('rename').onclick=()=>{const name=$('petname').value.trim().slice(0,20);r.nickname=name===plainName(id)?'':name;save();panel.close()};
 $('stock').onclick=inventory;if(g)$('vitamin').onclick=()=>user.items.vitamin?useVitamin(id):shopView();
 $('feed').onclick=feedRoom;$('wildFood').onclick=foodMenu;
 if(sick)$('heal').onclick=()=>user.items.medicine?treat('medicine'):shopView();
 if($('healAll'))$('healAll').onclick=()=>careAll(care);
 if(bored)$('playpet').onclick=()=>user.items.toy?treat('toy'):shopView()
}
// Arrows beside the picture of a fish (and a swipe over it) go to the one before or after it, without leaving the window.
function fishArrows(id,go){
 const f=$('inside').querySelector('.keeper figure'),all=user.owned,n=all.indexOf(id);if(!f||all.length<2||n<0||learning())return;
 const to=d=>{sfx('tap');const y=panel.scrollTop;go(all[(n+d+all.length)%all.length]);panel.scrollTop=y};
 for(const [d,h,c] of [[-1,'Ikan sebelum','L'],[1,'Ikan seterusnya','R']]){const b=document.createElement('button');b.className='fishGo '+c;b.setAttribute('aria-label',h);b.onclick=()=>to(d);f.append(b)}
 const k=document.createElement('small');k.className='fishNo';k.textContent=(n+1)+' / '+all.length;f.append(k);
 const along=e=>innerHeight>innerWidth?e.clientY:e.clientX;let x=null;f.style.touchAction='none';f.onpointerdown=e=>{x=e.target.closest('button')?null:along(e)};f.onpointerup=e=>{if(x!==null&&Math.abs(along(e)-x)>40)to(along(e)<x?1:-1);x=null};f.onpointercancel=()=>{x=null}
}
const shortcuts=[care,()=>breedMenu(),()=>kedaiGo(),()=>showMenu(),()=>openRack(),()=>$('missions').click(),()=>tripMenu(),()=>lagaMenu()];
const coords=[[99,204],[97,369],[97,545],[99,716],[1574,204],[1575,373],[1574,548],[1574,716]];
[0,1,2,4,3,5,6,7].forEach((i,k)=>{
 const b=document.createElement('button'),title=labels[i];b.dataset.tile=i;const ic=document.createElement('i'),[x,y]=coords[k];
 b.style[k<4?'left':'right']='.4%';b.style.top=(14.5+(k%4)*20.4)+'%';
 ic.style.setProperty('--size','1520% 855.45%');ic.style.setProperty('--pos',100*(x-55)/1562+'% '+100*(y-55)/831+'%');
 b.append(ic,title);b.onclick=shortcuts[i]||(()=>show(title,'<em>Dalam pembangunan</em><p>'+previews[i]+'</p>'));if(i===3){b.classList.add('later');b.lastChild.data='Pertandingan'};$('tiles').append(b)
});
save()
