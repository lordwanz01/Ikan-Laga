// Ikan Pilihan: grown fish with their names, in glass jars on a shelf. The same six for every player, changed every two hours by Malaysian time.
// Each rarity is a shuffled pack of cards that is dealt to the end before it is shuffled again, so every kind comes round: Common in half a day, Uncommon in a day, Rare in three days (owner, 3 January: two Common, three Uncommon, one Rare, every kind the field has).
// Limited and event fish never come here, nor anything above Rare. KACA_OPEN: false while only the owner tries it.
const KACA_OPEN=false,KACA_H=2,KACA_ROW=[[0,2],[5,3],[1,1]],KACA_COST={0:1000,5:2500,1:6000};
const kacaNow=(t=Date.now())=>Math.floor((t/36e5+8)/KACA_H),kacaEnd=n=>((n+1)*KACA_H-8)*36e5;
const kacaRnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const kacaPool=rank=>types.map((v,i)=>v===ranks[rank]&&i!==BABY&&!limitedFish.has(i)?i:-1).filter(i=>i>=0);
function kacaDeck(rank,round){const l=kacaPool(rank),r=kacaRnd(round*97+rank*7919+2027);for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
// The six jars of a shelf: [kind, sex]. A kind that comes round again is of the other sex.
function kacaShelf(n=kacaNow()){
 const out=[];for(const [rank,k] of KACA_ROW){const size=kacaPool(rank).length;let at=n*k;for(let j=0;j<k;j++,at++){const round=Math.floor(at/size),look=kacaDeck(rank,round)[at%size];if(out.some(o=>o[0]===look)){j--;continue}out.push([look,(look*7+round)%2?'Betina':'Jantan'])}}
 return out
}
const kacaMine=(n=kacaNow())=>{if(user.kaca?.n!==n)user.kaca={n,got:[]};return user.kaca},kacaCost=look=>KACA_COST[rarity(look)],kacaFree=()=>KACA_OPEN||!!me?.admin;
// Missing for a pair of the Buku Baka that the player can read: '' or why.
const kacaWish=(look,sex)=>{const m=typeof bakaMiss==='function'?bakaMiss().find(([f,s])=>f===look&&(!s||s===sex)):null;return !!m};
let kacaOn=false,kacaTimer=0,kacaN=0;const kacaJars=[];
// Words on the shelf itself: the game's own line of notice would lie over the jars.
function kacaSay(t){const e=document.createElement('p');e.className='kcSay';e.textContent=t;$('kaca').append(e);setTimeout(()=>e.remove(),2600)}
function kacaOpen(){
 if(panel.open)panel.close();let b=$('kaca');const at=kacaOn?b.querySelector('.kcRow').scrollLeft:0;if(!b){b=document.createElement('section');b.id='kaca';b.setAttribute('aria-label','Kedai ikan');$('rack').after(b)}
 kacaN=kacaNow();const list=kacaShelf(kacaN),mine=kacaMine(kacaN);
 b.innerHTML='<div class="kcTop"><button class="round back" aria-label="Kembali">‹</button><button class="goods">'+icon('chest')+'<span><b>Barang</b><small>Pelet, ubat, vitamin</small></span></button><h2>Kedai Ikan</h2>'+(window.limitedTop?'<button class="ltd"><img alt="" src="thumb/18.webp"><span><b>Ikan Limited</b><small>Bernombor</small></span></button>':'')+'<p class="kcCoin">'+icon('coin')+'<b></b></p></div><p class="kcTime"></p><div class="kcRow">'+list.map(([f,sex],i)=>{const got=mine.got.includes(i),wish=!got&&kacaWish(f,sex);
   return '<button class="jar q'+rarity(f)+(got?' got':'')+'" data-jar="'+i+'" aria-label="'+catalog[f]+'"><img class="a" alt="" src="kedai/balang.webp">'+(got?'':'<canvas width="360" height="300"></canvas>')+'<img class="b" alt="" src="kedai/kaca.webp">'+(wish?'<i>Awak perlukan!</i>':'')+'<span><b>'+catalog[f]+'</b><em class="r'+rarity(f)+'">'+types[f]+' '+sexIcon({sex})+'</em><strong>'+(got?'Dah dibeli':icon('coin')+kacaCost(f).toLocaleString('en-US'))+'</strong></span></button>'}).join('')+'</div><button class="go prev" aria-label="Sebelum">‹</button><button class="go next" aria-label="Seterusnya">›</button>';
 b.hidden=false;kacaOn=true;farmOn=true;const row=b.querySelector('.kcRow');row.scrollLeft=at;const by=d=>()=>{sfx('swipe');row.scrollBy({left:d*row.clientWidth*.6,behavior:'smooth'})};
 b.querySelector('.back').onclick=kacaShut;b.querySelector('.goods').onclick=()=>{sfx('tap');shopView()};if(b.querySelector('.ltd'))b.querySelector('.ltd').onclick=()=>{sfx('tap');supportView()};b.querySelector('.prev').onclick=by(-1);b.querySelector('.next').onclick=by(1);
 for(const e of b.querySelectorAll('[data-jar]'))e.onclick=()=>kacaAsk(+e.dataset.jar);
 kacaJars.length=0;b.querySelectorAll('canvas').forEach(c=>{const i=+c.parentNode.dataset.jar,im=new Image;im.src='fish/'+(list[i][0]+1)+'.webp';kacaJars.push({c,x:c.getContext('2d'),im,look:list[i][0],s:i*2.3})});
 kacaTell();clearInterval(kacaTimer);kacaTimer=setInterval(kacaTell,1000);{const run=++kacaRun;requestAnimationFrame(t=>kacaDraw(t,run))}
}
function kacaShut(){if(!kacaOn)return;kacaOn=false;farmOn=false;clearInterval(kacaTimer);kacaJars.length=0;$('kaca').hidden=true;$('kaca').innerHTML=''}
{const was=window.closeRack;window.closeRack=()=>{kacaShut();was()}}
{const was=openRack;openRack=()=>{kacaShut();was()}}
function kacaTell(){
 if(!kacaOn)return;if(kacaNow()!==kacaN&&!panel.open){kacaOpen();return kacaSay('Ikan baru dah sampai!')}
 const s=Math.max(0,Math.floor((kacaEnd(kacaN)-Date.now())/1000)),two=n=>String(n).padStart(2,'0'),b=$('kaca');b.querySelector('.kcTime').innerHTML='Ikan bertukar dalam <b>'+Math.floor(s/3600)+':'+two(Math.floor(s/60)%60)+':'+two(s%60)+'</b>';b.querySelector('.kcCoin b').textContent=user.coins.toLocaleString('en-US')
}
// Each fish hangs in its water, turns now and then, and its tail swings in thin upright strips; only the jars in sight are painted, thirty times a second.
let kacaLast=0,kacaRun=0;
function kacaDraw(now,run){
 if(!kacaOn||run!==kacaRun)return;requestAnimationFrame(t=>kacaDraw(t,run));if(now-kacaLast<32||document.hidden||panel.open)return;kacaLast=now;const t=now/1000,box=$('kaca').querySelector('.kcRow'),l=box.scrollLeft,w=box.clientWidth;
 for(const j of kacaJars){const p=j.c.parentNode;if(!j.im.complete||!j.im.naturalWidth||p.offsetLeft+p.offsetWidth<l||p.offsetLeft>l+w)continue;
  const x=j.x,W=360,H=300,iw=j.im.naturalWidth,ih=j.im.naturalHeight,z=Math.min(290/iw,215/ih),fw=iw*z,fh=ih*z,T=t*.5+j.s,turn=Math.sin(T*.55),face=clamp(turn*7,-1,1),N=44,left=bounds[j.look][4]; // left: the picture looks to the right
  x.clearRect(0,0,W,H);x.save();x.translate(W/2+Math.sin(T)*20,H/2+Math.sin(T*1.7)*9);x.rotate(Math.sin(T*1.3)*.035);x.scale(Math.abs(face)<.12?.12*(face<0?-1:1):face,1);
  for(let k=0;k<N;k++){const u=left?1-(k+.5)/N:(k+.5)/N,y=Math.sin(t*5.2+j.s-u*3.4)*fh*.05*u*u;x.drawImage(j.im,Math.floor(k*iw/N),0,Math.ceil(iw/N)+1,ih,-fw/2+k*fw/N,-fh/2+y,fw/N+.8,fh)}
  x.restore()}
}
function kacaAsk(i){
 const n=kacaN,[f,sex]=kacaShelf(n)[i],mine=kacaMine(n),cost=kacaCost(f),full=user.owned.length>=user.slots,have=user.owned.filter(id=>!growOf(id)&&designOf(id)===f);if(mine.got.includes(i))return kacaSay('Dah dibeli. Tunggu ikan seterusnya');sfx('tap');
 show(catalog[f],'<div class="kcAsk"><figure class="q'+rarity(f)+'"><img alt="" src="fish/'+(f+1)+'.webp"></figure><div><p><b class="r'+rarity(f)+'">'+types[f]+'</b> · '+sexIcon({sex})+' '+sex+'<br>Dah dewasa, boleh terus dibiak atau berlaga.</p>'+(kacaWish(f,sex)?'<p class="kcWish">Awak perlukan dia untuk <b>Buku Baka</b>!</p>':'')+'<p>'+(have.length?'Awak dah ada: '+[...new Set(have.map(id=>record(id).sex.toLowerCase()))].join(' dan ')+'.':'Awak belum ada ikan ni.')+'</p><button id="kcBuy" class="gold">'+(full?'Tambah tangki dahulu':user.coins<cost?'Syiling tak cukup':'Beli · '+cost.toLocaleString('en-US')+icon('coin'))+'</button><button id="kcNo">Tak jadi</button></div></div>');
 $('kcNo').onclick=()=>panel.close();$('kcBuy').disabled=!full&&user.coins<cost;
 $('kcBuy').onclick=()=>{
  if(full)return slots();if(kacaNow()!==n){panel.close();return}if(user.coins<cost||mine.got.includes(i))return;
  const gene=()=>clamp(Math.round(47+step(rarity(f))*5)+Math.floor(Math.random()*11),30,80);user.coins-=cost;mine.got.push(i);const id=adopt({look:f,sex,hpG:gene(),atkG:gene(),quiet:true});
  Object.assign(user.records[id],{food:95,health:100,joy:95});save();sfx('coin');panel.close();kacaOpen();kacaSay(catalog[f]+' dah masuk akuarium awak!')
 }
}
// Kedai is this shelf. The youngsters of shop.js are gone from it; its window keeps the supplies and opens over the jars (button Barang).
function kedaiGo(){kacaFree()&&user.tut>=DONE&&user.owned.length?kacaOpen():shopView()}
window.kacaDoor=()=>{if(!kacaFree()||user.tut<DONE)return;const fry=$('inside').querySelector('.fry');fry?.previousElementSibling?.remove();fry?.remove();if(kacaOn)return;const b=document.createElement('button');b.id='kcDoor';b.innerHTML='<span>'+kacaShelf().slice(1,5).map(([f])=>'<img alt="" src="thumb/'+(f+1)+'.webp">').join('')+'</span><b>Beli ikan</b><small>6 ikan dalam balang · bertukar setiap '+KACA_H+' jam</small>';b.onclick=kacaOpen;$('inside').querySelector('.purse').after(b)};
