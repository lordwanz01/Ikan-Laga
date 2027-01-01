// Joran Atuk for everybody: asks the server whether it is open, shows the way in, and fetches the game itself (pancing.js) only when somebody goes fishing.
let pesta=null;const PESTA_PRIZE=[3000,2000,1000];
const pestaLeft=()=>{const m=Math.max(0,((pesta?.end||0)-Date.now())/60000);return m>=2880?Math.floor(m/1440)+' hari':m>=60?Math.floor(m/60)+' jam':Math.ceil(m)+' minit'};
const pestaOpen=()=>!!pesta?.open&&pesta.end>Date.now();
async function pestaAsk(){if(!NET||!me)return null;try{const d=await call('kail_now');pesta={...d,end:Date.now()+(d.left||0)*1000};if(pesta.over)pestaEnd()}catch{}return pesta}
let pestaGot=null;
function pestaLoad(){return pestaGot??=window.kailOpen?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='pancing.js'+(document.querySelector('script[src^="pesta.js"]')?.src.match(/\?.*/)?.[0]||'');s.onload=ok;s.onerror=()=>{pestaGot=null;s.remove();no()};document.head.append(s)})}
async function pestaGo(){
 if(!pestaOpen()&&!window.kailOpen)return;if(user.trip.bucket.length)return tripMenu();sfx('tap');
 try{await pestaLoad();if(panel.open)panel.close();kailOpen()}catch{notify('Tak dapat buka. Semak internet dan cuba lagi.')}
}
// A heavy or rare catch goes to the board.
async function pestaCatch(fish,g,cm){try{const d=await call('kail_catch',{p_fish:fish,p_g:+g.toFixed(2),p_cm:+cm.toFixed(1)});if(d.closed&&pesta){pesta.open=false;pestaAsk()}if(d.no)kailNumber(fish,d.no);return d.n||0}catch{return 0}}
// After the end: what is left of its coins becomes ordinary coins, ten to one, and the first three get their prize. Once.
function pestaEnd(){
 const P=user.pancing;if(!P||P.paid||tripOn||arenaOn)return;P.paid=1;const n=pesta.mine?.n||0,prize=PESTA_PRIZE[n-1]||0,rest=Math.floor((P.coins||0)/10);P.place=n;user.coins+=prize+rest;save();sfx('found4');
 const kinds=Object.keys(P.fish).filter(i=>+i<KAIL).length;show('Joran Atuk tamat!','<div style="text-align:center"><img alt="" style="height:110px" src="pancing/'+(prize?['l_emas','l_perak','l_gangsa'][n-1]:'ikon2')+'.webp"><p>'+(n?'Awak di <b>tempat ke-'+n+'</b> dengan ikan '+(+pesta.mine.g).toFixed(2)+' g!':'Terima kasih sebab memancing!')+'<br>Album: <b>'+kinds+'/'+KAIL+'</b>'+(prize?'<br>Hadiah juara: <b>+'+prize.toLocaleString('en-US')+' syiling</b>':'')+(rest?'<br>Baki syiling pancing ditukar: <b>+'+rest.toLocaleString('en-US')+' syiling</b>':'')+'</p><p>Semua ikan pancing kekal milik awak.</p></div><button id="pestaOk" class="gold">Terima kasih!</button>');$('pestaOk').onclick=()=>panel.close()
}
{
 const was=window.onHello;window.onHello=()=>{was?.();pestaAsk()};
 const b=document.createElement('button');b.id='pesta';b.hidden=true;b.setAttribute('aria-label','Joran Atuk');b.innerHTML='<i></i><img alt="" src=""><small><span></span></small>';$('board').append(b);b.onclick=pestaGo;
 setInterval(()=>{
  const live=pestaOpen(),on=(live||!!window.kailOpen&&!pesta?.over&&me?.admin)&&user.tut>=9;$('board').classList.toggle('pestaOn',on);{const im=b.querySelector('img');if(on&&!im.getAttribute('src'))im.src='pancing/logo.webp'};b.hidden=!on;if(on){const e=b.querySelector('span'),s=live?'Tinggal '+pestaLeft():'Ujian OWNER';if(e.textContent!==s)e.textContent=s}
  // Told once, when nothing else is going on.
  if(live&&on&&!document.hidden&&!user.pestaTold&&!user.pancing&&giftSafe()&&!opening&&!knows()&&!thanks.length&&idle()&&!noName()){
   user.pestaTold=1;save();sfx('found4');show('Event baru! 🎣','<button id="kailDoor" style="height:min(40vmin,170px)">JORAN ATUK<small>3 tempat · '+KAIL+' ikan laga baru</small></button><p>Pancing bersama atuk, kumpul syiling, beli joran dan buka tempat baru. Lengkapkan semua '+KAIL+' ikan dan menang <b class="r3">IKAN GIANT misteri</b>! Tinggal <b>'+pestaLeft()+'</b>.</p><button id="pestaYes" class="gold">Jom memancing!</button><button id="pestaNo">Nanti</button>');
   $('kailDoor').onclick=$('pestaYes').onclick=pestaGo;$('pestaNo').onclick=()=>panel.close()}
 },1500);
 setInterval(()=>{if(!document.hidden&&me)pestaAsk()},300000)
}
