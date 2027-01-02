// Buku Baka: fish that are only born from one secret pair (server/baka.sql). The pairs are on the server and never in this code: the book shows a clue,
// and for each parent its rarity, where to look and its tail. A pair that was tried once (right or born) stays written in the book.
// BAKA_OPEN: false while only the owner tries it; the server has its own switch (ikan_baka_cfg.open).
const BAKA_OPEN=false,bakaFrom={sawah:'Sawah',joran:'Joran Atuk',biak:'Pembiakan'};
let baka=null,bakaSure=null;
async function bakaLoad(){
 if(!NET||!me||!(BAKA_OPEN||me.admin))return null;
 try{const d=await call('baka',{p_action:'book'});baka=d.open?{...d,list:d.list.filter(k=>catalog[k.c])}:null}catch{}
 window.bakaOn=!!baka;return baka
}
{const was=window.onHello;window.onHello=()=>{was?.();bakaLoad()}}
const bakaHas=k=>k.found,bakaPair=(a,b)=>baka?.list.filter(k=>k.a!==undefined&&(k.a===a&&k.b===b||k.a===b&&k.b===a))||[];
// What the breeding menu shows above the chances.
window.bakaTop=(a,b)=>!window.bakaOn?'':'<button id="bkOpen" class="gold">'+icon('album')+' Buku Baka · '+baka.list.filter(bakaHas).length+'/'+baka.list.length+'</button>'+(a===undefined?'':bakaPair(designOf(a),designOf(b)).map(k=>'<p class="bkRight"><b>Pasangan istimewa!</b> '+(k.found?catalog[k.c]:'Ikan baka '+types[k.c])+': '+k.pct+'% setiap anak.</p>').join(''));
window.bakaWire=()=>{if($('bkOpen'))$('bkOpen').onclick=()=>bakaBook()};
// Before a pair goes into the spawning tank: does the server have something for it? No answer within four seconds means an ordinary brood.
async function bakaTry(a,b){
 const sure=bakaSure;bakaSure=null;
 const d=await Promise.race([call('baka',{p_action:'try',p_args:{a:designOf(a),b:designOf(b),...sure!==null&&{sure}}}).catch(()=>null),new Promise(ok=>setTimeout(ok,4000))]);
 if(d?.right)bakaLoad();return d?{...d,uji:sure!==null}:null
}
const bakaHint=h=>{const [r,w,t]=h.split(':');return '<span><b class="r'+r+'">'+ranks[r]+'</b>'+(t==='h'?' halfmoon':'')+'<small>dari '+bakaFrom[w]+'</small></span>'};
function bakaBook(at=null){
 if(!baka)return;const got=baka.list.filter(bakaHas).length;
 const cell=k=>'<button data-bk="'+k.c+'" class="q'+rarity(k.c)+(k.found?'':k.tries?' near':' dim')+'"><img loading="lazy" decoding="async" alt="" src="thumb/'+(k.c+1)+'.webp"><b>'+(k.found?catalog[k.c]:k.tries?'Hampir!':'?')+'</b></button>';
 show('Buku Baka · '+got+'/'+baka.list.length,'<div class="meter wide-meter"><i style="width:'+100*got/baka.list.length+'%"></i></div><p>Setiap ikan ada <b>satu pasangan rahsia</b>. Baca klu, cari induk, kahwinkan. Jadi atau tak, ikut nasib.</p>'
  +[5,1,2,3,4].map(r=>{const l=baka.list.filter(k=>rarity(k.c)===r);return l.length?'<h3 class="r'+r+'">'+ranks[r]+' · '+l.filter(bakaHas).length+'/'+l.length+'</h3><section class="bkGrid">'+l.map(cell).join('')+'</section>':''}).join('')
  +'<button id="bkBack">Kembali</button>'+(me?.admin&&baka.trial?'<button id="bkWipe">Uji: buang semua ikan ujian</button>':''));
 if(at!==null)$('inside').querySelector('[data-bk="'+at+'"]')?.scrollIntoView({block:'center'});
 for(const b of $('inside').querySelectorAll('[data-bk]'))b.onclick=()=>{sfx('swipe');bakaPage(+b.dataset.bk)};
 $('bkBack').onclick=breedMenu;if($('bkWipe'))$('bkWipe').onclick=bakaWipe
}
function bakaPage(c){
 const k=baka.list.find(k=>k.c===c);if(!k)return bakaBook();const r=rarity(c),known=k.a!==undefined;
 const par=(f,h)=>'<figure class="'+(known?'':'dim')+'"><img alt="" src="thumb/'+((known?f:BABY)+1)+'.webp">'+(known?'<b>'+catalog[f]+'</b>':'<b>?</b>')+bakaHint(h)+'</figure>';
 show(k.found?catalog[c]:'Ikan baka rahsia','<div class="bkPage"><div class="bkKid q'+r+(k.found?'':' dim')+'"><img alt="" src="fish/'+(c+1)+'.webp"><em class="r'+r+'">'+types[c]+'</em></div><div><q>'+esc(k.clue)+'</q><div class="bkPair">'+par(k.a,k.ha)+'<i>×</i>'+par(k.b,k.hb)+'</div>'
  +'<p>Peluang setiap anak: <b>'+k.pct+'%</b>'+(k.tries?'<br>Darah makin pekat: dah cuba '+k.tries+' kali.':'')+'</p><p class="bkWho">'+(k.who?'Ditemui oleh <b>'+esc(realName({name:k.who}))+'</b>'+(k.n>1?' · '+k.n+' pemain dah dapat':''):'Belum ada sesiapa jumpa. Jadi yang pertama!')+'</p></div></div>'
  +(k.uji&&me?.admin?'<button id="bkUji" class="gold">Uji: bagi induk, pasti jadi</button>':'')+'<button id="bkBack">Kembali</button>');
 $('bkBack').onclick=()=>bakaBook(c);if($('bkUji'))$('bkUji').onclick=()=>bakaUji(k)
}
// Full grown: now everybody may know what it is.
async function bakaBorn(id){
 const c=designOf(id),r=record(id),k=rarity(id),trial=!baka||baka.trial,par=r.par||[];
 const d=window.bakaOn?await Promise.race([call('baka',{p_action:'grown',p_args:{c}}).catch(()=>null),new Promise(ok=>setTimeout(ok,3000))]):null;
 if(!trial)window.onFound?.(c,'biak');bakaLoad();
 const pic=f=>'<figure><img alt="" src="thumb/'+(f+1)+'.webp"><b>'+catalog[f]+'</b></figure>';
 sfx('found4');show('Ikan baka baru!','<div class="bkPage born"><div class="bkKid q'+k+'"><img alt="" src="fish/'+(c+1)+'.webp"><em class="r'+k+'">'+types[c]+'</em></div><div><h3>'+catalog[c]+'</h3>'+(par.length?'<div class="bkPair">'+pic(par[0])+'<i>×</i>'+pic(par[1])+'</div>':'')+(d?.first?'<p class="bkFirst">Awak orang <b>PERTAMA</b> jumpa ikan ni!</p>':'')+'<p>Kekuatan '+strength(genes(id))+' · +'+grownPrize(r)+' syiling</p></div></div><button id="bkShare" class="gold">Kongsi</button><button id="bkSee">Buku Baka</button><button id="bkOk">Lihat ikan</button>');
 $('bkShare').onclick=()=>shareView(shareOf(id),()=>viewFish(id));$('bkOk').onclick=()=>viewFish(id);$('bkSee').onclick=()=>{baka?bakaBook(c):viewFish(id)}
}
// ---- Only for the owner's trial: both parents for nothing and a sure child. All of them carry uji. ----
function bakaUji(k){
 if(user.brood)return notify('Ada anak ikan menunggu. Ambil dulu');
 user.slots=Math.max(user.slots,user.owned.length+8);
 const [a,b]=k.uji.map((look,i)=>{const id=adopt({look,sex:i?'Betina':'Jantan',hpG:70,atkG:70,gen:1,quiet:true,uji:1});Object.assign(record(id),{food:95,health:95,joy:95});return id});
 user.coins=Math.max(user.coins,BREED_COST);mate={Jantan:a,Betina:b};bakaSure=k.c;save();breedMenu();notify('Tekan Kahwinkan')
}
function bakaWipe(){
 const out=user.owned.filter(id=>user.records[id]?.uji);if(!out.length||out.length===user.owned.length)return notify('Tiada ikan ujian');
 user.owned=user.owned.filter(id=>!out.includes(id));for(const id of out)delete user.records[id];if(!user.owned.includes(user.fish))user.fish=user.owned[0];
 save();choose(user.fish);bakaBook();notify(out.length+' ikan ujian dibuang')
}
