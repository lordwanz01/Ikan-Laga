// Pakej Limited: five fish that are sold nowhere else, opened by luck with game coins, until END. Odds and the guarantee are always shown.
const LIMITED_END=Date.parse('2027-01-02T00:00:00+08:00'),PULL=1500,SURE=10;
// [catalog IDs, share of all pulls in percent]; within a row every fish has the same chance.
const limitedPool=[[[17,114],80],[[31,94,95],20]];
const limitedOpen=()=>Date.now()<LIMITED_END;
user.gacha=Object.assign({dry:0,all:0},user.gacha);
// One pull. The tenth without a Legendary is always one.
function pullLook(g,rnd=Math.random){
 const top=g.dry>=SURE-1||rnd()*100>=limitedPool[0][1],l=limitedPool[+top][0];
 g.dry=top?0:g.dry+1;g.all++;return l[Math.floor(rnd()*l.length)]
}
const timeLeft=()=>{const m=Math.max(0,Math.floor((LIMITED_END-Date.now())/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?d+' hari '+h+' jam':h?h+' jam '+m%60+' minit':m+' minit'};
function gachaView(){
 if(!user.owned.length)return starterView();
 if(!limitedOpen())return show('Pakej Limited','<p>Pakej ini sudah tamat. Tunggu pakej seterusnya!</p>');
 const mine=new Set(user.owned.map(designOf)),share=([l,p])=>(p/l.length).toFixed(p%l.length?1:0)+'%';
 show('Pakej Limited',purse()+'<span class="ends">Tamat dalam '+timeLeft()+'</span><section class="limited">'+limitedPool.flatMap(row=>row[0].map(id=>'<div class="q'+rarity(id)+'">'+(mine.has(id)?icon('tick'):'')+'<img alt="" src="thumb/'+(id+1)+'.webp"><b>'+catalog[id]+'</b><em class="r'+rarity(id)+'">'+types[id]+' · '+share(row)+'</em></div>')).join('')+'</section><p>Setiap bukaan dapat seekor. Epic '+limitedPool[0][1]+'%, Legendary '+limitedPool[1][1]+'%. <b>Legendary pasti dalam '+(SURE-user.gacha.dry)+' bukaan lagi.</b> Boleh dapat ikan yang sama.</p><button id="pull" class="gold">Buka · '+PULL.toLocaleString('en-US')+icon('coin')+'</button>');
 $('pull').disabled=user.coins<PULL;$('pull').onclick=openPack
}
let opening3=false;
function openPack(){
 if(opening3||!limitedOpen()||user.coins<PULL)return;
 if(user.owned.length>=user.slots){notify('Slot akuarium penuh');return slots()}
 user.coins-=PULL;const look=pullLook(user.gacha),rank=ranks.indexOf(types[look]),gene=()=>50+rank*5+Math.floor(Math.random()*9);
 // Kept at once, so closing the game during the show loses nothing.
 const id=adopt({look,sex:Math.random()<.5?'Jantan':'Betina',hpG:gene(),atkG:gene(),gen:1,quiet:true});save();
 opening3=true;show('Pakej Limited','<div class="crate"><img alt="" src="ui/chest.webp"></div>');sfx('swipe');
 const reveal=()=>{
  if(!opening3)return;opening3=false;clearTimeout(wait);window.onFound?.(look,'beli');sfx('found'+rank);
  if(!panel.open||!$('inside').querySelector('.crate'))return notify('Dapat '+catalog[look]+'!');
  show(rank>2?'LEGENDARY!':'Dapat Epic!','<img class="big pop q'+rank+'" alt="" src="fish/'+(look+1)+'.webp"><p><b class="r'+rank+'">'+catalog[look]+'</b> · '+record(id).sex+' · Kekuatan '+strength(genes(id))+'. Sudah masuk akuarium.</p><button id="again" class="gold">Buka lagi · '+PULL.toLocaleString('en-US')+icon('coin')+'</button><button id="seeIt">Lihat ikan</button>');
  $('again').disabled=user.coins<PULL;$('again').onclick=gachaView;$('seeIt').onclick=()=>viewFish(id)
 },wait=setTimeout(reveal,1500);
 $('inside').querySelector('.crate').onclick=reveal
}
// A card at the top of the shop and a button on the main menu, while it lasts.
window.limitedTop=()=>{
 if(!limitedOpen())return;const b=document.createElement('button');b.id='limitedCard';b.className='gold';b.innerHTML='LIMITED · '+timeLeft()+' lagi · Tengok 5 ikan khas';b.onclick=gachaView;$('inside').querySelector('.purse').after(b)
};
{const b=document.createElement('button');b.id='limited';b.onclick=gachaView;$('board').append(b);
 const tick=()=>{b.hidden=!limitedOpen();b.textContent='LIMITED · '+timeLeft().replace(/ (jam|minit) .*/,' $1')};tick();setInterval(tick,30000)}
