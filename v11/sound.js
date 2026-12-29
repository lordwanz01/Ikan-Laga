// All sounds are made here with Web Audio, so there are no audio files to load.
let audio=null,master=null,noise=null,soundOn=true,buzzOn=true;
try{soundOn=localStorage.getItem('ikan-laga-sound')!=='off';buzzOn=localStorage.getItem('ikan-laga-buzz')!=='off'}catch{}
function wakeAudio(){
 if(!soundOn)return;
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 if(!audio){
  audio=new A;master=audio.createGain();master.gain.value=.55;
  const limit=audio.createDynamicsCompressor();master.connect(limit);limit.connect(audio.destination);
  noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
  const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // Quiet running water behind everything.
  const s=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain();
  s.buffer=noise;s.loop=true;f.type='lowpass';f.frequency.value=330;v.gain.value=.045;lfo.frequency.value=.13;depth.gain.value=.018;
  lfo.connect(depth);depth.connect(v.gain);s.connect(f);f.connect(v);v.connect(master);s.start();lfo.start()
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
}
function tone(from,to,len,vol,type='sine',wait=0){
 const n=audio.currentTime+wait,o=audio.createOscillator(),v=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(from,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+len);
 v.gain.setValueAtTime(.0001,n);v.gain.exponentialRampToValueAtTime(vol,n+.012);v.gain.exponentialRampToValueAtTime(.0001,n+len);
 o.connect(v);v.connect(master);o.start(n);o.stop(n+len+.03)
}
function hiss(from,to,len,vol,wait=0,q=.8){
 const n=audio.currentTime+wait,s=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
 s.buffer=noise;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(from,n);f.frequency.exponentialRampToValueAtTime(to,n+len);
 v.gain.setValueAtTime(.0001,n);v.gain.exponentialRampToValueAtTime(vol,n+.015);v.gain.exponentialRampToValueAtTime(.0001,n+len);
 s.connect(f);f.connect(v);v.connect(master);s.start(n,Math.random());s.stop(n+len+.03)
}
function slosh(len,vol,top){
 const n=audio.currentTime,s=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain(),k=.88+Math.random()*.24;
 s.buffer=noise;s.playbackRate.value=.7*k;f.type='lowpass';f.Q.value=.4;f.frequency.setValueAtTime(top*.45*k,n);f.frequency.linearRampToValueAtTime(top*1.35*k,n+len*.42);f.frequency.linearRampToValueAtTime(top*.4*k,n+len);
 v.gain.setValueAtTime(0,n);v.gain.linearRampToValueAtTime(vol*k,n+len*.4);v.gain.linearRampToValueAtTime(vol*.35,n+len*.7);v.gain.linearRampToValueAtTime(0,n+len);
 s.connect(f);f.connect(v);v.connect(master);s.start(n,Math.random()*1.2);s.stop(n+len+.05);
 if(top<1500)for(let i=0;i<2;i++){const p=300+Math.random()*260;tone(p,p*1.35,.07,vol*.09,'sine',len*(.55+Math.random()*.5))}
}
// Rain over everything, while a wet trip lasts.
let rainBus=null;
function rainSound(kind){
 if(rainBus){const b=rainBus;rainBus=null;try{b.v.gain.setTargetAtTime(0,audio.currentTime,.3);b.s.stop(audio.currentTime+1.5)}catch{}}
 if(!audio||!soundOn||kind!=='hujan'&&kind!=='ribut')return;
 const s=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();s.buffer=noise;s.loop=true;f.type='highpass';f.frequency.value=1100;v.gain.setValueAtTime(0,audio.currentTime);v.gain.setTargetAtTime(kind==='ribut'?.1:.06,audio.currentTime,.8);s.connect(f);f.connect(v);v.connect(master);s.start();rainBus={s,v}
}
const chord=(notes,gap,len,vol,type)=>notes.forEach((f,i)=>tone(f,f,len,vol,type,i*gap));
const sounds={
 tap:()=>tone(520,340,.06,.09),
 coin:()=>chord([988,1319],.07,.16,.12,'triangle'),
 scoop:()=>{hiss(500,1900,.32,.45);tone(170,60,.26,.3);hiss(2400,900,.7,.16,.42);for(let i=0;i<7;i++)tone(900+Math.random()*900,600,.05,.035,'sine',.6+Math.random()*.7)},
 lift:()=>{hiss(1800,500,.5,.28);for(let i=0;i<5;i++)tone(700+Math.random()*700,500,.07,.06,'sine',.1+i*.07)},
 miss:()=>tone(240,120,.28,.2,'triangle'),
 alert:()=>tone(880,1180,.09,.12,'triangle'),
 flee:()=>hiss(900,2600,.24,.2),
 found0:()=>chord([523,659],.1,.3,.13,'triangle'),
 found5:()=>chord([523,659],.1,.3,.13,'triangle'),
 found1:()=>chord([523,659,784],.1,.34,.14,'triangle'),
 found2:()=>chord([523,659,784,1047],.1,.45,.15,'triangle'),
 found3:()=>{chord([523,659,784,1047,1319,1568],.1,.7,.15,'triangle');hiss(3000,7000,1.1,.05,.3)},
 found4:()=>{chord([392,523,659,784,1047,1319,1568,2093],.1,.9,.16,'triangle');hiss(2500,8000,1.5,.07,.3);tone(70,45,1,.4)},
 frog:()=>{const f=95+Math.random()*50,n=2+Math.floor(Math.random()*3),v=.018+Math.random()*.03;for(let i=0;i<n;i++){tone(f*1.25,f,.13,v,'sawtooth',i*.21);tone(f*2.6,f*2.1,.11,v*.6,'square',i*.21)}},
 cricket:()=>{const f=3900+Math.random()*900,v=.006+Math.random()*.01;for(let i=0;i<9;i++)tone(f,f,.035,v,'sine',i*.062)},
 // Wading: a slow, low push of water that swells and fades, then a few soft drips. No sharp start.
 step:()=>slosh(.5,.13,800),
 splash:()=>slosh(.42,.19,1050),
 wade:()=>slosh(.85,.2,850),
 wadeFast:()=>slosh(.6,.28,1150),
 rustle:()=>slosh(.35,.022,2600),
 snake:()=>{hiss(5200,4300,.95,.07);hiss(7000,6000,.8,.035,.1)},
 plop:()=>tone(780+Math.random()*200,380,.07,.09),
 gulp:()=>{tone(300,120,.09,.3);tone(620,900,.05,.06,'sine',.05)},
 no:()=>tone(150,120,.12,.16,'triangle'),
 beware:()=>{hiss(5600,4300,.7,.12);tone(520,520,.09,.16,'square');tone(520,520,.09,.16,'square',.17)},
 danger:()=>{tone(70,52,1.3,.34,'triangle');hiss(5000,4000,1.2,.1,.15)},
 bitten:()=>{slosh(.4,.35,1200);tone(105,48,.3,.32,'sine',.06)},
 stare:()=>tone(196,185,.32,.13,'triangle'),
 thunder:()=>{slosh(2.4,.55,260);tone(62,34,1.8,.3,'triangle',.05);slosh(1.2,.25,700)},
 leech:()=>slosh(.3,.22,900),
 leechOff:()=>{slosh(.2,.3,1400);tone(260,620,.09,.16,'sine',.1)},
 eel:()=>slosh(.18,.32,1450),
 swipe:()=>hiss(1500,3200,.14,.17),
 pop:()=>{for(let i=0;i<3;i++)tone(420+i*130,760+i*130,.06,.07,'sine',i*.07)},
 sign1:()=>chord([587,880],.12,.35,.13,'triangle'),
 sign2:()=>chord([659,988,1319],.11,.5,.15,'triangle'),
 sign3:()=>{chord([440,587,880,1175],.1,.6,.17,'triangle');tone(60,40,.9,.45)},
 warn:()=>tone(620,620,.08,.13,'square'),
 warnBig:()=>chord([330,330],.12,.1,.16,'square'),
 dash:()=>hiss(400,1500,.16,.2),
 hit:()=>{tone(190,60,.16,.4);hiss(900,300,.12,.3)},
 hitBig:()=>{tone(130,38,.32,.55);hiss(700,160,.26,.45)},
 block:()=>chord([300,240],.03,.12,.17,'square'),
 dodge:()=>{hiss(1500,3200,.2,.18);tone(660,990,.14,.12,'triangle')},
 full:()=>{tone(620,930,.16,.14);setTimeout(()=>tone(930,1240,.22,.14),120)},ult:()=>{tone(90,520,.8,.2,'sawtooth');tone(180,1040,.8,.1)},
 flare:()=>tone(150,330,.6,.17,'sawtooth'),
 rage:()=>tone(90,210,.55,.28,'sawtooth'),
 win:()=>chord([523,659,784,1047],.13,.5,.17,'triangle'),
 lose:()=>chord([392,330,262],.18,.45,.15,'triangle')
};
const buzzes={danger:40,bitten:70,stare:[60,40,60],beware:[30,50,30],leech:30,eel:18,sign2:[30,50,30],sign3:[90,60,90,60,180],found4:[60,40,60,40,60,40,200],swipe:8,scoop:18,found2:[25,40,25],found3:[30,40,30,40,90],hit:25,hitBig:70,win:[30,50,30,50,80],lose:120,dodge:12,rage:40};
function sfx(name){
 if(buzzOn&&buzzes[name]&&navigator.vibrate){try{navigator.vibrate(buzzes[name])}catch{}}
 if(!soundOn||!audio||audio.state!=='running')return;
 try{sounds[name]()}catch{}
}
// Browsers only allow sound after a touch, so every touch makes sure it is awake.
addEventListener('pointerdown',wakeAudio,true);addEventListener('keydown',wakeAudio,true);
addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!b.closest('#moves')&&b.id!=='scoop')sfx('tap')},true);
document.addEventListener('visibilitychange',()=>{if(!audio)return;document.hidden?audio.suspend().catch(()=>{}):wakeAudio()});
function soundSettings(){
 const box=document.createElement('div');
 const row=(on,label,flip)=>{const b=document.createElement('button'),name=()=>{b.innerHTML=icon(label==='Bunyi'?'sound':'buzz')+label;b.className='switch'+(on()?'':' off');b.setAttribute('aria-pressed',on())};name();b.onclick=()=>{flip();name()};box.append(b)};
 row(()=>soundOn,'Bunyi',()=>{soundOn=!soundOn;try{localStorage.setItem('ikan-laga-sound',soundOn?'on':'off')}catch{}soundOn?wakeAudio():audio?.suspend().catch(()=>{})});
 row(()=>buzzOn,'Getaran',()=>{buzzOn=!buzzOn;try{localStorage.setItem('ikan-laga-buzz',buzzOn?'on':'off')}catch{}if(buzzOn)sfx('hit')});
 $('inside').append(box)
}
