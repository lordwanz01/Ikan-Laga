// Profile borders: a ring around the fish of each player, on the main screen, in the profile and in the talk, and the switches for what the talk shows about him.
// The server (server/border.sql) keeps the choice and checks the borders that are paid for or won; the others are worked out here from the save.
{
 // id, name, how to get it, the kind of light (css: fx-…), and where its jewels sparkle, in % of the picture.
 const list=[['kayu','Kayu','Percuma'],['buluh','Buluh','Capai Tahap 10'],['padi','Padi Emas','Lengkapkan Buku Sawah'],['akuarium','Akuarium','Kumpul 25 jenis ikan'],['naga','Naga Api','Dapat ikan Mythic','api'],['arena','Juara Arena','Sampai rank Juara Arena','kilat',[[50,18],[31,50],[69,50]]],
  ['joran','Joran Atuk','Album 80/80 dalam event','kilat',[[68,76],[25,78]]],['raja','Raja Lubuk','Pemilik Raja Lubuk','raja',[[50,19],[41.5,22.5],[58.5,22.5],[23,46],[77,46]]],
  ['gangsa','Gangsa','Sokong RM2','kilat'],['perak','Perak','Sokong RM5','perak',[[50,24.7],[25,49],[75,49],[50,74.7]]],['emas','Emas','Sokong RM10','emas',[[50,23.7],[24.3,49.7],[76,49.7],[50,75.5]]],['berlian','Berlian','Sokong RM20','berlian',[[50,13.5],[41,14.5],[59.5,14.5],[24.5,49.7],[76,49.7],[50,76.5],[12,42],[88,42]]]];
 const of=id=>list.find(b=>b[0]===id),K=2.3;
 // The whole ring: glow behind, the picture, a moving light cut to the shape of the picture, and the sparkles.
 const ring=(id,small)=>{const b=of(id);if(!b)return '';const [,,,fx='',gems=[]]=b,url='border/'+id+(small?'_s':'')+'.webp';
  return '<span class="ring fx-'+fx+(small?' small':'')+'">'+(['emas','berlian','raja','api'].includes(fx)?'<s class="aura"></s>':'')+'<img alt="" src="'+url+'">'+(fx?'<s class="cut" style="-webkit-mask-image:url('+url+');mask-image:url('+url+')"><u></u></s>':'')
   +(small?gems.slice(0,fx==='berlian'?4:2):gems).map(([x,y],i)=>'<s class="star" style="left:'+x+'%;top:'+y+'%;animation-delay:'+(-i*.73%3).toFixed(2)+'s"></s>').join('')
   +(!small&&['emas','berlian','api'].includes(fx)?[0,1,2,3,4,5].map(i=>'<s class="mote" style="left:'+(22+i*11)+'%;animation-delay:'+(-i*.61).toFixed(2)+'s;animation-duration:'+(2.6+i%3*.5)+'s"></s>').join(''):'')+'</span>'};
 // The whole fish, as large as the hole allows, in bright water: pictures have different empty edges, so each is measured once.
 const fits={},mineFish=()=>thumbImg(user.owned.length?user.fish:BABY);
 const fit=url=>fits[url]??=new Promise(ok=>{const i=new Image();i.onload=()=>{try{
   const w=96,h=Math.round(96*i.naturalHeight/i.naturalWidth),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let a=w,b=0,t=h,u=0;
   for(let k=3,n=0;k<d.length;k+=4,n++)if(d[k]>50){const X=n%w,Y=n/w|0;if(X<a)a=X;if(X>b)b=X;if(Y<t)t=Y;if(Y>u)u=Y}
   // Width and place in % of the circle: the fish fills its width, or its height when it is tall.
   const s=Math.min(97/(b-a+1),86/(u-t+1));ok({w:w*s,x:50-(a+b+1)/2*s,y:50-(t+u+1)/2*s})}catch{ok({w:100,x:0,y:0})}};i.onerror=()=>ok({w:100,x:0,y:0});i.src=url});
 const face=(id,small,look)=>{const url=look===undefined?mineFish():'thumb/'+((catalog[look]?look:BABY)+1)+'.webp';fit(url).then(f=>{for(const e of document.querySelectorAll('.bFish img[data-u="'+url+'"]:not([style])'))e.style.cssText='width:'+f.w+'%;left:'+f.x+'%;top:'+f.y+'%'});return '<span class="bFace"><span class="bFish"><img alt="" data-u="'+url+'" src="'+url+'"></span>'+ring(id,small)+'</span>'};
 const mine=()=>of(user.border)?user.border:'kayu',grown=()=>user.tut>=9;
 let my=null; // the server's answer: own (borders it vouches for), hide, r, king, sup
 // How far each border of the save is: [have, needed].
 const level=()=>1+Math.floor(xp()/100),far={kayu:()=>[1,1],buluh:()=>[level(),10],padi:()=>[hartaCount(),hartaAll.length],akuarium:()=>[kinds(),25],naga:()=>[user.owned.some(i=>types[designOf(i)]==='Mythic')?1:0,1],joran:()=>[Object.keys(user.pancing?.fish||{}).filter(i=>+i<KAIL).length,KAIL]};
 // What was once earned stays, even when the fish is sold later.
 const got=id=>{if(!far[id])return !!my?.own?.includes(id);if(user.borders?.includes(id))return true;const [n,m]=far[id]();return n>=m},has=id=>!!me?.admin||got(id); // the owner may try them all
 const dress=()=>{const p=$('portrait');p.dataset.b=mine();p.dataset.f=mineFish();p.innerHTML=face(mine())+(user.bSeen?'':'<em class="bNew">!</em>')};
 // The server learns the fish only when the player has settled on one.
 const lookNow=()=>+(mineFish().match(/thumb\/(\d+)/)?.[1]||BABY+1)-1;let sentFish=null,settled=[null,0],asking=false,rest=0;
 const state=d=>{my=d;if(d.border){user.border=d.border}sentFish=d.fish??null};
 const sync=async args=>{if(asking||!me||choice)return;asking=true;try{const d=await call('look',args);if(!d.error)state(d);else if(args.p_border)user.border='kayu';return d}catch{rest=Date.now()+20000}finally{asking=false}};
 setInterval(()=>{
  if(document.hidden||!grown())return;const p=$('portrait');if(!$('hub').hidden&&(p.dataset.f!==mineFish()||p.dataset.b!==mine()))dress();
  if(!me||choice||opening)return;const l=lookNow();if(settled[0]!==l)settled=[l,Date.now()];
  if(sentFish===null)return Date.now()>rest&&Date.now()-settled[1]>1200&&sync(of(user.border)?{p_fish:l,p_border:user.border}:{p_fish:l});
  if(l!==sentFish&&Date.now()-settled[1]>15000){settled[1]=Date.now();sync({p_fish:l})}
 },1500);
 // A border just earned is told once. What a player already had when this came out stays quiet.
 setInterval(()=>{if(!me||!idle()||!grown()||window.saveOff||user.by!==me.uid)return;const now=Object.keys(far).filter(id=>id!=='kayu'&&got(id)),l=user.borders,fresh=now.filter(id=>!l?.includes(id));if(l&&!fresh.length)return;user.borders=[...l||[],...fresh];save();if(l){sfx('found4');notify('Border baru dibuka: '+of(fresh[0])[1]+'! Tekan gambar profil awak.')}},4000);
 // Frames around a whole message. For now a trial that only the owner sees, on his own lines: the server does not know them yet.
 const frames=[['','Tiada'],['gangsa','Gangsa'],['perak','Perak'],['emas','Emas'],['berlian','Berlian'],['raja','Raja Lubuk']];
 window.frameOf=f=>me?.admin&&f.tag===me.tag&&frames.some(x=>x[0]&&x[0]===user.frame)?'<span class="mFrame m-'+user.frame+'"><u></u></span>':'';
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
  show('Pilih border','<div class="bPick"><div class="bBig"><div id="bView"></div><b id="bName"></b><small id="bHow"></small><button id="bWear" class="gold"></button></div><div class="bGrid">'+list.map(([id,n])=>'<button data-b="'+id+'" data-id class="'+(has(id)?'':'far')+'"><span class="ring"><img alt="" src="border/'+id+'_s.webp"></span><small>'+n+'</small>'+(has(id)?'':icon('lock'))+'</button>').join('')+'</div></div><h3>Tunjuk dalam chat</h3><div id="bLine"></div><div id="bFrames"></div><div id="bMarks"></div><button id="bBack">Kembali</button>');
  const draw=()=>{
   const own=has(on),worn=on===mine(),w=$('bWear');$('bView').innerHTML=face(on);$('bName').textContent=of(on)[1];$('bHow').innerHTML=how(on);
   w.disabled=worn||!own&&!(on in pay);w.textContent=worn?'Sedang dipakai':own?'Pakai':on in pay?'Sokong '+supTiers[pay[on]][1]:on==='raja'?'Edisi dah tamat':'Terkunci';
   for(const b of $('inside').querySelectorAll('[data-b]')){b.classList.toggle('on',b.dataset.b===on);b.classList.toggle('worn',b.dataset.b===mine())}
  };
  const marks=()=>{
   if(me.admin){$('bFrames').innerHTML='<p class="lead">Border mesej (ujian owner)</p>'+frames.map(([id,n])=>'<button data-frame="'+id+'" data-id class="'+((user.frame||'')===id?'on':'')+'">'+n+'</button>').join('');for(const b of $('bFrames').querySelectorAll('[data-frame]'))b.onclick=()=>{user.frame=b.dataset.frame;save();sfx('swipe');marks()}}
   const m=[[1,'Rank Arena',my?.r],[2,'Tag Penyokong',my?.sup],[4,'Lencana Raja Lubuk',my?.king]].filter(x=>x[2]),h=my?.hide||0;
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
