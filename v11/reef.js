// The last errors of this visit, for a bug report (bug.js).
window.oops=[];addEventListener('error',e=>{if(e.message)oops.push((e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno).slice(0,140));if(oops.length>2)oops.shift()});addEventListener('unhandledrejection',e=>{oops.push(('janji: '+(e.reason?.message||e.reason)).slice(0,140));if(oops.length>2)oops.shift()});
// A picture on the page that did not arrive is asked for again, three times at most, instead of staying blank.
addEventListener('error',e=>{const im=e.target;if(im?.tagName!=='IMG'||im.onerror||!/\.webp/.test(im.src))return;const n=+(im.dataset.again||0)+1,src=im.src.split('?')[0];if(n>3)return;im.dataset.again=n;setTimeout(()=>{if(im.isConnected&&im.src.split('?')[0]===src)im.src=src+'?r='+n},700*n)},true);
const $=id=>document.getElementById(id),cv=$('tank'),g=cv.getContext('2d'),{sin,cos,PI}=Math;
let w,h,t=0,last=0,stop=false,focus=false,blend=0,scale=1,pan=0,py=0,rings=[],phase=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function resize(){w=cv.clientWidth||innerWidth;h=cv.clientHeight||innerHeight;const fine=resize.hd,d=Math.min(fine?3:2,devicePixelRatio,(fine?2500:1800)/Math.max(w,h));cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0)}
onresize=resize;resize();
const particles=Array.from({length:105},()=>[Math.random(),Math.random(),Math.random()]);
function water(){
 g.clearRect(0,0,w,h);
 g.save();g.globalCompositeOperation='screen';
 for(let i=0;i<14;i++){
 const x=w*(.09+i*.066+.04*sin(.28*t+i*5)),b=w*(.025+.072*(1+cos(i*4))),dx=h*(-.27+.024*i);
 let light=g.createLinearGradient(x,0,x+dx,h*.83);light.addColorStop(0,'rgba(171,255,233,'+(.032+.025*cos(i+t*.6))+')');light.addColorStop(1,'rgba(90,230,221,0)');
 g.fillStyle=light;g.beginPath();g.moveTo(x,0);g.lineTo(x+b*.34,0);g.lineTo(x+dx+b,h);g.lineTo(x+dx-b*.25,h);g.fill()
 }
 g.restore();
 for(let i=0;i<36;i++){
 const side=i%2?1:-1,L=h*(.12+.29*(1+sin(i*7))*.5),base=(side>0?0:w)+side*w*.21*(.5+.5*sin(i*29)),a=side*w*.08*sin(i*2.7)+L*.055*sin(t*.54+i);
 g.fillStyle=i<20?'#06243178':'#01151fd1';g.beginPath();g.moveTo(base,h);g.bezierCurveTo(base-a,h-L*.5,base+a,h-L*.64,base+a*1.3,h-L);g.bezierCurveTo(base+a+w*.04,h-L*.57,base-a+w*.05,h-L*.4,base+12,h);g.fill()
 }
 for(const [u,v,r] of particles){
 const x=u*w+sin(t*.65+v*70)*9,y=h*((v-t*(.009+.026*r))%1+1)%h;
 g.beginPath();g.arc(x,y,r>.91?2+2*sin(7*u)**2:.45+r*.95,0,2*PI);
 if(r>.91){g.strokeStyle='#c5fff535';g.stroke();g.fillStyle='#dfffff80';g.fillRect(x-1,y-2,1.4,1)}
 else{g.fillStyle='rgba(203,255,249,'+(.08+.33*r)+')';g.fill()}
 }
 rings=rings.filter(a=>t-a[2]<1.4);
 for(const [x,y,start] of rings){let d=t-start;g.strokeStyle='rgba(220,255,249,'+(.36*(1-d/1.4))+')';g.beginPath();g.arc(x,y,d*58,0,PI*2);g.stroke()}
}
// The head stays rigid. Travelling waves along the spine drive the tail.
const layer=document.createElement('canvas'),c=layer.getContext('2d');
layer.width=layer.height=1000;
// px: how many real pixels wide the fish will be on the glass. Painting more than that only warms the phone.
function pose(src=original,ctx=c,time=t,step=4,px=1000,amp=1){ // amp 0: the fish as it was drawn
 const can=ctx.canvas,R=src.width>1000?src.width/1000:1,want=clamp(Math.ceil(px/100)*100,300,1000*R); // R: a picture of HD is finer than the 1000 units it is drawn in
 if(want>can.width||want<can.width-200)can.width=can.height=want;
 const k=can.width/1000;ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,1000,1000);
 // One unmodified draw call for the head and gill area.
 const neck=300,half=src.half||500; // half: how far the picture reaches above and below the middle
 ctx.drawImage(src,0,(500-half)*R,neck*R,2*half*R,0,500-half,neck,2*half);
 const beat=3.55*time+.36*sin(time);
 function joint(x){
  const u=clamp((x-neck)/(920-neck),0,1),v=clamp((x-655)/265,0,1);
  // Ease in behind the gills. Match the original caudal beat at the tip.
  const a=Math.min(1,u/.32),flex=a*a*(3-2*a);
  const phase=beat-4.1*u+1.1;
  const y=flex*(10+14*u)*sin(phase)+7*v*v*sin(beat*1.7-u);
  const sway=3.5*flex*(1-u)*sin(phase+.7);
  return [x+amp*(sway-17*v*v*(1+cos(beat-2))),amp*y,1+amp*(.025*u*u*sin(beat-4*u)-.041*v*v*(1+cos(beat-2)))]
 }
 // Every strip starts and ends exactly on a pixel, and the part of the photograph that belongs there is looked up for it.
 // Edges in the middle of a pixel show as lines across the fish on an iPhone.
 let x=neck,at=joint(x),to=joint(x+step),here=[neck,0,1],p=neck*k;const wide=Math.max(3,Math.round(step*k)),stop=Math.floor(joint(968)[0]*k);
 while(p<stop){
  const q=Math.min(stop,p+wide),X=q/k;
  while(to[0]<X&&x<968){x+=step;at=to;to=joint(x+step)}
  const u=clamp((X-at[0])/(to[0]-at[0]||1),0,1),next=[x+u*step,at[1]+(to[1]-at[1])*u,at[2]+(to[2]-at[2])*u];
  ctx.setTransform(k,k*(next[1]-here[1])/(X-p/k),0,k*here[2],p,k*(500+here[1]));
  ctx.drawImage(src,here[0]*R,(500-half)*R,(next[0]-here[0])*R,2*half*R,0,-half,X-p/k,2*half);
  here=next;p=q
 }
 ctx.setTransform(k,0,0,k,0,0)
}
let arenaOn=false,tripOn=false;
// Phones with a 90 or 120 Hz screen need no more than about 60 pictures a second, the main menu 30, and next to none behind a box.
let drawn=0;const still=()=>panel.open?900:28;
function render(now){
 const menuOn=!opening&&!arenaOn&&!$('hub').hidden;
 if(now-drawn<(menuOn?still():10)){requestAnimationFrame(render);return}
 drawn=now;
 if(arenaOn){last=now;drawArena(now);requestAnimationFrame(render);return}
 if(typeof rackOn!=='undefined'&&rackOn){last=now;drawTanks(now);requestAnimationFrame(render);return}
 if(!opening && !$("hub").hidden){drawLive(now);requestAnimationFrame(render);return}
 if(window.kailOn){last=now;kailDraw(now);requestAnimationFrame(render);return} // the fishing festival (pancing.js)
 if(tripOn){last=now;drawTrip(now);requestAnimationFrame(render);return}
 if(typeof farmOn!=='undefined'&&farmOn){last=now;drawFarm(now);requestAnimationFrame(render);return}
 if(typeof pvpOn!=='undefined'&&(rackOn||pvpOn)){last=now;requestAnimationFrame(render);return}
 const dt=Math.min(.06,(now-last)/1000);last=now;if(!stop)t+=dt;
 blend+=(Number(focus)-blend)*(1-Math.exp(-dt*6));
 const size=Math.min(w*.85,h*(h<520?.59:.53))*(active<0?1:sizeOf(active));
 const big=isGiant(active);if(!stop&&!focus)phase+=dt/(8+3*w/size);
 water();if(!big)pose(original,c,t,size*scale<h*.45?6:4,size*1.2*(1+(scale-1)*blend)*cv.width/w);
 // Change direction outside the glass to preserve the exact side profile.
 const trip=Math.floor(phase+.5),u=phase-trip,face=trip%2?-1:1;
 const drift=u*.34+Math.sign(u)*.39*(2*Math.abs(u))**6;
 const box=size*500/420;if(big&&!stop)giantLive(dt,focus?0:Math.max(.05,(w/2-size*.62)/box),'tangki');
 const x=big?w/2+GS.x*box*(1-blend)+pan*blend:w/2-face*drift*(w+size*1.2)*(1-blend)+pan*blend;
 const y=h*.505+(sin(t*.81)*h*.023+sin(t*.36)*h*.032)*(1-blend)+py*blend;
 const s=size/420*(1+.032*sin(t*.66)*(1-blend)+(scale-1)*blend);
 g.save();g.translate(x,y);g.scale(face*s,s);g.rotate(tilt);
 g.shadowColor="#00121966";g.shadowBlur=16;g.shadowOffsetY=10;if(big){GA.box=[x,y,size];g.scale(face,1);giantAt(g,500,box*cv.width/w,original)}else g.drawImage(layer,-250,-250,500,500);g.restore();
 requestAnimationFrame(render)
}
function mode(on){focus=on;pan=py=0;scale=on?1.1:1;$('zoom').value=scale*100;$('zoom').hidden=!on;
 $('focus').setAttribute('aria-pressed',on);$('swim').setAttribute('aria-pressed',!on);$('hint').textContent=on?'Seret ikan · Cubit untuk zum':'Cubit untuk zum · Sentuh air untuk riak';
 if(!on)phase=Math.round(phase)}
$('focus').onclick=()=>mode(true);$('swim').onclick=()=>mode(false);
$('pause').onclick=()=>{stop=!stop;$('pause').textContent=stop?'▶':'Ⅱ';$('pause').setAttribute('aria-label',stop?'Sambung':'Jeda')};
$('zoom').oninput=e=>scale=e.target.value/100;
const fingers=new Map(),distance=()=>{const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);if(!stop)rings.push(innerHeight>innerWidth?[e.y,innerWidth-e.x,t]:[e.x,e.y,t]);if(user.owned.length&&fingers.size===2&&!focus)mode(true)};
cv.onpointermove=e=>{const p=fingers.get(e.pointerId);if(!p)return;const d=fingers.size===2?distance():0;fingers.set(e.pointerId,e);
 if(d&&focus){scale=clamp(scale*distance()/d,.8,1.75);$('zoom').value=100*scale}
 else if(focus){pan=clamp(pan+(innerHeight>innerWidth?e.y-p.y:e.x-p.x),-w*.36,w*.36);py=clamp(py+(innerHeight>innerWidth?p.x-e.x:e.y-p.y),-h*.17,h*.17)}};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>fingers.delete(e.pointerId);
const bounds=[[103,247,1060,720,false],[82,169,1067,892,true],[116,254,1009,728,true],[46,172,1163,868,true],[30,163,1184,870,true],[46,176,1112,843,true],[74,193,1115,803,false],[45,184,1163,868,true],[59,90,1132,1037,true],[46,207,1153,841,true],[47,172,1115,875,true],[69,177,1108,888,true],[42,196,1147,855,true],[37,184,1180,803,true],[34,254,1150,777,true],[40,218,1158,834,true],[67,199,1113,857,true],[39,177,1175,953,true],[25,197,1207,884,true],[36,198,1184,846,false]];
const catalog='Gold Eclipse|Aqua Galaxy|Sakura Pearl|Sunburst Koi|Blue Lemon Koi|Strawberry Cream Koi|Red Crown|Blue Marble|Peach Galaxy|Blue Ember|Multicolor Koi|Copper Blossom|Coral Mask|Galaxy Flare|Ruby Glass|Black Phantom Gold|Arctic Koi|Midnight Blush|Crimson Sunset|Black Sakura'.split('|');
const additions=[["Silver Dragon",[0,0,1016,712,true]],["Rose Midnight",[0,0,1016,634,false]],["Peach Koi",[0,0,1016,955,false]],["Mango Bloom",[0,0,1016,752,false]],
 ["Blue Butterfly",[0,0,1016,757,true]],["Lavender Frost",[0,0,1016,916,true]],["Ivory Confetti",[0,0,1016,725,false]],["Golden Mosaic",[0,0,1016,716,true]],
 ["Ruby Spikes",[0,0,1016,832,false]],["Neon Thorn",[0,0,1016,788,false]],["Scarlet Thorn",[0,0,1016,801,false]],["Moon Silk",[0,0,1016,906,false]],
 ["Turquoise Wave",[0,0,1016,733,true]],["Coral Sun",[0,0,1016,718,false]],["Red Velvet",[0,0,1016,715,false]],["Copper Koi",[0,0,1016,766,false]],
 ["Solar Ember",[0,0,1016,732,false]],["Candy Prism",[0,0,1016,742,false]],["Ice Armour",[0,0,1016,644,false]],["Cotton Candy",[0,0,1016,708,true]],
 ["Festival Koi",[0,0,1016,723,true]],["Lemon Reef",[0,0,1016,712,true]],["Blazing Tide",[0,0,1016,728,true]],["Azure Knight",[0,0,1016,721,true]],
 ["Snow Pearl",[0,0,1016,737,true]],["Maple Koi",[0,0,1016,757,false]],["Rose Galaxy",[0,0,1016,718,true]],["Honey Panda",[0,0,1016,705,true]],
 ["Sunset Peach",[0,0,1016,768,false]],["Ghost Ray",[0,0,1016,761,true]],["Golden Night",[0,0,1016,828,true]],["Scarlet Silk",[0,0,1016,952,false]],
 ["Rainbow Blaze",[0,0,1016,791,true]],["Mint Mosaic",[0,0,1016,717,false]],["Champagne",[0,0,1016,802,true]],["Aqua Shadow",[0,0,1016,739,true]],
 ["Rosy Tide",[0,0,1016,733,true]],["Electric Ember",[0,0,1016,782,true]],["Lemon Pearl",[0,0,1016,776,true]],["Silver Flame",[0,0,1016,764,true]],
 ["Cobalt Ribbon",[0,0,1016,905,true]],["Midnight Spark",[0,0,1016,709,false]],["Ruby Mosaic",[0,0,1016,724,true]],["Golden Iris",[0,0,1016,814,true]],
 ["Pastel Rainbow",[0,0,1016,739,true]],["Blue Fiesta",[0,0,1016,757,true]],["Prism Knight",[0,0,1016,781,true]],["Bumblebee",[0,0,1016,778,true]],
 ["Black Moon",[0,0,1016,931,false]],["Sapphire Trim",[0,0,1016,728,true]],["Glacier Koi",[0,0,1016,890,true]],["Crimson Lagoon",[0,0,1016,942,true]],
 ["Mosaic Petal",[0,0,1016,671,true]],["Neon Inferno",[0,0,1016,854,false]],["Snow Canvas",[0,0,1016,914,true]],["Sakura Storm",[0,0,1016,991,false]],
 ["Sapphire Blaze",[0,0,1016,971,false]],["Royal Crimson",[0,0,1016,887,true]],["Candy Nebula",[0,0,1016,795,false]],["Rainbow Jewel",[0,0,1016,775,true]],
 ["Emerald Phoenix",[0,0,1016,932,true]],["Silver Mist",[0,0,1016,999,false]],["Crystal Flare",[0,0,1016,937,true]],["Sunlit Lagoon",[0,0,1016,796,true]],
 ["Tangerine Tide",[0,0,1016,758,true]],["Ruby Frost",[0,0,1016,778,true]],["Cobalt Sun",[0,0,1016,835,true]],["Scarlet Crown",[0,0,1016,899,true]],
 ["Obsidian Gold",[0,0,1016,1015,false]],["Coral Aurora",[0,0,1013,1016,true]],["Peach Veil",[0,0,1016,947,false]],["Velvet Pearl",[0,0,1016,780,false]],
 ["Silver Willow",[0,0,1016,748,false]],["Ruby Confetti",[0,0,1016,839,true]],["Sapphire Sunrise",[0,0,1016,850,false]],
 ["Azure Tiger",[0,0,1016,590,false]],["Mango Tide",[0,0,1016,701,true]],["Ivory Phantom",[0,0,1016,780,true]],["Crimson Eclipse",[0,0,1016,867,true]],
 ["Ruby Crown",[0,0,1016,652,false]],["Koi Aurora",[0,0,1016,623,true]],["Pearl Firework",[0,0,1016,710,true]],["Amber Frost",[0,0,1016,696,false]],
 ["Royal Lagoon",[0,0,1016,700,true]],["Prism Inferno",[0,0,1016,679,false]],["Jade Ember",[0,0,1016,667,false]],["Ivory Sunburst",[0,0,1016,683,false]],
 ["Cobalt Sunset",[0,0,1016,724,true]],["Coral Halo",[0,0,1016,698,true]],["Sapphire Mantle",[0,0,1016,845,true]],["Midnight Veil",[0,0,1016,754,true]],
 ["Blue Bandit",[0,0,1016,752,false]],["Violet Frost",[0,0,1016,664,true]],["Glacier Blue",[0,0,1016,679,true]],["Apricot Silk",[0,0,1016,910,false]],
 ["Lemon Frost",[0,0,1016,797,false]],["Solar Knight",[0,0,1016,774,true]],["Porcelain Tide",[0,0,1016,656,true]],["Scarlet Comet",[0,0,1016,688,false]],
 ["Garnet Lace",[0,0,1016,834,true]],["Koi Confetti",[0,0,1016,666,true]],["Silver Phantom",[0,0,1016,656,true]],["Obsidian Mint",[0,0,1016,647,true]],
 ["Merdeka Star",[0,0,1016,695,true]],["Crimson Star",[0,0,1016,713,true]],["Pusaka Hitam",[0,0,1016,891,true]],
 // The fish of the three sets in Buku Sawah (harta.js).
 ["Ais Kepal",[0,0,1016,871,false]],["Batik Nenek",[0,0,1016,867,false]],["Songket Merah",[0,0,944,1016,false]],
 // New Year edition (support.js, server/edisi.sql), the giant (giant.js).
 ["Raja Lubuk",[0,0,1016,707,false]],
 // Joran Atuk (pancing.js), in the order of kailFish. KINDS: how many there are without the festival.
 ["Kain Perca",[0,0,1016,837,true]],
 ["Sirap Limau",[0,0,1016,916,true]],
 ["Oren Tembikar",[0,0,1016,760,false]],
 ["Kaca Biru",[0,0,1016,738,true]],
 ["Pinggan Nenek",[0,0,1016,694,false]],
 ["Kipas Merah",[0,0,1016,956,true]],
 ["Kunyit Hutan",[0,0,1016,871,false]],
 ["Sisik Arang",[0,0,1016,755,false]],
 ["Topeng Putih",[0,0,1016,790,false]],
 ["Susu Pandan",[0,0,1016,743,true]],
 ["Embun Malam",[0,0,1016,733,true]],
 ["Batu Delima",[0,0,1016,734,true]],
 ["Ombak Biru",[0,0,1016,880,true]],
 ["Gulai Lemak",[0,0,1016,814,true]],
 ["Kain Bendera",[0,0,1016,881,false]],
 ["Awan Petang",[0,0,1016,889,true]],
 ["Batu Sungai",[0,0,1016,849,true]],
 ["Arang Candi",[0,0,1016,928,true]],
 ["Duri Hitam",[0,0,1016,962,false]],
 ["Bandung Ais",[0,0,1016,903,false]],
 ["Karat Besi",[0,0,1016,736,true]],
 ["Zirah Laut",[0,0,1016,677,false]],
 ["Lampu Raya",[0,0,1016,760,true]],
 ["Batik Biru",[0,0,1016,722,true]],
 ["Saga Hitam",[0,0,1016,784,true]],
 ["Kuih Lapis",[0,0,1016,749,false]],
 ["Kunyit Susu",[0,0,1016,718,false]],
 ["Senja Oren",[0,0,1016,820,true]],
 ["Senja Pelabuhan",[0,0,1016,910,false]],
 ["Malam Raya",[0,0,1016,834,true]],
 ["Lumut Emas",[0,0,1016,857,true]],
 ["Daun Luruh",[0,0,1016,873,false]],
 ["Kompang Merah",[0,0,1016,817,true]],
 ["Lembayung",[0,0,1016,923,true]],
 ["Bara Purba",[0,0,1016,991,true]],
 ["Langit Pagi",[0,0,1016,927,true]],
 ["Ekor Bara",[0,0,1016,961,false]],
 ["Layang Layang",[0,0,1016,913,true]],
 ["Tenun Merah",[0,0,1016,888,true]],
 ["Bara Kampung",[0,0,1016,950,true]],
 ["Bunga Kertas",[0,0,1016,836,true]],
 ["Badut Rintik",[0,0,1016,957,true]],
 ["Percik Tinta",[0,0,1016,800,true]],
 ["Isi Langsat",[0,0,1016,828,false]],
 ["Jambu Air",[0,0,1016,703,true]],
 ["Buluh Muda",[0,0,1016,776,false]],
 ["Kain Pelikat",[0,0,1016,824,true]],
 ["Titis Dakwat",[0,0,1016,855,false]],
 ["Cat Tumpah",[0,0,1016,873,true]],
 ["Cili Padi",[0,0,1016,732,true]],
 ["Asap Dapur",[0,0,1016,741,true]],
 ["Pasar Malam",[0,0,1016,781,false]],
 ["Gerimis Hutan",[0,0,1016,885,true]],
 ["Saga Rimba",[0,0,1016,909,false]],
 ["Hujan Arang",[0,0,1016,845,true]],
 ["Payung Merah",[0,0,1016,909,false]],
 ["Emas Lama",[0,0,1016,848,true]],
 ["Pucuk Rebung",[0,0,1016,725,false]],
 ["Laut Malam",[0,0,1016,841,true]],
 ["Pesta Merdeka",[0,0,1016,864,true]],
 ["Kipas Merak",[0,0,1016,909,false]],
 ["Wau Bulan",[0,0,1016,674,true]],
 ["Bara Hitam",[0,0,1016,873,true]],
 ["Malam Ribut",[0,0,1016,934,false]],
 ["Kilat Biru",[0,0,1016,873,true]],
 ["Mahkota Rimba",[0,0,1016,959,false]],
 ["Merak Kayangan",[0,0,1016,695,true]],
 ["Porselin Raja",[0,0,1016,696,true]],
 ["Kabus Pagi",[0,0,1016,828,true]],
 ["Salji Kinabalu",[0,0,1016,878,true]],
 ["Batik Rimba",[0,0,1016,892,true]],
 ["Nasi Kunyit",[0,0,1016,783,false]],
 ["Wayang Kulit",[0,0,1016,811,false]],
 ["Topeng Naga",[0,0,1016,686,false]],
 ["Mahkota Api",[0,0,1016,800,true]],
 ["Fajar Merah",[0,0,1016,953,false]],
 ["Kelopak Raya",[0,0,1016,913,true]],
 ["Taring Naga",[0,0,1016,999,false]],
 ["Api Unggun",[0,0,1016,986,true]],
 ["Bunga Api",[0,0,1016,998,false]],
 // Buku Baka (baka.js): only born from a secret pair.
 ["Senja Kampung",[0,0,1016,730,true]],
 ["Nila Berhias",[0,0,1016,770,true]],
 ["Puteri Kuning",[0,0,1016,789,false]],
 ["Bunga Rampai",[0,0,1016,735,false]],
 ["Harimau Malam",[0,0,1016,743,true]],
 ["Percik Bara",[0,0,1016,720,false]],
 ["Naga Batik",[0,0,1016,712,false]],
 ["Kunyit Emas",[0,0,1016,692,false]],
 ["Belang Rimba",[0,0,1016,689,false]],
 ["Pelangi Pagi",[0,0,1016,720,true]],
 ["Nila Pekat",[0,0,1016,656,false]],
 ["Ungu Diraja",[0,0,1016,678,true]],
 ["Layang Pagi",[0,0,1016,763,true]],
 ["Arang Bertuah",[0,0,1016,740,false]],
 ["Bintang Paya",[0,0,1016,659,true]],
 ["Muka Salji",[0,0,1016,740,true]],
 ["Kelip Malam",[0,0,1016,707,true]],
 ["Merah Putih",[0,0,1016,685,false]],
 ["Kipas Puteri",[0,0,1016,965,false]],
 ["Api Nila",[0,0,1016,724,true]],
 ["Bara Laut",[0,0,1016,716,false]],
 ["Kesumba Raya",[0,0,1016,683,true]],
 ["Gajah Awan",[0,0,1016,741,true]],
 ["Sutera Putih",[0,0,1016,830,true]],
 ["Panji Biru",[0,0,1016,701,true]],
 ["Perak Berapi",[0,0,1016,698,true]],
 ["Pucuk Pisang",[0,0,1016,731,true]],
 ["Api Purba",[0,0,1016,967,true]],
 ["Naga Liar",[0,0,1016,666,false]],
 ["Raja Sehari",[0,0,1016,690,true]],
 ["Tebuan Tanah",[0,0,1016,763,true]],
 // The giant of Joran Atuk (moyang.js): for whoever fills the whole album.
 ["Moyang Atuk",[0,0,1016,728,false]],
 ["Hulubalang",[0,0,1180,1132,false]]];
const KINDS=130,KAIL=80,pancingFish=id=>id>=KINDS&&id<KINDS+KAIL,BAKA1=KINDS+KAIL,BAKA=31,bakaFish=id=>id>=BAKA1&&id<BAKA1+BAKA,MOYANG=BAKA1+BAKA,HULU=MOYANG+1;
for(const [name,box] of additions){catalog.push(name);bounds.push(box)}
// IDs from 0 are catalog fish. Home-bred and wild fish (BRED and up) borrow a catalog design from their record.
const BRED=1000,BABY=49,shots={},growOf=id=>id>=BRED&&user.records?.[id]?.grow||null;
const designOf=id=>id<BRED?id:growOf(id)?BABY:clamp(user.records?.[id]?.look??0,0,catalog.length-1);
// A growing fish: which picture its shape comes from, and how big it is next to a grown one.
const picOf=id=>{const g=growOf(id);return g&&g.size>=MID?user.records[id].look:designOf(id)},sizeOf=id=>{const g=growOf(id);return g?.5+.5*g.size/100:user.owned.length?isGiant(id)?designOf(id)===HULU?1.5:BIG:1:.5};
const fishImg=id=>shots[id]&&growOf(id)?shots[id]:'fish/'+(designOf(id)+1)+'.webp',thumbImg=id=>shots[id]&&growOf(id)?shots[id]:'thumb/'+(designOf(id)+1)+'.webp';
const plainName=id=>growOf(id)?'Anak ikan':catalog[designOf(id)],fishName=id=>user.records?.[id]?.nickname||plainName(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const original=document.createElement('canvas'),source=original.getContext('2d');
original.width=original.height=1000;
let active=-1,requested=BABY,seq=0,started=false,tilt=0;
const menu=$('menu');
catalog.forEach((name,i)=>menu.add(new Option(name,i)));
// Crop a fish photo to the shared 1000px canvas, head on the left.
// HD: fish shown so large that the full drawing is kept (pixels of the canvas; all others 1000).
const HD={[HULU]:1400};
function normalise(img,id,ctx,N=ctx===source?HD[designOf(id)]||1000:0){
 if(N&&ctx.canvas.width!==N)ctx.canvas.width=ctx.canvas.height=N;if(N)ctx.setTransform(N/1000,0,0,N/1000,0,0);ctx.imageSmoothingQuality='high';
 const [x,y,w,h,mirror]=bounds[designOf(id)],k=Math.min(840/w,862/h);
 ctx.clearRect(0,0,1000,1000);ctx.save();ctx.translate(500,500);
 if(mirror)ctx.scale(-1,1);
 ctx.drawImage(img,x,y,w,h,-w*k/2,-h*k/2,w*k,h*k);ctx.restore();ctx.canvas.half=Math.min(500,Math.ceil(h*k/2)+4)
}
function choose(i){
 const id=requested=i>=BRED&&user.owned.includes(i)?i:(i+catalog.length)%catalog.length,token=++seq,img=growOf(id)?{}:new Image();
 menu.value=designOf(id);
 const put=ready=>{
  if(token!==seq)return;
  if(ready){if(original.width!==1000)original.width=original.height=1000;source.setTransform(1,0,0,1,0,0);source.clearRect(0,0,1000,1000);source.drawImage(ready,0,0);original.half=500}else normalise(img,id,source);
  active=id;phase=0;pan=py=0;blend=+focus;if(!!HD[designOf(id)]!==!!resize.hd){resize.hd=!!HD[designOf(id)];resize()}
  tilt=[.055,-.16,-.035,-.04,.036,-.06,.08,.055,.04,.04,.075,-.08,-.1,-.025,-.13,.03,-.035,.035,0,.08][designOf(id)]??0;
  $('name').textContent=fishName(id);$('name').className=fishName(id).length>16?'long':'';
  $('number').textContent='Ikan laga　·　'+(pancingFish(designOf(id))||designOf(id)===MOYANG?'Joran Atuk':designOf(id)===HULU?'Hulubalang':bakaFish(designOf(id))?'Buku Baka':String(designOf(id)+1).padStart(2,'0')+' / '+KINDS);
  cv.setAttribute('aria-label','Ikan laga '+fishName(id));
  $('hint').textContent=focus?'Seret ikan · Cubit untuk zum':'Cubit untuk zum · Sentuh air untuk riak';
  syncLobby();
  if(!started){started=true;requestAnimationFrame(render)}
 };
 const fail=()=>{if(token===seq)$('hint').textContent=notify("Gagal memuatkan ikan. Pilih semula.")};
 if(growOf(id)){growPicture(id).then(put,fail);return}
 img.onload=()=>put();img.onerror=fail;img.src=fishImg(id);
}
$('prev').onclick=()=>choose(requested-1);$('next').onclick=()=>choose(requested+1);
menu.onchange=()=>choose(+menu.value);
