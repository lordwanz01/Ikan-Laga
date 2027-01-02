// Moyang Atuk, the giant of Joran Atuk (fish 242, MOYANG): one for everybody who has all 80 kinds, numbered in the order they finished (server/moyang.sql).
// MOYANG_OPEN: false while only the owner looks at it (Panel owner, Uji ikan giant). Nothing is saved on the server then.
const MOYANG_OPEN=true;
// All kinds are in the album and the giant has not been called yet.
const moyangReady=()=>MOYANG_OPEN&&!!user.pancing&&!user.pancing.giant&&Object.keys(user.pancing.fish||{}).filter(i=>+i<KAIL).length>=KAIL;
async function moyangTake(){
 const k=user.pancing;if(!k||k.giant)return;const b=$('gmTake');if(b)b.disabled=true;
 // The server counts the five Mythics by their numbers: those caught on a poor line are told first.
 for(let i=0;i<KAIL;i++){const f=k.fish[i];if(types[KINDS+i]==='Mythic'&&f&&!f.no){const n=await call('kail_catch',{p_fish:i,p_g:+f.kg.toFixed(2),p_cm:+f.cm.toFixed(1)}).catch(()=>null);if(n?.no)f.no=n.no}}
 await push();
 const d=await ask('kail_giant',{});if(!d?.no){if(b)b.disabled=false;if(d)notify('Belum boleh. Cuba lagi sekejap');return}
 k.giant=d.no;moyangHome(d.no);moyangShow(d.no)
}
// As strong as a wild Mythic of Joran Atuk; with a tank of its own.
function moyangHome(no,test=false){
 const gene=()=>clamp(Math.round(69+Math.random()*14),30,80),id=adopt({look:MOYANG,sex:Math.random()<.5?'Jantan':'Betina',hpG:gene(),atkG:gene(),quiet:true,...test&&{uji:1}});
 Object.assign(user.records[id],{wild:'Joran Atuk',siri:no,weight:88,length:30});user.slots=Math.min(MAX_SLOTS,Math.max(user.slots+1,user.owned.length));save();return id
}
// First a shadow that swims past, then the whole fish.
function moyangShow(no){
 if(window.kailOn)kailClose();panel.close();let e=$('gmStage');e?.remove();e=document.createElement('div');e.id='gmStage';e.setAttribute('role','dialog');e.setAttribute('aria-label','Ikan giant Moyang Atuk');
 e.innerHTML='<div class="gmTurn"><div class="gmRays"></div>'+'<i class="gmBub"></i>'.repeat(14)+'<p class="gmSay">Atuk letak joran perlahan-lahan… “Dia dah datang.”</p><img class="gmPass" alt="" src="fish/'+(MOYANG+1)+'.webp"><div class="gmFish"><img alt="Moyang Atuk" src="fish/'+(MOYANG+1)+'.webp"></div><div class="gmName"><small>IKAN GIANT</small><h2>MOYANG ATUK</h2><b>'+noText(no)+'</b></div><div class="gmBtn"><button id="gmSee">Lihat dalam akuarium</button><button id="gmShare">Kongsi</button></div></div>';
 document.body.append(e);e.querySelectorAll('.gmBub').forEach((b,i)=>{b.style.left=(i*37%100)+'%';b.style.animationDelay=(i*.37%3)+'s';b.style.setProperty('--z',(6+i*5%14)+'px')});
 sfx('splash');const T=[setTimeout(()=>sfx('splash'),1500),setTimeout(()=>{sfx('found4');navigator.vibrate?.([60,40,160])},4200)];
 const id=user.owned.findLast(n=>designOf(n)===MOYANG),end=f=>()=>{T.forEach(clearTimeout);e.remove();mainMenu(false);f()};
 $('gmSee').onclick=end(()=>viewFish(id));$('gmShare').onclick=end(()=>shareView(shareOf(id),()=>viewFish(id)))
}
document.addEventListener('click',e=>{if(e.target.closest?.('#gmTake'))moyangTake()});
// Finished but never called before the festival closed: asked once at every start.
{const was=window.onHello;window.onHello=()=>{was?.();setTimeout(()=>{if(pesta&&!pestaOpen()&&moyangReady()&&!panel.open&&!tripOn&&!arenaOn)show('Ikan giant menunggu!','<p>Awak dah lengkapkan semua '+KAIL+' ikan Joran Atuk.</p><button id="gmTake" class="gold">Panggil ikan giant!</button>')},9000)}}
// ---- Owner only ----
function moyangTest(){
 const have=user.owned.filter(id=>designOf(id)===MOYANG&&user.records[id].uji);
 show('Uji ikan giant','<p>Hanya owner nampak. Ikan ujian bernombor 1, tak diumumkan dan tak ambil nombor sebenar pemain.</p><button id="gmGo" class="gold">Tunjuk dia datang</button>'+(have.length?'<button id="gmDrop">Buang ikan giant ujian</button>':'')+'<h3>Hulubalang</h3><button id="huGo" class="gold">Uji Hulubalang</button>'+(user.owned.some(id=>designOf(id)===HULU)?'<button id="huDrop">Buang Hulubalang ujian</button>':''));
 $('huGo').onclick=()=>{let id=user.owned.find(n=>designOf(n)===HULU);if(id===undefined){id=adopt({look:HULU,sex:'Jantan',hpG:72,atkG:72,quiet:true,uji:1});user.slots=Math.min(MAX_SLOTS,Math.max(user.slots,user.owned.length))}user.fish=id;save();choose(id);panel.close();mainMenu();notify('Sentuh dia untuk kembang')};
 if($('huDrop'))$('huDrop').onclick=()=>{const out=user.owned.filter(id=>designOf(id)===HULU&&user.records[id].uji);if(!out.length||user.owned.length<=out.length)return;user.owned=user.owned.filter(id=>!out.includes(id));for(const id of out)delete user.records[id];if(!user.owned.includes(user.fish))user.fish=user.owned[0];save();choose(user.fish);panel.close();notify('Hulubalang ujian dibuang')};
 $('gmGo').onclick=()=>{if(!have.length)moyangHome(1,true);moyangShow(1)};
 if(have.length)$('gmDrop').onclick=()=>{if(user.owned.length<=have.length)return;user.owned=user.owned.filter(id=>!have.includes(id));for(const id of have)delete user.records[id];user.slots=Math.max(3,user.owned.length,user.slots-have.length);if(!user.owned.includes(user.fish))user.fish=user.owned[0];save();choose(user.fish);panel.close();notify('Ikan giant ujian dibuang')}
}
