// Joran Atuk: two weeks of fishing from three platforms. Its own coins buy rods, a rod opens the next map. A trial: only loaded for the owner (owner.js), records stay on this phone.
// Three steps, by one finger: hold and let go to cast, touch GOYANG so that a fish comes sooner, then hold and let go to keep the fish inside the bar.
// Rules first (newKail, kailStep, press, release), then drawing. All positions are parts of the height H of the screen.
{const l=document.createElement('link');l.rel='stylesheet';l.href='pancing.css'+(document.currentScript?.src.match(/\?.*/)?.[0]||'');document.head.append(l)}
const kailRank=['Common','Uncommon','Rare','Epic','Legendary','Mythic'],kailInk=['#e9f1ec','#7fe08d','#5cb8ff','#c98bff','#ffd24a','#ff5a4a'];
// Fighting fish from the owner's new ones, chosen by him (pilih.js) and written here by work/kail/jana.py. name, rank, lightest g, heaviest g, cm of both, map, picture, what the old man says
const kailFish=[
 ['Kain Perca',0,1,2.4,3.4,4.6,0,'073','Macam selimut kain perca nenek!'],
 ['Sirap Limau',0,1,2.4,3.4,4.6,0,'076','Haus pula atuk tengok dia!'],
 ['Oren Tembikar',0,1,2.4,3.4,4.6,0,'079','Macam tembikar baru dibakar!'],
 ['Kaca Biru',0,1,2.4,3.4,4.6,0,'082','Berkilat macam kaca biru!'],
 ['Pinggan Nenek',1,2.5,3.9,4.4,5.6,0,'028','Eh, corak pinggan nenek kau ni!'],
 ['Kipas Merah',1,2.5,3.9,4.4,5.6,0,'063','Macam kipas orang menari!'],
 ['Kunyit Hutan',1,2.5,3.9,4.4,5.6,0,'066','Kuning! Jangan nenek masak pula!'],
 ['Sisik Arang',1,2.5,3.9,4.4,5.6,0,'069','Sisik dia hitam macam arang!'],
 ['Topeng Putih',1,2.5,3.9,4.4,5.6,0,'072','Pakai topeng pula dia ni!'],
 ['Susu Pandan',2,4,5.9,5.4,6.8,0,'003','Putih hijau, wangi pandan!'],
 ['Embun Malam',2,4,5.9,5.4,6.8,0,'009','Sejuk mata atuk memandang!'],
 ['Batu Delima',2,4,5.9,5.4,6.8,0,'016','Merah menyala macam batu cincin!'],
 ['Ombak Biru',2,4,5.9,5.4,6.8,0,'023','Ekor dia beralun macam ombak!'],
 ['Gulai Lemak',2,4,5.9,5.4,6.8,0,'030','Kuning berlemak, lapar atuk!'],
 ['Kain Bendera',2,4,5.9,5.4,6.8,0,'036','Macam bendera depan rumah!'],
 ['Awan Petang',2,4,5.9,5.4,6.8,0,'040','Putih gebu macam awan!'],
 ['Batu Sungai',2,4,5.9,5.4,6.8,0,'053','Ingatkan batu tadi, rupanya ikan!'],
 ['Arang Candi',2,4,5.9,5.4,6.8,0,'057','Hitam putih, macam cerita lama!'],
 ['Duri Hitam',0,1,2.4,3.4,4.6,1,'074','Jaga tangan, berduri tu!'],
 ['Bandung Ais',0,1,2.4,3.4,4.6,1,'077','Macam air bandung nenek!'],
 ['Karat Besi',0,1,2.4,3.4,4.6,1,'080','Bukan karat, memang warna dia!'],
 ['Zirah Laut',0,1,2.4,3.4,4.6,1,'083','Macam pakai baju besi laut!'],
 ['Lampu Raya',1,2.5,3.9,4.4,5.6,1,'031','Terang macam lampu malam raya!'],
 ['Batik Biru',1,2.5,3.9,4.4,5.6,1,'064','Boleh buat baju batik ni!'],
 ['Saga Hitam',1,2.5,3.9,4.4,5.6,1,'067','Merah biji saga, garang ni!'],
 ['Kuih Lapis',1,2.5,3.9,4.4,5.6,1,'070','Lapis demi lapis warna dia!'],
 ['Kunyit Susu',2,4,5.9,5.4,6.8,1,'007','Kuning susu, sedap mata memandang!'],
 ['Senja Oren',2,4,5.9,5.4,6.8,1,'010','Cantik, macam langit nak Maghrib!'],
 ['Senja Pelabuhan',2,4,5.9,5.4,6.8,1,'019','Macam langit petang di pelabuhan!'],
 ['Malam Raya',2,4,5.9,5.4,6.8,1,'025','Gelap gelap ada bunga api!'],
 ['Lumut Emas',2,4,5.9,5.4,6.8,1,'033','Lumut pun boleh jadi emas!'],
 ['Daun Luruh',2,4,5.9,5.4,6.8,1,'037','Warna daun musim kering!'],
 ['Kompang Merah',2,4,5.9,5.4,6.8,1,'042','Pam pam pam! Meriah ikan ni!'],
 ['Lembayung',2,4,5.9,5.4,6.8,1,'055','Warna langit lepas hujan!'],
 ['Bara Purba',3,6,8.9,6.6,8.2,1,'004','Panas lagi bara dia!'],
 ['Langit Pagi',3,6,8.9,6.6,8.2,1,'015','Biru lembut, macam langit pagi!'],
 ['Ekor Bara',3,6,8.9,6.6,8.2,1,'018','Badan putih, ekor berapi!'],
 ['Layang Layang',3,6,8.9,6.6,8.2,1,'024','Putus tali, jatuh dalam lubuk!'],
 ['Tenun Merah',3,6,8.9,6.6,8.2,1,'032','Boleh buat pengantin ni!'],
 ['Bara Kampung',3,6,8.9,6.6,8.2,1,'041','Merah menyala, panas tangan atuk!'],
 ['Bunga Kertas',3,6,8.9,6.6,8.2,1,'052','Macam pokok bunga kertas nenek!'],
 ['Badut Rintik',3,6,8.9,6.6,8.2,1,'059','Ada titik satu badan, macam badut!'],
 ['Percik Tinta',0,1,2.4,3.4,4.6,2,'075','Terpercik tinta satu badan!'],
 ['Isi Langsat',0,1,2.4,3.4,4.6,2,'078','Halus betul sisik dia!'],
 ['Jambu Air',0,1,2.4,3.4,4.6,2,'081','Merah jambu, macam jambu air!'],
 ['Buluh Muda',0,1,2.4,3.4,4.6,2,'084','Hijau muda, macam rebung!'],
 ['Kain Pelikat',1,2.5,3.9,4.4,5.6,2,'034','Macam corak kain pelikat atuk!'],
 ['Titis Dakwat',1,2.5,3.9,4.4,5.6,2,'065','Siapa tumpah dakwat ni?'],
 ['Cat Tumpah',1,2.5,3.9,4.4,5.6,2,'068','Budak mana tumpah cat ni?'],
 ['Cili Padi',1,2.5,3.9,4.4,5.6,2,'071','Kecil kecil cili padi!'],
 ['Asap Dapur',2,4,5.9,5.4,6.8,2,'008','Kelabu asap, nenek suka ni!'],
 ['Pasar Malam',2,4,5.9,5.4,6.8,2,'011','Warna warni macam pasar malam!'],
 ['Gerimis Hutan',2,4,5.9,5.4,6.8,2,'020','Hijau gelap, macam hutan lepas hujan!'],
 ['Saga Rimba',2,4,5.9,5.4,6.8,2,'026','Merah saga dalam rimba!'],
 ['Hujan Arang',2,4,5.9,5.4,6.8,2,'035','Hitam putih, macam hujan arang!'],
 ['Payung Merah',2,4,5.9,5.4,6.8,2,'039','Kembang macam payung!'],
 ['Emas Lama',2,4,5.9,5.4,6.8,2,'051','Emas simpanan nenek ni!'],
 ['Pucuk Rebung',2,4,5.9,5.4,6.8,2,'056','Cantik corak, macam kain songket!'],
 ['Laut Malam',3,6,8.9,6.6,8.2,2,'012','Biru pekat! Macam laut waktu malam!'],
 ['Pesta Merdeka',3,6,8.9,6.6,8.2,2,'017','Merdeka! Merdeka! Merdeka!'],
 ['Kipas Merak',3,6,8.9,6.6,8.2,2,'022','Fuh, macam merak kembang ekor!'],
 ['Wau Bulan',3,6,8.9,6.6,8.2,2,'029','Tinggi terbang ekor dia, macam wau!'],
 ['Bara Hitam',3,6,8.9,6.6,8.2,2,'038','Nampak hitam, dalam dia berapi!'],
 ['Malam Ribut',3,6,8.9,6.6,8.2,2,'048','Gelap macam nak ribut!'],
 ['Kilat Biru',3,6,8.9,6.6,8.2,2,'054','Pancar macam kilat!'],
 ['Mahkota Rimba',3,6,8.9,6.6,8.2,2,'060','Raja hutan pun cemburu!'],
 ['Merak Kayangan',4,9,12.9,8.2,9.8,2,'001','MERAK KAYANGAN! Ni ikan ke burung?'],
 ['Porselin Raja',4,9,12.9,8.2,9.8,2,'002','PORSELIN RAJA! Jangan sampai pecah!'],
 ['Kabus Pagi',4,9,12.9,8.2,9.8,2,'006','KABUS PAGI! Hampir atuk tak nampak!'],
 ['Salji Kinabalu',4,9,12.9,8.2,9.8,2,'021','SALJI KINABALU! Sejuk satu badan!'],
 ['Batik Rimba',4,9,12.9,8.2,9.8,2,'027','BATIK RIMBA! Siapa lukis ni?'],
 ['Nasi Kunyit',4,9,12.9,8.2,9.8,2,'044','NASI KUNYIT! Rezeki kita hari ni!'],
 ['Wayang Kulit',4,9,12.9,8.2,9.8,2,'045','WAYANG KULIT! Tok dalang pun kagum!'],
 ['Topeng Naga',4,9,12.9,8.2,9.8,2,'046','TOPENG NAGA! Atuk ingat naga betul!'],
 ['Mahkota Api',4,9,12.9,8.2,9.8,2,'049','MAHKOTA API! Menggigil lutut atuk!'],
 ['Fajar Merah',5,13,20,10,12.4,2,'013','MAK AI! FAJAR MERAH! Nenek, tengok ni!'],
 ['Kelopak Raya',5,13,20,10,12.4,2,'014','MAK AI! KELOPAK RAYA! Kembang satu lubuk!'],
 ['Taring Naga',5,13,20,10,12.4,2,'047','MAK AI! TARING NAGA! Atuk tak percaya!'],
 ['Api Unggun',5,13,20,10,12.4,2,'058','MAK AI! API UNGGUN! Terbakar joran atuk!'],
 ['Bunga Api',5,13,20,10,12.4,2,'061','MAK AI! BUNGA API! Meletup lubuk ni!'],
 ['Selipar Jepun',0,150,400,22,29,-1,'','Mana lagi sebelah? Ini selipar atuk dulu!']];
const JUNK=kailFish.length-1,kailIn=m=>kailFish.filter(f=>f[6]===m).length,TRIAL=kailFish.map(f=>f[7]+f[1]).join(''),kailPay=[6,12,28,80,300,1200]; // what one sold fish of each rank brings
// The three maps: name, chance of each rank in parts of a thousand (the Mythic only bites the last rod), what is said on arrival
const kailMaps=[['Jeti Kampung',[620,280,100,0,0,0],'Sungai kampung atuk. Mula di sini dulu!'],['Tasik Berkabus',[470,300,180,50,0,0],'Sini baru ada ikan EPIC!'],['Lubuk Purba',[390,290,215,88,10,8],'Orang lama kata, ada LEGENDARY dalam ni…']];
// The rods, bought in this order: name, price, luck, how wide the bar is, how much of the waiting is left, colours of the wood
const kailRods=[['Joran Buluh',0,0,.3,1,['#6b4a1f','#c69a4a'],'Joran lama atuk'],['Joran Kabus',700,.1,.31,.85,['#2c1f4d','#8f7bff'],'Buka Tasik Berkabus'],['Joran Purba',2500,.2,.325,.72,['#17120a','#f0b93a'],'Buka Lubuk Purba'],['Joran Naga',7000,.35,.345,.6,['#5d0b0b','#ff5a2a'],'Mythic mula makan umpan']];
// Coins as a present at these casts, so that the first evening already opens the second place and the next days the third: [cast, coins].
const KAIL_STEPS=[[10,50],[25,100],[50,150],[100,250],[150,300],[200,400]];
function kailBonus(){let sum=0,at=0;while(kailBest.bonus<KAIL_STEPS.length&&kailBest.casts>=KAIL_STEPS[kailBest.bonus][0]){[at]=KAIL_STEPS[kailBest.bonus];sum+=KAIL_STEPS[kailBest.bonus++][1]}kailBest.coins+=sum;return [sum,at]}
// Presents on the way to the whole album: [kinds, festival coins, ordinary coins, casts of bait]. Who is past a mark already gets it on opening.
const KAIL_ALBUM=[[10,100,50,10],[20,250,100,10],[40,500,200,20],[60,1000,400,30]],kailKinds=()=>Object.keys(kailBest.fish).filter(i=>+i<KAIL).length;
function kailMarks(){const won=[];while((kailBest.gifts||0)<KAIL_ALBUM.length&&kailKinds()>=KAIL_ALBUM[kailBest.gifts||0][0]){const g=KAIL_ALBUM[kailBest.gifts||0];kailBest.gifts=(kailBest.gifts||0)+1;kailBest.coins+=g[1];if(kailLive())user.coins+=g[2];kailBest.bait+=g[3];won.push(g)}return won}
// After KAIL_DRY catches without a new kind the next bite is one (Common to Epic; Legendary and Mythic stay luck). Counted only where such a kind is still missing.
const KAIL_DRY=15,kailMissing=(m=kailBest.map)=>kailFish.map((f,i)=>f[6]===m&&f[1]<4&&!kailBest.fish[i]?i:-1).filter(i=>i>=0);
// With Joran Naga at the last place a Mythic is sure after KAIL_MYTH catches without one, and none comes twice before all five are there (v375).
const KAIL_MYTH=150,kailMyths=()=>kailFish.map((f,i)=>f[1]===5&&!kailBest.fish[i]?i:-1).filter(i=>i>=0),kailMythOn=()=>kailBest.map===2&&kailBest.rod>=3&&kailMyths().length>0;
function kailSure(rnd=Math.random){if(kailMythOn()&&(kailBest.mdry||0)>=KAIL_MYTH-1){const m=kailMyths();return m[Math.floor(rnd()*m.length)]}if((kailBest.dry||0)<KAIL_DRY)return null;const l=kailMissing();if(!l.length)return null;const w=kailWeigh(kailBest.map,kailBest.rod),v=l.map(i=>w[kailFish[i][1]]);let q=rnd()*v.reduce((a,b)=>a+b,0);return l[Math.max(0,v.findIndex(x=>(q-=x)<0))]}
// Three errands a day from Atuk, the same for everybody with the same rods: [kind, argument, how many, done]. All three: a pack of bait.
const KAIL_PAY=[40,60,100],kailPayOf=(k,own)=>Math.round(KAIL_PAY[k]*(1+Math.min(own,2)/2));
function kailErrands(){
 const d=new Date().toDateString();if(kailBest.misi?.d===d)return kailBest.misi;
 const now=new Date(),n=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5),own=Math.min(kailBest.own,2);
 return kailBest.misi={d,own,list:[['m',own?n%(own+1):0,12,0],[['s',0,3,0],['b',0,5,0],['r',1,8,0]][n%3],own>1?['r',3,2,0]:['r',2,own?4:2,0]]}
}
const kailErrand=([k,a,n])=>k==='m'?'Pancing '+n+' ikan di '+kailMaps[a][0]:k==='s'?'Tarik '+n+' ikan tanpa keluar dari bar':k==='b'?'Baling tepat di hijau '+n+' kali':'Dapatkan '+n+' ikan '+kailRank[a]+' atau lebih rare';
function kailDid(K,test){
 const M=kailErrands();M.list.forEach((q,j)=>{if(q[3]>=q[2]||!test(q))return;if(++q[3]>=q[2]){const pay=kailPayOf(j,M.own);kailBest.coins+=pay;(K.notes??=[]).push('Misi siap! +'+pay+' syiling');if(M.list.every(x=>x[3]>=x[2])){kailBest.bait+=BAIT_CASTS;K.notes.push('Semua misi siap! +'+BAIT_CASTS+' umpan wangi')}}});kailMisiDot()
}
const kailMisiDot=()=>{const b=$('klMisi');if(b){const M=kailErrands();b.dataset.n='Misi '+M.list.filter(q=>q[3]>=q[2]).length+'/3';b.classList.toggle('hot',!kailBest.misiSeen)}};
// What is waiting after the card is closed: presents first, then what Atuk has to say.
function kailAfter(K){if(K.notes?.length){kailSay(K,K.notes.join(' · '),6);K.notes=null;sfx('coin')}if(K.won?.length){const w=K.won;K.won=null;kailWonView(w);return true}if(moyangReady()&&!K.giant){K.giant=1;kailAlbum();return true}return false}
const BAIT_COST=50,BAIT_CASTS=10,BAIT_DAY=5,KAIL_X2=25; // KAIL_X2: the first fish of a day bring double, so that short visits count too
const kailFresh=()=>({fish:{},coins:0,own:0,rod:0,map:0,bait:0,packs:0,day:'',today:0,last:[],casts:0,bonus:0});
// Progress is part of the player's save: user.pancing in the event, user.pancingUji while only the owner tries it. When the event opens his trial is taken back.
let kailBest=kailFresh();
const kailLive=()=>pestaOpen(),kailKey=()=>kailLive()?'pancing':'pancingUji';
function kailLink(){
 if(kailLive()&&user.pancingUji){kailBest=user.pancingUji;kailWipe();delete user.pancingUji;Object.assign(PUJ,{fish:null,fast:false,win:false});if(KL)Object.assign(KL,newKail());save()}
 const k=kailKey();if(!user[k])user[k]=kailFresh();
 // The list of fish changed: the trial begins again, or its fish would be others now.
 if(!kailLive()&&user[k].list!==TRIAL){kailBest=user[k];kailWipe();kailBest.list=TRIAL}if(user[k]!==kailBest){kailBest=user[k];for(const [n,v] of Object.entries(kailFresh()))kailBest[n]??=v}
}
const kailSave=()=>{user[kailKey()]=kailBest;save()};
// Every kind in the album has one grown fish in the aquarium, with a tank of its own. As strong as a wild one of its rank; bred only with an ordinary fish (breed.js).
// A player may sell it (joranSold in wide.js): kailBest.sold keeps it out until the same kind bites again. The album still counts it.
function kailStock(){
 let n=0;for(const k in kailBest.fish){const i=+k,f=kailFish[i],look=KINDS+i;if(i>=JUNK||kailBest.sold?.[i]||user.owned.some(id=>designOf(id)===look))continue;const s=[0,.5,1,2,3,4][f[1]],gene=()=>clamp(Math.round(45+s*6+Math.random()*14),30,80),b=kailBest.fish[i];
  const id=adopt({look,sex:Math.random()<.5?'Jantan':'Betina',hpG:gene(),atkG:gene(),quiet:true});Object.assign(user.records[id],{wild:kailMaps[f[6]][0],weight:+b.kg.toFixed(2),length:+(b.cm||f[4]).toFixed(1)});if(b.no)user.records[id].siri=b.no;if(!kailLive())user.records[id].uji=1;user.slots=Math.min(MAX_SLOTS,user.slots+1);n++}
 if(n)save();return n
}
// A parent of the Buku Baka: the next one that bites is of the other sex and stays too, so that a pair can be made. Returns its sex.
function kailPair(i,s){
 const look=KINDS+i,own=user.owned.filter(id=>designOf(id)===look),f=kailFish[i];if(i>=JUNK||f[1]===5||own.length!==1||!user.records[own[0]]||!window.bakaParent?.(look))return '';
 const sex=user.records[own[0]].sex==='Jantan'?'Betina':'Jantan',k=[0,.5,1,2,3,4][f[1]],gene=()=>clamp(Math.round(45+k*6+Math.random()*14),30,80),id=adopt({look,sex,hpG:gene(),atkG:gene(),quiet:true});
 Object.assign(user.records[id],{wild:kailMaps[f[6]][0],weight:+s.kg.toFixed(2),length:+s.cm.toFixed(1)});if(!kailLive())user.records[id].uji=1;user.slots=Math.min(MAX_SLOTS,user.slots+1);save();return sex
}
// The trial starts again: its fish leave the aquarium too.
function kailWipe(){const out=user.owned.filter(id=>user.records[id]?.uji&&pancingFish(designOf(id)));if(out.length<user.owned.length){user.owned=user.owned.filter(id=>!out.includes(id));for(const id of out)delete user.records[id];user.slots=Math.max(3,user.owned.length,user.slots-out.length);if(!user.owned.includes(user.fish)){user.fish=user.owned[0];choose(user.fish)}}Object.assign(kailBest,kailFresh());save()}
const kailDay=()=>{const d=new Date().toDateString();if(kailBest.day!==d){kailBest.day=d;kailBest.packs=kailBest.today=0}return kailBest};
const kailWeigh=(map,rod,luck=0)=>kailMaps[map][1].map((v,i)=>i===5&&rod<3?0:i?v*(1+(luck+kailRods[rod][2])*(.4+i*.2)):v);
// What the player reads: the chance of each rank in per cent, with the rod in his hand (or the one that opens the place), the slipper counted in.
const kailOdds=(map,rod=Math.max(map,kailBest.rod))=>{const w=kailWeigh(map,rod),a=w.reduce((x,y)=>x+y,0);return w.map(v=>97*v/a)},kailPct=v=>(v>=10?Math.round(v):v>=1?+v.toFixed(1):+v.toFixed(2))+'%';
function kailPick(luck,rnd=Math.random,map=kailBest.map,rod=kailBest.rod){
 if(rnd()<.03)return JUNK;const w=kailWeigh(map,rod,luck);let q=rnd()*w.reduce((a,b)=>a+b,0),r=w.findIndex(v=>(q-=v)<0);if(r<0)r=0;
 let l=kailFish.map((f,i)=>f[1]===r&&f[6]===map?i:-1).filter(i=>i>=0);if(r===5&&kailMyths().length)l=kailMyths();return l[Math.floor(rnd()*l.length)]
}
const kailSize=(i,perfect,rnd=Math.random)=>{const f=kailFish[i],q=Math.min(1,rnd()**(perfect?1.5:2.3)),kg=f[2]*(f[3]/f[2])**q;return {kg,cm:f[4]+(f[5]-f[4])*q**.9*(.96+rnd()*.08)}};
// How a fish fights: [how fast it moves, how far each move goes, rest between moves]. Rarer is wilder.
const kailFight=[[.45,.26,1.5],[.55,.32,1.4],[.68,.4,1.3],[.82,.47,1.2],[.87,.5,1.15],[.94,.55,1.08]];
const GOYANG=5; // how long one button stays, in seconds
// learn: the first visit is a lesson that must be finished (kailBest.learn: 1 = has caught the first fish, 2 = has read the pages)
const newKail=()=>({mode:'siap',learn:!kailBest.learn,hits:0,pops:[],combo:0,t:0,power:0,luck:0,shake:[],wait:0,next:null,w:kailRods[kailBest.rod][3],bar:{x:.36,v:0},fish:{x:.5,v:0,to:.5,rest:0},got:.32,hold:false,clean:true,cast:null,say:'',sayT:0,cam:{x:0,y:0,z:1},float:{x:1.35,y:.72,up:0},rings:[],drops:[],news:null,events:[],pull:0,seed:0});
let KL=null;
const kailSay=(K,s,t=2)=>{K.say=s;K.sayT=t};
const kailTo=(K,m)=>{K.mode=m;K.t=0};
function kailPress(K,x,y){
 if(K.mode==='siap'){kailTo(K,'kuasa');K.hold=true;K.events.push('ayun');return}
 if(K.mode==='tunggu'){const s=K.shake.find(s=>Math.hypot(s.x-x,s.y-y)<s.r*1.15);if(s){s.hit=.35;K.wait-=1.4;K.combo=(K.combo||0)+1;K.shakeT=Math.min(K.shakeT,.42);K.pops.push({x:s.x,y:s.y,t:0,n:K.combo});if(K.learn&&++K.hits>1)K.wait=.7;K.jerk=1;K.events.push('goyang');return}}
 if(K.mode==='naik'&&K.t>1.2&&K.beat===2&&K.t>kailFx(K).C+.5){kailTo(K,'kad');K.events.push('kad');return}
 if(K.mode==='kad'&&K.t>.7){K.news=null;kailTo(K,'siap');if(K.learn){K.learn=false;kailGuide(1,true);return}if(kailAfter(K))return;if(K.rich){kailSay(K,'Syiling cukup! Beli '+K.rich+' di Kedai',4);K.events.push('kaya');K.rich=null}return}
 if(K.mode==='putus'&&K.t>.9){kailTo(K,'siap');return}
 K.hold=true
}
function kailRelease(K){
 if(K.mode==='kuasa'&&K.hold){const p=K.power;K.quality=p>.93?3:p>.72?2:p>.4?1:0;K.luck=[0,.08,.2,.42][K.quality];kailTo(K,'lontar');K.far=.25+.75*p;K.w=kailRods[kailBest.rod][3];K.baited=kailBest.bait>0;if(K.baited)kailBest.bait--;kailBest.casts++;if(K.quality===3)kailDid(K,q=>q[0]==='b');kailSave();K.events.push('lontar');kailSay(K,['Aduh, dekat sangat','Boleh lah','Cantik!','SEMPURNA!'][K.quality],1.5)}
 K.hold=false
}
const kailTouch=(K,x,y)=>{K.rings.push({x,y,t:0});for(let i=0;i<16;i++){const a=Math.random()*7,v=.1+Math.random()*.3;K.drops.push({x,y,vx:Math.cos(a)*v*.7,vy:-.25-Math.random()*.45,t:0})}};
function kailStep(K,dt,wide,rnd=Math.random){
 K.t+=dt;K.sayT=Math.max(0,K.sayT-dt);K.jerk=Math.max(0,(K.jerk||0)-dt*4);for(const r of K.rings)r.t+=dt;for(const o of K.pops)o.t+=dt;K.pops=K.pops.filter(o=>o.t<.7);K.rings=K.rings.filter(r=>r.t<1.8);for(const d of K.drops){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=1.3*dt}K.drops=K.drops.filter(d=>d.t<1);
 const F=K.float;
 if(K.mode==='kuasa')K.power=.5-.5*Math.cos(K.t*3.6);
 if(K.mode==='lontar'){
  const q=Math.min(1,K.t/.95),x0=K.tip?.[0]??.9,y0=K.tip?.[1]??.3,x1=wide*.5+(wide*.5-.28)*K.far*.86,y1=.66+.1*K.far;if(K.t<.22){F.x=x0;F.y=y0}else{const u=(K.t-.22)/.73;F.x=x0+(x1-x0)*Math.min(1,u);F.y=y0+(y1-y0)*Math.min(1,u)-Math.sin(Math.min(1,u)*Math.PI)*.22}
  if(q>=1){F.x=x1;F.y=y1;kailTouch(K,x1,y1);K.events.push('jatuh');kailTo(K,'tunggu');K.wait=PUJ.fast?1:(10+rnd()*5)*kailRods[kailBest.rod][4]*(K.baited?.4:1);K.shakeT=.8;K.shake=[];K.combo=0;K.next=PUJ.fish??kailSure(rnd)??kailPick(K.luck,rnd);if(!K.learn&&typeof kailFishSrc==='function')kailFishSrc(K.next);if(K.learn){K.next=0;K.wait=99;K.hits=0;K.shakeT=.5}}
 }
 if(K.mode==='tunggu'){
  K.wait-=dt;if((K.shakeT-=dt)<0&&K.shake.length<1&&K.wait>1){K.shakeT=.3+rnd()*.3;const r=.12;K.shake.push(K.learn?{x:wide*.5+(K.hits?.3:-.3),y:.5,r:.14,t:0}:{x:.42+rnd()*(wide-.95),y:.3+rnd()*.46,r,t:0})}
  for(const s of K.shake){s.t+=dt;if(s.hit)s.hit-=dt}if(K.learn)for(const s of K.shake)if(!s.hit)s.t=Math.min(s.t,1);K.shake=K.shake.filter(s=>s.t<GOYANG&&!(s.hit<=0));
  if((K.rip=(K.rip||0)-dt)<0){K.rip=1.1+rnd();K.rings.push({x:F.x,y:F.y,t:.3,small:1})}
  if(K.wait<=0){K.shake=[];kailTo(K,'sambar');kailTouch(K,F.x,F.y);K.events.push('sambar')}
 }
 if(K.mode==='sambar'&&K.t>(K.learn?1.7:.95)){kailTo(K,'tarik');K.hold=false;K.bar={x:.36,v:0};K.fish={x:.5,to:.5,rest:.5,v:0};K.got=.32;K.clean=true;K.events.push('tarik')}
 if(K.mode==='tarik'){
  const r=kailFish[K.next][1],[sp,go,rest]=kailFight[r],B=K.bar,f=K.fish,w=K.w;
  B.v+=(K.hold?2.15:-2.15)*dt;B.v*=1-dt*1.1;B.x+=B.v*dt;if(B.x<0){B.x=0;B.v=Math.abs(B.v)*.42;if(B.v<.08)B.v=0}if(B.x>1-w){B.x=1-w;B.v=-Math.abs(B.v)*.42;if(B.v>-.08)B.v=0}
  if((f.rest-=dt)<0){f.rest=rest*(.6+rnd()*.8);f.to=clamp(f.x+(rnd()<.5?-1:1)*go*(.35+rnd()*.65),.05,.95);if(Math.abs(f.to-f.x)<.08)f.to=f.x<.5?.85:.15}
  f.v+=((f.to-f.x)*6*sp-f.v*3.2)*dt;f.x=clamp(f.x+f.v*dt,.03,.97);
  const inside=f.x>B.x-.005&&f.x<B.x+w+.005;K.inside=inside;if(!inside&&K.t>1)K.clean=false;if(K.t>.6)K.got+=(inside?.155-.011*r:-.13-.012*r)*dt;if(K.learn)K.got=Math.max(K.got,.18);K.pull+=((inside?1:.35)-K.pull)*dt*5;
  F.x+=(wide*.5+.12+(1-K.got)*(wide*.5-.5)*.8+Math.sin(K.t*5)*.02-F.x)*dt*2.2;F.y+=(.6+.12*(1-K.got)-F.y)*dt*2;
  if((K.rip=(K.rip||0)-dt)<0){K.rip=.16;K.rings.push({x:F.x,y:F.y,t:.25,small:1});if(rnd()<.3)kailTouch(K,F.x,F.y)}
  if(K.got>=1||PUJ.win&&K.t>1.2)kailLand(K,rnd);else if(K.got<=0){K.lost=K.next;kailTo(K,'putus');K.events.push('putus');kailSay(K,['Aduh, terlepas!','Tali putus! Kuat betul dia','Lepas pula… sikit lagi!'][Math.floor(rnd()*3)],2.6)}
 }
 if(K.mode==='naik'){const X=kailFx(K);if(X.r>2){if(!K.beat&&K.t>X.A){K.beat=1;K.shake2=1;K.events.push('letup');if(X.r===5)K.growl=.9;for(let i=0;i<3;i++)kailTouch(K,F.x+(i-1)*.05,F.y)}if(K.beat===1&&K.t>X.C){K.beat=2;K.shake2=1.2;K.events.push('dapat')}}}
 if(K.growl>0&&(K.growl-=dt)<=0){K.events.push('aum');K.shake2=.8}
 K.shake2=Math.max(0,(K.shake2||0)-dt*2.2);
 if(K.mode==='naik'&&K.t>kailLong[kailFish[K.news.i][1]]){kailTo(K,'kad');K.events.push('kad')}
 if(K.mode==='kad'&&K.quip&&K.t<.1){kailSay(K,...K.quip);K.quip=null}
}
function kailLand(K,rnd=Math.random){
 // The first of each kind is kept; every one after that is sold at once. Both bring the festival's coins, or eighty kinds would only slow the rods down. The record grows either way.
 const i=K.next,s=kailSize(i,K.clean,rnd),old=kailBest.fish[i],twice=kailDay().today<KAIL_X2,pay=Math.round((i===JUNK?1:kailPay[kailFish[i][1]])*(K.clean?1.5:1))*(twice?2:1),next=kailRods[kailBest.own+1],was=kailBest.coins;
 if(twice)kailBest.today++;K.news={i,...s,pay,twice,clean:K.clean,fresh:!old,best:!!old&&s.kg>old.kg};kailBest.fish[i]={kg:Math.max(old?.kg||0,s.kg),cm:Math.max(old?.cm||0,s.cm),n:(old?.n||0)+1};kailBest.coins+=pay;const [gift,gate]=kailBonus();kailBest.last=[[i,+s.kg.toFixed(2)],...kailBest.last].slice(0,3);
 if(K.learn&&!kailBest.learn)kailBest.learn=1;
 if(!old&&i<JUNK)kailBest.dry=0;else if(kailMissing().length)kailBest.dry=(kailBest.dry||0)+1;
 if(i<JUNK)kailDid(K,q=>q[0]==='m'?kailFish[i][6]===q[1]:q[0]==='s'?K.clean:q[0]==='r'&&kailFish[i][1]>=q[1]);
 if(kailFish[i][1]===5&&i<JUNK)kailBest.mdry=0;else if(kailMythOn())kailBest.mdry=(kailBest.mdry||0)+1;
 const won=kailMarks();if(won.length)K.won=won;
 // The board wants to know about a new heaviest fish and about every Legendary or Mythic.
 if(i<JUNK){const top=!kailBest.top||s.kg>kailBest.top.g;if(top)kailBest.top={fish:i,g:+s.kg.toFixed(2),cm:+s.cm.toFixed(1)};if(top||kailFish[i][1]>3||kailFish[i][1]===3&&!old)pestaCatch(i,s.kg,s.cm).then(n=>{if(!n)return;const was=kailNo();kailBest.place=n;if(pesta)pesta.mine={n,fish:kailBest.top.fish,g:kailBest.top.g};kailRival.seen=n;if(top&&n<=10&&(!was||n<was)&&K===KL)K.rise=n})}
 // The one in the aquarium is always the heaviest of its kind so far.
 if(old&&i<JUNK&&K.news.best)for(const id of user.owned)if(designOf(id)===KINDS+i&&user.records[id])Object.assign(user.records[id],{weight:+s.kg.toFixed(2),length:+s.cm.toFixed(1)});
 const again=!!kailBest.sold?.[i];if(again)delete kailBest.sold[i];kailSave();if(!old||again)kailStock();else K.news.pair=kailPair(i,s);K.news.again=again;
 K.rich=!!next&&was<next[1]&&kailBest.coins>=next[1]?next[0]:null;
 K.beat=0;K.fp=null;K.growl=0;K.age=0;K.flap=0;kailTo(K,'naik');kailTouch(K,K.float.x,K.float.y);K.events.push('naik');K.quip=gift?['Bonus '+gate+' balingan! +'+gift+' syiling',5]:[K.news.best&&rnd()<.5?'Pecah rekod sendiri! Power!':kailFish[i][8],5];if(kailFish[i][1]<3)kailSay(K,...K.quip)
}
// ---- Screen ----
const kailWin=(h,html)=>{show(h,html);panel.classList.add('mancing')};panel.addEventListener('close',()=>panel.classList.remove('mancing'));
let kailBox=null,kailCv=null,kx=null;const PUJ={fish:null,fast:false,win:false};
const kailKg=v=>(v<100?v.toFixed(2):Math.round(v))+' g',kailCm=v=>v.toFixed(1)+' cm';
// The second rod cost 1,200 on the first evening and 700 since: who paid the old price gets the 500 back, once.
// The third cost 4,100 until the evening of 1 January and 2,500 since: 1,600 back.
function kailRefund(){
 if(!kailLive())return '';let back=0;if(kailBest.own>0&&!kailBest.murah){kailBest.murah=1;back+=500}if(kailBest.own>1&&!kailBest.murah2){kailBest.murah2=1;back+=1600}
 kailBest.coins+=back;const [gift]=kailBonus();if(back+gift)kailSave();
 return back&&gift?'Joran dah murah! Atuk bagi balik '+back.toLocaleString('en')+' + bonus '+gift.toLocaleString('en')+' syiling':back?'Joran dah murah! Atuk pulangkan '+back.toLocaleString('en')+' syiling':gift?'Bonus balingan dari Atuk: +'+gift.toLocaleString('en')+' syiling!':''}
// Every Mythic has a number of its own kind, given by the server: No. 1 is the first player who ever landed it.
function kailNumber(i,no){
 const b=kailBest.fish[i];if(!b||b.no===no)return;b.no=no;for(const id of user.owned)if(designOf(id)===KINDS+i&&user.records[id])user.records[id].siri=no;if(KL?.news?.i===i)KL.news.no=no;kailSave()}
const kailNumbers=()=>{if(kailLive())kailFish.forEach((f,i)=>{const b=kailBest.fish[i];if(f[1]===5&&b&&!b.no)pestaCatch(i,b.kg,b.cm)})};
function kailOpen(){
 if(!kailBox){
  kailBox=document.createElement('section');kailBox.id='kail';kailBox.setAttribute('aria-label','Joran Atuk');kailBox.style.cssText='position:absolute;inset:0;z-index:7;background:#12383a;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none';
  kailBox.innerHTML='<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><div id="klLeft" style="position:absolute;left:max(2.4%,calc(var(--sl) + 8px));top:calc(10px + var(--st));z-index:1;display:flex;gap:12px"><button id="klBack" class="klb" data-n="Pulang" aria-label="Pulang" style="background-image:url(pancing/i_pulang.webp)"></button><button id="klHelp" class="klb" data-n="Cara main" aria-label="Cara main" style="background-image:url(pancing/i_tanya.webp)"></button><button id="klMisi" class="klb" data-n="Misi" aria-label="Misi Atuk" style="background-image:url(pancing/i_hadiah.webp)"></button></div><div id="klBar" style="position:absolute;right:max(2.4%,calc(var(--sr) + 8px));top:calc(10px + var(--st));z-index:1;display:flex;gap:14px">'+[['klMap','Peta','peta'],['klShop','Kedai','kedai'],['klAlbum','Album','album'],['klTop','Juara','juara']].map(([i,n,f])=>'<button id="'+i+'" class="klb" data-n="'+n+'" aria-label="'+n+'" style="background-image:url(pancing/i_'+f+'.webp)"></button>').join('')+'</div><button id="klTest" style="position:absolute;left:3%;top:84px;height:34px;min-width:58px;padding:0 14px;border:2px dashed #ffdc89;border-radius:17px;background:#04191ed9;color:#ffe1a4;font:900 13px system-ui;z-index:1">UJI</button>';
  {const b=document.createElement('button');b.id='klShare';b.textContent='Kongsi';b.hidden=true;b.onclick=()=>{const n=KL?.news;if(!n)return;const look=KINDS+n.i,id=user.owned.find(k=>designOf(k)===look);shareView({look,power:id===undefined?undefined:strength(genes(id)),no:n.no?[n.no]:undefined})};kailBox.append(b)}
  $('trip').after(kailBox);kailCv=kailBox.firstChild;kx=kailCv.getContext('2d');
  const at=e=>{const r=kailBox.getBoundingClientRect(),up=innerHeight>innerWidth,H=up?r.width:r.height;return up?[(e.clientY-r.top)/H,(r.right-e.clientX)/H]:[(e.clientX-r.left)/H,(e.clientY-r.top)/H]};
  kailCv.onpointerdown=e=>{e.preventDefault();if(!KL||panel.open)return;kailCv.setPointerCapture(e.pointerId);kailPress(KL,...at(e))};
  kailCv.onpointerup=kailCv.onpointercancel=()=>{if(KL)kailRelease(KL)};
  $('klBack').onclick=kailClose;$('klAlbum').onclick=kailAlbum;$('klMap').onclick=kailMapView;$('klShop').onclick=kailShop;$('klTop').onclick=kailTop;$('klHelp').onclick=kailHow;$('klMisi').onclick=kailMisi;$('klTest').onclick=kailTest
 }
 if(panel.open)panel.close();kailLink();const back=kailRefund();kailStock();KL=newKail();kailArt();kailSay(KL,back||'Tahan untuk baling joran',back?8:4);kailBox.hidden=false;$('hub').hidden=true;farmOn=true;window.kailOn=true;KL.last=0;$('klTest').hidden=kailLive();pestaAsk().then(()=>{const T=kailBest.top,m=pesta?.mine;if(T&&(!m||+m.g<T.g))pestaCatch(T.fish,T.g,T.cm);kailNumbers()});setTimeout(()=>{if(audio)kailHall(audio)},1200);kailMisiDot();if(!kailBest.seen)kailHello();else if(kailBest.learn===1)kailGuide(1,true);else{const won=kailMarks();if(won.length){kailSave();const K=KL;setTimeout(()=>{if(KL===K&&K.mode==='siap'&&!panel.open)kailWonView(won);else if(KL)KL.won=won},1300)}}
}
function kailClose(){kailHush();KL=null;kailMust=null;window.kailOn=false;farmOn=false;kailBox.hidden=true;mainMenu()}
addEventListener('keydown',e=>{if(!KL||panel.open||e.code!=='Space'||e.repeat)return;e.preventDefault();const s=KL.shake?.[0];s?kailPress(KL,s.x,s.y):kailPress(KL,-9,-9)});addEventListener('keyup',e=>{if(KL&&e.code==='Space')kailRelease(KL)});
const kailGot=m=>kailFish.filter((f,i)=>f[6]===m&&kailBest.fish[i]).length,kailCoin=n=>'<img alt="" src="pancing/syiling.webp" style="width:26px;height:26px;vertical-align:-7px;margin-right:5px"><b style="color:#ffd24a">'+n.toLocaleString('en')+'</b> syiling pancing';
const kailQ=[0,5,1,2,3,4],kailRow='display:flex;align-items:center;gap:12px;padding:10px 12px;margin:8px 0;border-radius:14px;background:#04191eb0;border:2px solid ';
// The prize for the whole index: a giant nobody has seen yet. A dark shape and a question mark until the owner shows it; who is done is written down (kailBest.full).
const kailGiant=()=>{const n=kailMaps.reduce((a,_,m)=>a+kailGot(m),0),done=n>=KAIL;if(done&&!kailBest.full){kailBest.full=Date.now();kailSave()}
 return '<section id="klGiant" class="'+(done?'done':'')+'"><div>'+(kailBest.giant?'<img alt="" style="filter:none;opacity:1" src="thumb/'+(MOYANG+1)+'.webp">':'<img alt="" src="pancing/014.webp"><b>?</b>')+'</div><p><strong>IKAN GIANT MISTERI</strong>'+(kailBest.giant?'<b>Moyang Atuk</b> dah jadi milik awak! '+noText(kailBest.giant)+'.':done&&MOYANG_OPEN?'Awak dah lengkapkan semua '+KAIL+' ikan! <button id="gmTake" class="gold">Panggil ikan giant!</button>':done?'Awak dah lengkapkan semua '+KAIL+' ikan! Ikan giant awak sedang dalam perjalanan…':'Lengkapkan semua '+KAIL+' ikan sebelum event tamat untuk dapat dia. Rupa dia? Atuk pun tak berani cerita…')+'<i><u style="width:'+100*n/KAIL+'%"></u><em>'+n+' / '+KAIL+'</em></i></p></section>'};
// The way to the giant with its presents, and what a mark brought.
const kailRoad=()=>{const n=kailKinds();return '<section class="klRoad">'+KAIL_ALBUM.map(g=>'<div class="'+(n>=g[0]?'on':'')+'"><b>'+g[0]+'</b><span>'+(n>=g[0]?'Dah dapat':'+'+g[1].toLocaleString('en-US')+' syiling pancing<br>+'+g[2]+' syiling<br>+'+g[3]+' umpan')+'</span></div>').join('')+'<div class="'+(n>=KAIL?'on':'')+'"><b>'+KAIL+'</b><span>Ikan GIANT misteri</span></div></section>'};
function kailWonView(won){
 const sum=k=>won.reduce((a,g)=>a+g[k],0),one=(f,h,x)=>'<div><img alt="" src="pancing/'+f+'.webp"><b>'+h+'</b><span>'+x+'</span></div>';sfx('found4');
 kailWin('Hadiah album: '+won.at(-1)[0]+' jenis ikan!','<section class="klPrize">'+one('syiling','+'+sum(1).toLocaleString('en-US'),'syiling pancing')+(kailLive()?one('timbun','+'+sum(2).toLocaleString('en-US'),'syiling biasa'):'')+one('umpan','+'+sum(3),'balingan umpan wangi')+'</section><h3>Hadiah seterusnya</h3>'+kailRoad()+'<button id="klOk" class="gold">Sambung</button>');$('klOk').onclick=()=>panel.close()
}
function kailMisi(){
 const M=kailErrands(),miss=kailMissing(),left=Math.max(0,KAIL_DRY-(kailBest.dry||0));kailBest.misiSeen=1;kailSave();kailMisiDot();
 const bar=(n,of)=>'<i class="klFill"><u style="width:'+100*Math.min(1,n/of)+'%"></u><em>'+Math.min(n,of)+' / '+of+'</em></i>',done=M.list.every(q=>q[3]>=q[2]);
 kailWin('Misi Atuk hari ini','<section class="klMisi">'+M.list.map((q,j)=>'<div class="'+(q[3]>=q[2]?'on':'')+'"><p><b>'+kailErrand(q)+'</b>'+bar(q[3],q[2])+'</p><strong>'+(q[3]>=q[2]?'✓':'<img alt="" src="pancing/syiling.webp">+'+kailPayOf(j,M.own))+'</strong></div>').join('')+'</section><p>'+(done?'Semua siap! Datang lagi esok untuk misi baru.':'Siapkan ketiga-tiga: <b>+'+BAIT_CASTS+' umpan wangi</b>. Misi bertukar setiap hari.')+'</p><h3>Jenis baru di '+kailMaps[kailBest.map][0]+'</h3><p>'+(miss.length?'Ada <b>'+miss.length+'</b> jenis belum dapat (Common hingga Epic). '+(left?'Paling lama <b>'+(left+1)+' ikan lagi</b>, mesti dapat jenis baru.':'<b>Ikan seterusnya dijamin jenis baru!</b>'):'Common hingga Epic di sini dah lengkap! Cuba tempat lain, atau kejar yang lebih rare.')+'</p><h3>Hadiah album · '+kailKinds()+'/'+KAIL+'</h3>'+kailRoad()+'<button id="klOk" class="gold">Sambung</button>');$('klOk').onclick=()=>panel.close()
}
function kailAlbum(){
 const n=kailMaps.reduce((a,_,m)=>a+kailGot(m),0);
 kailWin('Album Pancing · '+n+'/'+KAIL,kailGiant()+kailRoad()+'<p>Ikan pertama setiap jenis masuk akuarium, boleh berlaga dan jadi induk. Yang sama selepas itu terus dijual, kecuali induk Buku Baka: atuk simpan sepasang, jantan dan betina. Ikan dalam akuarium boleh dijual, album tetap dikira. Tekan ikan untuk tengok dia.</p>'+kailMaps.map((M,m)=>'<h3>'+M[0]+' · '+kailGot(m)+'/'+kailIn(m)+'</h3><section class="klGrid">'+kailFish.map((f,i)=>{if(f[6]!==m)return '';const b=kailBest.fish[i]||window.ownerAll&&user.tried?.includes(KINDS+i)&&{uji:1},st='style="--k:'+kailInk[f[1]]+';--c:'+kailDeep[f[1]]+'99'+(b?';cursor:pointer':'')+'"';return b?'<div data-ka="'+i+'" role="button" tabindex="0" class="klCard" '+st+'><img alt="" src="thumb/'+(KINDS+1+i)+'.webp"><b>'+f[0]+'</b><span>'+(b.uji?'Percubaan':b.no?noText(b.no):kailKg(b.kg)+' · '+b.n+'x')+'</span></div>':'<div class="klCard no" '+st+'><strong>?</strong><b>'+kailRank[f[1]]+'</b></div>'}).join('')+'</section>').join('')+'<button id="klOk" class="gold">Sambung</button>');$('klOk').onclick=()=>panel.close();
 for(const e of $('inside').querySelectorAll('[data-ka]'))e.onclick=()=>{const id=user.owned.find(id=>designOf(id)===KINDS+ +e.dataset.ka);if(id===undefined)return;kailClose();viewFish(id)}
}
// Champions and badges. The board itself opens with the event.
function kailTop(){
 const n=kailMaps.reduce((a,_,m)=>a+kailGot(m),0),one=(p,on,h,x)=>'<div class="'+(on?'':'no')+'"><img alt="" src="pancing/l_'+p+'.webp"><b>'+h+'</b><span>'+x+'</span></div>';
 kailWin('Juara & Lencana',kailGiant()+'<h3>Lencana awak</h3><section class="klPrize">'+one('peserta',n>0,'Kaki Pancing','Dapat ikan pertama')+one('album',n>=KAIL,'Album Lengkap',n+'/'+KAIL+' jenis ikan')+one('naga',kailFish.some((f,i)=>f[1]===5&&kailBest.fish[i]),'Penakluk Naga','Dapat ikan Mythic')+'</section><h3>Papan juara · ikan paling berat</h3><div id="klBoard"><p>Memuatkan…</p></div><h3>Hadiah bila event tamat</h3><section class="klPrize">'+one('emas',1,'JUARA','+3,000 syiling')+one('perak',1,'Kedua','+2,000 syiling')+one('gangsa',1,'Ketiga','+1,000 syiling')+'</section><p>Seekor ikan paling berat dikira untuk setiap pemain.'+(kailLive()?' Tinggal <b>'+pestaLeft()+'</b>.':'')+'</p><button id="klOk" class="gold">Sambung</button>');$('klOk').onclick=()=>panel.close();
 pestaAsk().then(()=>{const e=$('klBoard');if(!e)return;const l=pesta?.board||[],m=pesta?.mine,row=x=>'<div class="klRow'+(x.me?' me':'')+'">'+(x.n<4?'<img alt="" src="pancing/l_'+['emas','perak','gangsa'][x.n-1]+'.webp">':'<i>'+x.n+'</i>')+'<img alt="" class="f" src="thumb/'+(KINDS+1+ +x.fish)+'.webp"><span><b>'+esc(x.name)+'</b><small style="color:'+kailInk[kailFish[x.fish][1]]+'">'+kailFish[x.fish][0]+'</small></span><em>'+(+x.g).toFixed(2)+' g</em></div>';
  e.innerHTML=l.length?l.map(row).join('')+(m&&m.n>10?row({...m,name:user.name,me:1}):''):'<p>Belum ada tangkapan. Jadilah yang pertama!</p>'})
}
// The four pages of how it works. must: they belong to the lesson and are read to the end.
const kailHow=()=>kailGuide(0);let kailMust=null;
function kailGuide(n=0,must=false){
 const i5=m=>m===2?Math.max(2,kailBest.rod):Math.max(m,kailBest.rod),row=(img,h,x,st='')=>'<div><img alt="" src="pancing/'+img+'.webp" style="'+st+'"><div><b>'+h+'</b>'+x+'</div></div>',tag=i=>'<b class="klTag" style="color:'+kailInk[i]+'">'+kailRank[i]+'</b>';
 const pages=[['Cara memancing','<section class="klHow">'+row('joran0','1. Baling','Tahan skrin, lepas bila jarum di bahagian <u>hijau</u>. Makin tepat, makin bertuah.')+row('pelampung','2. Goyang','Tekan butang GOYANG supaya ikan cepat makan umpan.')+row('ikon2','3. Tarik','Tahan untuk ke kanan, lepas untuk ke kiri. Kekalkan ikan dalam bar sampai garis hijau penuh.')+'</section>'],
 ['Ikan apa, dapat di mana?','<p>Setiap tempat ada ikan sendiri. Lagi jauh, lagi rare. Peratus ikut joran awak: joran lebih kuat, lebih kerap dapat rare.</p><p><b>Mythic</b> cuma di Lubuk Purba dengan Joran Naga. Dia tak berulang sampai awak ada kelima-lima, dan pasti keluar kalau dah '+KAIL_MYTH+' tangkapan tanpa Mythic.</p>'+kailMaps.map((M,m)=>'<div class="klPlace"><img alt="" src="pancing/peta'+m+'.webp"><div><b>'+(m+1)+'. '+M[0]+'</b><span>'+(m?'Buka dengan <b>'+kailRods[m][0]+'</b>':'Terbuka dari awal')+'</span><p>'+kailOdds(m,i5(m)).map((v,i)=>i===5&&!v&&m===2?kailOdds(2,3)[5]:v).map((v,i)=>v?tag(i)+' '+kailPct(v)+(i===5&&kailBest.rod<3?' <small>dengan Joran Naga</small>':''):'').filter(Boolean).join(' · ')+'</p><div class="klMini">'+kailFish.map((f,i)=>f[6]===m?kailBest.fish[i]?'<img alt="" style="border-color:'+kailInk[f[1]]+'" src="thumb/'+(KINDS+1+i)+'.webp">':'<i style="border-color:'+kailInk[f[1]]+';color:'+kailInk[f[1]]+'">?</i>':'').join('')+'</div></div></div>').join('')],
 ['Fungsi joran','<p>Beli ikut turutan di Kedai. Joran baru membuka tempat baru <u>dan</u> lebih kuat.</p><section class="klPower"><div><b>Bar</b>Bar lebih lebar, ikan susah terlepas</div><div><b>Tuah</b>Lebih kerap jumpa ikan rare</div><div><b>Cepat makan</b>Kurang masa menunggu</div></section><section class="klHow">'+kailRods.map((R,i)=>row('joran'+i,R[0]+' · '+(i?R[1].toLocaleString('en-US')+' syiling':'percuma'),R[6]+(i?'<br><span>Bar +'+Math.round((R[3]/.3-1)*100)+'% · Tuah +'+Math.round(R[2]*100)+'% · Cepat makan +'+Math.round((1-R[4])*100)+'%</span>':''),'width:104px;transform:rotate(-7deg)')).join('')+'</section>'],
 ['Syiling dan hadiah','<section class="klHow">'+row('ikon','Ikan pertama disimpan','Setiap jenis yang pertama masuk akuarium awak, boleh berlaga dan jadi induk dengan ikan biasa (kecuali Mythic). Syiling tetap dapat!')+row('i_hadiah','Misi Atuk','Tiga misi baru setiap hari. Siap semua, dapat umpan wangi.')+row('timbun','Ikan sama terus dijual',[0,1,2,3,4,5].map(i=>tag(i)+' '+kailPay[i]).join(' · ')+' syiling. '+KAIL_X2+' ikan pertama setiap hari bernilai <u>x2</u>. Ada bonus pada balingan ke-'+KAIL_STEPS.map(s=>s[0]).join(', ')+'.')+row('umpan','Umpan Wangi','Beli dengan syiling biasa. Ikan lebih cepat makan, peluang rare tetap sama.')+row('l_album','Lengkapkan index','Hadiah pada '+KAIL_ALBUM.map(g=>g[0]).join(', ')+' jenis. '+KAIL_DRY+' ikan tanpa jenis baru? Yang seterusnya dijamin jenis baru (Common hingga Epic). Dapat semua '+KAIL+' ikan, menang <u>ikan giant misteri</u>! Tengok dalam Album.')+row('l_emas','Papan juara','Ikan <u>paling berat</u> menang bila event tamat. Lagi rare, lagi berat: Mythic paling berat ('+kailFish.find(f=>f[1]===5).slice(2,4).join(' hingga ')+' g).')+'</section>']];
 kailMust=must?n:null;kailWin(pages[n][0],(must?'<p class="klStep">Belajar '+n+'/3</p>':'<div class="klTabs">'+['Cara main','Tempat & ikan','Joran','Syiling'].map((h,i)=>'<button data-kg="'+i+'" class="'+(i===n?'gold':'')+'">'+h+'</button>').join('')+'</div>')+pages[n][1]+'<button id="klOk" class="gold">'+(!must?'Tutup':n<3?'Seterusnya':'Faham, jom pancing!')+'</button>'+(must&&n>1?'<button id="klPrev">Sebelum</button>':''));panel.classList.toggle('must',must);panel.scrollTop=0;
 for(const e of $('inside').querySelectorAll('[data-kg]'))e.onclick=()=>{sfx('tap');kailGuide(+e.dataset.kg)};if($('klPrev'))$('klPrev').onclick=()=>kailGuide(n-1,true);
 $('klOk').onclick=()=>{sfx('tap');if(must&&n<3)return kailGuide(n+1,true);if(must){kailMust=null;kailBest.learn=2;kailSave();sfx('found3');kailSay(KL,'Sekarang giliran awak! Kumpul '+kailRods[1][1].toLocaleString('en-US')+' syiling untuk '+kailRods[1][0],5)}panel.close()}
}
panel.addEventListener('close',()=>{panel.classList.remove('must');if(kailMust!==null&&KL)setTimeout(()=>{if(kailMust!==null&&KL&&!panel.open)kailGuide(kailMust,true)},60)});
// The poster on the first visit
function kailHello(){
 if($('klHello'))return;const e=document.createElement('section');e.id='klHello';e.innerHTML='<h1>JORAN ATUK<em>3 tempat · '+KAIL+' ikan laga baru · lengkapkan semua, dapat IKAN GIANT misteri!</em></h1><div><button id="klStart" class="gold">Jom memancing!</button></div>';kailBox.append(e);
 const go=()=>{kailBest.seen=1;kailSave();sfx('splash');e.classList.add('go');setTimeout(()=>e.remove(),550)};$('klStart').onclick=()=>{go();if(kailBest.learn===1)kailGuide(1,true)}
}
function kailGo(m){kailBest.map=m;kailSave();kailPics();const k=newKail();k.shown=KL?.shown;k.last=KL?.last||0;KL=k;kailSay(KL,kailMaps[m][2],4);kailArrive=1;sfx('splash');if(panel.open)panel.close()}
let kailArrive=0;
function kailMapView(){
 kailWin('Pilih tempat memancing',kailMaps.map((M,m)=>{const open=kailBest.own>=m,top=m===2?4:m===1?3:2;return '<div style="'+kailRow+(open?kailInk[top]:'#5a6a6a')+'"><img alt="" src="pancing/peta'+m+'.webp" style="width:112px;height:58px;object-fit:cover;border-radius:9px;flex:none;'+(open?'':'filter:grayscale(1) brightness(.55)')+'"><div style="flex:1;min-width:0"><b style="font-size:17px">'+(m+1)+'. '+M[0]+'</b><span style="display:block;font-size:13px;line-height:1.35;opacity:.85;margin-top:3px">Ikan sampai <b style="color:'+kailInk[top]+'">'+kailRank[top]+'</b>'+(m===2?' dan <b style="color:'+kailInk[5]+'">Mythic</b> (Joran Naga)':'')+' · album '+kailGot(m)+'/'+kailIn(m)+'<br>'+kailOdds(m).map((v,i)=>v&&i?'<b style="color:'+kailInk[i]+'">'+kailRank[i]+' '+kailPct(v)+'</b>':'').filter(Boolean).join(' · ')+'</span></div>'+(open?'<button data-km="'+m+'" class="'+(kailBest.map===m?'':'gold')+'" style="margin:0">'+(kailBest.map===m?'Di sini':'Pergi')+'</button>':'<button data-km="kedai" style="margin:0">Perlu '+kailRods[m][0]+'</button>')+'</div>'}).join(''));
 for(const e of $('inside').querySelectorAll('[data-km]'))e.onclick=()=>e.dataset.km==='kedai'?kailShop():+e.dataset.km===kailBest.map?panel.close():kailGo(+e.dataset.km)
}
const kailRodPic=i=>'<img alt="" src="pancing/joran'+i+'.webp" style="width:132px;height:auto;flex:none;transform:rotate(-7deg)">';
function kailShop(note=''){
 const B=kailDay();
 kailWin('Kedai Joran','<p>'+(typeof note==='string'&&note?'<b>'+note+'</b><br>':'')+'Awak ada '+kailCoin(B.coins)+' · 25 ikan pertama setiap hari bernilai <b>x2</b>'+(KAIL_STEPS[B.bonus]?'<br>Bonus seterusnya: balingan ke-<b>'+KAIL_STEPS[B.bonus][0]+'</b> dapat <b>+'+KAIL_STEPS[B.bonus][1]+'</b> syiling · awak dah baling '+B.casts:'')+'</p>'+kailRods.map((R,i)=>{const own=i<=B.own,nx=i===B.own+1,ok=nx&&B.coins>=R[1];return '<div style="'+kailRow+(B.rod===i?'#ffd24a':own||nx?'#4f8f88':'#3b4a4c')+'">'+kailRodPic(i)+'<div style="flex:1;min-width:0"><b>'+R[0]+'</b><span style="display:block;font-size:13px;line-height:1.35;opacity:.85;margin-top:3px">'+R[6]+(nx&&!ok?' · kurang '+(R[1]-B.coins).toLocaleString('en')+' syiling':'')+(i?'<br>Bar +'+Math.round((R[3]/.3-1)*100)+'% · Tuah +'+Math.round(R[2]*100)+'% · Cepat makan +'+Math.round((1-R[4])*100)+'%':'')+'</span></div>'+(own?'<button data-kj="'+i+'" style="margin:0" '+(B.rod===i?'disabled':'')+'>'+(B.rod===i?'Dipakai':'Pakai')+'</button>':'<button data-kj="'+i+'" class="'+(ok?'gold':'')+'" style="margin:0" '+(ok?'':'disabled')+'>'+R[1].toLocaleString('en')+(nx&&!ok?'':'')+'</button>')+'</div>'}).join('')
 +'<h3>Umpan Wangi</h3><div style="'+kailRow+'#4f8f88"><img alt="" src="pancing/umpan.webp" style="width:58px;height:auto;flex:none"><div style="flex:1"><b>'+BAIT_CASTS+' balingan ikan cepat makan</b><span style="display:block;font-size:13px;line-height:1.35;opacity:.85;margin-top:3px">Peluang rank tak berubah · ada '+B.bait+' lagi · hari ini '+B.packs+'/'+BAIT_DAY+'</span></div><button id="klBait" style="margin:0" '+(B.packs>=BAIT_DAY||kailLive()&&user.coins<BAIT_COST?'disabled':'')+'>'+BAIT_COST+' syiling</button></div><p>'+(kailLive()?'Umpan guna syiling biasa. Awak ada '+user.coins.toLocaleString('en-US')+'.':'Ujian owner: syiling biasa awak tak ditolak.')+'</p>');
 $('klBait').onclick=()=>{if(B.packs>=BAIT_DAY||kailLive()&&user.coins<BAIT_COST)return;if(kailLive())user.coins-=BAIT_COST;B.packs++;B.bait+=BAIT_CASTS;kailSave();sfx('coin');kailShop('Umpan sudah dipasang!')};
 for(const e of $('inside').querySelectorAll('[data-kj]'))e.onclick=()=>{const i=+e.dataset.kj;if(i<=B.own){B.rod=i;kailSave();kailPics();sfx('tap');return kailShop()}if(i!==B.own+1||B.coins<kailRods[i][1])return;B.coins-=kailRods[i][1];if(i===1)B.murah=1;if(i===2)B.murah2=1;B.own=B.rod=i;kailSave();kailPics();sfx('coin');sfx('found4');
  const m=Math.min(i,2);kailWin('Joran baru!','<div style="text-align:center;transform:scale(1.9);margin:26px 0 22px">'+kailRodPic(i)+'</div><h2 style="text-align:center">'+kailRods[i][0]+'</h2><p style="text-align:center">'+(i<3?'<b>'+kailMaps[i][0]+'</b> sudah terbuka! Ada ikan <b style="color:'+kailInk[i+2]+'">'+kailRank[i+2]+'</b> di sana.':'<b style="color:'+kailInk[5]+'">Mythic</b> kini boleh makan umpan awak di Lubuk Purba!')+'</p><button id="klOk" class="gold">'+(B.map===m?'Sambung':'Pergi '+kailMaps[m][0])+'</button>');$('klOk').onclick=()=>B.map===m?panel.close():kailGo(m)}
}
function kailTest(){
 for(const n of ['k3','k4','k5','naga','burung0','burung1','burung2','burung3','teratai0','teratai1','teratai2','teratai3'])kailSrc(n);KA.forEach((im,i)=>{if(!im.getAttribute('src'))im.src='pancing/'+(kailFish[i][7]||'selipar')+'.webp'});
 const b=(k,v,s,on)=>'<button data-'+k+'="'+v+'" class="'+(on?'gold':'')+'" style="min-height:38px;padding:6px 12px;margin:0;font-size:13px">'+s+'</button>',row=l=>'<div style="display:flex;flex-wrap:wrap;gap:7px;margin:6px 0">'+l.join('')+'</div>';
 kailWin('Ujian Memancing','<h3>Tengok saat dapat</h3>'+row(kailRank.slice(0,6).map((n,i)=>b('kr',i,n,i>2)))+'<h3>Ikan seterusnya</h3>'+row([b('kf','','Rawak',PUJ.fish===null),...kailFish.map((f,i)=>b('kf',i,f[0],PUJ.fish===i))])+'<h3>Lain-lain</h3>'+row([b('ko','fast','Ikan cepat makan: '+(PUJ.fast?'YA':'TIDAK'),PUJ.fast),b('ko','win','Terus dapat: '+(PUJ.win?'YA':'TIDAK'),PUJ.win),b('ko','wipe','Mula dari kosong'),b('ko','poster','Tunjuk poster'),b('ko','lesson','Ulang tutorial'),b('ko','pilih','Pilih ikan Joran Atuk')])+'<h3>Syiling pancing: '+kailBest.coins.toLocaleString('en')+'</h3>'+row([b('kc',100,'+100'),b('kc',1000,'+1,000'),b('kc',7000,'+7,000')])+'<button id="klOk" class="gold">Sambung</button>');
 for(const e of $('inside').querySelectorAll('[data-kc]'))e.onclick=()=>{kailBest.coins+=+e.dataset.kc;kailSave();sfx('coin');kailTest()};
 for(const e of $('inside').querySelectorAll('[data-kr]'))e.onclick=()=>{const a=kailFish.map((f,i)=>i).filter(i=>i!==JUNK&&kailFish[i][1]===+e.dataset.kr),K=KL;panel.close();K.mode='tarik';K.clean=false;K.got=1;if(!K.float||K.float.x<1)K.float={x:1.45,y:.68,up:0};K.next=a[Math.floor(Math.random()*a.length)];kailLand(K)};
 for(const e of $('inside').querySelectorAll('[data-kf]'))e.onclick=()=>{PUJ.fish=e.dataset.kf===''?null:+e.dataset.kf;if(KL.mode==='tunggu')KL.next=PUJ.fish??KL.next;panel.close()};
 for(const e of $('inside').querySelectorAll('[data-ko]'))e.onclick=()=>{const k=e.dataset.ko;if(k==='pilih')return window.pilihIkan?.();if(k==='lesson'){kailBest.learn=0;kailSave();panel.close();Object.assign(KL,newKail());return}if(k==='poster'){panel.close();return kailHello()}if(k==='wipe'){kailWipe();kailGo(0);return}else PUJ[k]=!PUJ[k];kailTest()};$('klOk').onclick=()=>panel.close()
}
// ---- Pictures: stand-ins until the artwork is here ----
const KA=[];
function kailArt(){if(!KA.length)kailFish.forEach(()=>KA.push(new Image));kailPics()}
// ---- The catch: the water turns, a pillar of light bursts out of it, the fish rises in it as a white shape and shows itself. The rarer, the longer and the stronger. ----
const kailLong=[1.1,1.25,1.9,4.4,5.2,7.2],kailBeat={3:[1.25,2.7,2.8],4:[1.45,2.95,3.05],5:[1.8,4.3,4.4]},kailMood=[null,null,null,['#24105c',.8],['#54300a',.78],['#3c0307',.88]],kailBeam=['#eafff8','#58ec82','#3fa6ff','#b45cff','#ffb01c','#ff2e22'],kailDeep=['#7fa9a0','#1f9a55','#1450d8','#6a18e0','#ff8a00','#d10020'];
const ez=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// What the show looks like at this moment. A: the pillar breaks out, B: the fish is up, C: it shows itself.
function kailFx(K){
 const r=K.news?kailFish[K.news.i][1]:0,D=kailLong[r],a=K.t,X={r,vort:0,beam:0,rays:0,ring:-1,dark:0,up:1,white:0,A:0,B:0,C:0,title:-1};
 if(K.mode==='naik'){
  if(r<3){X.vort=.75*ez(a/D*2.2);X.beam=(.5+.2*r)*ez((a/D-.12)*5);X.up=ez((a/D-.12)/.75);X.rays=.25*ez((a/D-.6)*3)}
  else{const [A,B,C]=kailBeat[r];Object.assign(X,{A,B,C});X.vort=ez(a/A);X.beam=a<A?.1*ez(a/A)*(.6+.4*Math.sin(t*31)):ez((a-A)/.16)*(1-.3*ez((a-C)/1.2));X.up=r===5?ez((a-A-1)/(B-A-1)):ez((a-A-.25)/(B-A-.25));X.white=a<C?1:1-ez((a-C)/.3);X.rays=ez((a-C)/.35);X.ring=(a-C)/.8;X.dark=ez(a/.6);X.title=a-C}}
 else if(K.mode==='kad'){X.vort=.9*(1-ez(a/2.2));X.beam=(r<3?.5+.2*r:.7)*(1-ez(a/1.5));X.rays=r<3?.25+.1*r:.75;X.dark=r<3?0:1-.45*ez(a/1.2)}
 return X
}
const kailGlsl=`precision highp float;uniform vec2 res,o,f;uniform float t,z,vort,beam,rays,ring,big;uniform vec3 c1,c2;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res.y;vec3 c=vec3(0.),w=vec3(1.);
 if(vort>.01){vec2 q=(p-o)/z;q.y*=3.1;float r=length(q)+1e-3,a=atan(q.y,q.x),R=(.24+.075*big)*vort+.02;
  if(r<R*1.8){float l=log(r+.015),s=.5+.5*sin(a*3.+l*6.5-t*(5.+big)),m=smoothstep(R,R*.35,r);
  float fo=fb(vec2(a*2.546+l*3.-t*2.,r*22.-t));c+=(c1*s*s*1.15+c2*.5+w*pow(s,7.)*(.35+fo)*1.1)*m*min(1.,vort*1.3);
  c+=mix(c1,w,.75)*exp(-r*r*(70.-7.*big))*vort*1.5;
  for(int i=0;i<3;i++){float k=fract(t*.55+float(i)/3.),R2=k*R*1.7;c+=mix(c1,w,.45)*exp(-pow((r-R2)/(.006+.012*k),2.))*(1.-k)*vort;}}}
 if(beam>.01){float g=smoothstep(o.y+.012*z,o.y-.05*z,p.y),b=(.075+.03*big)*z*(.55+.45*beam)*(1.+.35*exp(-abs(o.y-p.y)*9.)),x=p.x-o.x+(n(vec2(p.y*4.+t*6.,2.))-.5)*.022,e=abs(x)/b;
  float s=fb(vec2(x/b*3.4+9.,p.y*2.2+t*3.6)),s2=n(vec2(x/b*11.,p.y*.9+t*5.));
  c+=g*beam*(c1*smoothstep(1.15,.1,e)*(.5+1.*s)+w*exp(-e*e*7.)*(.35+.75*s)+mix(c1,w,.5)*pow(s2,5.)*smoothstep(1.05,.4,e)*1.3+c2*exp(-e*1.1)*.4);
  c+=mix(c1,w,.6)*exp(-length((p-o)*vec2(1.,1.7))*(11.-big))*beam*1.1;}
 if(rays>.01||ring>0.){vec2 d=p-f;float l=length(d),a=atan(d.y,d.x),y=pow(.5+.5*sin(a*9.+t*.55),5.)*.6+pow(.5+.5*sin(a*14.-t*.4),7.)*.55+pow(.5+.5*sin(a*5.+t*.23),9.)*.5;
  c+=(c1*y*(.75+.12*big)+c2*y*.35)*rays*exp(-l*(2.1-.2*big));c+=mix(c1,w,.35)*exp(-l*l*9.)*rays*.75;
  if(ring>0.&&ring<1.){float k=1.-pow(1.-ring,2.);c+=mix(c1,w,.6)*(exp(-pow((l-k*1.5)/(.012+.05*ring),2.))+.5*exp(-pow((l-k*.95)/(.01+.04*ring),2.)))*(1.-ring)*1.3;c+=w*exp(-ring*9.)*exp(-l*1.2)*1.2;}}
 gl_FragColor=vec4(1.-exp(-c*1.25),1.);}`;
let kailGl=null;
function kailGlDraw(W,H,X,o,f,z){
 if(kailGl===null)try{const can=document.createElement('canvas'),g=can.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)throw 0;const pr=g.createProgram();for(const [k,src] of [[g.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,kailGlsl]]){const q=g.createShader(k);g.shaderSource(q,src);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q));g.attachShader(pr,q)}g.linkProgram(pr);g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);const u={};for(const n of ['res','o','f','t','z','vort','beam','rays','ring','big','c1','c2'])u[n]=g.getUniformLocation(pr,n);can.addEventListener('webglcontextlost',()=>{kailGl=null});kailGl={can,g,u}}catch(e){kailGl=false;if(e)oops.push(('pancing: '+(e.message||e)).slice(0,140))}
 if(!kailGl)return false;const {can,g,u}=kailGl,k=Math.min(1,[560,360,220][kailLow]/H),w=Math.round(W*k),h=Math.round(H*k);if(can.width!==w||can.height!==h){can.width=w;can.height=h;g.viewport(0,0,w,h)}
 const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);g.uniform2f(u.res,w,h);g.uniform2f(u.o,...o);g.uniform2f(u.f,...f);g.uniform1f(u.t,t%600);g.uniform1f(u.z,z);for(const n of ['vort','beam','rays','ring'])g.uniform1f(u[n],X[n]);g.uniform1f(u.big,X.r);g.uniform3f(u.c1,...rgb(kailBeam[X.r]));g.uniform3f(u.c2,...rgb(kailDeep[X.r]));g.drawArrays(g.TRIANGLES,0,3);return true
}
const kailCalm=matchMedia('(prefers-reduced-motion:reduce)');
// The fish swims in place: strips of its picture, the tail moves most. white: 1 = only its shape, in light.
const kailOff=document.createElement('canvas');kailOff.width=720;kailOff.height=520;const ko=kailOff.getContext('2d');
function kailShow(i,x,y,w,{rot=0,white=0,still=false,ink='#fff'}={}){
 const im=KA[i];if(!loaded(im))return;const k=Math.min(660/im.naturalWidth,470/im.naturalHeight),iw=im.naturalWidth*k,ih=im.naturalHeight*k,s=w/720;ko.globalCompositeOperation='source-over';ko.globalAlpha=1;ko.clearRect(0,0,720,520);ko.drawImage(im,360-iw/2,260-ih/2,iw,ih);if(white>0){ko.globalCompositeOperation='source-atop';ko.globalAlpha=white;const g=ko.createLinearGradient(0,30,0,490);g.addColorStop(0,ink);g.addColorStop(.34,'#fff');g.addColorStop(.62,'#fff');g.addColorStop(1,ink);ko.fillStyle=g;ko.fillRect(0,0,720,520)}
 kx.save();kx.translate(x,y);if(white>0){kx.globalCompositeOperation='lighter';kx.globalAlpha=white*.8;const g=kx.createRadialGradient(0,0,0,0,0,w*.62);g.addColorStop(0,ink);g.addColorStop(1,ink+'00');kx.fillStyle=g;kx.fillRect(-w,-w,2*w,2*w);kx.globalCompositeOperation='source-over';kx.globalAlpha=1}
 kx.rotate(rot);// Strips that lean from one height to the next, so that the edge of a fin stays one line and shows no stairs.
 const n=[30,24,20][kailLow],at=u=>still?0:Math.sin(t*5.2+u*4.5)*Math.max(0,.72-u)*w*.075;for(let j=0;j<n;j++){const u=j/n,a=at(u),b=at(u+1/n);kx.save();kx.transform(1,(b-a)/(w/n),0,1,-w/2+u*w,a);kx.drawImage(kailOff,u*720,0,720/n+1,520,0,-260*s,(720/n+1)*w/720,520*s);kx.restore()}kx.restore()
}
// ---- The guests of the show (his pictures): a lotus for Epic, a golden bird for Legendary, a dragon of fire for Mythic; a ring, a splash, a star and a spout in the colour of the rank ----
const kailPic={},kailInks={};
// Pictures come when they are needed: first the place, the man and his rod, then the show, and the fish of this place only.
// A picture that did not arrive is asked for again, or a short break in the net would leave the jetty waiting for ever.
const kailLoad=(im,n)=>{if(im.getAttribute('src'))return;im.onerror=()=>{im.removeAttribute('src');setTimeout(()=>kailLoad(im,n),1500)};im.src='pancing/'+n+'.webp'};
const kailSrc=n=>kailLoad(kailPic[n]??=new Image,n),kailFishSrc=i=>KA[i]&&kailLoad(KA[i],kailFish[i][7]||'selipar');
// The fish of a place come one after another; the one that is about to bite goes first (kailFishSrc in kailStep).
let kailLine=0;
function kailQueue(m){const my=++kailLine,l=kailFish.map((f,i)=>i).filter(i=>(kailFish[i][6]===m||i===JUNK||!i)&&!KA[i].getAttribute('src')),go=()=>{if(my!==kailLine||!l.length||!KL)return;const im=KA[l.shift()];if(im.getAttribute('src'))return go();const n=kailFish[KA.indexOf(im)];im.addEventListener('load',go,{once:true});kailLoad(im,n[7]||'selipar')};go();go()}
const kailReady=()=>['map'+kailBest.map,'jeti'+kailBest.map,'atuk','joran'+kailBest.rod].every(n=>loaded(kailPic[n]));
function kailPics(){
 const m=kailBest.map;for(const n of ['map'+m,'jeti'+m,'atuk','joran'+kailBest.rod,'syiling','pelampung'])kailSrc(n);
 const more=()=>{for(const n of ['bulat','percik','bintang','pusar','k0','k1','k2',...m?['k3','teratai0','teratai1','teratai2','teratai3']:[],...m>1?['k4','k5','burung0','burung1','burung2','burung3','naga']:[]])kailSrc(n);kailQueue(m)};
 if(kailReady())more();else setTimeout(more,900)
}
function kailInked(n,col){const im=kailPic[n],k=n+col;if(!loaded(im))return null;if(!kailInks[k]){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=im.naturalWidth;c.height=im.naturalHeight;x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);kailInks[k]=c}return kailInks[k]}
// one light picture, coloured, with a white heart; x y in px, w its width, foot: how much of its height is above the point
function kailGleam(n,col,x,y,w,a,{rot=0,flat=1,sx=1,foot=.5,heart=.5}={}){const im=kailInked(n,col);if(!im||a<=.01)return;const h=w*im.height/im.width;kx.save();kx.globalCompositeOperation='lighter';kx.translate(x,y);kx.scale(sx,flat);kx.rotate(rot);kx.globalAlpha=Math.min(1,a);kx.drawImage(im,-w/2,-h*foot,w,h);if(heart&&loaded(kailPic[n])){kx.globalAlpha=Math.min(1,a*heart);kx.drawImage(kailPic[n],-w/2,-h*foot,w,h)}kx.restore()}
// The dragon follows one fixed path like a snake: out of the whirlpool, up round the pillar, then in a ring round the fish.
const NAGA={neck:1196,mid:145,lag:4.7,turn:8.4};
function kailNagaWay(K,q,P,wide){const F=K.float,u=ez(q/NAGA.turn),R=.1+.62*ez(q/(NAGA.turn*.62)),cx=F.x+(wide*.5-F.x)*ez(q/6),cy=F.y+.06+(.555-F.y-.06)*u;return [cx+R*Math.cos(q+.6),cy+R*.27*Math.sin(q+.6),Math.sin(q+.6)]}
function kailNaga(K,H,wide,age,leave,front){
 const im=kailPic.naga;if(!loaded(im)||age<=0||leave>=1)return;const q0=7.55*(1-(1-Math.min(1,age/2.75))**1.7)+.11*age+5*ez(leave),N=96,W=NAGA.neck,rise=-ez(leave)*1.5,s0=H*.002*(.55+.45*ez(age/1.6)),pts=[];
 for(let j=0;j<=N;j++){const q=q0-NAGA.lag*j/N;if(q<0)break;const [x,y,z]=kailNagaWay(K,q,null,wide);pts.push([x*H,(y+rise*(1+j/N*.0)+Math.sin(t*3-j*.16)*.012)*H,z])}
 if(pts.length<2)return;const al=1-ez((leave-.45)/.55);kx.save();const base=kx.getTransform();
 for(let j=pts.length-2;j>=0;j--){const a=pts[j+1],b=pts[j],z=(a[2]+b[2])/2;if((z>-.02)!==front)continue;const s=s0*(1+.2*z),dx=b[0]-a[0],dy=b[1]-a[1],w=W/N,sx=W*(1-(j+1)/N),min=H*.012,ex=Math.abs(dx)<min?min*(dx<0?-1:1):dx;kx.setTransform(base);kx.globalAlpha=al*(front?1:.93);kx.transform(ex/w,dy/w,0,s,a[0]-(ex-dx)/2,a[1]);kx.drawImage(im,sx,0,w+2.5,216,0,-NAGA.mid,w+2.5,216)}
 const h=pts[0],n=pts[Math.min(3,pts.length-1)],hz=h[2]>-.02;if(hz===front){const dx=h[0]-n[0],dy=h[1]-n[1],l=Math.hypot(dx,dy)||1,f=dx/l,flip=f<0?-1:1,s=s0*(1+.2*h[2])*1.05,rot=clamp(Math.atan2(dy,Math.abs(dx)+l*.35),-.7,.7);kx.setTransform(base);kx.globalAlpha=al;kx.translate(h[0],h[1]);kx.scale(flip,1);kx.rotate(rot+Math.sin(t*4)*.04);kx.scale(s*Math.max(.62,Math.abs(f)),s);kx.drawImage(im,W-46,0,1488-W+46,216,-46,-NAGA.mid,1488-W+46,216);
  kx.globalCompositeOperation='lighter';const e=kx.createRadialGradient(170,-24,0,170,-24,46);e.addColorStop(0,'#ffe9a0');e.addColorStop(.3,'#ff7a1a');e.addColorStop(1,'#ff2a0000');kx.fillStyle=e;kx.globalAlpha=al*(.6+.3*Math.sin(t*9));kx.fillRect(110,-80,120,112)}
 kx.setTransform(base);kx.globalCompositeOperation='lighter';for(let j=0;j<46;j++){const k=pts[Math.floor(kailBit(j*7,.13)*pts.length)];if((k[2]>-.02)!==front)continue;const v=kailBit(j,t*1.1),R=H*(.007+.012*kailBit(j*3,.4))*(1-v),x=k[0]+(kailBit(j*5,.6)-.5)*H*.05,y=k[1]-H*(.03+.13*v),g=kx.createRadialGradient(x,y,0,x,y,R*2);g.addColorStop(0,'#fff1b0');g.addColorStop(.4,'#ff8a1e');g.addColorStop(1,'#ff1a0000');kx.globalAlpha=al*(1-v);kx.fillStyle=g;kx.fillRect(x-R*2,y-R*2,R*4,R*4)}
 kx.restore()
}
// The bird beats its wings up the pillar, then hangs behind the fish with wings wide.
function kailBird(K,H,wide,age,leave,B){
 if(age<=0||leave>=1||!loaded(kailPic.burung2))return;const F=K.float,u=ez(age/B),fast=age<B?9.5:3.2,ph=(K.flap=(K.flap||0)+fast*Math.min(.05,K.dt||0)),a=age<B+.1||leave>0?[0,1,2,3,2,1]:[1,2,2,2,2,1],i=Math.floor(ph)%6,f=ph%1,x=(F.x+(wide*.5-F.x)*u)*H,y=(F.y+.1-(F.y+.1-.47)*u-Math.sin(u*PI)*.08+Math.sin(ph*PI/3)*.012-ez(leave)*1.4)*H,w=H*(.3+1.6*u),h=w*505/580,al=ez((age-.12)/.3)*(1-ez((leave-.5)/.5));
 kx.save();const g=kx.createRadialGradient(x,y-h*.12,0,x,y-h*.12,w*.55);g.addColorStop(0,'#ffcf5a88');g.addColorStop(1,'#ff9a0000');kx.globalCompositeOperation='lighter';kx.globalAlpha=al;kx.fillStyle=g;kx.fillRect(x-w,y-w,2*w,2*w);kx.globalCompositeOperation='source-over';
 for(const [n,o] of [[a[i],1],[a[(i+1)%6],ez((f-.35)/.65)]])if(o>0){kx.globalAlpha=al*o;kx.drawImage(kailPic['burung'+n],x-w/2,y-h*.42,w,h)}
 kx.globalCompositeOperation='lighter';kx.globalAlpha=al*(.22+.1*Math.sin(t*5));kx.drawImage(kailPic['burung'+a[i]],x-w/2,y-h*.42,w,h);kx.restore()
}
// The lotus grows out of the whirlpool and opens under the fish.
function kailLotus(K,H,wide,age,leave,B){
 if(age<=0||leave>=1||!loaded(kailPic.teratai3))return;const F=K.float,u=ez(age/B),o=clamp((age/B-.12)/.88,0,1)**.8*3,i=Math.min(2,Math.floor(o)),f=ez((o-i-.25)/.75),x=(F.x+(wide*.5-F.x)*u)*H,y=(F.y+.05+(.86-F.y-.05)*u+ez(leave)*.5)*H,pop=1+.06*Math.sin(age*9)*Math.exp(-age),w=H*(.3+1.05*u)*pop,h=w*443/764,al=ez(age/.3)*(1-ez(leave));
 kx.save();kx.globalCompositeOperation='lighter';const g=kx.createRadialGradient(x,y-h*.5,0,x,y-h*.5,w*.7);g.addColorStop(0,'#c46bffaa');g.addColorStop(1,'#6a18e000');kx.globalAlpha=al;kx.fillStyle=g;kx.fillRect(x-w,y-h*2,2*w,h*3);kx.globalCompositeOperation='source-over';
 const put=(n,a,z)=>{kx.globalAlpha=al*a;kx.drawImage(kailPic['teratai'+n],x-w*z/2,y-h*z*.98,w*z,h*z)};put(i,1-ez((f-.5)*2)*(i<2||f>0?1:0),1+.07*f);if(f>0)put(i+1,f,.93+.07*f);kx.globalCompositeOperation='lighter';kx.globalAlpha=al*(.2+.12*Math.sin(t*4));kx.drawImage(kailPic['teratai'+(f>.5?i+1:i)],x-w/2,y-h*.98,w,h);kx.restore()
}
const kailBit=(n,a)=>((n*.61803+a)%1+1)%1;
// What the camera and the clock take from the left and the right of the picture, in points; never less than a small margin.
let kailEdges=[];
const kailEdge=(W,H)=>{if(kailEdges[2]!==W||kailEdges[3]!==H){const e=document.createElement('i');e.style.cssText='position:absolute;visibility:hidden;padding:0 var(--sr) 0 var(--sl)';kailBox.append(e);const c=getComputedStyle(e);kailEdges=[Math.max(H*.06,(parseFloat(c.paddingLeft)||0)+8),Math.max(W*.03,(parseFloat(c.paddingRight)||0)+8),W,H];e.remove()}return kailEdges};
const kailText=(s,x,y,size,col,al='center',st=.18)=>{kx.font='900 '+Math.round(size)+'px Nunito,system-ui';kx.textAlign=al;kx.textBaseline='middle';kx.lineJoin='round';kx.lineWidth=Math.max(3,size*st);kx.strokeStyle='#00140ce0';kx.fillStyle=col;kx.strokeText(s,x,y);kx.fillText(s,x,y)};
// The old man (his picture, eight poses of 460 x 490 with the feet at 230, 480) and the rod in his hands, bent in strips. Gives back where the tip of the rod is.
const ATUK=[[77,-189,-.5,.05],[-127,-385,-2,.03],[172,-289,-.3,.04],[82,-177,-.42,.06],[93,-190,-.45,.22],[4,-267,-.92,.62],[127,-428,-1.3,.03],[75,-115,.3,.1]],ROD_AT=87,ROD_MID=59;
function kailMan(K,H){
 const m=K.mode,k=H*.00087,x=H*.6,y=H*.54,X=m==='naik'?kailFx(K):null,pose=m==='kuasa'?1:m==='lontar'?(K.t<.13?1:2):m==='tunggu'?(K.jerk>.05||K.t<5?0:3):m==='sambar'?4:m==='tarik'?5:m==='naik'?(X.r>2&&K.t<X.C?4:6):m==='kad'?(K.t<1.3?6:0):m==='putus'?7:0;
 if(K.look!==pose){K.look=pose;K.lookT=0}K.lookT=(K.lookT||0)+(K.dt||0);
 let [hx,hy,a,bend]=ATUK[pose];if(m==='kuasa')a=-1.15-1.35*K.power;if(m==='tarik'){a+=-.1*K.pull+Math.sin(K.t*21)*.018;bend+=.25*K.pull}if(m==='tunggu'){a+=.14*K.jerk+Math.sin(t*1.7)*.012;bend+=.2*K.jerk}
 K.pose=K.pose||{a,bend};for(const [n,v] of [['a',a],['bend',bend]])K.pose[n]+=(v-K.pose[n])*Math.min(1,(K.dt||.016)*(m==='lontar'?34:13));a=K.pose.a;bend=K.pose.bend;
 const pop=Math.exp(-K.lookT*13)*Math.cos(K.lookT*26)*.07,air=pose===6?Math.abs(Math.sin(K.t*6.2))*.05*H:0,sway=m==='tarik'?Math.sin(K.t*6)*.03-(K.inside?0:.03):0,by=1+Math.sin(t*2)*.006-pop,bx=1+pop*.7,im=kailPic.atuk;if(!loaded(im))return [x,y-H*.4];
 if(pose!==6||air<H*.03){kx.globalAlpha=.28-(air/H)*4;kx.fillStyle='#000';kx.beginPath();kx.ellipse(x,y,H*.085,H*.009,0,0,2*PI);kx.fill();kx.globalAlpha=1}
 kx.save();kx.translate(x,y-air);kx.rotate(sway);kx.scale(k*bx,k*by);const sx=pose%4*460,sy=(pose>>2)*490;kx.drawImage(im,sx,sy,460,490,-230,-480,460,490);
 // The rod: straight up to the hands, then bending more and more towards its thin end
 const rod=kailPic['joran'+kailBest.rod],N=24,L=911,z=.9;let px=hx,py=hy;const ends=[];if(loaded(rod)){const strip=(u0,w,X0,Y0,an)=>{kx.save();kx.translate(X0,Y0);kx.rotate(an);kx.scale(z,z);kx.drawImage(rod,u0,0,Math.min(w+1.5,L-u0),169,0,-ROD_MID,Math.min(w+1.5,L-u0),169);kx.restore()};strip(0,ROD_AT,hx-Math.cos(a)*ROD_AT*z,hy-Math.sin(a)*ROD_AT*z,a);for(let j=0;j<N;j++){const w=(L-ROD_AT)/N,u=j/N,an=a+bend*u*u*2.6;strip(ROD_AT+j*w,w,px,py,an);px+=Math.cos(an)*w*z;py+=Math.sin(an)*w*z;ends.push([px,py])}
  if(kailBest.rod){kx.globalCompositeOperation='lighter';for(let j=0;j<4+kailBest.rod*4;j++){const v=kailBit(j,t*.8),e=ends[Math.floor(kailBit(j*7,.3)*N)],R=11*(1-v),X0=e[0]+(kailBit(j*5,.2)-.5)*16,Y0=e[1]-v*42,g=kx.createRadialGradient(X0,Y0,0,X0,Y0,R);g.addColorStop(0,'#fff');g.addColorStop(.4,kailRods[kailBest.rod][5][1]);g.addColorStop(1,'#00000000');kx.globalAlpha=1-v;kx.fillStyle=g;kx.fillRect(X0-R,Y0-R,2*R,2*R)}kx.globalCompositeOperation='source-over';kx.globalAlpha=1}}
 // His fists close over the handle
 kx.beginPath();for(const [cx,cy] of pose===7?[[hx,hy]]:pose===6?[[hx,hy]]:pose===1?[[hx-15,hy+13],[hx+15,hy-15]]:[[hx-16,hy],[hx+18,hy-2]]){kx.moveTo(cx+22,cy);kx.arc(cx,cy,22,0,2*PI)}kx.clip();kx.drawImage(im,sx,sy,460,490,-230,-480,460,490);
 kx.restore();const X1=px*k*bx,Y1=py*k*by,c=Math.cos(sway),n=Math.sin(sway);return [x+X1*c-Y1*n,y-air+X1*n+Y1*c]
}
// The place itself: his picture, its water line at .532 of the height laid on .46 of the screen; the water below is drawn in bands that sway.
let kailFallen=null;function kailFall(im){if(!kailFallen){kailFallen=document.createElement('canvas');kailFallen.width=156;kailFallen.height=250;const x=kailFallen.getContext('2d'),g=x.createLinearGradient(0,0,0,250);g.addColorStop(0,'#0000');g.addColorStop(.35,'#000');g.addColorStop(.6,'#000');g.addColorStop(1,'#0000');x.drawImage(im,300,185,156,250,0,0,156,250);x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,156,250)}return kailFallen}
function kailPlace(m,W,H){
 const im=kailPic['map'+m],w=Math.max(W*1.02,H*1.74),k=w/1536,x0=(W-w)/2,y0=H*.46-545*k,sy=kailCalm.matches?0:1;kx.fillStyle=['#2f7a80','#27339a','#0a2c22'][m];kx.fillRect(0,0,W,H);
 if(loaded(im)){kx.drawImage(im,0,0,1536,547,x0,y0,w,547*k);const n=26,top=545;for(let i=0;i<n;i++){const a=top+(1024-top)*(i/n)**1.35,b=top+(1024-top)*((i+1)/n)**1.35,q=i/n;kx.drawImage(im,0,a,1536,b-a+1,x0+Math.sin(t*1.5+i*.95)*W*(.0012+.0065*q)*sy,y0+a*k,w,(b-a+1.6)*k)}
  if(m===2){kx.save();kx.globalCompositeOperation='lighter';kx.beginPath();kx.moveTo(x0+302*k,y0+186*k);kx.lineTo(x0+425*k,y0+215*k);kx.lineTo(x0+452*k,y0+500*k);kx.lineTo(x0+320*k,y0+500*k);kx.clip();const v=t*.55%1;for(const [o,a] of [[v,1-v],[(v+.5)%1,1-(v+.5)%1]]){kx.globalAlpha=.42*Math.sin(o*PI);kx.drawImage(kailFall(im),x0+300*k,y0+(185+70*o)*k,156*k,250*k)}kx.restore()}}
 const a=[['#fff3cf','#ffc27a'],['#cfd6ff','#ffc9f2'],['#ffd98a','#9fe0c8']][m];kx.lineCap='round';for(let i=0;i<24;i++){const q=(i*.618)%1,y=H*(.48+.5*((i*.377)%1)),k=(y/H-.4),x=((q+t*.006*(i%2?1:-1)+1)%1)*W,w=H*(.05+.12*((i*.71)%1))*k*2.2;kx.globalAlpha=Math.max(0,.12+.16*Math.sin(t*1.3+i));kx.strokeStyle=a[i%3?0:1];kx.lineWidth=1.6;kx.beginPath();kx.moveTo(x-w/2,y);kx.quadraticCurveTo(x,y+Math.sin(t+i)*2.5,x+w/2,y);kx.stroke()}kx.globalAlpha=1;
 if(m){kx.save();kx.globalCompositeOperation='screen';if(m===1)for(let i=0;i<7;i++){const x=(((i*.31+t*.008*(1+i%3))%1.4)-.2)*W,y=H*(.42+.05*(i%4)),R=H*.42;kx.save();kx.translate(x,y);kx.scale(1,.2);const q=kx.createRadialGradient(0,0,0,0,0,R);q.addColorStop(0,'#5a5f8e');q.addColorStop(1,'#000');kx.fillStyle=q;kx.fillRect(-R,-R,2*R,2*R);kx.restore()}
  for(let i=0;i<26;i++){const x=(((i*.618+Math.sin(t*.3+i)*.02)%1)+1)%1*W,y=H*(m===1?.2+.55*((i*.41)%1)+Math.sin(t*.7+i*2)*.02:1-((i*.37+t*(.03+.02*(i%3)))%1)),a=.5+.5*Math.sin(t*2+i*1.7),R=H*.016;const q=kx.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,m===1?'#e6ff9a':'#ffb040');q.addColorStop(1,'#000');kx.globalAlpha=a;kx.fillStyle=q;kx.fillRect(x-R,y-R,2*R,2*R)}kx.restore()}
}
// A slow phone gets a coarser picture instead of a stuttering one: after some thirty slow frames one step down, at most two. An iPhone that saves power draws 30 a second (33 ms): that is not slow. It stays so until the game is loaded again.
let kailLow=0,kailLate=0;
function kailPace(gap){if(gap<=0||gap>400||panel.open||document.hidden)return;kailLate=clamp(kailLate+(gap>42?1:-.5),0,30);if(kailLate>=30&&kailLow<2){kailLow++;kailLate=0}}
// The help line stays in the middle, or right beside the box of the last catches when the screen is too short for both; then a little smaller.
const kailLineX=(line,m,W,H)=>{if(!['siap','tunggu'].includes(m)||KL.learn||!kailBest.last.length)return W/2;kx.font='900 '+Math.round(H*.058)+'px Nunito,system-ui';const half=kx.measureText(line).width/2,x=kailEdge(W,H)[0]+H*.53+half;return Math.max(W/2,Math.min(x,W-kailEdge(W,H)[1]-half))};
// The place on the board, always in sight: a medal and "No. 3" for the first ten, for the others what the tenth weighs. Asked for once a minute; who was overtaken hears it from the old man.
const kailNo=()=>kailLive()&&+pesta?.mine?.n||0,kailRival={at:0,seen:0};
function kailRivalry(K,now){if(!kailLive()||!['siap','tunggu'].includes(K.mode)||K.learn)return;
 if(K.rise){kailSay(K,'NAIK! Awak No. '+K.rise+' di papan juara!',4.5);sfx('found3');K.rise=0;return}
 if(now-kailRival.at<60000)return;const first=!kailRival.at;kailRival.at=now;if(first)return;
 pestaAsk().then(()=>{const n=kailNo(),was=kailRival.seen;if(!n)return;kailRival.seen=n;if(KL===K&&was&&n>was&&was<=10&&K.sayT<=0)kailSay(K,n<=10?'Alamak, ada orang potong! Awak No. '+n+' sekarang':'Alamak, awak jatuh dari Top 10!',5)})}
function kailPlaceDraw(x,y,H,box){const n=kailNo();if(!n)return;const top=n<=10,b=pesta.board||[],s=top?'No. '+n+' papan juara':'No. '+n+(b[9]?' · Top 10 perlu '+(+b[9].g).toFixed(2)+' g':''),z=H*(top?.042:.034);kx.font='900 '+Math.round(z)+'px Nunito,system-ui';const w=kx.measureText(s).width,im=n<4?kailPic[['l_emas','l_perak','l_gangsa'][n-1]]:null;
 if(!top)return kailText(s,x,y,z,'#ffe28a','right');if(n<4&&!im)kailSrc(['l_emas','l_perak','l_gangsa'][n-1]);const q=n<4?H*.085:0,W=w+H*.05+q*.8;box(x-W,y-H*.032,W,H*.064,H*.032,'#3a1d04e6',['#ffd24a','#dfe8ee','#f0a060'][n-1]||'#c99b3a',2);if(im&&loaded(im))kx.drawImage(im,x-W-q*.25,y-q/2,q,q);kailText(s,x-H*.025,y,z,['#ffe07a','#f1f6f8','#ffc08a'][n-1]||'#ffe9b0','right')}
function kailDraw(now){
 const K=KL;if(!K)return;if(pesta?.end&&kailBest===user.pancing&&!pestaOpen()&&['siap','kad','putus','tunggu'].includes(K.mode)){if(panel.open)panel.close();kailClose();pesta.open=false;notify('Joran Atuk dah tamat. Terima kasih!');setTimeout(pestaAsk,2500);return}kailLink();const W=kailCv.clientWidth,H=kailCv.clientHeight;if(!W||!H)return;const dt=K.last?clamp((now-K.last)/1000,0,.05):0;const gap=now-(K.last||now);K.dt=dt;K.last=now;kailPace(gap);const d=Math.min([2,1.4,1][kailLow],devicePixelRatio);if(kailCv.width!==Math.round(W*d)||kailCv.height!==Math.round(H*d)){kailCv.width=Math.round(W*d);kailCv.height=Math.round(H*d)}
 const wide=W/H;if(!panel.open){t+=dt;kailStep(K,dt,wide);kailFeel(K,dt);kailRivalry(K,now);for(const e of K.events.splice(0))kailSound(K,e)}
 const m=K.mode,F=K.float,rank=K.next===null?0:kailFish[K.next][1],ink=kailInk[rank];
 const X=kailFx(K);
 if(!kailReady()){kx.setTransform(d,0,0,d,0,0);kx.fillStyle='#0b3036';kx.fillRect(0,0,W,H);kailText('Menyiapkan jeti'+'.'.repeat(1+Math.floor(t*2)%3),W/2,H/2,H*.07,'#ffe9b0');K.mode==='siap'||kailTo(K,'siap');return}
 // The camera goes to the float, to the man, and back.
 const [cx,cy,cz]=m==='tunggu'||m==='lontar'?[(F.x+wide*.5)*.5,.55,1.1]:m==='sambar'?[(F.x+.5)*.5,.42,1.22]:m==='tarik'?[wide*.5,.5,1.06]:m==='naik'?(X.r<3?[wide*.52,.5,1.12]:K.t<X.A?[F.x,F.y-.06,1.75+.35*K.t/X.A]:[wide*.5,.46,K.t<X.C?1.3:1.12]):m==='kad'?[wide*.5,.5,1.04]:[wide*.5,.5,1];const C=K.cam;C.X=C.X??wide*.5;C.Y=C.Y??.5;for(const [k,v] of [['X',cx],['Y',cy],['z',cz]])C[k]+=(v-C[k])*Math.min(1,dt*(m==='sambar'?7:3.2));
 const hx=clamp(C.X,wide/2/C.z,wide-wide/2/C.z),hy=clamp(C.Y,.5/C.z,1-.5/C.z),quake=kailCalm.matches?0:(K.shake2||0)**2*.022+(m==='naik'&&X.r>2&&K.t<X.A?.004*K.t/X.A:0),jig=(m==='tarik'&&!K.inside?Math.sin(t*50)*H*.003:0)+Math.sin(t*61)*quake*H,jig2=Math.cos(t*53)*quake*H;kx.setTransform(d,0,0,d,0,0);kx.save();kx.translate(W/2+jig,H/2+jig2);kx.scale(C.z,C.z);kx.translate(-hx*H,-hy*H);
 kailPlace(kailBest.map,W,H);
 // The platform, with a lamp that flickers
 {const m0=kailBest.map,im=kailPic['jeti'+m0],dek=[137,137,58][m0];if(loaded(im)){const k0=H*1.08/im.naturalWidth,x0=H*.015,y0=H*.532-dek*k0;kx.save();kx.globalAlpha=.3;kx.fillStyle=['#0d3d42','#101a55','#02120d'][m0];kx.beginPath();kx.ellipse(H*.5,y0+im.naturalHeight*k0,H*.56,H*.016,0,0,2*PI);kx.fill();kx.globalAlpha=1;kx.drawImage(im,x0,y0,H*1.08,im.naturalHeight*k0);
  if(m0<2){const lx=x0+97*k0,ly=y0+[88,84][m0]*k0,R=H*(.13+.008*Math.sin(t*9)+.005*Math.sin(t*23)),g=kx.createRadialGradient(lx,ly,0,lx,ly,R);g.addColorStop(0,m0?'#7fd8ffcc':'#ffd27acc');g.addColorStop(.3,m0?'#2f9dff55':'#ff9a2e55');g.addColorStop(1,'#00000000');kx.globalCompositeOperation='lighter';kx.fillStyle=g;kx.fillRect(lx-R,ly-R,2*R,2*R)}kx.restore()}}
 const flat=(x,y,r,col,a,w)=>{kx.globalAlpha=a;kx.strokeStyle=col;kx.lineWidth=w;kx.beginPath();kx.ellipse(x*H,y*H,r*H,r*H*.3,0,0,2*PI);kx.stroke();kx.globalAlpha=1};
 const hot=['sambar','tarik','naik'].includes(m);for(const r of K.rings)for(let i=0;i<(r.small?1:3);i++){const q=r.t/1.8-i*.12;if(q>0&&q<1)flat(r.x,r.y,(r.small?.02:.03)+q*(r.small?.11:.26),hot?ink:'#f2fff8',(1-q)*.75,3-2*q)}
 {const b=$('klShare'),on=m==='kad'&&K.t>.8&&K.news&&kailFish[K.news.i][1]>3&&!K.learn;if(b.hidden===on)b.hidden=!on}
 {const hide=m==='kad'||m==='naik'||K.learn;if($('klHelp').hidden!==K.learn){$('klMisi').style.display=K.learn?'none':'';$('klHelp').hidden=K.learn;$('klHelp').style.display=K.learn?'none':''}if($('klBar').hidden!==hide)$('klBar').style.display=(($('klBar').hidden=hide))?'none':'flex';const nx=kailRods[kailBest.own+1],on=!!nx&&kailBest.coins>=nx[1];if($('klShop').classList.contains('hot')!==on)$('klShop').classList.toggle('hot',on)}
 const tip=kailMan(K,H);K.tip=[tip[0]/H,tip[1]/H];
 // Line and float
 if(!['siap','kuasa','kad','putus'].includes(m)){const fx=F.x*H,fy=F.y*H,sag=m==='tarik'?0:H*.07;kx.strokeStyle=m==='tarik'&&!K.inside?'#ff9a80':'#fffdf0';kx.lineWidth=1.7;kx.beginPath();kx.moveTo(...tip);kx.quadraticCurveTo((tip[0]+fx)/2,(tip[1]+fy)/2+sag,fx,fy-H*.02);kx.stroke();
  if(m!=='naik'){const dip=m==='sambar'?H*.02:m==='tarik'?H*.012:Math.sin(t*2.4)*H*.003-K.jerk*H*.01;kx.save();kx.beginPath();kx.rect(fx-H*.1,fy-H*.2,H*.2,H*.2+H*.004);if(m!=='lontar')kx.clip();kx.translate(fx,fy+dip);kx.rotate(Math.sin(t*2)*.12+K.jerk*.4);if(loaded(kailPic.pelampung))kx.drawImage(kailPic.pelampung,-H*.019,-H*.058,H*.038,H*.0858);kx.restore()}}
 else if(m==='siap'||m==='kuasa'){kx.strokeStyle='#fffdf0';kx.lineWidth=1.5;kx.beginPath();kx.moveTo(...tip);kx.lineTo(tip[0],tip[1]+H*.1);kx.stroke();if(loaded(kailPic.pelampung))kx.drawImage(kailPic.pelampung,tip[0]-H*.016,tip[1]+H*.095,H*.032,H*.0723)}
 for(const p of K.drops){kx.globalAlpha=1-p.t;kx.fillStyle='#eafff8';kx.beginPath();kx.arc(p.x*H,p.y*H,H*.006*(1.4-p.t),0,2*PI);kx.fill()}kx.globalAlpha=1;
 if(m==='naik'||m==='kad'){
  const i=K.news.i,rk=X.r,end={x:wide*.5+.36,y:.67,w:.9+.02*rk},top={x:rk<3?end.x:wide*.5+(rk===5?.13:0),y:rk<3?end.y:rk===5?.37:.42,w:rk<3?end.w:rk===5?1.06:1.08},up=X.up,P=m==='naik'?{x:F.x+(top.x-F.x)*up,y:F.y+(top.y-F.y)*up-(rk<3?Math.sin(up*PI)*.3:Math.sin(up*PI)*.1),w:top.w*(.25+.5*up+.25*(1-X.white)*(rk<3?1:ez(up)))+(rk<3?top.w*.25*up*X.white:0)}:K.fp||top;
  if(m==='kad')for(const k of ['x','y','w'])P[k]+=(end[k]-P[k])*Math.min(1,dt*4.5);const pop=m==='kad'?1+.13*Math.exp(-K.t*6)*Math.sin(K.t*17):1;K.fp={...P};
  const sx=x=>wide/2+(x-hx)*C.z+jig/H,sy=y=>.5+(y-hy)*C.z+jig2/H;
  // The world goes dark in the colour of the rank, then the light lies over it.
  kx.save();kx.setTransform(d,0,0,d,0,0);if(X.dark>0){const [c,a]=kailMood[rk];kx.globalCompositeOperation='multiply';kx.globalAlpha=X.dark*a;kx.fillStyle=c;kx.fillRect(0,0,W,H);kx.globalAlpha=1}
  if(rk===5&&m==='naik'&&X.dark>.5&&!kailCalm.matches){const z=Math.floor(t*1.5);if(kailBit(z*7,.13)>.3&&t*1.5%1<.3){kx.globalCompositeOperation='lighter';for(let j=0;j<2;j++){let bx=W*kailBit(z*3+j*5,.31),by=0;kx.beginPath();kx.moveTo(bx,by);for(let e=1;e<9;e++){bx+=(kailBit(z*31+j*17+e*7,.2)-.5)*H*.16;by+=H*.055;kx.lineTo(bx,by)}for(const [l,c,a] of [[H*.022,'#ff2a3c',.45],[H*.005,'#ffe9e4',1]]){kx.globalAlpha=a;kx.lineWidth=l;kx.strokeStyle=c;kx.stroke()}}kx.globalAlpha=.12;kx.fillStyle='#ff5a4a';kx.fillRect(0,0,W,H)}}
  // How old the show is since the pillar broke out, and how far the guest has gone once the card is there
  const A=rk<3?.12*kailLong[rk]:kailBeat[rk][0],age=m==='naik'?K.t-A:(K.age=(K.age||0)+dt),leave=m==='kad'?K.t/1.1:0;if(m==='naik')K.age=age;const say=age>0?age:0,glow=kailBeam[rk],gone=m==='kad'?1-ez(K.t/1.4):1;
  kx.setTransform(d*C.z,0,0,d*C.z,d*(W/2+jig-hx*H*C.z),d*(H/2+jig2-hy*H*C.z));kx.globalAlpha=1;kx.globalCompositeOperation='source-over';
  {const grow=rk<3?ez(K.t/.5)*.62:ez(K.t/(A*.8));kailGleam('bulat',glow,F.x*H,F.y*H,H*(.5+.12*rk)*grow,gone*(rk<3?.55:.95),{rot:t*.9,flat:.3,heart:.35});if(rk>2)kailGleam('bulat',kailDeep[rk],F.x*H,F.y*H,H*(.86+.16*rk)*grow,gone*.6*ez((K.t-.4)/.5),{rot:-t*.55,flat:.3,heart:.15})}
  if(rk===5)kailNaga(K,H,wide,say,leave,false);
  kx.setTransform(d,0,0,d,0,0);
  kx.globalAlpha=1;kx.globalCompositeOperation='screen';if(kailGlDraw(W,H,X,[sx(F.x),sy(F.y)],[sx(P.x),sy(P.y)],C.z))kx.drawImage(kailGl.can,0,0,W,H);kx.restore();
  if(rk===4)kailBird(K,H,wide,say,leave,kailBeat[4][1]-A);if(rk===3)kailLotus(K,H,wide,say,leave,kailBeat[3][1]-A);
  if(say>0&&(rk===2||rk>2&&say<1.5)){const q=ez(say/.5)*(rk===2?gone:1-ez((say-.8)/.7));for(let j=0;j<2;j++)kailGleam('pusar',glow,F.x*H,(F.y+.03)*H,H*(.34+.05*rk)*(j?.8:1),q*.75,{foot:1,sx:Math.cos(t*(j?-7:8)+j),flat:.8+.5*q})}
  if(say>0&&say<.95){const q=say/.95,k=1-(1-q)**3;kailGleam('percik',glow,F.x*H,(F.y+.045)*H,H*(.3+.13*rk)*(.45+.65*k),(1-q)**.7*1.1,{foot:.98,flat:.35+.95*Math.sin(Math.min(1,q*1.25)*PI),heart:.8})}
  // Bubbles and sparks that ride up in the pillar
  if(X.beam>.05){kx.save();kx.globalCompositeOperation='lighter';const n=14+rk*9;for(let j=0;j<n;j++){const q=kailBit(j,t*(.55+.5*kailBit(j*3,.1))),bx=F.x+(kailBit(j*7,.4)-.5)*(.17+.05*rk)*(1+q*.5),by=F.y-q*(.75+.05*rk),z=(.006+.013*kailBit(j*5,.2))*(1-q*.5);kx.globalAlpha=X.beam*Math.sin(q*PI)*.9;const g=kx.createRadialGradient(bx*H,by*H,0,bx*H,by*H,z*H*1.6);g.addColorStop(0,'#fff');g.addColorStop(.45,ink);g.addColorStop(1,ink+'00');kx.fillStyle=g;kx.fillRect((bx-z*1.6)*H,(by-z*1.6)*H,z*3.2*H,z*3.2*H)}kx.restore()}
  // The ball of light over the float while the water turns
  if(m==='naik'&&rk>2&&K.t<X.A){const q=K.t/X.A,R=H*(.012+.05*q*q)*(1+.12*Math.sin(t*26)),bx=F.x*H,by=(F.y-.03-.07*q)*H;kx.save();kx.globalCompositeOperation='lighter';for(const [k,c] of [[3.2,ink+'66'],[1.7,ink],[1,'#ffffff']]){const g=kx.createRadialGradient(bx,by,0,bx,by,R*k);g.addColorStop(0,c);g.addColorStop(1,ink+'00');kx.fillStyle=g;kx.fillRect(bx-R*k,by-R*k,2*R*k,2*R*k)}for(let j=0;j<18;j++){const v=1-kailBit(j,t*1.3),A=j*2.4+v*4;kx.globalAlpha=(1-v)*q;kx.fillStyle='#fff';kx.beginPath();kx.arc(bx+Math.cos(A)*v*H*.26,by+Math.sin(A)*v*H*.13,H*.004,0,7);kx.fill()}kx.restore()}
  if(m==='kad'||X.up>.02)kailShow(i,P.x*H,(P.y+(m==='kad'?Math.sin(t*1.8)*.008:0))*H,P.w*pop*H,{rot:m==='naik'&&rk<3?(1-up)*-1.1+Math.sin(t*16)*.1:m==='naik'?(1-up)*-.9+Math.sin(t*2)*.04:Math.sin(t*1.4)*.03,white:X.white,still:i===JUNK,ink});
  if(rk===5)kailNaga(K,H,wide,say,leave,true);
  if(m==='naik'&&rk>2&&K.t>X.C-.12){const q=(K.t-X.C+.12)/.8;if(q<1){const w=H*(rk===5?3:2.4)*(.3+.9*ez(q*2.2));kailGleam('bintang',glow,P.x*H,P.y*H,w,(1-q)*1.1,{rot:q*.5,heart:.7});kailGleam('bintang','#ffffff',P.x*H,P.y*H,w*.6,1-q,{rot:.78-q*.4,heart:0})}}
  if(m==='naik'&&rk<3){const q=K.t/kailLong[rk];if(q>.6)kailGleam('bintang',glow,P.x*H,P.y*H,H*(.5+.25*rk)*ez((q-.6)*4),(1-q)*2,{rot:q,heart:1})}
  // Bits that fly out when it shows itself, and what keeps falling
  if(rk>2){const a=m==='naik'?K.t-X.C:9;kx.save();if(a>0&&a<1.3){kx.globalCompositeOperation='lighter';for(let j=0;j<40+rk*14;j++){const A=6.283*kailBit(j*11,.7)+j*j*.37,v=(.2+1.2*kailBit(j*j*.71+j,.2))*(1-(1-a/1.3)**3),z=H*(.004+.011*kailBit(j*7,.5))*(1-a/1.3);kx.globalAlpha=1-a/1.3;kx.fillStyle=j%3?ink:'#fff';kx.beginPath();kx.arc((P.x+Math.cos(A)*v)*H,(P.y+Math.sin(A)*v*.75+a*a*.12)*H,z,0,7);kx.fill()}}
   if(a>0)for(let j=0;j<10+(rk-2)*16;j++){const q=kailBit(j,t*(.1+.09*kailBit(j*3,.3))),bx=(kailBit(j*5,.2)*1.2-.1)*wide+Math.sin(t*1.3+j)*.03,by=-.05+q*1.1,z=H*(.006+.008*kailBit(j*9,.1));kx.globalAlpha=Math.min(1,a)*Math.sin(q*PI)*.9;kx.fillStyle=j%4?ink:'#fff';kx.save();kx.translate(bx*H,by*H);if(rk===5){kx.globalCompositeOperation='lighter';kx.translate(0,(1.05-2*by)*H);kx.fillStyle=j%3?'#ff7a26':'#ffd27a';kx.beginPath();kx.arc(0,0,z*.6,0,7);kx.fill()}else{kx.rotate(Math.sin(t*1.4+j)*.9+j);kx.scale(1,.35+.65*Math.abs(Math.sin(t*2+j)));kx.fillStyle=rk===3?(j%3?'#e08cff':'#ffc4ee'):j%4?'#ffc93a':'#fff2c0';kx.beginPath();if(rk===3){kx.moveTo(-z*1.7,0);kx.quadraticCurveTo(0,-z*1.6,z*1.7,0);kx.quadraticCurveTo(0,z*1.6,-z*1.7,0)}else{kx.moveTo(-z*2.6,0);kx.quadraticCurveTo(0,-z*1.1,z*2.6,-z*.2);kx.quadraticCurveTo(0,z*.7,-z*2.6,0)}kx.fill()}kx.restore()}kx.restore()}}
 if(m==='sambar'){const q=Math.min(1,K.t/.18),k=1+.25*Math.sin(Math.min(1,K.t/.3)*PI),x=F.x*H,y=F.y*H-H*.19;kx.save();kx.translate(x,y);kx.scale(q*k,q*k);kailText('!',0,0,H*.24,ink);kx.restore()}
 kx.restore();kailFront(K,W,H,wide,rank,ink)
}
// What lies over the picture: bars, buttons, the card.
function kailFront(K,W,H,wide,rank,ink){
 const m=K.mode,box=(x,y,w,h,r,c,s,l=2)=>{kx.beginPath();kx.roundRect?kx.roundRect(x,y,w,h,r):kx.rect(x,y,w,h);kx.fillStyle=c;kx.fill();if(s){kx.strokeStyle=s;kx.lineWidth=l;kx.stroke()}};
 if(m==='kuasa'){const w=H*.05,h=H*.42,x=H*.98,y=H*(K.learn?.29:.12),p=K.power;box(x,y,w,h,w/2,'#04191ee0','#fff6d8',3);const g=kx.createLinearGradient(0,y+h,0,y);g.addColorStop(0,'#e2452f');g.addColorStop(.55,'#ffc22e');g.addColorStop(.92,'#7dff8e');kx.save();kx.beginPath();kx.roundRect?.(x+4,y+4,w-8,h-8,w/2);kx.clip();kx.fillStyle=g;kx.fillRect(x,y+h*(1-p),w,h*p);kx.fillStyle='#7dff8e66';kx.fillRect(x,y,w,h*.09);kx.restore();kx.fillStyle='#fff';kx.fillRect(x-H*.012,y+h*(1-p)-2,w+H*.024,4);kailText('Lepas di hijau!',x+w/2,y+h+H*.05,H*.045,p>.93?'#8dff9a':'#fff')}
 if(m==='tunggu')for(const s of K.shake){const a=Math.min(1,s.t*6,(GOYANG-s.t)*4),k=s.hit?1+(.35-s.hit)*1.6:(.85+.15*Math.min(1,s.t*5))*(1+.04*Math.sin(t*10)),r=s.r*H*k;kx.save();kx.globalAlpha=Math.max(0,s.hit?s.hit*2.8:a);kx.translate(s.x*H,s.y*H);kx.beginPath();kx.arc(0,0,r,0,2*PI);kx.fillStyle='#ffc93a';kx.fill();kx.lineWidth=5;kx.strokeStyle='#fff7d6';kx.stroke();kx.beginPath();kx.arc(0,0,r+7,-PI/2,-PI/2+2*PI*(1-s.t/GOYANG));kx.strokeStyle='#ffffffcc';kx.lineWidth=4;kx.stroke();kailText('GOYANG',0,0,H*.05,'#fff');kx.restore()}
 for(const o of K.pops){const q=o.t/.7,e=1-(1-q)**3,X0=o.x*H,Y0=o.y*H;kx.save();kx.globalAlpha=1-q;kx.strokeStyle='#ffe58a';kx.lineWidth=H*.02*(1-q)+1;kx.beginPath();kx.arc(X0,Y0,H*(.1+.13*e),0,2*PI);kx.stroke();for(let j=0;j<12;j++){const a=j*.5236+o.n,v=H*(.08+.17*e);kx.fillStyle=j%3?'#ffd24a':'#fff';kx.beginPath();kx.arc(X0+Math.cos(a)*v,Y0+Math.sin(a)*v,H*.013*(1-q),0,2*PI);kx.fill()}kx.restore();kx.globalAlpha=Math.min(1,(1-q)*2);kailText(o.n>1?o.n+'x':'Mantap!',X0,Y0-H*(.08+.1*e),H*(.06+.006*Math.min(6,o.n)),'#ffe58a');kx.globalAlpha=1}
 if(m==='tarik'){const w=Math.min(W*.66,H*1.5),h=H*.1,x=W/2-w/2,y=H*.8,B=K.bar,on=K.inside;box(x-6,y-6,w+12,h+12,H*.035,'#04191ef0','#fff6d8',3);box(x+B.x*w,y+4,K.w*w,h-8,H*.022,on?'#f4fff6':'#ff8f78',on?'#7dff9a':'#d3200f',3);
  if(!on)kx.globalAlpha=1;const fx=x+K.fish.x*w;kx.fillStyle=on?'#0a2a3088':'#ffffff66';kx.fillRect(fx-H*.006,y,H*.012,h);const im=KA[K.next],q=H*.13;kx.save();kx.translate(fx,y+h/2);if(K.fish.v<0)kx.scale(-1,1);kx.filter='none';kx.globalCompositeOperation='source-over';const sh=on?'dark':'pale';if(loaded(KA[sh]??=kailShade(on?'#0a2a30':'#ffffff')))kx.drawImage(KA[sh],-q/2,-q/4,q,q/2);kx.restore();
  box(x,y+h+H*.022,w,H*.026,H*.013,'#04191ef0');box(x,y+h+H*.022,Math.max(H*.026,w*clamp(K.got,0,1)),H*.026,H*.013,K.got<.2?'#ff5a3c':K.got<.5?'#ffc22e':'#7dff9a');kailText(K.t<1.6?'TAHAN = kanan · LEPAS = kiri':K.clean?'Kekalkan ikan dalam bar!':on?'Bagus, tahan!':'Ikan keluar bar!',W/2,y-H*.05,H*.05,on||K.t<1.6?'#fff':'#ff9a80')}
 if(m==='kad'){const n=K.news,f=kailFish[n.i],k=Math.min(1,K.t/.25),w=H*.92,h=H*.31,c=Math.min(W-H*.52,W/2+H*.36),x=c-w/2,y=H*.035-(1-k)*H*.34;kx.globalAlpha=k;const g=kx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#06222aF5');g.addColorStop(1,'#0c1a20F5');box(x,y,w,h,H*.03,g,ink,4);
  kailText((rank>3?'★ ':'')+kailRank[f[1]].toUpperCase()+(rank>3?' ★':'')+(n.i===JUNK?'':' · peluang '+kailPct(kailOdds(f[6],Math.max(kailBest.rod,rank===5?3:0))[f[1]])),c,y+h*.14,H*.042,ink);kailText(f[0],c,y+h*.34,H*.08,'#fff');kailText(kailKg(n.kg)+'  |  '+kailCm(n.cm)+(n.pay?'  |  +'+n.pay+' syiling'+(n.twice?' (x2)':''):''),c,y+h*.55,H*.046,'#fff');kailText(n.no?kailRank[5].toUpperCase()+' '+noText(n.no)+(n.fresh?' · MASUK AKUARIUM':' · auto jual'):n.fresh?'IKAN BARU! MASUK AKUARIUM':n.pair?n.pair.toUpperCase()+' PULA! MASUK AKUARIUM':n.again?'MASUK AKUARIUM SEMULA':n.best?'REKOD BARU! · auto jual':n.clean?'SEMPURNA! x1.5 · auto jual':'Auto jual · rekod awak '+kailKg(kailBest.fish[n.i].kg),c,y+h*.73,H*.04,'#ffd24a');kailText((f[6]<0?'Bukan ikan pun…':kailMaps[f[6]][0]+' '+kailGot(f[6])+'/'+kailIn(f[6]))+(kailNo()&&kailNo()<=10?' · Awak No. '+kailNo()+' papan juara':n.clean&&(n.fresh||n.best)?' · Tangkapan sempurna':''),c,y+h*.89,H*.034,'#bfe0d6');kx.globalAlpha=1;if(K.t>1.1)kailText('Tekan untuk baling lagi',H*.6,H*.95,H*.04,'#ffffffcc')}
 if(['siap','tunggu'].includes(m)&&!K.learn&&kailBest.last.length){const x=kailEdge(W,H)[0],y=H*.75,w=H*.5;box(x,y,w,H*.05+kailBest.last.length*H*.045,H*.018,'#04191eb8');kx.lineWidth=3;kailText('TANGKAPAN TERAKHIR',x+w/2,y+H*.027,H*.028,'#ffd24a');kailBest.last.forEach(([i,kg],j)=>{kailText(kailFish[i][0],x+H*.02,y+H*.073+j*H*.045,H*.032,kailInk[kailFish[i][1]],'left');kailText(kailKg(kg),x+w-H*.02,y+H*.073+j*H*.045,H*.032,'#fff','right')})}
 if(m!=='naik'&&!K.learn){K.shown=K.shown??kailBest.coins;K.shown+=(kailBest.coins-K.shown)*.12;if(Math.abs(kailBest.coins-K.shown)<.6)K.shown=kailBest.coins;const s0=Math.round(K.shown).toLocaleString('en'),nx=kailRods[kailBest.own+1],y=m==='kad'?H*.4:H*.255,w=H*.42,x=W-kailEdge(W,H)[1]-w,up=K.shown<kailBest.coins;box(x,y-H*.035,w,H*.07,H*.035,'#04191ed9',up?'#ffd24a':'#c99b3a',2);if(loaded(kailPic.syiling)){const q=H*.075*(up?1.25:1);kx.drawImage(kailPic.syiling,x+H*.034-q/2,y-q/2,q,q)}kailText(s0+(nx?' / '+nx[1].toLocaleString('en'):''),x+w/2+H*.025,y,H*.036,'#ffe7a0');if(m==='siap'||m==='kuasa'||m==='tunggu')kailText(kailMaps[kailBest.map][0]+(kailDay().today<KAIL_X2?' · x2 lagi '+(KAIL_X2-kailBest.today):'')+(kailBest.bait?' · Umpan '+kailBest.bait:''),x+w,y+H*.07,H*.034,'#fff','right');if(m==='siap'||m==='kuasa'||m==='tunggu')kailPlaceDraw(x+w,y+H*.135,H,box)}
 if(kailArrive>0){kailArrive-=.016;kx.globalAlpha=Math.min(1,kailArrive*2.2);kx.fillStyle='#000';if(kailArrive>.55)kx.fillRect(0,0,W,H);else{kx.globalAlpha=kailArrive/.55;kx.fillRect(0,0,W,H)}kx.globalAlpha=1}
 if(m==='naik'){const X=kailFx(K);if(X.title>0){const q=Math.min(1,X.title/.2),z=(3-2*(1-(1-q)**3))*(1+.02*Math.sin(t*9)),S=H*(rank===5?.2:.165);kx.save();kx.translate(W/2,H*.86);kx.scale(z,z);kx.globalAlpha=q;kx.font='400 '+Math.round(S)+'px Lilita,Nunito,system-ui';kx.textAlign='center';kx.textBaseline='middle';kx.lineJoin='round';const s0=(rank>3?'★ ':'')+kailRank[rank].toUpperCase()+'!'+(rank>3?' ★':'');kx.shadowColor=ink;kx.shadowBlur=H*.06;kx.lineWidth=S*.2;kx.strokeStyle='#140408';kx.strokeText(s0,0,0);kx.shadowBlur=0;const g=kx.createLinearGradient(0,-S*.5,0,S*.5);g.addColorStop(0,'#fff');g.addColorStop(.45,ink);g.addColorStop(1,kailDeep[rank]);kx.fillStyle=g;kx.fillText(s0,0,0);kx.restore()}if(rank>2)return}
 if(K.learn&&m!=='kad'){kailCoach(K,W,H,wide,box);return}
 const line=K.sayT>0?K.say:m==='siap'?'Tahan untuk baling joran':m==='tunggu'?'Tekan GOYANG supaya ikan cepat makan':m==='sambar'?'Umpan disambar!':'';if(line)kailText(line,m==='kad'?H*.6+Math.max(0,kailEdge(W,H)[0]-H*.2):kailLineX(line,m,W,H),H*(m==='kad'?.87:m==='tarik'?.68:.9),H*(m==='kad'?.048:.058),m==='sambar'?ink:'#fff')
}
// The lesson: what atuk says, how far it has come, and where the finger goes
function kailCoach(K,W,H,wide,box){
 const m=K.mode,F=K.fish,B=K.bar,right=F.x>B.x+K.w*.5+B.v*.3,step={siap:0,kuasa:0,lontar:0,tunggu:1,sambar:2,tarik:2,naik:2,putus:2}[m]??0;
 const [a,b]=m==='siap'?['Tahan skrin untuk angkat joran','Tekan di mana mana, jangan lepas dulu']:m==='kuasa'?['Lepas bila jarum sampai HIJAU!','Makin tepat, makin bertuah']:m==='lontar'?[K.quality>1?'Cantik balingan!':'Boleh lah, asalkan sampai!','']:m==='tunggu'?['Tekan butang GOYANG','Umpan bergerak, ikan cepat makan · '+Math.min(2,K.hits)+'/2']:m==='sambar'?['Umpan disambar! Sedia…','Kekalkan ikan dalam bar']:m==='tarik'?[K.inside?'Bagus! Kekalkan ikan dalam bar':right?'TAHAN skrin, bar ke KANAN':'LEPAS, bar ke KIRI','Penuhkan garis hijau untuk dapat ikan']:['Naik! Naik!',''];
 const w=Math.min(W*.56,H*1.36),h=b?H*.185:H*.13,mx=W*.65,x=mx-w/2,y=H*.035;box(x,y,w,h,H*.035,'#04191ef2','#ffd24a',3);for(let i=0;i<3;i++){kx.beginPath();kx.arc(mx+(i-1)*H*.045,y+h+H*.028,H*.011,0,2*PI);kx.fillStyle=i<step?'#7dff9a':i===step?'#ffd24a':'#ffffff55';kx.fill()}
 kailText(a,mx,y+(b?h*.36:h*.52),H*.06,m==='tarik'&&!K.inside?'#ffd24a':'#fff');if(b)kailText(b,mx,y+h*.74,H*.038,'#bfe8dd');
 const s=K.shake.find(s=>!s.hit),p=m==='siap'?[W*.62,H*.6,1]:m==='kuasa'?[W*.62,H*.6,0]:m==='tunggu'&&s?[s.x*H+H*.06,s.y*H+H*.1,1]:m==='tarik'&&K.t>.2?[W*.9,H*.62,right?0:2]:null;if(!p)return;
 // The finger: 1 taps, 0 stays down, 2 lifts
 const q=p[2]===1?.5+.5*Math.sin(t*6):p[2]?1:0,R=H*.07;kx.save();kx.globalAlpha=.9;if(p[2]<2){kx.strokeStyle='#ffd24a';kx.lineWidth=4;kx.beginPath();kx.arc(p[0],p[1],R*(p[2]?1.25-q*.5:.75+.08*Math.sin(t*12)),0,2*PI);kx.stroke()}kx.font=Math.round(H*.15)+'px system-ui';kx.textAlign='center';kx.textBaseline='top';kx.fillStyle='#fff';kx.fillText('👆',p[0],p[1]-H*.02+q*H*.05);kx.restore();if(m==='tarik')kailText(p[2]?'LEPAS':'TAHAN',p[0],p[1]-H*.1,H*.055,p[2]?'#9fd8ff':'#ffd24a')
}
function kailShade(col){const im=KA[0];if(!loaded(im))return null;const c=document.createElement('canvas'),x=c.getContext('2d');c.width=200;c.height=100;x.drawImage(im,0,0,200,100);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,200,100);const i=new Image;i.src=c.toDataURL();return i}
// Small sounds made on the spot: each GOYANG climbs a scale, the reel ticks while the finger is down, the bar rings when the fish is in it.
const KAIL_SCALE=[523,587,659,784,880,1047,1175,1319,1568];
const kailBuzz=n=>{if(buzzOn&&navigator.vibrate)try{navigator.vibrate(n)}catch{}};
function kailBlip(kind,n=0){
 if(!soundOn||!audio||audio.state!=='running')return;
 if(kind==='goyang'){const f=KAIL_SCALE[Math.min(KAIL_SCALE.length-1,n)],big=1+Math.min(n,8)*.05;
  // a round thump, a bubble that jumps up, a bell on the scale with its fifth, and water that sprays after it
  tone(230,48,.2,.95);tone(120,60,.26,.55,'triangle');hiss(1500,6500,.07,.42,0,1.1);tone(f*.7,f*1.75,.1,.5);tone(f*1.1,f*2.1,.08,.26,'sine',.07);
  tone(f*2,f*2,.62*big,.24,'triangle',.045);tone(f*3,f*3,.5*big,.11,'sine',.06);tone(f*4,f*4,.42,.05,'sine',.075);tone(f,f,.4,.15,'triangle',.045);hiss(3200,900,.38,.13,.05);
  for(let i=0;i<5;i++)tone(1000+Math.random()*1000,2000+Math.random()*900,.055,.07,'sine',.1+i*.055)}
 if(kind==='pegang'){tone(210,120,.06,.16);tone(620,820,.05,.06,'triangle')}
 if(kind==='kekili'){hiss(2600+1900*n,2200+1500*n,.02,.13,0,4);tone(1050+850*n,800+700*n,.016,.028,'square')}
 if(kind==='masuk'){tone(784,1175,.09,.085);tone(1568,1568,.16,.03,'triangle',.04)}
 if(kind==='keluar')tone(330,190,.13,.09,'triangle');
 if(kind==='naik'){const f=[659,784,988][n];tone(f,f,.2,.11,'triangle');tone(f*1.5,f*1.5,.26,.07,'triangle',.07)}
 if(kind==='kuasa')tone(260+620*n,300+700*n,.035,.045,'triangle');
 if(kind==='cun'){chord([784,1047,1319,1568],.055,.34,.12,'triangle');hiss(3000,7000,.5,.05,.1)}
 if(kind==='jatuh'){tone(210,48,.22,.5);tone(420,980,.1,.12,'sine',.05);hiss(900,3200,.3,.22)}
 if(kind==='dapat'){tone(120,46,.28,.55);chord([523,784,1047,1568],.045,.42,.13,'triangle');hiss(1800,6500,.55,.13,.03);for(let i=0;i<6;i++)tone(1400+Math.random()*1500,2300,.06,.03,'sine',.12+i*.06)}
}
function kailFeel(K,dt){
 const m=K.mode;K.tick=(K.tick||0)-dt;
 if(m==='kuasa'&&K.tick<=0){K.tick=.055;kailBlip('kuasa',K.power)}
 if(m!=='tarik'){K.was=null;return}
 if(K.hold&&!K.held){kailBlip('pegang');kailBuzz(7)}K.held=K.hold;
 if(K.hold&&K.tick<=0){K.tick=.075-.03*clamp(K.got,0,1);kailBlip('kekili',clamp(K.got,0,1))}
 if(K.was!==null&&K.inside!==K.was){kailBlip(K.inside?'masuk':'keluar');if(K.inside)kailBuzz(9)}K.was=K.inside;
 const step=K.got>.9?3:K.got>.7?2:K.got>.5?1:0;if(step>(K.step||0))kailBlip('naik',step-1);K.step=step
}
// ---- The music of a great catch: it grows tense while the water turns, breaks out with the pillar, climbs three chords and lands on the last one when the fish shows itself.
// c: any audio context, out: where it goes. Everything is timed from the start of the show with kailBeat.
let kailRoom=null,kailBand=null;
const kailHall=c=>{if(!kailRoom||kailRoom.sampleRate!==c.sampleRate){const n=Math.floor(c.sampleRate*2.8);kailRoom=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=kailRoom.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2.6}}};
function kailScore(c,out,r){
 const T=c.currentTime+.03,[A,,C]=kailBeat[r],myth=r===5,bird=r===4,bus=c.createGain(),wet=c.createGain(),rev=c.createConvolver();
 kailHall(c);
 rev.buffer=kailRoom;wet.gain.value=.3;bus.gain.value=.42;const lo=c.createBiquadFilter(),mid=c.createBiquadFilter(),hi=c.createBiquadFilter();lo.type='lowshelf';lo.frequency.value=135;lo.gain.value=-8;mid.type='peaking';mid.frequency.value=950;mid.Q.value=.6;mid.gain.value=4;hi.type='highshelf';hi.frequency.value=2600;hi.gain.value=6;bus.connect(lo);lo.connect(mid);mid.connect(hi);hi.connect(out);hi.connect(rev); // a phone cannot play the lowest tones: the weight is moved up to where it can
 rev.connect(wet);wet.connect(out);
 const nb=noise;
 const env=(v,t,a,len,vol,hold=0)=>{v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+a);if(hold)v.gain.setValueAtTime(vol,t+a+hold);v.gain.exponentialRampToValueAtTime(.0001,t+Math.max(len,a+hold+.02))},side=(node,p)=>{if(!c.createStereoPanner||!p)return node;const q=c.createStereoPanner();q.pan.value=p;node.connect(q);return q};
 const osc=(type,f0,f1,at,len,vol,{a=.008,det=0,pan=0,cut=0,cut1=0,q=.7,hold=0,vib=0}={})=>{const t=T+at,o=c.createOscillator(),v=c.createGain();o.type=type;o.detune.value=det;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(18,f1),t+len);if(vib){const l=c.createOscillator(),g=c.createGain();l.frequency.value=5.4;g.gain.value=vib;l.connect(g);g.connect(o.detune);l.start(t+.12);l.stop(t+len+.05)}env(v,t,a,len,vol,hold);let n=o;if(cut){const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=q;f.frequency.setValueAtTime(cut,t);if(cut1)f.frequency.exponentialRampToValueAtTime(cut1,t+len);o.connect(f);n=f}n.connect(v);side(v,pan).connect(bus);o.start(t);o.stop(t+len+.05)};
 const wind=(type,f0,f1,at,len,vol,{a=.01,q=.8,pan=0}={})=>{const t=T+at,s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);env(v,t,a,len,vol);s.connect(f);f.connect(v);side(v,pan).connect(bus);s.start(t,Math.random());s.stop(t+len+.05)};
 const hz=n=>440*2**((n-69)/12);
 // Many slightly different saws at once: wide and warm like a brass and string section
 const wall=(notes,at,len,vol,{a=.02,from=700,to=5200,hold=0}={})=>{for(const n of notes)for(const [d,p] of [[-11,-.7],[-4,-.25],[5,.3],[12,.75]])osc('sawtooth',hz(n),hz(n),at,len,vol/notes.length*.82,{a,det:d,pan:p,cut:from,cut1:to,q:.6,hold})};
 const bell=(n,at,vol,len=.9,pan=0)=>{osc('sine',hz(n),hz(n),at,len,vol,{a:.004,pan});osc('sine',hz(n)*2.76,hz(n)*2.76,at,len*.45,vol*.35,{a:.003,pan});osc('triangle',hz(n)*2,hz(n)*2,at,len*.7,vol*.3,{a:.004,pan})};
 const boom=(at,vol,low=34)=>{osc('sine',150,low,at,1.3,vol*.8,{a:.004});osc('triangle',420,92,at,.32,vol*.75,{a:.003});osc('sawtooth',260,70,at,.24,vol*.3,{a:.003,cut:1900,cut1:300});osc('triangle',88,low+4,at,.7,vol*.5,{a:.004});wind('lowpass',9000,260,at,1.5,vol*.55,{a:.004,q:.3});wind('highpass',5200,7800,at,1.1,vol*.13,{a:.004,q:.3});osc('square',62,40,at,.11,vol*.3,{a:.002,cut:900})};
 // I: 0 Epic in C, Legendary in D, Mythic in E. Three chords: the sixth, the seventh, home.
 const key=[60,62,64][r-3],up=[[key-4,key,key+3],[key-2,key+2,key+5]],home=[key,key+4,key+7,key+12],M=(A+C)/2;
 const later=c===audio?(i,f)=>setTimeout(f,i*45):(i,f)=>f(); // made in small pieces, long before they sound, so that the picture does not stop
 // 1. The water turns: a heart that beats faster, air and strings that rise
 for(let i=0,n=6+(r-3)*2;i<n;i++){const at=A*(1-(1-i/n)**.62)*.97;osc('sine',92,42,at,.24,.34+.3*i/n,{a:.005});osc('sine',70,38,at+.11,.2,.2+.2*i/n,{a:.005})}
 wind('bandpass',260,5200,0,A-.05,.7,{a:A*.7,q:1.1});wind('highpass',2500,9000,A*.4,A*.58,.13,{a:A*.5,q:.5});
 for(const [n,d,p] of [[key-12,-7,-.5],[key-12,7,.5],[key-5,0,0],...myth?[[key-24,5,0]]:[]])osc('sawtooth',hz(n),hz(n+12),0,A-.04,.18,{a:A*.85,det:d,pan:p,cut:220,cut1:4200,q:2.5});
 later(1,()=>{for(let i=0;i<14;i++)bell(key+24+[0,3,7,10,12][i%5]-(myth?12:0),A*(.3+.66*(i/14)**.7),.02+.035*i/14,.35,i%2?.6:-.6)});
 // 2. It breaks out: the first chord, then the second
 later(2,()=>{boom(A,.95+(r-3)*.05);wall([up[0][0]-12,...up[0],up[0][0]+12],A,M-A+.25,.6,{a:.012,from:3400,to:2200,hold:(M-A)*.75});osc('sawtooth',hz(up[0][0]-24),hz(up[0][0]-24),A,M-A+.12,.3,{cut:420,hold:(M-A)*.7});
 });later(4,()=>{boom(M,.62);wall([up[1][0]-12,...up[1],up[1][0]+12],M,C-M+.02,.74,{a:.012,from:2200,to:6800,hold:(C-M)*.86});osc('sawtooth',hz(up[1][0]-24),hz(up[1][0]-24),M,C-M,.34,{cut:520,hold:(C-M)*.8});
 });later(6,()=>{ // notes run up over them
 {const run=[...up[0],...up[0].map(n=>n+12),...up[1].map(n=>n+12),...up[1].map(n=>n+24)],n=run.length;run.forEach((k,i)=>{const at=A+(C-A-.1)*(i/n);bell(k+12,at,.1+.05*i/n,.5,Math.sin(i*1.3)*.6);osc('sawtooth',hz(k),hz(k),at,.17,.085,{cut:2600,cut1:900,pan:Math.sin(i)*.4})});}
 });later(8,()=>{if(r===3)for(let i=0;i<18;i++)bell(key+12+[0,2,4,7,9,12,14,16,19][i%9]+(i>8?12:0),A+.1+i*.075,.055,.7,(i%5-2)/2.5); // petals
 if(bird)for(let i=0,at=A+.05;at<C;i++,at+=.31){wind('bandpass',420,1500,at,.27,.42,{a:.12,q:1.3,pan:i%2?.35:-.35});osc('sine',78,52,at+.05,.2,.24,{a:.06})} // wings
 if(bird){osc('sawtooth',hz(key+24),hz(key+31),A+.35,.5,.1,{a:.05,cut:3600,vib:35});osc('sawtooth',hz(key+31),hz(key+26),A+.85,.55,.1,{a:.03,cut:4200,vib:40})}
 if(myth)for(const [at,len,vol,k] of [[A+.55,1.5,1,1],[C+.62,1.7,.85,.86]]){ // the dragon roars
  for(const [f,d] of [[58,0],[58,28],[87,-20],[43,10]]){osc('sawtooth',f*k*1.5,f*k*.72,at,len,.3*vol,{a:.14,det:d,cut:380,cut1:1500,q:5,vib:140});osc('square',f*k*.75,f*k*.5,at,len*.9,.1*vol,{a:.18,cut:620,vib:200})}
  wind('bandpass',480,980,at,len,.62*vol,{a:.2,q:2.2});wind('bandpass',1500,620,at+.08,len*.85,.34*vol,{a:.16,q:3});wind('lowpass',700,180,at,len*1.1,.5*vol,{a:.1,q:.6})}
 wind('highpass',1200,8500,C-.6,.6,.42,{a:.55,q:.4});for(const d of [-9,9])osc('sawtooth',hz(key),hz(key+12),M,C-M,.2,{a:(C-M)*.85,det:d,pan:d/14,cut:900,cut1:6000,q:1.5});for(let i=0,n=Math.round((C-M)/.13);i<n;i++)osc('sine',120,55,M+i*.13,.1,.12+.3*i/n,{a:.004});
 });
 // 3. Home: the greatest blow, the wide chord, a call on top, and gold dust
 later(11,()=>{boom(C,1.15,30);if(r>3)boom(C+.5,.55,38);
 wall([key-24,key-12,...home,key+16],C,4.4+(r-3)*.5,1.05,{a:.01,from:7200,to:1100,hold:1.15+(r-3)*.25});osc('sine',hz(key-24),hz(key-24),C,3.4,.46,{a:.02,hold:1});osc('sawtooth',hz(key-24),hz(key-24),C,2.4,.3,{cut:600,cut1:200});
 });later(14,()=>{const call=r===3?[[0,7,.2],[.2,12,.2],[.4,16,.9]]:r===4?[[0,7,.15],[.16,7,.15],[.32,12,.2],[.52,16,.2],[.72,19,1.3]]:[[0,0,.2],[.22,7,.2],[.44,12,.2],[.66,16,.2],[.88,19,.24],[1.14,24,1.6]];
 for(const [at,n,len] of call){for(const [d,p] of [[-8,-.35],[0,0],[8,.35]])osc('sawtooth',hz(key+n),hz(key+n),C+at,len+.32,.125,{a:.016,det:d,pan:p,cut:5200,cut1:1900,hold:len*.55,vib:len>.5?16:0});osc('square',hz(key+n),hz(key+n),C+at,len+.2,.045,{a:.012,cut:3200,hold:len*.5});bell(key+12+n,C+at,.15,1.3)}
 });for(let q=0;q<3;q++)later(17+q*2,()=>{for(let i=q,n=[24,34,46][r-3];i<n;i+=3)bell(key+24+[0,2,4,7,9,12,14,16][Math.floor(Math.random()*8)],C+.12+(i/n)**1.35*(2.2+(r-3)*.5),.07*(1-i/n*.7),.8,Math.random()*1.6-.8)});
 later(23,()=>{ wind('highpass',6500,9500,C,2.4,.1,{a:.02,q:.3});
 if(r>3)for(const [m,v] of [[1,.3],[1.48,.17],[2.02,.14],[2.74,.1],[3.76,.07]])osc('sine',(myth?82:110)*m,(myth?81:109)*m,C,4,v,{a:.01})}); // a gong under it
 return bus
}
function kailMusic(r){if(!soundOn||!audio||audio.state!=='running')return;kailHush(.08);kailBand=kailScore(audio,master,r)}
function kailHush(s=.5){if(!kailBand||!audio)return;const b=kailBand;kailBand=null;b.gain.cancelScheduledValues(audio.currentTime);b.gain.setTargetAtTime(0,audio.currentTime,s/3);setTimeout(()=>b.disconnect(),s*1500+200)}
function kailSound(K,e){
 const r=K.next===null?0:kailFish[K.next][1];
 if(e==='kaya')sfx('found3');if(e==='aum')kailBuzz([60,40,120]);if(e==='ayun')sfx('tap');if(e==='lontar'){sfx('swipe');if(K.quality===3){kailBlip('cun');kailBuzz([12,30,18])}}if(e==='jatuh'){kailBlip('jatuh');kailBuzz(12)}if(e==='goyang'){kailBlip('goyang',(K.combo||1)-1);kailBuzz([22,18,12])}if(e==='sambar'){sfx('splash');sfx(r>3?'sign3':r===3?'sign2':r>1?'sign1':'alert')}if(e==='tarik')sfx('beware');if(e==='putus')sfx('miss');if(e==='naik'){if(r>2){kailMusic(r);sfx('splash')}else{sfx('splash');kailBlip('dapat')}kailBuzz([18,40,28])}if(e==='letup')kailBuzz([90,40,60]);if(e==='dapat')kailBuzz(r>4?[200,60,120,60,260]:[160,50,120]);if(e==='kad'){if(K.news?.pay)setTimeout(()=>sfx('coin'),350);if(r<3)sfx('found'+[0,5,1][r])}
}
window.kailBusy=()=>!!KL&&!['siap','tunggu'].includes(KL.mode);window.kailOpen=kailOpen;window.kailDraw=kailDraw;
