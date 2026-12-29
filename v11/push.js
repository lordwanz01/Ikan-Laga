// Notifikasi: tells the player on the phone when a fish is full grown, eggs hatch, a youngster is hungry or the daily gift waits.
// The server reads the save and decides (server/push.sql). Asked once, right after the tutorial; the switch stays under the gear.
const canPush=()=>!!NET&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const applePhone=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const pushKey=s=>Uint8Array.from(atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pushSub=async()=>{const r=await navigator.serviceWorker.getRegistration('/');return r?r.pushManager.getSubscription():null};
const pushIsOn=async()=>canPush()&&Notification.permission==='granted'&&!!await pushSub().catch(()=>null);
async function pushOn(){
 if(!canPush()){notify('Pelayar ini tidak menyokong notifikasi');return false}
 if(!me){notify('Masuk dengan Google dahulu');return false}
 const ok=await Notification.requestPermission();if(ok!=='granted'){notify(ok==='denied'?'Notifikasi disekat. Benarkan dalam tetapan telefon':'Notifikasi belum dihidupkan');return false}
 try{
  const {key}=await call('push_on');if(!key)throw 0;
  await navigator.serviceWorker.register('/sw.js',{scope:'/'});const reg=await navigator.serviceWorker.ready;
  const s=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushKey(key)}),d=await call('push_on',{p_sub:s.toJSON()});
  if(d.error){notify(d.error);return false}sfx('found2');notify('Siap! Kami beritahu bila ikan dah dewasa');return true
 }catch{notify('Notifikasi tak dapat dihidupkan. Cuba lagi nanti');return false}
}
async function pushOff(){const s=await pushSub().catch(()=>null);if(s){await call('push_off',{p_endpoint:s.endpoint}).catch(()=>{});await s.unsubscribe().catch(()=>{})}notify('Notifikasi dimatikan')}
// The youngster that will be ready first, in minutes.
function nextGrown(){const l=user.owned.map(id=>growOf(id)).filter(Boolean).map(g=>(100-Math.min(g.size,g.hue))*pace(g)[0]/100);return l.length?Math.min(...l):0}
function pushAsk(){
 user.trained.notif=1;save();const m=nextGrown();
 show('Nak tahu bila ikan dah besar?','<div class="keep"><img alt="" src="app/icon-192.png"><div><b>'+(m?'Ikan awak dewasa dalam '+spell(m):'Ikan membesar walaupun game ditutup')+'</b><p>Bila dia dah kembang penuh, telefon awak akan beritahu. Baru nampak dia ikan apa!</p></div></div><button id="pushYes" class="gold">Hidupkan notifikasi</button><button id="pushNo">Nanti</button><p class="fine">Paling banyak 4 sehari. Boleh dimatikan bila-bila masa: tekan gear, Notifikasi.</p>');
 $('pushYes').onclick=async()=>{$('pushYes').disabled=true;await pushOn();if($('pushYes'))panel.close()};$('pushNo').onclick=()=>panel.close()
}
// An iPhone allows this only inside the installed app, so there the app is offered first and this question waits for it.
const pushWaits=()=>user.tut>=DONE&&!user.trained.notif&&!!me&&canPush()&&Notification.permission!=='denied'&&(!applePhone()||inApp());
{const was=window.onHello;window.onHello=()=>{was?.();pushIsOn().then(async on=>{if(!on)return;user.trained.notif=1;const s=await pushSub();call('push_on',{p_sub:s.toJSON()}).catch(()=>{})}).catch(()=>{})}}
{const open=$('prefs').onclick;$('prefs').onclick=()=>{
 open();if(!NET||learning())return;const b=document.createElement('button');b.id='pushSwitch';$('inside').append(b);
 if(!canPush()||applePhone()&&!inApp()){if(!applePhone())return b.remove();b.textContent='Notifikasi ikan dewasa';b.onclick=()=>keepView();return}
 const draw=on=>{b.textContent='Notifikasi: '+(on?'Hidup':'Mati');b.className=on?'':'gold';b.onclick=async()=>{b.disabled=true;if(on)await pushOff();else await pushOn();b.disabled=false;draw(await pushIsOn())}};
 draw(false);pushIsOn().then(draw)
}}
