const app=document.querySelector('main');
const labels=['Penjagaan Ikan','Pembiakan','Jual Beli','Pertandingan Kecantikan','Akuarium & Ladang','Misi & Ganjaran','Eksplorasi','Laga Ikan'];
const previews=['Beri makan dan periksa kesihatan ikan.','Pilih pasangan dan besarkan anak ikan.','','Hantar ikan ke pertandingan kecantikan.','','','Terokai sungai dan paya Malaysia.','Pilih ikan untuk berlawan secara simulasi.'];
const wideScreen=()=>innerWidth>innerHeight;
async function immersive(){
 try{
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  if(screen.orientation?.lock)await screen.orientation.lock('landscape')
 }catch{}
}
$('full').onclick=async()=>{
 if(document.fullscreenElement){try{await document.exitFullscreen()}catch{}return}
 await immersive();
 if(!document.fullscreenElement)show('Skrin penuh','<p>Paparan ini tidak menyokong skrin penuh. Buka pautan game dalam Chrome dan putar telefon untuk lebih ruang.</p>')
};
function updateHeader(){
 refreshPet();
 $('nick').textContent=user.name;
 $('rank').textContent='Lv. '+(1+Math.floor(xp()/100));
 $('progress').style.width=xp()%100+'%';$('xp').title=xp()%100+' / 100 XP';$('portrait').style.backgroundImage='url('+thumbImg(user.owned.length?user.fish:BABY)+'),radial-gradient(#156164,#001419)';
 $('balance').textContent=user.coins.toLocaleString('en-US')
}
function mainMenu(load=true){
 if(panel.open)panel.close();
 app.classList.add('wide');
 $('turn').hidden=true;$('hub').hidden=false;$('returnHub').hidden=true;
 app.classList.add("live");stop=false;updateHeader();resize();if(load)choose(user.owned.length?user.fish:requested)
}
function enterTank(load=true){
 app.classList.remove("live");stop=false;wReset();
 if(panel.open)panel.close();
 $('hub').hidden=true;$('returnHub').hidden=false;
 resize();mode(false);syncLobby();
 if(load&&active<0)choose(user.fish)
}
function startGame(){
 if(!opening)return;
 opening=false;app.classList.remove('opening');t=last=0;
 if(wideScreen()){mainMenu();immersive()}else $('turn').hidden=false
}
$('play').onclick=startGame;
$('land').onclick=async()=>{
 mainMenu();
 try{
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  if(!wideScreen()&&screen.orientation?.lock)await screen.orientation.lock('landscape')
 }catch{/* The rotated layout remains available without orientation lock. */}
};
window.addEventListener('resize',()=>{
 if(!opening&&!$('turn').hidden&&wideScreen())mainMenu()
});
$('returnHub').onclick=mainMenu;
$('account').onclick=()=>$('profile').click();
$('balance').onclick=()=>list(true);
$('prefs').onclick=()=>{
 $('settings').click();
 const back=document.createElement('button');back.innerHTML=icon('house')+'Skrin mula';back.onclick=()=>location.reload();$('inside').append(back);window.ownerButtons?.()
};
user.slots=Math.max(3,user.slots||0,user.owned.length);
const MAX_SLOTS=200;
user.records??={};user.items??={food:10,medicine:3,toy:5};user.items.vitamin??=1;
// Chosen by the owner, one letter for each fish. The only Mythic is in the limited pack for now, so no red bubble opens in the swamps.
const types='LLCUEERREURUUUCCCRRRUCREURULEEEECRURCRURRRUUEUUURCUERRERREERCRRREEEEUURRRRUEEREERERRRURURUERCELMRUECURURULUUEEUCCCUUUUUUURU'.split('').map(k=>({C:'Common',U:'Uncommon',R:'Rare',E:'Epic',L:'Legendary',M:'Mythic'})[k]);
// Numbers in saves, styles, sounds and on the server follow this list, so Uncommon came last. step() puts it between Common and Rare.
const ranks=['Common','Rare','Epic','Legendary','Mythic','Uncommon'],step=r=>r===5?.5:r;
// Shop price by rarity. Selling always pays less than buying. Mythic and swampFish only live in the swamps; limitedFish only come from gacha.js.
const limitedFish=new Set([17,31,94,95,114]),swampFish=new Set([96,98,100,101,104,105,106,108,115,116,118,119,121,122]),wildOnly=id=>types[id]==='Mythic'||swampFish.has(id);
const fishPrice=id=>id===BABY?FRY_PRICE:({Common:500,Uncommon:650,Rare:800,Epic:1500,Legendary:3000})[types[id]];
function record(id){
 return user.records[id]??={nickname:'',sex:Math.random()<.5?'Jantan':'Betina',born:Date.now(),last:Date.now(),food:65,health:90,joy:75,weight:1+Math.random()*1.6,length:3+Math.random()*1.7,wins:0}
}
user.owned=user.owned.filter(id=>id>=0&&id<catalog.length||id>=BRED&&user.records[id]);
if(user.owned.length&&!user.owned.includes(user.fish))user.fish=user.owned[0];
user.owned.forEach(record);
// Rarities changed on 27 December 2026. Fish bought before that keep the strength they had.
if(!user.rv){for(const id of user.owned){const r=user.records[id];if(id<BRED&&id!==BABY&&r.hpG==null)r.hpG=r.atkG=50+5*'CRELM'.indexOf('ERRERCRCERRCCERLREELCCECCECCRMRLRCCCRCRCCCCRCCCCCCRERRCRCRCCERCCRRRRLCEECEEEEERRLLERRCCCLELCRMMELEMRLLEEMLLELERRMEELMELLELM'[id])}user.rv=1}
// Fish 50 used to be Legendary. Players who had one keep its strength.
if(user.records[BABY]&&user.records[BABY].hpG==null)user.records[BABY].hpG=user.records[BABY].atkG=65;
function refreshPet(){
 const owned=user.owned.length,id=owned?user.fish:requested;
 $('pet').textContent=owned?fishName(id):'Ambil ikan pertama';
 $('older').disabled=$('newer').disabled=owned===1;
 $('older').hidden=$('newer').hidden=owned<2;
}
function wReset(){if($('pause').getAttribute('aria-pressed')==='true')$('pause').click()}
function drawLive(now){
 t+=Math.min(.06,(now-last)/1000);last=now;
 g.clearRect(0,0,w,h);
 for(const [u,v,r] of particles){
  const x=w*u+6*sin(t+v*33),y=h*((v+1-t*(.016+.027*r)%1)%1);
  g.beginPath();g.arc(x,y,r>.9?h*.006:r*.9,0,2*PI);
  if(r>.9){g.strokeStyle='#d3ffff65';g.stroke();g.fillStyle='#edffffa1';g.fillRect(x-1,y-1,1,1)}
  else{g.fillStyle='#ddffff48';g.fill()}
 }
 if(active!==requested)return;
 pose();
 const size=Math.min(w*.43,h*.69,h*.56*bounds[picOf(active)][2]/bounds[picOf(active)][3])*sizeOf(active);
 const side=size/.84;
 g.save();g.translate(w*(.5+.033*sin(t*.48)),h*(.44+.018*sin(t*.94)));g.rotate(tilt);
 g.shadowColor='#00171b77';g.shadowBlur=11;g.shadowOffsetY=6;g.drawImage(layer,-side/2,-side/2,side,side);g.restore()
}
function cycle(delta){
 const ids=user.owned,n=ids.length;
 if(!n){choose(requested+delta);refreshPet();return}
 if(n>1)viewFish(ids[(ids.indexOf(user.fish)+delta+n)%n])
}
$('older').onclick=()=>cycle(-1);$('newer').onclick=()=>cycle(1);
$('pet').onclick=()=>user.owned.length?care():confirmFish(requested);
$('album').onclick=()=>list(false);
$('look').onclick=()=>enterTank();
function slots(){
 show('Akuarium & Ladang',purse()+'<div class="hero">'+icon('tank')+'<div><h3>'+user.owned.length+' / '+user.slots+' slot</h3><div class="meter"><i style="width:'+100*user.owned.length/user.slots+'%"></i></div><p>Tiga slot pertama percuma. Setiap ikan guna satu slot.</p></div></div><button id="upgrade" class="gold">Tambah 1 slot · 250'+icon('coin')+'</button><button id="inspect">Lihat akuarium</button><button id="mine">Koleksi</button>');
 $('upgrade').disabled=user.slots>=MAX_SLOTS||user.coins<250;
 if(user.slots>=MAX_SLOTS)$('upgrade').textContent='Slot maksimum';
 $('upgrade').onclick=()=>{if(user.coins<250||user.slots>=MAX_SLOTS)return;user.slots++;user.coins-=250;save();slots()};
 $('inspect').onclick=()=>enterTank();$('mine').onclick=()=>list(false)
}
const supplies=[['food','Pelet (bungkus 5 biji)',5,20],['medicine','Ubat',2,40],['toy','Mainan',3,15],['vitamin','Vitamin',1,150]];
function inventory(){
 const goods=[['bowl','Pelet','Makanan asas, 5 biji sebungkus'],['medicine','Ubat','Kesihatan +25%'],['mirror','Cermin','Gembira +25%'],['vitamin','Vitamin','Anak ikan membesar +25%']];
 show('Inventori',purse()+'<div class="shelf">'+supplies.map(([key,,n,price],i)=>'<article>'+icon(goods[i][0])+'<b>'+goods[i][1]+'</b><u>'+user.items[key]+'</u><small>'+goods[i][2]+'</small><button id="buy'+key+'">+'+n+' · '+price+icon('coin')+'</button></article>').join('')+'<article>'+icon('gift')+'<b>Harian</b><small>Bekalan percuma dan 100 syiling</small><button id="free" class="gold">Ambil</button></article></div>');
 for(const [key,,n,price] of supplies){
  const btn=$('buy'+key);btn.disabled=user.coins<price;
  btn.onclick=()=>{if(user.coins<price)return;user.items[key]+=n;user.coins-=price;save();inventory()}
 }
 const day=new Date().toDateString();
 $('free').disabled=user.day===day;
 $('free').onclick=()=>{if(user.day===day)return;user.day=day;user.coins+=100;for(const [k,,n] of supplies)user.items[k]+=n;save();inventory()}
}
$('bag').onclick=inventory;
function decay(r){
 const hours=Math.max(0,Math.floor((Date.now()-r.last)/3600000));
 if(hours){if(!r.grow)r.food=Math.max(0,r.food-hours*4);r.joy=Math.max(0,r.joy-hours*2);for(const k of ['shine','vigor','ripe'])if(r[k])r[k]=Math.max(0,r[k]-hours*2);r.health=Math.max(15,r.health-Math.max(0,hours-2)*(r.food<25&&!r.grow?2:0));r.last+=hours*3600000;save()}
}
const bredValue=x=>Math.max(15,50+(strength(x)-50)*4+step(ranks.indexOf(types[x.look]))*15);
const fishValue=id=>Math.round((id<BRED?200+step(rarity(id))*70:bredValue(record(id)))*record(id).health/100);
function sell(id){
 const price=fishValue(id);
 show('Jual '+fishName(id)+'?','<p>Awak akan dapat '+price+' syiling. Rekod ikan ini akan dipadam dan tidak boleh dikembalikan.</p><button id="sellYes">Jual · '+price+' syiling</button><button id="sellNo">Batal</button>');
 $('sellNo').onclick=care;
 $('sellYes').onclick=()=>{
  if(user.owned.length<2||!user.owned.includes(id))return;
  user.owned=user.owned.filter(n=>n!==id);user.coins+=price;delete user.records[id];
  viewFish(user.owned[0]);notify('Ikan dijual　+'+price+' syiling')
 }
}
function care(){
 if(!user.owned.length)return confirmFish(requested);
 const id=user.fish,r=record(id),now=Date.now(),age=Math.max(0,Math.floor((now-r.born)/86400000));
 decay(r);growTime(r);if(r.grow&&r.grow.size>=100&&r.grow.hue>=100)return grownNow(id);
 const older=Math.min(age,60);
 const g=growOf(id),big=sizeOf(id),bars=[['bowl','Kenyang',r.food],['health','Kesihatan',r.health],['joy','Gembira',r.joy],...g?[['vigor','Membesar',g.size],['shine','Warna badan',g.hue]]:[['shine','Warna',r.shine||0],['vigor','Tenaga laga',r.vigor||0],['ripe','Sedia biak',r.ripe||0]]];
 const data=[['Umur',age+' hari'],['Kekuatan',strength(genes(id))],r.wild?['Asal',r.wild]:['Generasi',genes(id).gen],['Berat',((r.weight+older*.018)*big**2).toFixed(2)+' g'],['Panjang',((r.length+older*.03)*big).toFixed(1)+' cm'],['Menang laga',r.wins],['Piala',(r.medals||[]).reduce((a,b)=>a+b,0)],['Nilai jual',fishValue(id)+' syiling']];
 show('Penjagaan','<div class="keeper"><figure class="q'+rarity(id)+'"><img alt="" style="transform:scale('+big+')" src="'+fishImg(id)+'"><figcaption>'+sexIcon(r)+'<b>'+esc(fishName(id))+'</b><em class="r'+rarity(id)+'">'+(g?growStage(id):types[designOf(id)])+'</em></figcaption></figure><div class="bars">'+bars.map(([i,n,v])=>'<div data-bar="'+n+'">'+icon(i)+'<span>'+n+'<b>'+Math.round(v)+'%</b><u class="meter"><i style="width:'+v+'%"></i></u></span></div>').join('')+'</div></div><div class="acts"><button id="feed" class="gold">'+icon('bowl')+'Beri makan</button><button id="wildFood">Makanan hidup</button><button id="heal"></button><button id="playpet"></button></div>'+(g?'<div class="growtip"><button id="vitamin" class="gold">'+icon('vitamin')+'Vitamin · '+user.items.vitamin+'</button><p id="growNote">'+growNote(id)+'</p></div>':'')+'<div class="care">'+data.map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div><input type="text" id="petname" placeholder="Nama ikan" maxlength="20" aria-label="Nama ikan"><button id="rename">Simpan nama</button><button id="stock">Inventori</button>'+(user.owned.length>1?'<button id="sellFish">Jual ikan</button>':''));
 if(user.owned.length>1)$('sellFish').onclick=()=>sell(id);
 $('petname').value=fishName(id);$('rename').onclick=()=>{const name=$('petname').value.trim().slice(0,20);r.nickname=name===plainName(id)?'':name;save();panel.close()};
 $('stock').onclick=inventory;if(g)$('vitamin').onclick=()=>user.items.vitamin?useVitamin(id):inventory();
 $('feed').onclick=feedRoom;$('wildFood').onclick=foodMenu;
 for(const [btn,key,stat,label] of [['heal','medicine','health','Rawat'],['playpet','toy','joy','Cermin']]){
  $(btn).innerHTML=icon(key==='toy'?'mirror':'medicine')+label+' · '+user.items[key];$(btn).disabled=!user.items[key]||r[stat]>=100;
  $(btn).onclick=()=>{if(!user.items[key]||r[stat]>=100)return;user.items[key]--;r[stat]=Math.min(100,r[stat]+25);save();care()}
 }
}
const shortcuts=[care,()=>breedMenu(),()=>list(true),()=>showMenu(),slots,()=>$('missions').click(),()=>tripMenu(),()=>arenaMenu()];
const coords=[[99,204],[97,369],[97,545],[99,716],[1574,204],[1575,373],[1574,548],[1574,716]];
[0,1,2,4,3,5,6,7].forEach((i,k)=>{
 const b=document.createElement('button'),title=labels[i],ic=document.createElement('i'),[x,y]=coords[k];
 b.style[k<4?'left':'right']='.4%';b.style.top=(14.5+(k%4)*20.4)+'%';
 ic.style.setProperty('--size','1520% 855.45%');ic.style.setProperty('--pos',100*(x-55)/1562+'% '+100*(y-55)/831+'%');
 b.append(ic,title);b.onclick=shortcuts[i]||(()=>show(title,'<em>Dalam pembangunan</em><p>'+previews[i]+'</p>'));$('tiles').append(b)
});
save()
