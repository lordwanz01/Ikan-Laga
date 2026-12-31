// Time and weather in Sawah Padi. One sky for every player, on Malaysian time, following the MET Malaysia forecast for Kuala Lumpur.
// MET gives a forecast for morning, afternoon and night, not the rain of this minute: each wet part of the day gets one shower here,
// at an hour drawn from the date, so every phone shows the same. Without the forecast the date alone decides.
const SKY_KEY='ikan-laga-cuaca',SKY_URL='https://api.data.gov.my/weather/forecast?contains=Ds058@location__location_id&limit=8';
const hoursOf={subuh:['Subuh',5,8],siang:['Siang',8,18],senja:['Senja',18,20],malam:['Malam',20,29]},wets={cerah:'Cerah',hujan:'Hujan',ribut:'Ribut petir'};
// Where each group keeps to. Players are only told the hours; the place is theirs to find.
const zones={subuh:'tebal',siang:'mana',senja:'hujung',malam:'lopak',hujan:'batas'},zoneName={tebal:'dalam padi tebal',mana:'di mana-mana',hujung:'di hujung sawah',lopak:'di lopak terbuka',batas:'di tepi batas'};
// Fish by number. Every Epic but the limited one is here, and the kinds that are only found wild.
const herd=(...l)=>l.map(n=>n-1);
const epicBy={subuh:herd(45,55,59,82,91),siang:herd(5,6,24,65,68),senja:herd(9,29,52,94,99,109),malam:herd(30,31,58,67,110),hujan:herd(66,76,77,79,80)};
const wildBy={subuh:herd(101,116),siang:herd(97,107,117),senja:herd(119,120),malam:herd(102,122,123),hujan:herd(105)};
// Legendary: catalog ID, first and last hour, weather, place.
const legends=[{id:27,from:6,to:8,wet:'cerah',zone:'tebal'},{id:0,from:18,to:20,wet:'cerah',zone:'hujung'},{id:1,from:21,to:23,wet:'cerah',zone:'lopak'},{id:105,from:0,to:24,wet:'ribut',zone:'batas'}];
const whenOf={};for(const k in epicBy)for(const id of [...epicBy[k],...wildBy[k]])whenOf[id]=k;
const hourText=h=>{h=(h+24)%24;const m=Math.floor((h%1)*60+.01),n=Math.floor(h);return (n%12||12)+(m?'.'+String(m).padStart(2,'0'):'')+(n<12?n<5?' malam':' pagi':n<14?' tengah hari':n<19?' petang':' malam')};
const hintOf=id=>{if(types[id]==='Mythic')return 'Sangat jarang, bila-bila masa';if(giftFish.has(id))return 'Hadiah hari ke-5';const l=legends.find(l=>l.id===id);return l?(l.wet==='ribut'?'Masa ribut petir':hourText(l.from).replace(/ .*/,'')+'–'+hourText(l.to).replace(/ .*/,'')+(l.from<12?' pagi':' malam')+', cerah'):whenOf[id]?whenOf[id]==='hujan'?'Masa hujan':'Waktu '+hoursOf[whenOf[id]][0].toLowerCase():''};

let forecast={at:0,days:{}};try{forecast=JSON.parse(localStorage.getItem(SKY_KEY))||forecast}catch{}
async function loadSky(){
 if(Date.now()-forecast.at<3*3600000)return;
 try{
  const r=await fetch(SKY_URL),l=await r.json(),days={};
  for(const d of l)if(/^\d{4}-\d\d-\d\d$/.test(d.date))days[d.date]=[d.morning_forecast,d.afternoon_forecast,d.night_forecast].map(v=>/ribut/i.test(v)?'ribut':/tiada/i.test(v)||!/hujan/i.test(v)?'cerah':'hujan');
  if(Object.keys(days).length){forecast={at:Date.now(),days};localStorage.setItem(SKY_KEY,JSON.stringify(forecast))}
 }catch{}
}
loadSky();setInterval(loadSky,1800000);
const mytDay=ms=>{const d=new Date(ms+8*3600000);return {key:d.toISOString().slice(0,10),h:d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600}};
function dateLuck(text){let a=2166136261;for(const c of text)a=Math.imul(a^c.charCodeAt(0),16777619);return ()=>{a=Math.imul(a^a>>>15,2246822519)+0x9e3779b9|0;const v=Math.imul(a^a>>>13,3266489917);return ((v^v>>>16)>>>0)/4294967296}}
// The showers of a day as [from, to, kind] in hours. A storm lasts 40 minutes with rain around it; at most two a day.
function showers(key){
 const luck=dateLuck(key),odd=[luck(),luck(),luck()],parts=forecast.days[key]?.slice()||['cerah',odd[1]<.5?'ribut':'cerah',odd[2]<.4?'hujan':'cerah'],out=[];
 if(parts.every(p=>p==='ribut'))parts[0]='hujan';
 parts.forEach((p,i)=>{const r=dateLuck(key+i),at=6+i*6;if(p==='cerah')return;
  if(p==='ribut'){const a=at+r()*4.6;out.push([a,a+.35,'hujan'],[a+.35,a+.35+2/3,'ribut'],[a+.35+2/3,a+1.35,'hujan'])}
  else{const n=.8+r()*.6,a=at+r()*(6-n);out.push([a,a+n,'hujan'])}});
 return out
}
function skyNow(ms=Date.now(),real=false){
 const {key,h}=mytDay(ms),f=!real&&window.skyForce||{},slot=f.slot||(h>=5&&h<8?'subuh':h>=8&&h<18?'siang':h>=18&&h<20?'senja':'malam'),now=showers(key).find(([a,b])=>h>=a&&h<b),wet=f.wet||now?.[2]||'cerah';
 return {slot,wet,h:f.slot?({subuh:7,siang:12,senja:19,malam:22})[f.slot]:h,key,left:Math.max(1,Math.ceil(((now?now[1]:hoursOf[slot][2]-(slot==='malam'&&h<5?24:0))-h)*60)),wetNow:!!now}
}
function nextShower(ms=Date.now(),kind=''){
 const {h}=mytDay(ms);for(let d=0;d<2;d++){const s=showers(mytDay(ms+d*86400000).key).find(([a,,k])=>(d||a>h)&&(!kind||k===kind));if(s)return (d?'esok ':'')+hourText(s[0])}return ''
}
// s.leg: a trip outside the hours that still drew one (LEGEND_OFF in sawah.js).
const legendNow=s=>s.leg||legends.find(l=>s.h>=l.from&&s.h<l.to&&l.wet===s.wet)||null;
const groupsNow=s=>[s.slot,...s.wet==='cerah'?[]:['hujan']];
// What a scoop finds under this sky. rank as in wildFish: 0 plain, 1 Rare, 2 Epic, 3 Legendary.
function skyLook(rank,s,rnd=Math.random,group=''){
 const any=l=>l[Math.floor(rnd()*l.length)],on=groupsNow(s);
 if(rank===4&&looksOf(4).length)return any(looksOf(4));
 if(rank>=3){const l=legendNow(s);if(l)return l.id;rank=2}
 if(rank===2)return any(epicBy[group]||on.flatMap(k=>epicBy[k]));
 const plain=k=>types.map((v,i)=>v===k&&i!==BABY&&!limitedFish.has(i)&&(!wildOnly(i)||on.includes(whenOf[i]))?i:-1).filter(i=>i>=0);
 // The wild-only kinds of the hour turn up more often than the others.
 const special=on.flatMap(k=>wildBy[k]).filter(i=>rarity(i)===(rank?1:5));if(special.length&&rnd()<.18)return any(special);
 return any(plain(rank?'Rare':rnd()<.55?'Uncommon':'Common'))
}

// ---- The look of the hour ----
const skyMul={subuh:['#ffe3cf','#e9c9c4'],siang:null,senja:['#ffd0a0','#c9683f'],malam:['#fff0cc','#141c46']};
let stars=null;
function drawSkyFx(T,W,H,hz,S,see){
 const s=T.sky;if(!s)return;const storm=s.wet==='ribut',rain=s.wet!=='cerah',night=s.slot==='malam';pc.save();
 const tint=(a,b,cx,cy,r)=>{const m=pc.createRadialGradient(cx,cy,r*.12,cx,cy,r);m.addColorStop(0,a);m.addColorStop(1,b);pc.globalCompositeOperation='multiply';pc.fillStyle=m;pc.fillRect(0,0,W,H);pc.globalCompositeOperation='source-over'};
 if(rain&&!night){pc.globalCompositeOperation='multiply';pc.fillStyle=storm?'#6f7d90':'#a3b2b8';pc.fillRect(0,0,W,H);pc.globalCompositeOperation='source-over'}
 const m=skyMul[s.slot];if(m)tint(m[0],rain&&night?'#0c1230':m[1],W/2,night?H*.62:H*.3,night?H*.86:W*.75);
 if(s.slot==='senja'&&!rain){const g=pc.createLinearGradient(0,0,0,hz*1.5);g.addColorStop(0,'#ff7a2e00');g.addColorStop(.75,'#ff9a3c88');g.addColorStop(1,'#ff9a3c00');pc.globalCompositeOperation='screen';pc.fillStyle=g;pc.fillRect(0,0,W,hz*1.5);pc.globalCompositeOperation='source-over'}
 if(s.slot==='subuh'||rain&&!night){const k=s.slot==='subuh'?.72:.34,g=pc.createLinearGradient(0,hz*.35,0,hz+S*.34);g.addColorStop(0,'rgba(236,228,222,0)');g.addColorStop(.42,'rgba(236,228,222,'+k+')');g.addColorStop(1,'rgba(236,228,222,0)');pc.fillStyle=g;pc.fillRect(0,0,W,hz+S*.34)}
 if(night){
  if(!rain){stars??=Array.from({length:90},()=>[Math.random()*2*PI,Math.random(),Math.random()]);pc.fillStyle='#fff';for(const [a,y,r] of stars){const d=Math.atan2(sin(a-T.a),cos(a-T.a));if(Math.abs(d)>1.1)continue;pc.globalAlpha=(.35+.65*r)*(.7+.3*sin(t*2+a*9));pc.fillRect(W/2+Math.tan(d)*LENS*S,y*hz*.72,1+r*1.6,1+r*1.6)}
   const d=Math.atan2(sin(.8-T.a),cos(.8-T.a));if(!T.paya&&Math.abs(d)<1.1){const x=W/2+Math.tan(d)*LENS*S,y=hz*.3,r=S*.034;glow(x,y,r*4,'#fff3c4',.4);pc.globalAlpha=1;pc.fillStyle='#fff6d8';pc.beginPath();pc.arc(x,y,r,0,2*PI);pc.fill()}
   for(let i=0;i<14;i++){const X=sin(t*.17+i*2.4)*2.4,Z=1.6+1.8*Math.abs(sin(t*.11+i*1.7)),x=W/2+X*LENS*S/Z,y=hz+EYE*S/Z-(.2+.5*Math.abs(sin(t*.3+i)))*LENS*S/Z*.6,a=Math.max(0,sin(t*1.6+i*2.1));pc.globalCompositeOperation='lighter';glow(x,y,S*.035/Z*1.5,'#d8ff6a',a*.9);pc.globalCompositeOperation='source-over'}}
 }
 // Rare bubbles shine through the dark and the rain.
 if(night||rain)for(const f of T.fish)if(f.kind>0&&!f.hidden){const [X,Z]=see(f.x,f.y);if(Z>.4&&Z<8){pc.globalCompositeOperation='lighter';glow(W/2+X*LENS*S/Z,hz+EYE*S/Z,S*.3/Z,signs[f.kind][2],.45+.12*sin(t*5));pc.globalCompositeOperation='source-over'}}
 if(rain){
  pc.globalAlpha=1;pc.strokeStyle=night?'#b9c9ff55':'#eaf6ff77';pc.lineWidth=1.3;pc.beginPath();const n=storm?130:75,lean=storm?.24:.1;
  for(let i=0;i<n;i++){const v=1.5+(i*.37)%1,q=(t*v+i*.6180)%1,x=((i*.7548)%1*1.3-.15)*W-q*H*lean,y=q*H*1.15-H*.1,l=H*(.035+.03*(i%3));pc.moveTo(x,y);pc.lineTo(x-l*lean,y+l)}pc.stroke();
 }
 // One soft flash at a time, never quick ones in a row.
 if(storm){T.bolt??=t+4;if(t>T.bolt){T.bolt=t+9+Math.random()*10;T.flash=1;setTimeout(()=>{if(trip===T)sfx('thunder')},500+Math.random()*900)}if(T.flash>0){T.flash-=.035;if(!matchMedia('(prefers-reduced-motion:reduce)').matches){pc.globalAlpha=T.flash*.3;pc.fillStyle='#dfe8ff';pc.fillRect(0,0,W,H)}}}
 pc.restore()
}
// Drops on the water round the player.
function rainStep(T,dt,rnd){if(!T.sky||T.sky.wet==='cerah'||(T.drip=(T.drip||0)-dt)>0)return;T.drip=T.sky.wet==='ribut'?.16:.3;const a=T.a+(rnd()-.5)*1.5,d=.7+rnd()*2.4;T.rings.push({x:T.x+cos(a)*d,y:T.y+sin(a)*d,t:.35,fast:false,big:false})}

// ---- Menu ----
const skyPic=s=>{const c=s.wet!=='cerah',n=s.slot==='malam';return '<svg class="skyIc" viewBox="0 0 48 48" aria-hidden="true">'+(n?'<path d="M30 6a14 14 0 1 0 12 22A16 16 0 0 1 30 6z" fill="#fff0b8"/>':'<circle cx="'+(c?31:24)+'" cy="'+(c?16:s.slot==='siang'?24:30)+'" r="10" fill="'+(s.slot==='siang'?'#ffd84a':'#ff9c4a')+'"/>')+(c?'<path d="M13 34a8 8 0 0 1 1-16 11 11 0 0 1 21 3 7 7 0 0 1 0 13z" fill="'+(s.wet==='ribut'?'#8794a8':'#dfe9ee')+'"/><path d="M15 37l-2 6M34 37l-2 6" stroke="#7fd0ff" stroke-width="3" stroke-linecap="round"/>'+(s.wet==='ribut'?'<path d="M26 28l-6 9h5l-2 8 8-11h-5l3-6z" fill="#ffd84a"/>':'<path d="M24 37l-2 6" stroke="#7fd0ff" stroke-width="3" stroke-linecap="round"/>'):n?'':s.slot==='siang'?'':'<path d="M4 38h40" stroke="#ffd9a0" stroke-width="3" stroke-linecap="round"/>')+'</svg>'};
const foundKind=id=>user.owned.some(n=>designOf(n)===id)||user.met?.includes(id);
function skyBar(){
 const s=skyNow(),l=legendNow(s),on=groupsNow(s),e=on.flatMap(k=>epicBy[k]),wet=s.wet==='cerah'?nextShower():'';
 return '<section class="sky '+s.slot+' '+s.wet+'">'+skyPic(s)+'<div><b>'+hoursOf[s.slot][0]+' · '+wets[s.wet]+'</b><small>'+(s.wetNow?wets[s.wet]+' lagi '+spell(s.left):'Bertukar dalam '+spell(s.left))+(wet?' · Hujan dijangka '+wet:'')+'</small></div>'+(l?'<div class="legendOn">'+(foundKind(l.id)?'<img alt="" src="thumb/'+(l.id+1)+'.webp">':'<strong>?</strong>')+'<b>Legendary sedang keluar!</b></div>':'<div class="epicOn"><b>'+e.length+' jenis Epic</b><small>sedang keluar</small></div>')+'<button id="skyList">Jadual</button></section>'
}
function skyList(){
 const pic=id=>'<div class="q'+rarity(id)+'">'+(foundKind(id)?'<img loading="lazy" alt="" src="thumb/'+(id+1)+'.webp"><small>'+catalog[id]+'</small>':'<strong>?</strong><small>Belum jumpa</small>')+'</div>',now=groupsNow(skyNow());
 show('Jadual ikan sawah','<p class="lead">Setiap kumpulan ada tempat kegemaran dalam sawah. Tempat tu rahsia sampai awak jumpa seekor.</p><h3 class="r4">Mythic</h3><section class="herd">'+looksOf(4).map(id=>'<div class="q4">'+(foundKind(id)?'<img alt="" src="thumb/'+(id+1)+'.webp"><small>'+catalog[id]+'</small>':'<strong>?</strong>')+'<em>Paling jarang. Bila-bila masa, di mana-mana</em></div>').join('')+'</section><h3 class="r3">Legendary</h3><p class="lead">Paling senang jumpa pada waktunya. Luar waktu pun ada peluang kecil!</p><section class="herd">'+legends.map(l=>'<div class="q3">'+(foundKind(l.id)?'<img alt="" src="thumb/'+(l.id+1)+'.webp"><small>'+catalog[l.id]+'</small>':'<strong>?</strong>')+'<em>'+hintOf(l.id)+(foundKind(l.id)||user.spots?.includes('L'+l.id)?'<br>'+zoneName[l.zone]:'')+'</em></div>').join('')+'</section>'
  +Object.keys(epicBy).map(k=>{const met=user.spots?.includes(k)||epicBy[k].some(foundKind);return '<h3>'+(k==='hujan'?'Masa hujan':hoursOf[k][0]+' <small>'+hourText(hoursOf[k][1])+' hingga '+hourText(hoursOf[k][2])+'</small>')+(now.includes(k)?' <span class="nowOn">Sekarang</span>':'')+'</h3><p class="lead">'+(met?'Suka '+zoneName[zones[k]]+'.':'Tempat: ???')+'</p><section class="herd">'+[...epicBy[k],...wildBy[k]].map(pic).join('')+'</section>'}).join('')
  +'<p class="lead">Waktu Malaysia. Cuaca ikut ramalan MET Malaysia untuk Kuala Lumpur (data.gov.my), jadi hujan dalam game tak semestinya sama dengan luar rumah awak. '+(forecast.days[mytDay(Date.now()).key]?'Ramalan hari ini sudah diterima.':'Ramalan hari ini belum diterima, cuaca ikut jadual game.')+'</p><button id="skyBack" class="gold">Kembali</button>');
 $('skyBack').onclick=tripMenu
}
