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
window.closeRack=()=>{if(!rackOn)return;rackOn=false;rackMove=null;$('rack').hidden=true;$('rack').innerHTML=''};
function rackTank(k){
 const id=user.owned[k],[x,y,w,h]=holes[k%RACK],at='style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"';
 if(k>=user.slots)return '<button class="cell shut" data-slot="'+k+'" '+at+' aria-label="Tambah tangki"><img alt="" src="rack/tambah.webp">'+(k===user.slots?'<b>'+SLOT_COST+'</b>':'')+'</button>';
 if(id===undefined)return '<button class="cell" data-slot="'+k+'" '+at+' aria-label="Tangki kosong"><b class="none">Kosong</b></button>';
 return '<button class="cell" data-slot="'+k+'" '+at+' aria-label="'+esc(fishName(id))+'">'+(rackMove?rackMove.held===id?'<u class="held"></u>':'':id===user.fish?'<u></u>':'')+'</button>'
}
// Everything that moves is painted on one canvas. As separate animated layers the tanks slid off the shelf on some phones.
const rackPics={};let rackFx=null,rackDrawn=0;
function rackPic(src){let i=rackPics[src];if(!i){i=rackPics[src]=new Image;i.src=src}return i.complete&&i.naturalWidth?i:null}
function drawTanks(now){
 const cv=$('tanks');if(!cv||now-rackDrawn<30&&cv.width!==300)return;rackDrawn=now;
 const W=cv.clientWidth,H=cv.clientHeight,k=Math.min(2,devicePixelRatio);if(!W||!H)return;
 if(cv.width!==Math.round(W*k)||cv.height!==Math.round(H*k)){cv.width=Math.round(W*k);cv.height=Math.round(H*k)}
 const g=cv.getContext('2d'),T=now/1000,fx=rackFx&&(now-rackFx.at)/1000;if(fx>1.2)rackFx=null;
 g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H);
 for(let i=0;i<RACK;i++){
  const n=rackPage*RACK+i,id=user.owned[n];if(n>=user.slots)continue;
  const [hx,hy,hw,hh]=holes[i],x=hx*W/100,y=hy*H/100,w=hw*W/100,h=hh*H/100,r=id===undefined?null:record(id),dirty=r&&murky(id),glass=rackPic('rack/'+(!r?'tank':dirty?'tank3':'tank2')+'.webp');
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=glass?'#1d1009':'#2b7f7a';g.fillRect(x,y,w,h);if(glass)g.drawImage(glass,x-1,y-1,w+2,h+2);
  if(r){
   const shot=!!(shots[id]&&growOf(id)),pic=rackPic(thumbImg(id)),bw=w*.92,bh=h*.75;
   if(pic){
    const s=Math.min(bw/pic.naturalWidth,bh/pic.naturalHeight)*(.62+.38*Math.min(1,sizeOf(id))),a=T*.63+n*1.7,edit=rackMove&&rackMove.held===id?sin(T*13)*.07:0;
    g.save();g.translate(x+w/2+sin(a)*w*.03,y+h*.535+sin(a*1.7)*h*.022);g.rotate(sin(a)*.022+edit);if(rackMove?.from===id)g.globalAlpha=.25;if(!shot&&bounds[designOf(id)][4])g.scale(-1,1);
    g.drawImage(pic,-pic.naturalWidth*s/2,-pic.naturalHeight*s/2,pic.naturalWidth*s,pic.naturalHeight*s);g.restore()
   }
   const need=r.health<SICK?'medicine':r.food<=25?'bowl':'';
   if(need){
    const R=w*.12,cx=x+w*.95-R,cy=y+h*.05+R-Math.abs(sin(T*2.8+n))*R*.16,ic=rackPic('ui/'+need+'.webp');
    g.fillStyle='#fff6dc';g.beginPath();g.arc(cx,cy,R,0,PI*2);g.fill();
    if(ic){const q=Math.min(R*1.56/ic.naturalWidth,R*1.56/ic.naturalHeight);g.drawImage(ic,cx-ic.naturalWidth*q/2,cy-ic.naturalHeight*q/2,ic.naturalWidth*q,ic.naturalHeight*q)}
   }
   if(rackFx?.ids.has(id)){
    if(rackFx.kind==='rain')for(let j=0;j<6;j++){const v=clamp(fx*1.05-[0,.12,.04,.2,.09,.16][j],0,1);g.globalAlpha=1-v*v;g.fillStyle='#a8541f';g.beginPath();g.arc(x+w*(.23+.11*j),y+h*(.2+.68*v*v),w*.028,0,PI*2);g.fill()}
    else{const v=Math.min(1,fx/.65);g.globalAlpha=fx>.65?clamp(1-(fx-.65)/.4,0,1)*.8:.8;g.fillStyle='#8ff0f0';g.fillRect(x,y+h*(1-v),w,h*v)}
   }
  }
  g.restore()
 }
}
function drawRack(){
 if(!rackOn)return;user.owned.forEach(id=>decay(record(id)));
 const pages=rackPages();rackPage=clamp(rackPage,0,pages-1);const from=rackPage*RACK,hungry=user.owned.filter(starved).length,old=user.owned.filter(murky).length;
 const act=(id,pic,text,n)=>'<button id="'+id+'"><img alt="" src="rack/'+pic+'.webp"><span>'+text+'</span>'+(n?'<em>'+n+'</em>':'')+'</button>';
 $('rack').innerHTML='<h2'+(farmName().length>9?' style="font-size:'+(66/farmName().length).toFixed(2)+'cqh"':'')+'>'+esc(farmName())+'</h2>'+(rackMove?'':'<button id="rackShare">'+icon('album')+'Kongsi</button>'+(window.bakaOn&&user.owned.some(growOf)?'<button id="rackKids"><img alt="" src="thumb/'+(BABY+1)+'.webp">Anak '+user.owned.filter(growOf).length+'</button>':''))+'<button id="rackBack" class="round" aria-label="Kembali"><img alt="" src="rack/kiri.webp"></button><p id="rackInfo">'+purse().replace(/<\/?p[^>]*>/g,'')+'<span>'+icon('tank')+user.owned.length+'/'+user.slots+'</span></p>'
  +'<div id="shelf"><canvas id="tanks"></canvas>'+Array.from({length:RACK},(_,i)=>rackTank(from+i)).join('')+'</div>'
  +(pages>1?'<button id="rackPrev" class="round" aria-label="Rak sebelum" '+(rackPage?'':'disabled')+'><img alt="" src="rack/kiri.webp"></button><button id="rackNext" class="round" aria-label="Rak seterusnya" '+(rackPage<pages-1?'':'disabled')+'><img alt="" src="rack/kanan.webp"></button><small id="rackAt">Rak '+(rackPage+1)+'/'+pages+'</small>':'')
  +(rackMove?'<div id="rackHand">'+(rackMove.held===undefined?'<b>1. Tekan ikan pertama</b>':'<img alt="" src="'+thumbImg(rackMove.held)+'"><b>2. Tekan ikan kedua, terus bertukar</b>')+'<button id="handOk">Selesai</button></div>':'<div id="rackActs">'+(sickFish().length?act('rackFeed','../ui/medicine','Rawat Semua',sickFish().length):act('rackFeed','pelet','Beri Makan',hungry))+act('rackWater','air','Tukar Air',old)+act('rackAdd','rak','Tambah Rak')+act('rackSort','../ui/medal','Susun')+act('rackSell','jual','Jual Ikan')+'</div>')+'<div id="rackSay" role="status"></div>';
 $('rackBack').onclick=()=>{if(rackMove){rackMove=null;return drawRack()}closeRack();mainMenu(false)};
 if(pages>1){$('rackPrev').onclick=()=>{rackPage--;sfx('swipe');drawRack()};$('rackNext').onclick=()=>{rackPage++;sfx('swipe');drawRack()}}
 if(rackMove){$('handOk').onclick=()=>{rackMove=null;drawRack();rackSay('Susunan disimpan')}}
 else{$('rackFeed').onclick=()=>sickFish().length?rackBusy||careAll():feedAll();$('rackWater').onclick=freshWater;$('rackAdd').onclick=rackShop;$('rackSell').onclick=()=>sellView();$('rackSort').onclick=sortMenu;$('rackShare').onclick=shareFarm;if($('rackKids'))$('rackKids').onclick=()=>rackBusy||youngView()}
 drawTanks(performance.now());
 for(const b of $('shelf').querySelectorAll('button'))b.onclick=()=>{const k=+b.dataset.slot,id=user.owned[k];if(rackBusy)return;if(rackMove)return;k>=user.slots?rackShop():id===undefined?emptyTank():tankCard(id)}
}
// Susun: by itself in one of five ways, or by hand. Youngsters go last, the biggest first: their kind is still a secret, so the order does not use it.
// HUES: the main colour of every design, one letter each (0 to z round the colour wheel from red, then white, grey, black), measured from the thumbs.
const HUES='6C23522A3l24m225mn22Bm33oA351m1Ak32254l12621A2262AC324Ak21622225nn26C551222121222A26426262A2B23kl222223o2C5n2opotn365o122B52212A2o123mo26B3AB1n611BBC22m1p15533o631n2n221315oAAA1B12B1l2B161o1n21pl2noAn45n11111453on45m1644pq1Cmn82m2222A2282546m',fishHue=i=>'0123456789abcdefghijklmnopqrstuvwxyzABCD'.indexOf(HUES[i]);
const rackWays=[['rare','medal','Paling rare',id=>[-step(rarity(id)),-strength(genes(id)),designOf(id)]],['kuat','vigor','Paling kuat',id=>[-strength(genes(id)),-step(rarity(id)),designOf(id)]],['warna','shine','Ikut warna',id=>[fishHue(designOf(id)),designOf(id),0]],['jenis','album','Ikut jenis',id=>[designOf(id),-strength(genes(id)),0]],['baru','reward','Paling baru',id=>[-(record(id).born||0),-id,0]]];
let rackMove=null; // by hand: {from: the fish under the finger, or null}
function sortMenu(){
 if(rackBusy)return;
 show('Susun ikan','<b class="swHead">Susun sendiri</b><button id="swHand" class="gold">Tukar tempat ikan</button><b class="swHead">Susun automatik</b><div class="swWays">'+rackWays.map(([k,p,t])=>'<button data-way="'+k+'">'+icon(p)+t+'</button>').join('')+'</div>');
 $('swHand').onclick=()=>{panel.close();rackMove={from:null};drawRack()};
 for(const b of $('inside').querySelectorAll('[data-way]'))b.onclick=()=>{panel.close();sortTanks(b.dataset.way)}
}
function sortTanks(way='rare'){
 if(rackBusy)return;const [, ,name,f]=rackWays.find(w=>w[0]===way),key=new Map(user.owned.map(id=>{const g=growOf(id);return [id,g?[1,-g.size,0,0]:[0,...f(id)]]})),was=user.owned.join();
 const l=[...user.owned].sort((a,b)=>{const x=key.get(a),y=key.get(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]||x[3]-y[3]});
 if(l.join()===was){sfx('no');return rackSay('Ikan dah tersusun')}
 user.owned=l;rackPage=0;save();sfx('swipe');drawRack();rackSay('Dah susun: '+name.toLowerCase())
}
// By hand, like the icons of a phone: drag a fish onto another tank and the two change places (hold it over an arrow for the next rack),
// or tap one and then the other (the way the owner prefers; a list on every tap was in the way).
function swapTanks(a,b){
 const l=user.owned;if(a===b||l[a]===undefined||b>=user.slots)return false;
 if(l[b]===undefined)l.push(...l.splice(a,1));else [l[a],l[b]]=[l[b],l[a]];save();sfx('swipe');return true
}
// A tap holds a fish, the next tap is where it goes. held: its id, so it stays held while the racks are turned.
function tankTap(k){
 const M=rackMove,id=user.owned[k];if(M.held===undefined||!user.owned.includes(M.held)){if(id===undefined)return;M.held=id;sfx('tap');return drawRack()}
 const from=user.owned.indexOf(M.held);M.held=undefined;swapTanks(from,k);drawRack()
}
{let drag=null;const box=$('rack'),cellAt=e=>{const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#rack [data-slot],#rackPrev,#rackNext');return c&&!c.disabled?c:null};
 const end=(e,drop)=>{const d=drag;if(!d)return;drag=null;clearTimeout(d.turn);d.ghost?.remove();if(!rackMove)return;rackMove.from=null;if(!d.ghost){if(drop)tankTap(d.k);return}
  const c=drop&&cellAt(e);if(c&&c.dataset.slot!==undefined)swapTanks(user.owned.indexOf(d.id),+c.dataset.slot);drawRack()};
 box.addEventListener('pointerdown',e=>{const c=rackMove&&!rackBusy&&!drag&&e.target.closest('[data-slot]');if(!c||+c.dataset.slot>=user.slots)return;const k=+c.dataset.slot;drag={k,id:user.owned[k],x:e.clientX,y:e.clientY,p:e.pointerId};try{box.setPointerCapture(e.pointerId)}catch{}});
 box.addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.p)return;
  if(!d.ghost){if(d.id===undefined||Math.hypot(e.clientX-d.x,e.clientY-d.y)<9)return;const g=d.ghost=document.createElement('img');g.id='fishGhost';g.src=thumbImg(d.id);g.className=(!(shots[d.id]&&growOf(d.id))&&bounds[designOf(d.id)][4]?'flip ':'')+(matchMedia('(orientation:portrait)').matches?'up':'');document.body.append(g);rackMove.from=d.id;rackMove.held=undefined;sfx('tap')}
  d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';const c=cellAt(e);
  if(c!==d.over){clearTimeout(d.turn);d.over=c;for(const q of box.querySelectorAll('.cell'))q.classList.toggle('over',q===c);
   if(c?.id){const go=c.id==='rackNext'?1:-1,turn=()=>{if(drag!==d)return;rackPage=clamp(rackPage+go,0,rackPages()-1);d.over=null;sfx('swipe');drawRack();d.turn=setTimeout(turn,900)};d.turn=setTimeout(turn,450)}}
 });
 box.addEventListener('pointerup',e=>end(e,true));box.addEventListener('pointercancel',e=>end(e,false));box.addEventListener('contextmenu',e=>{if(rackMove)e.preventDefault()})}
const farmName=()=>{const n=me?realName(me):user.name;return !n||/^Pemain/.test(n)?'Farm Saya':'Farm '+n};
// The rack on the screen as a wide picture, with the player's name and the name of every fish.
async function farmCard(page=rackPage){
 const W=1600,H=1000,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),ids=user.owned.slice(page*RACK,page*RACK+RACK);
 const shotOr=async id=>{if(growOf(id)){try{await shoot(id)}catch{}}return cardPic(fishImg(id)).catch(()=>null)};
 const [bg,shelf,plate,full,empty,...fish]=await Promise.all([cardPic('rack/bg.webp'),cardPic('rack/shelf.webp'),cardPic('rack/title.webp'),cardPic('rack/tank2.webp'),cardPic('rack/tank.webp'),...ids.map(shotOr),document.fonts?.load('80px Lilita'),document.fonts?.load('900 30px Nunito')]);
 const s=Math.max(W/bg.naturalWidth,H/bg.naturalHeight);x.drawImage(bg,(W-bg.naturalWidth*s)/2,(H-bg.naturalHeight*s)/2,bg.naturalWidth*s,bg.naturalHeight*s);
 const put=(t,cx,y,size,fill,most,font='Lilita,Georgia,serif',line=.2)=>{x.font=(font[0]==='N'?'900 ':'')+size+'px '+font;const q=Math.min(1,most/x.measureText(t).width);x.save();x.translate(cx,y);x.scale(q,q);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*line;x.strokeStyle='#2a1204';x.strokeText(t,0,0);x.fillStyle=fill;x.fillText(t,0,0);x.restore()},plain='Nunito,system-ui,sans-serif';
 const sw=1400,sh=sw*624/1100,sx=(W-sw)/2,sy=132;x.drawImage(shelf,sx,sy,sw,sh);
 holes.forEach(([hx,hy,hw,hh],i)=>{
  const X=sx+hx*sw/100,Y=sy+hy*sh/100,w=hw*sw/100,h=hh*sh/100,id=ids[i],f=id===undefined?null:fish[i];x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.drawImage(id===undefined?empty:full,X-1,Y-1,w+2,h+2);
  if(f){const q=Math.min(w*.93/f.naturalWidth,h*.66/f.naturalHeight)*(.62+.38*Math.min(1,sizeOf(id)));x.save();x.translate(X+w/2,Y+h*.47);if(!(growOf(id)&&shots[id])&&bounds[designOf(id)][4])x.scale(-1,1);x.shadowColor='#0008';x.shadowBlur=14;x.shadowOffsetY=8;x.drawImage(f,-f.naturalWidth*q/2,-f.naturalHeight*q/2,f.naturalWidth*q,f.naturalHeight*q);x.restore();
   x.fillStyle='#03181ddd';x.fillRect(X,Y+h-43,w,43);x.fillStyle=cardInk[rarity(id)];x.fillRect(X,Y+h-45,w,3);x.font='900 23px '+plain;x.textAlign='center';x.textBaseline='middle';const t=fishName(id),z=Math.min(1,(w-16)/x.measureText(t).width);x.save();x.translate(X+w/2,Y+h-20);x.scale(z,z);x.fillStyle='#fff';x.fillText(t,0,0);x.restore()}
  x.restore()
 });
 x.drawImage(plate,W/2-420,14,840,178);put(farmName().toUpperCase(),W/2,102,72,'#ffe9a8',530);
 x.fillStyle='#03181de0';x.fillRect(0,H-66,W,66);put(user.owned.length+' ikan  ·  Main percuma: ikan-laga.ikanlaga.workers.dev',W/2,H-32,34,'#ffe9a8',W-80,plain,.1);
 return new Promise(ok=>c.toBlob(ok,'image/jpeg',.9))
}
const shareFarm=()=>rackBusy||shareView({more:['Semua ikan, satu gambar',()=>shareAll(shareFarm)],make:()=>farmCard(),title:'Kongsi farm',name:farmName(),say:'Tunjuk <b>'+esc(farmName())+'</b> pada kawan-kawan. Rak yang awak sedang buka jadi gambar.',text:'Tengok farm ikan laga aku! Dah ada '+user.owned.length+' ekor 🐟 Main Ikan Laga, percuma: '});
let rackTimer=0;
function rackSay(text){clearTimeout(rackTimer);if(!$('rackSay'))return;$('rackSay').textContent=text;rackTimer=setTimeout(()=>{if($('rackSay'))$('rackSay').textContent=''},2800)}
const emptyTank=()=>{show('Tangki kosong','<p>Isi tangki ini dengan anak ikan dari kedai, atau cari ikan liar di Sawah Padi.</p><button id="toFry" class="gold">Pergi ke kedai</button><button id="toField">Pergi ke sawah</button>');$('toFry').onclick=()=>{closeRack();mainMenu(false);shopView()};$('toField').onclick=()=>{closeRack();mainMenu(false);tripMenu()}};
// How many pellets bring one fish to full, and giving them.
const pelletsFor=id=>Math.max(0,Math.ceil((FULL-record(id).food)/foods.pellet.fill));
function feedOne(id){let n=0;while(pelletsFor(id)>0&&takeFood('pellet')){const r=record(id);r.food=Math.min(100,r.food+foods.pellet.fill);growFish(r,'pellet');n++}return n}
function pourFx(kind,ids){rackFx={kind,ids:new Set(ids),at:performance.now()}} // pellets fall ('rain') or water runs ('pour')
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
 show('Tangki '+(user.owned.indexOf(id)+1),'<div class="keeper"><figure class="q'+rarity(id)+'"><img alt="" src="'+fishImg(id)+'"><figcaption>'+sexIcon(r)+'<b>'+esc(fishName(id))+'</b><em class="r'+rarity(id)+'">'+(g?growStage(id):types[designOf(id)]+' · Kekuatan '+strength(genes(id)))+'</em></figcaption></figure><div><div class="bars">'+bar('bowl','Kenyang',r.food)+(g?bar('shine','Membesar',growing(g)):bar('health','Kesihatan',r.health))+'</div><p>Air '+(murky(id)?'perlu ditukar.':'masih bersih.')+'</p>'+(g&&window.bakaOn?'<p>'+growNote(id)+'</p>':'')+'</div></div><button id="cardShow" class="gold">'+(g&&window.bakaOn?'Besarkan ikan ini':id===user.fish?'Jaga ikan ini':'Pilih dan jaga ikan ini')+'</button><button id="cardFeed">Beri makan</button>'+(g?window.bakaOn&&user.items.vitamin?'<button id="cardVita">'+icon('vitamin')+'Vitamin +25% · '+user.items.vitamin+'</button>':'':'<button id="cardShare">Kongsi</button>')+(user.owned.length>1&&sellable(id)?'<button id="cardSell">Jual · '+fishValue(id)+icon('coin')+'</button>':''));if($('cardSell'))$('cardSell').onclick=()=>sell(id,()=>tankCard(id));if(!g)$('cardShare').onclick=()=>shareView(shareOf(id),()=>tankCard(id));
 fishArrows(id,tankCard);
 if($('cardVita'))$('cardVita').onclick=()=>{if(user.items.vitamin<1||!growOf(id))return;user.items.vitamin--;const got=addGrow(growOf(id),VITAMIN,VITAMIN);sfx('found2');save();if(got.includes('full')){closeRack();mainMenu(false);user.fish=id;return grownNow(id)}growLater.add(id);growWork();tankCard(id)};
 $('cardShow').onclick=()=>{viewFish(id);care()};
 $('cardFeed').onclick=()=>{const no=noNeed('food',id);if(no){sfx('no');panel.close();return rackSay(no[1])}panel.close();if(!foodLeft('pellet')){sfx('no');return rackSay('Pelet habis. Beli di kedai')}giveAll([id])}
}
