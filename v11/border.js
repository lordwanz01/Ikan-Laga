// Profile borders: a ring around the fish of each player, on the main screen, in the profile and in the talk, and the switches for what the talk shows about him.
// The server (server/border.sql) keeps the choice and checks the borders that are paid for or won; the others are worked out here from the save.
{
 // id, name, how to get it, the kind of light (css: fx-…), and where its jewels sparkle, in % of the picture.
 const list=[['kayu','Kayu','Percuma'],['buluh','Buluh','Capai Tahap 10'],['padi','Padi Emas','Lengkapkan Buku Sawah'],['akuarium','Akuarium','Kumpul 25 jenis ikan'],['naga','Naga Api','Dapat ikan Mythic','api'],['arena','Juara Arena','Sampai rank Juara Arena','kilat',[[50,18],[31,50],[69,50]]],
  ['joran','Joran Atuk','Album 80/80 dalam event','kilat',[[68,76],[25,78]]],['raja','Raja Lubuk','Pemilik Raja Lubuk','raja',[[50,19],[41.5,22.5],[58.5,22.5],[23,46],[77,46]]],
  ['gangsa','Gangsa','Sokong RM2','kilat'],['perak','Perak','Sokong RM5','perak',[[50,24.7],[25,49],[75,49],[50,74.7]]],['emas','Emas','Sokong RM10','emas',[[50,23.7],[24.3,49.7],[76,49.7],[50,75.5]]],['berlian','Berlian','Sokong RM20','berlian',[[50,13.5],[41,14.5],[59.5,14.5],[24.5,49.7],[76,49.7],[50,76.5],[12,42],[88,42]]]];
 // The thin set (border/p): the same borders drawn again, three more, and living light around the ones that are paid for or limited. Only the owner sees it until it is opened.
 const nu=()=>!!me?.admin,thin=[['kayu','Kayu','Percuma'],['buluh','Buluh','Capai Tahap 10'],['padi','Padi Emas','Lengkapkan Buku Sawah'],['akuarium','Akuarium','Kumpul 25 jenis ikan'],['teratai','Teratai','Kumpul 50 jenis ikan'],['karang','Karang','Kumpul 100 jenis ikan'],['mutiara','Mutiara','Kumpul 150 jenis ikan','kilat',[[27,69],[73,69]]],
  ['naga','Naga Api','Dapat ikan Mythic','kilat',[[58,22],[42,22]]],['arena','Juara Arena','Sampai rank Juara Arena','kilat',[[50,17]]],['joran','Joran Atuk','Album 80/80 dalam event','kilat',[[70,70]]],['raja','Raja Lubuk','Pemilik Raja Lubuk','kilat',[[50,20],[32,72],[68,72]]],
  ['gangsa','Bara','Sokong RM2','',[[50,82]]],['perak','Ombak','Sokong RM5','kilat',[[50.5,83]]],['emas','Sayap Emas','Sokong RM10','kilat',[[50.5,83.5],[50.5,10]]],['berlian','Aurora','Sokong RM20','kilat',[[50.4,9],[50.4,83.4],[28.7,19],[71,19],[8.3,48],[91.8,48]]]];
 const glow={gangsa:'255,126,46|120,34,6',perak:'64,178,255|10,52,128',emas:'255,204,74|140,84,6',berlian:'176,120,255|66,26,140',raja:'48,232,142|4,92,66',joran:'255,176,64|16,92,110'};
 const all=()=>nu()?thin:list,of=id=>all().find(b=>b[0]===id);
 // The whole ring: glow behind, the picture, a moving light cut to the shape of the picture, and the sparkles.
 const ringNu=(id,small)=>{const b=of(id);if(!b)return '';const [,,,fx='',gems=[]]=b,url='border/p/'+id+(small?'_s':'')+'.webp';
  return '<span class="ring nu'+(small?' small':'')+'"'+(glow[id]?' style="--c:'+glow[id].split('|')[0]+'"':'')+'>'+(glow[id]&&id!=='gangsa'?'<s class="haze"></s><s class="api" style="background-image:url(border/p/api_'+id+'.webp)"></s>':'')+'<img alt="" src="'+url+'">'+(fx?'<s class="cut fx-'+fx+'" style="-webkit-mask-image:url('+url+');mask-image:url('+url+')"><u></u></s>':'')
   +gems.map(([x,y],i)=>'<s class="star" style="left:'+x+'%;top:'+y+'%;animation-delay:'+(-i*.73%3).toFixed(2)+'s"></s>').join('')+'</span>'};
 const ring=(id,small)=>{if(nu())return ringNu(id,small);const b=of(id);if(!b)return '';const [,,,fx='',gems=[]]=b,url='border/'+id+(small?'_s':'')+'.webp';
  return '<span class="ring fx-'+fx+(small?' small':'')+'">'+(['emas','berlian','raja','api'].includes(fx)?'<s class="aura"></s>':'')+'<img alt="" src="'+url+'">'+(fx?'<s class="cut" style="-webkit-mask-image:url('+url+');mask-image:url('+url+')"><u></u></s>':'')
   +(small?gems.slice(0,fx==='berlian'?4:2):gems).map(([x,y],i)=>'<s class="star" style="left:'+x+'%;top:'+y+'%;animation-delay:'+(-i*.73%3).toFixed(2)+'s"></s>').join('')
   +(!small&&['emas','berlian','api'].includes(fx)?[0,1,2,3,4,5].map(i=>'<s class="mote" style="left:'+(22+i*11)+'%;animation-delay:'+(-i*.61).toFixed(2)+'s;animation-duration:'+(2.6+i%3*.5)+'s"></s>').join(''):'')+'</span>'};
 // The whole fish, as large as the hole allows, in bright water: pictures have different empty edges, so each is measured once.
 const fits={},mineFish=()=>thumbImg(user.owned.length?user.fish:BABY);
 const fit=url=>fits[url+nu()]??=new Promise(ok=>{const i=new Image();i.onload=()=>{try{
   const w=96,h=Math.round(96*i.naturalHeight/i.naturalWidth),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let a=w,b=0,t=h,u=0;
   for(let k=3,n=0;k<d.length;k+=4,n++)if(d[k]>50){const X=n%w,Y=n/w|0;if(X<a)a=X;if(X>b)b=X;if(Y<t)t=Y;if(Y>u)u=Y}
   // Width and place in % of the circle: the fish fills its width, or its height when it is tall.
   const s=nu()?Math.min(86/(b-a+1),76/(u-t+1)):Math.min(97/(b-a+1),86/(u-t+1));ok({w:w*s,x:50-(a+b+1)/2*s,y:50-(t+u+1)/2*s})}catch{ok({w:100,x:0,y:0})}};i.onerror=()=>ok({w:100,x:0,y:0});i.src=url});
 const face=(id,small,look)=>{const url=look===undefined?mineFish():'thumb/'+((catalog[look]?look:BABY)+1)+'.webp';fit(url).then(f=>{for(const e of document.querySelectorAll('.bFish img[data-u="'+url+'"]:not([style])'))e.style.cssText='width:'+f.w+'%;left:'+f.x+'%;top:'+f.y+'%'});const pic='<img alt="" data-u="'+url+'" src="'+url+'">';return nu()?'<span class="bFace nuF"><span class="bFish"></span>'+ring(id,small)+'<span class="bFish top">'+pic+'</span></span>':'<span class="bFace"><span class="bFish">'+pic+'</span>'+ring(id,small)+'</span>'};
 const mine=()=>of(user.border)?user.border:'kayu',grown=()=>user.tut>=9;
 let my=null; // the server's answer: own (borders it vouches for), hide, r, king, sup
 // How far each border of the save is: [have, needed].
 const level=()=>1+Math.floor(xp()/100),far={kayu:()=>[1,1],buluh:()=>[level(),10],padi:()=>[hartaCount(),hartaAll.length],akuarium:()=>[kinds(),25],teratai:()=>[kinds(),50],karang:()=>[kinds(),100],mutiara:()=>[kinds(),150],naga:()=>[user.owned.some(i=>types[designOf(i)]==='Mythic')?1:0,1],joran:()=>[Object.keys(user.pancing?.fish||{}).filter(i=>+i<KAIL).length,KAIL]};
 // What was once earned stays, even when the fish is sold later.
 const got=id=>{if(!far[id])return !!my?.own?.includes(id);if(user.borders?.includes(id))return true;const [n,m]=far[id]();return n>=m},has=id=>!!me?.admin||got(id); // the owner may try them all
 const dress=()=>{const p=$('portrait');p.dataset.n=nu()?1:'';p.dataset.b=mine();p.dataset.f=mineFish();p.innerHTML=face(mine())+(user.bSeen?'':'<em class="bNew">!</em>')};
 // The server learns the fish only when the player has settled on one.
 const lookNow=()=>+(mineFish().match(/thumb\/(\d+)/)?.[1]||BABY+1)-1;let sentFish=null,settled=[null,0],asking=false,rest=0;
 const state=d=>{my=d;if(d.border){user.border=d.border}sentFish=d.fish??null};
 const sync=async args=>{if(asking||!me||choice)return;asking=true;try{const d=await call('look',args);if(!d.error)state(d);else if(args.p_border)user.border='kayu';return d}catch{rest=Date.now()+20000}finally{asking=false}};
 setInterval(()=>{
  if(document.hidden||!grown())return;const p=$('portrait');if(!$('hub').hidden&&(p.dataset.f!==mineFish()||p.dataset.b!==mine()||p.dataset.n!==(nu()?'1':'')))dress();
  if(!me||choice||opening)return;const l=lookNow();if(settled[0]!==l)settled=[l,Date.now()];
  if(sentFish===null)return Date.now()>rest&&Date.now()-settled[1]>1200&&sync(of(user.border)?{p_fish:l,p_border:user.border}:{p_fish:l});
  if(l!==sentFish&&Date.now()-settled[1]>15000){settled[1]=Date.now();sync({p_fish:l})}
 },1500);
 // A border just earned is told once. What a player already had when this came out stays quiet.
 setInterval(()=>{if(!me||!idle()||!grown()||window.saveOff||user.by!==me.uid)return;const now=Object.keys(far).filter(id=>id!=='kayu'&&of(id)&&got(id)),l=user.borders,fresh=now.filter(id=>!l?.includes(id));if(l&&!fresh.length)return;user.borders=[...l||[],...fresh];save();if(l){sfx('found4');notify('Border baru dibuka: '+of(fresh[0])[1]+'! Tekan gambar profil awak.')}},4000);
 // The bar behind a message belongs to the borders that were paid for or are limited, and can be put out (bit 8). Each has a scene of its own, richer with every step;
 // everything that moves is a transform or an opacity, and only lines in sight move.
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),at=(i,a,b,k=61)=>(a+i*k%(b-a)),pt=(c,i,x,y,z,t)=>'<i class="'+c+'" style="left:'+x+'%;top:'+y+'%;width:'+z+'px;height:'+z+'px;animation-duration:'+t+'s;animation-delay:-'+(i*1.37%t).toFixed(2)+'s"></i>';
 const scenes={gangsa:()=>'',
  perak:()=>many(7,i=>pt('bub',i,at(i,30,96),78,4+i*3%7,3+i%4*.8))+'<s class="wave w1"></s><s class="wave w2"></s>',
  emas:()=>'<s class="sun"></s>'+many(13,i=>pt('dust',i,at(i,22,98,37),-8,2+i%3,2.6+i%5*.6))+'<s class="edge"></s><s class="run"></s>',
  berlian:()=>'<s class="veil v1"></s><s class="veil v2"></s><s class="veil v3"></s>'+many(11,i=>pt('twin',i,at(i,26,98,43),at(i,8,84,29),5+i%3*3,1.9+i%4*.5))+'<s class="comet"></s><s class="comet c2"></s><s class="edge prism"></s>',
  raja:()=>'<s class="mist m1"></s><s class="mist m2"></s>'+many(9,i=>pt('fire',i,at(i,26,92,47),at(i,18,78,31),4+i%2*2,3.2+i%4*.9))+'<img class="crownR" alt="" src="ui/raja.webp"><s class="edge royal"></s>',
  joran:()=>many(3,i=>'<s class="rip" style="left:'+(44+i*19)+'%;animation-delay:-'+i*1.3+'s"></s>')+'<img class="swim" alt="" src="thumb/'+(KINDS+15)+'.webp"><s class="wave w2"></s>'};
 window.frameOf=f=>nu()&&glow[f.b]&&!((f.h||0)&8)?'<span class="gBar g-'+f.b+'" style="--c:'+glow[f.b].split('|')[0]+';--d:'+glow[f.b].split('|')[1]+'">'+scenes[f.b]()+'</span>':'';
 // The talk: a face for everybody who has one. Only lines in sight move.
 window.faceOf=f=>of(f.b)?face(f.b,true,f.tag===me?.tag?undefined:+f.l):'';
 const eye='IntersectionObserver' in window?new IntersectionObserver(l=>{for(const e of l)e.target.classList.toggle('seen',e.isIntersecting)}):null;
 window.facesIn=box=>{eye?.disconnect();for(const e of box.querySelectorAll('.row'))if(e.querySelector('.ring s')){if(eye)eye.observe(e)}};
 // The own lines already on the screen follow a new choice.
 const mark=()=>{for(const f of feed)if(f.kind==='chat'&&f.tag===me?.tag)Object.assign(f,{b:mine(),l:lookNow(),h:my?.hide||0})};
 const how=id=>{const b=of(id);if(!far[id]||has(id))return b[2];const [n,m]=far[id]();return b[2]+(m>1?'<br><b>'+Math.min(n,m)+'/'+m+'</b>':'')};
 const pay={gangsa:0,perak:1,emas:2,berlian:3};
 const pickBorder=()=>{
  let on=mine();if(!user.bSeen){user.bSeen=1;save();dress()}
  show('Pilih border','<div class="bPick'+(nu()?' nuP':'')+'"><div class="bBig"><div id="bView"></div><b id="bName"></b><small id="bHow"></small><button id="bWear" class="gold"></button></div><div class="bGrid">'+all().map(([id,n])=>'<button data-b="'+id+'" data-id class="'+(has(id)?'':'far')+'"><span class="ring"><img alt="" src="border/'+(nu()?'p/':'')+id+'_s.webp"></span><small>'+n+'</small>'+(has(id)?'':icon('lock'))+'</button>').join('')+'</div></div><h3>Tunjuk dalam chat</h3><div id="bLine"></div><div id="bMarks"></div><button id="bBack">Kembali</button>');
  const draw=()=>{
   const own=has(on),worn=on===mine(),w=$('bWear');$('bView').innerHTML=face(on);$('bName').textContent=of(on)[1];$('bHow').innerHTML=how(on);
   w.disabled=worn||!own&&!(on in pay);w.textContent=worn?'Sedang dipakai':own?'Pakai':on in pay?'Sokong '+supTiers[pay[on]][1]:on==='raja'?'Edisi dah tamat':'Terkunci';
   for(const b of $('inside').querySelectorAll('[data-b]')){b.classList.toggle('on',b.dataset.b===on);b.classList.toggle('worn',b.dataset.b===mine())}
  };
  const marks=()=>{
   const m=[[1,'Rank Arena',my?.r],[2,'Tag Penyokong',my?.sup],[4,'Lencana Raja Lubuk',my?.king],[8,'Bar bercahaya',nu()&&glow[mine()]]].filter(x=>x[2]),h=my?.hide||0;
   $('bLine').innerHTML='<div id="bTalk">'+talkRow({kind:'chat',id:0,tag:me.tag,name:me.name,body:'Hi semua! 👋',at:Date.now(),b:mine(),h,r:my?.r,sup:my?.sup,king:my?.king,owner:me.admin})+'</div>';
   $('bMarks').innerHTML=m.length?m.map(([bit,n])=>'<button class="switch'+(h&bit?' off':'')+'" data-bit="'+bit+'" aria-pressed="'+!(h&bit)+'">'+n+'</button>').join(''):'<p class="lead">Belum ada lencana. Main Arena untuk dapat rank.</p>';
   for(const b of $('bMarks').querySelectorAll('[data-bit]'))b.onclick=async()=>{const d=await ask('look',{p_hide:(my?.hide||0)^+b.dataset.bit});if(d?.own){state(d);mark();if($('bMarks'))marks()}}
  };
  for(const b of $('inside').querySelectorAll('[data-b]'))b.onclick=()=>{on=b.dataset.b;sfx('swipe');draw()};
  $('bWear').onclick=async()=>{
   if(!has(on)){supTier=pay[on];return supportView()}
   const id=on,d=await ask('look',{p_border:id});if(!d?.own)return;state(d);user.border=id;save();dress();mark();sfx('found3');notify('Border '+of(id)[1]+' dipakai');if($('bView')){draw();marks()}
  };
  $('bBack').onclick=()=>$('profile').onclick();draw();marks();
  // A border paid for a moment ago opens here at once.
  sync({}).then(d=>{if(!d?.own||!$('bView'))return;for(const b of $('inside').querySelectorAll('.bGrid .far'))if(has(b.dataset.b)){b.classList.remove('far');b.querySelector('.ic')?.remove()}draw();marks()})
 };

 const was=$('profile').onclick;$('profile').onclick=()=>{was();const pic=$('inside').querySelector('.hero>img,.hero>.ic');if(!pic||!me||!grown())return;const d=document.createElement('button');d.id='bOpen';d.dataset.id='';d.setAttribute('aria-label','Pilih border');d.innerHTML=face(mine())+'<em>Pilih border</em>';d.onclick=pickBorder;pic.replaceWith(d)};
}
