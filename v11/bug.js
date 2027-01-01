// Lapor masalah: players tell the owner what went wrong (server/bugs.sql). The phone, the game's version and the last errors go along.
const bugKinds=['Game hang atau lag','Ikan atau syiling hilang','Hadiah atau bayaran','Tak boleh login','Gambar atau butang rosak','Cadangan'];
const bugInfo=()=>[(document.querySelector('script[src*="bug.js"]')?.src.split('v=')[1]||'?'),innerWidth+'x'+innerHeight,inApp()?'app':'web','ikan '+user.owned.length,'syiling '+user.coins,navigator.userAgent.slice(0,180),...(window.oops||[])].join(' | ').slice(0,600);
async function bugView(){
 if(!NET)return notify('Buka game dari link sebenar untuk lapor');
 show('Lapor masalah','<p>Pilih masalah, lepas tu tulis apa yang berlaku. Model telefon dan versi game dihantar sekali.</p><div class="quick bugs">'+bugKinds.map((k,i)=>'<button data-bug="'+i+'">'+k+'</button>').join('')+'</div><div id="bugMine"></div>');
 for(const b of $('inside').querySelectorAll('[data-bug]'))b.onclick=()=>{const k=bugKinds[+b.dataset.bug],write=()=>typeBox(k,300,async v=>{const d=await ask('bug',{p_kind:k,p_body:v,p_info:bugInfo()});if(!d)return false;sfx('coin');notify('Laporan dihantar. Terima kasih!');if(panel.open&&$('bugMine'))bugMine();return true});if(k==='Tak boleh login'&&!me)loginHelp(write);else write()};
 bugMine()
}
async function bugMine(){
 if(!me)return;const d=await call('bug_mine').catch(()=>null);if(!d?.rows.length||!$('bugMine'))return;
 $('bugMine').innerHTML='<h3>Laporan saya</h3>'+d.rows.map(r=>'<div class="case"><span><b>'+esc(r.kind)+'</b> · '+(r.done?'Selesai':'Sedang disemak')+'<br>'+esc(r.body)+(r.answer?'<br><b class="r1">Owner: '+esc(r.answer)+'</b>':'')+'</span></div>').join('')
}
{const was=$('settings').onclick;$('settings').onclick=()=>{was();const b=document.createElement('button');b.id='bugOpen';b.className='gold';b.textContent='Lapor masalah';b.onclick=bugView;$('inside').prepend(b)}}
