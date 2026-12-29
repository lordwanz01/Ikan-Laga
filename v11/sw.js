// Only for phone notices (push.js). It keeps no files and never stands between the game and the server.
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('push',e=>{
 let m={};try{m=e.data.json()}catch{}
 e.waitUntil(registration.showNotification('Ikan Laga',{body:m.body||'Ikan awak menunggu.',tag:m.tag||'ikan',renotify:true,icon:'/app/icon-192.png',badge:'/app/badge.png',lang:'ms'}))
});
addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():clients.openWindow('/')))
});
