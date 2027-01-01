// Kembali on every window: one button that always stays in sight, bottom right, next to the thumb. And the check that this page is the newest version.
const MYVER=+(document.currentScript?.src.match(/v=(\d+)/)?.[1]||0);
{
 // The way back is the window this one was opened from, when it can be opened again by itself; otherwise the main screen.
 const doors={'Koleksi':()=>$('album').click(),'Kedai':()=>shopView(),'Beg Barang':()=>inventory(),'Eksplorasi':()=>tripMenu(),'Pembiakan':()=>breedMenu(),'Penjagaan':()=>care(),'Misi & Ganjaran':()=>$('missions').click(),'Chat global':()=>chatView(),'Buku Sawah':()=>hartaBook(),'Sokong Ikan Laga':()=>supportView(),'Dinding Penyokong':()=>wallView(),'Laga Ikan':()=>lagaMenu(),'Tetapan':()=>$('settings').click(),'Tangki ikan':()=>slots()};
 let trail=[],seen='';const name=()=>$('heading').textContent.split(' · ')[0];
 const bar=document.createElement('div');bar.id='balik';bar.hidden=true;bar.innerHTML='<button aria-label="Kembali"></button>';panel.append(bar);
 // A window's own Kembali keeps its work and moves into this button.
 const own=()=>[...$('inside').querySelectorAll('button')].filter(b=>b.textContent.trim()==='Kembali').pop();
 const ask3=()=>[...$('inside').querySelectorAll('button')].some(b=>/^(Batal|Nanti|Tak jadi|Terima kasih!?|Tutup)$/.test(b.textContent.trim()));
 const tidy=()=>{
  if(!panel.open)return;const k=name();
  if(k!==seen){seen=k;const i=trail.lastIndexOf(k);if(i<0)trail.push(k);else trail.length=i+1}
  const o=own(),off=user.tut<9||panel.classList.contains('must')||!o&&ask3();
  if(o)o.hidden=!off;if(bar.hidden!==off)bar.hidden=off
 };
 bar.firstChild.onclick=()=>{
  sfx('tap');const o=own();if(o)return o.click();
  trail.pop();while(trail.length){const d=doors[trail[trail.length-1]];if(d)return d();trail.pop()}
  panel.close()
 };
 new MutationObserver(tidy).observe($('inside'),{childList:true});
 new MutationObserver(tidy).observe($('heading'),{childList:true});
 new MutationObserver(tidy).observe(panel,{attributes:true,attributeFilter:['open','class']});
 panel.addEventListener('close',()=>{if(!panel.open){trail=[];seen=''}});
}
{
 // A phone may bring back the page it had days ago instead of asking for a new one: old buttons, old chat. Ask which version is out, and start afresh when nothing is lost by it.
 let asked=0;const calm=()=>opening&&!location.search.includes('code=')&&!cloud.startsWith('Menyambung')||idle()&&user.tut>=9;
 async function newest(){
  if(!MYVER||!NET||document.hidden||Date.now()-asked<120000)return;asked=Date.now();
  try{
   const t=await (await fetch('/?versi='+Math.floor(Date.now()/60000),{cache:'no-store'})).text(),v=+(t.match(/balik\.js\?v=(\d+)/)?.[1]||0);if(!(v>MYVER))return;
   let was=0;try{was=+sessionStorage.getItem('naik')||0}catch{}if(was>=v)return;
   const go=setInterval(()=>{if(document.hidden||!calm())return;clearInterval(go);try{sessionStorage.setItem('naik',v)}catch{return}if(!window.saveOff)save();location.reload()},1000)
  }catch{asked=Date.now()-100000}
 }
 window.newest=newest;setTimeout(newest,2500);setInterval(newest,600000);document.addEventListener('visibilitychange',newest);addEventListener('pageshow',e=>{if(e.persisted)newest()});
}
