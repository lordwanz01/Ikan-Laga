// Laga Ikan: a short, bloodless sparring match. The tired fish gives up; nobody is injured.
// arenaStep() holds all rules and never touches the page, so it can be tested without a browser view.
const rivals=[
 // name, fish id, spirit, attack, seconds between attacks, warning seconds, dodge chance, first prize, style
 ['Anak Paya',5,74,7.1,2.1,1,0,100,'calm'],['Si Tembaga',11,86,7.8,2,.95,.04,140,'drain'],['Marmar Biru',7,98,8.5,1.9,.9,.06,180,'twin'],
 ['Mahkota Merah',6,113,9.2,1.8,.85,.09,220,'guard'],['Bara Biru',9,127,9.9,1.7,.8,.11,260,'feint'],['Topeng Karang',12,142,10.6,1.6,.76,.13,300,'rage'],
 ['Suar Galaksi',13,156,11.4,1.5,.72,.15,340,'twin'],['Senja Merah',18,170,12.3,1.4,.68,.17,380,'feint'],['Hantu Emas',15,187,13.2,1.3,.63,.19,420,'rage'],
 ['Sakura Hitam',19,206,14.2,1.2,.58,.21,500,'boss']];
const styles={calm:'Tenang',drain:'Curi tenaga',twin:'Serang dua kali',guard:'Suka bertahan',feint:'Suka mengacah',rage:'Mengamuk bila lemah',boss:'Banyak helah'};
// A match against a player (pvp.js) brings its own line of numbers in d.row.
const rowOf=d=>d.row||rivals[d.rung];
const has=(d,k)=>{const s=rowOf(d)[8];return s===k||s==='boss'&&k!=='drain'&&k!=='guard'};
// Stand-in fish, used when the player brings the same fish as the rival.
const standIns=[2,3,16,14,1,8,10,4,0,17],foeFish=(rung,mine)=>rivals[rung][1]===designOf(mine)?standIns[rung]:rivals[rung][1];
const moves={bite:{cost:18,wait:.55},lash:{cost:40,wait:1.1},dodge:{cost:10,wait:.75},flare:{cost:0,wait:1.3},ult:{cost:0,wait:.5}};
// Spirit (me.soul, 0 to 100) fills with hits, good dodges and most of all with Kembang. Full: one Jurus, which stops everything while it is drawn.
const SOUL={bite:6,lash:10,dodge:16,flare:24},ULT={time:.85,power:3.4,stun:1};
const soulUp=(d,n)=>{const was=d.me.soul;d.me.soul=Math.min(100,was+n);if(was<100&&d.me.soul>=100)d.events.push(['full',0])};
user.arena=Object.assign({rung:0,wins:0,losses:0},user.arena);
let duel=null,duelLast=0;
const rarity=id=>ranks.indexOf(types[designOf(id)]);
function fishPower(id){
 const r=record(id),g=genes(id),w=1+Math.min(r.wins,30)*.005;
 return {hp:Math.round((50+g.hpG)*w*(.75+.25*r.health/100)),atk:.09*(50+g.atkG)*w*(.85+.15*r.joy/100)*(1+.1*(r.vigor||0)/100)}
}
function newDuel(id,rung){
 const p=fishPower(id),[,foe,base,atk]=rivals[rung],hp=Math.round(base*1.2); // 1.2 makes up for the Jurus of the player
 return {id,foe,rung,time:75,over:0,result:null,lead:1.6,events:[],
  me:{hp:p.hp,max:p.hp,atk:p.atk,en:60,wait:0,dodge:0,flare:0,wind:0,counter:0,soul:0,ult:0},
  it:{hp,max:hp,atk,gap:2.4,tell:0,heavy:false,stun:0,guard:0,fake:false,again:false,mad:false}}
}
function hitRival(d,power,label,rnd){
 const {me,it}=d,open=it.stun>0||it.tell>0;
 if(it.guard>0){
  if(power<=1.5){it.hp=Math.max(0,it.hp-1);me.counter=0;d.events.push(['block',1,'Ditahan!']);return}
  it.guard=0;it.stun=1;label='Pecah! '
 }
 if(!open&&rnd()<rowOf(d)[6]){d.events.push(['miss',1,'Elak!']);return}
 let n=me.atk*power*(.9+rnd()*.2);
 if(me.counter>0){n*=1.6;me.counter=0;label=label||'Balas! '}
 n=Math.max(1,Math.round(n));it.hp=Math.max(0,it.hp-n);soulUp(d,power>1.5?SOUL.lash:SOUL.bite);d.events.push(['hit',1,label+n,power>1.5])
}
function duelMove(d,key,rnd=Math.random){
 const m=moves[key],me=d.me;
 if(d.result||d.lead>0||me.wait>0||me.ult>0||me.en<m.cost||key==='ult'&&me.soul<100)return false;
 me.en-=m.cost;me.wait=m.wait;
 if(key==='bite'){d.events.push(['dash',0]);hitRival(d,1,'',rnd)}
 if(key==='lash')me.wind=.45;
 if(key==='dodge')me.dodge=.48;
 if(key==='ult'){me.soul=me.wind=me.flare=0;me.ult=ULT.time;d.events.push(['ult',0])}
 if(key==='flare'){me.flare=1.1;d.events.push(['flare',0])}
 return true
}
function arenaStep(d,dt,rnd=Math.random){
 if(d.result){d.over+=dt;return}
 if(d.lead>0){d.lead-=dt;return}
 const {me,it}=d,[,,,,gap,warn]=rowOf(d);
 if(me.ult>0){
  if((me.ult-=dt)>0)return;
  me.ult=0;it.guard=it.tell=0;it.again=it.fake=false;it.gap=Math.max(it.gap,.8);it.stun=ULT.stun;
  const n=Math.max(1,Math.round(me.atk*ULT.power*(.95+rnd()*.1)));it.hp=Math.max(0,it.hp-n);d.events.push(['dash',0],['hit',1,'JURUS! '+n,true],['boom',1]);
  if(it.hp<=0)d.result='win';return
 }
 d.time-=dt;
 for(const k of ['wait','dodge','counter'])me[k]=Math.max(0,me[k]-dt);
 me.en=Math.min(100,me.en+dt*9);
 if(me.flare>0){me.flare=Math.max(0,me.flare-dt);me.en=Math.min(100,me.en+dt*32);soulUp(d,dt*SOUL.flare/1.1)}
 if(me.wind>0&&(me.wind-=dt)<=0){me.wind=0;d.events.push(['dash',0]);hitRival(d,2.3,'',rnd)}
 if(it.hp>0){
  if(!it.mad&&has(d,'rage')&&it.hp<it.max*.4){it.mad=true;d.events.push(['rage',1,'Mengamuk!'])}
  it.guard=Math.max(0,it.guard-dt);
  const quick=it.mad?.65:1;
  if(it.stun>0){it.stun=Math.max(0,it.stun-dt);it.again=false}
  else if(it.tell>0){
   it.tell-=dt;
   if(it.fake&&it.tell<it.warn*.5){it.fake=false;it.tell=0;it.gap=.3;it.sure=true;d.events.push(['fake',1,'Acah!'])}
   else if(it.tell<=0){
    it.tell=0;it.gap=gap*quick*(.75+rnd()*.5);d.events.push(['dash',1]);
    if(!it.again&&!it.heavy&&has(d,'twin')&&rnd()<.6){it.again=true;it.gap=0}else it.again=false;
    if(me.dodge>0){soulUp(d,SOUL.dodge);me.counter=1.8;me.en=Math.min(100,me.en+22);if(!it.again)it.stun=it.heavy?1.4:.6;d.events.push(['miss',0,'Elak!'])}
    else{
     const n=Math.max(1,Math.round(it.atk*(it.heavy?1.9:1)*(me.flare>0?1.3:1)*(.9+rnd()*.2)));
     me.hp=Math.max(0,me.hp-n);d.events.push(['hit',0,String(n),it.heavy]);
     if(has(d,'drain')){me.en=Math.max(0,me.en-22);d.events.push(['miss',0,'-Tenaga'])}
     if(me.wind>0){me.wind=0;d.events.push(['miss',0,'Libasan terganggu'])}
    }
    if(!it.again&&has(d,'guard')&&rnd()<.55){it.guard=1.9;d.events.push(['shield',1,'Pasang perisai!'])}
   }
  }else if((it.gap-=dt)<=0){
   it.heavy=!it.again&&rnd()<.28;it.fake=!it.again&&!it.sure&&has(d,'feint')&&rnd()<.4;it.sure=false;
   it.warn=it.tell=it.again?Math.max(.62,warn*.75):Math.max(.5,warn*(it.mad?.88:1))*(it.heavy?1.25:1)
  }
 }
 if(it.hp<=0)d.result='win';
 else if(me.hp<=0)d.result='lose';
 else if(d.time<=0)d.result=me.hp/me.max>it.hp/it.max?'win':'lose'
}

// ---- Lobby ----
// Two cards: players or the computer. While the Arena is closed for this player there is only the computer.
const twoWays=()=>!learning()&&!!window.pvpFree;
function lagaMenu(){
 if(!twoWays()||!user.owned.length)return arenaMenu();if(!user.trained.laga)return learnAsk();
 const n=user.arena.rung,card=(id,pic,name,text,extra)=>'<button id="'+id+'" class="way"><img class="art" alt="" src="laga/'+pic+'.webp"><span><b>'+name+'</b><small>'+text+'</small></span>'+(extra||'')+'</button>',p=arena2;
 show('Laga Ikan','<section class="ways">'+card('pvpDoor','arena','ARENA','Lawan pemain lain<br>'+(p?p.points.toLocaleString('en-US')+' mata · '+(p.left?'tinggal '+p.left+' lawan':'datang lagi esok'):'Naik rank dan masuk Papan Juara'),p?rankPic(rankOfPts(p.points)):'')
  +card('soloDoor','cabaran','CABARAN',n<rivals.length?'Lawan komputer<br>Seterusnya: '+rivals[n][0]:'Lawan komputer<br>Semua dah ditewaskan!')+'</section>');
 $('pvpDoor').onclick=openPvp;$('soloDoor').onclick=arenaMenu;
 if(!p)pvpLoad().then(d=>{if(d&&!d.error&&panel.open&&$('soloDoor'))lagaMenu()})
}
function arenaMenu(){
 if(!user.owned.length)return confirmFish(requested);
 if(!learning()&&!user.trained.laga)return learnAsk(); // nobody fights before the lesson
 const id=user.fish,r=record(id),young=growOf(id);
 decay(r);
 const p=fishPower(id),top=Math.min(user.arena.rung,young?YOUNG_RUNG:rivals.length-1);
 const tired=young&&young.size<MID?'Ikan masih kecil. Beri makan sampai sederhana dahulu.':r.food<20?'Ikan lapar. Beri makan dahulu.':r.health<40?'Ikan perlu dirawat dahulu.':'';
 show(twoWays()?'Cabaran':'Laga Ikan','<p>'+esc(fishName(id))+' · Semangat '+p.hp+' · Serangan '+p.atk.toFixed(1)+' · Kenyang '+Math.round(r.food)+'%</p><p>'+(tired||'Setiap perlawanan guna 15% kenyang. Ikan yang penat akan mengalah.')+'</p>'+(tired?'<button id="arenaCare">Jaga ikan</button>':'')+'<button id="arenaHelp">Cara main</button>'+(twoWays()?'<button id="waysBack">Kembali</button>':'')+'<section class="ladder">'+rivals.map((v,i)=>'<button data-rung="'+i+'" '+(i>top||tired?'disabled':'')+'><img loading="lazy" alt="" src="thumb/'+(foeFish(i,id)+1)+'.webp"><span>'+(i+1)+'. '+v[0]+'<em>'+(i<user.arena.rung?'Menang ✓ · Ulang '+repeatPrize(i):i>top?young&&i<=user.arena.rung?'Tunggu ikan dewasa':'Terkunci':'Hadiah '+v[7]+' syiling')+'<br>'+styles[v[8]]+'</em></span></button>').join('')+'</section>');
 if(tired)$('arenaCare').onclick=care;
 $('arenaHelp').onclick=arenaHelp;if($('waysBack'))$('waysBack').onclick=lagaMenu;
 for(const b of $('inside').querySelectorAll('[data-rung]'))b.onclick=()=>startDuel(+b.dataset.rung)
}
// A half-grown fish may only meet the first rivals.
const YOUNG_RUNG=2,repeatPrize=i=>20+i*5;
function arenaHelp(){
 show('Cara main','<div class="how">'+howRows()+'<div><i></i><span><b>Bulatan kuning</b>Dia nak serang. Tunggu...</span></div><div><i class="heavy"></i><span><b>Bulatan merah</b>Serangan kuat. Mesti elak!</span></div><div><i class="go"></i><span><b>Jadi hijau</b>Tekan Elak sekarang!</span></div><div><i class="fake"></i><span><b>Bulatan putus-putus</b>Tipu saja. Tunggu yang sebenar</span></div><div><i class="guard"></i><span><b>Perisai biru</b>Lawan pasang lepas menyerang. Pecahkan dengan Libas</span></div></div><button id="arenaLearn" class="gold">Latihan laga</button><button id="arenaBack">Pilih lawan</button>');
 $('arenaLearn').onclick=startLearn;
 $('arenaBack').onclick=arenaMenu
}

const howRows=()=>[['bite','Gigit','Serang biasa, laju'],['dodge','Elak','Lari dari serangan. Lepas tu gigitan lebih kuat'],['flare','Kembang','Isi tenaga (bar biru) dan Jurus'],['lash','Libas','Kuat tapi lambat. Pecahkan perisai'],['ult','Jurus','Paling kuat! Tekan bila bulatan emas penuh']].map(([k,n,x])=>'<div><img alt="" src="laga/'+k+'.webp"><span><b>'+n+'</b>'+x+'</span></div>').join('');

// ---- Lesson: one button at a time. Time waits for the player, nobody can lose. d.learn={n:step,c:count,rest:pause after a good press}
const lesson=['bite','dodge','bite','flare','lash','ult'];
function learnAsk(){
 show('Belajar dulu, baru laga','<div class="hero"><img alt="" src="laga/ult.webp"><div><h3>Latihan 1 minit</h3><p>Belajar 5 butang laga satu-satu. Ikan tak letih, tak boleh kalah, dan dapat <b>100 syiling</b>.</p></div></div><button id="learnGo" class="gold">Mula latihan</button>');
 $('learnGo').onclick=startLearn
}
async function startLearn(){
 const id=user.fish;if(loading||duel)return;loading=1;
 try{await Promise.all([loadFighter(fighters[0],id),loadFighter(fighters[1],foeFish(0,id))])}catch{loading=0;return notify('Gagal memuatkan ikan. Cuba lagi.')}
 loading=0;duel=Object.assign(newDuel(id,0),{learn:{n:0,c:0,rest:0},practice:true});enterDuel(rivals[0][0])
}
// Answers whether time may run.
function learnStep(d,dt){
 const L=d.learn,{me,it}=d;if(d.lead>0||d.result)return true;
 d.time=75;me.hp=Math.max(me.hp,me.max*.5);if(L.n===1&&L.c&&it.tell>.65)me.wait=0;if(L.n!==1)it.gap=Math.max(it.gap,1);if(L.n<5)it.hp=Math.max(it.hp,30);
 const next=()=>{L.n++;L.c=0;L.fresh=false;L.rest=.9;sfx('coin')},first=!L.fresh;
 if(L.rest>0){L.rest-=dt;it.gap=Math.max(it.gap,1);return true}
 L.fresh=true;if(first)L.hp=it.hp;
 if(L.n===0){me.en=Math.max(me.en,40);if(it.hp<L.hp){L.hp=it.hp;if(++L.c>1)next()}}
 else if(L.n===1){
  if(!L.shot){it.tell=it.warn=L.c?1.6:1.9;it.heavy=it.fake=it.again=false;me.counter=0;L.shot=true}
  else if(me.counter>0){L.shot=false;L.miss=0;if(L.c++)next();else{L.rest=1;sfx('coin')}}
  else if(it.tell<=0){L.shot=false;L.rest=1.1;L.miss=(L.miss||0)+1;if(L.miss>2)next()}
  if(!L.c&&it.tell>0&&it.tell<=.32&&me.dodge<=0){me.wait=0;me.en=Math.max(me.en,30);L.now=true;return false}
  L.now=L.c>0&&it.tell>0&&it.tell<=.65&&me.dodge<=0;if(me.dodge>0)me.dodge=Math.max(me.dodge,it.tell+.1);me.en=Math.max(me.en,30)
 }
 else if(L.n===2){me.counter=1.8;it.stun=.6;me.en=Math.max(me.en,30);if(it.hp<L.hp)next()}
 else if(L.n===3){if(first){me.en=8;me.soul=65}if(!L.c){me.en=8;if(me.flare>0)L.c=1}else if(me.flare<=0)next()}
 else if(L.n===4){me.en=100;if(first){it.guard=9;d.events.push(['shield',1,'Pasang perisai!'])}else if(it.guard<=0)next();else it.guard=9}
 else{me.soul=Math.max(me.soul,me.ult>0?0:100);if(me.ult>0){me.soul=0;it.hp=Math.min(it.hp,12)}}
 return true
}
const learnMove=d=>d.lead>0||d.learn.rest>0||d.learn.n===1&&!d.learn.now?'':lesson[d.learn.n];
function learnTell(d){
 const L=d.learn,b=$('moves').querySelector('[data-move='+(learnMove(d)||'x')+']');
 if(d.lead>0)return [null,'Jom belajar laga!'];if(d.result)return [null,'Hebat! Awak dah pandai'];
 if(L.rest>0)return [null,L.n===1&&L.miss?'Tak apa, <u>cuba lagi</u>':'Bagus!'];
 return [d.me.ult>0||d.me.flare>0?null:b,[
  L.c?'Kena! <u>GIGIT</u> sekali lagi':'Tekan <u>GIGIT</u> untuk serang',
  d.me.dodge>0?'Pandai!':L.now?'<u>HIJAU!</u> Tekan <u>ELAK</u> sekarang':L.c?'Cuba sendiri. Tunggu bulatan jadi <u>hijau</u>...':'Dia nak serang! <u>Tunggu</u> bulatan jadi <u>hijau</u>...',
  'Dia terbuka! <u>GIGIT</u> cepat, lebih sakit',
  L.c?'Tengok, <u>bar biru</u> dan <u>JURUS</u> terisi':'Tenaga habis! <u>KEMBANG</u> untuk isi bar biru',
  'Dia <u>pasang perisai</u>! Tekan <u>LIBAS</u> untuk pecahkan',
  d.me.ult>0?'Tengok ni!':'Bulatan emas dah penuh! Tekan <u>JURUS</u>'][L.n]]
}
function learnDone(){
 const first=!user.trained.laga;user.trained.laga=1;if(first)user.coins+=100;save();closeArena();
 show('Awak dah pandai laga!',(first?'<p class="purse">'+icon('coin')+'+100</p>':'')+'<div class="how">'+howRows()+'</div><button id="learnEnd" class="gold">Pilih lawan</button>');
 $('learnEnd').onclick=lagaMenu
}

// ---- Match view ----
const fighters=[0,1].map(()=>{
 const [src,out]=[0,1].map(()=>{const a=document.createElement('canvas');a.width=a.height=1000;return a});
 return {src,out,sc:src.getContext('2d'),oc:out.getContext('2d'),dash:0,hurt:0,side:0,fall:0}
});
const ring=$('ring'),rg=ring.getContext('2d');
let floats=[],loading=0;
function loadFighter(slot,id){
 slot.giant=isGiant(id)?Object.assign(newGiant(),{wait:.25}):null;if(slot.giant)giantLoad();
 if(growOf(id))return growPicture(id).then(pic=>{slot.sc.clearRect(0,0,1000,1000);slot.sc.drawImage(pic,0,0);slot.src.half=500});
 return new Promise((ok,no)=>{const img=new Image;img.onload=()=>{normalise(img,id,slot.sc);ok()};img.onerror=no;img.src=fishImg(id)})
}
async function startDuel(rung){
 const id=user.fish,r=record(id);
 if(loading||duel||rung>user.arena.rung||r.food<20||r.health<40||growOf(id)&&(growOf(id).size<MID||rung>YOUNG_RUNG))return;
 loading=1;
 try{await Promise.all([loadFighter(fighters[0],id),loadFighter(fighters[1],foeFish(rung,id))])}
 catch{notify('Gagal memuatkan ikan. Cuba lagi.');loading=0;return}
 loading=0;
 r.food=Math.max(0,r.food-15);
 duel=newDuel(id,rung);if(user.tut===4)duel.learn={n:0,c:0,rest:0};r.vigor=Math.max(0,(r.vigor||0)-20);save();enterDuel(rivals[rung][0])
}
function enterDuel(foe){
 floats=[];duelLast=0;for(const f of fighters)f.dash=f.hurt=f.side=f.fall=0;
 $('myName').textContent='Awak · '+fishName(duel.id);$('foeName').textContent=foe;
 if(panel.open)panel.close();
 $('hub').hidden=true;$('arena').hidden=false;arenaOn=true
}
function closeArena(){duel=null;arenaOn=false;$('arena').hidden=true;$('arena').classList.remove('pvp');mainMenu()}
function finishDuel(){
 if(duel.pvp)return pvpFinish();if(duel.practice)return learnDone();if(duel.learn&&duel.result==='win')user.trained.laga=1;
 did('laga');if(duel.result==='win')did('menang');
 const d=duel,r=record(d.id),win=d.result==='win',first=win&&d.rung===user.arena.rung,prize=win?(first?rivals[d.rung][7]:repeatPrize(d.rung)):0;
 r.health=Math.max(15,r.health-(win?4:12));
 if(win){r.wins++;user.arena.wins++;user.coins+=prize;r.joy=Math.min(100,r.joy+6);if(first){window.onRival?.(d.rung);user.arena.rung++}}
 else{user.arena.losses++;r.joy=Math.max(0,r.joy-6)}
 const help=win?growBoost(6):'';
 save();closeArena();
 show(win?'Menang!':'Ikan awak mengalah','<p>'+(win?rivals[d.rung][0]+' mengalah. +'+prize+' syiling'+(first?' · +25 XP':'')+'.'+help:'Rawat dan beri makan, kemudian cuba lagi. Perhatikan gelung sebelum tekan Elak.')+'</p>'+(first&&d.rung+1<rivals.length?'<p>Lawan baharu dibuka: '+rivals[d.rung+1][0]+'</p>':first?'<p>Awak sudah menewaskan semua lawan!</p>':'')+'<button id="again">Pilih lawan</button><button id="tend">Jaga ikan</button>');
 $('again').onclick=arenaMenu;$('tend').onclick=care
}
// The light of a Jurus: dark water, turning rays behind the own fish, then a burst on the rival.
const PRESS=.46,dodgeNow=d=>d.it.tell>0&&!d.it.fake&&d.me.dodge<=0&&(d.learn?!!d.learn.now:d.it.tell<=PRESS); // the ring is green while a dodge works
function ultGlow(d,W,H,pos,size){
 const u=d.me.ult>0?1-d.me.ult/ULT.time:0,on=d.me.ult>0,[x,y]=pos[on?0:1],a=on?Math.min(1,u*4):d.boom,R=size*(on?.75+.35*u:1.5-d.boom*.8);
 rg.save();rg.globalAlpha=a*.62;rg.fillStyle='#02070d';rg.fillRect(-20,-20,W+40,H+40);
 rg.globalCompositeOperation='lighter';rg.translate(x,y);
 const g=rg.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'#fff0b8');g.addColorStop(.35,'#ffb52e99');g.addColorStop(1,'#d8231200');
 rg.globalAlpha=a*.8;rg.fillStyle=g;rg.beginPath();rg.arc(0,0,R,0,PI*2);rg.fill();
 rg.rotate(t*.9);rg.globalAlpha=a*.5;for(let i=0;i<12;i++){rg.rotate(PI/6);rg.beginPath();rg.moveTo(0,0);rg.lineTo(R*1.7,-R*.09);rg.lineTo(R*1.7,R*.09);rg.fill()}
 rg.restore()
}
function bar(id,v,max){$(id).style.transform='scaleX('+clamp(v/max,0,1)+')'}
function drawArena(now){
 if(!duel)return;
 const dt=duelLast?Math.min(.05,(now-duelLast)/1000):0;duelLast=now;
 const d=duel,W=ring.clientWidth,H=ring.clientHeight,k=Math.min(2,devicePixelRatio);
 if(!W||!H)return;
 if(ring.width!==Math.round(W*k)||ring.height!==Math.round(H*k)){ring.width=Math.round(W*k);ring.height=Math.round(H*k)}
 if(!panel.open){t+=dt;if(!d.learn||learnStep(d,dt))arenaStep(d,dt)}
 if(d.it.tell>0&&d.it.warn!==d.rang){d.rang=d.it.warn;sfx(d.it.heavy?'warnBig':'warn')}else if(d.it.tell<=0)d.rang=0;
 if(d.result&&!d.sung){d.sung=true;sfx(d.result==='win'?'win':'lose')}
 for(const [kind,who,text,big] of d.events.splice(0)){
  if(kind==='full'||kind==='ult'||kind==='boom'){if(kind==='boom')d.boom=1;else sfx(kind);continue}
  sfx(kind==='shield'?'block':kind==='flare'?'flare':kind==='dash'?'dash':kind==='hit'?(big?'hitBig':'hit'):kind==='block'?'block':kind==='rage'?'rage':kind==='miss'&&text==='Elak!'?'dodge':'tap');
  if(kind==='dash')fighters[who].dash=1;
  else if(kind==='flare')continue;
  else{if(kind==='hit')fighters[who].hurt=1;else if(text==='Elak!')fighters[who].side=1;floats.push({who,text,big,kind,age:0})}
 }
 d.boom=Math.max(0,(d.boom||0)-(panel.open?0:dt)*1.6);const jolt=d.boom>.4?(d.boom-.4)*16:0;
 rg.setTransform(k,0,0,k,0,0);rg.clearRect(0,0,W,H);rg.translate(sin(t*95)*jolt,sin(t*71)*jolt);
 const size=Math.min(W*.36,H*.62);
 const pos=fighters.map((f,i)=>{
  const lost=d.result&&(d.result==='lose')===(i===0);
  if(!panel.open){f.dash=Math.max(0,f.dash-dt*3.2);f.hurt=Math.max(0,f.hurt-dt*3);f.side=Math.max(0,f.side-dt*2.4);if(lost)f.fall=Math.min(1,f.fall+dt*.8)}
  const dir=i?-1:1,lunge=sin(f.dash*PI)*W*.15,back=(i===0&&d.me.wind>0?W*.045:0)+f.fall*W*.22+f.hurt*W*.025;
  const tellShake=i&&d.it.tell>0?sin(t*42)*2.5:0;
  return [W*(i?.7:.3)+dir*(lunge-back)+tellShake+6*sin(t*.9+i*2),H*.46+H*.022*sin(t*1.5+i*2)-(i===0&&d.me.dodge>0?sin(d.me.dodge/.48*PI)*H*.17:sin(f.side*PI)*H*.1)+f.fall*H*.08]
 });
 if(d.me.ult>0||d.boom>0)ultGlow(d,W,H,pos,size);
 fighters.forEach((f,i)=>{
  pose(f.src,f.oc,t*(1+f.dash)+i*1.7,8,size/.84*k);
  const ult=!i&&d.me.ult>0,flare=i?0:d.me.flare>0||ult?1:0,away=f.fall>.35,[x,y]=pos[i],G=f.giant,s=size/.84*(G?1.25:1);
  rg.save();rg.translate(x,y);rg.scale((i?1:-1)*(away?-1:1)*(1+flare*.04),1+flare*.13);
  rg.globalAlpha=1-f.fall*.35;
  if(flare){rg.shadowColor='#ffe08a';rg.shadowBlur=ult?60:26}else if(i&&d.it.mad){rg.shadowColor='#ff4a35';rg.shadowBlur=22}else if(f.hurt){rg.shadowColor='#ffffff';rg.shadowBlur=24*f.hurt}
  // The giant opens the fight: it looks at the player first, then turns to its rival. A flare shows the same face again.
  if(G&&giantLoad()){G.t+=dt;if(G.go<1||!G.done||flare&&G.f!==8){if(flare&&G.f===0&&G.go===1)giantTurn(G,8);else if(G.f===8&&G.go===1&&!flare&&(G.done||G.t>1.35)){G.done=true;giantTurn(G,0)}else if(G.f===0&&G.go===1&&!G.done&&G.t>.2)giantTurn(G,8);if(G.go<1){G.go=Math.min(1,G.go+dt/.5);G.f=G.go===1?G.goal:G.from+(G.goal-G.from)*giantEase(G.go)}}else if(G.f===8&&!flare)giantTurn(G,0);giantAt(rg,s,G.f,t,()=>rg.drawImage(f.out,-s/2,-s/2,s,s))}
  else rg.drawImage(f.out,-s/2,-s/2,s,s);rg.restore()
 });
 if(d.it.tell>0){
  const [x,y]=pos[1],u=d.it.tell/d.it.warn,r=size*.17;
  const go=dodgeNow(d);rg.lineWidth=go?9:5;rg.strokeStyle=go?'#4dff7c':d.it.heavy?'#ff6a55':'#ffd766';rg.setLineDash(d.it.fake?[9,11]:[]);
  rg.beginPath();rg.arc(x-size*.42,y,r,0,PI*2);if(go){rg.globalAlpha=.3;rg.fillStyle='#4dff7c';rg.fill()}rg.globalAlpha=.4;rg.stroke();rg.globalAlpha=1;
  rg.beginPath();rg.arc(x-size*.42,y,r*(1+u*1.5),0,PI*2);rg.stroke();rg.setLineDash([])
 }
 if(d.it.guard>0&&!d.result){ // a bubble of light around the whole rival
  const [x,y]=pos[1],R=size*(.56+.012*sin(t*6)),g=rg.createRadialGradient(x,y,R*.55,x,y,R);g.addColorStop(0,'#8fe4f200');g.addColorStop(1,'#6fdcf788');
  rg.globalAlpha=Math.min(1,d.it.guard*2);rg.fillStyle=g;rg.beginPath();rg.arc(x,y,R,0,PI*2);rg.fill();rg.strokeStyle='#c9f8ff';rg.lineWidth=4;rg.stroke();
  rg.lineWidth=7;rg.globalAlpha*=.8;rg.beginPath();rg.arc(x,y,R*.9,PI*1.05,PI*1.35);rg.stroke();rg.globalAlpha=1
 }
 if(d.it.stun>0&&!d.result){rg.fillStyle='#bdf5ff';rg.font='700 15px Nunito,system-ui';rg.textAlign='center';rg.fillText('Terbuka!',pos[1][0],pos[1][1]-size*.42)}
 floats=floats.filter(a=>(a.age+=panel.open?0:dt)<1);
 for(const a of floats){
  rg.globalAlpha=1-a.age**3;rg.font='800 '+(a.big?30:22)+'px Nunito,system-ui';rg.textAlign='center';rg.lineWidth=5;rg.strokeStyle='#00161be0';
  rg.fillStyle=a.kind==='rage'?'#ff7a5c':a.kind!=='hit'?'#c9f8ff':a.who?'#ffe08a':'#ff9b86';
  const x=pos[a.who][0],y=pos[a.who][1]-size*.28-a.age*42;rg.strokeText(a.text,x,y);rg.fillText(a.text,x,y)
 }
 rg.globalAlpha=1;
 bar('myHp',d.me.hp,d.me.max);bar('foeHp',d.it.hp,d.it.max);bar('myEn',d.me.en,100);
 $('clock').textContent=Math.max(0,Math.ceil(d.time));
 const msg=d.result?(d.result==='win'?'Lawan mengalah!':'Ikan awak mengalah'):d.lead>0?(d.lead>.5?'Sedia…':'Mula!'):d.me.ult>0?'JURUS!':d.learn?'':d.me.counter>0?'Balas sekarang!':d.me.soul>=100?'Tekan JURUS!':'';
 if($('call').textContent!==msg)$('call').textContent=msg;
 for(const b of $('moves').children){const m=moves[b.dataset.move];b.classList.toggle('hint',!d.learn&&!d.result&&b.dataset.move===helpMove(d));b.classList.toggle('off',!!d.learn&&learnMove(d)!==b.dataset.move||!!d.result||d.lead>0||d.me.wait>0||d.me.en<m.cost||b.dataset.move==='ult'&&d.me.soul<100)}
 const u=$('moves').querySelector('[data-move=ult]'),full=d.me.soul>=100;u.style.setProperty('--soul',Math.round(d.me.soul)+'%');u.classList.toggle('full',full&&!d.result)
 if(d.result&&d.over>1.7)finishDuel()
}
// The first rivals, and the lowest rank of the Arena: the right button glows.
const helpMove=d=>!(d.pvp?rankOfPts(arena2?.points||0)<1:d.rung<3)?'':dodgeNow(d)?'dodge':d.it.guard>0?'lash':d.me.en<18?'flare':'';
const press=key=>{if(duel&&!panel.open&&(!duel.learn||learnMove(duel)===key))duelMove(duel,key)};
for(const b of $('moves').children){
 const go=()=>press(b.dataset.move);
 b.onpointerdown=e=>{e.preventDefault();go()};
 b.onclick=e=>{if(e.detail===0)go()}
}
addEventListener('keydown',e=>{const k={KeyA:'bite',KeyS:'lash',KeyD:'dodge',KeyF:'flare',KeyG:'ult'}[e.code];if(k&&!e.repeat)press(k)});
$('retreat').onclick=()=>{
 if(!duel||duel.result)return;if(duel.practice)return closeArena(),arenaMenu();
 show('Berundur?','<p>Perlawanan ini dikira kalah.'+(duel.pvp?' Mata arena akan turun.':'')+'</p><button id="yes">Ya, berundur</button><button id="no">Sambung lawan</button>');
 $('yes').onclick=()=>{panel.close();if(duel&&!duel.result)duel.result='lose'};$('no').onclick=()=>panel.close()
};
