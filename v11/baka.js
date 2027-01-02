// Buku Baka: fish that are only born from one secret pair (server/baka.sql). The pairs are on the server and never in this code: the book shows a clue,
// and for each parent its rarity, where to look and its tail. A pair that was tried once (right or born) stays written in the book.
// BAKA_OPEN: false while only the owner tries it; the server has its own switch (ikan_baka_cfg.open).
const BAKA_OPEN=true,bakaFrom={sawah:'Sawah',joran:'Joran Atuk',biak:'Pembiakan'};
let baka=null,bakaSure=null;window.bakaOn=BAKA_OPEN; // bakaOn: the plain breeding screens; the book itself needs a login
async function bakaLoad(){
 if(!NET||!me||!(BAKA_OPEN||me.admin))return null;
 try{const d=await call('baka',{p_action:'book'});baka=d.open?{...d,list:d.list.filter(k=>catalog[k.c])}:null}catch{}
 window.bakaOn=BAKA_OPEN||!!baka;return baka
}
{const was=window.onHello;window.onHello=()=>{was?.();bakaLoad()}}
const bakaHas=k=>k.found,bakaPair=(a,b)=>baka?.list.filter(k=>k.a!==undefined&&k.b!==undefined&&(k.a===a&&k.b===b||k.a===b&&k.b===a))||[];
// What the breeding menu shows above the chances.
window.bakaTop=(a,b)=>!baka?'':'<button id="bkOpen" class="gold">'+icon('album')+' Buku Baka · '+baka.list.filter(bakaHas).length+'/'+baka.list.length+'</button>'+(a===undefined?'':bakaPair(designOf(a),designOf(b)).map(k=>'<p class="bkRight"><b>Pasangan istimewa!</b> '+(k.found?catalog[k.c]:'Ikan baka '+types[k.c])+': '+k.pct+'% setiap anak.</p>').join(''));
window.bakaWire=()=>{if($('bkOpen'))$('bkOpen').onclick=()=>bakaBook()};
// Before a pair goes into the spawning tank: does the server have something for it? No answer within four seconds means an ordinary brood.
async function bakaTry(a,b){
 const sure=bakaSure;bakaSure=null;if(!baka)return null;
 const d=await Promise.race([call('baka',{p_action:'try',p_args:{a:designOf(a),b:designOf(b),...sure!==null&&{sure}}}).catch(()=>null),new Promise(ok=>setTimeout(ok,4000))]);
 if(d?.right||d?.half)bakaLoad();return d?{...d,uji:sure!==null}:null
}
// An unknown parent: its outline (pairs of letters, 0 to 61) and its main colours, from the server. The fish itself is not named anywhere.
const OUT='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const bakaShape=s=>{if(!s)return '<img alt="" src="thumb/'+(BABY+1)+'.webp">';const [p,c]=s.split('.'),n=[...p].map(x=>OUT.indexOf(x)),q=[];let h=0;for(let i=0;i<n.length;i+=2){q.push(n[i]+','+n[i+1]);h=Math.max(h,n[i+1])}
 return '<svg class="bkOut" viewBox="-2 -2 65 '+(h+4)+'" aria-hidden="true"><polygon points="'+q.join(' ')+'"/></svg><div class="bkDots">'+c.match(/.{6}/g).map(x=>'<i style="background:#'+x+'"></i>').join('')+'</div>'};
const bakaHint=h=>{const [r,w,t]=h.split(':');return '<span><b class="r'+r+'">'+ranks[r]+'</b> · '+bakaFrom[w]+(t==='h'?'<small>Halfmoon</small>':'')+'</span>'};
const bakaMine=f=>user.owned.some(id=>!growOf(id)&&designOf(id)===f);
// Owning both kinds is not enough: one has to be male and the other female. bakaSex: the sexes at hand of a kind; bakaNeed: '' when a pair is there, else the sex to look for.
const bakaSex=(f,young)=>['Jantan','Betina'].filter(s=>user.owned.some(id=>(young||!growOf(id))&&(growOf(id)?record(id).look:designOf(id))===f&&record(id).sex===s));
const bakaNeed=(a,b,young)=>{const x=bakaSex(a,young),y=bakaSex(b,young);return x.length===1&&y.length===1&&x[0]===y[0]?x[0]==='Jantan'?'Betina':'Jantan':''};
const bakaOwn=f=>{const s=bakaSex(f);return s.length>1?'✓ Ada sepasang':s.length?'✓ Ada '+sexIcon({sex:s[0]})+' '+s[0].toLowerCase():'Belum ada'};
// Parents still wanted, as [kind, sex or '']: of pairs the player can read and has not solved.
const bakaMiss=()=>{const out=new Map;for(const k of baka?.list||[]){if(k.found||k.a===undefined||k.b===undefined)continue;const need=bakaNeed(k.a,k.b,true);for(const f of [k.a,k.b])if(need)out.set(f,need);else if(!bakaSex(f,true).length&&!out.has(f)){const o=bakaSex(f===k.a?k.b:k.a,true);out.set(f,o.length===1?o[0]==='Jantan'?'Betina':'Jantan':'')}}return [...out]};
window.bakaWant=s=>bakaMiss().filter(([f])=>[0,5].includes(rarity(f))&&!limitedFish.has(f)&&(!wildOnly(f)||groupsNow(s).includes(whenOf[f])));
// Kinds that are a parent in a pair the player can read: of these Joran Atuk keeps a male and a female.
window.bakaParent=f=>!!baka?.list.some(k=>k.a===f||k.b===f);
function bakaBook(at=null){
 if(!baka){if(!me){show('Buku Baka','<p>Masuk dengan Google dulu untuk buka Buku Baka. Ikan awak ikut sekali.</p><button id="bkIn" class="gold">Masuk dengan Google</button><button id="bkBack">Kembali</button>');$('bkIn').onclick=()=>login();$('bkBack').onclick=breedMenu;return}notify('Sekejap, membuka buku...');return bakaLoad().then(d=>d?bakaBook(at):notify('Buku Baka tak dapat dibuka. Cuba lagi'))}
 const got=baka.list.filter(bakaHas).length;
 const both=k=>k.a!==undefined&&k.b!==undefined&&bakaMine(k.a)&&bakaMine(k.b),able=k=>both(k)&&!bakaNeed(k.a,k.b),cell=k=>'<button data-bk="'+k.c+'" class="q'+rarity(k.c)+(k.found?'':k.tries||able(k)?' near':' dim')+'"><img loading="lazy" decoding="async" alt="" src="thumb/'+(k.c+1)+'.webp"><b>'+(k.found?catalog[k.c]:k.tries?'Hampir!':able(k)?'Boleh cuba!':both(k)?'Cari '+bakaNeed(k.a,k.b).toLowerCase():'?')+'</b></button>';
 show('Buku Baka · '+got+'/'+baka.list.length,'<div class="meter wide-meter"><i style="width:'+100*got/baka.list.length+'%"></i></div><p>Setiap ikan lahir daripada <b>satu pasangan khas</b>. Cari kedua-dua induk, kahwinkan, dan cuba nasib. Legendary dan Mythic ada seekor induk rahsia.</p>'
  +[5,1,2,3,4].map(r=>{const l=baka.list.filter(k=>rarity(k.c)===r);return l.length?'<h3 class="r'+r+'">'+ranks[r]+' · '+l.filter(bakaHas).length+'/'+l.length+'</h3><section class="bkGrid">'+l.map(cell).join('')+'</section>':''}).join('')
  +'<button id="bkBack">Kembali</button>'+(me?.admin&&user.owned.some(id=>user.records[id]?.uji)?'<button id="bkWipe">Uji: buang semua ikan ujian</button>':''));
 if(at!==null)$('inside').querySelector('[data-bk="'+at+'"]')?.scrollIntoView({block:'center'});
 for(const b of $('inside').querySelectorAll('[data-bk]'))b.onclick=()=>{sfx('swipe');bakaPage(+b.dataset.bk)};
 $('bkBack').onclick=breedMenu;if($('bkWipe'))$('bkWipe').onclick=bakaWipe
}
// Where a fish of Joran Atuk bites: the place names are in pancing.js, which is only loaded there.
const bakaSpot=f=>f-KINDS<18?'Jeti Kampung':f-KINDS<42?'Tasik Berkabus':'Lubuk Purba';
// One page for one fish, read from left to right: this one + that one = the secret one. Every parent still missing has a button that goes to where it is found (v376).
function bakaPage(c,from=null){
 const k=baka.list.find(k=>k.c===c);if(!k)return bakaBook();const r=rarity(c),known=k.a!==undefined&&k.b!==undefined,need=known?bakaNeed(k.a,k.b):'',both=known&&bakaMine(k.a)&&bakaMine(k.b),fest=typeof pestaOpen==='function'&&pestaOpen(),less=[k.a,k.b].filter(f=>f===undefined||!bakaMine(f)).length,go=[];
 const way=(f,h)=>{const w=h.split(':')[1],n=go.length;
  if(w==='joran'&&!fest)return '<small>Joran Atuk dah tutup</small>';
  go.push(w==='joran'?()=>pestaGo():w==='sawah'?()=>tripMenu():f===undefined?()=>bakaBook(c):()=>bakaPage(f,c));
  return '<button data-go="'+n+'">'+(w==='joran'?'Pancing'+(f===undefined?'':'<small>'+bakaSpot(f)+'</small>'):w==='sawah'?'Cari<small>Sawah Padi</small>':'Biakkan dulu<small>Tengok cara</small>')+'</button>'};
 // A Legendary or Mythic of this book keeps its name and colours to itself, also as a parent, until the player has it (owner, 3 January).
 const hush=f=>f!==undefined&&bakaFish(f)&&[3,4].includes(rarity(f))&&!bakaMine(f)&&!baka.list.some(q=>q.c===f&&q.found);
 const par=(f,h,s)=>{const have=f!==undefined&&bakaMine(f),q=+h.split(':')[0];return '<figure class="'+(have?'have':'')+'">'+(f===undefined?'<div class="bkSil">'+bakaShape(s)+'</div><b>Induk rahsia</b><em class="r'+q+'">'+ranks[q]+'</em>':'<img '+(hush(f)?'class="bkDark" ':'')+'alt="" src="thumb/'+(f+1)+'.webp"><b>'+(hush(f)?ranks[q]+' rahsia':catalog[f])+'</b><em class="'+(have?'ok':'no')+'">'+bakaOwn(f)+'</em>')+(have&&!need?'':way(f,h))+'</figure>'};
 show(k.found?catalog[c]:'Cara dapat ikan ni','<p class="bkSay">'+(!known?'Satu induk <b>rahsia</b>. Petunjuk: <i>“'+esc(k.clue)+'”</i>':need?sexIcon({sex:need})+'<b>Dua-dua '+(need==='Betina'?'jantan':'betina')+'.</b> Cari seekor '+need.toLowerCase()+' lagi.':both?'<b>Induk dah cukup!</b> Kahwinkan mereka sekarang.':less===2?'Dapatkan <b>dua ikan ni</b>, kemudian kahwinkan mereka.':'<b>Tinggal seekor lagi!</b> Lepas tu kahwinkan mereka.')+'</p>'
  +'<section class="bkSum">'+par(k.a,k.ha,k.sa)+'<i>+</i>'+par(k.b,k.hb,k.sb)+'<i>=</i><figure class="kid q'+r+(k.found?' have':' dark')+'"><img alt="" src="thumb/'+(c+1)+'.webp">'+(k.found?'':'<u>?</u>')+'<b>'+(k.found?catalog[c]:'Ikan rahsia')+'</b><em class="r'+r+'">'+types[c]+'</em>'+(known&&!need&&both?'<button id="bkUse">Kahwinkan<small>Peluang '+k.pct+'%</small></button>':'<small class="bkPct">Peluang<br><strong>'+k.pct+'%</strong></small>')+'</figure></section>'
  +(k.uji&&me?.admin?'<button id="bkUji" class="gold">Uji: bagi induk, pasti jadi</button>':'')
  +'<p class="bkWho">Lebih kurang <b>1 dalam '+Math.round(100/k.pct)+'</b> anak jadi ikan ni.'+(k.tries?' Dah cuba '+k.tries+' kali, peluang makin naik.':' Setiap kali cuba, peluang naik.')+'<br>'+(k.who?'Orang pertama dapat: <b>'+esc(realName({name:k.who}))+'</b>'+(k.n>1?' · '+k.n+' pemain dah ada':''):'Belum ada sesiapa dapat. Jadi yang pertama!')+'</p><button id="bkBack">Kembali</button>');
 for(const b of $('inside').querySelectorAll('[data-go]'))b.onclick=()=>{sfx('tap');go[+b.dataset.go]()};
 $('bkBack').onclick=()=>from===null?bakaBook(c):bakaPage(from);if($('bkUse'))$('bkUse').onclick=()=>bakaUse(k);if($('bkUji'))$('bkUji').onclick=()=>bakaUji(k)
}
// Full grown: now everybody may know what it is.
async function bakaBorn(id){
 const c=designOf(id),r=record(id),k=rarity(id),trial=!baka||baka.trial,par=r.par||[];
 const d=baka?await Promise.race([call('baka',{p_action:'grown',p_args:{c}}).catch(()=>null),new Promise(ok=>setTimeout(ok,3000))]):null;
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
// ---- Pembiakan made plain: two places, one button; the nest; the young. Opens with the book (window.bakaOn). ----
function bakaUse(k){
 if(user.brood)return broodView();
 const of=(look,sex)=>user.owned.find(id=>designOf(id)===look&&record(id).sex===sex&&!mateProblem(id));
 for(const [x,y] of [[k.a,k.b],[k.b,k.a]]){const j=of(x,'Jantan'),b=of(y,'Betina');if(j!==undefined&&b!==undefined){mate={Jantan:j,Betina:b};return breedMenu()}}
 const gone=[k.a,k.b].find(f=>!bakaMine(f)),why=user.owned.filter(id=>[k.a,k.b].includes(designOf(id))).map(id=>[id,mateProblem(id)]).find(x=>x[1]);
 notify(gone!==undefined?catalog[gone]+' belum ada':why?fishName(why[0])+': '+why[1]:'Perlu seekor jantan dan seekor betina daripada pasangan ni')
}
function breedEasy(of){
 const a=mate.Jantan,b=mate.Betina,ready=a!==undefined&&b!==undefined,poor=user.coins<BREED_COST;
 const slot=(sex,id)=>'<button class="bzSlot'+(id===undefined?' none':'')+'" data-slot="'+sex+'"><em>'+icon(sex==='Jantan'?'male':'female')+sex+'</em>'+(id===undefined?'<strong>+</strong><b>Pilih ikan</b>':'<img alt="" src="'+thumbImg(id)+'"><b>'+esc(fishName(id))+'</b>')+'<small>'+(id===undefined?'Tekan di sini':'Tekan untuk tukar')+'</small></button>';
 let out='';
 if(ready){
  const gold=bakaPair(designOf(a),designOf(b)),sum=gold.reduce((n,k)=>n+k.pct,0),odds=breedOdds(a,b).sort((m,n)=>n[1]-m[1]),pc=n=>{const v=n*(1-sum/100);return v<10?Math.round(v*10)/10:Math.round(v)};
  const other=LUCKY+odds.reduce((n,[l,p])=>n+(l<0?p:0),0);
  out='<b class="bzAsk">Anak boleh jadi</b><div class="bzOut">'+gold.map(k=>'<span class="bzGold'+(k.found?'':' dim')+'"><img alt="" src="thumb/'+(k.c+1)+'.webp"><b>'+(k.found?catalog[k.c]:'Ikan baka!')+'</b><i>'+k.pct+'%</i></span>').join('')
   +odds.filter(o=>o[0]>=0).map(([l,p])=>'<span><img alt="" src="thumb/'+(l+1)+'.webp"><b>'+catalog[l]+'</b><i>'+pc(p)+'%</i></span>').join('')+'<span><u class="bzMix">'+[37,4,112].map(n=>'<img alt="" src="thumb/'+n+'.webp">').join('')+'</u><b>Ikan lain</b><i>'+pc(other)+'%</i></span></div>'
 }else out='<p>'+(['Jantan','Betina'].some(s=>mate[s]!==undefined&&ofPancing(mate[s]))?'Ikan pancing perlu pasangan yang bukan ikan pancing.':'Pilih seekor jantan dan seekor betina.')+'</p>';
 show('Pembiakan',kidBox()+'<div class="bzRow">'+slot('Jantan',a)+'<div class="bzMid"><u>♥</u><button id="mateGo" class="gold">'+(poor?'Syiling tak cukup':'Kahwinkan')+'</button><p>'+BREED_COST+icon('coin')+'</p></div>'+slot('Betina',b)+'</div>'+out+'<div class="bzFoot"><button id="bkOpen">'+icon('album')+' Buku Baka'+(baka?' '+baka.list.filter(bakaHas).length+'/'+baka.list.length:'')+'</button><button id="bzHow">Cara biak</button></div>');
 $('mateGo').disabled=!ready||poor;$('mateGo').onclick=mateNow;bakaWire();$('bzHow').onclick=howEasy;
 for(const e of $('inside').querySelectorAll('[data-slot]'))e.onclick=()=>pickEasy(e.dataset.slot,of(e.dataset.slot))
}
function pickEasy(sex,l){
 const why=new Map(l.map(id=>[id,mateProblem(id)])),can=l.filter(id=>!why.get(id)).sort((x,y)=>step(rarity(y))-step(rarity(x))),not=l.filter(id=>/^(Lapar|Perlu|Rehat|Belum)/.test(why.get(id))),never=l.length-can.length-not.length,fix=not.filter(id=>/^(Lapar|Perlu)/.test(why.get(id))).length;
 const cell=id=>{const p=why.get(id);return '<button data-fish="'+id+'" class="'+(p?'dim':'')+(mate[sex]===id?' on':'')+'" '+(p?'disabled':'')+'><img loading="lazy" alt="" src="'+thumbImg(id)+'"><b>'+esc(fishName(id))+'</b><em class="'+(p?'':'r'+rarity(id))+'">'+(p||types[designOf(id)])+'</em></button>'};
 show('Pilih '+sex.toLowerCase(),(can.length?'<section class="bzPick">'+can.map(cell).join('')+'</section>':'<p>Belum ada ikan '+sex.toLowerCase()+' yang sedia.</p>')+(fix?'<button id="bzFix" class="gold">'+icon('medicine')+'Rawat dan beri makan semua</button>':'')+(not.length?'<b class="bzAsk">Belum sedia</b><section class="bzPick">'+not.map(cell).join('')+'</section>':'')+(never?'<p>'+never+' ikan lain tak boleh dibiak (Mythic, Limited, hadiah).</p>':'')+'<button id="bkBack">Kembali</button>');
 if($('bzFix'))$('bzFix').onclick=()=>careAll(()=>pickEasy(sex,l));
 $('bkBack').onclick=breedMenu;for(const e of $('inside').querySelectorAll('[data-fish]'))e.onclick=()=>{mate[mateLast=sex]=+e.dataset.fish;sfx('swipe');breedMenu()}
}
const bzSteps=n=>'<ol class="bzSteps">'+['Telur','Anak ikan','Siap'].map((t,i)=>'<li class="'+(i<n?'was':i===n?'now':'')+'">'+t+'</li>').join('')+'</ol>';
function howEasy(){
 show('Cara biak','<ol class="bzHow"><li><b>Pilih</b> seekor jantan dan seekor betina, kemudian tekan Kahwinkan.</li><li><b>Tolong mereka bertelur.</b> Lagi banyak telur selamat, lagi banyak anak: 1 hingga 3 ekor.</li><li><b>Tunggu 5 minit.</b> Boleh main benda lain. Telur ada di butang Pembiakan.</li><li><b>Simpan anak.</b> Dalam 20 minit dia besar, baru nampak dia ikan apa. Beri makan supaya lagi cepat.</li></ol><p>Induk berehat 10 minit. Beri induk cacing sutera sampai Sedia biak '+RIPE+'% untuk tambah seekor anak.</p><button id="bkBack">Kembali</button>');
 $('bkBack').onclick=breedMenu
}
// Eggs and fry: where they are, how long, and that nobody has to wait here.
function nestEasy(s){
 const b=user.brood,egg=s.key==='egg';
 show('Sarang ikan',bzSteps(egg?0:1)+'<div class="nest '+s.key+'">'+'<i></i>'.repeat(egg?14:3)+'<b id="wait" data-stage="'+s.key+'">'+minutes(s.left)+'</b></div>'
  +(b.luck?'<p class="bkRight"><b>Pasangan istimewa!</b> Mungkin ada ikan baka. Peluang lain kali: '+b.luck+'%.</p>':b.half?.length?'<button id="bkHalf" class="bkRight"><b>'+('Induk rahsia dijumpai!')+'</b> '+b.half.map(f=>catalog[f]).join(' dan ')+' terbuka dalam Buku Baka.</button>':'')+'<p><b>Tak perlu tunggu di sini.</b> Masa telur ada pada butang Pembiakan.</p>'+(b.uji?'<button id="bkNow">Uji: besarkan terus</button>':'')+'<button id="bkBack" class="gold">Okay</button>');
 $('bkBack').onclick=()=>panel.close();if($('bkHalf'))$('bkHalf').onclick=()=>bakaBook(baka?.list.find(k=>!k.found&&(b.half.includes(k.a)||b.half.includes(k.b)))?.c??null);if(b.uji)$('bkNow').onclick=()=>{b.at=0;save();broodView()};updateBadge()
}
function bornEasy(full){
 const b=user.brood,n=b.babies.length,room=user.slots-user.owned.length;
 show('Anak dah siap!',bzSteps(2)+(full?'<p>Slot akuarium penuh. <button id="moreSlots">Tambah slot</button> <button id="moreRoom">Jual ikan lama</button></p>':'')+'<section class="babies">'+b.babies.map((x,i)=>'<article><img alt="" src="thumb/'+((x.grow?BABY:x.look)+1)+'.webp"><b>'+x.sex+'</b><em>Kekuatan '+strength(x)+'</em><button data-keep="'+i+'" '+(full?'disabled':'')+'>Simpan</button><button data-free="'+i+'">Lepas +'+BABY_COINS+'</button></article>').join('')+'</section>'+(n>1&&room>=n?'<button id="bzAll" class="gold">Simpan semua ('+n+')</button>':''));
 if(full){$('moreSlots').onclick=slots;$('moreRoom').onclick=()=>sellView(broodView)}
 if($('bzAll'))$('bzAll').onclick=()=>{for(let k=0;k<n;k++)takeBaby(0,true);if(!user.brood)homeEasy(user.owned.slice(-n))};
 for(const e of $('inside').querySelectorAll('[data-keep]'))e.onclick=()=>takeBaby(+e.dataset.keep,true);
 for(const e of $('inside').querySelectorAll('[data-free]'))e.onclick=()=>takeBaby(+e.dataset.free,false)
}
// Home-bred youngsters live in the tanks, but they are followed here: how long still, hungry, or ready to be opened.
const kids=()=>user.owned.filter(id=>growOf(id)&&record(id).gen>1&&!record(id).wild),kidDone=id=>{const g=growOf(id);return g&&g.size>=100&&g.hue>=100};
function kidRow(only=null){
 const l=(only||kids()).filter(growOf).sort((a,b)=>kidDone(b)-kidDone(a)||growing(growOf(b))-growing(growOf(a)));if(!l.length)return '';
 return l.map(id=>{const r=record(id),g=growOf(id),v=Math.min(g.size,g.hue),[total,belly]=pace(g),hungry=(r.food-HUNGRY)/belly<.5,m=Math.ceil((100-v)*total/100);
  return '<button data-kid="'+id+'" class="'+(kidDone(id)?'done':hungry?'hungry':'')+(id===user.fish&&$('heading').textContent==='Penjagaan'?' on':'')+'"><img alt="" src="'+thumbImg(id)+'"><span><b>'+(kidDone(id)?'Siap! Buka':hungry?'Lapar!':m<2?'Sekejap lagi':m<60?m+' minit':Math.floor(m/60)+' jam'+(m%60?' '+m%60+' min':''))+'</b><u><i style="width:'+v+'%"></i></u></span></button>'}).join('')
}
// Every youngster of the house, also from the field and the shop: in Penjagaan and in Farm Saya.
const young=()=>user.owned.filter(id=>growOf(id));
function youngView(back=null){
 const l=young();if(!l.length)return back?back():panel.close();const low=l.filter(id=>!kidDone(id)&&record(id).food<70).length;
 show('Anak ikan · '+l.length,'<div class="yAll">'+kidBox(l)+'</div><p>Tekan seekor untuk besarkan dia. Lepas siap, baru nampak dia ikan apa.</p>'+(low?'<button id="yFeed" class="gold">'+icon('bowl')+'Beri makan semua anak · '+low+'</button>':'')+'<button id="yBack">Kembali</button>');
 $('yBack').onclick=back||(()=>panel.close());if($('yFeed'))$('yFeed').onclick=()=>careAll(()=>youngView(back),young())
}
const kidBox=(only=null)=>{const h=kidRow(only);return h?'<div class="bzKids"><em>'+(only?'':'Anak sedang membesar')+'</em><div id="kidRow" data-only="'+(only||[]).join()+'">'+h+'</div></div>':''};
function kidOpen(id){if(!growOf(id))return;if(rackOn){closeRack();mainMenu(false)}user.fish=id;if(kidDone(id))return grownNow(id);save();choose(id);care()}
document.addEventListener('click',e=>{const b=e.target.closest?.('#kidRow [data-kid]');if(b)kidOpen(+b.dataset.kid)});
setInterval(()=>{const e=panel.open&&$('kidRow');if(!e)return;const h=kidRow(e.dataset.only?e.dataset.only.split(',').map(Number).filter(id=>user.owned.includes(id)):null);if(e.dataset.was!==h){e.dataset.was=h;const x=e.scrollLeft;e.innerHTML=h;e.scrollLeft=x}},2000);
function homeEasy(ids=[user.owned.at(-1)]){
 const done=ids.filter(kidDone).length;
 show('Anak dah disimpan',kidBox(ids)+'<p>'+(done?'<b>Dah besar!</b> Tekan dia untuk tengok dia jadi ikan apa.':'<b>Dia masih kecil dan belum ada warna.</b> Bila bar penuh, baru nampak dia ikan apa. Beri makan supaya cepat besar.')+'</p><p>Nak tengok lagi nanti, buka <b>Pembiakan</b>. Semua anak yang sedang membesar ada di situ.</p>'+(done?'':'<button id="bzSee" class="gold">Beri makan</button>')+'<button id="bzMore">Biak lagi</button>');
 if($('bzSee'))$('bzSee').onclick=()=>kidOpen(ids[0]);$('bzMore').onclick=breedMenu
}
// The time on the Pembiakan tile of the main menu.
window.nestTag=()=>{let e=breedTile.querySelector('.bzTag');const s=window.bakaOn?broodStage():null,l=window.bakaOn&&!s?kids():[],big=l.filter(kidDone).length;if(!s&&!l.length){e?.remove();return}if(!e){e=document.createElement('span');e.className='bzTag';breedTile.append(e)}const t=!s?big?big+' anak dah besar!':'Membesar '+l.length:s.key==='ready'?'Anak dah siap!':(s.key==='egg'?'Telur ':'Anak ')+minutes(s.left);if(e.textContent!==t)e.textContent=t;e.classList.toggle('now',s?s.key==='ready':big>0)};
