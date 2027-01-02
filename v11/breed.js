// Pembiakan. Home-bred and wild fish are owned IDs from BRED (1000) up; records[id].look is the catalog design.
// user.brood = {at, babies:[{look,sex,hpG,atkG,gen}], names:[father, mother], told}. All times are clock times.
const EGG=120000,FRY=180000,REST=600000,BREED_COST=50,BABY_COINS=20;
const strength=r=>Math.round((r.hpG+r.atkG)/2);
const minutes=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const genes=id=>{const r=record(id),base=Math.round(50+step(rarity(id))*5);return {hpG:r.hpG??base,atkG:r.atkG??base,gen:r.gen||1}};
let mate={},mateLast='Jantan';
function broodStage(){
 const b=user.brood;if(!b)return null;
 const past=Date.now()-b.at;
 return past<EGG?{key:'egg',left:EGG-past}:past<EGG+FRY?{key:'fry',left:EGG+FRY-past}:{key:'ready',left:0}
}
// What each child can become, in percent. The menu shows exactly this and makeBaby() draws from it.
// Parents of one rarity: 45 each. Otherwise the plainer parent 65, the rarer 25. Always 10 for a surprise.
const LUCKY=10,LUCKY_ODDS=[30,30,0,0,0,40]; // surprise by rarity, in the order of ranks. Epic and Legendary have to be found in the rice field.
// A fish of Joran Atuk (pancingFish) marries an ordinary one. The young are ordinary kinds, so its own kind can only be caught; they get its blood (+BLOOD strength).
// -1 stands for any ordinary Rare fish: a rarer parent than that is not simply copied.
const BLOOD=3,ofPancing=id=>pancingFish(designOf(id)),ofBaka=id=>bakaFish(designOf(id)),special=id=>ofPancing(id)||ofBaka(id);
// A fish of Buku Baka (baka.js) is not copied either: it is only born from its own pair, which the server knows. -6: any ordinary Uncommon fish.
function breedOdds(a,b){
 if(special(a)&&special(b))return [[-6,60],[-1,30]];
 if(special(a)!==special(b)){const [o,p]=special(a)?[b,a]:[a,b],s=step(rarity(o));return s<2?[[designOf(o),100-LUCKY]]:s>step(rarity(p))?[[designOf(o),25],[-1,65]]:[[designOf(o),45],[-1,45]]}
 const [x,y]=[a,b].map(designOf);if(x===y)return [[x,100-LUCKY]];
 const d=step(rarity(a))-step(rarity(b));return d?[[x,d<0?65:25],[y,d<0?25:65]]:[[x,45],[y,45]]
}
// One child: average of both parents plus luck. All hatch small and see-through and must be raised.
function makeBaby(a,b,rnd=Math.random){
 const ga=genes(a),gb=genes(b),crown=[a,b].filter(id=>record(id).medals?.[0]).length*3+(ofPancing(a)||ofPancing(b)?BLOOD:0),mix=k=>clamp(Math.round((ga[k]+gb[k])/2+rnd()*14-5+crown),30,100);
 const odds=breedOdds(a,b),k=pick([...odds.map(o=>o[1]),LUCKY],rnd),look=!odds[k]?randomLook(LUCKY_ODDS,rnd):odds[k][0]<0?randomLook(odds[k][0]===-6?[0,0,0,0,0,1]:[0,1,0,0,0,0],rnd):odds[k][0];
 return {look,grow:true,sex:rnd()<.5?'Jantan':'Betina',hpG:mix('hpG'),atkG:mix('atkG'),gen:Math.max(ga.gen,gb.gen)+1}
}
function mateProblem(id){
 const r=record(id);
 return growProblem(id)||(types[designOf(id)]==='Mythic'?'Mythic tak boleh biak':giftFish.has(designOf(id))?'Ikan hadiah, tak boleh biak':hartaFish(designOf(id))?'Ikan harta, tak boleh biak':limitedFish.has(designOf(id))&&!special(id)?'Limited, tak boleh biak':'')||(r.rest>Date.now()?'Rehat '+minutes(r.rest-Date.now()):r.food<50?'Lapar':r.health<60?'Perlu rawatan':'')
}
function breedMenu(){
 if(!user.owned.length)return confirmFish(requested);
 if(user.brood)return broodView();
 user.owned.forEach(id=>decay(record(id)));
 const of=sex=>user.owned.filter(id=>record(id).sex===sex);
 for(const sex of ['Jantan','Betina']){
  const ok=of(sex).filter(id=>!mateProblem(id));
  if(!ok.includes(mate[sex]))mate[sex]=ok.includes(user.fish)?user.fish:ok[0]
 }
 // Two fish of Joran Atuk make no pair: the one chosen last stays, the other becomes an ordinary one.
 if(['Jantan','Betina'].every(s=>mate[s]!==undefined&&ofPancing(mate[s]))){const o=mateLast==='Jantan'?'Betina':'Jantan';mate[o]=of(o).find(id=>!mateProblem(id)&&!ofPancing(id))}
 const missing=['Jantan','Betina'].find(sex=>!of(sex).length);
 if(missing){
  show('Pembiakan','<p>Awak perlukan seekor jantan dan seekor betina. Ikan '+missing.toLowerCase()+' belum ada.</p><p>'+(kacaFree()?'Cari yang '+missing.toLowerCase()+' di kedai. Ikan di situ bertukar setiap '+KACA_H+' jam.':'Kedai ada anak ikan '+missing.toLowerCase()+' setiap hari. Besarkan dia sampai dewasa.')+'</p><button id="toShop">Pergi ke kedai</button>');
  $('toShop').onclick=kedaiGo;return
 }
 if(window.bakaOn)return breedEasy(of);
 const card=id=>{const p=mateProblem(id);return '<button data-mate="'+id+'" aria-pressed="'+(mate[record(id).sex]===id)+'" '+(p?'disabled':'')+'><img alt="" src="'+thumbImg(id)+'"><span>'+esc(fishName(id))+'<em>'+(p||'<span class="r'+rarity(id)+'">'+types[designOf(id)]+'</span>'+(ofPancing(id)?' · Joran Atuk':ofBaka(id)?' · Baka':'')+' · Kekuatan '+strength(genes(id)))+'</em></span></button>'};
 const ready=mate.Jantan!==undefined&&mate.Betina!==undefined,poor=user.coins<BREED_COST;
 const a=mate.Jantan,b=mate.Betina,extra=ready?extraYoung(a,b):0,sum=LUCKY_ODDS.reduce((n,v)=>n+v,0);
 const odds=ready?'<b class="oddsTitle">Peluang setiap anak</b><div class="odds">'+breedOdds(a,b).sort((m,n)=>n[1]-m[1]).map(([look,p])=>look<0?'<div class="q'+(look===-6?5:1)+'">'+icon('gift')+'<span><b>'+p+'%</b>Ikan biasa rawak<em class="r'+(look===-6?'5">Uncommon':'1">Rare')+'</em></span></div>':'<div class="q'+ranks.indexOf(types[look])+'"><img alt="" src="thumb/'+(look+1)+'.webp"><span><b>'+p+'%</b>'+catalog[look]+'<em class="r'+ranks.indexOf(types[look])+'">'+types[look]+'</em></span></div>').join('')+'<div class="luck">'+icon('gift')+'<span><b>'+LUCKY+'%</b>Kejutan<em>Ikan rawak</em></span></div></div><p class="luckLine">Kejutan: '+[0,5,1,2,3,4].filter(k=>LUCKY_ODDS[k]).map(k=>'<span class="r'+k+'">'+ranks[k]+' '+LUCKY*LUCKY_ODDS[k]/sum+'%</span>').join(' · ')+'</p>'+(ofPancing(a)||ofPancing(b)?'<p class="luckLine"><b>Darah ikan pancing:</b> kekuatan anak +'+BLOOD+'. Anak lahir sebagai ikan biasa.</p>':''):'<p>Pilih seekor jantan dan seekor betina yang sihat dan kenyang.'+(['Jantan','Betina'].some(s=>mate[s]!==undefined&&ofPancing(mate[s]))?' <b>Ikan pancing perlu pasangan ikan biasa.</b>':'')+'</p>';
 show('Pembiakan',(window.bakaTop?.(ready?a:undefined,b)||'')+odds+'<div class="mateRow"><button id="mateGo" class="gold">'+(poor?'Syiling tak cukup':'Kahwinkan · '+BREED_COST+icon('coin'))+'</button><p>Dapat 1 hingga 3 anak'+(extra?', tambah '+extra:'')+'. Anak lahir kecil, besarkan untuk tahu dia ikan apa.</p></div><div class="pairs">'+['Jantan','Betina'].map(sex=>'<section><b>'+icon(sex==='Jantan'?'male':'female')+sex+'</b>'+of(sex).map(card).join('')+'</section>').join('')+'</div><p>Beri induk cacing sutera sampai Sedia biak '+RIPE+'% untuk tambah seekor anak. Telur menetas dan besar dalam 5 minit. Induk guna 25% kenyang dan berehat 10 minit.</p>');
 $('mateGo').disabled=!ready||poor;$('mateGo').onclick=mateNow;window.bakaWire?.();
 for(const b of $('inside').querySelectorAll('[data-mate]'))b.onclick=()=>{const id=+b.dataset.mate,y=panel.scrollTop;mate[mateLast=record(id).sex]=id;breedMenu();panel.scrollTop=y}
}
// One to three young by the eggs saved, and one more for each parent fed well on silk worms.
const RIPE=50,extraYoung=(...ids)=>ids.filter(id=>(record(id).ripe||0)>=RIPE).length;
async function mateNow(){
 const a=mate.Jantan,b=mate.Betina;let luck=null;
 if(window.bakaOn){$('mateGo').disabled=true;luck=await bakaTry(a,b);if(!panel.open||mate.Jantan!==a||mate.Betina!==b)return}
 if(user.brood||user.coins<BREED_COST||![a,b].every(id=>user.owned.includes(id)&&!mateProblem(id))||ofPancing(a)&&ofPancing(b))return breedMenu();
 user.coins-=BREED_COST;
 // Five are drawn now; how many hatch depends on the eggs saved. Leaving early still gives one.
 const pool=Array.from({length:5},()=>makeBaby(a,b)),extra=extraYoung(a,b);
 luck?.young?.forEach((c,i)=>{if(c!=null&&pool[i])Object.assign(pool[i],{look:c,par:[designOf(a),designOf(b)]})});if(luck?.uji)for(const x of pool)x.uji=1;
 user.brood={at:Date.now(),babies:pool.slice(0,1),names:[fishName(a),fishName(b)],...luck?.right&&{luck:luck.pct},...luck?.half?.length&&{half:luck.half},...luck?.uji&&{uji:1}};
 for(const id of [a,b]){const r=record(id);r.food-=25;if(r.ripe>=RIPE)r.ripe=0;r.rest=Date.now()+REST}
 save();spawnOpen(a,b,pool,extra)
}
function broodView(){
 const s=broodStage();if(!s)return breedMenu();
 const b=user.brood,pair='<p>'+esc(b.names[0])+' × '+esc(b.names[1])+'</p>'+(b.luck?'<p class="bkRight"><b>Pasangan istimewa!</b> Mungkin ada anak ikan baka di sini. Darah makin pekat: lain kali peluang '+b.luck+'%.</p>':'');
 if(s.key!=='ready'){
  if(window.bakaOn)return nestEasy(s);
  show(s.key==='egg'?'Telur':'Anak ikan',pair+'<div class="nest '+s.key+'">'+'<i></i>'.repeat(s.key==='egg'?14:3)+'</div><p id="wait" data-stage="'+s.key+'"></p><p>Awak boleh tutup game. Masa tetap berjalan.</p>'+(b.uji?'<button id="bkNow">Uji: besarkan terus</button>':''));if(b.uji)$('bkNow').onclick=()=>{b.at=0;save();broodView()};
  tickBrood();return
 }
 b.told=true;updateBadge();
 const full=user.owned.length>=user.slots;if(window.bakaOn)return bornEasy(full);
 show('Anak ikan sudah besar!',(full?'<p>Slot akuarium penuh. <button id="moreSlots">Tambah slot</button> <button id="moreRoom">Jual ikan lama</button></p>':'<p>'+esc(b.names[0])+' × '+esc(b.names[1])+' · Slot kosong: '+(user.slots-user.owned.length)+'</p>')+'<section class="babies">'+b.babies.map((x,i)=>'<article><img alt="" src="thumb/'+((x.grow?BABY:x.look)+1)+'.webp"><b>'+(x.grow?'Warna rahsia':catalog[x.look])+'</b><em>'+x.sex+' · Kekuatan '+strength(x)+'</em><button data-keep="'+i+'" '+(full?'disabled':'')+'>Simpan</button><button data-free="'+i+'">Lepas +'+BABY_COINS+'</button></article>').join('')+'</section>');
 if(full){$('moreSlots').onclick=slots;$('moreRoom').onclick=()=>sellView(broodView)}
 for(const e of $('inside').querySelectorAll('[data-keep]'))e.onclick=()=>takeBaby(+e.dataset.keep,true);
 for(const e of $('inside').querySelectorAll('[data-free]'))e.onclick=()=>takeBaby(+e.dataset.free,false)
}
// Give a bred or caught fish its own ID and record.
function adopt(x){
 const id=user.nextId=Math.max(BRED,(user.nextId||BRED-1)+1,...user.owned.map(n=>n+1));
 user.records[id]={nickname:'',sex:x.sex,born:x.born||Date.now(),last:Date.now(),food:70,health:95,joy:80,weight:.6+Math.random()*.5,length:2.4+Math.random()*.6,wins:0,look:x.look,hpG:x.hpG,atkG:x.atkG,gen:x.gen||1};
 if(x.grow)user.records[id].grow={...newGrow(),...x.gen>1&&!x.wild&&{bred:1}};
 if(x.wild)user.records[id].wild=x.wild;if(x.par)user.records[id].par=x.par;if(x.uji){user.records[id].uji=1;if(x.grow)Object.assign(user.records[id].grow,{size:100,hue:100})}
 if(!user.owned.length)user.fish=id;
 user.owned.push(id);if(!x.quiet&&(!x.grow||x.wild))window.onFound?.(x.look,x.grow?'mula':x.wild?'liar':'biak');return id
}
function takeBaby(i,keep){
 const b=user.brood;if(!b||broodStage().key!=='ready'||!b.babies[i])return;
 if(keep&&user.owned.length>=user.slots)return slots();
 const [x]=b.babies.splice(i,1);
 if(keep){
  adopt({...x,born:b.at});setTimeout(growShots,50);
 }else user.coins+=BABY_COINS;
 if(!b.babies.length)delete user.brood;
 save();
 if(user.brood)broodView();else if(window.bakaOn&&keep)homeEasy();else{panel.close();notify(keep?'Ikan baharu masuk akuarium':'+'+BABY_COINS+' syiling')}
}
function updateBadge(){breedTile.classList.toggle('ready',broodStage()?.key==='ready');window.nestTag?.()}
function tickBrood(){
 const s=broodStage(),el=panel.open&&$('wait');
 if(el&&s){if(s.key!==el.dataset.stage)return broodView();el.textContent=window.bakaOn?minutes(s.left):(s.key==='egg'?'Menetas dalam ':'Membesar dalam ')+minutes(s.left)}
 updateBadge();
 if(s?.key==='ready'&&!user.brood.told&&!opening&&!arenaOn&&!tripOn&&!farmOn&&!rackOn&&!pvpOn){user.brood.told=true;save();sfx('found1');if(window.bakaOn&&!panel.open&&!$('hub').hidden)return broodView();notify('Anak ikan sudah besar! Buka Pembiakan')}
}
const breedTile=[...$('tiles').children].find(b=>b.textContent==='Pembiakan');
if(user.brood&&!(Array.isArray(user.brood.babies)&&user.brood.babies.length))delete user.brood;
tickBrood();setInterval(tickBrood,1000);
