// Pakej Limited: five fish that are sold nowhere else, opened by luck with game coins, until END. Odds and the guarantee are always shown.
const LIMITED_END=Date.parse('2027-01-02T00:00:00+08:00'),PULL=500,SURE=30;
// Catalog ID and its chance in percent, from Uncommon to Mythic.
const limitedPool=[[114,50],[17,30],[31,14],[94,5],[95,1]],topFish=id=>types[id]==='Legendary'||types[id]==='Mythic';
const limitedOpen=()=>Date.now()<LIMITED_END;
user.gacha=Object.assign({dry:0,all:0},user.gacha);
// One pull. After SURE-1 without a Legendary or Mythic the next is always one of them.
function pullLook(g,rnd=Math.random){
 const l=g.dry>=SURE-1?limitedPool.filter(([id])=>topFish(id)):limitedPool,id=l[pick(l.map(r=>r[1]),rnd)][0];
 g.dry=topFish(id)?0:g.dry+1;g.all++;return id
}
const timeLeft=()=>{const m=Math.max(0,Math.floor((LIMITED_END-Date.now())/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?d+' hari '+h+' jam':h?h+' jam '+m%60+' minit':m+' minit'};
function gachaView(){
 if(!user.owned.length)return starterView();
 if(!limitedOpen())return show('Pakej Limited','<p>Pakej ini sudah tamat. Tunggu pakej seterusnya!</p>');
 const mine=new Set(user.owned.map(designOf));
 show('Pakej Limited',purse()+'<span class="ends">Tamat dalam '+timeLeft()+'</span><section class="limited">'+limitedPool.map(([id,p])=>'<div class="q'+rarity(id)+'">'+(mine.has(id)?icon('tick'):'')+'<img alt="" src="thumb/'+(id+1)+'.webp"><b>'+catalog[id]+'</b><em class="r'+rarity(id)+'">'+types[id]+' · '+p+'%</em></div>').join('')+'</section><p>Setiap bukaan dapat seekor, dan boleh dapat ikan yang sama. Ikan Limited eksklusif, tak boleh dibiakkan. <b>Legendary atau Mythic pasti dalam '+(SURE-user.gacha.dry)+' bukaan lagi.</b></p><button id="pull" class="gold">Buka · '+PULL.toLocaleString('en-US')+icon('coin')+'</button>');
 $('pull').disabled=user.coins<PULL;$('pull').onclick=openPack
}
let opening3=false;
function openPack(){
 if(opening3||!limitedOpen()||user.coins<PULL)return;
 if(user.owned.length>=user.slots){notify('Slot akuarium penuh');return slots()}
 user.coins-=PULL;const look=pullLook(user.gacha),rank=ranks.indexOf(types[look]),gene=()=>Math.round(50+step(rank)*5)+Math.floor(Math.random()*9);
 // Kept at once, so closing the game during the show loses nothing.
 const id=adopt({look,sex:Math.random()<.5?'Jantan':'Betina',hpG:gene(),atkG:gene(),gen:1,quiet:true});save();
 opening3=true;show('Pakej Limited','<div class="crate"><img alt="" src="ui/chest.webp"></div>');sfx('swipe');
 const reveal=()=>{
  if(!opening3)return;opening3=false;clearTimeout(wait);window.onFound?.(look,'beli');sfx('found'+rank);
  if(!panel.open||!$('inside').querySelector('.crate'))return notify('Dapat '+catalog[look]+'!');
  show(topFish(look)?types[look].toUpperCase()+'!':'Dapat '+types[look]+'!','<img class="big pop q'+rank+'" alt="" src="fish/'+(look+1)+'.webp"><p><b class="r'+rank+'">'+catalog[look]+'</b> · '+record(id).sex+' · Kekuatan '+strength(genes(id))+'. Sudah masuk akuarium.</p><button id="again" class="gold">Buka lagi · '+PULL.toLocaleString('en-US')+icon('coin')+'</button><button id="seeIt">Lihat ikan</button><button id="sellIt">Jual · '+fishValue(id)+icon('coin')+'</button>');
  $('again').disabled=user.coins<PULL;$('again').onclick=gachaView;$('seeIt').onclick=()=>viewFish(id);
  $('sellIt').onclick=()=>{if(!user.owned.includes(id)||user.owned.length<2)return;user.coins+=fishValue(id);user.owned=user.owned.filter(n=>n!==id);delete user.records[id];save();gachaView()};if(topFish(look))$('sellIt').hidden=true
 },wait=setTimeout(reveal,1500);
 $('inside').querySelector('.crate').onclick=reveal
}
// A card at the top of the shop and a button on the main menu, while it lasts.
window.limitedTop=()=>{
 if(!limitedOpen())return;const b=document.createElement('button');b.id='limitedCard';b.className='gold';b.innerHTML='LIMITED · '+timeLeft()+' lagi · Tengok 5 ikan khas';b.onclick=gachaView;$('inside').querySelector('.purse').after(b)
};
{const b=document.createElement('button');b.id='limited';b.onclick=gachaView;$('board').append(b);
 const tick=()=>{b.hidden=!limitedOpen()||user.tut<9;b.textContent='LIMITED · '+timeLeft().replace(/( hari| jam) .*/,'$1')};tick();setInterval(tick,2000)}
