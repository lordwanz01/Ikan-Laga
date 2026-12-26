// Eksplorasi: tap bubbles, then scoop while the fish is inside the net.
const places=[
 // name, arena wins needed, chance of Common/Rare/Epic/Legendary, strength bonus
 ['Paya Ketapang',0,[60,32,8,0],0],['Tasik Teratai',2,[42,42,14,2],3],['Sungai Buluh',4,[28,44,23,5],6],['Paya Air Hitam',6,[15,42,33,10],9]];
const ranks=['Common','Rare','Epic','Legendary'],NETS=10,NET_MS=180000;
user.trip=Object.assign({nets:NETS,at:Date.now()},user.trip);
let trip=null,caught=null;
const netPic=new Image,pond=$('pond'),pc=pond.getContext('2d');
function nets(){
 const u=user.trip;
 if(u.nets>=NETS){u.at=Date.now();return u.nets}
 const n=Math.max(0,Math.floor((Date.now()-u.at)/NET_MS));
 if(n){u.nets=Math.min(NETS,u.nets+n);u.at+=n*NET_MS}
 return u.nets
}
function wildFish(place,rnd=Math.random){
 let roll=rnd()*100,rank=places[place][2].findIndex(n=>(roll-=n)<0);if(rank<0)rank=0;
 const looks=types.map((v,i)=>v===ranks[rank]?i:-1).filter(i=>i>=0),gene=()=>clamp(Math.round(42+rank*6+places[place][3]+rnd()*14),30,80);
 return {rank,look:looks[Math.floor(rnd()*looks.length)],sex:rnd()<.5?'Jantan':'Betina',hpG:gene(),atkG:gene(),gen:1,wild:places[place][0]}
}
function tripMenu(){
 if(!user.owned.length)return confirmFish(requested);
 const n=nets(),wait=n<NETS?' · Tambah 1 dalam '+minutes(user.trip.at+NET_MS-Date.now()):'';
 show('Eksplorasi','<p>Jala '+n+'/'+NETS+wait+'</p><section class="places">'+places.map(([name,need],i)=>{const shut=user.arena.rung<need;return '<button data-place="'+i+'" '+(shut?'disabled':'')+' style="background-image:linear-gradient(#0010143a,#001014d9),url(place/'+i+'.webp)"><b>'+name+'</b><em>'+(shut?'Menang '+need+' lawan dahulu':['Mudah','Sederhana','Mencabar','Ikan paling jarang'][i])+'</em></button>'}).join('')+'</section>');
 for(const b of $('inside').querySelectorAll('[data-place]'))b.onclick=()=>startTrip(+b.dataset.place)
}
function startTrip(i){
 if(user.arena.rung<places[i][1])return;
 if(!nets())return notify('Jala habis. Tunggu sekejap');
 if(!netPic.src)netPic.src='place/net.webp';
 trip={place:i,mode:'seek',spots:[],last:0};caught=null;
 $('trip').style.backgroundImage='linear-gradient(#0018202e,transparent 30%,#00121a66),url(place/'+i+'.webp)';
 $('tripName').textContent=places[i][0];$('hub').hidden=true;$('trip').hidden=false;tripOn=true;
 if(panel.open)panel.close();
 seek()
}
function leaveTrip(){trip=null;tripOn=false;$('trip').hidden=true;mainMenu()}
function seek(){
 trip.mode='seek';$('scoop').hidden=true;
 while(trip.spots.length<4)trip.spots.push(wildFish(trip.place));
 $('spots').innerHTML=trip.spots.map((f,i)=>'<button data-spot="'+i+'" class="s'+f.rank+'" style="left:'+(15+i*23+Math.random()*6)+'%;top:'+(60+Math.random()*24)+'%" aria-label="Buih '+(i+1)+'">'+'<i></i>'.repeat(7)+'</button>').join('');
 for(const b of $('spots').children)b.onclick=()=>aim(+b.dataset.spot);
 $('tripTip').textContent=nets()?'Tekan buih. Buih emas ada ikan jarang':'Jala habis. Pulang dan cuba lagi nanti';
 netCount()
}
const netCount=()=>$('nets').textContent='Jala '+nets()+'/'+NETS;
async function aim(i){
 const T=trip;
 if(!T||T.mode!=='seek'||panel.open)return;
 if(!nets()){seek();return}
 T.mode='load';
 const [f]=T.spots.splice(i,1);
 try{await loadFighter(fighters[0],f.look)}catch{T.spots.push(f);if(trip===T)seek();return notify('Gagal memuatkan. Cuba lagi')}
 if(trip!==T)return;
 user.trip.nets--;save();netCount();
 Object.assign(T,{mode:'aim',fish:f,phase:Math.random()<.5?0:Math.PI,speed:[1.45,1.8,2.2,2.7][f.rank],tries:2,time:14,dip:0,hit:false,wait:.5});
 $('spots').innerHTML='';$('scoop').hidden=false;$('tripTip').textContent='Tekan Cedok bila ikan masuk dalam jala'
}
// Position from -1 to 1; the net covers about a third of the path.
const swimX=T=>sin(T.phase)*(1-.12*Math.abs(sin(T.phase*.37)));
const inNet=T=>Math.abs(swimX(T))<.3;
function scoop(){
 const T=trip;
 if(!T||T.mode!=='aim'||T.dip>0||T.wait>0||panel.open)return;
 T.hit=inNet(T);T.clean=Math.abs(swimX(T))<.1;T.dip=.001;T.freeze=T.hit?swimX(T):0
}
function tripStep(T,dt){
 if(T.mode!=='aim')return;
 T.wait=Math.max(0,T.wait-dt);
 if(!(T.dip&&T.hit))T.phase+=dt*T.speed;
 if(T.dip){
  if((T.dip+=dt)>.75){
   T.dip=0;
   if(T.hit)return landFish(T);
   if(--T.tries<=0)return escape('Ikan terlepas!');
   T.speed*=1.2;$('tripTip').textContent='Terlepas! Tinggal 1 cubaan'
  }
 }else if((T.time-=dt)<=0)escape('Ikan sudah pergi')
}
function escape(msg){notify(msg);seek()}
function landFish(T){
 T.mode='show';const f=caught=T.fish;
 if(T.clean){f.hpG=Math.min(100,f.hpG+4);f.atkG=Math.min(100,f.atkG+4)}
 $('scoop').hidden=true;$('tripTip').textContent='';catchCard(T.clean)
}
const wildPrice=f=>Math.round(bredValue(f)*.6);
function catchCard(clean){
 const f=caught,full=user.owned.length>=user.slots;
 show('Dapat '+catalog[f.look]+'!','<div class="caught"><img alt="" src="fish/'+(f.look+1)+'.webp"><p><b class="r'+f.rank+'">'+ranks[f.rank]+'</b><br>'+f.sex+' · Kekuatan '+strength(f)+(clean?'<br>Cedokan tepat! +4 kekuatan':'')+'</p></div>'+(full?'<button id="wSlot" class="gold" '+(user.coins<250||user.slots>=20?'disabled':'')+'>'+(user.slots>=20?'Akuarium penuh':'Tambah slot · 250')+'</button>':'<button id="wKeep" class="gold">Simpan</button>')+'<button id="wSell">Jual · '+wildPrice(f)+' syiling</button>');
 if(full)$('wSlot').onclick=()=>{if(user.coins<250||user.slots>=20)return;user.coins-=250;user.slots++;save();catchCard(clean)};
 else $('wKeep').onclick=()=>settle(true);
 $('wSell').onclick=()=>settle(false)
}
function settle(keep){
 const f=caught;if(!f)return;caught=null;
 if(keep&&user.owned.length<user.slots){adopt(f);notify(catalog[f.look]+' disimpan')}
 else{user.coins+=wildPrice(f);notify('+'+wildPrice(f)+' syiling')}
 save();if(panel.open)panel.close();if(trip)seek()
}
// Closing the card with × keeps the fish when there is room, so a rare catch is never lost.
panel.addEventListener('close',()=>{if(caught&&!panel.open)settle(true)});
function drawTrip(now){
 const T=trip;if(!T)return;
 const dt=T.last?Math.min(.05,(now-T.last)/1000):0;T.last=now;
 const W=pond.clientWidth,H=pond.clientHeight,k=Math.min(2,devicePixelRatio);if(!W||!H)return;
 if(pond.width!==Math.round(W*k)||pond.height!==Math.round(H*k)){pond.width=Math.round(W*k);pond.height=Math.round(H*k)}
 if(!panel.open){t+=dt;tripStep(T,dt)}
 pc.setTransform(k,0,0,k,0,0);pc.clearRect(0,0,W,H);
 for(let i=0;i<26;i++){const y=H*(.52+.47*(i/26)),x=W*((i*.37+t*.006*(1+i%3))%1.1);pc.fillStyle='rgba(235,255,245,'+(.07+.06*sin(t*1.4+i*2))+')';pc.fillRect(x,y,W*(.03+.04*(i/26)),1.3)}
 if(T.mode!=='aim'&&T.mode!=='show')return;
 const cx=W*.5,cy=H*.66,r=Math.min(W*.13,H*.27),reach=r/.36,d=T.dip?Math.min(1,T.dip/.75):0;
 const lift=d>.4?(d-.4)/.6:0,dive=d<.4?d/.4:1-lift,ny=cy-H*.05+dive*H*.05-lift*H*.2;
 const gone=T.mode==='show',held=gone||T.dip&&T.hit&&d>.3,x=cx+swimX(T)*reach*(held?.3:1),side=Math.cos(T.phase)>=0?-1:1,s=r*2.1;
 const fishY=held?ny+r*.32:cy+sin(t*2.1)*H*.015;
 pose(fighters[0].src,fighters[0].oc,t*(held?2.4:1.3),8);
 pc.fillStyle='#00100f55';pc.beginPath();pc.ellipse(x,fishY+r*.5,s*.34,s*.07,0,0,PI*2);pc.fill();
 pc.save();pc.translate(x,fishY);if(held)pc.rotate(.25*sin(t*20));pc.scale(side,held?1:.82);pc.globalAlpha=held?1:.62;pc.drawImage(fighters[0].out,-s/2,-s/2,s,s);pc.restore();
 if(netPic.naturalWidth){const n=r/.292;pc.drawImage(netPic,cx-n*.3,ny-n*.2,n,n)}
 const good=T.mode==='aim'&&!T.dip&&T.wait<=0&&inNet(T);
 pc.lineWidth=good?5:2;pc.strokeStyle=good?'#ffd766':'#e2f8ef99';pc.beginPath();pc.ellipse(cx,ny,r,r*.35,0,0,PI*2);pc.stroke();
 if(T.dip&&d<.75)for(let i=0;i<22;i++){const a=i*2.4,q=clamp(d/.75-.05*sin(i),0,1);pc.fillStyle='rgba(225,255,250,'+.8*(1-q)+')';pc.beginPath();pc.arc(cx+cos(a)*r*(.9+q*.7),cy+sin(a)*r*.3-q*(1-q)*H*(.3+.2*sin(i*7)),2.4,0,PI*2);pc.fill()}
}
$('scoop').onpointerdown=e=>{e.preventDefault();scoop()};
$('scoop').onclick=e=>{if(e.detail===0)scoop()};
$('goHome').onclick=leaveTrip;
