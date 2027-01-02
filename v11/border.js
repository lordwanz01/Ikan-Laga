// Profile borders: a ring around the fish of each player, on the main screen, in the profile and in the talk, and the switches for what the talk shows about him.
// The server (server/border.sql) keeps the choice and checks the borders that are paid for or won; the others are worked out here from the save.
{
 // id, name, how to get it, whether a light runs over it, and where its jewels sparkle, in % of the picture (border/p, the hole in the middle, the picture 1.66 x the ring).
 const list=[['kayu','Kayu','Percuma'],['buluh','Buluh','Capai Tahap 10'],['padi','Padi Emas','Lengkapkan Buku Sawah'],['akuarium','Akuarium','Kumpul 25 jenis ikan'],['teratai','Teratai','Kumpul 50 jenis ikan'],['karang','Karang','Kumpul 100 jenis ikan'],['mutiara','Mutiara','Kumpul 150 jenis ikan','kilat',[[27,69],[73,69]]],
  ['naga','Naga Api','Dapat ikan Mythic','kilat',[[58,22],[42,22]]],['arena','Juara Arena','Sampai rank Juara Arena','kilat',[[50,17]]],['joran','Joran Atuk','Album 80/80 dalam event','kilat',[[70,70]]],['raja','Raja Lubuk','Pemilik Raja Lubuk','kilat',[[50,20],[32,72],[68,72]]],
  ['gangsa','Bara','Sokong RM2','',[[50,82]]],['perak','Ombak','Sokong RM5','kilat',[[50.5,83]]],['emas','Sayap Emas','Sokong RM10','kilat',[[50.5,83.5],[50.5,10]]],['berlian','Aurora','Sokong RM20','kilat',[[50.4,9],[50.4,83.4],[28.7,19],[71,19],[8.3,48],[91.8,48]]],
  ['tauke','Diraja','Khas untuk owner','kilat',[[50,13.5],[50,83.5],[20.3,50],[79.7,50]]]]; // only the owner has the last one, and only he sees it in the list
 const glow={gangsa:'255,126,46|120,34,6',perak:'64,178,255|10,52,128',emas:'255,204,74|140,84,6',berlian:'176,120,255|66,26,140',raja:'48,232,142|4,92,66',joran:'255,176,64|16,92,110',tauke:'150,205,255|10,40,130'};
 const of=id=>list.find(b=>b[0]===id),flame={...glow,naga:'255,86,28|120,20,4'}; // glow: has a bar in the talk; flame: living light around the ring
 // The whole ring: glow behind, the picture, a moving light cut to the shape of the picture, and the sparkles.
 const ring=(id,small)=>{const b=of(id);if(!b)return '';const [,,,fx='',gems=[]]=b,url='border/p/'+id+(small?'_s':'')+'.webp';
  return '<span class="ring nu'+(small?' small':'')+'"'+(flame[id]?' style="--c:'+flame[id].split('|')[0]+'"':'')+'>'+(flame[id]&&id!=='gangsa'?'<s class="haze"></s><s class="api" style="background-image:url(border/p/api_'+(id==='naga'?'naga2':id)+'.webp)"></s>':'')+'<img alt="" src="'+url+'">'+(fx?'<s class="cut fx-'+fx+'" style="-webkit-mask-image:url('+url+');mask-image:url('+url+')"><u></u></s>':'')
   +gems.map(([x,y],i)=>'<s class="star" style="left:'+x+'%;top:'+y+'%;animation-delay:'+(-i*.73%3).toFixed(2)+'s"></s>').join('')+'</span>'};
 // The whole fish, as large as the hole allows, in bright water: pictures have different empty edges, so each is measured once.
 const fits={},mineFish=()=>thumbImg(user.owned.length?user.fish:BABY);
 const fit=url=>fits[url]??=new Promise(ok=>{const i=new Image();i.onload=()=>{try{
   const w=96,h=Math.round(96*i.naturalHeight/i.naturalWidth),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let a=w,b=0,t=h,u=0;
   for(let k=3,n=0;k<d.length;k+=4,n++)if(d[k]>50){const X=n%w,Y=n/w|0;if(X<a)a=X;if(X>b)b=X;if(Y<t)t=Y;if(Y>u)u=Y}
   // Width and place in % of the circle: the fish fills its width, or its height when it is tall.
   const s=Math.min(86/(b-a+1),76/(u-t+1));ok({w:w*s,x:50-(a+b+1)/2*s,y:50-(t+u+1)/2*s})}catch{ok({w:100,x:0,y:0})}};i.onerror=()=>ok({w:100,x:0,y:0});i.src=url});
 // A picture of its own in place of the fish: living (border/dp, a round of 60 pictures), the owner's alone. Hidden bit 16 puts it away.
 const dpOn=()=>!!me?.admin&&!((my?.hide||0)&16);
 // Hulubalang has a living picture too (border/dp/hulu): whoever shows him as their fish wears it. ownDp: what the player's own face is now, '' = the plain fish.
 const LIVING={dp:'raja2',hulu:'hulu'},ownDp=()=>lookNow()===HULU?'hulu':dpOn()?'dp':'';
 const face=(id,small,look)=>{const live=look===undefined?ownDp():look==='dp'?'dp':look===HULU?'hulu':'';if(live)return '<span class="bFace nuF"><span class="bFish dp"><img alt="" src="border/dp/'+LIVING[live]+(small?'_s':'')+'.webp"></span>'+ring(id,small)+'</span>';const url=look===undefined?mineFish():'thumb/'+((catalog[look]?look:BABY)+1)+'.webp';fit(url).then(f=>{for(const e of document.querySelectorAll('.bFish img[data-u="'+url+'"]:not([style])'))e.style.cssText='width:'+f.w+'%;left:'+f.x+'%;top:'+f.y+'%'});const pic='<img alt="" data-u="'+url+'" src="'+url+'">';return '<span class="bFace nuF"><span class="bFish"></span>'+ring(id,small)+'<span class="bFish top">'+pic+'</span></span>'};
 const mine=()=>of(user.border)?user.border:'kayu',grown=()=>user.tut>=9;
 let my=null; // the server's answer: own (borders it vouches for), hide, r, king, sup
 // How far each border of the save is: [have, needed].
 const level=()=>1+Math.floor(xp()/100),far={kayu:()=>[1,1],buluh:()=>[level(),10],padi:()=>[hartaCount(),hartaAll.length],akuarium:()=>[kinds(),25],teratai:()=>[kinds(),50],karang:()=>[kinds(),100],mutiara:()=>[kinds(),150],naga:()=>[user.owned.some(i=>types[designOf(i)]==='Mythic')?1:0,1],joran:()=>[Object.keys(user.pancing?.fish||{}).filter(i=>+i<KAIL).length,KAIL]};
 // What was once earned stays, even when the fish is sold later.
 const got=id=>{if(!far[id])return !!my?.own?.includes(id);if(user.borders?.includes(id))return true;const [n,m]=far[id]();return n>=m},has=id=>!!me?.admin||got(id); // the owner may try them all
 const dress=()=>{const p=$('portrait');p.dataset.n=1;p.dataset.b=mine();p.dataset.f=ownDp()||mineFish();p.innerHTML=face(mine())+(user.bSeen?'':'<em class="bNew">!</em>')};
 // The server learns the fish only when the player has settled on one.
 const lookNow=()=>+(mineFish().match(/thumb\/(\d+)/)?.[1]||BABY+1)-1;let sentFish=null,settled=[null,0],asking=false,rest=0;
 const worth=['gangsa','perak','emas','berlian','raja'];
 const state=d=>{my=d;if(d.border){user.border=d.border}sentFish=d.fish??null;
  if(me?.admin||!grown()||window.saveOff||user.by!==me?.uid)return;const got=worth.filter(b=>d.own?.includes(b)),top=got[got.length-1],fresh=got.some(b=>!user.bOwn?.includes(b));
  if(!fresh)return;user.bOwn=got;save();if(mine()==='kayu'||worth.indexOf(mine())>=0&&worth.indexOf(mine())<worth.indexOf(top))setTimeout(()=>call('look',{p_border:top}).then(d=>{if(d.error)return;state(d);user.border=top;save();dress();mark();notify('Border '+of(top)[1]+' dah dipakai. Terima kasih sebab sokong! ❤️')}).catch(()=>{}),800)};
 const sync=async args=>{if(asking||!me||choice)return;asking=true;try{const d=await call('look',args);if(!d.error)state(d);else if(args.p_border)user.border='kayu';return d}catch{rest=Date.now()+20000}finally{asking=false}};
 setInterval(()=>{
  if(document.hidden||!grown())return;const p=$('portrait');if(!$('hub').hidden&&(p.dataset.f!==(ownDp()||mineFish())||p.dataset.b!==mine()))dress();
  if(!me||choice||opening)return;const l=lookNow();if(settled[0]!==l)settled=[l,Date.now()];
  if(sentFish===null)return Date.now()>rest&&Date.now()-settled[1]>1200&&sync(of(user.border)?{p_fish:l,p_border:user.border}:{p_fish:l});
  if(l!==sentFish&&Date.now()-settled[1]>15000){settled[1]=Date.now();sync({p_fish:l})}
 },1500);
 // A border just earned is told once. What a player already had when this came out stays quiet.
 setInterval(()=>{if(!me||!idle()||!grown()||window.saveOff||user.by!==me.uid)return;const now=Object.keys(far).filter(id=>id!=='kayu'&&of(id)&&got(id)),l=user.borders,fresh=now.filter(id=>!l?.includes(id));if(l&&!fresh.length)return;user.borders=[...l||[],...fresh];save();if(l){sfx('found4');notify('Border baru dibuka: '+of(fresh[0])[1]+'! Tekan gambar profil awak.')}},4000);
 // The bar behind a message belongs to the borders that were paid for or are limited, and can be put out (bit 8). bar.js paints it.
 const edge={gangsa:'#ffb488',perak:'#a9d4ff',emas:'#ffe08a',berlian:'#cfe4ff',raja:'#c8ff7a',joran:'#7ff0ff',tauke:'#eef7ff'};
 window.frameOf=f=>glow[f.b]&&!((f.h||0)&8)?'<span class="gBar g-'+f.b+'" style="--c:'+glow[f.b].split('|')[0]+';--d:'+glow[f.b].split('|')[1]+';--e:'+edge[f.b]+'"><canvas data-fx="'+f.b+'"></canvas>'+(f.b==='joran'?'<img class="swim" alt="" src="thumb/'+(KINDS+15)+'.webp">':'')+'</span>':'';
 // Told once to everybody: there are borders, and how to put one on.
 setInterval(()=>{
  if(user.bTold||!me||!grown()||document.hidden||opening||!giftSafe()||knows()||thanks.length||noName()||!idle()||pestaOpen()&&!user.pestaTold&&!user.pancing)return;
  user.bTold=1;save();if(user.bSeen&&user.border&&user.border!=='kayu'&&!me.admin)return;
  sfx('found4');show('Border profil baru!','<div class="bNews"><div class="bRow">'+['teratai','naga','mutiara'].map(id=>'<div>'+face(id)+'<small>'+of(id)[1]+'</small></div>').join('')+'</div><p><b>15 border</b> untuk dikejar. Kumpul ikan, lengkapkan Buku Sawah atau dapatkan Mythic!</p><ol><li><i>1</i><span>Tekan <b>gambar profil</b> awak di atas kiri</span></li><li><i>2</i><span>Tekan <b>Pilih border</b></span></li><li><i>3</i><span>Pilih satu, tekan <b>Pakai</b></span></li></ol></div><button id="bNewsGo" class="gold">Pilih border saya</button><button id="bNewsNo">Nanti</button>');
  $('bNewsGo').onclick=pickBorder;$('bNewsNo').onclick=()=>panel.close()
 },1700);
 // The talk: a face for everybody who has one. Only lines in sight move.
 window.faceOf=f=>of(f.b)?face(f.b,true,f.owner&&!((f.h||0)&16)?'dp':f.tag===me?.tag?undefined:+f.l):'';
 const eye='IntersectionObserver' in window?new IntersectionObserver(l=>{for(const e of l)e.target.classList.toggle('seen',e.isIntersecting)}):null;
 window.facesIn=box=>{eye?.disconnect();for(const e of box.querySelectorAll('.row'))if(e.querySelector('.ring s')){if(eye)eye.observe(e)}};
 // The own lines already on the screen follow a new choice.
 const mark=()=>{for(const f of feed)if(f.kind==='chat'&&f.tag===me?.tag)Object.assign(f,{b:mine(),l:lookNow(),h:my?.hide||0})};
 const how=id=>{const b=of(id);if(!far[id]||has(id))return b[2];const [n,m]=far[id]();return b[2]+(m>1?' · <b>'+Math.min(n,m)+'/'+m+'</b>':'')};
 const pay={gangsa:0,perak:1,emas:2,berlian:3};
 const pickBorder=()=>{
  let on=mine();if(!user.bSeen){user.bSeen=1;save();dress()}
  show('Pilih border','<div class="bPick nuP"><div class="bBig"><div id="bView"></div><b id="bName"></b><small id="bHow"></small><button id="bWear" class="gold"></button></div><div class="bGrid">'+(me?.admin?[list.at(-1),...list.slice(0,-1)]:list.slice(0,-1)).map(([id,n])=>'<button data-b="'+id+'" data-id class="'+(has(id)?'':'far')+'"><span class="ring"><img alt="" src="border/p/'+id+'_s.webp"></span><small>'+n+'</small>'+(has(id)?'':icon('lock'))+'</button>').join('')+'</div></div><div id="bLine"></div><h3>Tunjuk dalam chat</h3><div id="bMarks"></div><button id="bBack">Kembali</button>');
  const draw=()=>{
   const own=has(on),worn=on===mine(),w=$('bWear');$('bView').innerHTML=face(on);$('bName').textContent=of(on)[1];$('bHow').innerHTML=how(on);
   w.disabled=worn||!own&&!(on in pay);w.textContent=worn?'Sedang dipakai':own?'Pakai':on in pay?'Sokong '+supTiers[pay[on]][1]:on==='raja'?'Edisi dah tamat':'Terkunci';
   for(const b of $('inside').querySelectorAll('[data-b]')){b.classList.toggle('on',b.dataset.b===on);b.classList.toggle('worn',b.dataset.b===mine())}
   line()
  };
  // The line at the foot shows the border that is being looked at, as the others would see it in the talk: for one not worn yet, with its bar and the tag of its supporter.
  const line=()=>{
   const worn=on===mine(),h=(my?.hide||0)&(worn?31:21),sup=Math.max(my?.sup||0,on in pay?pay[on]+1:0);
   $('bLine').innerHTML='<div id="bTalk">'+talkRow({kind:'chat',id:0,tag:me.tag,name:me.name,body:worn?'Hi semua! 👋':'Macam ni rupa '+of(on)[1]+' dalam chat',at:Date.now(),b:on,h,r:my?.r,sup:sup||undefined,king:my?.king,owner:me.admin})+'</div>';window.barsGo?.()
  };
  const marks=()=>{
   const m=[[1,'Rank Arena',my?.r],[2,me?.admin?'Tag Owner':'Tag Penyokong',my?.sup||me?.admin],[4,'Lencana Raja Lubuk',my?.king],[8,'Bar bercahaya',glow[mine()]],[16,'Gambar khas',me?.admin]].filter(x=>x[2]),h=my?.hide||0;
   $('bMarks').innerHTML=m.length?m.map(([bit,n])=>'<button class="switch'+(h&bit?' off':'')+'" data-bit="'+bit+'" aria-pressed="'+!(h&bit)+'">'+n+'</button>').join(''):'<p class="lead">Belum ada lencana. Main Arena untuk dapat rank.</p>';
   for(const b of $('bMarks').querySelectorAll('[data-bit]'))b.onclick=async()=>{const d=await ask('look',{p_hide:(my?.hide||0)^+b.dataset.bit});if(d?.own){state(d);mark();dress();if($('bMarks')){marks();draw()}}}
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
