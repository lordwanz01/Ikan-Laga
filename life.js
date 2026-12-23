function lightWater(){
 let hr=time/60,day=cl((S((hr-6.4)*PI/12)+.22)*2.8,0,1),gold=Math.exp(-(((hr-6.6)/1.15)**2))+Math.exp(-(((hr-18.3)/1.15)**2))
 let x=w/2+F*S((hr-6)*PI/12+.27-yaw),y=h/2-F*V/U+F*.11
 g.save()
 g.fillStyle='rgba(2,12,46,'+(.64*(1-day))+')';g.fillRect(0,0,w,h)
 let sky=g.createRadialGradient(x,y-F*.31,0,x,y-F*.31,F*.91)
 sky.addColorStop(0,'rgba(255,220,148,'+(.24*day+gold*.36)+')');sky.addColorStop(1,'#ffbe6800')
 g.fillStyle=sky;g.fillRect(0,0,w,h)
 if(!land())for(let j=1;j<=115;j++){
 let z=j/115,fade=.5+.5*S(j*34+t*2.1)
 g.fillStyle='rgba(255,232,177,'+(fade*(.15*day+.28*gold)*(1-z))+')'
 g.fillRect(x+(C(j*431)*.19+.021*S(j+t))*F*(z+.25),y+F*(z*.65+.002*C(j+t)),F*(.005+fade*.046),1.2)
 }
 g.restore()
}
function netEffects(s,dip,lift,e){
 if(!e)return
 g.save();g.scale(s,s)
 if(lift){
 g.save();g.globalAlpha=lift
 g.beginPath();g.moveTo(-.28,.018);g.quadraticCurveTo(0,.18,.28,.018);g.bezierCurveTo(.124,.35,-.124,.35,-.28,.018);g.clip()
 let gr=g.createLinearGradient(0,.07,0,.26);gr.addColorStop(0,'#05252893');gr.addColorStop(.5,'#1135374c');gr.addColorStop(1,'#0a2229ba');g.fillStyle=gr;g.fillRect(-.3,0,.6,.3)
 g.strokeStyle='#cef3e932';g.lineWidth=.001
 for(let j=-25;j<=25;j++)for(let sign of [-1,1]){g.beginPath();g.moveTo(j*.018,0);g.quadraticCurveTo(j*.015+sign*.09,.14,j*.008+sign*.15,.28);g.stroke()}
 g.restore();g.strokeStyle='#e7f4e8ac';g.lineWidth=.003;g.beginPath();g.ellipse(0,0,.292,.102,0,0,PI);g.stroke()
 }
 if(e<.65)for(let j=0;j<46;j++){
 let a=j*4.2,u=cl((e-.06-.06*S(j))/.48,0,1),r=.26+u*(.09+.055*C(j))
 g.fillStyle='rgba(220,255,250,'+(.78*(1-u))+')';g.beginPath();g.ellipse(C(a)*r,S(a)*r*.37-.1*dip-u*(1-u)*(.38+.29*S(37*j)),.0025,.006,.4*C(j),0,T);g.fill()
 }
 g.restore()
}
let save={bucket:[],home:[],eggs:[],count:0}
try{if(localStorage.bettaV4)save=JSON.parse(localStorage.bettaV4)}catch{}
function sync(){
 if(window.refreshStock)refreshStock()
 $('#bucket').textContent='Baldi · '+save.bucket.length
 try{localStorage.bettaV4=JSON.stringify(save);localStorage.paya3=JSON.stringify(bag)}catch{info('Storan penuh · Sesi ini sahaja')}
}
sync()
function specimen(i,gen=1){
 let cm=4.1+R()*2.7
 return {i,gen,sex:save.count%2?'Betina':'Jantan',cm:cm.toFixed(1),weight:(cm**3*.011).toFixed(2),beauty:Math.floor(60+R()*40),power:Math.floor(45+R()*55),origin:sites[loc]+' · '+period[p],fed:0}
}
function card(f,home){
 return '<div class="'+(home?'tank':'portrait')+'"><img src="'+pics[f.i].src+'"></div><p>'+f.origin+'<br>'+['HMPK','Halfmoon','Crowntail','Alien','Dumbo Ear'][types[f.i]]+' · '+f.sex+' · '+(f.i===16?'Epik':f.i<12?'Jarang':'Biasa')+'<br>'+f.cm+' cm · '+f.weight+' g · F'+f.gen+'</p><section><article>Kecantikan '+f.beauty+'</article><article>Tempur '+f.power+'</article></section><em>'+(f.line||'Induk asal')+' · Statistik simulasi</em>'
}
function btn(label,action){return '<button class=gold onclick="'+action+'">'+label+'</button>'}
function landCatch(i){
 let f=specimen(i)
 show(names[i],card(f,false)+'<button class=gold id=keep>Simpan dalam baldi</button>')
 d.lastChild.textContent='Lepaskan'
 $('#keep').onclick=()=>{save.bucket.push(f);save.count++;bag[i]=(bag[i]||0)+1;sync();tick();d.close();info('Disimpan · Tekan Rumah untuk pindahkan ikan')}
}
const full=f=>Date.now()-f.fed<3600000
function base(home){
 if(casting)return
 let a=home?save.home:save.bucket
 let body=view3(home)+'<button onclick="storeFront()">Kedai · '+save.coins+' syiling</button>'
 body+=home?btn('Pindahkan dari baldi ('+save.bucket.length+')','base(0)'):btn('Ke rumah','base(1)')
 if(home)body+=save.eggs.map((egg,j)=>Date.now()>=egg.at?btn('Anak menetas · Masuk bekas','hatch('+j+')'):'<p>Telur menetas dalam <span data-end="'+egg.at+'">'+Math.ceil((egg.at-Date.now())/1000)+'</span> saat</p>').join('')
 show(home?'Rumah · '+a.length+' bekas':'Baldi · '+a.length,body+(a.length?'<p>'+(home?'Pilih bekas untuk jaga ikan':'Pilih ikan untuk dibawa pulang')+'</p><section>'+a.map((f,j)=>'<button onclick="inspect('+home+','+j+')"><img src="'+pics[f.i].src+'">'+names[f.i]+'<em>'+f.sex+' · '+(home?full(f)?'Kenyang':'Lapar':f.cm+' cm')+'</em></button>').join('')+'</section>':'<p>'+(home?'Belum ada ikan di rumah.':'Baldi kosong. Cedok dan simpan ikan dulu.')+'</p>'))
}
setInterval(()=>{if(d.open)for(let el of d.querySelectorAll('[data-end]')){let s=Math.ceil((+el.dataset.end-Date.now())/1000);if(s<=0){base(1);break}el.textContent=s}},500)
function inspect(home,j){
 let f=(home?save.home:save.bucket)[j]
 show(names[f.i],card(f,home)+(home&&window.enter?btn('Lihat ikan 360°','enter(3,'+j+')'):'')+(home?extra(j):'')+(home?(full(f)?'<p>Kenyang · Makan setiap 1 jam</p>'+btn('Pilih pasangan','pair('+j+')'):btn('Beri makan','feed('+j+')')):btn('Pindah ke bekas di rumah','moveFish('+j+')'))+'<button onclick="base('+home+')">'+(home?'Semua bekas':'Baldi')+'</button>')
}
function moveFish(j){save.home.push(save.bucket.splice(j,1)[0]);sync();inspect(1,save.home.length-1)}
function feed(j){if(!save.food)return storeFront();save.food--;save.home[j].fed=Date.now();sync();inspect(1,j)}
function pair(j){
 let a=save.home[j],opts=save.home.map((f,k)=>f.sex!==a.sex&&full(f)&&!(f.until>Date.now())?btn(names[f.i]+' · '+f.sex,'breed('+j+','+k+')'):'').join('')
 show('Pembiakan',(a.until>Date.now()?'Induk berehat sebentar.':opts||'Beri makan kepada seekor jantan dan seekor betina dahulu.')+'<button onclick="base(1)">Semua bekas</button>')
}
function breed(j,k){
 let a=save.home[j],b=save.home[k],f=specimen(R()<.5?a.i:b.i,Math.max(a.gen,b.gen)+1)
 for(let key of ['beauty','power'])f[key]=cl(Math.round((a[key]+b[key])/2+R()*10-4),1,100)
 f.origin='Ternakan rumah';f.line=names[a.i]+' × '+names[b.i];f.cm='1.2';f.weight='0.02'
 a.until=b.until=Date.now()+60000;save.eggs.push({f,at:Date.now()+20000});save.count++;sync();base(1)
}
function hatch(j){let egg=save.eggs[j];if(Date.now()<egg.at)return;save.home.push(egg.f);save.eggs.splice(j,1);sync();inspect(1,save.home.length-1)}
