// The whole collection as one tall picture to share: the three best fish large, how many of each rarity, then every fish the player keeps, best first (v378).
// The cells grow smaller with the number of fish, so that three or three hundred fill the same space.
const koRank=[4,3,2,1,5,0],koGlow=['#9fd6cf','#3f9bff','#a64dff','#ffb81f','#ff3b2a','#3fd07a'];
const koName=()=>{const n=me?realName(me):user.name;return !n||/^Pemain/.test(n)?'Saya':n};
// Grown ones by rarity and then strength; youngsters last, their design stays a secret.
const koList=()=>user.owned.map(id=>({id,young:!!growOf(id),look:designOf(id)})).sort((a,b)=>a.young-b.young||koRank.indexOf(rarity(a.id))-koRank.indexOf(rarity(b.id))||(a.young?0:a.look-b.look||strength(genes(b.id))-strength(genes(a.id))));
// Columns and size of a cell for n fish in a box of w by h.
function koFit(n,w,h,gap=7){let best=null;for(let c=3;c<=26;c++){const r=Math.ceil(n/c),cw=Math.min((w-gap*(c-1))/c,((h-gap*(r-1))/r)*1.5),ch=cw/1.5;if(cw>0&&(!best||cw>best.cw))best={c,r,cw,ch,gap}}return best}
async function koCard(list=koList(),name=koName()){
 const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),grown=list.filter(f=>!f.young);
 // The best three are three different kinds.
 const top=[];for(const f of grown)if(top.length<3&&!top.some(t=>t.look===f.look))top.push(f);
 const rest=list.filter(f=>!top.includes(f)),pic=(l,d)=>cardPic(d+'/'+(l+1)+'.webp').catch(()=>null);
 const [bg,plate,big,small]=await Promise.all([cardPic('lagoon.webp').catch(()=>null),cardPic('rack/title.webp').catch(()=>null),Promise.all(top.map(f=>pic(f.look,'fish'))),Promise.all(rest.map(f=>pic(f.young?BABY:f.look,'thumb'))),document.fonts?.load('80px Lilita'),document.fonts?.load('900 30px Nunito')]);
 x.fillStyle='#04262c';x.fillRect(0,0,W,H);if(bg){const s=Math.max(W/bg.naturalWidth,H/bg.naturalHeight);x.filter='blur(5px)';x.drawImage(bg,(W-bg.naturalWidth*s)/2,(H-bg.naturalHeight*s)/2,bg.naturalWidth*s,bg.naturalHeight*s);x.filter='none'}
 let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#01191fb8');g.addColorStop(.22,'#01242b66');g.addColorStop(.48,'#01161ce0');g.addColorStop(1,'#010c10f4');x.fillStyle=g;x.fillRect(0,0,W,H);
 const ink=top.length?koGlow[rarity(top[0].id)]:koGlow[0];
 // Light behind the best fish
 x.save();x.globalCompositeOperation='lighter';g=x.createRadialGradient(W/2,375,20,W/2,375,520);g.addColorStop(0,ink+'b0');g.addColorStop(.45,ink+'38');g.addColorStop(1,ink+'00');x.fillStyle=g;x.fillRect(0,0,W,900);x.translate(W/2,375);for(let i=0;i<22;i++){x.rotate(PI/11);const r=x.createLinearGradient(0,0,620,0);r.addColorStop(0,ink+'40');r.addColorStop(1,ink+'00');x.fillStyle=r;x.beginPath();x.moveTo(0,0);x.lineTo(620,-44);x.lineTo(620,44);x.fill()}x.restore();
 const plain='Nunito,system-ui,sans-serif',put=(t,cx,y,size,fill,{font='Lilita,Georgia,serif',most=900,line=.2,align='center'}={})=>{x.save();x.font=(font[0]==='N'?'900 ':'')+size+'px '+font;const q=Math.min(1,most/x.measureText(t).width);x.translate(cx,y);x.scale(q,q);x.textAlign=align;x.textBaseline='middle';x.lineJoin='round';if(line){x.lineWidth=size*line;x.strokeStyle='#031015';x.strokeText(t,0,0)}x.fillStyle=fill;x.fillText(t,0,0);x.restore()};
 const fish=(im,l,cx,cy,w,h,blur)=>{if(!im)return;const q=Math.min(w/im.naturalWidth,h/im.naturalHeight);x.save();x.translate(cx,cy);if(bounds[l][4])x.scale(-1,1);if(blur){x.shadowColor='#000c';x.shadowBlur=blur;x.shadowOffsetY=blur*.5}x.drawImage(im,-im.naturalWidth*q/2,-im.naturalHeight*q/2,im.naturalWidth*q,im.naturalHeight*q);x.restore()};
 // Best fish: second and third behind, the first in front
 const spot=top.length===1?[[W/2,372,620,330]]:top.length===2?[[330,372,490,320],[775,385,420,290]]:[[W/2,358,560,330],[185,412,330,230],[895,412,330,230]];
 for(const i of [2,1,0]){const f=top[i];if(!f)continue;const [cx,cy,w,h]=spot[i],k=rarity(f.id);x.save();x.globalCompositeOperation='lighter';const r=x.createRadialGradient(cx,cy,10,cx,cy,w*.55);r.addColorStop(0,koGlow[k]+'70');r.addColorStop(1,koGlow[k]+'00');x.fillStyle=r;x.fillRect(cx-w,cy-w,w*2,w*2);x.restore();fish(big[i],f.look,cx,cy,w,h,34)}
 top.forEach((f,i)=>{const [cx,,w]=spot[i],k=rarity(f.id),y=i||top.length===1?562:566,no=record(f.id).siri;put(catalog[f.look],cx,y,i?30:42,'#fff6dc',{most:w*.92});put(types[f.look].toUpperCase()+(no?' · '+noText(no):''),cx,y+(i?30:38),i?21:26,cardInk[k],{font:plain,most:w*.9})});
 if(plate)x.drawImage(plate,W/2-430,6,860,182);put('KOLEKSI '+name.toUpperCase(),W/2,97,62,'#ffe9a8',{most:560});
 // How many of each
 const kinds=new Set(grown.map(f=>f.look)).size,count=koRank.map(k=>[k,grown.filter(f=>rarity(f.id)===k).length]).filter(q=>q[1]),cw=(W-72-12*(count.length-1))/Math.max(1,count.length);
 count.forEach(([k,n],i)=>{const X=36+i*(cw+12),Y=630;x.fillStyle='#021a20d8';x.strokeStyle=cardInk[k];x.lineWidth=3;x.beginPath();x.roundRect(X,Y,cw,72,18);x.fill();x.stroke();put(n+'',X+cw/2,Y+28,38,cardInk[k],{line:0,most:cw-16});put(types[grown.find(f=>rarity(f.id)===k).look],X+cw/2,Y+56,20,'#dcefee',{font:plain,line:0,most:cw-16})});
 // All the others
 const bx=36,by=722,bw=W-72,bh=530,F=koFit(rest.length,bw,bh);
 if(rest.length){const tw=F.c*F.cw+F.gap*(F.c-1),th=F.r*F.ch+F.gap*(F.r-1),cap=Math.min(1,210/F.cw),z=F.cw*cap,zh=F.ch*cap,gx=F.gap,W0=F.c*z+gx*(F.c-1),H0=F.r*zh+gx*(F.r-1),oy=by+(bh-H0)/2;
  rest.forEach((f,i)=>{const row=Math.floor(i/F.c),inRow=Math.min(F.c,rest.length-row*F.c),X=bx+(bw-(inRow*z+gx*(inRow-1)))/2+(i%F.c)*(z+gx),Y=oy+row*(zh+gx),k=rarity(f.id),rr=Math.min(14,z*.13);
   const q=x.createLinearGradient(0,Y,0,Y+zh);q.addColorStop(0,f.young?'#12363c':koGlow[k]+'66');q.addColorStop(1,'#03181de6');x.save();if(!f.young&&k>1&&k<5){x.shadowColor=koGlow[k];x.shadowBlur=Math.min(16,z*.16)}x.fillStyle='#042a31';x.beginPath();x.roundRect(X,Y,z,zh,rr);x.fill();x.restore();x.fillStyle=q;x.beginPath();x.roundRect(X,Y,z,zh,rr);x.fill();
   x.save();x.globalAlpha=f.young?.75:1;fish(small[i],f.young?BABY:f.look,X+z/2,Y+zh/2,z*.9*(f.young?.72:1),zh*.84*(f.young?.72:1),Math.min(8,z*.07));x.restore();
   x.strokeStyle=f.young?'#5f8d8f':cardInk[k];x.lineWidth=Math.max(1.5,Math.min(3.5,z*.03));x.beginPath();x.roundRect(X,Y,z,zh,rr);x.stroke()})}
 x.fillStyle='#010d11e6';x.fillRect(0,H-82,W,82);x.fillStyle='#e9b64c';x.fillRect(0,H-84,W,3);
 put(list.length+' ekor · '+kinds+' jenis',36,H-41,36,'#ffe9a8',{align:'left',most:400,line:0});put('ikan-laga.ikanlaga.workers.dev',W-36,H-41,31,'#d9f3ec',{font:plain,align:'right',most:560,line:0});
 x.lineWidth=10;x.strokeStyle='#3a1c06';x.strokeRect(5,5,W-10,H-10);x.lineWidth=4;x.strokeStyle='#e9b64c';x.strokeRect(11,11,W-22,H-22);
 return new Promise(ok=>c.toBlob(ok,'image/jpeg',.92))
}
const shareAll=back=>shareView({tall:true,make:()=>koCard(),title:'Kongsi koleksi',name:'Koleksi '+koName(),say:'Semua ikan awak dalam <b>satu gambar</b>. Tunjuk pada kawan-kawan!',text:'Ni koleksi ikan laga aku, dah '+user.owned.length+' ekor! Kau ada berapa? 🐟 Main Ikan Laga, percuma: '},back);
