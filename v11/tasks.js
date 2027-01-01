// Misi harian: three small jobs a day, one for care, one for fighting, one for the field, and a bonus for all three.
// The rest of the game calls did(kind, how many). user.tugas = {day, at, c: counts, got: what was taken}. Nothing counts during the tutorial.
const TASK_PRIZE=50,TASK_BONUS=150;
const tasks={ // what to do, how often, picture, where to go
 makan:['Beri 8 makanan',8,'rack/pelet.webp',()=>care()],
 tangkap:['Tangkap 10 makanan hidup',10,'farm/jentik.webp',()=>foodMenu()],
 laga:['Berlaga 2 kali',2,'laga/bite.webp',()=>lagaMenu()],
 menang:['Menang 1 laga',1,'laga/ult.webp',()=>lagaMenu()],
 cedok:['Sodok 8 kali di sawah',8,'rack/jaring.webp',()=>tripMenu()],
 ikan:['Dapat 2 ikan di sawah',2,'rack/jaring.webp',()=>tripMenu()],
 sampah:['Kutip 5 sampah di sawah',5,'rack/jaring.webp',()=>tripMenu()]
};
const taskSets=[['makan','tangkap'],['laga','menang'],['cedok','ikan','sampah']];
const midnight=()=>new Date().setHours(24,0,0,0);
// The day changes with the phone's date, but never backwards.
function todays(){
 let q=user.tugas;const now=Date.now();
 if(!q||!Array.isArray(q.k)||q.day!==today()&&now>(q.at||0)){
  const n=Math.floor((now-new Date().getTimezoneOffset()*6e4)/864e5),able=user.owned.some(id=>!growOf(id)||growOf(id).size>=MID);
  q=user.tugas={day:today(),at:now,k:taskSets.map((l,i)=>i===1&&!able?taskSets[0][(n+1)%2]:l[(i===1?n>>1:n+i)%l.length]),c:{},got:[]};
  if(q.k[0]===q.k[1])q.k[1]=taskSets[0].find(k=>k!==q.k[0])
 }
 // Until 1 January 2027 a full catch was not counted: what was caught today and is still in store counts after all.
 if(!q.heal&&q.k.includes('tangkap')){q.heal=1;const from=new Date().setHours(0,0,0,0);let n=0;for(const l of Object.values(user.live||{}))for(const [c,at] of l||[])if(at>=from)n+=c;q.c.tangkap=Math.max(q.c.tangkap||0,n)}
 q.at=Math.max(q.at||0,now);return q
}
const taskAt=(q,k)=>Math.min(tasks[k][1],q.c[k]||0),taskFull=(q,k)=>taskAt(q,k)>=tasks[k][1];
const bonusReady=q=>q.k.every((_,i)=>q.got.includes(i))&&!q.got.includes(3);
const taskWaits=()=>{if(learning()||!user.owned.length)return false;const q=todays();return bonusReady(q)||q.k.some((k,i)=>taskFull(q,k)&&!q.got.includes(i))};
let taskNews=[];
function did(k,n=1){
 if(learning()||!user.owned.length)return;const q=todays();if(!q.k.includes(k)||taskFull(q,k))return;
 q.c[k]=(q.c[k]||0)+n;if(taskFull(q,k)){taskNews.push(tasks[k][0]);save()}
}
setInterval(()=>{if(taskNews.length&&!document.hidden&&idle()){notify('Misi siap: '+taskNews.shift()+'! Ambil ganjaran di Misi');sfx('coin')}},900);
function taskBox(){
 const q=todays(),left=q.k.filter((_,i)=>!q.got.includes(i)).length;
 return '<section class="tasks"><h3>Misi hari ini<small>Tukar dalam '+spell(Math.max(0,midnight()-Date.now())/6e4)+'</small></h3><div>'+q.k.map((k,i)=>{
  const [text,n,pic]=tasks[k],v=taskAt(q,k),got=q.got.includes(i),full=v>=n;
  return '<article class="'+(got?'got':full?'full':'')+'"><img alt="" src="'+pic+'"><b>'+text+'</b><u class="meter"><i style="width:'+v/n*100+'%"></i></u><button data-task="'+i+'" class="'+(full&&!got?'gold':'')+'" '+(got?'disabled':'')+'>'+(got?'Siap ✓':full?'Ambil '+TASK_PRIZE+icon('coin'):v+' / '+n+' · Pergi')+'</button></article>'}).join('')
  +'</div><button id="taskBonus" class="'+(bonusReady(q)?'gold':'')+'" '+(bonusReady(q)?'':'disabled')+'>'+(q.got.includes(3)?'Semua misi hari ini siap ✓':bonusReady(q)?'Ambil bonus '+TASK_BONUS+icon('coin')+' + vitamin':'Bonus siap semua: '+TASK_BONUS+icon('coin')+' + vitamin · tinggal '+left)+'</button></section>'
}
function taskWire(){
 const redo=()=>{const y=panel.scrollTop;$('missions').click();panel.scrollTop=y};
 for(const b of $('inside').querySelectorAll('[data-task]'))b.onclick=()=>{
  const q=todays(),i=+b.dataset.task,k=q.k[i];if(!k||q.got.includes(i))return redo();if(!taskFull(q,k))return tasks[k][3]();
  q.got.push(i);user.coins+=TASK_PRIZE;save();sfx('coin');redo()
 };
 if($('taskBonus'))$('taskBonus').onclick=()=>{const q=todays();if(!bonusReady(q))return;q.got.push(3);user.coins+=TASK_BONUS;user.items.vitamin++;save();sfx('found3');notify('Semua misi siap! +'+TASK_BONUS+' syiling dan 1 vitamin');redo()}
}
// The next job of the day for the main menu, or nothing.
function nextTask(){
 if(learning()||!user.owned.length)return null;const q=todays(),i=q.k.findIndex((k,i)=>!taskFull(q,k)&&!q.got.includes(i)&&!(tasks[k][2]==='rack/jaring.webp'&&(nets()<1||user.owned.length>=user.slots)));
 if(i<0)return null;const k=q.k[i];return ['Misi: '+tasks[k][0]+(taskAt(q,k)?' ('+taskAt(q,k)+'/'+tasks[k][1]+')':''),tasks[k][3]]
}
