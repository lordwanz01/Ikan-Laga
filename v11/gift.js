// Hadiah harian: five days, the fifth a Legendary once for each account. The server (server/daily.sql) keeps the days;
// this file shows them and puts each gift into the save once (user.giftId is the last one added). Without a login the old small gift by the phone's date stays.
const GIFT_FISH=[...giftFish][0],GIFT_COINS=[100,100,300,100,500],GIFT_PELLETS=10,GIFT_TRIPS=2;
let gift=null,giftAsk=0;
async function loadGift(fn='daily_info'){
 if(!NET||!me)return null;const n=++giftAsk;
 try{const d=await call(fn);if(d.error){notify(d.error);return null}d.until=Date.now()+d.left*1000;if(n===giftAsk)gift=d;return d}catch{return null}
}
const giftSafe=()=>me&&!choice&&!window.saveOff&&user.by===me.uid,hasGift=()=>user.owned.some(id=>designOf(id)===GIFT_FISH);
const supply=()=>{for(const [k,,n] of supplies)user.items[k]+=n};
// Adds what the save does not have yet. The fish brings its own place, and comes back if a save lost it.
function giftSync(){
 if(!gift||!giftSafe())return [];const news=gift.rows.filter(r=>r.id>(user.giftId||0));
 for(const r of news){
  user.giftId=r.id;supply();if(!r.legend)user.coins+=GIFT_COINS[r.step-1];
  if(r.step===2)user.items.food+=GIFT_PELLETS;if(r.step===4)user.trip.extra=(user.trip.extra||0)+GIFT_TRIPS
 }
 const fish=gift.legend&&!hasGift();
 if(fish){adopt({look:GIFT_FISH,sex:'Jantan',hpG:66,atkG:66,quiet:true});user.slots=Math.min(MAX_SLOTS,user.slots+1)}
 if(news.length||fish)save();return news
}
// Gifts of the owner to everybody (server/gifts.sql). Added once, told when the player is back in the main menu.
let thanks=[];
function thanksSync(d){
 if(!d?.gifts||!giftSafe())return;user.gifts??=[];
 for(const g of d.gifts)if(!user.gifts.includes(g.id)){user.gifts.push(g.id);user.coins+=g.coins;thanks.push(g);save()}
}
setInterval(()=>{
 if(!thanks.length||document.hidden||!idle()||noName())return;const g=thanks.shift();sfx('found2');mainMenu(false);
 show('Hadiah untuk awak!','<p class="purse">'+icon('coin')+'+'+g.coins+'</p><p>'+esc(g.note)+'</p><button id="thanksOk" class="gold">Terima kasih</button>');$('thanksOk').onclick=()=>panel.close()
},900);
{const was=window.onHello;window.onHello=()=>{was?.();loadGift().then(d=>{if(d)window.pvpFree=!!d.pvp;giftSync();thanksSync(d)})}}
function giftReady(){
 if(!NET||!me)return user.day!==today();
 if(gift&&Date.now()>gift.until){gift.until=Infinity;loadGift()}
 return !!gift?.ready
}
function giftBox(){
 const on=!!(NET&&me),d=on?gift:null,ready=giftReady(),n=d?.next||1,done=!on?0:!d?0:!d.ready&&n===1&&d.rows.length?5:n-1,had=d?.legend&&!(done===5&&d.rows.some(r=>r.legend));
 const what=[[icon('coin'),'100'],['<img class="ic" alt="" src="rack/pelet.webp">','50 pelet'],[icon('coin'),'300'],['<img class="ic" alt="" src="rack/jaring.webp">','+2 trip'],had?[icon('coin'),'500']:['<img class="fishy" alt="" src="thumb/'+(GIFT_FISH+1)+'.webp">',catalog[GIFT_FISH]]];
 return '<section class="days">'+what.map(([pic,text],i)=>'<div class="'+(i<done?'done':i===done&&on&&d?ready?'now':'soon':'')+(i===4&&!had?' star':'')+'"><small>Hari '+(i+1)+'</small>'+pic+'<b>'+text+'</b>'+(i<done?icon('tick'):'')+'</div>').join('')+'</section>'
  +(on?'<button id="free" class="'+(ready?'gold':'')+'" '+(ready?'':'disabled')+'>'+(!d?'Menyambung...':ready?'Ambil hadiah hari '+n:'Datang lagi dalam '+spell(Math.max(0,d.until-Date.now())/60000))+'</button>'
   :'<div class="supRow"><button id="free" class="'+(ready&&!NET?'gold':'')+'" '+(ready?'':'disabled')+'>'+(ready?'Ambil 100 syiling':'Esok lagi')+'</button>'+(NET?'<button id="giftLogin" class="gold">Masuk Google untuk hadiah 5 hari</button>':'')+'</div>')
  +'<p class="fine">Setiap hadiah ada bonus pelet, ubat, cermin dan vitamin. Tertinggal sehari tak apa, sambung hari berikutnya.</p>'
}
function giftWire(){
 if($('giftLogin'))$('giftLogin').onclick=login;
 $('free').onclick=async()=>{
  if(!NET||!me){if(user.day===today())return;user.day=today();user.coins+=100;supply();sfx('coin');save();$('missions').click();return notify('+100 syiling dan bekalan')}
  if(!giftSafe())return notify('Selesaikan pilihan progres dahulu');
  $('free').disabled=true;const d=await loadGift('daily_take');if(!d){notify('Tiada sambungan. Cuba lagi');return $('missions').click()}
  const l=giftSync();if(l.some(r=>r.legend))return giftFishView();
  if(panel.open)$('missions').click();if(l.length){sfx('found2');notify(['+100 syiling','+100 syiling dan 50 pelet','+300 syiling','+100 syiling dan 2 trip sawah','+500 syiling'][l[l.length-1].step-1]+', dengan bekalan')}
 }
}
function giftFishView(){
 const id=user.owned.find(n=>designOf(n)===GIFT_FISH);sfx('found4');
 show('Hadiah hari ke-5!','<img class="big q3" alt="" src="fish/'+(GIFT_FISH+1)+'.webp"><p><b class="r3">Legendary</b> · <b>'+catalog[GIFT_FISH]+'</b> milik awak! Sekali sahaja untuk setiap akaun, dan tak boleh dijual atau dibiakkan.</p><button id="giftSee" class="gold">Lihat ikan</button>');
 $('giftSee').onclick=()=>viewFish(id)
}
// The screen is drawn again when fresh news from the server changes it.
{const open=$('missions').onclick;$('missions').onclick=()=>{
 open();if(!NET||!me)return;const was=JSON.stringify([gift?.next,gift?.ready]);
 loadGift().then(d=>{giftSync();if(d&&panel.open&&$('free')&&JSON.stringify([d.next,d.ready])!==was){const y=panel.scrollTop;open();panel.scrollTop=y}})
}}

// What is new, told once to players who know the game. Raise NEWS and change the text for the next one.
const NEWS=2,knows=()=>!learning()&&(user.news||0)<NEWS&&window.pvpFree;
let newsTold=false; // one at a time, the next on another visit
let newcomer=null; // whoever is in the tutorial when the save is ready meets the Arena by himself
function newsView(){
 newsTold=true;user.news=(user.news||0)+1;save();sfx('found2');if(user.news===2)return newsTasks();
 show('Baru: ARENA dibuka!','<div class="news"><img alt="" src="laga/arena.webp"><ul><li>'+icon('medal')+'<span><b>Lawan ikan pemain lain</b>5 lawan setiap hari, kuasa hampir sama</span></li><li><img alt="" src="pvp/r1.webp"><span><b>Naik rank, dapat syiling</b>Kayu, Gangsa, Perak, Emas, Berlian, Juara Arena</span></li><li><img alt="" src="pvp/cup.webp"><span><b>Papan Juara setiap minggu</b>10 terbaik menang sampai 1,500 syiling</span></li><li><img alt="" src="laga/ult.webp"><span><b>Cara laga baru</b>Butang baru dan serangan JURUS'+(user.trained.laga?'':'. Latihan dapat 100 syiling')+'</span></li></ul></div><button id="newsGo" class="gold">'+(user.trained.laga?'Pergi ke Arena':'Mula latihan')+'</button><button id="newsHow">Cara main</button>');
 $('newsGo').onclick=lagaMenu;$('newsHow').onclick=arenaHelp
}
function newsTasks(){
 show('Baru: Misi harian!','<div class="news"><img alt="" src="laga/cabaran.webp"><ul><li>'+icon('reward')+'<span><b>3 misi kecil setiap hari</b>Contoh: beri makan, berlaga, cari ikan</span></li><li>'+icon('coin')+'<span><b>Sampai 300 syiling sehari</b>50 setiap misi, bonus 150 bila siap semua</span></li><li><img alt="" src="rack/jaring.webp"><span><b>Ikan lebih senang di sawah</b>Buih putih sekarang lebih kerap ada ikan</span></li></ul></div><button id="newsGo" class="gold">Tengok misi</button>');
 $('newsGo').onclick=()=>$('missions').click()
}
setInterval(()=>{
 if(!giftSafe()||opening)return;newcomer??=learning();
 if(newcomer){if(!learning()){user.news=NEWS;save();newcomer=false}return}
 if(!document.hidden&&!newsTold&&knows()&&!thanks.length&&idle()&&!noName())newsView()
},1000);
