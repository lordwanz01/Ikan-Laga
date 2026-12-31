// Pesta Memancing: a week of fishing with a bamboo rod from a kampung jetty. A trial: only loaded for the owner (owner.js), records stay on this phone.
// Three steps, by one finger: hold and let go to cast, touch GOYANG so that a fish comes sooner, then hold and let go to keep the fish inside the bar.
// Rules first (newKail, kailStep, press, release), then drawing. All positions are parts of the height H of the screen.
const kailRank=['Common','Uncommon','Rare','Epic','Legendary','Mythic'],kailInk=['#e9f1ec','#7fe08d','#5cb8ff','#c98bff','#ffd24a','#ff5a4a'];
// Fighting fish from the owner's 62 new ones (names are only proposals). name, rank, lightest g, heaviest g, cm of both, points, picture, what the old man says
const kailFish=[
 ['Senja Oren',0,1.6,4.8,4,6.8,2,'010','Cantik, macam langit nak Maghrib!'],['Kabus Pagi',0,1.6,4.6,4,6.8,2,'006','Lembutnya sirip dia, macam kabus!'],['Asap Dapur',0,1.5,4.6,4,6.6,2,'008','Kelabu asap, nenek suka ni!'],['Bara Kampung',0,1.7,5,4,7,3,'041','Merah menyala, panas tangan atuk!'],
 ['Laut Malam',1,1.8,5.4,4.2,7.2,5,'012','Biru pekat! Macam laut waktu malam!'],['Pinggan Nenek',1,1.8,5.4,4.2,7.2,5,'028','Eh, corak pinggan nenek kau ni!'],['Kelopak Raya',1,1.8,5.4,4.2,7.2,5,'014','Kembang macam bunga raya!'],
 ['Bunga Api',2,2,6,4.5,7.8,10,'061','Ekor dia meletup macam bunga api!'],['Tebuan Tanah',2,2,6,4.5,7.6,10,'062','Jaga jaga, garang macam tebuan!'],['Nasi Kunyit',2,2,6,4.5,7.6,10,'044','Lapar pula atuk tengok dia!'],
 ['Merak Kayangan',3,2.2,6.8,4.8,8.4,20,'001','Fuh! Ni ikan ke burung merak?'],['Manik Nyonya',3,2.2,6.8,4.8,8.4,20,'043','Berkilau macam kasut manik!'],
 ['Kilat Biru',4,2.6,7.8,5.2,9,45,'054','KILAT BIRU! Terketar tangan atuk!'],['Wau Bulan',4,2.6,7.8,5.2,9,45,'029','WAU BULAN! Cantiknya ekor dia!'],
 ['Raja Sehari',5,3,10,6,10.5,120,'005','MAK AI! RAJA SEHARI! Atuk tak sangka!'],['Selipar Jepun',0,150,400,22,29,1,'','Mana lagi sebelah? Ini selipar atuk dulu!']];
// An effect may lie on any fish, whatever its rank: name, chance in a thousand, colour, how many times the points. It changes how a fish looks, never how strong it is.
const kailGlow=[['',0,'#fff',1],['Berkilat',80,'#ffffff',1.5],['Emas',40,'#ffd24a',3],['Ais',30,'#9fe8ff',3],['Api',20,'#ff7a2e',4],['Petir',10,'#9fb4ff',6],['Pelangi',5,'#ff8ad8',8],['Galaksi',2,'#b48cff',15]];
const kailGlowPick=(clean,luck,rnd=Math.random)=>{let q=rnd()*1000/(clean?1.6:1)/(1+luck);for(let i=kailGlow.length-1;i;i--)if((q-=kailGlow[i][1])<0)return i;return 0};
// Chance of each rank, in parts of a thousand; every tenth of luck moves some of it upwards.
const kailOdds=[540,265,130,48,15,2],JUNK=15;
const kailBest=(()=>{try{return JSON.parse(localStorage.getItem('ikan-pancing-uji2'))||{}}catch{return {}}})();
const kailSave=()=>{try{localStorage.setItem('ikan-pancing-uji2',JSON.stringify(kailBest))}catch{}};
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
 const i=K.next,s=kailSize(i,K.clean,rnd),old=kailBest.fish[i],gl=i===JUNK?0:PUJ.glow??kailGlowPick(K.clean,K.luck,rnd),pts=Math.round(kailFish[i][6]*(K.clean?1.5:1)*kailGlow[gl][3]);
 K.news={i,gl,newGlow:gl&&!old?.g?.includes(gl),...s,pts,clean:K.clean,fresh:!old,best:!!old&&s.kg>old.kg};kailBest.fish[i]={kg:Math.max(old?.kg||0,s.kg),n:(old?.n||0)+1,g:[...new Set([...(old?.g||[]),...(gl?[gl]:[])])]};kailBest.points+=pts;kailBest.last=[[i,+s.kg.toFixed(2)],...kailBest.last].slice(0,3);kailSave();
 kailTo(K,'naik');kailTouch(K,K.float.x,K.float.y);K.events.push('naik');kailSay(K,K.news.best&&rnd()<.5?'Pecah rekod sendiri! Power!':kailFish[i][8],5)
}
// ---- Screen ----
let kailBox=null,kailCv=null,kx=null;const PUJ={glow:null,fish:null,fast:false,win:false};
const kailKg=v=>(v<100?v.toFixed(1):Math.round(v))+' g',kailCm=v=>v.toFixed(1)+' cm';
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
 show('Album Pancing · '+n+'/'+kailFish.length,'<p>Mata: <b>'+kailBest.points+'</b></p><section class="herd">'+kailFish.map((f,i)=>{const b=kailBest.fish[i];return '<div class="q'+[0,5,1,2,3,4][f[1]]+'">'+(b?'<img alt="" src="'+KA[i].src+'"><small>'+f[0]+'</small><em>'+kailKg(b.kg)+' · '+b.n+'x</em>'+(b.g?.length?'<em>'+b.g.map(g=>'<b style="display:inline;font:900 11px Nunito;color:'+kailGlow[g][2]+'">'+kailGlow[g][0]+'</b>').join(' ')+'</em>':''):'<strong>?</strong><small>'+kailRank[f[1]]+'</small>')+'</div>'}).join('')+'</section><button id="klOk" class="gold">Sambung</button>');$('klOk').onclick=()=>panel.close()
}
function kailTest(){
 const b=(k,v,s,on)=>'<button data-'+k+'="'+v+'" class="'+(on?'gold':'')+'" style="min-height:38px;padding:6px 12px;margin:0;font-size:13px">'+s+'</button>',row=l=>'<div style="display:flex;flex-wrap:wrap;gap:7px;margin:6px 0">'+l.join('')+'</div>';
 show('Ujian Memancing','<h3>Ikan seterusnya</h3>'+row([b('kf','','Rawak',PUJ.fish===null),...kailFish.map((f,i)=>b('kf',i,f[0],PUJ.fish===i))])+'<h3>Kesan</h3>'+row([b('kg','','Rawak',PUJ.glow===null),...kailGlow.map((g,i)=>b('kg',i,g[0]||'Tiada',PUJ.glow===i))])+'<h3>Lain-lain</h3>'+row([b('ko','fast','Ikan cepat makan: '+(PUJ.fast?'YA':'TIDAK'),PUJ.fast),b('ko','win','Terus dapat: '+(PUJ.win?'YA':'TIDAK'),PUJ.win),b('ko','wipe','Kosongkan album')])+'<button id="klOk" class="gold">Sambung</button>');
 for(const e of $('inside').querySelectorAll('[data-kf]'))e.onclick=()=>{PUJ.fish=e.dataset.kf===''?null:+e.dataset.kf;if(KL.mode==='tunggu')KL.next=PUJ.fish??KL.next;panel.close()};
 for(const e of $('inside').querySelectorAll('[data-kg]'))e.onclick=()=>{PUJ.glow=e.dataset.kg===''?null:+e.dataset.kg;kailTest()};
 for(const e of $('inside').querySelectorAll('[data-ko]'))e.onclick=()=>{const k=e.dataset.ko;if(k==='wipe'){Object.assign(kailBest,{fish:{},points:0,last:[]});kailSave()}else PUJ[k]=!PUJ[k];kailTest()};$('klOk').onclick=()=>panel.close()
}
// ---- Pictures: stand-ins until the artwork is here ----
const KA=[];
function kailArt(){
 if(KA.length)return;const far=new Image;far.src='paya/petang.webp';KA.far=far;
 kailFish.forEach((f,i)=>{const im=new Image;im.src=f[7]?'pancing/'+f[7]+'.webp':'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"><path d="M20 100Q20 50 110 52Q200 40 300 62Q385 78 380 112Q372 146 280 142Q190 134 110 150Q22 152 20 100Z" fill="#4b8fc9" stroke="#2a5a86" stroke-width="8"/><path d="M290 66Q230 96 180 58M290 66Q240 116 190 140" stroke="#e9d36a" stroke-width="13" fill="none"/></svg>');KA.push(im)})
}
// ---- A fish with its effect ----
const kailOff=document.createElement('canvas');kailOff.width=720;kailOff.height=520;const ko=kailOff.getContext('2d');let kailSky=null;
function kailStars(){if(kailSky)return kailSky;const c=kailSky=document.createElement('canvas');c.width=1024;c.height=520;const x=c.getContext('2d');x.fillStyle='#120a38';x.fillRect(0,0,1024,520);for(let i=0;i<26;i++){const X=Math.random()*1024,Y=Math.random()*520,r=70+Math.random()*130,g=x.createRadialGradient(X,Y,0,X,Y,r),k=['#6a2bd6','#c23bb0','#1f63e0','#19b7c9'][i%4];g.addColorStop(0,k+'cc');g.addColorStop(1,k+'00');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}x.fillStyle='#fff';for(let i=0;i<420;i++){x.globalAlpha=.3+Math.random()*.7;const r=Math.random()**3*3+.6;x.beginPath();x.arc(Math.random()*1024,Math.random()*520,r,0,7);x.fill()}return c}
// Paints the fish and what lies on its skin into kailOff.
function kailSkin(im,gl){
 const k=Math.min(660/im.naturalWidth,470/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,x=360-w/2,y=260-h/2,one=(op,f,a=1)=>{ko.globalCompositeOperation=op;ko.globalAlpha=a;ko.fillStyle=f;ko.fillRect(0,0,720,520)},put=()=>ko.drawImage(im,x,y,w,h);
 ko.globalCompositeOperation='source-over';ko.globalAlpha=1;ko.clearRect(0,0,720,520);put();
 const lin=(...c)=>{const g=ko.createLinearGradient(0,0,720,520);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g};
 if(gl===2){one('color','#ffbf2e',.92);one('overlay',lin('#fff3b0','#d98a10','#fff0a0','#b86a08'),.6);one('screen',lin('#8a5a08','#c98a1a','#8a5200'),.62)}
 if(gl===3){one('color','#7fd8ff',.8);one('screen',lin('#eafcff','#4aa8e0','#ffffff'),.38)}
 if(gl===4){one('color','#ff5a1c',.55);const g=ko.createLinearGradient(0,60,0,480);g.addColorStop(0,'#ffe27a');g.addColorStop(.5,'#ff6a1c');g.addColorStop(1,'#a51208');one('overlay',g,.75)}
 if(gl===5){one('color','#6f86ff',.6);one('screen','#5a6cff',.18+.22*Math.max(0,Math.sin(t*9)*Math.sin(t*3.7)))}
 if(gl===6){const g=ko.createLinearGradient(-720+(t*170)%720,0,720+(t*170)%720,120);for(let i=0;i<=12;i++)g.addColorStop(i/12,'hsl('+i*60%360+' 100% 55%)');one('color',g,.85);one('overlay',g,.35)}
 if(gl===7){const q=(t*22)%1024;ko.globalAlpha=.8;ko.globalCompositeOperation='hard-light';const c=kailStars();ko.drawImage(c,-q,0);ko.drawImage(c,1024-q,0);ko.globalCompositeOperation='luminosity';ko.globalAlpha=.42;put();ko.globalCompositeOperation='lighter';ko.globalAlpha=.55;ko.drawImage(c,-q*1.6%1024,0);one('multiply','#cbb6ff',.4)}
 if(gl===1||gl===2||gl===3){const p=((t*.55)%1.5)*1000-200,g=ko.createLinearGradient(p-90,0,p+90,70);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff');g.addColorStop(1,'#fff0');one('overlay',g,1);one('screen',g,.4)}
 ko.globalCompositeOperation='destination-in';ko.globalAlpha=1;put();ko.globalCompositeOperation='source-over'
}
// x, y in pixels, w the width. front: also what flies about it.
function kailShow(i,gl,x,y,w,{rot=0,age=9,still=false}={}){
 const im=KA[i];if(!loaded(im))return;const s=w/720,ink=kailGlow[gl][2],f=(a,b)=>(((a*.61803+b)%1)+1)%1;kx.save();kx.translate(x,y);
 if(gl>1){kx.globalCompositeOperation='lighter';const g=kx.createRadialGradient(0,0,0,0,0,w*.75);g.addColorStop(0,ink+'88');g.addColorStop(1,ink+'00');kx.fillStyle=g;kx.globalAlpha=.7+.2*Math.sin(t*4);kx.fillRect(-w,-w,2*w,2*w)}
 const fire=(N,o,al)=>{for(let n=o;n<N+o;n++){const q=f(n,t*(.7+f(n*3,0)*.5)),X=(f(n*7,.3)-.5)*w*.86+Math.sin(t*3+n)*w*.02,Y=w*(.26-q*.78),r=w*.13*(1-q)*(.6+f(n*5,.1));kx.globalAlpha=(1-q)*al;const g=kx.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'#fff2a0');g.addColorStop(.4,'#ff8a1e');g.addColorStop(1,'#ff2a0000');kx.fillStyle=g;kx.fillRect(X-r,Y-r*1.3,2*r,2.6*r)}};if(gl===4)fire(46,0,.85);
 kx.globalCompositeOperation='source-over';kx.globalAlpha=1;kailSkin(im,gl);kx.rotate(rot);
 // It swims: the picture in strips, the tail (left) moves most.
 const n=30;for(let j=0;j<n;j++){const u=j/n,k=Math.max(0,.72-u),off=still?0:Math.sin(t*5.2+u*4.5)*k*w*.075;kx.drawImage(kailOff,u*720,0,720/n+1,520,-w/2+u*w,-260*s+off,w/n+1,520*s)}
 kx.rotate(-rot);if(gl===4){kx.globalCompositeOperation='lighter';fire(16,50,.4);kx.globalCompositeOperation='source-over'}
 if(gl===1||gl===2||gl===6)for(let j=0;j<12;j++){const q=f(j,t*.7),a=Math.sin(q*PI),X=(f(j*5+Math.floor(t*.7+j*.618),.2)-.5)*w*.85,Y=(f(j*9+Math.floor(t*.7+j*.618),.7)-.5)*w*.5,r=w*.035*a;kx.fillStyle=gl===6?'hsl('+(j*30+t*90)%360+' 100% 78%)':gl===2?'#fff2b0':'#fff';kx.beginPath();for(let e=0;e<8;e++){const R=e%2?r*.22:r,A=e*PI/4;kx.lineTo(X+Math.cos(A)*R,Y+Math.sin(A)*R)}kx.fill()}
 if(gl===3)for(let j=0;j<18;j++){const q=f(j,t*.22),X=(f(j*5,.2)-.5)*w*1.05+Math.sin(t+j)*w*.02,Y=w*(-.38+q*.8),r=w*.016*(1+f(j*3,0));kx.globalAlpha=Math.sin(q*PI)*.95;kx.strokeStyle='#eafcff';kx.lineWidth=Math.max(1,w*.004);kx.beginPath();for(let e=0;e<3;e++){const A=e*PI/3+t*.6;kx.moveTo(X-Math.cos(A)*r,Y-Math.sin(A)*r);kx.lineTo(X+Math.cos(A)*r,Y+Math.sin(A)*r)}kx.stroke()}
 if(gl===5){kx.globalCompositeOperation='lighter';for(let j=0;j<4;j++){const z=Math.floor(t*7+j*2.3),on=f(z*13+j,.1);if(on<.45)continue;let X=(f(z*7+j,.4)-.5)*w*.8,Y=-w*.3;kx.beginPath();kx.moveTo(X,Y);for(let e=1;e<8;e++){X+=(f(z*31+j*17+e*7,.2)-.5)*w*.16;Y+=w*.085;kx.lineTo(X,Y)}for(const [l,c,a] of [[w*.02,'#5a78ff',.4],[w*.006,'#f2f5ff',1]]){kx.lineWidth=l;kx.strokeStyle=c;kx.globalAlpha=a;kx.stroke()}}}
 if(gl===7){kx.globalCompositeOperation='lighter';for(let j=0;j<26;j++){const A=j*2.4+t*.5,R=w*(.36+.2*f(j*3,0)),X=Math.cos(A)*R,Y=Math.sin(A)*R*.55;kx.globalAlpha=.4+.6*Math.abs(Math.sin(t*2+j));kx.fillStyle=['#d9c6ff','#9fd8ff','#ffb8ee'][j%3];kx.beginPath();kx.arc(X,Y,w*.006*(1+f(j*7,0)),0,7);kx.fill()}}
 kx.restore()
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
 if(m==='naik'||m==='kad'){const q=m==='naik'?Math.min(1,K.t/.95):1,e=1-(1-q)**2,x=(F.x+(wide*.5+.36-F.x)*e)*H,y=(F.y+(.62-F.y)*e-Math.sin(q*PI)*.3)*H,w=H*(.5+.045*rank)*(.55+.45*e);
  if(m==='kad'){const a=Math.min(1,K.t*2.5),R=H*(.42+.07*rank);kx.save();kx.translate(x,y);kx.rotate(t*.35);kx.globalCompositeOperation='lighter';kx.globalAlpha=a*(.16+.05*rank);const g=kx.createRadialGradient(0,0,H*.03,0,0,R);g.addColorStop(0,ink);g.addColorStop(1,ink+'00');kx.fillStyle=g;for(let j=0;j<12;j++){kx.rotate(PI/6);kx.beginPath();kx.moveTo(0,0);kx.lineTo(R,-R*.12);kx.lineTo(R,R*.12);kx.fill()}kx.restore()}
  kailShow(K.news.i,m==='kad'?K.news.gl:0,x,y+(m==='kad'?Math.sin(t*1.8)*H*.008:0),w,{rot:(1-e)*-1.1+(m==='naik'?Math.sin(t*16)*.14:Math.sin(t*1.4)*.03),still:K.news.i===JUNK})
  if(m==='kad'&&K.t<.35&&K.news.gl){kx.fillStyle=kailGlow[K.news.gl][2];kx.globalAlpha=(1-K.t/.35)*.75;kx.fillRect(-H,-H,W+2*H,3*H);kx.globalAlpha=1}}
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
 if(m==='kad'){const n=K.news,f=kailFish[n.i],k=Math.min(1,K.t/.25),w=H*1.12,h=H*.32,x=Math.max(H*.86,W/2-w/2+H*.3),y=H*.03-(1-k)*H*.3;kx.globalAlpha=k;const g=kx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#06222aF5');g.addColorStop(1,'#0c1a20F5');box(x,y,w,h,H*.03,g,ink,4);box(x+H*.02,y+H*.02,h-H*.04,h-H*.04,H*.02,ink+'30',ink,2);if(loaded(KA[n.i])){const im=KA[n.i],q=Math.min(h*.8/im.naturalWidth,h*.74/im.naturalHeight);kx.drawImage(im,x+h/2-im.naturalWidth*q/2,y+h/2-im.naturalHeight*q/2,im.naturalWidth*q,im.naturalHeight*q)}
  const c=x+h+(w-h)/2;if(!n.gl)kailText((rank>3?'★ ':'')+kailRank[f[1]].toUpperCase()+(rank>3?' ★':''),c,y+h*.14,H*.042,ink);if(n.gl){const s0=kailGlow[n.gl][0].toUpperCase();kailText(s0+' · x'+kailGlow[n.gl][3],c,y+h*.14,H*.044,kailGlow[n.gl][2])}kailText(f[0],c,y+h*.33,H*.078,n.gl?kailGlow[n.gl][2]:'#fff');kailText(kailKg(n.kg)+'  |  '+kailCm(n.cm)+'  |  +'+n.pts+' mata',c,y+h*.54,H*.046,'#fff');kailText(n.newGlow?'KESAN BARU DALAM ALBUM!':n.fresh?'IKAN BARU DALAM ALBUM!':n.best?'REKOD SENDIRI BARU!':n.clean?'TANGKAPAN SEMPURNA!':'Rekod awak '+kailKg(kailBest.fish[n.i].kg),c,y+h*.72,H*.04,'#ffd24a');kailText((n.gl?kailRank[f[1]]+' · ':'')+'Album '+Object.keys(kailBest.fish).length+'/'+kailFish.length+(n.clean&&(n.fresh||n.best)?' · Tangkapan sempurna':''),c,y+h*.88,H*.034,'#bfe0d6');kx.globalAlpha=1;if(K.t>1.4)kailText('Tekan untuk baling lagi',W/2,H*.95,H*.045,'#ffffffcc')}
 if(['siap','tunggu'].includes(m)&&kailBest.last.length){const x=H*.07,y=H*.3,w=H*.5;box(x,y,w,H*.05+kailBest.last.length*H*.045,H*.018,'#04191eb8');kx.lineWidth=3;kailText('TANGKAPAN TERAKHIR',x+w/2,y+H*.027,H*.028,'#ffd24a');kailBest.last.forEach(([i,kg],j)=>{kailText(kailFish[i][0],x+H*.02,y+H*.073+j*H*.045,H*.032,kailInk[kailFish[i][1]],'left');kailText(kailKg(kg),x+w-H*.02,y+H*.073+j*H*.045,H*.032,'#fff','right')})}
 if(m!=='kad'&&m!=='naik')kailText(kailBest.points+' mata',W-H*.12,H*.2,H*.04,'#ffe7a0');
 const line=K.sayT>0?K.say:m==='siap'?'Tahan untuk baling joran':m==='tunggu'?'Tekan GOYANG supaya ikan cepat makan':m==='sambar'?'Umpan disambar!':'';if(line)kailText(line,W/2,H*(m==='kad'?.87:m==='tarik'?.68:.9),H*.058,m==='sambar'?ink:'#fff')
}
function kailShade(col){const im=KA[0];if(!loaded(im))return null;const c=document.createElement('canvas'),x=c.getContext('2d');c.width=200;c.height=100;x.drawImage(im,0,0,200,100);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,200,100);const i=new Image;i.src=c.toDataURL();return i}
function kailSound(K,e){
 const r=K.next===null?0:kailFish[K.next][1];
 if(e==='ayun')sfx('tap');if(e==='lontar')sfx('swipe');if(e==='jatuh')sfx('plop');if(e==='goyang')sfx('rustle');if(e==='sambar'){sfx('splash');sfx(r>3?'sign3':r===3?'sign2':r>1?'sign1':'alert')}if(e==='tarik')sfx('beware');if(e==='putus')sfx('miss');if(e==='naik')sfx('splash');if(e==='kad'){sfx('found'+[0,5,1,2,3,4][r]);if(K.news.gl)setTimeout(()=>sfx(K.news?.gl>4?'found4':'found3'),350)}
}
window.kailOpen=kailOpen;window.kailDraw=kailDraw;
