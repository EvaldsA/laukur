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

/* Desktop fullscreen: temporary, viewport-bounded movement from an explicit top grip. */
(() => {
 'use strict';
 const doc=document, media=matchMedia('(min-width: 700px) and (hover: hover) and (pointer: fine)');
 const selector='dialog[open]:not(#laukurGuide):not(#productPhotoDialog), .workspace-panel, .nearby-sheet:not([hidden])';
 const panels=new Map();let frame=0,drag=null;
 const enabled=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement)&&media.matches;
 function reset(el){el.style.removeProperty('--laukur-drag-x');el.style.removeProperty('--laukur-drag-y');el.removeAttribute('data-laukur-dragged')}
 function move(el,x,y){const item=panels.get(el);if(!item)return;const r=el.getBoundingClientRect(),baseX=r.left-item.x,baseY=r.top-item.y;
  const minX=8-baseX,maxX=Math.max(minX,innerWidth-r.width-8-baseX),minY=8-baseY,maxY=Math.max(minY,innerHeight-r.height-8-baseY);
  item.x=Math.min(maxX,Math.max(minX,x));item.y=Math.min(maxY,Math.max(minY,y));
  el.dataset.laukurDragged='';el.style.setProperty('--laukur-drag-x',item.x+'px');el.style.setProperty('--laukur-drag-y',item.y+'px');
 }
 function stop(){if(!drag)return;const {grip,id}=drag;drag=null;try{if(grip.hasPointerCapture(id))grip.releasePointerCapture(id)}catch{}}
 function detach(el,item){if(drag?.el===el)stop();item.grip.remove();reset(el);panels.delete(el)}
 function add(el){const grip=doc.createElement('button');grip.type='button';grip.className='laukur-fullscreen-grip';grip.setAttribute('aria-label','Pārvietot logu. Bulttaustiņi pārvieto, Home atjauno novietojumu.');grip.title='Pārvietot logu';grip.innerHTML='<span aria-hidden="true"></span>';
  const head=el.matches('dialog')?el:el.querySelector('.workspace-panel-head,.nearby-sheet-head');if(!head)return;
  head.prepend(grip);panels.set(el,{grip,x:0,y:0});
  grip.addEventListener('pointerdown',e=>{if(!enabled()||e.pointerType!=='mouse'||e.button!==0)return;const item=panels.get(el);if(!item)return;e.preventDefault();stop();drag={el,grip,id:e.pointerId,x:e.clientX,y:e.clientY,startX:item.x,startY:item.y};grip.setPointerCapture(e.pointerId)});
  grip.addEventListener('pointermove',e=>{if(!drag||drag.grip!==grip||drag.id!==e.pointerId)return;if(!enabled()){stop();return}move(el,drag.startX+e.clientX-drag.x,drag.startY+e.clientY-drag.y)});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(name,stop);
  grip.addEventListener('keydown',e=>{if(!enabled())return;const item=panels.get(el);if(!item)return;const shifts={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]};if(e.key==='Home'){e.preventDefault();reset(el);item.x=item.y=0}else if(shifts[e.key]){e.preventDefault();move(el,item.x+shifts[e.key][0],item.y+shifts[e.key][1])}});
 }
 function sync(){frame=0;if(!enabled()){stop();for(const [el,item] of panels)detach(el,item);return}const current=new Set([...doc.querySelectorAll(selector)].filter(el=>el.getClientRects().length&&!el.closest('[hidden],[inert]')));for(const [el,item] of panels)if(!current.has(el)||!item.grip.isConnected)detach(el,item);for(const el of current)if(!panels.has(el))add(el)}
 function soon(){if(!frame)frame=requestAnimationFrame(sync)}
 function changed(){sync();if(enabled())for(const [el,item] of panels)if(item.x||item.y)move(el,item.x,item.y)}
 new MutationObserver(soon).observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden']});
 doc.addEventListener('fullscreenchange',changed);doc.addEventListener('webkitfullscreenchange',changed);media.addEventListener?.('change',changed);window.addEventListener('resize',changed);window.addEventListener('pagehide',()=>{stop();for(const [el,item] of panels)detach(el,item)});sync();
})();
