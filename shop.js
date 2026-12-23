save.coins??=100;save.food??=8
function storeFront(){
 show('Kedai ikan','<small>'+save.coins+' SYILING · '+save.food+' MAKANAN</small>'+btn('Beli 5 makanan · 10 syiling','buy(-1)')+'<section>'+[4,9,16,6].map(i=>'<button onclick="buy('+i+')"><img src="'+pics[i].src+'">'+names[i]+'<em>80 syiling</em></button>').join('')+'</section><p>Jual ikan atau sertai pertandingan melalui bekas di rumah.</p>')
}
function buy(i){
 let cost=i<0?10:80
 if(save.coins<cost)return show('Syiling tak cukup','Jual ikan dari bekas di rumah.')
 save.coins-=cost
 if(i<0)save.food+=5
 else{let f=specimen(i);f.origin='Kedai ikan';save.home.push(f);save.count++}
 sync();storeFront()
}
function sale(j,ok){
 let f=save.home[j],price=Math.round(f.beauty*.6)
 if(!ok)return show('Jual '+names[f.i]+'?',card(f,false)+btn('Sahkan · '+price+' syiling','sale('+j+',1)'))
 save.home.splice(j,1);save.coins+=price;sync();base(1)
}
function compete(j){
 let f=save.home[j];if(!full(f))return show('Ikan lapar','Beri makan dahulu.')
 if(f.showAt>Date.now())return show('Rehat','Cuba lagi dalam '+Math.ceil((f.showAt-Date.now())/1000)+' saat.')
 let score=f.beauty+(f.water>Date.now()?5:0),rank=1+[0,1,2,3].filter(()=>60+R()*41>score).length,prize=[0,100,60,30,15,5][rank]
 f.showAt=Date.now()+60000;save.coins+=prize;sync()
 show('Tempat ke-'+rank,'<img src="'+pics[f.i].src+'"><p>'+names[f.i]+' · '+score+' mata<br>Hadiah '+prize+' syiling</p>'+btn('Semua bekas','base(1)'))
}
function wash(j){save.home[j].water=Date.now()+3600000;sync();inspect(1,j)}
function extra(j){let f=save.home[j];return '<section><button onclick="wash('+j+')">'+(f.water>Date.now()?'Air bersih ✓':'Tukar air')+'</button><button onclick="compete('+j+')">Pertandingan</button><button onclick="sale('+j+',0)">Jual ikan</button><button onclick="storeFront()">Kedai</button></section>'}
function view3(h){return window.enter?btn(h?'Jelajah rumah 3D':'Lihat baldi 3D','enter('+(h?1:2)+')'):''}
try{start3D()}catch(error){console.error(error);$('canvas').style.opacity=1;c.style.opacity=1;$('#settings').onclick=()=>menu(3);requestAnimationFrame(run);info('Mod ringan · WebGL tidak tersedia')}
