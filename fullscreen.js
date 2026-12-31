/* KlauKur: browser fullscreen toggle; no account or data changes. */
(() => {
 'use strict';
 const doc=document, root=doc.documentElement;
 const button=doc.getElementById('fullscreenHeader'), path=doc.getElementById('fullscreenHeaderPath');
 if(!button||!path)return;
 const enterPath='M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5';
 const exitPath='M3 8h5V3M21 8h-5V3M16 21v-5h5M8 21v-5H3';
 let pending=false;
 const active=()=>Boolean(doc.fullscreenElement||doc.webkitFullscreenElement);
 const request=()=>doc.fullscreenEnabled===true&&typeof root.requestFullscreen==='function'&&typeof doc.exitFullscreen==='function'
  ?root.requestFullscreen:doc.webkitFullscreenEnabled===true&&typeof root.webkitRequestFullscreen==='function'&&typeof doc.webkitExitFullscreen==='function'?root.webkitRequestFullscreen:null;
 const exit=()=>doc.fullscreenElement?doc.exitFullscreen:doc.webkitFullscreenElement?doc.webkitExitFullscreen:null;
 function sync(){
  const on=active(), available=on||Boolean(request());
  button.hidden=!available;
  button.style.display=available?'':'none';
  button.disabled=pending;
  button.setAttribute('aria-pressed',String(on));
  button.title=on?'Iziet no pilnekrāna režīma':'Ieslēgt pilnekrāna režīmu';
  path.setAttribute('d',on?exitPath:enterPath);
 }
 async function toggle(){
  if(pending)return;
  const on=active(), action=on?exit():request();
  if(typeof action!=='function'){sync();return;}
  pending=true;sync();
  try{
   // Invoke directly within the button's activation, before any await.
   await action.call(on?doc:root);
  }catch{
   const msg=on?'Neizdevās iziet no pilnekrāna režīma.':'Šobrīd neizdevās ieslēgt pilnekrāna režīmu.';
   if(typeof window.laukurAlert==='function')window.laukurAlert(msg);
   else window.alert(msg);
  }finally{pending=false;sync();}
 }
 button.addEventListener('click',toggle);
 // The actual browser state is authoritative, including Escape and system exit.
 doc.addEventListener('fullscreenchange',sync);
 doc.addEventListener('webkitfullscreenchange',sync);
 window.addEventListener('pageshow',sync);
 sync();
})();
