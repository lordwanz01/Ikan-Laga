// Farm Saya: racks of ten tanks. Each slot the player owns is a tank; a tank shows its fish, and what it needs.
// Water: record.water is when it was last changed. Old water does no harm; fresh water once a day gives a little health and joy.
const SLOT_COST=250,WATER_AGE=86400000,RACK=10,PELLET_PACKS=5,PACK_COST=20;
// The openings of rack/shelf.webp in percent: left, top, width, height.
const holes=[...[11.54,49.68].flatMap(y=>[6,24.27,42.18,60,78.18].map(x=>[x,y,15.75,y<20?29.65:30.1]))];
let rackPage=0,rackBusy=0;
const murky=id=>Date.now()-(record(id).water||0)>WATER_AGE,starved=id=>record(id).food<70;
const rackPages=()=>Math.max(1,Math.ceil(Math.min(MAX_SLOTS,user.slots+(user.slots%RACK?0:user.owned.length>=user.slots?1:0))/RACK));
function openRack(){
 if(!user.owned.length)return starterView();
 if(panel.open)panel.close();
 rackPage=Math.floor(Math.max(0,user.owned.indexOf(user.fish))/RACK);rackOn=true;$('rack').hidden=false;drawRack()
}
window.closeRack=()=>{if(!rackOn)return;rackOn=false;$('rack').hidden=true;$('rack').innerHTML=''};
function rackTank(k){
 const id=user.owned[k],[x,y,w,h]=holes[k%RACK],at='style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"';
 if(k>=user.slots)return '<button class="cell shut" data-slot="'+k+'" '+at+' aria-label="Tambah tangki"><img alt="" src="rack/tambah.webp">'+(k===user.slots?'<b>'+SLOT_COST+'</b>':'')+'</button>';
 if(id===undefined)return '<button class="cell" data-slot="'+k+'" '+at+' aria-label="Tangki kosong"><img class="glass" alt="" src="rack/tank.webp"><b class="none">Kosong</b></button>';
 const r=record(id),dirty=murky(id),shot=!!(shots[id]&&growOf(id)),flip=!shot&&bounds[designOf(id)][4],need=r.health<SICK?'medicine':r.food<=25?'bowl':'';
 return '<button class="cell'+(dirty?' old':'')+'" data-slot="'+k+'" '+at+' aria-label="'+esc(fishName(id))+'"><img class="glass" alt="" src="rack/'+(dirty?'tank':'tank2')+'.webp"><span class="swim" style="animation-delay:-'+(k*1.7%5).toFixed(1)+'s"><img class="'+(flip?'flip':'')+'" style="scale:'+(.62+.38*Math.min(1,sizeOf(id))).toFixed(2)+'" alt="" src="'+thumbImg(id)+'"></span>'+(need?'<i>'+icon(need)+'</i>':'')+(id===user.fish?'<u></u>':'')+'</button>'
}
function drawRack(){
 if(!rackOn)return;user.owned.forEach(id=>decay(record(id)));
 const pages=rackPages();rackPage=clamp(rackPage,0,pages-1);const from=rackPage*RACK,hungry=user.owned.filter(starved).length,old=user.owned.filter(murky).length;
 const act=(id,pic,text,n)=>'<button id="'+id+'"><img alt="" src="rack/'+pic+'.webp"><span>'+text+'</span>'+(n?'<em>'+n+'</em>':'')+'</button>';
 $('rack').innerHTML='<h2>Farm Saya</h2><button id="rackBack" class="round" aria-label="Kembali"><img alt="" src="rack/kiri.webp"></button><p id="rackInfo">'+purse().replace(/<\/?p[^>]*>/g,'')+'<span>'+icon('tank')+user.owned.length+'/'+user.slots+'</span></p>'
  +'<div id="shelf">'+Array.from({length:RACK},(_,i)=>rackTank(from+i)).join('')+'</div>'
  +(pages>1?'<button id="rackPrev" class="round" aria-label="Rak sebelum" '+(rackPage?'':'disabled')+'><img alt="" src="rack/kiri.webp"></button><button id="rackNext" class="round" aria-label="Rak seterusnya" '+(rackPage<pages-1?'':'disabled')+'><img alt="" src="rack/kanan.webp"></button><small id="rackAt">Rak '+(rackPage+1)+'/'+pages+'</small>':'')
  +'<div id="rackActs">'+act('rackFeed','pelet','Beri Makan',hungry)+act('rackWater','air','Tukar Air',old)+act('rackAdd','rak','Tambah Rak')+'</div><div id="rackSay" role="status"></div>';
 $('rackBack').onclick=()=>{closeRack();mainMenu(false)};
 if(pages>1){$('rackPrev').onclick=()=>{rackPage--;sfx('swipe');drawRack()};$('rackNext').onclick=()=>{rackPage++;sfx('swipe');drawRack()}}
 $('rackFeed').onclick=feedAll;$('rackWater').onclick=freshWater;$('rackAdd').onclick=rackShop;
 for(const b of $('shelf').children)b.onclick=()=>{const k=+b.dataset.slot,id=user.owned[k];if(rackBusy)return;k>=user.slots?rackShop():id===undefined?emptyTank():tankCard(id)}
}
let rackTimer=0;
function rackSay(text){clearTimeout(rackTimer);if(!$('rackSay'))return;$('rackSay').textContent=text;rackTimer=setTimeout(()=>{if($('rackSay'))$('rackSay').textContent=''},2800)}
const emptyTank=()=>{show('Tangki kosong','<p>Isi tangki ini dengan anak ikan dari kedai, atau cari ikan liar di Sawah Padi.</p><button id="toFry" class="gold">Pergi ke kedai</button><button id="toField">Pergi ke sawah</button>');$('toFry').onclick=()=>{closeRack();mainMenu(false);shopView()};$('toField').onclick=()=>{closeRack();mainMenu(false);tripMenu()}};
// How many pellets bring one fish to full, and giving them.
const pelletsFor=id=>Math.max(0,Math.ceil((FULL-record(id).food)/foods.pellet.fill));
function feedOne(id){let n=0;while(pelletsFor(id)>0&&takeFood('pellet')){const r=record(id);r.food=Math.min(100,r.food+foods.pellet.fill);growFish(r,'pellet');n++}return n}
function pourFx(cls,ids){
 // Pellets fall, or the water runs, only in the tanks on the screen.
 for(const b of $('shelf').children)if(ids.includes(user.owned[+b.dataset.slot]))b.insertAdjacentHTML('beforeend','<s class="'+cls+'">'+'<i></i>'.repeat(cls==='rain'?6:1)+'</s>')
}
function after(ms,then){rackBusy=1;setTimeout(()=>{rackBusy=0;if(rackOn){drawRack();then?.()}},ms)}
function feedAll(){
 if(rackBusy)return;const ids=user.owned.filter(starved);
 if(!ids.length){sfx('no');return rackSay('Semua ikan masih kenyang')}
 const need=ids.reduce((n,id)=>n+pelletsFor(id),0),have=foodLeft('pellet');
 if(have<need){
  const packs=Math.ceil((need-have)/PACK/PELLET_PACKS),cost=packs*PACK_COST;
  show('Pelet tak cukup',purse()+'<p><b>'+ids.length+' ikan lapar</b> perlukan '+need+' pelet. Awak ada '+have+'.</p><button id="packBuy" class="gold">Beli '+packs*PELLET_PACKS*PACK+' pelet dan beri makan · '+cost+icon('coin')+'</button>'+(have?'<button id="packUse">Guna yang ada saja</button>':''));
  $('packBuy').disabled=user.coins<cost;$('packBuy').onclick=()=>{if(user.coins<cost)return;user.coins-=cost;user.items.food+=packs*PELLET_PACKS;panel.close();giveAll(ids)};
  if(have)$('packUse').onclick=()=>{panel.close();giveAll(ids)};return
 }
 giveAll(ids)
}
function giveAll(ids){
 const fed=[];let n=0;for(const id of [...ids].sort((a,b)=>record(a).food-record(b).food)){const k=feedOne(id);if(k){n+=k;fed.push(id)}}
 save();sfx('coin');pourFx('rain',fed);after(1100,()=>rackSay(fed.length+' ikan dah makan · '+n+' pelet'))
}
function freshWater(){
 if(rackBusy)return;const ids=user.owned.filter(murky);
 if(!ids.length){sfx('no');return rackSay('Air semua tangki masih bersih')}
 for(const id of ids){const r=record(id);r.water=Date.now();r.health=Math.min(100,r.health+5);r.joy=Math.min(100,r.joy+10)}
 save();sfx('splash');pourFx('pour',ids);after(1100,()=>rackSay('Air bersih! '+ids.length+' ikan sihat +5, gembira +10'))
}
function rackShop(){
 const n=user.slots,full=n>=MAX_SLOTS,rest=Math.min(MAX_SLOTS-n,RACK-n%RACK);
 show('Tambah rak',purse()+'<p>Awak ada <b>'+n+' tangki</b>. '+(full?'Itu yang paling banyak.':'Satu rak muat '+RACK+' tangki, dan setiap ikan perlu satu.')+'</p>'+(full?'':'<button id="slot1" class="gold">Tambah 1 tangki · '+SLOT_COST+icon('coin')+'</button>'+(rest>1?'<button id="slotAll">'+(n%RACK?'Penuhkan rak ini':'Satu rak penuh')+' · '+rest+' tangki · '+(rest*SLOT_COST).toLocaleString('en-US')+icon('coin')+'</button>':'')));
 if(full)return;const buy=k=>()=>{if(user.coins<k*SLOT_COST||user.slots+k>MAX_SLOTS)return;user.coins-=k*SLOT_COST;user.slots+=k;save();sfx('coin');panel.close();rackPage=Math.floor((user.slots-1)/RACK);drawRack();rackSay('+'+k+' tangki')};
 $('slot1').disabled=user.coins<SLOT_COST;$('slot1').onclick=buy(1);if(rest>1){$('slotAll').disabled=user.coins<rest*SLOT_COST;$('slotAll').onclick=buy(rest)}
}
// One tank, close up.
function tankCard(id){
 const r=record(id),g=growOf(id),bar=(pic,n,v)=>'<div>'+icon(pic)+'<span>'+n+'<b>'+Math.round(v)+'%</b><u class="meter"><i style="width:'+v+'%"></i></u></span></div>';
 show('Tangki '+(user.owned.indexOf(id)+1),'<div class="keeper"><figure class="q'+rarity(id)+'"><img alt="" src="'+fishImg(id)+'"><figcaption>'+sexIcon(r)+'<b>'+esc(fishName(id))+'</b><em class="r'+rarity(id)+'">'+(g?growStage(id):types[designOf(id)]+' · Kekuatan '+strength(genes(id)))+'</em></figcaption></figure><div><div class="bars">'+bar('bowl','Kenyang',r.food)+(g?bar('shine','Membesar',growing(g)):bar('health','Kesihatan',r.health))+'</div><p>Air '+(murky(id)?'perlu ditukar.':'masih bersih.')+'</p></div></div><button id="cardShow" class="gold">'+(id===user.fish?'Jaga ikan ini':'Pilih dan jaga ikan ini')+'</button><button id="cardFeed">Beri makan</button>');
 $('cardShow').onclick=()=>{viewFish(id);care()};
 $('cardFeed').onclick=()=>{const no=noNeed('food',id);if(no){sfx('no');panel.close();return rackSay(no[1])}panel.close();if(!foodLeft('pellet')){sfx('no');return rackSay('Pelet habis. Beli di kedai')}giveAll([id])}
}
