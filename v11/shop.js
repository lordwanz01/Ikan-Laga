// Kedai: six youngsters a day, and supplies. Beg Barang: everything the player holds, with a button to use it.
// Grown fish are never sold here. Epic and better come from the swamps, breeding and support.js.
const FRY_COST={0:200,5:350,1:600},SHELF=[[0,'Jantan'],[0,'Betina'],[5,'Jantan'],[5,'Betina'],[1,'Jantan'],[1,'Betina']];
const today=()=>new Date().toDateString();
function shelf(){if(user.shelf?.day!==today())user.shelf={day:today(),got:[]};return user.shelf}
const slotCost=k=>FRY_COST[SHELF[k][0]];
// The secret design: a kind the player does not have yet, while there is one.
function secretLook(rank,rnd=Math.random){
 const all=types.map((v,i)=>v===ranks[rank]&&i!==BABY&&!limitedFish.has(i)&&!wildOnly(i)?i:-1).filter(i=>i>=0),mine=new Set(user.owned.map(id=>user.records[id]?.look??id)),fresh=all.filter(i=>!mine.has(i)),l=fresh.length?fresh:all;
 return l[Math.floor(rnd()*l.length)]
}
function buyShelf(k){
 const s=shelf(),[rank,sex]=SHELF[k];
 if(s.got.includes(k)||user.coins<slotCost(k))return shopView();
 if(user.owned.length>=user.slots)return slots();
 const gene=()=>Math.round(50+step(rank)*5)+Math.floor(Math.random()*9);
 user.coins-=slotCost(k);s.got.push(k);viewFish(adoptFry({look:secretLook(rank),sex,hpG:gene(),atkG:gene()}));sfx('coin');notify('Anak ikan baru sampai! Beri dia makan')
}
function shopView(){
 if(!user.owned.length)return starterView();
 const s=shelf(),end=new Date;end.setHours(24,0,0,0);
 show('Kedai',purse()+'<h3>Anak ikan hari ini <small>Besarkan untuk tahu dia jadi ikan apa · Bertukar dalam '+spell((end-Date.now())/60000)+'</small></h3><section class="grid fry">'+SHELF.map(([rank,sex],k)=>{const got=s.got.includes(k);return '<button data-fry="'+k+'" class="q'+rank+'" '+(got?'disabled':'')+'>'+sexIcon({sex})+'<img alt="" src="thumb/'+(BABY+1)+'.webp"><small class="r'+rank+'">'+ranks[rank]+'</small><b>'+sex+'</b><em>'+(got?'Dah dibeli':icon('coin')+slotCost(k))+'</em></button>'}).join('')+'</section><h3>Barang</h3><div class="shelf four">'+supplies.map(([key,,n,price],i)=>'<article>'+icon(goods[i][0])+'<b>'+goods[i][1]+'</b><small>'+goods[i][2]+'<br><strong>Dapat '+n+' '+goods[i][3]+'</strong></small><em>Awak ada '+user.items[key]+'</em><button id="buy'+key+'" class="gold">Beli · '+price+icon('coin')+'</button></article>').join('')+'</div>');
 window.limitedTop?.();window.kacaDoor?.();
 for(const b of $('inside').querySelectorAll('[data-fry]'))b.onclick=()=>fryView(+b.dataset.fry);
 for(const [key,,n,price] of supplies){const b=$('buy'+key);b.disabled=user.coins<price;b.onclick=()=>{if(user.coins<price)return;const y=panel.scrollTop;user.items[key]+=n;user.coins-=price;save();sfx('coin');shopView();panel.scrollTop=y;notify('+'+n+' '+goods[supplies.findIndex(q=>q[0]===key)][1].toLowerCase())}}
}
function fryView(k){
 const [rank,sex]=SHELF[k],full=user.owned.length>=user.slots,poor=user.coins<slotCost(k);
 show('Anak ikan '+ranks[rank],'<img class="big young q'+rank+'" alt="" src="fish/'+(BABY+1)+'.webp"><p><b class="r'+rank+'">'+ranks[rank]+'</b> · '+sex+'. Rupa sebenar dia rahsia. Siap besar dalam 2 hingga 3 jam, lebih cepat kalau rajin beri makan.</p><button id="confirm" class="gold">'+(full?'Tambah slot dahulu':poor?'Syiling tak cukup':'Beli · '+slotCost(k)+icon('coin'))+'</button><button id="shopBack">Kembali</button>');
 $('confirm').disabled=poor&&!full;$('confirm').onclick=()=>full?slots():buyShelf(k);$('shopBack').onclick=shopView
}
// ---- Beg Barang ----
// Why an item would be wasted on this fish now, or nothing.
function noNeed(key,id=user.fish){
 const r=record(id),g=growOf(id),n=v=>Math.round(v)+'%';
 if(key==='medicine'&&r.health>=SICK)return ['Sihat','Ikan masih sihat ('+n(r.health)+'). Simpan ubat, guna bila bawah '+SICK+'%.'];
 if(key==='toy'&&r.joy>=BORED)return ['Gembira','Ikan masih gembira ('+n(r.joy)+'). Guna cermin bila bawah '+BORED+'%.'];
 if(key==='vitamin'&&!g)return ['Dewasa','Vitamin untuk anak ikan sahaja. Ikan ini dah dewasa.'];
 if((key==='food'||key==='live')&&r.food>=FULL)return ['Kenyang','Ikan dah kenyang. Beri makan bila dia lapar.']
}
function treat(key,then=care){
 const r=record(user.fish),stat=key==='toy'?'joy':'health',no=noNeed(key);if(no)return notify(no[1]);if(!user.items[key])return shopView();
 user.items[key]--;r[stat]=Math.min(100,r[stat]+25);sfx('found2');save();then();notify((key==='toy'?'Gembira':'Kesihatan')+' +25%')
}
function inventory(){
 if(!user.owned.length)return starterView();
 const id=user.fish,r=record(id),g=growOf(id),live=liveKinds.reduce((n,k)=>n+foodLeft(k),0),kind=liveKinds.find(k=>foodLeft(k)>0);decay(r);
 // picture, name, count, when to use it, why not now, action
 const rows=[[icon('bowl'),'Pelet',foodLeft('pellet'),'Makanan biasa. Beri bila ikan lapar.',0,()=>{farmFood='pellet';feedRoom()},'food'],
  ['<img class="ic" alt="" src="farm/jentik.webp">','Makanan hidup',live,'Buat anak ikan cepat besar. Tahan sehari.',0,()=>{farmFood=kind;feedRoom()},'live'],
  [icon('vitamin'),'Vitamin',user.items.vitamin,'Untuk anak ikan. Terus membesar +25%.',0,()=>useVitamin(id),'vitamin'],
  [icon('medicine'),'Ubat',user.items.medicine,'Bila kesihatan bawah '+SICK+'%.',0,()=>treat('medicine',inventory),'medicine'],
  [icon('mirror'),'Cermin',user.items.toy,'Bila gembira bawah '+BORED+'%.',0,()=>treat('toy',inventory),'toy']];
 for(const q of rows)q[4]=q[2]?noNeed(q[6]):null;
 show('Beg Barang','<p class="lead">Untuk <b>'+esc(fishName(id))+'</b>, ikan dalam akuarium sekarang.</p><div class="shelf">'+rows.map(([pic,name,n,text,not,,key])=>'<article>'+pic+'<b>'+name+'</b><u class="'+(n?'':'none')+'">'+n+'</u><small>'+text+'</small><button data-use="'+key+'" class="'+(n&&!not?'gold':'')+(n&&not?' idle':'')+'">'+(n?not?.[0]||'Guna':key==='live'?'Cari':'Beli')+'</button></article>').join('')+'</div>');
 rows.forEach(([,,n,,not,go,key])=>$('inside').querySelector('[data-use="'+key+'"]').onclick=n?not?()=>{sfx('no');notify(not[1])}:go:key==='live'?foodMenu:shopView)
}
$('bag').onclick=inventory;
