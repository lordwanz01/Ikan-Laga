// The owner's WhatsApp channel for news of the game: a button in Tetapan, in the chat and under notices that speak of it. It opens outside the game.
const WA_LINK='https://whatsapp.com/channel/0029Vb9OkQnLSmbfMld85V2o',waButton=t=>'<button type="button" data-wa class="waGo">'+t+'</button>';
document.addEventListener('click',e=>{if(!e.target.closest?.('[data-wa]'))return;e.preventDefault();e.stopPropagation();sfx('tap');window.open(WA_LINK,'_blank','noopener')},true);
{const was=$('settings').onclick;$('settings').onclick=()=>{was();$('inside').insertAdjacentHTML('afterbegin',waButton('Ikut Channel WhatsApp'))}}
