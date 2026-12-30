/* KlauKur Beta 0.34: notifications only; no fetch handler or offline map cache. */
const CACHE='laukur-push-settings-v1', STATE=new URL('.__laukur_push_state',self.registration.scope).href;
const labels={request:'Jauns rezervācijas pieprasījums',status:'Rezervācijas statuss mainīts',message:'Jauna ziņa',offers:'Jauns piedāvājums no taviem sekojumiem',reminder:'Tuvojas plānotā preces saņemšana',arrival:'Pircējs tuvojas',completion:'Preces saņemšana apstiprināta',review:'Jauna atsauksme',test:'Paziņojumu pārbaude'};
let chain=Promise.resolve();
const serial=fn=>{const job=chain.then(fn);chain=job.catch(()=>{});return job};
const clean=s=>({...s,recent:(s.recent||[]).filter(v=>Date.now()-v.at<7200000).slice(-200)});
async function read(){const c=await caches.open(CACHE),r=await c.match(STATE);return clean(r?await r.json():{enabled:false,recent:[]})}
async function write(s){const c=await caches.open(CACHE);await c.put(STATE,new Response(JSON.stringify(clean(s)),{headers:{'Content-Type':'application/json'}}))}
const isLocal=c=>c?.url?.startsWith(self.registration.scope);
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{
 if(!isLocal(e.source))return;
 const m=e.data||{},port=e.ports?.[0];
 e.waitUntil(serial(async()=>{
  let s=await read();
  if(m.type==='settings'){const n=m.state||{};s={deviceId:n.deviceId,enabled:!!n.enabled,categories:n.categories||[],sound:n.sound||{},backgroundSound:n.backgroundSound!==false,recent:n.deviceId===s.deviceId?s.recent:[]};await write(s);if(!s.enabled){for(const n of await self.registration.getNotifications())n.close()}}
  else if(m.type==='heard'&&s.enabled&&m.deviceId===s.deviceId&&typeof m.key==='string'&&!s.recent.some(v=>v.key===m.key)){s.recent.push({key:m.key,at:Date.now(),local:true});await write(s)}
  else if(m.type!=='get')return;
  port?.postMessage({ok:true,state:s});
 }).catch(()=>port?.postMessage({ok:false})));
});
self.addEventListener('push',e=>e.waitUntil(serial(async()=>{
 let p;try{p=e.data.json()}catch{return}
 const s=await read(),kind=p.category,key=p.key;
 if(!s.enabled||s.deviceId!==p.deviceId||!Object.hasOwn(labels,kind)||typeof key!=='string'||(kind!=='test'&&!s.categories.includes(kind)))return;
 const prior=s.recent.find(v=>v.key===key);if(prior?.shown)return;
 const match=kind==='arrival'&&p.variant==='pickup_code'?key.match(/^pickup-code:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i):null,codeRequestId=match?.[1]||null;
 const windows=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(isLocal);
 const bell=kind==='request'||kind==='arrival',visible=windows.some(c=>c.visibilityState==='visible'),local=bell&&visible;
 const silent=!!prior?.local||local||!s.backgroundSound||(bell&&s.sound[kind]===false);
 await self.registration.showNotification('KlauKur',{body:codeRequestId?'Pircējs lūdz saņemšanas kodu':labels[kind],tag:'laukur-'+key,renotify:false,silent,data:{category:kind,codeRequestId}});
 if(prior)prior.shown=true;else s.recent.push({key,at:Date.now(),shown:true,background:bell&&!visible});
 await write(s);
 for(const c of windows)c.postMessage({type:'laukur-push-delivered',key,category:kind,background:bell&&!visible,deviceId:s.deviceId});
})));
self.addEventListener('notificationclick',e=>{
 e.notification.close();const kind=e.notification.data?.category,codeRequestId=e.notification.data?.codeRequestId||null;
 if(!Object.hasOwn(labels,kind))return;
 e.waitUntil((async()=>{const windows=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(isLocal);const c=windows.find(x=>x.visibilityState==='visible')||windows[0];if(c){await c.focus();c.postMessage({type:'laukur-push-open',category:kind,codeRequestId})}else{const u=new URL('./',self.registration.scope);u.searchParams.set('push',kind);if(codeRequestId)u.searchParams.set('code_request_id',codeRequestId);await self.clients.openWindow(u.href)}})());
});
