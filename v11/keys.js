// The game's own keyboard. When the game is drawn sideways on an upright phone (every iPhone with its rotation locked), the phone's keyboard
// would come up the wrong way round. This one lies the way the game does. Held truly sideways, the phone's own keyboard is used.
const KEYS={abc:['qwertyuiop','asdfghjkl','^zxcvbnm<'],num:['1234567890','@#&-+()/_','!?.,:;\'"<'],face:['😀','😂','😍','😎','😭','😡','👍','👏','🙏','💪','🔥','❤️','🎉','👋','🐟','🐍','🌾','💧','⭐','👑'].reduce((a,k,i)=>(a[i/10|0].push(k),a),[[],[]])};
const turned=()=>app.classList.contains('wide')&&innerHeight>innerWidth;
let keysOff=null;
function sideKeys(d,i,go){
 keysOff?.();if(!turned())return;
 const pad=document.createElement('section');pad.className='keys';let page='abc',up=!i.value,again=0;
 const put=k=>{const v=i.value+(up&&page==='abc'?k.toUpperCase():k);if(v.length<=(i.maxLength>0?i.maxLength:999)){i.value=v;sfx('step')}if(up){up=false;draw()}i.scrollLeft=1e6};
 const wipe=()=>{i.value=Array.from(i.value).slice(0,-1).join('');if(!i.value&&page==='abc'&&!up){up=true;draw()}};
 const key=(k,label=k,cls='')=>'<button type="button" data-k="'+esc(k)+'" class="'+cls+'">'+label+'</button>';
 function draw(){
  pad.innerHTML=KEYS[page].map(r=>'<div>'+[...r].map(k=>k==='^'?key('up','⇧',up?'on':'far'):k==='<'?key('wipe','⌫','far'):key(k,up&&page==='abc'?k.toUpperCase():esc(k))).join('')+'</div>').join('')
   +'<div>'+key(page==='abc'?'num':'abc',page==='abc'?'123':'ABC','far')+key('face','😀','far')+key(' ','jarak','space')+(page==='face'?key('wipe','⌫','far'):key('.'))+key('phone','Telefon','far')+key('go',go,'go')+'</div>'
 }
 const stop=()=>clearInterval(again);
 pad.onpointerdown=e=>{
  const b=e.target.closest('button');if(!b)return;e.preventDefault();const k=b.dataset.k;stop();
  if(k==='wipe'){wipe();again=setTimeout(()=>{again=setInterval(wipe,70)},380)}
  else if(k==='up'){up=!up;draw()}else if(k==='num'||k==='abc'||k==='face'){page=k;draw()}
  else if(k==='go'||k==='phone')return;
  else put(k)
 };
 // These two close the box, so they wait for the finger to lift: otherwise the same press reaches the button behind.
 pad.onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k==='go')d.querySelector('form').requestSubmit();else if(k==='phone'){off();i.focus()}};
 pad.onpointerup=pad.onpointercancel=pad.onpointerleave=stop;
 const turn=()=>{if(!turned()){off();i.focus()}};
 function off(){stop();pad.remove();d.classList.remove('side');i.readOnly=false;removeEventListener('resize',turn);d.removeEventListener('close',off);keysOff=null}
 keysOff=off;i.readOnly=true;i.blur();d.classList.add('side');draw();d.querySelector('form').append(pad);addEventListener('resize',turn);d.addEventListener('close',off)
}
// The two name boxes inside the panels go through the same box.
addEventListener('pointerdown',e=>{
 const i=e.target;if(!turned()||!i.matches?.('#petname,#nickname'))return;
 e.preventDefault();e.stopPropagation();typeBox(i.id==='petname'?'Nama ikan':'Nama awak',i.maxLength,v=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))},i.value,'Siap')
},true);
