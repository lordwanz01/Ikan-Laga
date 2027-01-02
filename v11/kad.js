// Two cards. The player's card: tap a name in the talk to see who it is and the best fish (server/profil.sql).
// The fish card: a tall picture of a grown fish, made on the phone, to share outside the game.
const cardInk=['#d9f3ec','#6cc0ff','#cf9bff','#ffd24a','#ff6a56','#8fe6a0'],cardOrder=[4,3,2,1,5,0];
const GAME_LINK='https://ikan-laga.ikanlaga.workers.dev/';
// Best first: rarity, then strength. One of each kind. Fish that are only sold count only with a number from the server.
function bestFish(d){
 const nos=new Map((d.nos||[]).map(([f,no,of])=>[f,[no,of]])),by=new Map;if(d.siri)nos.set(PUSAKA,[d.siri]);
 for(const [look,power,main] of d.fish||[]){if(!catalog[look]||look===BABY||bakaFish(look)&&!BAKA_OPEN||(supFish.includes(look)||look===PUSAKA||look===HULU)&&!nos.has(look))continue;const was=by.get(look);if(!was||main||(power||0)>was.power)by.set(look,{look,power:Math.max(power||0,was?.power||0),main:main||was?.main,no:nos.get(look)})}
 for(const [look,no] of nos)if(!by.has(look)&&catalog[look])by.set(look,{look,power:70,no});
 return [...by.values()].sort((a,b)=>cardOrder.indexOf(rarity(a.look))-cardOrder.indexOf(rarity(b.look))||b.power-a.power)
}
// Rare youngsters (Epic and up) still growing: the rarity was already told in the talk, the design stays a secret.
const rareFry=d=>(d.fry||[]).filter(([l])=>catalog[l]&&[2,3,4].includes(rarity(l))).map(([l,size])=>({young:rarity(l),size})).sort((a,b)=>b.young-a.young||b.size-a.size);
// f: the line in the talk that was tapped. back: where Kembali goes.
async function profileView(f,back=chatView){
 if(!me)return login();
 show(realName(f),'<p class="wait2">Sekejap...</p>');
 const d=await ask('profile',{p_tag:+f.tag});if(!panel.open||$('heading').textContent!==realName(f))return;if(!d)return back();
 const grown=bestFish(d),fry=rareFry(d),l=[...fry.filter(h=>h.young===4),...grown,...fry.filter(h=>h.young<4)],own=d.tag===me.tag,hero=grown[0],told=(...t)=>Math.max(0,...t.map(w=>l.findIndex(w)).filter(n=>n>=0).slice(0,1)),from=f.kind!=='find'||plain3.has(f.how)?0:+f.fish===999?told(h=>h.young===+f.rank,h=>!h.young&&rarity(h.look)===+f.rank):told(h=>h.look===+f.fish),rank=d.pvp?.rank||0,saved=f.kind==='chat'&&!own;
 const cheer=own?'':f.how==='baru'?'Selamat datang':f.how==='sokong'?'Terima kasih':f.kind==='find'?'Tahniah':'';
 const medal=(pic,a,b)=>'<div><img alt="" src="'+pic+'"><span><b>'+a+'</b><small>'+b+'</small></span></div>';
 const draw=n=>{const h=l[n]||null;
  if(h?.young)return '<figure class="q'+h.young+'"><img class="young" alt="" src="fish/'+(BABY+1)+'.webp"><figcaption><b>Anak ikan '+ranks[h.young].toUpperCase()+'</b><em class="r'+h.young+'">Sedang membesar · '+h.size+'%</em></figcaption></figure>';
  return h?'<figure class="q'+rarity(h.look)+'"><img alt="" src="fish/'+(h.look+1)+'.webp"><figcaption><b>'+catalog[h.look]+'</b><em class="r'+rarity(h.look)+'">'+types[h.look]+(h.no?' · '+noText(...h.no):h.power?' · Kekuatan '+h.power:'')+'</em></figcaption></figure>':'<figure><img class="young" alt="" src="fish/'+(BABY+1)+'.webp"><figcaption><b>Masih bela anak ikan</b><em>Belum ada ikan dewasa</em></figcaption></figure>'};
 show(realName(d),'<div class="pCard"><div id="pHero">'+draw(from)+'</div><section>'+(d.owner?'<em class="chip boss2">OWNER ★</em>':d.sup?'<em class="chip sup'+d.sup+'">PENYOKONG</em>':'')+((d.nos||[]).filter(([f])=>f===EDISI).map(([,no,of])=>'<div class="kingP"><img alt="" src="ui/raja.webp"><span><b>RAJA LUBUK</b><small>'+noText(no,of)+'</small></span></div>').join(''))+(d.words?'<q>'+esc(d.words)+'</q>':'')
  +medal('pvp/r'+rank+'.webp',RANKS[rank][0],d.pvp?d.pvp.points+' mata · Menang '+d.pvp.wins:'Belum masuk Arena')+medal('ui/album.webp',grown.length+' jenis ikan','Main '+d.days+' hari')
  +(cheer?'<button id="pCheer" class="gold">'+cheer+'! 🎉</button>':'')+(own&&hero?'<button id="pShare" class="gold">Kongsi ikan ini</button>':'')+'</section></div>'
  +(l.length>1?'<div class="pRow">'+l.slice(0,Math.max(12,from+1)).map((h,n)=>'<button data-look="'+n+'" class="q'+(h.young||rarity(h.look))+(n===from?' on':'')+'"><img alt="'+(h.young?'Anak ikan '+ranks[h.young]:catalog[h.look])+'" src="thumb/'+((h.young?BABY:h.look)+1)+'.webp"></button>').join('')+(l.length>Math.max(12,from+1)?'<span>+'+(l.length-Math.max(12,from+1))+'</span>':'')+'</div>':'')
  +(saved?'<button id="sayBad">Laporkan mesej</button>':'')+(me.admin&&f.kind==='chat'?'<button id="sayHide">Padam mesej</button>':'')+(me.admin&&!own?'<button id="sayMute">Senyapkan 1 jam</button><button id="sayBan">Ban pemain</button>':'')+'<button id="pBack">Kembali</button>');
 let on=from;$('inside').querySelector('.pRow .on')?.scrollIntoView({block:'nearest',inline:'center'});for(const b of $('inside').querySelectorAll('[data-look]'))b.onclick=()=>{on=+b.dataset.look;$('pHero').innerHTML=draw(on);for(const e of $('inside').querySelectorAll('[data-look]'))e.classList.toggle('on',e===b);sfx('swipe')};
 $('pBack').onclick=back;
 if($('pCheer'))$('pCheer').onclick=async()=>{$('pCheer').disabled=true;await sendTalk(cheer+' '+realName(d)+'! 🎉');chatView()};
 if($('pShare'))$('pShare').onclick=()=>l[on].young?notify('Tunggu dia besar dulu, baru boleh kongsi'):shareView({look:l[on].look,power:l[on].power,no:l[on].no},()=>profileView(f,back));
 const act=(a,args,msg)=>async()=>{if(await ask('admin',{p_action:a,p_args:args})){feed=feed.filter(x=>a==='mute'||x.id!==f.id&&(a!=='ban'||x.tag!==f.tag));notify(msg)}chatView()};
 if($('sayBad'))$('sayBad').onclick=async()=>{if(await ask('report',{p_id:f.id}))notify('Laporan dihantar. Terima kasih');chatView()};
 if($('sayHide'))$('sayHide').onclick=act('hide',{id:f.id},'Mesej dipadam');
 if($('sayMute'))$('sayMute').onclick=act('mute',{tag:f.tag,mins:60},'Disenyapkan 1 jam');
 if($('sayBan'))$('sayBan').onclick=act('ban',{tag:f.tag},'Pemain diban')
}

// ---- The fish card ----
const cardPics={},cardPic=src=>cardPics[src]??=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>{delete cardPics[src];no()};i.src=src});
// A youngster straight from the field: its rank is known, its design is not (o.look = BABY, o.rank).
const cardRank=o=>o.rank??rarity(o.look),cardName=o=>o.rank===undefined?catalog[o.look]:'Anak ikan rahsia';
async function fishCard(o){
 const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),k=cardRank(o),ink=cardInk[k];
 const [fish,back]=await Promise.all([cardPic('fish/'+(o.look+1)+'.webp'),cardPic(CARD_BACK).catch(()=>cardPic('lagoon.webp')),document.fonts?.load('80px Lilita'),document.fonts?.load('900 40px Nunito')]);
 const s=Math.max(W/back.naturalWidth,H/back.naturalHeight);x.drawImage(back,(W-back.naturalWidth*s)/2,(H-back.naturalHeight*s)/2,back.naturalWidth*s,back.naturalHeight*s);
 let g=x.createRadialGradient(W/2,600,60,W/2,600,440);g.addColorStop(0,ink+'70');g.addColorStop(1,ink+'00');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.translate(W/2,600);x.globalCompositeOperation='lighter';x.fillStyle=ink+'1c';const far=cardFramed()?445:760;for(let i=0;i<16;i++){x.rotate(PI/8);x.beginPath();x.moveTo(0,0);x.lineTo(far,-far*.08);x.lineTo(far,far*.08);x.fill()}x.restore();
 if(!cardFramed()){g=x.createLinearGradient(0,880,0,H);g.addColorStop(0,'#00121600');g.addColorStop(.35,'#001216c0');g.addColorStop(1,'#001216e8');x.fillStyle=g;x.fillRect(0,880,W,H-880);
  x.lineWidth=26;x.strokeStyle='#3a1c06';x.strokeRect(13,13,W-26,H-26);x.lineWidth=8;x.strokeStyle='#e9b64c';x.strokeRect(30,30,W-60,H-60)}
 const put=(t,y,size,fill,font='Lilita,Georgia,serif',most=900)=>{x.font=(font[0]==='N'?'900 ':'')+size+'px '+font;const w=x.measureText(t).width,q=Math.min(1,most/w);x.save();x.translate(W/2,y);x.scale(q,q);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*.2;x.strokeStyle='#04161c';x.strokeText(t,0,0);x.fillStyle=fill;x.fillText(t,0,0);x.restore()},plain='Nunito,system-ui,sans-serif';
 const L=cardFramed()?[178,268,610,975,1056,1128,1180,790,640]:[138,238,625,1030,1120,1200,1252,900,900];
 put('IKAN LAGA',L[0],92,'#ffd868',undefined,L[7]);put(o.look===PUSAKA?'LEGENDARY PUSAKA':o.look===MOYANG?'GIANT MYTHIC':o.no&&!pancingFish(o.look)?'LEGENDARY LIMITED':ranks[k].toUpperCase(),L[1],56,ink);
 const fw=cardFramed()?800:830,fh=fw*fish.naturalHeight/fish.naturalWidth,q=Math.min(1,(cardFramed()?620:680)/fh);x.save();x.shadowColor='#000a';x.shadowBlur=50;x.shadowOffsetY=26;x.drawImage(fish,W/2-fw*q/2,L[2]-fh*q/2,fw*q,fh*q);x.restore();
 if(o.rank!==undefined)put('?',L[2],300,'#ffffffe0');put(cardName(o),L[3],88,'#fff6dc',undefined,L[7]);
 put([o.no?noText(...o.no):'',o.power?'Kekuatan '+o.power:'',o.who?'Tuan: '+o.who:''].filter(Boolean).join('  ·  '),L[4],38,'#ffe9a8',plain,L[7]-40);
 put('Main percuma dalam telefon',L[5],34,'#d9f3ec',plain,L[8]);put('ikan-laga.ikanlaga.workers.dev',L[6],38,'#ffd868',plain,L[8]);
 return new Promise(ok=>c.toBlob(ok,'image/jpeg',.92))
}
const CARD_BACK='ui/kad.webp',cardFramed=()=>!!cardPics[CARD_BACK];
const shareText=o=>o.text||(o.rank!==undefined?'Baru dapat anak ikan '+ranks[o.rank].toUpperCase()+' di Sawah Padi! Agak-agak dia jadi ikan apa? 👀':o.look===PUSAKA?'Aku buka peti harta dan dapat '+catalog[o.look]+(o.no?' '+noText(...o.no):''):o.look===MOYANG?'Aku lengkapkan semua '+KAIL+' ikan Joran Atuk dan dapat ikan GIANT '+catalog[o.look]+(o.no?' '+noText(...o.no):''):o.no&&pancingFish(o.look)?'Aku pancing MYTHIC '+catalog[o.look]+' '+noText(...o.no):bakaFish(o.look)?'Aku biak ikan dan dapat '+types[o.look].toUpperCase()+' '+catalog[o.look]:pancingFish(o.look)?'Aku pancing '+types[o.look].toUpperCase()+' '+catalog[o.look]+' di Joran Atuk':o.no?'Aku ada ikan Limited '+catalog[o.look]+' '+noText(...o.no):[2,3,4].includes(rarity(o.look))?'Aku dapat '+types[o.look].toUpperCase()+' '+catalog[o.look]:'Ikan aku dah besar, '+catalog[o.look])+(o.rank!==undefined?' 🐟 Main Ikan Laga, percuma: ':' dalam Ikan Laga! 🐟 Main percuma: ');
// Threads makes a picture of the link by itself.
const threadsLink=o=>'https://www.threads.net/intent/post?text='+encodeURIComponent(shareText(o))+'&url='+encodeURIComponent(GAME_LINK);
// The picture is made first, because a phone opens its share sheet only straight after a tap.
async function shareView(o,back=()=>panel.close()){
 if(!o.make&&me&&!plainPlayer.test(user.name))o.who??=realName(me);
 const name=o.make?o.name:cardName(o);
 show(o.title||'Kongsi ikan','<div class="sCard'+(o.make&&!o.tall?' wideCard':'')+'"><div class="sPic'+(o.make?'':' q'+cardRank(o))+'"><p>Sedang buat kad...</p></div><div><p>'+(o.say||'Tunjuk <b class="r'+cardRank(o)+'">'+name+'</b> pada kawan-kawan.')+'</p><button id="sGo" class="gold" disabled>Kongsi gambar</button>'+(o.more?'<button id="sMore">'+o.more[0]+'</button>':'')+'<button id="sThreads">Post di Threads</button><button id="sSave" disabled>Simpan gambar</button><button id="sText">Salin ayat dan link</button><button id="sBack">Kembali</button></div></div>');
 $('sBack').onclick=back;if(o.more)$('sMore').onclick=o.more[1];$('sThreads').onclick=()=>window.open(threadsLink(o),'_blank','noopener');$('sText').onclick=async()=>{try{await navigator.clipboard.writeText(shareText(o)+GAME_LINK);notify('Ayat dan link disalin')}catch{notify('Tak dapat salin di sini')}};
 let blob;try{blob=await(o.make?o.make():fishCard(o))}catch{}const box=$('inside').querySelector('.sPic');if(!box)return;if(!blob){box.innerHTML='<p>Kad tak dapat dibuat. Cuba lagi.</p>';return}
 const url=URL.createObjectURL(blob),file=new File([blob],'Ikan Laga '+name.replace(/[^\w ]/g,'')+'.jpg',{type:'image/jpeg'}),can=!!navigator.canShare?.({files:[file]});
 box.innerHTML='<img alt="Kad '+esc(name)+'" src="'+url+'">';panel.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
 const keep=()=>{const a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();notify('Gambar disimpan')};
 $('sSave').disabled=false;$('sSave').onclick=keep;$('sGo').disabled=false;
 $('sGo').onclick=async()=>{
  // Some apps' own browsers cannot send a picture: then the words and the link go, or the picture is saved.
  try{if(can)await navigator.share({files:[file],text:shareText(o)+GAME_LINK});else if(navigator.share)await navigator.share({text:shareText(o)+GAME_LINK});else keep()}catch(e){if(e?.name!=='AbortError')keep()}
 }
}
const shareOf=id=>{const r=record(id);return {look:designOf(id),power:strength(genes(id)),no:r.no?[r.no,r.of]:r.siri?[r.siri]:undefined}};
// Set here because support.js, loaded after harta.js, starts the list of what follows a login.
{const was=window.onHello;window.onHello=()=>{was?.();loadPeti()}}
