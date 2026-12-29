// Arena: matches against copies of other players' fish. The server (server/pvp.sql) picks the opponent, counts points and keeps the board;
// the match itself is the one of arena.js with its own numbers.
// ---- Rules (no page; work/bal.mjs plays thousands of matches with them)
const RANKS=[['Kayu',0],['Gangsa',100],['Perak',300],['Emas',600],['Berlian',1000],['Juara Arena',1500]];
const rankOfPts=p=>{let k=0;RANKS.forEach(([,n],i)=>{if(p>=n)k=i});return k};
// Half of what lies between a fish and strength 60 counts, for both sides. Wins at home do not count; care does.
// Found with bal.mjs: an ordinary player wins about half in the middle ranks.
const PVP_TUNE={hp:1.45,foeHp:[1.6,.8],foeAtk:[2.3,1.9],gap:[1.75,.45],warn:[.92,.26],dodge:[.05,.11]};
function pvpStats(f){
 const g=k=>60+((f[k]||55)-60)*.5;
 return {hp:Math.round((50+g('hpG'))*PVP_TUNE.hp*(.8+.2*(f.health??95)/100)),atk:.09*(50+g('atkG'))*(.88+.12*(f.joy??85)/100)*(1+.06*(f.vigor||0)/100)}
}
const PVP_STYLES=['calm','twin','feint','guard','drain','rage'];
// The opponent plays at the level of the player who meets it, so everybody climbs to where it gets hard. pts are the player's own points.
function pvpRow(foe,pts=0){
 const s=pvpStats(foe),u=clamp(pts/1500,0,1),at=k=>PVP_TUNE[k][0]+PVP_TUNE[k][1]*u;
 return [foe.name,foe.look,Math.round(s.hp*at('foeHp')),s.atk*at('foeAtk'),PVP_TUNE.gap[0]-PVP_TUNE.gap[1]*u,PVP_TUNE.warn[0]-PVP_TUNE.warn[1]*u,at('dodge'),0,PVP_STYLES[(foe.seed||0)%(u<.06?2:PVP_STYLES.length)]]
}
function newPvp(mine,foe,pts){
 const p=pvpStats(mine),row=pvpRow(foe,pts),[,,hp,atk]=row;
 return {pvp:true,row,time:75,over:0,result:null,lead:1.6,events:[],me:{hp:p.hp,max:p.hp,atk:p.atk,en:60,wait:0,dodge:0,flare:0,wind:0,counter:0,soul:0,ult:0},it:{hp,max:hp,atk,gap:2.2,tell:0,heavy:false,stun:0,guard:0,fake:false,again:false,mad:false}}
}
// ---- Rules end

// ---- Page: the lobby, the opponent, the board, and what a match brought
let arena2=null,pvpAsk=0,foe2=null; // arena2: the last answer of the server; foe2: the opponent that waits
const rankPic=(k,big=true)=>'<img alt="'+RANKS[k][0]+'" src="pvp/'+(big?'rank':'r')+k+'.webp">';
const grownFish=()=>user.owned.filter(id=>!growOf(id)),lookOk=n=>n>=0&&n<catalog.length&&n!==BABY?n:0;
// The fish that fights: the chosen one, else the one in the tank, else the strongest.
function pvpFish(){const l=grownFish();return l.includes(user.pvpFish)?user.pvpFish:l.includes(user.fish)?user.fish:l.sort((a,b)=>strength(genes(b))-strength(genes(a)))[0]}
const pvpCard=id=>id===undefined?null:{look:designOf(id),name:fishName(id),hpG:genes(id).hpG,atkG:genes(id).atkG};
const pvpTired=id=>{const r=record(id);return r.food<20?'Ikan lapar':r.health<40?'Ikan sakit':''};
// A fish picture that looks to one side: -1 left, 1 right.
const sideFish=(look,to,cls='')=>'<img onload="wholeFish(this,'+look+')" class="'+cls+(!!bounds[look][4]===(to>0)?'':' turn')+'" alt="" src="fish/'+(look+1)+'.webp">';
// Some pictures have wide empty edges: bring the fish itself to full size and to the middle.
function wholeFish(im,look){
 const [x,y,w,h]=bounds[look],W=im.naturalWidth,H=im.naturalHeight,k=Math.min(1.8,Math.max(1,Math.min(W/w,H/h)*.98)),s=Math.min(im.clientWidth/W,im.clientHeight/H)*k,f=im.classList.contains('turn')?-1:1;
 im.style.scale=k;im.style.translate=((W/2-x-w/2)*s*f)+'px '+((H/2-y-h/2)*s)+'px'
}
const faceOf=look=>'<i class="face"><img alt="" src="thumb/'+(look+1)+'.webp"></i>';
const ago=s=>s>=86400?Math.floor(s/86400)+' hari'+(Math.floor(s%86400/3600)?' '+Math.floor(s%86400/3600)+' jam':''):spell(s/60);
function pvpDoor(){return '<button id="pvpDoor"><img alt="" src="pvp/duel.webp"><span><b>ARENA</b><small>Lawan ikan pemain lain, naik rank, masuk Papan Juara</small></span>'+(arena2?rankPic(rankOfPts(arena2.points),false):'')+'</button>'}
async function pvpLoad(){
 if(!NET||!me)return null;const n=++pvpAsk;
 try{const d=await call('pvp_info',{p_fish:pvpCard(pvpFish())});if(n===pvpAsk)pvpTake(d);return d}catch{return null}
}
function pvpTake(d){d.till=Date.now()+d.ends*1000;d.morn=Date.now()+d.day*1000;arena2=d}
// Prize coins go into the save once.
function pvpPays(){
 if(!arena2?.pays||!giftSafe())return [];const l=arena2.pays.filter(p=>p.id>(user.pvpPaid||0));
 for(const p of l){user.pvpPaid=p.id;user.coins+=p.coins}if(l.length)save();return l
}
function pvpShow(cls,html){pvpOn=true;const e=$('pvp');e.hidden=false;e.className=cls;e.innerHTML=html}
window.closePvp=()=>{if(!pvpOn)return;pvpOn=false;foe2=null;$('pvp').hidden=true;$('pvp').innerHTML=''};
const pvpHead=text=>'<h2>'+text+'</h2><button id="pvpBack" class="round" aria-label="Kembali"><img alt="" src="rack/kiri.webp"></button>';
async function openPvp(){
 if(!NET||!me)return notify('Masuk dengan Google dahulu');
 if(panel.open)panel.close();pvpLobby();const d=await pvpLoad();if(!pvpOn||!$('pvp').classList.contains('lobby'))return;
 if(!d&&!arena2){closePvp();mainMenu(false);return notify('Arena tak dapat dibuka. Semak internet')}
 const l=pvpPays();pvpLobby();const w=l.find(p=>p.kind==='week');
 if(w){sfx('found3');show('Hadiah Papan Juara!','<div class="pvpPrize"><img alt="" src="pvp/chest'+(w.n===1?2:w.n<4?1:0)+'.webp"><div><b>Tempat ke-'+w.n+' minggu lepas</b><p class="purse">'+icon('coin')+'+'+w.coins.toLocaleString('en-US')+'</p></div></div><button id="wOk" class="gold">Terima kasih</button>');$('wOk').onclick=()=>panel.close()}
}
function rankBar(p){const k=rankOfPts(p),a=RANKS[k][1],b=RANKS[k+1]?.[1];return '<div class="rbar"><i style="width:'+(b?Math.max(3,(p-a)/(b-a)*88):88)+'%"></i><span>'+(b?p.toLocaleString('en-US')+' / '+b.toLocaleString('en-US'):p.toLocaleString('en-US')+' mata')+'</span></div>'}
const rowsOf=(list,from,to)=>{let s='';for(let n=from;n<=to;n++){const b=list.find(x=>x.n===n);s+='<li class="'+(b?b.me?'mine':'':'empty')+'"><em>'+n+'</em>'+(b?faceOf(lookOk(b.look??0))+'<b>'+esc(b.name)+'</b>'+rankPic(b.rank,false)+'<u>'+b.points+'</u>':'<b>Kosong</b>')+'</li>'}return s};
function pvpLobby(){
 const d=arena2,id=pvpFish(),k=d?rankOfPts(d.points):0,tired=id===undefined?'':pvpTired(id);
 pvpShow('lobby',pvpHead('Arena')+'<img id="stage2" alt="" src="pvp/stage.webp">'+(id===undefined?'<p class="none2">Perlu seekor ikan <b>dewasa</b>.<br>Besarkan anak ikan awak dahulu.</p>':'<div id="star2">'+sideFish(designOf(id),-1)+'</div><p id="starName"><b>'+esc(fishName(id))+'</b> · Kuasa '+strength(genes(id))+'</p>')
  +'<div id="myRank"><button id="rankInfo">'+rankPic(k)+'</button><b>'+RANKS[k][0]+'</b>'+rankBar(d?.points||0)+(k>2?'<p class="shields">'+[1,2,3].map(i=>'<img class="'+(i<=d.shield?'':'gone')+'" alt="" src="pvp/shield.webp">').join('')+'</p>':'')+'</div>'
  +'<button id="mini"><b>Minggu ini</b><ol>'+(d?rowsOf(d.board,1,3):'<li class="empty"><b>Menyambung...</b></li>')+'</ol></button>'
  +'<div id="pvpActs"><button id="toBoard">Papan Juara</button><button id="toFind" '+(!d||id===undefined?'disabled':'')+'>'+(tired||'Cari Lawan')+'<small>'+(!d?'Menyambung...':d.left?'Tinggal '+d.left+' lawan hari ini':'Lawan baru dalam '+ago(Math.max(0,(d.morn-Date.now())/1000)))+'</small></button><button id="toPick">Pilih Ikan</button></div>');
 $('pvpBack').onclick=()=>{closePvp();mainMenu(false)};$('rankInfo').onclick=rankView;$('mini').onclick=$('toBoard').onclick=pvpBoard;$('toPick').onclick=pvpPick;
 $('toFind').onclick=()=>{if(tired){closePvp();viewFish(id);return care()}if(!arena2.left)return notify('Lawan hari ini dah habis. Datang esok!');pvpFind()}
}
function rankView(){
 const p=arena2?.points||0,k=rankOfPts(p);
 show('Rank Arena','<div class="ranks">'+RANKS.map(([n,m],i)=>'<div class="'+(i===k?'now':i>k?'far':'')+'">'+rankPic(i)+'<b>'+n+'</b><small>'+m.toLocaleString('en-US')+' mata</small></div>').join('')+'</div><p><b>Menang</b> +20, lawan lebih kuat +25, lebih lemah +15. <b>Kalah</b> −10. Lawan latihan dikira separuh.</p><p>Kayu, Gangsa dan Perak tak akan turun. <b>Emas ke atas</b> boleh turun, tapi 3 kalah pertama dilindungi perisai. Musim baru setiap 2 bulan: semua turun satu rank.</p><button id="rankOk" class="gold">Faham</button>');
 $('rankOk').onclick=()=>panel.close()
}
function pvpPick(){
 const l=grownFish().sort((a,b)=>strength(genes(b))-strength(genes(a))),now=pvpFish();
 if(!l.length)return notify('Belum ada ikan dewasa');
 show('Pilih ikan','<div class="picks">'+l.map(id=>'<button data-pick="'+id+'" class="q'+rarity(id)+(id===now?' now':'')+'"><img loading="lazy" alt="" src="'+thumbImg(id)+'"><b>'+esc(fishName(id))+'</b><small>Kuasa '+strength(genes(id))+(pvpTired(id)?' · '+pvpTired(id):'')+'</small></button>').join('')+'</div>');
 for(const b of $('inside').querySelectorAll('[data-pick]'))b.onclick=()=>{user.pvpFish=+b.dataset.pick;save();panel.close();pvpLobby();pvpLoad()}
}
let finding=false;
async function pvpFind(){
 if(finding||duel)return;const id=pvpFish();finding=true;$('toFind').disabled=true;$('toFind').firstChild.textContent='Mencari...';
 let f=null;try{f=await call('pvp_find',{p_fish:pvpCard(id)})}catch{}finding=false;
 if(!f||f.error){notify(f?.error||'Tiada sambungan. Cuba lagi');await pvpLoad();if(pvpOn)pvpLobby();return}
 if(!pvpOn)return;arena2.left=f.left;arena2.points=f.mine;
 // The computer brings a plain fish of its own, the same one for the same match.
 f.seed=f.id;if(f.bot){const l=types.map((t,i)=>/^(Common|Uncommon|Rare)$/.test(t)&&i!==BABY?i:-1).filter(i=>i>=0);f.look=l[f.id*37%l.length];f.name='Lawan Latihan';f.fish=''}
 f.look=lookOk(f.look);foe2=f;versus(id,f)
}
function versus(id,f){
 const mine=designOf(id),side=(cls,look,name,sub,rank,to)=>'<div class="side '+cls+'">'+sideFish(look,to,'vfish')+'<div class="tag">'+faceOf(look)+'<b>'+esc(name)+'</b><small>'+esc(sub)+'</small></div><div class="vrank">'+rankPic(rank)+'<b>'+RANKS[rank][0]+'</b></div></div>';
 sfx('danger');pvpShow('versus',side('blue',mine,user.name,fishName(id)+' · Kuasa '+strength(genes(id)),rankOfPts(arena2.points),1)+side('red',f.look,f.name,(f.bot?'Komputer':f.fish||catalog[f.look])+' · Kuasa '+strength(f),f.rank,-1)+'<img id="vsPic" alt="lawan" src="pvp/vs.webp"><button id="vsGo">Mula</button>');
 $('vsGo').onclick=()=>pvpStart(id,f)
}
async function pvpStart(id,f){
 if(loading||duel)return;loading=1;$('vsGo').disabled=true;
 try{await Promise.all([loadFighter(fighters[0],id),loadFighter(fighters[1],f.look)])}catch{loading=0;$('vsGo').disabled=false;return notify('Gagal memuatkan ikan. Cuba lagi.')}
 loading=0;if(!pvpOn)return;const r=record(id);
 duel=Object.assign(newPvp({...genes(id),health:r.health,joy:r.joy,vigor:r.vigor},f,arena2.points),{id,fight:f});r.food=Math.max(0,r.food-10);r.vigor=Math.max(0,(r.vigor||0)-20);save();
 floats=[];duelLast=0;for(const x of fighters)x.dash=x.hurt=x.side=x.fall=0;
 $('myName').textContent='Awak · '+fishName(id);$('foeName').textContent=f.name;const q=foe2;closePvp();foe2=q;
 $('hub').hidden=true;$('arena').hidden=false;$('arena').classList.add('pvp');arenaOn=true
}
async function pvpFinish(){
 const d=duel,win=d.result==='win',r=record(d.id);if(d.sent)return;d.sent=true;
 r.health=Math.max(15,r.health-(win?3:7));r.joy=clamp(r.joy+(win?6:-4),0,100);save();
 $('call').textContent='Menyimpan...';let a=null;for(let k=0;k<4&&!a;k++){try{a=await call('pvp_end',{p_id:d.fight.id,p_won:win})}catch{await new Promise(ok=>setTimeout(ok,1500))}}
 closeArena();foe2=null;
 if(!a||a.error){notify(a?.error||'Sambungan putus. Keputusan tak sampai ke server');return openPvp()}
 pvpTake(a);pvpResult(a,d.fight,pvpPays())
}
function pvpResult(a,f,pays){
 const was=rankOfPts(a.was),now=rankOfPts(a.points),up=now>was,down=now<was,kept=!a.won&&a.delta===0&&a.was>0;
 pvpShow('after '+(a.won?'won':'lost'),'<h1>'+(a.won?'MENANG!':'KALAH')+'</h1><div class="afterCard">'+rankPic(was)+'<div><b>'+RANKS[was][0]+'</b><strong>'+(a.delta>0?'+':a.delta<0?'−':'')+Math.abs(a.delta)+' mata</strong>'+rankBar(a.was)+'<p>'+(a.won?esc(f.name)+' mengalah.'+(f.bot?' Lawan latihan dikira separuh.':''):kept?(was>2?'Perisai melindungi rank awak. Tinggal '+a.shield+'.':'Rank awak selamat.'):down?'Awak turun ke '+RANKS[now][0]+'.':'Perhatikan gelung sebelum tekan Elak.')+'</p></div></div><div id="afterActs"><button id="toLobby">Kembali</button><button id="more2" '+(a.left?'':'disabled')+'>Lawan lagi<small>Tinggal '+a.left+'</small></button></div>');
 setTimeout(()=>{const b=$('pvp').querySelector('.rbar');if(b&&down){const c=b.closest('.afterCard');c.firstChild.src='pvp/rank'+now+'.webp';c.querySelector('b').textContent=RANKS[now][0]}if(b&&!up)b.outerHTML=rankBar(a.points).replace('class="rbar"','class="rbar done"')},500);
 $('toLobby').onclick=pvpLobby;$('more2').onclick=()=>{pvpLobby();const id=pvpFish();if(id!==undefined&&!pvpTired(id))pvpFind()};
 if(up)setTimeout(()=>{if(pvpOn&&$('pvp').classList.contains('after'))rankUp(was,now,pays)},900)
}
// The old emblem shakes and bursts, the new one comes out of the light.
function rankUp(was,now,pays){
 const prize=pays.find(p=>p.kind==='rank'),e=document.createElement('div');e.id='rankUp';
 e.innerHTML='<img class="rays" alt="" src="pvp/rays.webp"><div class="old">'+rankPic(was)+'</div><i class="flash"></i>'+Array.from({length:14},(_,i)=>'<s style="--a:'+(i*25.7)+'deg;--d:'+(30+i*7%22)+'cqh"></s>').join('')+'<div class="new">'+rankPic(now)+'</div><div class="words"><small>NAIK RANK!</small><b>'+RANKS[now][0]+'</b>'+(prize?'<p><img alt="" src="pvp/chest'+(now>3?2:now>1?1:0)+'.webp">'+icon('coin')+'+'+prize.coins.toLocaleString('en-US')+'</p>':'')+'<button id="upOk">Terbaik!</button></div>';
 $('pvp').append(e);sfx('danger');setTimeout(()=>sfx('found4'),1150);$('upOk').onclick=()=>{e.remove();const b=$('pvp').querySelector('.afterCard');if(b){b.firstChild.src='pvp/rank'+now+'.webp';b.querySelector('b').textContent=RANKS[now][0];b.querySelector('.rbar').outerHTML=rankBar(arena2.points)}}
}
function pvpBoard(){
 const d=arena2;if(!d)return;const top=n=>d.board.find(b=>b.n===n),step=n=>{const b=top(n);return '<div class="step s'+n+'">'+(b?(n===1?'<img class="crown" alt="" src="pvp/crown.webp">':'')+sideFish(lookOk(b.look??0),n===2?1:-1,'pfish'):'')+'<em>'+n+'</em><b class="'+(b?.me?'mine':'')+'">'+(b?esc(b.name):'Kosong')+'</b>'+(b?'<u>'+b.points+' mata</u>':'')+'</div>'};
 pvpShow('board2',pvpHead('Papan Juara')+'<div id="podium">'+[2,1,3].map(step).join('')+'</div><div id="list2"><ol>'+rowsOf(d.board,4,10)+'</ol></div><p id="mine2">'+(d.week.points?'Awak: <b>'+(d.place?'tempat '+d.place:'-')+'</b> · '+d.week.points+' mata · '+d.week.fights+'/10 lawan':'Awak belum ada mata minggu ini')+' · Tamat dalam '+ago(Math.max(0,(d.till-Date.now())/1000))+'</p><div id="pvpActs"><button id="toPrize">'+[2,1,0].map(i=>'<img alt="" src="pvp/chest'+i+'.webp">').join('')+'</button><button id="toFight">Lawan Sekarang</button></div>');
 $('pvpBack').onclick=$('toFight').onclick=pvpLobby;$('toPrize').onclick=()=>{show('Hadiah minggu ini','<div class="prizes">'+[[2,'Tempat 1','1,500'],[1,'Tempat 2','1,000'],[1,'Tempat 3','600'],[0,'Tempat 4 hingga 10','250']].map(([c,n,v])=>'<div><img alt="" src="pvp/chest'+c+'.webp"><b>'+n+'</b><span>'+icon('coin')+v+'</span></div>').join('')+'</div><p>Kena main sekurang-kurangnya <b>10 lawan</b> dalam seminggu. Papan mula semula setiap Isnin, dan hadiah diberi bila awak buka Arena.</p><button id="przOk" class="gold">Faham</button>');$('przOk').onclick=()=>panel.close()}
}
