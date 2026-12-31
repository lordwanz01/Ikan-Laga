// Pesta Memancing: a week of fishing with a bamboo rod from a kampung jetty. A trial: only loaded for the owner (owner.js), records stay on this phone.
// Three steps, by one finger: hold and let go to cast, touch GOYANG so that a fish comes sooner, then hold and let go to keep the fish inside the bar.
// Rules first (newKail, kailStep, press, release), then drawing. All positions are parts of the height H of the screen.
const kailRank=['Common','Uncommon','Rare','Epic','Legendary','Mythic'],kailInk=['#e9f1ec','#7fe08d','#5cb8ff','#c98bff','#ffd24a','#ff5a4a'];
// name, rank, lightest kg, heaviest kg, cm of the lightest, cm of the heaviest, points, colours of the stand-in picture, what the old man says
const kailFish=[
 ['Puyu',0,.05,.35,9,24,2,'#6d7a4a,#3f4a2a','Kecik je, tapi degil!'],['Sepat',0,.04,.25,8,22,2,'#a99a72,#6a5b3c','Goreng garing ni, fuh!'],['Keli',0,.2,2.2,20,55,3,'#4d4a44,#26241f','Jaga jaga, sengat dia bisa!'],['Lampam',0,.2,2.5,15,40,3,'#d8d3c4,#d8622c','Boleh tahan sisik dia!'],
 ['Haruan',1,.4,3.5,28,75,5,'#5a5b3a,#2b2c1c','Haruan makan anak, atuk makan haruan!'],['Baung',1,.5,6,30,80,5,'#7b7a63,#a8442c','Masak tempoyak, dua pinggan nasi!'],['Tilapia',1,.3,3,18,45,4,'#e08a6a,#b34d35','Eh, lari dari kolam siapa ni?'],
 ['Patin',2,1.5,18,45,120,9,'#8a97a0,#4a5660','Patin! Panggil nenek siapkan kuali!'],['Toman',2,1.5,14,45,115,10,'#3d4a52,#1a2227','Gigi dia jangan main main!'],['Udang Galah',2,.1,.6,18,34,10,'#3f7fae,#1e466b','Ni bukan ikan, tapi atuk tak kisah!'],
 ['Sebarau',3,.8,7,35,75,18,'#c9c29a,#7a2f22','Kuat dia lari! Atuk pun hampir tercampak!'],['Kelah',3,1.5,12,45,95,20,'#d8963a,#8a3f1c','Kelah merah! Rezeki sungguh!'],
 ['Belida',4,1.5,9,55,105,35,'#b9c4c9,#4d5c66','Belida! Dah lama atuk tak jumpa!'],['Temoleh',4,8,60,70,160,40,'#9aa08a,#565c48','Besarnya! Ni ikan ke perahu?'],
 ['Tapah Gergasi',5,30,110,130,230,100,'#5a5148,#241f1a','MAK AI BESARNYA! Atuk tak sangka!'],['Selipar Jepun',0,.15,.4,22,29,1,'#4b8fc9,#2a5a86','Mana lagi sebelah? Ini selipar atuk dulu!']];
// Chance of each rank, in parts of a thousand; every tenth of luck moves some of it upwards.
const kailOdds=[540,265,130,48,15,2],JUNK=15;
const kailBest=(()=>{try{return JSON.parse(localStorage.getItem('ikan-pancing-uji'))||{}}catch{return {}}})();
const kailSave=()=>{try{localStorage.setItem('ikan-pancing-uji',JSON.stringify(kailBest))}catch{}};
kailBest.fish??={};kailBest.points??=0;kailBest.last??=[];
function kailPick(luck,rnd=Math.random){
 if(rnd()<.03)return JUNK;const w=kailOdds.map((v,i)=>i?v*(1+luck*(.5+i*.35)):v);let q=rnd()*w.reduce((a,b)=>a+b,0),r=w.findIndex(v=>(q-=v)<0);if(r<0)r=0;
 const l=kailFish.map((f,i)=>f[1]===r&&i!==JUNK?i:-1).filter(i=>i>=0);return l[Math.floor(rnd()*l.length)]
}
const kailSize=(i,perfect,rnd=Math.random)=>{const f=kailFish[i],q=Math.min(1,rnd()**(perfect?1.5:2.3)),kg=f[2]*(f[3]/f[2])**q;return {kg,cm:f[4]+(f[5]-f[4])*q**.9*(.96+rnd()*.08)}};
// How a fish fights: [how fast it moves, how far each move goes, rest between moves]. Rarer is wilder.
const kailFight=[[.45,.26,1.5],[.55,.32,1.4],[.68,.4,1.3],[.82,.47,1.2],[.87,.5,1.15],[.94,.55,1.08]];
const newKail=()=>({mode:'siap',t:0,power:0,luck:0,shake:[],wait:0,next:null,bar:{x:.36,v:0},fish:{x:.5,v:0,to:.5,rest:0},got:.32,hold:false,clean:true,cast:null,say:'',sayT:0,cam:{x:0,y:0,z:1},float:{x:1.35,y:.72,up:0},rings:[],drops:[],news:null,events:[],pull:0,seed:0});
let KL=null;
const kailSay=(K,s,t=2)=>{K.say=s;K.sayT=t};
const kailTo=(K,m)=>{K.mode=m;K.t=0};
function kailPress(K,x,y){
 if(K.mode==='siap'){kailTo(K,'kuasa');K.hold=true;K.events.push('ayun');return}
 if(K.mode==='tunggu'){const s=K.shake.find(s=>Math.hypot(s.x-x,s.y-y)<s.r*1.15);if(s){s.hit=.35;K.wait-=2.1;K.jerk=1;K.events.push('goyang');return}}
 if(K.mode==='kad'&&K.t>.7){K.news=null;kailTo(K,'siap');return}
 if(K.mode==='putus'&&K.t>.9){kailTo(K,'siap');return}
 K.hold=true
}
function kailRelease(K){
 if(K.mode==='kuasa'&&K.hold){const p=K.power;K.quality=p>.93?3:p>.72?2:p>.4?1:0;K.luck=[0,.08,.2,.42][K.quality];kailTo(K,'lontar');K.far=.25+.75*p;K.events.push('lontar');kailSay(K,['Aduh, dekat sangat','Boleh lah','Cantik!','SEMPURNA!'][K.quality],1.5)}
 K.hold=false
}
const kailTouch=(K,x,y)=>{K.rings.push({x,y,t:0});for(let i=0;i<16;i++){const a=Math.random()*7,v=.1+Math.random()*.3;K.drops.push({x,y,vx:Math.cos(a)*v*.7,vy:-.25-Math.random()*.45,t:0})}};
function kailStep(K,dt,wide,rnd=Math.random){
 K.t+=dt;K.sayT=Math.max(0,K.sayT-dt);K.jerk=Math.max(0,(K.jerk||0)-dt*4);for(const r of K.rings)r.t+=dt;K.rings=K.rings.filter(r=>r.t<1.8);for(const d of K.drops){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=1.3*dt}K.drops=K.drops.filter(d=>d.t<1);
 const F=K.float;
 if(K.mode==='kuasa')K.power=.5-.5*Math.cos(K.t*3.6);
 if(K.mode==='lontar'){
  const q=Math.min(1,K.t/.95),x0=K.tip?.[0]??.9,y0=K.tip?.[1]??.3,x1=wide*.5+(wide*.5-.28)*K.far*.86,y1=.66+.1*K.far;if(K.t<.22){F.x=x0;F.y=y0}else{const u=(K.t-.22)/.73;F.x=x0+(x1-x0)*Math.min(1,u);F.y=y0+(y1-y0)*Math.min(1,u)-Math.sin(Math.min(1,u)*Math.PI)*.22}
  if(q>=1){F.x=x1;F.y=y1;kailTouch(K,x1,y1);K.events.push('jatuh');kailTo(K,'tunggu');K.wait=PUJ.fast?1:8+rnd()*6;K.shakeT=1.1;K.shake=[];K.next=PUJ.fish??kailPick(K.luck,rnd)}
 }
 if(K.mode==='tunggu'){
  K.wait-=dt;if((K.shakeT-=dt)<0&&K.shake.length<1&&K.wait>1){K.shakeT=.35+rnd()*.5;const r=.12;K.shake.push({x:.42+rnd()*(wide-.95),y:.3+rnd()*.46,r,t:0})}
  for(const s of K.shake){s.t+=dt;if(s.hit)s.hit-=dt}K.shake=K.shake.filter(s=>s.t<2.1&&!(s.hit<=0));
  if((K.rip=(K.rip||0)-dt)<0){K.rip=1.1+rnd();K.rings.push({x:F.x,y:F.y,t:.3,small:1})}
  if(K.wait<=0){K.shake=[];kailTo(K,'sambar');kailTouch(K,F.x,F.y);K.events.push('sambar')}
 }
 if(K.mode==='sambar'&&K.t>.95){kailTo(K,'tarik');K.hold=false;K.bar={x:.36,v:0};K.fish={x:.5,to:.5,rest:.5,v:0};K.got=.32;K.clean=true;K.events.push('tarik')}
 if(K.mode==='tarik'){
  const r=kailFish[K.next][1],[sp,go,rest]=kailFight[r],B=K.bar,f=K.fish,w=KAIL_BAR;
  B.v+=(K.hold?2.15:-2.15)*dt;B.v*=1-dt*1.1;B.x+=B.v*dt;if(B.x<0){B.x=0;B.v=Math.abs(B.v)*.42;if(B.v<.08)B.v=0}if(B.x>1-w){B.x=1-w;B.v=-Math.abs(B.v)*.42;if(B.v>-.08)B.v=0}
  if((f.rest-=dt)<0){f.rest=rest*(.6+rnd()*.8);f.to=clamp(f.x+(rnd()<.5?-1:1)*go*(.35+rnd()*.65),.05,.95);if(Math.abs(f.to-f.x)<.08)f.to=f.x<.5?.85:.15}
  f.v+=((f.to-f.x)*6*sp-f.v*3.2)*dt;f.x=clamp(f.x+f.v*dt,.03,.97);
  const inside=f.x>B.x-.005&&f.x<B.x+w+.005;K.inside=inside;if(!inside&&K.t>1)K.clean=false;if(K.t>.6)K.got+=(inside?.155-.011*r:-.13-.012*r)*dt;K.pull+=((inside?1:.35)-K.pull)*dt*5;
  F.x+=(wide*.5+.12+(1-K.got)*(wide*.5-.5)*.8+Math.sin(K.t*5)*.02-F.x)*dt*2.2;F.y+=(.6+.12*(1-K.got)-F.y)*dt*2;
  if((K.rip=(K.rip||0)-dt)<0){K.rip=.16;K.rings.push({x:F.x,y:F.y,t:.25,small:1});if(rnd()<.3)kailTouch(K,F.x,F.y)}
  if(K.got>=1||PUJ.win&&K.t>1.2)kailLand(K,rnd);else if(K.got<=0){K.lost=K.next;kailTo(K,'putus');K.events.push('putus');kailSay(K,['Aduh, terlepas!','Tali putus! Kuat betul dia','Lepas pula… sikit lagi!'][Math.floor(rnd()*3)],2.6)}
 }
 if(K.mode==='naik'&&K.t>1.05){kailTo(K,'kad');K.events.push('kad')}
}
const KAIL_BAR=.3;
function kailLand(K,rnd=Math.random){
 const i=K.next,s=kailSize(i,K.clean,rnd),old=kailBest.fish[i],pts=Math.round(kailFish[i][6]*(K.clean?1.5:1));
 K.news={i,...s,pts,clean:K.clean,fresh:!old,best:!!old&&s.kg>old.kg};kailBest.fish[i]={kg:Math.max(old?.kg||0,s.kg),n:(old?.n||0)+1};kailBest.points+=pts;kailBest.last=[[i,+s.kg.toFixed(2)],...kailBest.last].slice(0,3);kailSave();
 kailTo(K,'naik');kailTouch(K,K.float.x,K.float.y);K.events.push('naik');kailSay(K,K.news.best&&rnd()<.5?'Pecah rekod sendiri! Power!':kailFish[i][8],5)
}
// ---- Screen ----
let kailBox=null,kailCv=null,kx=null;const PUJ={fish:null,fast:false,win:false};
const kailKg=v=>v>=1?v.toFixed(v<10?2:1).replace(/\.?0+$/,'')+' kg':Math.round(v*1000)+' g',kailCm=v=>v>=100?(v/100).toFixed(2)+' m':Math.round(v)+' cm';
function kailOpen(){
 if(!kailBox){
  kailBox=document.createElement('section');kailBox.id='kail';kailBox.setAttribute('aria-label','Pesta Memancing');kailBox.style.cssText='position:absolute;inset:0;z-index:7;background:#12383a;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none';
  kailBox.innerHTML='<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><button id="klBack" style="position:absolute;left:3%;top:12px;z-index:1">‹ Pulang</button><button id="klAlbum" style="position:absolute;right:3%;top:12px;z-index:1">Album</button><button id="klTest" style="position:absolute;left:3%;top:64px;height:34px;min-width:58px;padding:0 14px;border:2px dashed #ffdc89;border-radius:17px;background:#04191ed9;color:#ffe1a4;font:900 13px system-ui;z-index:1">UJI</button>';
  $('trip').after(kailBox);kailCv=kailBox.firstChild;kx=kailCv.getContext('2d');
  const at=e=>{const r=kailBox.getBoundingClientRect(),up=innerHeight>innerWidth,H=up?r.width:r.height;return up?[(e.clientY-r.top)/H,(r.right-e.clientX)/H]:[(e.clientX-r.left)/H,(e.clientY-r.top)/H]};
  kailCv.onpointerdown=e=>{e.preventDefault();if(!KL||panel.open)return;kailCv.setPointerCapture(e.pointerId);kailPress(KL,...at(e))};
  kailCv.onpointerup=kailCv.onpointercancel=()=>{if(KL)kailRelease(KL)};
  $('klBack').onclick=kailClose;$('klAlbum').onclick=kailAlbum;$('klTest').onclick=kailTest
 }
 if(panel.open)panel.close();kailArt();KL=newKail();kailSay(KL,'Tahan untuk baling joran',4);kailBox.hidden=false;$('hub').hidden=true;farmOn=true;window.kailOn=true;KL.last=0
}
function kailClose(){KL=null;window.kailOn=false;farmOn=false;kailBox.hidden=true;mainMenu()}
addEventListener('keydown',e=>{if(!KL||panel.open||e.code!=='Space'||e.repeat)return;e.preventDefault();const s=KL.shake?.[0];s?kailPress(KL,s.x,s.y):kailPress(KL,-9,-9)});addEventListener('keyup',e=>{if(KL&&e.code==='Space')kailRelease(KL)});
function kailAlbum(){
 const n=Object.keys(kailBest.fish).length;
 show('Album Ikan Kampung · '+n+'/'+kailFish.length,'<p>Mata: <b>'+kailBest.points+'</b></p><section class="herd">'+kailFish.map((f,i)=>{const b=kailBest.fish[i];return '<div class="q'+[0,5,1,2,3,4][f[1]]+'">'+(b?'<img alt="" src="'+KA[i].src+'"><small>'+f[0]+'</small><em>'+kailKg(b.kg)+' · '+b.n+'x</em>':'<strong>?</strong><small>'+kailRank[f[1]]+'</small>')+'</div>'}).join('')+'</section><button id="klOk" class="gold">Sambung</button>');$('klOk').onclick=()=>panel.close()
}
function kailTest(){
 const b=(k,v,s,on)=>'<button data-'+k+'="'+v+'" class="'+(on?'gold':'')+'" style="min-height:38px;padding:6px 12px;margin:0;font-size:13px">'+s+'</button>',row=l=>'<div style="display:flex;flex-wrap:wrap;gap:7px;margin:6px 0">'+l.join('')+'</div>';
 show('Ujian Memancing','<h3>Ikan seterusnya</h3>'+row([b('kf','','Rawak',PUJ.fish===null),...kailFish.map((f,i)=>b('kf',i,f[0],PUJ.fish===i))])+'<h3>Lain-lain</h3>'+row([b('ko','fast','Ikan cepat makan: '+(PUJ.fast?'YA':'TIDAK'),PUJ.fast),b('ko','win','Terus dapat: '+(PUJ.win?'YA':'TIDAK'),PUJ.win),b('ko','wipe','Kosongkan album')])+'<button id="klOk" class="gold">Sambung</button>');
 for(const e of $('inside').querySelectorAll('[data-kf]'))e.onclick=()=>{PUJ.fish=e.dataset.kf===''?null:+e.dataset.kf;if(KL.mode==='tunggu')KL.next=PUJ.fish??KL.next;panel.close()};
 for(const e of $('inside').querySelectorAll('[data-ko]'))e.onclick=()=>{const k=e.dataset.ko;if(k==='wipe'){Object.assign(kailBest,{fish:{},points:0,last:[]});kailSave()}else PUJ[k]=!PUJ[k];kailTest()};$('klOk').onclick=()=>panel.close()
}
// ---- Pictures: stand-ins until the artwork is here ----
const KA=[];
function kailArt(){
 if(KA.length)return;const far=new Image;far.src='paya/petang.webp';KA.far=far;
 kailFish.forEach(([n,r,,,,,,c],i)=>{const [a,b]=c.split(','),long=['Keli','Haruan','Toman','Belida','Tapah Gergasi','Patin','Baung'].includes(n);let s;
  if(i===JUNK)s='<path d="M20 100Q20 50 110 52Q200 40 300 62Q385 78 380 112Q372 146 280 142Q190 134 110 150Q22 152 20 100Z" fill="'+a+'" stroke="'+b+'" stroke-width="8"/><path d="M290 66Q230 96 180 58M290 66Q240 116 190 140" stroke="#e9d36a" stroke-width="13" fill="none"/>';
  else if(n==='Udang Galah')s='<path d="M60 110Q110 60 220 70Q300 74 318 104Q300 134 220 132Q120 140 60 110Z" fill="'+a+'" stroke="'+b+'" stroke-width="6"/><path d="M60 110L14 84M60 110L12 112M60 110L16 138" stroke="'+b+'" stroke-width="12"/><path d="M300 92Q370 30 392 20M306 112Q372 150 394 172M310 98Q380 90 396 70" stroke="#2f6fb0" stroke-width="9" fill="none"/><path d="M120 74v60M160 68v66M200 68v66" stroke="'+b+'" stroke-width="4"/><circle cx="300" cy="94" r="7" fill="#111"/>';
  else{const h=long?38:62;s='<path d="M70 100L14 '+(100-h*.9)+'Q34 100 14 '+(100+h*.9)+'Z" fill="'+b+'"/><path d="M150 '+(104-h)+'Q200 '+(60-h*.7)+' 270 '+(106-h)+'Z" fill="'+b+'"/><path d="M190 '+(96+h)+'Q200 '+(130+h*.5)+' 240 '+(94+h)+'Z" fill="'+b+'"/><path d="M58 100Q140 '+(100-h*1.5)+' 270 '+(100-h*1.05)+'Q360 '+(100-h*.7)+' 386 100Q360 '+(100+h*.7)+' 270 '+(100+h*1.02)+'Q140 '+(100+h*1.45)+' 58 100Z" fill="'+a+'" stroke="'+b+'" stroke-width="5"/><path d="M100 100Q220 '+(100+h*1.1)+' 360 '+(108)+'Q220 '+(100+h*1.7)+' 100 100Z" fill="#fff" opacity=".22"/><circle cx="346" cy="92" r="11" fill="#f5e7a8"/><circle cx="348" cy="92" r="6" fill="#111"/><path d="M306 '+(100-h*.7)+'Q292 100 306 '+(100+h*.7)+'" stroke="'+b+'" stroke-width="4" fill="none"/>'+(long?'<path d="M372 104Q398 120 392 140M366 108Q380 132 366 150" stroke="'+b+'" stroke-width="4" fill="none"/>':'')}
  const im=new Image;im.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">'+s+'</svg>');KA.push(im)})
}
const kailText=(s,x,y,size,col,al='center',st=.18)=>{kx.font='900 '+Math.round(size)+'px Nunito,system-ui';kx.textAlign=al;kx.textBaseline='middle';kx.lineJoin='round';kx.lineWidth=Math.max(3,size*st);kx.strokeStyle='#00140ce0';kx.fillStyle=col;kx.strokeText(s,x,y);kx.fillText(s,x,y)};
// The old man, drawn simply. Gives back where the tip of his rod is.
function kailMan(K,H){
 const m=K.mode,s=H*.27,x=H*.62,y=H*.545,p=K.power;let a=-.55,lean=0,bend=.04,mouth=0;
 if(m==='kuasa'){a=-.6-1.5*p;lean=-.12*p}else if(m==='lontar'){const q=Math.min(1,K.t/.25);a=-2.4+2.2*q;lean=.14*q}else if(m==='tunggu'){a=-.5+.1*K.jerk;bend=.05+.12*K.jerk}else if(m==='sambar'){a=-.45;bend=.2;mouth=1}else if(m==='tarik'){a=-.62-.2*K.pull+Math.sin(K.t*22)*.02;lean=-.16-.12*K.pull;bend=.3+.12*K.pull}else if(m==='naik'||m==='kad'){a=-1.15;lean=-.03;mouth=1;bend=.02}else if(m==='putus'){a=.12;lean=.06}
 K.pose=K.pose||{a,lean,bend};for(const [k,v] of [['a',a],['lean',lean],['bend',bend]])K.pose[k]+=(v-K.pose[k])*(m==='lontar'?.55:.2);({a,lean,bend}=K.pose);
 const jump=m==='kad'?Math.abs(Math.sin(K.t*7))*.02*H*Math.max(0,1-K.t):0;kx.save();kx.translate(x,y-jump);kx.rotate(lean);const e=(X,Y,r,q,c)=>{kx.fillStyle=c;kx.beginPath();kx.ellipse(X*s,Y*s,r*s,q*s,0,0,2*PI);kx.fill()},P=(c,...q)=>{kx.fillStyle=c;kx.beginPath();q.forEach(([X,Y],i)=>i?kx.lineTo(X*s,Y*s):kx.moveTo(X*s,Y*s));kx.fill()};
 P('#8a5a3a',[-.13,-.2],[-.04,-.2],[-.05,0],[-.14,0]);P('#8a5a3a',[.04,-.2],[.13,-.2],[.15,0],[.06,0]);P('#7d3440',[-.17,-.5],[.17,-.5],[.2,-.12],[-.2,-.12]);kx.strokeStyle='#d9c7a0';kx.lineWidth=s*.012;for(let i=-2;i<3;i++){kx.beginPath();kx.moveTo(i*.07*s,-.5*s);kx.lineTo(i*.08*s,-.12*s);kx.stroke()}P('#5d8a5a',[-.17,-.86],[.17,-.86],[.19,-.46],[-.19,-.46]);
 e(0,-1.04,.18,.2,'#a56e47');e(.1,-1.02,.03,.03,'#a56e47');P('#d8b56a',[-.36,-1.14],[.36,-1.14],[0,-1.44]);kx.strokeStyle='#8f6d2f';kx.lineWidth=s*.012;for(let i=-3;i<4;i++){kx.beginPath();kx.moveTo(0,-1.44*s);kx.lineTo(i*.11*s,-1.14*s);kx.stroke()}
 e(.05,-1.05,.018,mouth?.03:.022,'#1c0f06');e(.14,-1.05,.016,mouth?.03:.022,'#1c0f06');e(.11,-.965,.085,.028,'#f3f0e6');if(mouth)e(.1,-.92,.035,.03,'#5a1a14');
 const hx=.24*Math.cos(a*.5+.35),hy=-.66+.2*Math.sin(a*.6);kx.strokeStyle='#a56e47';kx.lineCap='round';kx.lineWidth=s*.085;kx.beginPath();kx.moveTo(.06*s,-.78*s);kx.lineTo(hx*s,hy*s);kx.stroke();kx.strokeStyle='#5d8a5a';kx.lineWidth=s*.11;kx.beginPath();kx.moveTo(.05*s,-.79*s);kx.lineTo((.05+(hx-.05)*.45)*s,(-.79+(hy+.79)*.45)*s);kx.stroke();
 const L=1.75,bx=hx+Math.cos(a)*L,by=hy+Math.sin(a)*L,cx=hx+Math.cos(a-bend)*L*.6,cy=hy+Math.sin(a-bend)*L*.6,ex=bx+bend*.75,ey=by+bend*1.5;kx.strokeStyle='#6b4a1f';kx.lineWidth=s*.04;kx.beginPath();kx.moveTo((hx-Math.cos(a)*.22)*s,(hy-Math.sin(a)*.22)*s);kx.lineTo(hx*s,hy*s);kx.quadraticCurveTo(cx*s,cy*s,ex*s,ey*s);kx.stroke();kx.strokeStyle='#c69a4a';kx.lineWidth=s*.022;kx.stroke();e(hx,hy,.05,.05,'#a56e47');
 kx.restore();const c=Math.cos(lean),n=Math.sin(lean);return [x+(ex*c-ey*n)*s,y-jump+(ex*n+ey*c)*s]
}
function kailDraw(now){
 const K=KL;if(!K)return;const W=kailCv.clientWidth,H=kailCv.clientHeight;if(!W||!H)return;const dt=K.last?clamp((now-K.last)/1000,0,.05):0;K.last=now;const d=Math.min(2,devicePixelRatio);if(kailCv.width!==Math.round(W*d)||kailCv.height!==Math.round(H*d)){kailCv.width=Math.round(W*d);kailCv.height=Math.round(H*d)}
 const wide=W/H;if(!panel.open){t+=dt;kailStep(K,dt,wide);for(const e of K.events.splice(0))kailSound(K,e)}
 const m=K.mode,F=K.float,rank=K.next===null?0:kailFish[K.next][1],ink=kailInk[rank];
 // The camera goes to the float, to the man, and back.
 const [cx,cy,cz]=m==='tunggu'||m==='lontar'?[(F.x+wide*.5)*.5,.55,1.1]:m==='sambar'?[F.x*.75+.2,.6,1.35]:m==='tarik'?[wide*.5,.5,1.06]:m==='naik'?[wide*.52,.5,1.12]:m==='kad'?[wide*.5,.5,1.04]:[wide*.5,.5,1];const C=K.cam;C.X=C.X??wide*.5;C.Y=C.Y??.5;for(const [k,v] of [['X',cx],['Y',cy],['z',cz]])C[k]+=(v-C[k])*Math.min(1,dt*(m==='sambar'?7:3.2));
 const hx=clamp(C.X,wide/2/C.z,wide-wide/2/C.z),hy=clamp(C.Y,.5/C.z,1-.5/C.z),jig=m==='tarik'&&!K.inside?Math.sin(t*50)*H*.003:0;kx.setTransform(d,0,0,d,0,0);kx.save();kx.translate(W/2+jig,H/2);kx.scale(C.z,C.z);kx.translate(-hx*H,-hy*H);
 // Sky and far bank
 kx.fillStyle='#f3c78c';kx.fillRect(0,0,W,H*.5);if(loaded(KA.far)){const h=H*.46,w=h*KA.far.naturalWidth/KA.far.naturalHeight;for(let x=0;x<W;x+=w)kx.drawImage(KA.far,x,0,w+1,h)}
 let g=kx.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,'#5f8f74');g.addColorStop(.25,'#2f7a72');g.addColorStop(1,'#0f4a50');kx.fillStyle=g;kx.fillRect(0,H*.45,W,H*.6);
 kx.lineCap='round';for(let i=0;i<46;i++){const q=(i*.618)%1,y=H*(.47+.52*((i*.377)%1)),k=(y/H-.4),x=((q+t*.006*(i%2?1:-1)+1)%1)*W,w=H*(.05+.12*((i*.71)%1))*k*2.2;kx.globalAlpha=.16+.14*Math.sin(t*1.3+i);kx.strokeStyle=i%3?'#d8fff0':'#ffe2ac';kx.lineWidth=1.6;kx.beginPath();kx.moveTo(x-w/2,y);kx.quadraticCurveTo(x,y+Math.sin(t+i)*2.5,x+w/2,y);kx.stroke()}kx.globalAlpha=1;
 // Jetty
 kx.fillStyle='#3a2513';for(const x of [.12,.52,.92])kx.fillRect(H*x,H*.56,H*.045,H*.22);g=kx.createLinearGradient(0,H*.53,0,H*.6);g.addColorStop(0,'#a87643');g.addColorStop(1,'#6b4522');kx.fillStyle=g;kx.fillRect(-H*.1,H*.53,H*1.12,H*.05);kx.fillStyle='#4a2e15';kx.fillRect(-H*.1,H*.578,H*1.12,H*.018);kx.strokeStyle='#5a381a';kx.lineWidth=2;for(let i=0;i<14;i++){kx.beginPath();kx.moveTo(H*(i*.08-.06),H*.53);kx.lineTo(H*(i*.08-.07),H*.58);kx.stroke()}
 const flat=(x,y,r,col,a,w)=>{kx.globalAlpha=a;kx.strokeStyle=col;kx.lineWidth=w;kx.beginPath();kx.ellipse(x*H,y*H,r*H,r*H*.3,0,0,2*PI);kx.stroke();kx.globalAlpha=1};
 const hot=['sambar','tarik','naik'].includes(m);for(const r of K.rings)for(let i=0;i<(r.small?1:3);i++){const q=r.t/1.8-i*.12;if(q>0&&q<1)flat(r.x,r.y,(r.small?.02:.03)+q*(r.small?.11:.26),hot?ink:'#f2fff8',(1-q)*.75,3-2*q)}
 // Light of the rank when the fish comes up
 if(m==='naik'||m==='kad'&&K.t<1.5){const a=m==='naik'?Math.min(1,K.t*3):1-K.t/1.5,x=F.x*H,y=F.y*H,w=H*(.07+.018*rank);kx.save();kx.globalCompositeOperation='lighter';g=kx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,ink+'00');g.addColorStop(.5,ink);g.addColorStop(1,ink+'00');kx.globalAlpha=a*.85;kx.fillStyle=g;kx.fillRect(x-w,-H*.2,2*w,y+H*.2);for(let i=0;i<16+rank*8;i++){const q=(t*.6+i*.137)%1;kx.globalAlpha=a*(1-q);kx.fillStyle=i%3?ink:'#fff';kx.beginPath();kx.arc(x+Math.sin(i*4.1)*w*1.3,y-q*H*.75,H*.006*(1+i%3),0,2*PI);kx.fill()}kx.restore()}
 {const hide=m==='kad'||m==='naik';if($('klAlbum').hidden!==hide)$('klAlbum').hidden=hide}
 const tip=kailMan(K,H);K.tip=[tip[0]/H,tip[1]/H];
 // Line and float
 if(!['siap','kuasa','kad','putus'].includes(m)){const fx=F.x*H,fy=F.y*H,sag=m==='tarik'?0:H*.07;kx.strokeStyle=m==='tarik'&&!K.inside?'#ff9a80':'#fffdf0';kx.lineWidth=1.7;kx.beginPath();kx.moveTo(...tip);kx.quadraticCurveTo((tip[0]+fx)/2,(tip[1]+fy)/2+sag,fx,fy-H*.02);kx.stroke();
  if(m!=='naik'){const dip=m==='sambar'?H*.02:m==='tarik'?H*.012:Math.sin(t*2.4)*H*.003-K.jerk*H*.01;kx.save();kx.beginPath();kx.rect(fx-H*.1,fy-H*.2,H*.2,H*.2+H*.006);if(m!=='lontar')kx.clip();kx.translate(fx,fy+dip);kx.rotate(Math.sin(t*2)*.12+K.jerk*.4);kx.fillStyle='#e23a2a';kx.beginPath();kx.arc(0,-H*.008,H*.016,PI,0);kx.fill();kx.fillStyle='#fff';kx.beginPath();kx.arc(0,-H*.008,H*.016,0,PI);kx.fill();kx.fillStyle='#222';kx.fillRect(-H*.0025,-H*.045,H*.005,H*.022);kx.fillStyle='#e23a2a';kx.beginPath();kx.arc(0,-H*.047,H*.006,0,2*PI);kx.fill();kx.restore()}}
 else if(m==='siap'||m==='kuasa'){kx.strokeStyle='#fffdf0';kx.lineWidth=1.5;kx.beginPath();kx.moveTo(...tip);kx.lineTo(tip[0],tip[1]+H*.1);kx.stroke();kx.fillStyle='#e23a2a';kx.beginPath();kx.arc(tip[0],tip[1]+H*.11,H*.014,0,2*PI);kx.fill()}
 for(const p of K.drops){kx.globalAlpha=1-p.t;kx.fillStyle='#eafff8';kx.beginPath();kx.arc(p.x*H,p.y*H,H*.006*(1.4-p.t),0,2*PI);kx.fill()}kx.globalAlpha=1;
 if(m==='naik'||m==='kad'){const q=m==='naik'?Math.min(1,K.t/.95):1,e=1-(1-q)**2,x=(F.x+(wide*.5+.36-F.x)*e)*H,y=(F.y+(.6-F.y)*e-Math.sin(q*PI)*.3)*H,i=K.news.i,w=H*(.4+.05*rank)*(.6+.4*e);kx.save();kx.translate(x,y+(m==='kad'?Math.sin(t*2.2)*H*.008:0));kx.rotate((1-e)*-1.1+Math.sin(t*(m==='naik'?16:3))*(m==='naik'?.14:.03));if(loaded(KA[i]))kx.drawImage(KA[i],-w/2,-w*KA[i].naturalHeight/KA[i].naturalWidth/2,w,w*KA[i].naturalHeight/KA[i].naturalWidth);kx.restore()}
 if(m==='sambar'){const q=Math.min(1,K.t/.18),k=1+.25*Math.sin(Math.min(1,K.t/.3)*PI),x=F.x*H,y=F.y*H-H*.19;kx.save();kx.translate(x,y);kx.scale(q*k,q*k);kailText('!',0,0,H*.24,ink);kx.restore()}
 kx.restore();kailFront(K,W,H,wide,rank,ink)
}
// What lies over the picture: bars, buttons, the card.
function kailFront(K,W,H,wide,rank,ink){
 const m=K.mode,box=(x,y,w,h,r,c,s,l=2)=>{kx.beginPath();kx.roundRect?kx.roundRect(x,y,w,h,r):kx.rect(x,y,w,h);kx.fillStyle=c;kx.fill();if(s){kx.strokeStyle=s;kx.lineWidth=l;kx.stroke()}};
 if(m==='kuasa'){const w=H*.05,h=H*.42,x=H*.98,y=H*.12,p=K.power;box(x,y,w,h,w/2,'#04191ee0','#fff6d8',3);const g=kx.createLinearGradient(0,y+h,0,y);g.addColorStop(0,'#e2452f');g.addColorStop(.55,'#ffc22e');g.addColorStop(.92,'#7dff8e');kx.save();kx.beginPath();kx.roundRect?.(x+4,y+4,w-8,h-8,w/2);kx.clip();kx.fillStyle=g;kx.fillRect(x,y+h*(1-p),w,h*p);kx.fillStyle='#7dff8e66';kx.fillRect(x,y,w,h*.09);kx.restore();kx.fillStyle='#fff';kx.fillRect(x-H*.012,y+h*(1-p)-2,w+H*.024,4);kailText('Lepas di hijau!',x+w/2,y+h+H*.05,H*.045,p>.93?'#8dff9a':'#fff')}
 if(m==='tunggu')for(const s of K.shake){const a=Math.min(1,s.t*6,(2.1-s.t)*4),k=s.hit?1+(.35-s.hit)*1.6:(.85+.15*Math.min(1,s.t*5))*(1+.04*Math.sin(t*10)),r=s.r*H*k;kx.save();kx.globalAlpha=Math.max(0,s.hit?s.hit*2.8:a);kx.translate(s.x*H,s.y*H);kx.beginPath();kx.arc(0,0,r,0,2*PI);kx.fillStyle='#ffc93a';kx.fill();kx.lineWidth=5;kx.strokeStyle='#fff7d6';kx.stroke();kx.beginPath();kx.arc(0,0,r+7,-PI/2,-PI/2+2*PI*(1-s.t/2.1));kx.strokeStyle='#ffffffcc';kx.lineWidth=4;kx.stroke();kailText('GOYANG',0,0,H*.05,'#fff');kx.restore()}
 if(m==='tarik'){const w=Math.min(W*.66,H*1.5),h=H*.1,x=W/2-w/2,y=H*.8,B=K.bar,on=K.inside;box(x-6,y-6,w+12,h+12,H*.035,'#04191ef0','#fff6d8',3);box(x+B.x*w,y+4,KAIL_BAR*w,h-8,H*.022,on?'#f4fff6':'#ff8f78',on?'#7dff9a':'#d3200f',3);
  if(!on)kx.globalAlpha=1;const fx=x+K.fish.x*w;kx.fillStyle=on?'#0a2a3088':'#ffffff66';kx.fillRect(fx-H*.006,y,H*.012,h);const im=KA[K.next],q=H*.13;kx.save();kx.translate(fx,y+h/2);if(K.fish.v<0)kx.scale(-1,1);kx.filter='none';kx.globalCompositeOperation='source-over';const sh=on?'dark':'pale';if(loaded(KA[sh]??=kailShade(on?'#0a2a30':'#ffffff')))kx.drawImage(KA[sh],-q/2,-q/4,q,q/2);kx.restore();
  box(x,y+h+H*.022,w,H*.026,H*.013,'#04191ef0');box(x,y+h+H*.022,Math.max(H*.026,w*clamp(K.got,0,1)),H*.026,H*.013,K.got<.2?'#ff5a3c':K.got<.5?'#ffc22e':'#7dff9a');kailText(K.t<1.6?'TAHAN = kanan · LEPAS = kiri':K.clean?'Kekalkan ikan dalam bar!':on?'Bagus, tahan!':'Ikan keluar bar!',W/2,y-H*.05,H*.05,on||K.t<1.6?'#fff':'#ff9a80')}
 if(m==='kad'){const n=K.news,f=kailFish[n.i],k=Math.min(1,K.t/.25),w=H*1.12,h=H*.32,x=Math.max(H*.86,W/2-w/2+H*.3),y=H*.03-(1-k)*H*.3;kx.globalAlpha=k;const g=kx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#06222aF5');g.addColorStop(1,'#0c1a20F5');box(x,y,w,h,H*.03,g,ink,4);box(x+H*.02,y+H*.02,h-H*.04,h-H*.04,H*.02,ink+'30',ink,2);if(loaded(KA[n.i])){const q=h*.8;kx.drawImage(KA[n.i],x+H*.02+(h-H*.04)/2-q/2,y+h/2-q/4,q,q/2)}
  const c=x+h+(w-h)/2;kailText((rank>3?'★ ':'')+kailRank[f[1]].toUpperCase()+(rank>3?' ★':''),c,y+h*.14,H*.042,ink);kailText(f[0],c,y+h*.33,H*.078,'#fff');kailText(kailKg(n.kg)+'  |  '+kailCm(n.cm)+'  |  +'+n.pts+' mata',c,y+h*.54,H*.046,'#fff');kailText(n.fresh?'IKAN BARU DALAM ALBUM!':n.best?'REKOD SENDIRI BARU!':n.clean?'TANGKAPAN SEMPURNA!':'Rekod awak '+kailKg(kailBest.fish[n.i].kg),c,y+h*.72,H*.04,'#ffd24a');kailText('Album '+Object.keys(kailBest.fish).length+'/'+kailFish.length+(n.clean&&(n.fresh||n.best)?' · Tangkapan sempurna':''),c,y+h*.88,H*.034,'#bfe0d6');kx.globalAlpha=1;if(K.t>1.4)kailText('Tekan untuk baling lagi',W/2,H*.95,H*.045,'#ffffffcc')}
 if(['siap','tunggu'].includes(m)&&kailBest.last.length){const x=H*.07,y=H*.3,w=H*.5;box(x,y,w,H*.05+kailBest.last.length*H*.045,H*.018,'#04191eb8');kx.lineWidth=3;kailText('TANGKAPAN TERAKHIR',x+w/2,y+H*.027,H*.028,'#ffd24a');kailBest.last.forEach(([i,kg],j)=>{kailText(kailFish[i][0],x+H*.02,y+H*.073+j*H*.045,H*.032,kailInk[kailFish[i][1]],'left');kailText(kailKg(kg),x+w-H*.02,y+H*.073+j*H*.045,H*.032,'#fff','right')})}
 if(m!=='kad'&&m!=='naik')kailText(kailBest.points+' mata',W-H*.12,H*.2,H*.04,'#ffe7a0');
 const line=K.sayT>0?K.say:m==='siap'?'Tahan untuk baling joran':m==='tunggu'?'Tekan GOYANG supaya ikan cepat makan':m==='sambar'?'Umpan disambar!':'';if(line)kailText(line,W/2,H*(m==='kad'?.87:m==='tarik'?.68:.9),H*.058,m==='sambar'?ink:'#fff')
}
function kailShade(col){const im=KA[0];if(!loaded(im))return null;const c=document.createElement('canvas'),x=c.getContext('2d');c.width=200;c.height=100;x.drawImage(im,0,0,200,100);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,200,100);const i=new Image;i.src=c.toDataURL();return i}
function kailSound(K,e){
 const r=K.next===null?0:kailFish[K.next][1];
 if(e==='ayun')sfx('tap');if(e==='lontar')sfx('swipe');if(e==='jatuh')sfx('plop');if(e==='goyang')sfx('rustle');if(e==='sambar'){sfx('splash');sfx(r>3?'sign3':r===3?'sign2':r>1?'sign1':'alert')}if(e==='tarik')sfx('beware');if(e==='putus')sfx('miss');if(e==='naik')sfx('splash');if(e==='kad')sfx('found'+[0,5,1,2,3,4][r])
}
window.kailOpen=kailOpen;window.kailDraw=kailDraw;
