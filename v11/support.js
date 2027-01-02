// Sokong: support the game and choose numbered fish. The server (server/support.sql) keeps the payments, the numbers and the stock;
// this file shows them and puts what was given into the save. Paying happens on SociaBuzz: the player's code in the message says whose it is, and the server gives the reward (server/pay.sql). Open to all when sup.pay is true.
const supTiers=[[200,'RM2',0,200,'<b>Border Bara</b> dan tag Penyokong'],[500,'RM5',1,500,'<b>Border Ombak</b> dan mesej bergerak'],[1000,'RM10',2,1200,'<b>Border Sayap Emas</b> dan hujan emas'],[2000,'RM20',4,3000,'<b>Border Aurora</b> dan kristal pelangi']];
// EDISI is a special edition: shown first while the server lists it, and closed for good when all are taken (or at its `until`, if it has one).
const EDISI=129,supFish=[114,17,31,94,95],supNames=['','Penyokong','Penyokong Emas','Penyokong Emas','Penyokong Berlian'];
const PAY_PAGE='https://sociabuzz.com/wanzstudio/tribe';
// Until the server lists the edition for this player, nothing in the game shows that it exists.
const hiddenFish=i=>pancingFish(i)||bakaFish(i)||i===MOYANG||i===HULU?!user.owned.some(n=>designOf(n)===i):i===EDISI&&!sup?.stock?.some(s=>s.fish===EDISI)&&!user.owned.some(n=>designOf(n)===EDISI);
const supAll=()=>[...(sup?.stock.some(s=>s.fish===EDISI&&(!supShut(s)||sup.mine?.got.some(g=>g.fish===EDISI)))?[EDISI]:[]),...supFish],supShut=s=>!!s?.until&&Date.parse(s.until)<=Date.now();
let sup=null,supAsk=0,supTier=1,opening3=false;
// Players who never chose a name show their number instead of a row of random letters.
const plainPlayer=/^Pemain( [0-9a-f]{8})?$/,realName=f=>plainPlayer.test(f.name)&&f.tag?'Pemain '+f.tag:f.name;
const noText=(no,of)=>'No. '+String(no).padStart(of?2:3,'0')+(of?'/'+of:''),noOf=id=>{const r=user.records[id];return r?.no?noText(r.no,r.of):r?.siri?noText(r.siri):''};
async function loadSup(){
 if(!NET)return null;const n=++supAsk;
 try{const d=await call('support_info');if(n!==supAsk)return sup;sup=d;supSync();return d}catch{return sup}
}
// Coins once for each payment; every numbered fish on the account is in the tank, and none that is not.
function supSync(){
 const m=sup?.mine;if(!m||!me||choice||window.saveOff||user.by!==me.uid)return;
 let dirty=false;user.sup??=[];const total=l=>sup.stock.find(s=>s.fish===l)?.total||5;
 for(const p of m.pays)if(!user.sup.includes(p.id)){user.sup.push(p.id);user.coins+=p.coins;dirty=true}
 for(const g of m.got)if(!user.owned.some(id=>user.records[id]?.no===g.no&&user.records[id].look===g.fish)){
  // It brings its own place, so a full tank never stands in the way.
  const id=adopt({look:g.fish,sex:'Jantan',hpG:70,atkG:70,quiet:true});Object.assign(user.records[id],{no:g.no,of:total(g.fish)});user.slots=Math.min(MAX_SLOTS,user.slots+1);dirty=true}
 // The size of a series can only shrink; the fish already given carry the new one.
 for(const id of user.owned){const r=user.records[id];if(r?.no&&sup.stock.some(s=>s.fish===r.look)&&r.of!==total(r.look)){r.of=total(r.look);dirty=true}}
 const extra=user.owned.filter(id=>{const r=user.records[id];return r?.no&&!m.got.some(g=>g.no===r.no&&g.fish===r.look)});
 for(const id of extra)if(user.owned.length>1){user.owned=user.owned.filter(n=>n!==id);delete user.records[id];if(user.fish===id)viewFish(user.owned[0]);dirty=true}
 if((user.level||0)!==m.level){user.level=m.level;dirty=true}
 if(dirty)save()
}
window.onHello=loadSup;
// A phone that opens the game on a poor line may miss the first answers, and the buttons of Raja Lubuk and Joran Atuk with them: ask until both have come.
let lostAt=0,lostN=0;
setInterval(()=>{if(document.hidden||!me||choice||sup&&pesta||Date.now()<lostAt)return;lostAt=Date.now()+Math.min(30000,4000*2**lostN++);if(!sup)loadSup();if(!pesta)pestaAsk()},1000);
addEventListener('online',()=>{lostAt=lostN=0});
// A reward that arrived while the player was away (or was matched by the owner) is told once: user.supTold is the last payment told.
function supNews(){
 const m=sup?.mine;if(!m||!me||choice||window.saveOff||user.by!==me.uid)return false;if(!m.pays.length){user.supTold??=0;return false}
 const last=Math.max(...m.pays.map(p=>p.id)),can=m.picks>0&&sup.stock.some(s=>s.left>0&&(s.cost||1)<=m.picks&&!m.got.some(g=>g.fish===s.fish)),fresh=m.pays.filter(p=>p.id>(user.supTold||0));
 if(!fresh.length)return false;const told=user.supTold!==undefined;user.supTold=last;save();if(!told&&!can)return false;
 sfx('found4');show('Hadiah sokongan dah sampai! ❤️','<img class="petiBig" alt="" src="ui/sup'+(m.level||1)+'.webp"><p>Terima kasih sebab sokong Ikan Laga!'+(told?'<br><b>+'+fresh.reduce((n,p)=>n+p.coins,0).toLocaleString('ms-MY')+' syiling</b> dah masuk.':'')+(can?'<br><b>'+m.picks+' ikan Limited</b> menunggu untuk awak pilih.':'')+'</p><button id="supNow" class="gold">'+(can?'Pilih sekarang':'Lihat')+'</button><button id="supLater">Nanti</button>');
 $('supNow').onclick=supportView;$('supLater').onclick=()=>panel.close();return true
}
setInterval(()=>{if(!document.hidden&&sup?.mine&&idle()&&!learning())supNews()},1500);
window.dressUp=()=>{$('portrait').className=user.level>2?'sup'+user.level:'';$('nick').classList.toggle('goldName',user.level>1)};
function supportView(){
 if(!user.owned.length)return starterView();
 drawSupport();loadSup().then(d=>{if(panel.open&&$('supGo'))drawSupport(!d)})
}
function drawSupport(off=false){
 if(sup?.mine?.pays.length&&user.by===me?.uid)user.supTold=Math.max(...sup.mine.pays.map(p=>p.id));
 const m=me&&sup?.mine,picks=m?.picks||0,stock=l=>sup?.stock.find(s=>s.fish===l),y=panel.scrollTop,same=!!$('supGo')&&panel.open;
 const canPick=picks>0&&sup.stock.some(s=>s.left>0&&(s.cost||1)<=m.picks&&!m.got.some(g=>g.fish===s.fish));
 // With little stock left a tier says how many can be chosen now and how many wait for the next series.
 const free=sup?.stock?supAll().filter(l=>stock(l)?.left&&!supShut(stock(l))&&!m?.got.some(g=>g.fish===l)).length:9,pickText=n=>free>=n?'Pilih '+n+' ikan Limited':(free?'Pilih '+free+' ikan, ':'')+(n-free)+' disimpan untuk siri baru';
 show('Sokong Ikan Laga',(canPick?'<p class="supPick"><b>Terima kasih!</b> Tekan '+picks+' ikan yang awak nak.</p>':picks>0?'<p class="supPick">'+picks+' pilihan awak disimpan untuk siri ikan seterusnya.</p>':'<p class="lead"><b>'+supAll().length+' ikan Legendary khas.</b> Setiap satu ada nombor sendiri. Habis, tak ditambah lagi.</p>')
  +'<section class="limited">'+supAll().map(l=>{const s=stock(l),shut=supShut(s),mine=m?.got.find(g=>g.fish===l);return '<button data-sup="f'+l+'" class="q3'+(canPick&&!mine&&s.left&&(s.cost||1)<=picks?' pickMe':'')+(s&&!s.left&&!mine?' out':'')+(l===EDISI?' edisi':'')+'">'+(l===EDISI?'<i class="ribbon">'+(shut||!s.left?'EDISI TAMAT':'EDISI 2027 · '+(s.until?'TUTUP DALAM <span data-kira>'+edisiLeft(s.until)+'</span>':s.total+' EKOR SAHAJA'))+'</i>':'')+(mine?icon('tick'):'')+'<img alt="" src="thumb/'+(l+1)+'.webp"><b>'+catalog[l]+'</b><em>'+(mine?noText(mine.no,s.total):!s?'Hanya 5 ekor':s.left?'Tinggal '+s.left+'/'+s.total+(l===EDISI?' · Sokong RM5':''):'HABIS')+'</em></button>'}).join('')+'</section>'
  +'<div class="tiers">'+supTiers.map(([,rm,n,coins,text],i)=>'<button data-sup="t'+i+'" aria-pressed="'+(i===supTier)+'">'+(i===1?'<i>DISYORKAN</i>':'')+'<strong>'+rm+'</strong><span>'+(n?'<b class="pickN">'+pickText(n)+'</b>':'<b>Nama di dinding</b>')+'</span><span>'+text+'</span><span>'+icon('coin')+coins.toLocaleString('en-US')+'</span></button>').join('')+'</div>'
  +'<div class="supRow"><button id="supGo" class="gold">Sokong '+supTiers[supTier][1]+(sup?.pay?'':' · Akan datang')+'</button><button id="supWhy">Duit ni buat apa?</button><button id="supWall">Dinding Penyokong</button></div>'
  +(me?.admin?'<div class="supRow"><button id="supTry">Cuba '+supTiers[supTier][1]+' (owner)</button><button id="supClear">Kosongkan ujian</button></div>':'')
  +'<p class="fine">'+(off?'Tiada sambungan, jumlah ikan mungkin lama. ':'')+'Sekali bayar, bukan langganan. Hadiah tahap bawah termasuk sekali, dan jumlah sokongan dikumpul. Seorang dapat seekor bagi setiap jenis; pilihan yang lebih disimpan untuk siri seterusnya. Ikan Limited tak boleh dibiakkan atau dijual.</p>');
 if(same)panel.scrollTop=y;
 for(const b of $('inside').querySelectorAll('[data-sup]')){const k=b.dataset.sup[0],n=+b.dataset.sup.slice(1);b.onclick=k==='t'?()=>{supTier=n;drawSupport(off)}:()=>supOne(n)}
 $('supGo').onclick=()=>sup?.pay||me?.admin&&sup?payView():(sfx('no'),notify(sup?'Bayaran belum dibuka. Tak lama lagi!':'Tiada sambungan'));
 $('supWhy').onclick=()=>{show('Duit ni buat apa?','<div class="goals">'+[['house','Bayar server','Supaya progres, chat dan ikan semua orang sentiasa selamat.'],['reward','Tambah tempat dan ikan baru','Setiap tempat baru dibuka untuk semua pemain.'],['health','Baiki game','Betulkan masalah dan tambah benda yang pemain minta.']].map(([i,a,b])=>'<article>'+icon(i)+'<span><b>'+a+'</b><small>'+b+'</small></span></article>').join('')+'</div><button id="supBack">Kembali</button>');$('supBack').onclick=supportView};
 $('supWall').onclick=wallView;
 if(me?.admin){const run=(a,args)=>async()=>{if(await ask('support_owner',{p_action:a,p_args:args})){await loadSup();drawSupport();panel.scrollTop=0;notify(a==='test'?'Ujian: sokongan diterima':'Ujian dikosongkan')}};
  $('supTry').onclick=run('test',{sen:supTiers[supTier][0]});$('supClear').onclick=run('reset',{})}
}
// How to pay, with the code that tells the server who it is. It waits for the money and says so by itself.
let payWait=0;
function payView(){
 clearInterval(payWait);const [,rm]=supTiers[supTier];
 if(!me)return show('Sokong '+rm,'<p>Masuk dengan Google dahulu, supaya hadiah sampai ke akaun awak dan tak hilang.</p><button id="login" class="gold">Masuk dengan Google</button><button id="supBack">Kembali</button>'),$('login').onclick=login,$('supBack').onclick=supportView;
 if(noName())return askName(payView);
 const code=sup.mine?.code,before=sup.mine?.pays.length||0;if(!code)return loadSup().then(d=>d?.mine?.code?payView():notify('Tiada sambungan'));
 // The rows follow the SociaBuzz form from top to bottom, with its own Malay labels.
 const nick=esc(user.name),rows=[['Jumlah','Tukar USD jadi <b>MYR</b>, lepas tu tulis <b>'+rm.slice(2)+'</b>'],['Tulis mesej Anda','Tampal kod <b id="payCode">'+code+'</b><button id="payCopy">Salin</button>','must'],['Nama Anda','Tulis nama dalam game: <b>'+nick+'</b>'],['Email Anda','Email awak. <b>Jangan</b> tanda "Sembunyikan e-mel"'],['Dua kotak di bawah','Baca dulu. Bawah 18? Minta ibu bapa bayar']];
 show('Sokong '+rm,'<p class="lead" id="paySay">Di SociaBuzz tekan <b>Beri Sokongan</b>, lepas tu isi macam ni:</p><div class="form">'+rows.map(([k,v,c],i)=>'<div class="'+(c||'')+'"><i>'+(i+1)+'</i><span>'+k+'</span><p>'+v+'</p></div>').join('')+'</div><button id="payOpen" class="gold">Salin kod dan buka SociaBuzz</button><button id="supBack">Kembali</button><p class="fine">Lepas bayar, balik ke sini. Hadiah masuk sendiri. Nama dan mesej boleh dilihat orang lain di SociaBuzz, jadi jangan guna nama penuh. Sokongan tak boleh dipulangkan.</p><button id="payLost">Dah bayar tapi hadiah tak masuk?</button>');$('payLost').onclick=lostView;
 $('payCopy').onclick=async()=>{try{await navigator.clipboard.writeText(code);$('payCopy').textContent='Disalin ✓'}catch{getSelection().selectAllChildren($('payCode'));notify('Tekan lama pada kod untuk salin')}};
 // Opening the page copies the code too, so nobody can forget that step.
 $('payOpen').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(code);ok=true;$('payCopy').textContent='Disalin ✓'}catch{}open(PAY_PAGE,'_blank','noopener');$('paySay').innerHTML='<b>Menunggu bayaran...</b> '+(ok?'Kod dah disalin. Tampal di nombor 2.':'Jangan lupa taip kod di nombor 2.');$('paySay').classList.add('supPick');panel.scrollTop=0};
 $('supBack').onclick=supportView;
 payWait=setInterval(async()=>{
  if(!panel.open||!$('payCode'))return clearInterval(payWait);if(document.hidden)return;
  await loadSup();if($('payCode')&&panel.open&&(sup.mine?.pays.length||0)>before){clearInterval(payWait);sfx('found4');supportView();panel.scrollTop=0;notify('Terima kasih! Hadiah awak dah masuk ❤️')}
 },5000)
}
// Paid without the code: the email used at SociaBuzz finds the payment by itself. If it does not, the owner looks.
function lostView(){
 show('Hadiah tak masuk?','<p>Mungkin kod tertinggal. Tekan <b>jumlah yang awak dah bayar</b>, lepas tu tulis <b>email dan nama yang awak isi di SociaBuzz</b>. Kalau email sama, hadiah masuk terus.</p><div class="tiers lost">'+supTiers.map(([,rm],i)=>'<button data-sup="l'+i+'"><strong>'+rm+'</strong></button>').join('')+'</div><p class="fine">Email dipakai untuk cari bayaran awak sahaja, dan tidak disimpan. Simpan resit, owner mungkin minta.</p><button id="supBack">Kembali</button>');
 $('supBack').onclick=payView;
 for(const b of $('inside').querySelectorAll('[data-sup]'))b.onclick=()=>{
  const [sen,rm]=supTiers[+b.dataset.sup.slice(1)];
  typeBox('Email yang awak isi di SociaBuzz ('+rm+')',120,async mail=>{
   if(!/^\S+@\S+\.\S+$/.test(mail)){notify('Email itu tak lengkap');return false}
   setTimeout(()=>typeBox('Nama yang awak isi di SociaBuzz',60,async v=>{
    const d=await ask('support_claim',{p_sen:sen,p_name:v,p_mail:mail});if(!d)return false;
    if(d.given){await loadSup();sfx('found4')}supportView();notify(d.given?'Jumpa! Hadiah awak dah masuk ❤️':'Laporan dihantar. Owner akan semak');return true
   }),60);return true
  })
 }
}
// One of the five, large; with a choice left this is where it is taken.
function supOne(l){
 const m=me&&sup?.mine,s=sup?.stock.find(s=>s.fish===l),mine=m?.got.find(g=>g.fish===l),can=!mine&&s?.left>0&&m?.picks>=(s.cost||1);
 const shut1=supShut(s);
 show(catalog[l],(l===EDISI?'<div class="twoUp"><div class="fwBox"><canvas id="fwOne"></canvas><canvas id="giOne" role="img" aria-label="Raja Lubuk berpusing dan kembang"></canvas></div><div>':'<img class="big q3" alt="" src="fish/'+(l+1)+'.webp">')+'<p><b class="r3">'+(l===EDISI?'Edisi 2027':'Legendary Limited')+'</b> · '+(mine?'Awak ada '+noText(mine.no,s.total):!s?'Hanya 5 ekor':s.left?l===EDISI?'Tinggal <b>'+s.left+'/'+s.total+'</b>':'Tinggal '+s.left+' daripada '+s.total+' ekor':shut1?'Edisi ini dah tutup':'Semua '+s.total+' ekor dah habis')+(l===EDISI?'':' · Kekuatan 70')+(l===EDISI?'<br><b>Ikan laga gergasi</b>, paling besar dalam game. Tekan dia, terus kembang! '+(shut1?'':s?.until?'<span class="kira">Tutup dalam <b data-kira>'+edisiLeft(s.until)+'</b></span>':'Cukup 27, terus tutup.')+'<span class="bgTip"><img alt="" src="thumb/lubuk.webp"><span><b>Dapat sekali latar khas</b> ni, lencana dan bingkai chat Raja</span></span>':'')+(l===EDISI&&s?.left&&!supShut(s)?''+(mine?'':can?'Guna <b>1 pilihan</b> awak.':'<span class="codeTip">Jangan lupa <b>tampal kod</b> masa bayar!</span>'):'')+'</p>'+(can?'<button id="supTake" class="gold">Ambil ikan ini</button>':l===EDISI&&s?.left&&!mine?'<button id="supTen" class="gold">Sokong RM5</button>':'')+'<button id="supBack">Kembali</button>'+(l===EDISI?'</div></div>':''));
 $('supBack').onclick=supportView;if($('fwOne'))sparks($('fwOne'),{every:.8,size:1.3,top:.6});if($('giOne'))giantShow($('giOne'));if($('supTen'))$('supTen').onclick=()=>{supTier=1;sup?.pay||me?.admin?payView():notify('Bayaran belum dibuka')};
 if(can)$('supTake').onclick=async()=>{
  $('supTake').disabled=true;const d=await ask('support_pick',{p_fish:l});if(!d){await loadSup();return drawSupport()}
  opening3=true;show('Ikan awak','<div class="crate"><img alt="" src="ui/chest.webp"></div>');sfx('swipe');await loadSup();
  const reveal=()=>{
   if(!opening3)return;opening3=false;clearTimeout(wait);sfx('found4');poll();if(!panel.open)return;
   const id=user.owned.find(n=>user.records[n]?.no===d.no&&user.records[n].look===l),left=sup.mine.picks>0;
   show(catalog[l],'<div class="numbered"><img class="big pop q3" alt="" src="fish/'+(l+1)+'.webp"><b>'+noText(d.no,d.total)+'</b></div><p>Nombor ini milik awak seorang. Ikan sudah masuk akuarium.</p>'+(left?'<button id="again" class="gold">Pilih lagi · '+sup.mine.picks+'</button>':'')+'<button id="seeIt" class="'+(left?'':'gold')+'">Lihat ikan</button><button id="supShare">Kongsi</button>');
   $('supShare').onclick=()=>shareView({look:l,power:70,no:[d.no,d.total]},supportView);if(left)$('again').onclick=supportView;$('seeIt').onclick=()=>id===undefined?panel.close():viewFish(id)
  },wait=setTimeout(reveal,1500);
  $('inside').querySelector('.crate').onclick=reveal
 }
}
async function wallView(){
 const draw=()=>{const m=me&&sup?.mine;
  // Free places fill the wall up to six, and invite.
  const l=sup?.wall||[],plate=w=>'<div class="plate lv'+w.level+'"'+(me?.admin&&w.words?' data-wall="'+w.tag+'"':'')+'><i>'+w.n+'</i><span><b>'+esc(realName(w))+'</b><small>'+(w.words?'"'+esc(w.words)+'"':supNames[w.level])+'</small></span></div>';
  show('Dinding Penyokong','<div class="wallTop"><img alt="" src="ui/sup3.webp"><span>'+(sup?.count?'<b>'+sup.count+'</b> orang dah sokong Ikan Laga<small>Terima kasih! Nama awak kekal di sini selamanya.</small>':'<b>Jadi yang pertama!</b><small>Nama penyokong kekal di sini selamanya.</small>')+'</span></div><section class="wall">'+l.map(plate).join('')+Array.from({length:Math.max(0,6-l.length)},(_,i)=>'<div class="plate free" data-free><i>'+((sup?.count||0)+i+1)+'</i><span><b>Tempat awak</b><small>Sokong sekarang</small></span></div>').join('')+'</section><div class="supRow">'+(m?.level?'<button id="wallSay" class="gold">'+(m.words?'Tukar ucapan':'Tulis ucapan')+'</button>'+(plainPlayer.test(user.name)?'<button id="wallName">Tukar nama saya</button>':''):'')+'<button id="supBack">Kembali</button></div>');
  for(const e of $('inside').querySelectorAll('[data-free]'))e.onclick=supportView;
  if($('wallName'))$('wallName').onclick=()=>typeBox('Nama awak dalam game',18,async v=>{const d=await ask('rename',{p_name:v});if(d){me.name=user.name=d.name;save();await loadSup();draw()}return !!d});
  $('supBack').onclick=supportView;
  if($('wallSay'))$('wallSay').onclick=()=>typeBox('Ucapan di dinding',40,async v=>{const ok=await ask('support_words',{p_text:v});if(ok){await loadSup();draw()}return !!ok});
  for(const e of $('inside').querySelectorAll('[data-wall]'))e.onclick=()=>{show('Buang ucapan?','<p>'+esc(e.textContent)+'</p><button id="wallNo" class="gold">Batal</button><button id="wallYes">Buang</button>');$('wallNo').onclick=draw;$('wallYes').onclick=async()=>{await ask('support_owner',{p_action:'words',p_args:{tag:+e.dataset.wall}});await loadSup();draw()}}
 };
 draw();await loadSup();if(panel.open&&$('heading').textContent==='Dinding Penyokong')draw()
}
// A card at the top of the shop and a button on the main menu.
window.limitedTop=()=>{const b=document.createElement('button');b.id='limitedCard';b.className='gold';b.textContent='Ikan Limited bernombor · Pilih sendiri';b.onclick=supportView;$('inside').querySelector('.purse').after(b)};
{const b=document.createElement('button');b.id='limited';b.innerHTML='<b>♥ Sokong</b><span>Ikan Laga</span>';b.setAttribute('aria-label','Sokong Ikan Laga');b.onclick=supportView;$('board').append(b);const tick=()=>b.hidden=user.tut<9;tick();setInterval(tick,2000)}
window.dressUp();
