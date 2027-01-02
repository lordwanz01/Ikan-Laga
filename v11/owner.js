// Tools for the owner. paya.js is the swamp he is trying. Loaded by online.js only when the server says this account is the owner.
{
 for(const f of ['paya.js','pilih.js']){const s=document.createElement('script');s.src=f+(document.querySelector('script[src^="online.js"]')?.src.match(/\?.*/)?.[0]||'');document.head.append(s)}
 pestaLoad().catch(()=>{});
 const COPY='ikan-owner-copy',ROW='ikan-owner-row',rowOn=()=>!!localStorage.getItem(ROW),showRow=()=>{};
 window.testMenu=()=>{
  // Keep the progress from before the first test, so it can be put back.
  if(!localStorage.getItem(COPY))localStorage.setItem(COPY,JSON.stringify(user));
  show('Ujian','<p>Hanya owner nampak menu ini. Progres sebelum ujian disimpan.</p><button id="tBack">Pulihkan progres sebelum ujian</button><button id="tRow">Butang ujian dalam sawah: '+(rowOn()?'ADA':'TIADA')+'</button><button id="tNew" class="gold">Cuba 28 ikan baru</button><button id="tAll" class="gold">Cuba semua '+catalog.length+' ikan</button><button id="tFry" class="gold">Anak ikan baru</button><button id="tGrow" class="gold">Besarkan +20%</button><button id="tDay">30 minit berlalu</button><button id="tCoin">+5,000 syiling</button><button id="tFeed">Semua ikan kenyang, sihat dan tak perlu rehat</button><button id="tTime">Siapkan telur sekarang</button><button id="tNet">Isi semula trip</button><button id="tSlot">Buka 100 slot</button><button id="tFood">Laparkan ikan · penuhkan tempat makanan</button><button id="tArena">Buka semua lawan dan tempat</button>');
  $('tTime').disabled=broodStage()?.key==='ready'||!user.brood;$('tArena').disabled=user.arena.rung>=9&&!!window.allPlaces;$('tSlot').disabled=user.slots>=100;
  const done=(id,f,msg)=>$(id).onclick=()=>{f();save();panel.close();notify(msg)};
  // Try every fish: put them all in the tank and start swimming at the first one asked for.
  const every=from=>{user.slots=Math.max(user.slots,catalog.length+30);catalog.forEach((_,i)=>{if(!user.owned.includes(i))user.owned.push(i);record(i)});user.owned.sort((a,b)=>a-b);save();panel.close();viewFish(from);notify('Tekan anak panah untuk tukar ikan')};
  $('tBack').onclick=()=>{const old=JSON.parse(localStorage.getItem(COPY));localStorage.removeItem(COPY);window.saveOff=true;localStorage.setItem(saveKey,JSON.stringify(old));window.onSaved?.();location.reload()};
  $('tRow').onclick=()=>{localStorage.setItem(ROW,rowOn()?'':'1');showRow();testMenu()};
  $('tNew').onclick=()=>every(95);$('tAll').onclick=()=>every(0);
  $('tFry').onclick=()=>{user.slots=Math.max(user.slots,user.owned.length+1);viewFish(adoptFry());notify('Anak ikan baru')};
  $('tGrow').disabled=!growOf(user.fish);$('tDay').disabled=!growOf(user.fish);
  $('tGrow').onclick=()=>{const id=user.fish,r=record(id);let g=r.grow;if(!g)return;if(g.size>=80&&g.hue>=80){delete r.grow;save();panel.close();choose(id);return grownView(id)}g.size=Math.min(100,g.size+20);g.hue=Math.min(100,g.hue+20);save();growShots();viewFish(id);notify('Badan '+Math.round(g.size)+'% · Warna '+Math.round(g.hue)+'%')};
  done('tDay',()=>{const r=record(user.fish);r.grow.at-=1800000},'30 minit berlalu');
  done('tCoin',()=>user.coins+=5000,'+5,000 syiling');
  done('tFeed',()=>user.owned.forEach(id=>Object.assign(record(id),{food:100,health:100,joy:100,rest:0,showAt:0,last:Date.now()})),'Semua ikan sedia');
  done('tFood',()=>{user.wild={};user.owned.forEach(id=>record(id).food=15)},'Ikan lapar, tempat makanan penuh');
  done('tNet',()=>user.trip.nets=NETS,'Trip penuh');
  done('tSlot',()=>user.slots=100,'100 slot dibuka');
  done('tArena',()=>{user.arena.rung=9;window.allPlaces=true},'Semua lawan dibuka');
  {const b=document.createElement('button');b.className='gold';b.textContent='Cuba tutorial dari mula';b.onclick=()=>restart(blank());$('tBack').after(b)}
  {const b=document.createElement('button'),ks=['auto','subuh','siang','senja','malam'],ws=['auto','cerah','hujan','ribut'],c=document.createElement('button'),d=document.createElement('button');const f=window.skyForce??={};
   const name=()=>{b.textContent='Waktu sawah: '+(f.slot||'auto');c.textContent='Cuaca sawah: '+(f.wet||'auto');d.textContent='Legendary pasti keluar: '+(f.sure?'YA':'TIDAK')};name();
   b.onclick=()=>{const v=ks[(ks.indexOf(f.slot||'auto')+1)%5];f.slot=v==='auto'?'':v;name()};c.onclick=()=>{const v=ws[(ws.indexOf(f.wet||'auto')+1)%4];f.wet=v==='auto'?'':v;name()};d.onclick=()=>{f.sure=!f.sure;name()};$('tBack').after(b,c,d)}
  $('tTime').onclick=()=>{user.brood.at=Date.now()-EGG-FRY;save();broodView()}
 };
 // In the collection: every fish to try, and one press takes back only what was added. user.tried = those fish, triedSlots = slots before.
 try{if(localStorage.getItem('ikan-hulu')!=='2')Promise.all(['fish/243.webp','thumb/243.webp','fish/243f.webp','fish/243f.json'].map(p=>fetch(p,{cache:'reload'}))).then(()=>{localStorage.setItem('ikan-hulu','2');if(designOf(active)===HULU)location.reload()})}catch{}
 freshPusaka();try{if(localStorage.getItem('ikan-raja')!=='5')Promise.all(['fish/130.webp','thumb/130.webp','fish/130f.webp','fish/130f.json'].map(p=>fetch(p,{cache:'reload'}))).then(()=>localStorage.setItem('ikan-raja','5'),()=>{})}catch{} // its picture changed on 31 Dec
 window.ownerAll=()=>{
  const on=!!user.tried,b=document.createElement('button');b.id='ownAll';b.className='gold';b.textContent=on?'OWNER · Tutup ikan percubaan':'OWNER · Buka semua '+catalog.length+' ikan';
  b.onclick=()=>{
   if(on){
    const t=new Set(user.tried);user.owned=user.owned.filter(i=>!t.has(i));
    user.slots=Math.max(3,user.triedSlots||3,user.owned.length);delete user.tried;user.peak=Math.max(user.triedPeak||0,user.owned.length);delete user.triedSlots;delete user.triedPeak;
    if(t.has(user.fish)&&user.owned.length)choose(user.fish=user.owned.at(-1));for(const i of t)delete user.records[i];
   }else{
    user.tried=catalog.map((_,i)=>i).filter(i=>!user.owned.includes(i));user.triedSlots=user.slots;user.triedPeak=user.peak||0;
    user.slots=Math.max(user.slots,user.owned.length+user.tried.length+10);for(const i of user.tried){user.owned.push(i);record(i)}
   }
   save();list();notify(on?'Ikan percubaan ditutup':'Semua ikan dibuka. Tekan mana-mana ikan')
  };$('inside').prepend(b)
 };
 const row=document.createElement('div');row.style.cssText='position:absolute;left:3%;top:62px;display:flex;gap:7px;z-index:1';
 ['Putih','Ungu','Emas','Merah'].forEach((n,k)=>{const e=document.createElement('button');e.setAttribute('aria-label','Ujian buih '+n);e.style.cssText='width:30px;height:30px;min-width:0;padding:0;border:2px dashed '+signs[k][2]+';border-radius:50%;background:#04191e99';e.onclick=()=>{if(trip?.mode==='walk')spawnBubble(trip,Math.random,k)};row.append(e)});
 // Rice field only: snake, eel, leech.
 [['Ular',()=>{for(let i=0;i<20&&!callSnake(trip);i++);}],['Belut',()=>{trip.mode='dip';trip.dip=.8;trip.checked=true;trip.basket=null;$('scoop').hidden=true;fillBasket(trip,'eel',null)}],['Lintah',()=>callLeech(trip)]].forEach(([n,f])=>{const e=document.createElement('button');e.textContent=n;e.style.cssText='height:30px;padding:0 9px;border:1px dashed #ffdc89;border-radius:15px;background:#04191e99;color:#ffe1a4;font:700 11px system-ui';e.onclick=()=>{if(trip?.fp&&trip.mode==='walk')f()};row.append(e)});
 $('trip').insertBefore(row,$('reveal'))
 // Out of the way while the snake is here.
 setInterval(()=>{row.style.display=trip?.snake||trip?.paya||!rowOn()?'none':'flex'},120)

 const panelView=async()=>{
  const d=await ask('admin',{p_action:'info'});if(!d)return;const run=(a,args,msg)=>async()=>{if(await ask('admin',{p_action:a,p_args:args||{}})){notify(msg);poll();panelView()}};
  show('Panel owner','<p class="chips"><span>Online '+d.online+'</span><span>Hari ini '+d.today+'</span><span>Semua pemain '+d.players+'</span></p><button id="oSay" class="gold">Buat pengumuman</button><button id="oTest">UJIAN</button><button id="oPay">Bayaran</button><button id="oBug">Masalah pemain</button><button id="oStep">Perjalanan pemain baru</button><button id="oClear">Kosongkan chat</button><button id="oOpen">'+(d.open?'Tutup chat dan online':'Buka semula online')+'</button><h3>Laporan</h3>'+(d.reports.length?d.reports.map((r,i)=>'<div class="case"><span><b>'+esc(r.name)+'</b> · '+r.n+' laporan'+(r.hidden?' · disembunyikan':'')+'<br>'+esc(r.body||'')+'</span><button data-ok="'+i+'">Biarkan</button><button data-hide="'+i+'">Padam</button><button data-ban="'+i+'">Ban</button></div>').join(''):'<p>Tiada laporan.</p>')+(d.banned.length?'<h3>Diban</h3>'+d.banned.map((r,i)=>'<div class="case"><span>'+esc(r.name)+'</span><button data-free="'+i+'">Buka ban</button></div>').join(''):''));
  $('oSay').onclick=()=>typeBox('Pengumuman kepada semua pemain',160,async v=>{const ok=await ask('admin',{p_action:'say',p_args:{text:v}});if(ok)poll();return !!ok});
  $('oStep').onclick=stepPanel;$('oTest').onclick=testMenu;$('oBug').onclick=()=>bugPanel();call('bug_owner',{p_action:'info'}).then(p=>{if(p.n&&$('oBug')){$('oBug').textContent='Masalah pemain · '+p.n;$('oBug').className='gold'}},()=>{});$('oPay').onclick=()=>payPanel();call('pay_owner',{p_action:'info'}).then(p=>{const n=p.claims.length+p.inbox.filter(r=>!p.claims.some(c=>c.fits.some(f=>f.ref===r.ref))).length;if(n&&$('oPay')){$('oPay').textContent='Bayaran · '+n;$('oPay').className='gold'}},()=>{});$('oClear').onclick=()=>{feed=feed.filter(f=>f.kind!=='chat');run('clear',{},'Chat dikosongkan')()};$('oOpen').onclick=run('open',{on:!d.open},d.open?'Online ditutup':'Online dibuka');
  for(const [k,a,m] of [['ok','show','Dibiarkan'],['hide','hide','Dipadam'],['ban','ban','Pemain diban']])for(const b of $('inside').querySelectorAll('[data-'+k+']')){const r=d.reports[+b.dataset[k]];b.onclick=run(a,{id:r.id,tag:r.tag},m)}
  for(const b of $('inside').querySelectorAll('[data-free]'))b.onclick=run('unban',{tag:d.banned[+b.dataset.free].tag},'Ban dibuka')
 };
 // How far new visitors get.
 const stepPanel=async()=>{
  const d=await ask('funnel',{});if(!Array.isArray(d))return;const names=[['buka','Buka link'],['main','Tekan Main'],['ikan','Ambil ikan pertama'],['makan','Beri makan'],['laga','Menang laga pertama'],['habis','Tamat tutorial'],['login','Login akaun baru']],sum=(k,src,f)=>d.filter(r=>r.step===k&&(!src||r.src===src)&&(!f||f(r))).reduce((a,r)=>a+r.n,0),days=[...new Set(d.map(r=>r.day))].sort().reverse(),day=days[0],all=sum('buka')||1;
  show('Perjalanan pemain baru','<p>7 hari lepas. Kiraan tanpa nama, sekali untuk setiap telefon.</p><div class="podium">'+names.map(([k,n])=>{const v=sum(k);return '<div style="grid-template-columns:150px 1fr 96px"><b>'+n+'</b><u><i style="width:'+Math.min(100,100*v/all)+'%"></i></u><strong>'+v+' <small style="display:inline">'+Math.round(100*v/all)+'%</small></strong></div>'}).join('')+'</div><p>Dari dalam TikTok atau Facebook: '+sum('buka','app')+' buka, '+sum('keluar','app')+' cuba login, '+sum('pindah')+' sampai ke Chrome atau Safari.'+(day?'<br>Hari ini: '+sum('buka','',r=>r.day===day)+' buka, '+sum('login','',r=>r.day===day)+' login.':'')+'<br>Halaman Google: '+sum('google')+' cuba, '+sum('masuk')+' berjaya, <b>'+sum('balik')+' balik tanpa siap</b>. Dari ikon di telefon: '+sum('google','ikon')+' cuba, '+sum('masuk','ikon')+' berjaya, '+sum('balik','ikon')+' balik.</p><button id="oBack">Kembali</button>');$('oBack').onclick=panelView
 };
 // Bug reports of the players. An answer shows in the player's own list.
 const bugPanel=async(a='info',args={},msg)=>{
  const d=await ask('bug_owner',{p_action:a,p_args:args});if(!d)return;if(msg)notify(msg);
  show('Masalah pemain','<button id="bgBack">Kembali</button>'+(d.rows.length?'<button id="bgCopy" class="gold">Salin semua</button>'+d.rows.map((r,i)=>'<div class="case claim"><span><b>'+esc(r.kind)+'</b> · '+(r.name?esc(r.name)+' · '+r.tag:'Tetamu')+' · '+new Date(r.at).toLocaleString('ms-MY')+'<br>'+esc(r.body)+'<br><small>'+esc(r.info)+'</small></span>'+(r.name?'<button data-reply="'+i+'">Balas</button>':'')+'<button data-done="'+i+'">Selesai</button></div>').join(''):'<p>Tiada laporan. Semua okay!</p>'));
  $('bgBack').onclick=panelView;
  if($('bgCopy'))$('bgCopy').onclick=async()=>{const t=d.rows.map(r=>'['+r.id+'] '+r.kind+' | '+(r.tag||'tetamu')+' | '+r.body+' | '+r.info).join('\n');try{await navigator.clipboard.writeText(t);notify('Disalin')}catch{notify('Tak dapat salin')}};
  for(const b of $('inside').querySelectorAll('[data-done]'))b.onclick=()=>bugPanel('done',{id:d.rows[+b.dataset.done].id},'Selesai');
  for(const b of $('inside').querySelectorAll('[data-reply]'))b.onclick=()=>{const r=d.rows[+b.dataset.reply];typeBox('Balas kepada '+r.name,200,async v=>{const ok=await ask('bug_owner',{p_action:'done',p_args:{id:r.id,text:v}});if(ok)bugPanel('info',{},'Balasan dihantar');return !!ok})}
 };
 // Money: the SociaBuzz connection, and payments that came without a good code.
 const payPanel=async(a='info',args={},msg)=>{
  const d=await ask('pay_owner',{p_action:a,p_args:args});if(!d)return a==='info'?null:payPanel();if(msg)notify(msg);
  const taken=new Set(d.claims.flatMap(c=>c.fits.map(f=>f.ref)));d.inbox=d.inbox.filter(r=>!taken.has(r.ref));
  const hook=NET.url+'/functions/v1/ikan-pay';
  show('Bayaran','<p class="chips"><span>Jumlah sokongan RM'+(d.sum/100).toFixed(2)+'</span><span>Token '+(d.token?'ADA':'BELUM')+'</span><span>Notis terakhir '+(d.seen?new Date(d.seen).toLocaleString('ms-MY'):'BELUM')+'</span></p><button id="pHook">Salin Webhook URL</button><button id="pToken">Simpan token</button><button id="pOpen" class="gold">'+(d.pay?'Tutup bayaran':'Buka bayaran untuk semua')+'</button>'+(d.claims.length?'<h3>Pemain kata hadiah tak masuk</h3>'+d.claims.map((c,i)=>'<div class="case claim"><span><b>'+esc(c.player)+'</b> · '+c.code+' · RM'+c.sen/100+' · '+new Date(c.at).toLocaleString('ms-MY')+'<br>Nama di SociaBuzz: '+esc(c.said)+'</span>'+(c.fits.length?c.fits.map((f,k)=>'<div class="fit"><small class="'+(f.same&&!f.other_mail?'yes':'')+'">'+(f.other_mail?'⚠️ Email lain. Minta resit dulu':f.same?'✓ Nama sama':'⚠️ Nama lain. Minta resit dulu')+'<br>Bayaran: '+esc(f.name||'tanpa nama')+' · '+new Date(f.at).toLocaleString('ms-MY')+'</small><button data-give="'+i+'_'+k+'" class="'+(f.same&&!f.other_mail?'gold':'')+'">Beri</button></div>').join(''):'<small>Tiada bayaran RM'+c.sen/100+' yang masuk. Kalau dia tak bayar, tekan Tolak.</small>')+'<button data-deny="'+i+'">Tolak</button></div>').join(''):'')+'<h3>Bayaran tanpa kod</h3>'+(d.inbox.length?d.inbox.map((r,i)=>'<div class="case"><span><b>'+esc(r.paid)+'</b> · '+esc(r.name||'Tanpa nama')+' · '+new Date(r.at).toLocaleString('ms-MY')+'<br>'+esc(r.message||'Tiada mesej')+'</span><button data-match="'+i+'">Beri hadiah</button><button data-drop="'+i+'">Buang</button></div>').join(''):'<p>Tiada.</p>')+'<button id="pBack">Kembali</button>');
  $('pBack').onclick=panelView;$('pHook').onclick=async()=>{try{await navigator.clipboard.writeText(hook);notify('URL disalin')}catch{notify(hook)}};
  $('pToken').onclick=()=>typeBox('Tampal token webhook dari SociaBuzz',300,async v=>{const ok=await ask('pay_owner',{p_action:'token',p_args:{token:v}});if(ok){notify('Token disimpan');payPanel()}return !!ok});
  $('pOpen').onclick=()=>{if(d.pay)return payPanel('open',{on:false},'Bayaran ditutup');show('Buka bayaran?','<p>Semua pemain boleh bayar dengan duit sebenar.</p><button id="pNo" class="gold">Batal</button><button id="pYes">Ya, buka</button>');$('pNo').onclick=()=>payPanel();$('pYes').onclick=()=>payPanel('open',{on:true})};
  for(const b of $('inside').querySelectorAll('[data-match]'))b.onclick=()=>{const r=d.inbox[+b.dataset.match];typeBox('Kod pemain untuk '+r.paid+' (contoh IKAN-1003K)',20,async v=>{const tag=+(v.match(/\d{4,}/)||[])[0];if(!tag){notify('Kod tak betul');return false}const ok=await ask('pay_owner',{p_action:'match',p_args:{ref:r.ref,tag}});if(ok){notify('Hadiah diberi');payPanel()}return !!ok})};
  for(const b of $('inside').querySelectorAll('[data-give]'))b.onclick=()=>{const [i,k]=b.dataset.give.split('_'),c=d.claims[i];payPanel('give',{claim:c.id,ref:c.fits[k].ref},'Hadiah diberi kepada '+c.player)};
  for(const b of $('inside').querySelectorAll('[data-deny]'))b.onclick=()=>payPanel('deny',{claim:d.claims[+b.dataset.deny].id},'Laporan ditolak');
  for(const b of $('inside').querySelectorAll('[data-drop]'))b.onclick=()=>payPanel('drop',{ref:d.inbox[+b.dataset.drop].ref},'Dibuang')
 };
 // Always in reach on the main menu, between the profile and the chat.
 if(window.ownerButtons!==null){const b=document.createElement('button');b.id='owner';b.textContent='OWNER';b.onclick=panelView;$('board').append(b)}
 // Every moment that offers Kongsi, staged: nothing is caught, paid, saved or told.
 const shareTest=()=>{
  const l=[['Sawah: Legendary',()=>field(3)],['Sawah: Mythic',()=>field(4)],['Joran Atuk: Legendary',()=>rod(4)],['Joran Atuk: Mythic',()=>rod(5)],['Anak dah besar: Legendary',()=>grown(3)],['Anak dah besar: Mythic',()=>grown(4)],['Hadiah hari ke-5',()=>{show('Hadiah hari ke-5!','<img class="big q3" alt="" src="fish/'+(GIFT_FISH+1)+'.webp"><p><b class="r3">Legendary</b> · <b>'+catalog[GIFT_FISH]+'</b> milik awak!</p><button id="stShare" class="gold">Kongsi</button><button id="stBack">Kembali</button>');$('stShare').onclick=()=>shareView({look:GIFT_FISH,power:80},shareTest);$('stBack').onclick=shareTest}]];
  const some=r=>{const a=types.map((t,i)=>t===ranks[r]&&i<KINDS&&!limitedFish.has(i)?i:-1).filter(i=>i>=0);return a[Math.floor(Math.random()*a.length)]};
  const field=r=>{panel.close();$('hub').hidden=true;$('trip').hidden=false;$('reveal').innerHTML='<img alt="" src="fish/'+(BABY+1)+'.webp"><div><b class="r'+r+'">'+ranks[r]+'</b><h3>Anak ikan rahsia</h3><p>Betina · Kekuatan 62<br>Besarkan dia untuk tahu dia ikan apa.<br>Ini ujian, ikan tak disimpan.</p><button id="goOn">Teruskan</button><button id="revShare">Kongsi</button></div>';$('reveal').className='glow'+r;$('reveal').hidden=false;sfx('found'+r);$('revShare').onclick=()=>shareView({look:BABY,rank:r,power:62});$('goOn').onclick=()=>{$('reveal').hidden=true;$('trip').hidden=true;mainMenu();shareTest()}};
  const rod=async r=>{if(!window.kailOn)await pestaGo();if(!window.kailOn||!KL)return;const a=kailFish.map((f,i)=>f[1]===r?i:-1).filter(i=>i>=0),i=a[Math.floor(Math.random()*a.length)],go=()=>{const K=KL;if(!K)return;if(panel.open)panel.close();kailFishSrc?.(i);Object.assign(K,{news:{i,...kailSize(i,true),pay:0,fresh:true,clean:true},beat:0,fp:null,growl:0,age:0,flap:0,quip:['Ini ujian, ikan tak disimpan',5]});K.float={x:1.45,y:.68,up:0};kailTo(K,'naik')};setTimeout(go,1800)};
  const grown=r=>{const f=some(r);sfx('found4');show('Warna penuh!','<img class="big grown q'+r+'" alt="" src="fish/'+(f+1)+'.webp"><p>Anak ikan awak sudah dewasa. Dia ialah <b>'+catalog[f]+'</b>!</p><button id="stShare" class="gold">Kongsi</button><button id="stBack">Kembali</button>');$('stShare').onclick=()=>shareView({look:f,power:72},shareTest);$('stBack').onclick=shareTest};
  show('Uji butang Kongsi','<p>Hanya owner nampak. Tekan satu, lepas tu tekan <b>Kongsi</b>. Tiada ikan, syiling atau pengumuman yang berubah.</p>'+l.map(([t],i)=>'<button data-st="'+i+'" class="gold">'+t+'</button>').join(''));for(const b of $('inside').querySelectorAll('[data-st]'))b.onclick=()=>l[+b.dataset.st][1]()
 };
 window.ownerButtons=()=>{for(const [t,f] of [['Panel owner',panelView],['Uji butang Kongsi',shareTest],['Uji ikan giant',()=>moyangTest()],['UJIAN',testMenu],['Pilih ikan Joran Atuk',()=>pilihIkan()]]){const b=document.createElement('button');b.className='gold';b.textContent=t;b.onclick=f;$('inside').append(b)}}
}
