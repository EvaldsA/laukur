
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// UI language is independent of market country, currency, address formats and business data.
// Enable a locale only once all essential screens and legal/payment messages are reviewed.
const LAUKUR_LANGUAGE_CATALOG=Object.freeze({
 lv:{name:'Latviešu',locale:'lv-LV',ready:true},
 en:{name:'English',locale:'en-GB',ready:false},
 lt:{name:'Lietuvių',locale:'lt-LT',ready:false},
 et:{name:'Eesti',locale:'et-EE',ready:false}
});
const LAUKUR_UI_STRINGS=Object.freeze({lv:Object.freeze({
 'nav.map':'Karte','nav.purchases':'Pirkumi','nav.profile':'Profils','nav.sell':'Pārdot',
 'header.chat':'Sarakste','header.notices':'Paziņojumi','header.inbox':'Paziņojumi un sarakste','header.unread':', nelasīti: {count}',
 'settings.language':'Lietotnes valoda','settings.auto':'Automātiski · ierīces valoda','settings.current':'Pašlaik: {language}',
 'settings.planned':'plānots','settings.languageNote':'Angļu, lietuviešu un igauņu valodas vēl tiek gatavotas.',
 'settings.theme':'KlauKur izskats','theme.auto':'Automātiski','theme.light':'Gaišs','theme.dark':'Tumšs','theme.currentLight':'Pašlaik: gaišs','theme.currentDark':'Pašlaik: tumšs',
 'profile.terms':'Lietošanas noteikumi','profile.guide':'Iepazīt KlauKur · pamācība',
 'welcome.title':'Esi sveicināts KlauKur!','welcome.tagline':'Atrodi lauku labumus apkārtnē vai dodoties ceļā!','welcome.skipGuide':'Izlaist pamācību','welcome.skip':'Izlaist',
 'welcome.signIn':'Pieraksties KlauKur!','welcome.signInText':'Pieraksties, lai rezervētu produktus, sazinātos ar pārdevējiem un saglabātu savus pirkumus.',
 'welcome.google':'Turpināt ar Google','welcome.guest':'Turpināt bez konta','common.signIn':'Pierakstīties','common.connecting':'Savienojamies ar kontu…',
 'map.search':'Produktu meklēšana','map.nearby':'Apkārtnē','map.onRoute':'Pa ceļam','map.filters':'Piedāvājumi un filtri',
 'map.plan':'Plānot maršrutu','map.location':'Mana atrašanās vieta','map.offers':'Piedāvājumi apkārtnē',
 'purchases.signIn':'Pieraksties, lai rezervētu produktus un pārvaldītu savus pirkumus.',
 'sell.signIn':'Pieraksties, lai publicētu produktus un pārvaldītu rezervāciju pieprasījumus.',
 'sell.availability':'Pieejamība','sell.changeAvailability':'Mainīt pārdošanas pieejamību','sell.new':'Jauns produkts','sell.create':'Publicēt jaunu produktu',
 'sell.products':'Mani produkti','sell.visible':'Redzami kartē','sell.requests':'Rezervācijas pieprasījumi','sell.pending':', gaida apstiprinājumu: {count}',
 'sell.step.product':'Produkts','sell.step.quantityPrice':'Daudzums un cena','sell.step.media':'Foto un apraksts','sell.step.pickupExpiry':'Saņemšana un derīgums','sell.step.summary':'Kopsavilkums',
 'sell.short.price':'Cena','sell.short.photo':'Foto','sell.short.pickup':'Saņemšana','sell.short.summary':'Pārskats',
 'sell.stepCount':'Solis {current} no {total}','sell.progress':'Ievades progress – pieci soļi','sell.stepDone':' – pabeigts','sell.stepCurrent':' – pašreizējais solis',
 'sell.name':'Nosaukums','sell.nameExample':'Piemēram, zemenes','sell.quantity':'Daudzums','sell.unit':'Mērvienība','sell.price':'Cena par mērvienību (€)',
 'sell.description':'Apraksts (neobligāts)','sell.descriptionExample':'Piemēram, šorīt salasītas mellenes…','sell.descriptionTip':'Pircējiem noderēs informācija par izcelsmi, svaigumu, šķirni, audzēšanu, sastāvu, alergēniem, iepakojumu un uzglabāšanu.',
 'sell.pickup':'Saņemšanas vieta','sell.pickupExample':'Iela, mājas numurs vai lauku māja','sell.pickupMissing':'Nav izvēlēta',
 'sell.expiry':'Derīgs līdz','sell.expiryOptional':'Derīgs līdz (neobligāts)','sell.expiryWeek':'1 nedēļa','sell.expiryMonth':'1 mēnesis','sell.expiryQuarter':'3 mēneši','sell.expiryHalfyear':'6 mēneši','sell.expiryNone':'Bez termiņa',
 'sell.expiryCustom':'Cits datums','sell.expiryQuick':'Ātrā derīguma termiņa izvēle',
 'sell.photoAdded':'Foto pievienots','sell.noPhoto':'Bez foto','sell.noDescription':'Bez apraksta','sell.productPhoto':'Produkta foto',
 'sell.saveTemplate':'Saglabāt kā veidni','sell.nextProduct':'+ Pievienot nākamo produktu','sell.publish':'Publicēt produktu','sell.republish':'Publicēt atkārtoti',
 'common.saving':'Saglabājam…','common.saveChanges':'Saglabāt izmaiņas','common.edit':'Rediģēt','common.back':'‹ Atpakaļ','common.next':'Turpināt ›'
})});
const LAUKUR_LANGUAGE_STORAGE='laukur-ui-language-v1';
function uiLanguageAvailable(code){return LAUKUR_LANGUAGE_CATALOG[code]?.ready===true&&Object.prototype.hasOwnProperty.call(LAUKUR_UI_STRINGS,code)}
function uiResolveLanguage(preference,preferredLanguages=[]){
 if(preference!=='auto'&&uiLanguageAvailable(preference))return preference;
 for(const tag of preferredLanguages){const code=String(tag||'').toLowerCase().split(/[-_]/)[0];if(uiLanguageAvailable(code))return code}
 return 'lv';
}
function uiDeviceLanguages(){return Array.isArray(navigator.languages)&&navigator.languages.length?navigator.languages:[navigator.language||'lv']}
let uiLanguagePreference='auto';try{const p=localStorage.getItem(LAUKUR_LANGUAGE_STORAGE);if(p==='auto'||uiLanguageAvailable(p))uiLanguagePreference=p}catch(e){}
let uiLanguage=uiResolveLanguage(uiLanguagePreference,uiDeviceLanguages());
function uiText(key,params={}){const catalog=LAUKUR_UI_STRINGS[uiLanguage]||LAUKUR_UI_STRINGS.lv;const value=catalog[key]??LAUKUR_UI_STRINGS.lv[key]??key;return String(value).replace(/\{([a-zA-Z0-9_]+)\}/g,(match,name)=>Object.prototype.hasOwnProperty.call(params,name)?String(params[name]):match)}
function uiHTML(key,params){return esc(uiText(key,params))}
function uiLocale(){return LAUKUR_LANGUAGE_CATALOG[uiLanguage]?.locale||'lv-LV'}
function uiLanguageCurrent(){return uiText('settings.current',{language:LAUKUR_LANGUAGE_CATALOG[uiLanguage].name})}
function uiApplyStaticLanguage(){
 document.documentElement.lang=uiLanguage;
 for(const el of document.querySelectorAll('[data-ui-text]'))el.textContent=uiText(el.dataset.uiText);
 for(const el of document.querySelectorAll('[data-ui-label]'))el.setAttribute('aria-label',uiText(el.dataset.uiLabel));
 for(const el of document.querySelectorAll('[data-ui-title]'))el.title=uiText(el.dataset.uiTitle);
 for(const el of document.querySelectorAll('[data-ui-language-select]'))el.value=uiLanguagePreference;
 for(const el of document.querySelectorAll('[data-ui-language-current]'))el.textContent=uiLanguageCurrent();
}
function uiSetLanguage(preference){
 if(preference!=='auto'&&!uiLanguageAvailable(preference))return;
 const previous=uiLanguage;uiLanguagePreference=preference;uiLanguage=uiResolveLanguage(preference,uiDeviceLanguages());
 try{localStorage.setItem(LAUKUR_LANGUAGE_STORAGE,preference)}catch(e){}
 uiApplyStaticLanguage();
 if(previous!==uiLanguage)render();
}
function uiLanguageControl(){
 const auto='<option value="auto" '+(uiLanguagePreference==='auto'?'selected':'')+'>'+uiHTML('settings.auto')+'</option>';
 const options=Object.entries(LAUKUR_LANGUAGE_CATALOG).map(([code,entry])=>'<option value="'+esc(code)+'" lang="'+esc(code)+'" '+(uiLanguagePreference===code?'selected ':'')+(uiLanguageAvailable(code)?'':'disabled')+'>'+esc(entry.name)+(uiLanguageAvailable(code)?'':' — '+uiHTML('settings.planned'))+'</option>').join('');
 return '<div class="map-theme-setting ui-language-setting"><label>'+uiHTML('settings.language')+'<select data-ui-language-select onchange="uiSetLanguage(this.value)">'+auto+options+'</select></label><small data-ui-language-current role="status">'+esc(uiLanguageCurrent())+'</small><small class="profile-note">'+uiHTML('settings.languageNote')+'</small></div>';
}
uiApplyStaticLanguage();

const initial=[{name:'Zemenes',icon:'🍓',place:'Koknese',price:5,qty:8,unit:'kg',seller:'Ilze',km:3},{name:'Olas',icon:'🥚',place:'Aizkraukle',price:3,qty:6,unit:'10 gab.',seller:'Jānis',km:2},{name:'Medus',icon:'🍯',place:'Lielvārde',price:8,qty:4,unit:'kg',seller:'Anna',km:4}];
let db;try{db=JSON.parse(localStorage.getItem('laukur-v1'))}catch(e){}db=db||{products:initial,orders:[],profile:'',cart:[]};db.profileDetails=db.profileDetails||{area:'',photo:''};db.sellerDetails=db.sellerDetails||{farm:'',pickup:'',hours:'',description:''};db.sellerAvailability=db.sellerAvailability||{mode:'active',until:0,hours:2,days:[1,2,3,4,5],start:'14:00',end:'18:00'};let sellerOpen=Object.values(db.sellerDetails).some(Boolean),photoRequest=0,profileMessage='';let page=0,marketMode=0,demoReservationMessage='',detail=-1,amount=1,query='',from='',routeStartGPS=null,to='',radius=5,found=false,locationPending=false,locationMessage='',locationRequest=0,sellPanel='',demoSellerHistoryOpen=false,sellDraft=null,repeatDateRequired=false,publishNotice='',reservationHistoryOpen=false,nearbyPanel='',nearbySelectedIndexes=[],nearbyProduct='',nearbyScope='all',nearbyScopeChosen=false,nearbyCity='',nearbyCityQuery='',nearbyCityOpen=false,nearbyCityActive=-1,nearbyCityRadius=25,nearbyRadius=20,nearbyCityAuto=true,nearbyCityAutoPhase='idle',nearbyCityAutoRevision=0,nearbyCityStartRadius=25;const nearbyDemoQty=new Map(),nearbyDemoFeedback=new Map();const openReservationGroups=new Set();
let publicSeller=null;const subScreens=[];
db.reviews=Array.isArray(db.reviews)?db.reviews:[];db.favorites=Array.isArray(db.favorites)?db.favorites:[];let favoritesOpen=false,favoriteMessage='';let reviewOrder=-1,reviewRole='buyer',reviewRating=0,reviewTags=[],reviewOrigin=null;
db.chats=Array.isArray(db.chats)?db.chats:[];db.notices=Array.isArray(db.notices)?db.notices:[];
let inboxView='chats',chatIndex=-1,chatBack='chats',inboxOrigin=null;
const inboxReadTimes=new Map(),inboxDismissed=new Set(),inboxGroupsOpen=new Set(),inboxModerationReading=new Set();
let inboxSwipe=null,inboxSwipeSuppress=false,inboxReadFeedback='';
let inboxDismissReady=false,inboxDismissLoading=false,inboxDismissLoadedAt=0,inboxDismissEpoch=0,inboxDismissError='',inboxNoticeGroups=new Map();
function timeLabel(ts){return new Date(ts).toLocaleString(uiLocale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
function noticeTime(ts){
 if(ts==null||ts==='')return '';const date=new Date(ts);if(!Number.isFinite(date.getTime()))return '';
 const day=date.toLocaleDateString(uiLocale(),{timeZone:'Europe/Riga',day:'2-digit',month:'2-digit',year:'numeric'}),clock=date.toLocaleTimeString(uiLocale(),{timeZone:'Europe/Riga',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 return '<time class="notice-time" datetime="'+date.toISOString()+'">'+esc(day)+' · '+esc(clock)+'</time>';
}
function inboxUnreadCounts(){
 if(!cloudUser)return {chat:0,notices:0,total:0};
 const chat=cloudChatUnread().length,chatNotices=cloudChatNoticeUnread(),other=cloudNoticeCount()+cloudWatchUnread()+cloudProblemNoticeCount()+moderationUnread();
 // Chat alerts are a subset of unread chat messages. Count the message only once in the header.
 return {chat,notices:other+chatNotices,total:other+chat};
}
function inboxPaintNumber(id,count){
 const badge=$(id);if(!badge)return;badge.hidden=!count;badge.textContent=count>99?'99+':count||'';
}
function updateInboxBadges(){
 const n=inboxUnreadCounts(),button=$('noticeHeader');
 inboxPaintNumber('noticeBadge',n.total);
 inboxPaintNumber('inboxNoticesCount',n.notices);inboxPaintNumber('inboxChatsCount',n.chat);
 if(button)button.setAttribute('aria-label',uiText('header.inbox')+(n.total?uiText('header.unread',{count:n.total}):''));
 inboxPaintHeader();
}
function inboxTabsHTML(active){
 const n=inboxUnreadCounts();
 const tab=(view,label,count,id)=>'<button type="button" class="inbox-tab" id="'+id+'" aria-pressed="'+(view===active)+'" data-inbox-view="'+view+'" onclick="inboxSelectView(this.dataset.inboxView)"><span>'+uiHTML(label)+'</span><span class="inbox-tab-count" id="'+(view==='notices'?'inboxNoticesCount':'inboxChatsCount')+'" '+(!count?'hidden':'')+'>'+(count>99?'99+':count||'')+'</span></button>';
 return '<div class="inbox-top inbox-tab-bar" role="group" aria-label="'+uiHTML('header.inbox')+'">'+tab('notices','header.notices',n.notices,'inboxNoticesTab')+tab('chats','header.chat',n.chat,'inboxChatsTab')+'</div>';
}
function notify(title,body,icon='🔔',target=2,thread=-1,product=-1){db.notices.unshift({title,body,icon,target,thread,product,ts:Date.now(),read:false})}

function inboxPaintHeader(){
 const open=!!$('inboxDialog')?.open,b=$('noticeHeader');if(!b)return;
 b.classList.toggle('is-inbox-active',open);b.setAttribute('aria-pressed',String(open));b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-controls','inboxDialog');
}
function toggleInbox(){
 if($('inboxDialog')?.open){closeInbox();return}
 openInbox('notices');
}
function openInbox(view){
 if(!cloudUser){guestLoginPrompt(view==='notices'?'Pieraksties, lai apskatītu paziņojumus un saraksti.':'Pieraksties, lai sazinātos ar pircējiem un pārdevējiem.');return}
 if(view==='notices'){
  if($('inboxDialog')?.open&&inboxView==='notices')return;
  cloudOpenNotices();cloudChatLoad();cloudLoadWatches();return;
 }
 if(view==='chats'){
  if($('inboxDialog')?.open&&inboxView==='cloudChats')return;
  cloudOpenChats();
 }
}
function inboxSelectView(view){
 if(!['notices','chats'].includes(view))return;
 if((view==='notices'&&inboxView==='notices')||(view==='chats'&&inboxView==='cloudChats'))return;
 openInbox(view);
 $(view==='notices'?'inboxNoticesTab':'inboxChatsTab')?.focus({preventScroll:true});
}
function positionNoticeClose(){
 const dlg=$('inboxDialog'),header=$('noticeHeader')?.closest('header');if(!dlg||!header)return;
 const rect=header.getBoundingClientRect();
 dlg.style.setProperty('--inbox-top',Math.max(0,rect.bottom)+'px');
 dlg.style.setProperty('--inbox-right',Math.max(0,window.innerWidth-rect.right)+'px');
}
function inboxShow(){
 const dlg=$('inboxDialog');positionNoticeClose();if(!dlg.open){inboxOrigin=document.activeElement;laukurPrepareDialogMotion(dlg);dlg.show()}inboxPaintHeader();
}
function paintNoticePanel(body){
 const dlg=$('inboxDialog');dlg.classList.add('notices-view');
 const content=$('noticePanelContent');
 if(content){const scroll=content.scrollTop;if(content.innerHTML!==body){const focused=document.activeElement,focusKey=focused?.dataset?.noticeKey,focusGroup=focused?.dataset?.noticeGroup,focusToggle=focused?.dataset?.noticeToggle,focusArchive=focused?.dataset?.archiveKey;content.innerHTML=body;content.scrollTop=scroll;const next=[...content.querySelectorAll('input,button')].find(e=>focusKey&&e.dataset.noticeKey===focusKey||focusGroup&&e.dataset.noticeGroup===focusGroup||focusToggle&&e.dataset.noticeToggle===focusToggle||focusArchive&&e.dataset.archiveKey===focusArchive);if(next)next.focus({preventScroll:true});else if((focusKey||focusArchive)&&focused?.closest?.('.inbox-notice-item'))content.querySelector('.inbox-recent [data-notice-key],.inbox-group-toggle')?.focus({preventScroll:true})}return}
 positionNoticeClose();
 dlg.innerHTML='<div class="inbox-layout">'+inboxTabsHTML('notices')+'<div class="inbox-content" id="noticePanelContent">'+body+'</div></div>';
}
window.addEventListener('resize',()=>{if($('inboxDialog').open)positionNoticeClose()});
function closeInbox(){inboxSwipeReset();const d=$('inboxDialog');if(d.open)d.close();inboxPaintHeader()}
$('inboxDialog').addEventListener('close',()=>{if($('inboxDialog').open)return;inboxPaintHeader();if(inboxOrigin&&inboxOrigin.isConnected)inboxOrigin.focus({preventScroll:true})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('inboxDialog').open&&!document.querySelector('dialog[open]:modal')){e.preventDefault();closeInbox()}});
let chatPrefill='';
function contactProduct(i,role='buyer',j=-1,draft=''){
 if(cloudUser){cloudChatProduct(i,draft);return}
 guestLoginPrompt('Pieraksties, lai sazinātos ar pārdevēju.');
}
function openChat(i,fromList=true,draft=''){const c=db.chats[i];if(!c)return;chatPrefill=String(draft||'').slice(0,1000);chatBack=fromList?inboxView:'close';inboxView='chat';inboxShow();chatIndex=i;c.messages.forEach(m=>{if(m.incoming)m.read=true});for(const n of db.notices)if(n.thread===i)n.read=true;save();renderInbox()}
function backInbox(){if(chatBack==='close'){closeInbox();return}inboxView=chatBack;chatIndex=-1;renderInbox()}
function sendMessage(value){const c=db.chats[chatIndex],msg=String(value||'').trim().slice(0,1000);if(!c||!msg)return;c.messages.push({text:msg,ts:Date.now(),incoming:false,read:true});chatPrefill='';save();renderInbox();$('chatMessage')?.focus()}
function chatEnterSend(e){
 if(e.key!=='Enter'||!e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.keyCode===229)return;
 e.preventDefault();const input=e.currentTarget,button=input.form?.querySelector('button[type="submit"]');
 if(e.repeat||input.disabled||!button||button.disabled||!input.value.trim())return;
 input.form.requestSubmit(button);
}
function submitMessage(e){e.preventDefault();sendMessage($('chatMessage').value)}
function simulateReply(){const c=db.chats[chatIndex];if(!c)return;const reply=c.role==='seller'?'Labdien! Varēšu ierasties pēc 30 minūtēm.':'Labdien! Paldies par ziņu. Par saņemšanu varam vienoties tepat.';c.messages.push({text:reply,ts:Date.now(),incoming:true,read:false});notify('Jauna demo ziņa',c.peer+': '+reply,'💬',null,chatIndex);save();inboxView='chats';chatIndex=-1;renderInbox()}
function readAllNotices(){db.notices.forEach(n=>n.read=true);save();renderInbox()}
function openNotice(i){const n=db.notices[i];if(!n)return;n.read=true;save();updateInboxBadges();if(n.thread>=0&&db.chats[n.thread]){openChat(n.thread);return}closeInbox();if(Number.isInteger(n.product)&&n.product>=0&&db.products[n.product]){go(0);if(offerVisible(n.product))openProduct(n.product);else openSeller(n.product);return}if(Number.isInteger(n.target))go(n.target,n.target===3?'requests':'')}
function renderInbox(){
  const dlg=$('inboxDialog');if(!dlg.open)return;dlg.classList.toggle('notices-view',inboxView==='notices');if(inboxView==='notices'&&db.notices.some(n=>!n.read)){db.notices.forEach(n=>n.read=true);save()}updateInboxBadges();
  const c=db.chats[chatIndex];let title=inboxView==='chats'?'Sarakste':inboxView==='notices'?'Paziņojumi':c?.peer||'Sarakste',body='',bottom='';
  if(inboxView==='chats'){
    const rows=db.chats.map((c,i)=>({c,i})).filter(({c})=>c.messages.length).sort((a,b)=>(b.c.messages.at(-1)?.ts||0)-(a.c.messages.at(-1)?.ts||0));
    body='<p class="inbox-meta">Sazinies ar pircējiem un pārdevējiem. Demo sarakste tiek glabāta tikai šajā ierīcē.</p>'+ (rows.length?rows.map(({c,i})=>{const m=c.messages.at(-1),unread=c.messages.some(m=>m.incoming&&!m.read);return '<button class="inbox-card '+(unread?'unread':'')+'" onclick="openChat('+i+')"><span class="inbox-avatar">'+esc(c.peer.slice(0,1).toUpperCase())+'</span><span><strong>'+esc(c.peer)+'</strong><small>'+esc(c.context)+' · '+(c.role==='seller'?'Pircējs':'Pārdevējs')+'</small><small>'+esc((m.incoming?'':'Tu: ')+m.text.slice(0,140))+' · '+esc(timeLabel(m.ts))+'</small></span>'+(unread?'<span class="inbox-dot" aria-label="Nelasīta ziņa"></span>':'')+'</button>'}).join(''):'<div class="inbox-empty">Vēl nav ziņu.<p>Atver produktu vai rezervāciju un izvēlies Rakstīt.</p><button onclick="closeInbox();go(0)">Atrast produktus</button></div>');
  }else if(inboxView==='notices'){
    body='<p class="inbox-meta">Jaunas ziņas un rezervāciju izmaiņas vienuviet.</p>'+(db.notices.length?db.notices.map((n,i)=>'<button class="inbox-card notification-row '+(!n.read?'unread':'')+'" onclick="openNotice('+i+')"><span class="inbox-avatar">'+esc(n.icon)+'</span><span><strong>'+esc(n.title)+'</strong><small>'+esc(n.body)+'</small></span>'+noticeTime(n.ts)+(!n.read?'<span class="inbox-dot" aria-label="Nelasīts paziņojums"></span>':'')+'</button>').join(''):'<div class="inbox-empty">Pagaidām nav paziņojumu.<p>Šeit parādīsies rezervāciju izmaiņas un jaunas ziņas.</p></div>');
  }else if(c){
    body='<div class="chat-context"><strong>'+esc(c.context)+'</strong><br><small>'+esc(c.place||'')+' · '+(c.role==='seller'?'Pircējs':'Pārdevējs')+'</small></div>'+(c.messages.length?c.messages.map(m=>'<div class="chat-row '+(m.incoming?'':'mine')+'"><div class="chat-bubble">'+esc(m.text)+'<small>'+(m.incoming?'Demo · ':'')+esc(timeLabel(m.ts))+'</small></div></div>').join(''):'<p class="inbox-empty">Uzsāc saraksti par produktu.</p>');
    const quick=c.role==='seller'?['Produkts ir sagatavots.','Lūdzu, paziņo, kad būsi klāt.','Varam vienoties par citu laiku.']:['Vai vēl ir pieejams?','Kur tieši jāiebrauc?','Būšu pēc 15 minūtēm.','Nedaudz kavēšos.'];
    bottom='<div class="chat-bottom"><div class="chat-quick">'+quick.map((q,i)=>'<button type="button" data-quick="'+esc(q)+'" onclick="sendMessage(this.dataset.quick)">'+esc(q)+'</button>').join('')+'</div>'+(chatPrefill?'<p class="chat-draft-note">Sagatavots jautājums — vari labot pirms nosūtīšanas.</p>':'')+'<form class="chat-form" onsubmit="submitMessage(event)">'+(chatPrefill?'<textarea id="chatMessage" onkeydown="chatEnterSend(event)" aria-label="Ziņas teksts" rows="3" maxlength="1000" required>'+esc(chatPrefill)+'</textarea>':'<textarea id="chatMessage" onkeydown="chatEnterSend(event)" aria-label="Ziņas teksts" placeholder="Raksti ziņu…" rows="2" maxlength="1000" required></textarea>')+'<button type="submit">Sūtīt</button></form><button class="demo-action" onclick="simulateReply()">Izmēģināt demo atbildi</button><p class="inbox-note">Ziņas netiek nosūtītas citai ierīcei.</p></div>';
  }
  if(inboxView==='notices'){paintNoticePanel(body);return}
  dlg.innerHTML='<div class="inbox-layout">'+(inboxView==='chat'?'<div class="inbox-top"><button type="button" onclick="backInbox()" aria-label="Atpakaļ">‹</button><strong>'+esc(title)+'</strong></div>':inboxTabsHTML('chats'))+'<div class="inbox-content" id="inboxContent">'+body+'</div>'+bottom+'</div>';
  if(inboxView==='chat')$('inboxContent').scrollTop=$('inboxContent').scrollHeight;
}
function changeStart(value){if(value!==from)routeStartGPS=null;from=value;clearRoute();found=false;locationRequest++;locationPending=false;locationMessage='';const status=document.querySelector('.location-status');if(status)status.textContent='';paintLocationFieldButton('routeLocate',false);refreshRouteResults()}
async function routeNearestAddress(lat,lng,accuracy){
 if(!cloudClient||!Number.isFinite(accuracy)||accuracy>150)return '';
 let timer;
 try{
  const result=await Promise.race([cloudClient.functions.invoke('address-search',{body:{mode:'nearby',lat:Number(lat.toFixed(4)),lng:Number(lng.toFixed(4))}}),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),6000)})]);
  if(!result||result.error)return '';
  const rows=pickupValidRows(result.data).filter(loc=>Number.isFinite(loc.distance)&&loc.distance<=150).sort((a,b)=>a.distance-b.distance);
  return rows[0]?.address||'';
 }catch(e){return ''}finally{clearTimeout(timer)}
}
function useMyLocation(force=false){
  if(!cloudUser||page!==1||(!force&&from.trim())||locationPending)return;
  const showStatus=()=>{const el=document.querySelector('.location-status');if(el)el.textContent=locationMessage;paintLocationFieldButton('routeLocate',locationPending);const button=$('calculateRouteButton');if(button)button.disabled=locationPending||routePending||!routeReady()||!reservationWithinLimit(stopDeparture)};
  if(!navigator.geolocation){diagnosticLog('gps','start','unavailable');locationMessage='Atrašanās vietu nevar noteikt. Ievadi sākumpunktu manuāli.';showStatus();return}
  const request=++locationRequest,uid=cloudUser.id;
  const still=()=>request===locationRequest&&page===1&&cloudUser?.id===uid&&(force||!from.trim());
  locationPending=true;locationMessage='Nosakām atrašanās vietu…';showStatus();
  function finish(message){if(request!==locationRequest)return;locationPending=false;locationMessage=message;showStatus()}
  try{navigator.geolocation.getCurrentPosition(async position=>{
    if(!still())return;
    const {latitude,longitude,accuracy}=position.coords;
    if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180){finish('Atrašanās vietu nevar noteikt. Ievadi sākumpunktu manuāli.');return}
    const point=[Number(latitude.toFixed(5)),Number(longitude.toFixed(5))];
    locationMessage='Meklējam tuvāko adresi…';showStatus();
    const address=await routeNearestAddress(latitude,longitude,accuracy);
    if(!still())return;
    from=address||'Mana atrašanās vieta';
    routeStartGPS={label:from,point};clearRoute();found=false;
    const input=$('routeStart');if(input)input.value=from;
    finish(address?'Tuvākā reģistrētā adrese. Maršruts sāksies no tavas GPS atrašanās vietas.':'Adrese nav atrasta. Maršruts sāksies no tavas GPS atrašanās vietas.');
    refreshRouteResults();if(routeDirectStops&&routeReady()&&!routeData)calculateRoute();
  },error=>{
    if(request!==locationRequest)return;
    diagnosticLog('gps','start',diagnosticGpsCode(error));finish(error.code===1?'Atrašanās vietas atļauja nav piešķirta. Ievadi sākumpunktu manuāli.':'Atrašanās vietu neizdevās noteikt. Ievadi sākumpunktu manuāli.');
  },{enableHighAccuracy:true,timeout:15000,maximumAge:force?0:30000})}catch(e){diagnosticLog('gps','start',diagnosticGpsCode(e));finish('Atrašanās vietu nevar noteikt. Ievadi sākumpunktu manuāli.')}
}
function save(){localStorage.setItem('laukur-v1',JSON.stringify({...db,products:db.products.filter(p=>!p.cloud&&!p.testOffer)}))}
function profileStatus(message){profileMessage=message;let el=$('profileStatus');if(el)el.textContent=message}
function updateProfile(group,key,value){
  let target=group==='buyer'?db.profileDetails:db.sellerDetails;
  let previous=key==='name'?db.profile:target[key];
  if(key==='name')db.profile=value;else target[key]=value;
  try{save();profileStatus('Saglabāts šajā ierīcē.')}catch(e){if(key==='name')db.profile=previous;else target[key]=previous;profileStatus('Neizdevās saglabāt. Pārbaudi pārlūkprogrammas krātuvi.')}
}
function profilePhoto(input){
  const file=input.files&&input.files[0];if(!file)return;
  const request=++photoRequest;
  if(!file.type.startsWith('image/')){profileStatus('Izvēlies attēla failu.');return}
  profileStatus('Apstrādājam attēlu…');
  const url=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{
    URL.revokeObjectURL(url);if(request!==photoRequest)return;
    try{
      const side=Math.min(img.naturalWidth,img.naturalHeight);if(!side)throw Error('empty image');
      const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#e8efdf';ctx.fillRect(0,0,256,256);
      ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,256,256);
      updateProfile('buyer','photo',canvas.toDataURL('image/jpeg',0.85));if(page===4)render();
    }catch(e){profileStatus('Neizdevās ielādēt attēlu. Izvēlies citu failu.')}
  };
  img.onerror=()=>{URL.revokeObjectURL(url);if(request===photoRequest)profileStatus('Attēla formāts nav atbalstīts. Izvēlies citu attēlu.')};
  img.src=url;
}
function removeProfilePhoto(){photoRequest++;updateProfile('buyer','photo','');render()}
function availabilityAt(a,now=new Date()){
  if(!a||!Number.isFinite(now.getTime()))return null;
  if(a.mode==='inactive')return false;
  if(a.mode==='online')return Number.isFinite(Number(a.until))&&Date.now()<Number(a.until);
  if(a.mode==='timed')return Number.isFinite(Number(a.until))?now.getTime()<Number(a.until):null;
  if(a.mode==='schedule'){
    const minutes=t=>{const parts=String(t).split(':').map(Number);return parts.length===2?parts[0]*60+parts[1]:NaN};
    const start=minutes(a.start),end=minutes(a.end),parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Riga',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value])),current=Number(parts.hour)*60+Number(parts.minute),day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday),days=Array.isArray(a.days)?a.days:[];
    if(start===end||!Number.isFinite(start)||!Number.isFinite(end))return false;
    return start<end?days.includes(day)&&current>=start&&current<end:(days.includes(day)&&current>=start)||(days.includes((day+6)%7)&&current<end);
  }
  return a.mode==='active'?true:null;
}
function sellerActiveAt(now=new Date()){return availabilityAt(db.sellerAvailability,now)===true}
function sellerStatusText(){
  const a=db.sellerAvailability,active=sellerActiveAt();
  if(a.mode==='timed'&&active){return 'Aktīvs līdz '+new Date(a.until).toLocaleString('lv-LV',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
  if(a.mode==='timed'&&!active)return 'Neaktīvs — laiks beidzies';
  return active?'Aktīvs':'Neaktīvs';
}
function availabilityBadge(){return '<span class="availability-badge '+(sellerActiveAt()?'is-active':'')+'">'+esc(sellerStatusText())+'</span>'}
function updateAvailability(patch){
  const old=db.sellerAvailability;db.sellerAvailability={...old,...patch};
  try{save();profileStatus('Pieejamība saglabāta šajā ierīcē.')}catch(e){db.sellerAvailability=old;profileStatus('Neizdevās saglabāt pieejamību.')}
  sellerOpen=true;const el=$('availabilityControls');if(el)el.innerHTML=availabilityControls();lastSellerActive=sellerActiveAt();const tile=$('sellerPanelAvailability');if(tile)tile.innerHTML=sellAvailabilitySummary();paintSellPointBadge();
}
function selectAvailability(mode){
  if(mode==='timed'){const hours=Number(db.sellerAvailability.hours)||2;updateAvailability({mode,hours,until:Date.now()+hours*3600000})}
  else updateAvailability({mode});
}
function startAvailabilityTimer(){
  const hours=Number($('availabilityHours').value);
  if(!Number.isFinite(hours)||hours<0.5||hours>168){profileStatus('Norādi laiku no pusstundas līdz 168 stundām.');return}
  updateAvailability({mode:'timed',hours,until:Date.now()+hours*3600000});
}
function toggleAvailabilityDay(day,enabled){
  const days=new Set(db.sellerAvailability.days||[]);if(enabled)days.add(day);else days.delete(day);updateAvailability({days:[...days]})
}
function availabilityControls(){
  const a=db.sellerAvailability,options=[['active','Aktīvs, līdz izslēdzu'],['inactive','Neaktīvs'],['timed','Aktīvs uz noteiktu laiku'],['schedule','Aktīvs pēc nedēļas grafika']];
  let h='<h3>Pārdošanas pieejamība</h3><div id="availabilityStatus" class="availability-status">'+availabilityBadge()+'</div><label for="availabilityMode">Režīms</label><select id="availabilityMode" onchange="selectAvailability(this.value)">'+options.map(([value,label])=>'<option value="'+value+'" '+(a.mode===value?'selected':'')+'>'+label+'</option>').join('')+'</select>';
  if(a.mode==='timed')h+='<label for="availabilityHours">Aktivitātes ilgums stundās</label><input id="availabilityHours" type="number" min="0.5" max="168" step="0.5" value="'+esc(a.hours||2)+'"><button type="button" class="wide" onclick="startAvailabilityTimer()">Aktivizēt uz izvēlēto laiku</button><p class="availability-help">Pēc norādītā laika piedāvājumi automātiski vairs nebūs redzami.</p>';
  if(a.mode==='schedule'){
    const names=['Sv','Pr','Ot','Tr','Ce','Pk','Se'];
    h+='<label>Aktīvās nedēļas dienas</label><div class="availability-days">'+[1,2,3,4,5,6,0].map(day=>'<label><input type="checkbox" '+((a.days||[]).includes(day)?'checked':'')+' onchange="toggleAvailabilityDay('+day+',this.checked)" aria-label="'+names[day]+'"><span>'+names[day]+'</span></label>').join('')+'</div><div class="availability-times"><div><label for="availabilityStart">No plkst.</label><input id="availabilityStart" type="time" value="'+esc(a.start)+'" onchange="updateAvailability({start:this.value})"></div><div><label for="availabilityEnd">Līdz plkst.</label><input id="availabilityEnd" type="time" value="'+esc(a.end)+'" onchange="updateAvailability({end:this.value})"></div></div><p class="availability-help">'+(a.start===a.end?'Sākuma un beigu laikam jāatšķiras.':'Grafiks atkārtojas katru nedēļu pēc ierīces laika.')+'</p>';
  }
  return h+'<p class="availability-help">Režīms attiecas uz visiem taviem piedāvājumiem. Neaktīvā laikā jaunus rezervācijas pieprasījumus nevarēs nosūtīt; esošie paliek spēkā.</p>';
}
let lastSellerActive=sellerActiveAt();
function syncSellerAvailability(){
  if(cloudReady){syncCloudScheduleClock();return}
  const active=sellerActiveAt(),changed=active!==lastSellerActive;lastSellerActive=active;
  const badge=$('availabilityStatus');if(badge)badge.innerHTML=availabilityBadge();
  const panel=$('sellerPanelAvailability');if(panel)panel.innerHTML=sellAvailabilitySummary();paintSellPointBadge();
  if(changed&&publicSeller!==null){render();return}if(changed&&(page===0||page===1)){
    if(page===1&&detail<0)refreshRouteResults();else render();
  }
}
function offerVisible(i){const p=db.products[i];if(p?.testOffer&&!testOffersEnabled)return false;if(!cloudReady||!p?.cloud)return false;return cloudMarketReady&&p.active&&p.qty>0&&(!p.availableUntil||Date.parse(p.availableUntil)>Date.now())}
function demoProfilePage(){
  const p=db.profileDetails,s=db.sellerDetails;
  const photo=typeof p.photo==='string'&&p.photo.startsWith('data:image/jpeg;base64,')?p.photo:'';
  const field=(id,label,val,group,key,placeholder='')=>'<label for="'+id+'">'+label+'</label><input id="'+id+'" maxlength="200" value="'+esc(val||'')+'" placeholder="'+placeholder+'" onchange="updateProfile(\''+group+'\',\''+key+'\',this.value)">';
  return '<h2>Profils</h2><article class="profile-card"><p class="profile-section-label">Pircēja profils</p><div class="profile-top">'+(photo?'<img class="profile-avatar" src="'+esc(photo)+'" alt="Profila attēls">':'<div class="profile-avatar" aria-label="Nav profila attēla">'+esc((db.profile||'').trim().slice(0,1).toUpperCase()||'👤')+'</div>')+'<div class="profile-photo-actions"><input id="profilePhoto" type="file" accept="image/*" onchange="profilePhoto(this)"><label for="profilePhoto">'+(photo?'Mainīt bildi':'Pievienot bildi')+'</label>'+(photo?'<button type="button" onclick="removeProfilePhoto()">Noņemt bildi</button>':'')+'</div></div>'+field('buyerName','Vārds',db.profile,'buyer','name','Tavs vārds')+'</article>'+favoritesSection()+'<article class="profile-card"><details class="seller-profile" '+(sellerOpen?'open':'')+' ontoggle="sellerOpen=this.open"><summary>Pārdevēja informācija <small>Pēc izvēles — ja vēlies arī pārdot</small></summary>'+field('sellerFarm','Saimniecības nosaukums',s.farm,'seller','farm')+field('sellerPickup','Saņemšanas vieta',s.pickup,'seller','pickup')+'<label for="sellerDescription">Par saimniecību</label><textarea id="sellerDescription" maxlength="1000" onchange="updateProfile(\'seller\',\'description\',this.value)" placeholder="Īsi par sevi un savu saimniecību">'+esc(s.description||'')+'</textarea><div id="availabilityControls" class="seller-availability">'+availabilityControls()+'</div><button type="button" class="wide public-seller-preview" onclick="openSeller(-1)">Apskatīt manu publisko profilu</button></details></article>'+reviewList(db.reviews.filter(r=>r.role==='seller'),'Atsauksmes par mani kā pircēju')+'<small id="profileStatus" class="profile-save-status" role="status">'+esc(profileMessage)+'</small><p class="profile-note">Demo profils. Dati tiek glabāti tikai šajā ierīcē; konts un sinhronizācija vēl nav pieslēgti.</p>';
}
let demoProfileExpanded=false;

/* Optional first-run guide. It only opens views and never clicks payment or reservation actions. */
let laukurGuideSteps=[],laukurGuideIndex=-1,laukurGuideFrame=0,laukurGuideTimer=null,laukurGuideUid=null,laukurGuideSnapshot=null,laukurGuideSample=null;
function guideEntryHTML(){return '<button type="button" class="guide-entry" onclick="startLaukurGuide()"><span>❔ '+uiHTML('profile.guide')+'</span><span aria-hidden="true">›</span></button>'}
function buildLaukurGuide(signedIn){
 const mapStep=(title,description,selectors,panel='',extra={})=>({page:0,panel,title,description,selectors,...extra});
 const steps=[
  mapStep('Iepazīsti karti','Ar pogu Apkārtnē meklē tuvākos produktus. Izvēlies kartīti tieši kartē, lai apskatītu piedāvājumu un sāktu rezervāciju. Attālinot karti, piedāvājumi apvienojas ciparotos apļos; pietuvini, lai redzētu atsevišķas kartītes.',['.market-nearby-tab']),
  mapStep('Meklē apkārtnē','Atver Apkārtnē. Izvēlies produktu un meklēšanu savā apkārtnē, pilsētā vai visā Latvijā. Pilsētas un apkārtnes rādiusu vari mainīt.',['.nearby-scope','.route-category-grid','.nearby-sheet-head'],'filters',{contextSelector:'#nearbySheet[data-panel="filters"]',contextControlSelector:signedIn?'':'#nearbyPanelTools [data-nearby-panel="filters"]'}),
  mapStep('Salīdzini piedāvājumus','Atver Piedāvājumi un salīdzini cenas, attālumu vai produktus, ko iespējams paņemt vienā pieturā.',['.nearby-result-sort','.nearby-results-label','.nearby-sheet-head'],'offers',{contextSelector:'#nearbySheet[data-panel="offers"]',contextControlSelector:signedIn?'':'#nearbyPanelTools [data-nearby-panel="offers"]'}),
  mapStep('Apskati produktu',signedIn?'Apskati cenu, aprakstu un foto. Ar − un + maini daudzumu un redzi kopējo cenu.':'Apskati cenu, aprakstu un foto. Ar − un + izvēlies daudzumu un redzi kopējo cenu. Lai rezervētu, pieraksties.',['#nearbySheet[data-panel="product"] .nearby-offer-item','.nearby-sheet-head','.market-nearby-tab'],'product',{sample:true,fullProduct:true,contextSelector:'#nearbySheet:is([data-panel="product"],[data-panel="offers"])'})
 ];
 if(signedIn){
  steps.push(mapStep('Rezervē vienu produktu','Spied Rezervēt tikai šo un izvēlies Braukšu tūlīt vai Braukšu vēlāk. Vēlākam braucienam norādi saņemšanas laiku līdz 5 dienām uz priekšu. Pēc nosūtīšanas redzēsi tiešo maršrutu līdz pārdevējam.',['#nearbySheet button[onclick^="cloudReserveOne("]','.nearby-offer-item .nearby-offer-head','.nearby-sheet-head'],'product',{sample:true}));
  steps.push(mapStep('Pievieno maršrutam','Vairākiem pirkumiem atzīmē produktus ar ＋ Pievienot maršrutam. Maršruta plāns ļauj tos pārskatīt un nosūtīt rezervācijas kopā.',['.nearby-offer-actions','.nearby-trip-footer','.nearby-tools-top','.nearby-sheet-head'],'product',{sample:true}));
  steps.push({page:1,routeStep:1,title:'Plāno braucienu pa ceļam',description:'Norādi sākumpunktu, galamērķi un izbraukšanas laiku. Ja ir vairāki piemēroti ceļi, izvēlies sev vēlamo maršrutu kartē.',selectors:['#routeDestination','#routeStart','#calculateRouteButton','.market-route-tab']});
  steps.push({page:1,routeStep:2,title:'Pieci maršruta soļi',description:'Pēc aprēķina: Maršruts → Filtri → Piedāvājumi → Pārskats → Pieturas. Izvēlies kategorijas un rādiusu, atzīmē produktus kartē, pārskatā koriģē daudzumu un beigās nosūti rezervācijas. Zvaigznīte palīdz atrast produktus vienuviet.',selectors:['#routeRadius','.route-catalog-tabs','.route-flow-actions','.market-route-tab']});
  steps.push({page:2,title:'Seko pirkumiem',description:'Pirkumos redzi rezervāciju statusu, maksājumu un vēsturi. Saņemšanas brīdī pārbaudi preces; apstiprini saņemšanu klātienē. Ja jālabo summa vai ir problēma, izmanto Palīdzība.',selectors:['#cloudBuyerOrders .buyer-purchase-group','#cloudBuyerOrders','[data-guide-nav="2"]']});
  steps.push({page:3,title:'Pārdod piecos soļos',description:'Poga ＋ Pārdot atver produkta formu ar nosaukumu un ikonu, daudzumu un cenu, foto un aprakstu, adresi un derīguma termiņu, pēc tam kopsavilkumu. Ieteikumus vari pielāgot.',selectors:['.sell-menu-tile:nth-child(1)','.sell-menu','[data-guide-nav="3"]'],sellPanel:''});
  steps.push({page:3,title:'Pārvaldi pārdošanu',description:'Mani produkti rāda aktīvo piedāvājumu skaitu, ļauj rediģēt un publicēt atkārtoti. Rezervācijas pieprasījumi rāda gaidošos pieteikumus un vēsturi.',selectors:['.sell-menu','[data-guide-nav="3"]'],sellPanel:''});
  steps.push({page:3,title:'Iestati pieejamību',description:'Aktīvs bez termiņa atstāj piedāvājumus redzamus līdz izslēgšanai. Aktīvs darbojas, kamēr KlauKur ir atvērts. Vari arī norādīt ilgumu, grafiku vai kļūt neaktīvs.',selectors:['.cloud-schedule-icons','.sell-availability-button','[data-guide-nav="3"]'],sellPanel:'availability'});
  steps.push(mapStep('Gaidāmie pircēji','Iestatījumos vari rādīt apstiprināto pircēju ierašanās laikus un mainīt auto vai teksta izmēru. Pircēja auto kartē redzams, ja viņš atļauj GPS kopīgošanu 30 minūtes pirms plānotās ierašanās.',['.live-pickup-queue-setting','#livePickupSizePreview','.live-pickup-map-settings','.nearby-tools-left'],'settings'));
 }else{
  steps.push(mapStep('Plāno braucienu pa ceļam','Sadaļā Pa ceļam vari norādīt sākumpunktu un galamērķi, atrast produktus maršruta tuvumā, izvēlēties pieturas un nosūtīt rezervācijas. Plānošanai pieraksties ar Google.',['.market-route-tab']));
  steps.push(mapStep('Pirkumi un aktīvās rezervācijas','Pieraksties, lai rezervētu produktus tūlīt vai vēlāk, plānotu braucienu un sadaļā Pirkumi sekotu darījumiem.',['[data-guide-nav="2"]']));
  steps.push(mapStep('Pārdod savus produktus','Pēc pierakstīšanās Pārdot ļaus izveidot piedāvājumus piecos soļos, norādīt pieejamību un apstiprināt pircēju rezervācijas.',['[data-guide-nav="3"]']));
 }
 steps.push(mapStep('Kartes iestatījumi','Zobratiņā vari paslēpt kartes piedāvājumus, ieslēgt vai izslēgt testa datus un mainīt gaišo vai tumšo režīmu.',['.nearby-tools-left .nearby-tool','.map-theme-setting','.nearby-sheet-head'],'settings',{gearForeground:true}));
 if(signedIn){
  steps.push(mapStep('Sarakste un paziņojumi','Augšējā joslā atver saraksti un paziņojumus par rezervācijām. Pārdevējam jauns pieprasījums parādās arī pie Pārdot ikonas.',['.header-actions']));
  steps.push({page:4,title:'Tavs konts un maksājumi',description:'Profilā redzi kontu, vērtējumus un sekošanas iestatījumus. Beta testa maksājumiem, ja pieejams, vari pievienot testa pircēja karti vai testa pārdevēja kontu.',selectors:['.stripe-wallet-entry','#profileFold-account .profile-fold-head','[data-guide-nav="4"]']});
  steps.push({page:4,title:'KlauKur iestatījumi',description:'Profilā vari regulēt paziņojumu skaņas un vibrāciju, izskatu un lietotnes valodu. KlauKur iestatījumu beigās vienmēr vari atkārtoti atvērt šo pamācību.',selectors:['#profileFold-settings .guide-entry','#profileFold-settings .profile-fold-head','#profileFold-sounds .profile-fold-head'],profileSettings:true});
 }else{
  steps.push({page:4,title:'Pieraksties, kad esi gatavs',description:'Profilā pieraksties ar Google, lai izmantotu pirkumus, maršrutus un pārdošanu. Pamācību vari atkārtoti atrast sadaļā KlauKur iestatījumi.',selectors:['#cloudSocial','[data-guide-nav="4"]']});
 }
 return steps;
}
function guideIsActive(){return laukurGuideIndex>=0&&$('laukurGuide')?.open}
function startLaukurGuide(){
 if(guideIsActive())return;
 const dialog=$('laukurGuide');
 if(!dialog?.showModal||document.querySelector('dialog[open]'))return;
 laukurGuideUid=cloudUser?.id||null;laukurGuideSteps=buildLaukurGuide(!!cloudUser);laukurGuideIndex=0;laukurGuideSample=null;
 laukurGuideSnapshot={uid:laukurGuideUid,indexes:[...nearbySelectedIndexes],category:nearbyOpenCategory,steps:new Set(routeOpenSteps),last:routeLastPanelStep,direct:routeDirectPickup,directStops:routeDirectStops,route:routeData,settings:profileFoldState.settings};
 laukurShowModal(dialog);showLaukurGuideStep();laukurGuideTimer=setInterval(()=>{if(guideIsActive()){if((cloudUser?.id||null)!==laukurGuideUid)finishLaukurGuide(false);else layoutLaukurGuide()}},350);
}
function showLaukurGuideStep(){
 const step=laukurGuideSteps[laukurGuideIndex];if(!step)return;
 if(step.page===0){
  nearbyPanel=step.panel||'';nearbyCityOpen=false;nearbyCityActive=-1;
  if(step.sample){
   const candidates=nearbyBaseItems().filter(p=>precisePickup(p)&&!myPublication(p)&&available(p.i)>0);
   const usable=candidates.filter(p=>!p.testOffer||!cloudUser||stripeSandboxAllowed);
   const unbooked=p=>!cloudTrip.has(p.cloudId)&&!cloudOrders.some(o=>o.product_id===p.cloudId&&o.buyer_id===cloudUser?.id&&['pending','confirmed'].includes(o.status));
   const sample=usable.find(p=>p.cloudId===laukurGuideSample)||usable.find(p=>unbooked(p)&&available(p.i)>=2)||usable.find(unbooked)||usable[0]||candidates[0];
   if(sample){laukurGuideSample=sample.cloudId;nearbySelectedIndexes=[sample.i]}else nearbyPanel='offers';
  }
  if(page!==0||detail>=0||publicSeller!==null)go(0);else render();
 }else if(step.page===1){
  routeOpenSteps=new Set([step.routeStep===2&&routeData?2:1]);
  if(page!==1||detail>=0||publicSeller!==null)go(1);else render();
 }else{
  if(step.profileSettings)profileFoldState.settings=true;
  if(page!==step.page||detail>=0||publicSeller!==null)go(step.page);
  if(step.page===3&&typeof step.sellPanel==='string'){sellPanel=step.sellPanel;render()}
  else if(step.profileSettings)render();
 }
 $('guideProgress').textContent=(laukurGuideIndex+1)+' / '+laukurGuideSteps.length;
 $('guideProgressBar').style.width=((laukurGuideIndex+1)/laukurGuideSteps.length*100)+'%';
 $('guideTitle').textContent=step.title;$('guideDescription').textContent=step.description;
 $('guidePrevious').disabled=laukurGuideIndex===0;$('guideNext').textContent=laukurGuideIndex===laukurGuideSteps.length-1?'Pabeigt':'Tālāk';
 $('guideNext').focus({preventScroll:true});
 requestAnimationFrame(()=>{if(!guideIsActive()||laukurGuideSteps[laukurGuideIndex]!==step)return;const el=findLaukurGuideTarget();if(el){const body=step.fullProduct?el.closest('.nearby-sheet-body'):null,qty=body&&el.querySelector('.route-quantity-row');if(body&&qty&&el.offsetHeight>body.clientHeight){qty.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})}else{const b=el.getBoundingClientRect();const view=window.innerHeight;if(b.top<8||b.bottom>view-8||el.closest('.nearby-sheet-body,.workspace-panel-body'))el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})}}layoutLaukurGuide()});
}
function findLaukurGuideTarget(){
 const step=laukurGuideSteps[laukurGuideIndex];if(!step)return null;
 for(const selector of step.selectors){for(const node of document.querySelectorAll(selector)){
  const r=node.getBoundingClientRect(),mapMarker=node.closest('.leaflet-marker-pane');
  if(node.closest('[hidden],[inert]')||r.width<=3||r.height<=3||getComputedStyle(node).visibility==='hidden')continue;
  if(mapMarker&&(r.right<8||r.left>innerWidth-8||r.bottom<8||r.top>innerHeight-8))continue;
  return node;
 }}
 return null;
}
function guideContextRect(node,dw,dh){
 if(!node||node.hidden||node.closest('[hidden]'))return null;
 const r=node.getBoundingClientRect();if(r.width<=4||r.height<=4||getComputedStyle(node).visibility==='hidden')return null;
 const b={left:Math.max(0,r.left),top:Math.max(0,r.top),right:Math.min(dw,r.right),bottom:Math.min(dh,r.bottom)};
 return b.right>b.left&&b.bottom>b.top?b:null;
}
function guideContextUnion(a,b){return b?{left:Math.min(a.left,b.left),top:Math.min(a.top,b.top),right:Math.max(a.right,b.right),bottom:Math.max(a.bottom,b.bottom)}:a}
function guideContextDimPath(dw,dh,boxes){
 const rect=(l,t,r,b)=>'M '+l+' '+t+' H '+r+' V '+b+' H '+l+' Z';
 return rect(0,0,dw,dh)+' '+boxes.map(b=>rect(b.left,b.top,b.right,b.bottom)).join(' ');
}
function layoutLaukurGuide(){
 if(!guideIsActive())return;
 const dialog=$('laukurGuide'),spot=$('guideSpotlight'),card=$('guideCard'),target=findLaukurGuideTarget(),dw=dialog.clientWidth||innerWidth,dh=dialog.clientHeight||innerHeight;
 let left=dw/2-2,top=dh/2-2,right=left+4,bottom=top+4;
 if(target){const r=target.getBoundingClientRect(),clip=target.closest('.nearby-sheet-body,.workspace-panel-body');let bounds=clip?clip.getBoundingClientRect():{left:0,top:0,right:dw,bottom:dh};left=Math.max(4,bounds.left,r.left-5);top=Math.max(4,bounds.top,r.top-5);right=Math.min(dw-4,bounds.right,r.right+5);bottom=Math.min(dh-4,bounds.bottom,r.bottom+5);if(right-left<4||bottom-top<4){left=dw/2-2;top=dh/2-2;right=left+4;bottom=top+4}}
 spot.style.left=left+'px';spot.style.top=top+'px';spot.style.width=Math.max(4,right-left)+'px';spot.style.height=Math.max(4,bottom-top)+'px';
 // The search step keeps its whole window lit, while the pulse stays on the buttons.
 const step=laukurGuideSteps[laukurGuideIndex],context=step?.contextSelector?document.querySelector(step.contextSelector):null;
 const lit=guideContextRect(context,dw,dh),control=guideContextRect(step?.contextControlSelector?document.querySelector(step.contextControlSelector):null,dw,dh);
 const contextVisible=Boolean(lit),extent=lit?guideContextUnion(lit,control):null;
 let mask=$('guideContextLight');
 if(contextVisible&&!mask){mask=document.createElement('div');mask.id='guideContextLight';mask.setAttribute('aria-hidden','true');Object.assign(mask.style,{position:'absolute',pointerEvents:'none',borderRadius:'18px',boxShadow:'0 0 0 200vmax #08190ed1'});dialog.insertBefore(mask,spot)}
 if(mask)mask.style.display=contextVisible?'block':'none';spot.style.boxShadow=contextVisible?'none':'';
 if(contextVisible){
  const disjoint=control&&(control.right<=lit.left||control.left>=lit.right||control.bottom<=lit.top||control.top>=lit.bottom);
  const clip=disjoint?'path(evenodd, "'+guideContextDimPath(dw,dh,[lit,control])+'")':'';
  if(clip&&window.CSS?.supports('clip-path',clip)){
   Object.assign(mask.style,{left:'0px',top:'0px',width:dw+'px',height:dh+'px',borderRadius:'0',boxShadow:'none',background:'#08190ed1',clipPath:clip});
  }else{
   Object.assign(mask.style,{left:extent.left+'px',top:extent.top+'px',width:(extent.right-extent.left)+'px',height:(extent.bottom-extent.top)+'px',borderRadius:'18px',boxShadow:'0 0 0 200vmax #08190ed1',background:'transparent',clipPath:'none'});
  }
 }
 const cw=card.offsetWidth,ch=card.offsetHeight,pad=12,gap=16;
 let cy=bottom+gap;
 if(cy+ch>dh-pad){if(top-gap-ch>=pad)cy=top-gap-ch;else cy=(top>=dh-bottom?pad:dh-pad-ch)}
 let cx=Math.max(pad,Math.min(dw-pad-cw,(left+right-cw)/2));
 // On wide screens prefer the free side when the card would hide the highlighted control.
 if(cy<bottom&&cy+ch>top&&cx<right&&cx+cw>left){
  if(right+gap+cw<=dw-pad){cx=right+gap;cy=(top+bottom-ch)/2}
  else if(left-gap-cw>=pad){cx=left-gap-cw;cy=(top+bottom-ch)/2}
 }
 if(contextVisible){
  // Prefer placing the explanation entirely outside the lit search panel when space allows.
  if(extent.right+gap+cw<=dw-pad){cx=extent.right+gap;cy=(extent.top+extent.bottom-ch)/2}
  else if(extent.left-gap-cw>=pad){cx=extent.left-gap-cw;cy=(extent.top+extent.bottom-ch)/2}
  else if(extent.top-gap-ch>=pad){cy=extent.top-gap-ch}
  else if(extent.bottom+gap+ch<=dh-pad){cy=extent.bottom+gap}
  else if(control&&cy<control.bottom&&cy+ch>control.top&&cx<control.right&&cx+cw>control.left){
   if(control.top-gap-ch>=pad)cy=control.top-gap-ch;
   else if(control.bottom+gap+ch<=dh-pad)cy=control.bottom+gap;
  }
 }
 card.style.left=cx+'px';card.style.top=Math.max(pad,Math.min(dh-pad-ch,cy))+'px';
}
function scheduleGuideLayout(){if(!guideIsActive()||laukurGuideFrame)return;laukurGuideFrame=requestAnimationFrame(()=>{laukurGuideFrame=0;layoutLaukurGuide()})}
function moveLaukurGuide(direction){
 if(!guideIsActive())return;const next=laukurGuideIndex+direction;if(next<0)return;if(next>=laukurGuideSteps.length){finishLaukurGuide();return}laukurGuideIndex=next;showLaukurGuideStep();
}
function finishLaukurGuide(returnToMap=true){
 if(laukurGuideIndex<0)return;const fromWelcome=welcomeGuidePending;welcomeGuidePending=false;laukurGuideIndex=-1;laukurGuideSteps=[];clearInterval(laukurGuideTimer);laukurGuideTimer=null;cancelAnimationFrame(laukurGuideFrame);laukurGuideFrame=0;
 if($('laukurGuide').open)$('laukurGuide').close();
 const raisedGear=document.querySelector('.nearby-tools-left[data-guide-foreground]');if(raisedGear){raisedGear.style.removeProperty('z-index');raisedGear.removeAttribute('data-guide-foreground')}
 const saved=laukurGuideSnapshot;laukurGuideSnapshot=null;laukurGuideSample=null;
 if(returnToMap){nearbyPanel='';nearbyFlowActive=false;if(page===0&&detail<0&&publicSeller===null)render();else go(0)}
 if(saved&&(cloudUser?.id||null)===saved.uid){
  nearbySelectedIndexes=saved.indexes;nearbyOpenCategory=saved.category;profileFoldState.settings=saved.settings;
  if(routeData===saved.route){routeOpenSteps=saved.steps;routeLastPanelStep=saved.last;routeDirectPickup=saved.direct;routeDirectStops=saved.directStops;}
 }
 if(fromWelcome&&!cloudUser&&returnToMap)googleWelcomeMaybe();
}
$('laukurGuide').addEventListener('cancel',e=>{e.preventDefault();finishLaukurGuide()});
window.addEventListener('resize',scheduleGuideLayout,{passive:true});window.addEventListener('scroll',scheduleGuideLayout,{passive:true,capture:true});

const profileFoldState={account:false,sounds:false,settings:false};
function profileFoldReset(){for(const key of Object.keys(profileFoldState))profileFoldState[key]=false}
function profileFoldStart(key,heading,classes=''){
 const open=!!profileFoldState[key];return '<article class="profile-fold-card '+classes+(open?' is-open':'')+'" id="profileFold-'+key+'"><button type="button" class="profile-fold-head" aria-expanded="'+open+'" aria-controls="profileFoldBody-'+key+'" onclick="profileFoldToggle(\''+key+'\',this)">'+heading+'<span class="profile-fold-chevron" aria-hidden="true">⌄</span></button><div class="profile-fold-body" id="profileFoldBody-'+key+'" '+(open?'':'inert aria-hidden="true"')+'><div class="profile-fold-inner">';
}
function profileFoldEnd(){return '</div></div></article>'}
function profileFoldToggle(key,button){
 if(!Object.prototype.hasOwnProperty.call(profileFoldState,key))return;
 const card=$('profileFold-'+key),body=$('profileFoldBody-'+key);if(!card||!body)return;
 const open=!profileFoldState[key];profileFoldState[key]=open;card.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open));body.inert=!open;
 if(open)body.removeAttribute('aria-hidden');else body.setAttribute('aria-hidden','true');
}
function profileAccountStatus(){
 if(!cloudOwnScheduleReady)return {icon:'…',state:'unknown',label:'Pieejamība nav ielādēta'};
 const active=availabilityAt(cloudOwnSchedule,new Date())===true,mode=cloudOwnSchedule.mode;
 return {icon:active?(mode==='active'?'∞':mode==='timed'?'◷':mode==='schedule'?'▦':'●'):'⏻',state:active?'active':'inactive',label:cloudQuickStatus()};
}
function profileAccountStatusHTML(){
 const status=profileAccountStatus();return '<span id="profileAccountStatus" class="profile-account-status '+status.state+'" role="img" aria-label="'+esc(status.label)+'" title="'+esc(status.label)+'">'+status.icon+'</span>';
}
function profilePaintAccountStatus(){
 const el=$('profileAccountStatus');if(!el)return;const status=profileAccountStatus();el.className='profile-account-status '+status.state;el.textContent=status.icon;el.setAttribute('aria-label',status.label);el.title=status.label;
}
function profileAccountHeading(){
 const p=cloudProfile,meta=cloudUser?.user_metadata||{},name=String(p?.display_name||meta.full_name||meta.name||'').trim().slice(0,200)||'Mans profils';
 const photo=p?(p.photo?.startsWith('data:image/jpeg;base64,')?p.photo:p.providerPhoto?cloudSafeAvatar(p.providerPhoto):''):cloudSafeAvatar(meta.avatar_url||meta.picture);
 const avatar=photo?'<img class="profile-mini-avatar" src="'+esc(photo)+'" alt="" referrerpolicy="no-referrer">':'<span class="profile-mini-avatar" aria-hidden="true">'+esc(name.slice(0,1).toUpperCase())+'</span>';
 return avatar+'<span class="profile-account-heading"><small>Mans KlauKur konts</small><strong>'+esc(name)+'</strong></span>'+profileAccountStatusHTML();
}
function profileSettingsFold(){return profileFoldStart('settings','<span class="profile-fold-icon" aria-hidden="true">'+mapIcon('gear')+'</span><span class="profile-fold-label">KlauKur iestatījumi</span>','profile-card profile-settings-fold')+mapThemeControl()+uiLanguageControl()+livePickupProfilePreferenceHTML()+diagnosticReportEntryHTML()+guideEntryHTML()+profileFoldEnd()}

function profileLegalStatusRow(url,label,version,accepted){
 const status=accepted?'Apstiprināts':'Nav apstiprināts';
 return '<a href="'+esc(url)+'"><span class="profile-legal-label"><span class="profile-legal-check'+(accepted?' is-accepted':'')+'" role="img" aria-label="'+status+'" title="'+status+'">'+(accepted?'✓':'')+'</span>'+label+'</span><span class="profile-legal-version">'+esc(version)+' ›</span></a>';
}
function profileLegalLinks(){return cloudUser?'<div class="profile-legal-links">'+profileLegalStatusRow('./terms.html',uiHTML('profile.terms'),'Beta 0.1',termsAccepted())+'</div>':''}
function profilePage(){return '<h2>'+uiHTML('nav.profile')+'</h2>'+moderationHost()+'<div id="cloudAdminEntry" class="admin-entry">'+cloudAdminEntryHTML()+'</div><div id="stripeSandboxEntry" class="admin-entry">'+stripeSandboxEntryHTML()+'</div>'+cloudAuthView()+profileSettingsFold()+profileLegalLinks();}
const navManualRefresh=new Set();
async function refreshActiveNav(n){
 if(navManualRefresh.has(n))return;
 navManualRefresh.add(n);paintPurchaseRefreshState();
 try{
  const jobs=[];
  if(n===0||n===1){if(cloudReady)jobs.push(cloudLoadMarket(true))}
  if(n===2&&cloudUser)jobs.push(cloudLoadReservations(),cloudLoadReviews(),buyerTripLoad(true));
  if(n===3&&cloudUser){if(sellPanel==='income')jobs.push(sellerIncomeLoad());if(!cloudPublishing&&!cloudProductBusyId)jobs.push(cloudLoadProducts());jobs.push(cloudLoadReservations(),cloudLoadReviews());if(!cloudScheduleEditorOpen)jobs.push(cloudLoadOwnSchedule())}
  if(n===4&&cloudUser){jobs.push(cloudLoadReviews(),cloudLoadWatches(),cloudCheckAdminAccess(),sandboxWalletEnsure(true));if(!cloudScheduleEditorOpen)jobs.push(cloudLoadOwnSchedule());if(!cloudProfile&&!cloudLoading)jobs.push(cloudLoadProfile())}
  await Promise.allSettled(jobs);
 }finally{navManualRefresh.delete(n);paintPurchaseRefreshState()}
}
// Returning from a workspace always shows the map without the previous search sheet.
// Preserve filter selections, route geometry, and the last useful route step for explicit reopening.
function workspaceNavAction(n){
 if(n===0){goMapFromNav();return}
 if((page===n||n===4&&page===5)&&detail<0&&publicSeller===null&&!(n===2&&buyerTripMapId)){
  if(n===3&&sellPanel==='edit'){if(cloudPublishing||productPhotoBusy)return;if($('pn'))rememberSellDraft();sellPanel='edit-minimized'}
  goMapFromNav();return
 }
 if(n===3&&sellPanel==='edit-minimized'&&sellDraft?.editOriginal?.seller_id===cloudUser?.id){go(3,'resume-edit');return}
 go(n);
}
function goMapFromNav(){
 if(page===0||page===1){go(marketMode);return}
 if(page===3&&sellPanel==='edit'&&cloudPublishing)return;
 nearbyPanel='';nearbyFlowActive=false;nearbyCityOpen=false;nearbyCityActive=-1;
 const step=routeCurrentStep();
 if(routeData&&[1,2,3,4,5,6].includes(step))routeLastPanelStep=step;
 routeOpenSteps.clear();routeCancelOfferPreview();
 go(marketMode===1&&routeData&&cloudUser?1:0);
}
function go(n,sellTarget=''){if($('inboxDialog')?.open)closeInbox();if(n===2&&page===2&&buyerTripMapId){buyerTripCloseMap();return}if(page===1&&n!==1&&buyerTripRouteId)buyerTripLeaveRoute();if(n!==2)buyerTripMapId=null;if(n===page&&[0,1,2,3,4].includes(n)&&detail<0&&publicSeller===null&&!sellTarget){refreshActiveNav(n);return}routeResetOfferDetail();routeCancelOfferPreview();if(n===1&&!cloudUser){guestLoginPrompt('Pieraksties, lai plānotu maršrutu.');return}if(page===3&&sellPanel==='edit'){if(cloudPublishing)return;cloudClearProductEdit();sellPanel='';}if(page===3&&sellPanel==='new'&&$('pn'))rememberSellDraft();if(n===3){if(page!==3)salePointOpen.clear();if(sellPanel==='edit-minimized'&&sellTarget!=='resume-edit')cloudClearProductEdit();sellPanel=sellTarget==='resume-edit'?'edit':sellTarget==='requests'?'requests':'';if(!sellTarget){cloudSellerHistoryOpen=false;demoSellerHistoryOpen=false}}if(n!==3){pickupRequest++;pickupGeoPending=false}if(n!==1&&locationPending){locationRequest++;locationPending=false;locationMessage=''}if(n!==1){routeDirectStops=false;if(n===0||!routeDirectPickup?.productId||!routeData)routeDirectPickup=null;}if(n!==0)publishNotice='';if(n===0||n===1)marketMode=n;page=n;detail=-1;publicSeller=null;subScreens.length=0;render();if(n===1&&!from.trim()&&!guideIsActive())useMyLocation();if(n===3&&cloudUser)cloudLoadProducts();if((n===0||n===1)&&cloudReady)cloudLoadMarket();if((n===2||n===3)&&cloudUser)cloudLoadReservations();if((n===3||n===4)&&cloudUser)cloudLoadOwnSchedule();if(n===4&&cloudUser){cloudLoadReviews();cloudLoadWatches();cloudLoadMarket();cloudCheckAdminAccess();stripeCheckSandboxAccess()}}
function pushSubScreen(){routeCancelOfferPreview();subScreens.push({detail,amount,publicSeller})}
function backSubScreen(){const previous=subScreens.pop();if(previous){detail=previous.detail;amount=previous.amount;publicSeller=previous.publicSeller}else{detail=-1;publicSeller=null}render();window.scrollTo(0,0);cloudLoadMarket(false)}
function sellerKey(p){if(p.cloud)return 'cloud:'+p.sellerId;return myPublication(p)?'own':JSON.stringify([String(p.seller||'Pārdevējs').trim().toLocaleLowerCase('lv'),String(p.place||'').trim().toLocaleLowerCase('lv')])}
function favoriteFor(i){const p=db.products[i];if(!cloudUser||!p||myPublication(p))return null;return db.favorites.find(f=>f.key===sellerKey(p))||null}
function favoriteButton(i){const f=favoriteFor(i);return '<button type="button" class="favorite-button" aria-pressed="'+Boolean(f)+'" onclick="toggleFavorite('+i+')"><span class="heart" aria-hidden="true">'+(f?'♥':'♡')+'</span>'+(f?'Sekoju':'Sekot')+'</button>'}
function toggleFavorite(i){
  if(!cloudUser){guestLoginPrompt('Pieraksties, lai sekotu pārdevējam.');return}if(cloudUser)return;
  const p=db.products[i];if(!p||myPublication(p))return;
  const key=sellerKey(p),old=db.favorites,exists=old.some(f=>f.key===key);
  db.favorites=exists?old.filter(f=>f.key!==key):[...old,{key,i,name:p.seller||'Pārdevējs',place:p.place||'',alerts:true}];
  try{save()}catch(e){db.favorites=old;laukurAlert('Neizdevās saglabāt iecienīto pārdevēju.');return}
  favoriteMessage='';favoritesOpen=true;render();
}
function toggleFavoriteAlerts(i){
  const f=favoriteFor(i);if(!f)return;const previous=f.alerts;f.alerts=!f.alerts;
  try{save()}catch(e){f.alerts=previous;laukurAlert('Neizdevās saglabāt paziņojumu iestatījumu.');return}favoriteMessage='';render();
}
function demoFavoriteExample(i){
  if(cloudUser)return null;
  const p=db.products[i];if(!p||myPublication(p))return null;
  const options={ilze:[['Avenes','🫐',6,4,'kg'],['Upenes','🫐',4,5,'kg'],['Dzērvenes','🍒',6,3,'kg']],'jānis':[['Kartupeļi','🥔',1,12,'kg'],['Burkāni','🥕',1.5,8,'kg'],['Āboli','🍎',2,5,'kg']],anna:[['Pavasara medus','🍯',7,3,'kg'],['Ziedu medus','🍯',9,4,'kg'],['Liepu medus','🍯',10,3,'kg']]};
  const items=options[String(p.seller).toLocaleLowerCase('lv')]||[['Āboli','🍎',2,5,'kg'],['Bumbieri','🍐',3,4,'kg'],['Kartupeļi','🥔',1,12,'kg']];
  return items.find(([name])=>!db.products.some(q=>sellerKey(q)===sellerKey(p)&&q.name===name))||null;
}
function notifyFavoriteOffer(i){
  const p=db.products[i],f=favoriteFor(i);if(!p||!f||!f.alerts||!offerVisible(i))return false;
  notify('Jauns iecienītā pārdevēja piedāvājums',p.seller+' · '+p.name+' · €'+Number(p.price).toFixed(2)+' / '+p.unit,'♥',0,-1,i);return true;
}
function simulateFavoriteOffer(i){
  const f=favoriteFor(i),p=db.products[i],example=demoFavoriteExample(i);if(!f||!p||!example)return;
  const [name,icon,price,qty,unit]=example;
  db.products.push({name,icon,price,qty,unit,seller:p.seller,place:p.place,km:p.km,demo:true});
  const sent=notifyFavoriteOffer(db.products.length-1);
  try{save()}catch(e){db.products.pop();if(sent)db.notices.shift();laukurAlert('Neizdevās saglabāt demo piedāvājumu.');return}
  favoriteMessage='Demo piedāvājums: '+name+(sent?' — nosūtīts paziņojums.':' — paziņojumi izslēgti.');favoritesOpen=true;render();
}
function favoritesSection(){
  const rows=db.favorites.map(f=>({...f,i:db.products.findIndex(p=>sellerKey(p)===f.key&&!myPublication(p))})).filter(f=>f.i>=0);
  return '<article class="profile-card"><details class="favorite-section" '+(favoritesOpen?'open':'')+' ontoggle="favoritesOpen=this.open"><summary><span aria-hidden="true" style="color:var(--app-night-green,#397442);font-size:22px">♥</span><span>Iecienītākie pārdevēji</span><span class="sell-count">'+rows.length+'</span></summary>'+(rows.length?rows.map(f=>{const p=db.products[f.i],count=db.products.filter((q,j)=>sellerKey(q)===f.key&&offerVisible(j)).length;return '<div class="favorite-card"><div class="favorite-card-top"><button class="favorite-card-profile" onclick="openSeller('+f.i+')"><span class="favorite-avatar">'+esc(f.name.slice(0,1).toUpperCase())+'</span><span><strong>'+esc(p.seller||f.name)+' ›</strong><small class="pickup-location">📍 '+esc(p.place||f.place)+'</small><small>'+count+' '+(count===1?'pieejams piedāvājums':'pieejami piedāvājumi')+'</small></span></button><button type="button" class="favorite-card-remove" aria-label="Pārtraukt sekot '+esc(f.name)+'" title="Pārtraukt sekot" onclick="toggleFavorite('+f.i+')">♥</button></div><div class="favorite-notification-controls"><small>Jaunu produktu paziņojumi</small><button type="button" aria-pressed="'+Boolean(f.alerts)+'" onclick="toggleFavoriteAlerts('+f.i+')">'+(f.alerts?'🔔 Ieslēgti':'Izslēgti')+'</button></div><button type="button" class="favorite-demo" onclick="simulateFavoriteOffer('+f.i+')" '+(demoFavoriteExample(f.i)?'':'disabled')+'>'+(demoFavoriteExample(f.i)?'Izmēģināt demo piedāvājumu':'Demo piedāvājumi izmēģināti')+'</button></div>'}).join(''):'<p class="sell-empty">Pagaidām neseko nevienam pārdevējam. Atver pārdevēja profilu un izvēlies „Sekot”.</p>')+(favoriteMessage?'<p class="favorite-status" role="status">'+esc(favoriteMessage)+'</p>':'')+'<p class="favorite-status">Iecienītie pārdevēji un demo paziņojumi tiek saglabāti šajā ierīcē.</p></details></article>';
}
function sellerProfileLink(i,label){const p=db.products[i];if(!p)return '';if(p.testOffer)return '<span class="test-offer-label">TESTA PIEDĀVĀJUMS</span>';return '<button type="button" class="public-seller-link" onclick="openSeller('+i+')">'+esc(myPublication(p)?demoSellerDisplay(p):(label||demoSellerDisplay(p)))+' ›</button>'+(p.cloud?cloudRatingHTML(p.sellerId,'seller'):'')}
function openSeller(i){if(i!==-1&&(!db.products[i]||db.products[i].testOffer))return;pushSubScreen();publicSeller=i!==-1&&db.products[i]?.cloud?i:i===-1||myPublication(db.products[i])?-1:i;detail=-1;render();window.scrollTo(0,0);if(db.products[i]?.cloud)cloudLoadMarket(false)}
function openSellerProduct(i){if(!offerVisible(i)||db.products[i]?.cloud&&!cloudContextVisible(i)){laukurAlert('Piedāvājums pašlaik nav aktīvs.');render();return}pushSubScreen();publicSeller=null;openProduct(i);window.scrollTo(0,0)}
function sellerPublicPage(){
  if(publicSeller?.kind==='cloud-seller')return cloudSellerPublicPage(publicSeller);
  if(publicSeller>=0&&db.products[publicSeller]?.cloud)return cloudSellerPublicPage(db.products[publicSeller]);
  const own=publicSeller===-1,source=own?null:db.products[publicSeller];if(!own&&!source)return '<button onclick="backSubScreen()">‹ Atpakaļ</button><p>Profils nav pieejams.</p>';
  const p=db.profileDetails,s=db.sellerDetails,key=own?'own':sellerKey(source);
  const ownPhoto=own&&typeof p.photo==='string'&&p.photo.startsWith('data:image/jpeg;base64,')?p.photo:'';
  const name=own?'Mans demonstrācijas profils':demoSellerDisplay(source);
  const area=own?(s.pickup||p.area||''):(source.place||'');
  const products=db.products.map((p,i)=>({...p,i})).filter(p=>sellerKey(p)===key&&offerVisible(p.i));
  const demoInfo={ilze:{description:'Piedāvāju piemājas dārzā audzētas sezonas ogas.',hours:'Pēc vienošanās'},'jānis':{description:'Piedāvāju lauku olas no savas saimniecības.',hours:'Pēc vienošanās'},anna:{description:'Piedāvāju medu no savas dravas.',hours:'Pēc vienošanās'}};
  const demo=own?{}:(demoInfo[String(name).toLocaleLowerCase('lv')]||{});
  const description=own?s.description:demo.description,hours=own?'':demo.hours;
  let h='<button type="button" class="public-profile-back" onclick="backSubScreen()">‹ Atpakaļ</button><article><div class="public-profile-top">'+(ownPhoto?'<img class="profile-avatar" src="'+esc(ownPhoto)+'" alt="Pārdevēja attēls">':'<div class="profile-avatar" aria-hidden="true">'+esc(name.trim().slice(0,1).toUpperCase()||'👤')+'</div>')+'<div style="min-width:0"><h2>'+esc(name)+'</h2>'+(own?'<small>Tikai demonstrācijas dati šajā ierīcē</small>':'')+(area?'<small>📍 '+esc(area)+'</small>':'')+'<div class="public-profile-status">'+(own?availabilityBadge():'<span class="availability-badge '+(products.length?'is-active':'')+'">'+(products.length?'Ir pieejami produkti':'Nav aktīvu piedāvājumu')+'</span>')+'</div></div></div>'+reviewSummary(db.reviews.filter(r=>r.role==='buyer'&&r.sellerKey===key));
  if(description)h+='<div class="public-profile-info">'+esc(description)+'</div>';
  if(hours)h+='<div class="public-profile-details"><span aria-hidden="true">🕒</span><div><small>Saņemšanas laiks</small><br>'+esc(hours)+'</div></div>';if(own&&db.sellerAvailability.mode==='schedule'){const a=db.sellerAvailability,days=['Sv','Pr','Ot','Tr','Ce','Pk','Se'];h+='<div class="public-profile-details"><span aria-hidden="true">📅</span><div><small>Pieejamības grafiks</small><br>'+esc([1,2,3,4,5,6,0].filter(d=>(a.days||[]).includes(d)).map(d=>days[d]).join(', ')||'Nav izvēlētu dienu')+' · '+esc(a.start)+'–'+esc(a.end)+'</div></div>'}
  if(!own){const schedule=sellerSchedule(source);h+='<div class="public-profile-details"><span aria-hidden="true">📅</span><div><small>Demo pieejamības grafiks</small><br>'+esc(scheduleDescription(schedule.settings))+'</div></div>'}
  if(own)h+='<button type="button" class="wide public-seller-preview" onclick="sellerOpen=true;go(4)">Labot profila informāciju</button>';
  else h+='<div class="favorite-actions">'+favoriteButton(publicSeller)+'<button type="button" onclick="contactProduct('+publicSeller+')">💬 Rakstīt pārdevējam</button></div>';
  h+='<p class="public-profile-note">'+(own?'Tava publiskā profila priekšskatījums. Dati pagaidām glabājas tikai šajā ierīcē.':'Demo pārdevēja profils.')+'</p></article><div class="reservation-section-title"><h3>Pieejamie produkti</h3><span class="sell-count">'+products.length+'</span></div>';
  h+=products.length?products.map(p=>'<article class="public-offer-card"><div class="public-offer"><div class="public-offer-icon" aria-hidden="true">'+esc(p.icon||'🌱')+'</div><div class="public-offer-info"><strong>'+esc(p.name)+'</strong><small>Pieejams: '+available(p.i)+' '+esc(p.unit)+'</small>'+(own&&p.place!==area?'<small class="pickup-location">📍 '+esc(p.place)+'</small>':'')+'</div><div class="public-offer-price">€'+Number(p.price).toFixed(2)+'<small>/ '+esc(p.unit)+'</small></div></div>'+(!own?'<button type="button" class="wide contact-button" onclick="openSellerProduct('+p.i+')">Apskatīt produktu</button>':'')+'</article>').join(''):'<article><p class="sell-empty">Šobrīd nav aktīvu piedāvājumu.</p></article>';
  return h+reviewList(db.reviews.filter(r=>r.role==='buyer'&&r.sellerKey===key))+(own?'':cartView());
}
function reviewGroupKey(o,j){return o.batch?JSON.stringify([o.batch,o.stopKey||sellerKey(db.products[o.i])]):'legacy-'+j}
function reviewGroups(){
  const groups=new Map();
  db.orders.forEach((o,j)=>{if(!db.products[o.i])return;const key=reviewGroupKey(o,j);if(!groups.has(key))groups.set(key,{key,first:j,orders:[],sellerKey:o.stopKey||sellerKey(db.products[o.i]),seller:db.products[o.i].seller||'Pārdevējs',buyer:o.buyer||'Demo pircējs'});groups.get(key).orders.push({...o,j})});
  return [...groups.values()].filter(g=>g.orders.some(o=>o.status==='Saņemts')&&g.orders.every(o=>['Saņemts','Atcelts','Noraidīts'].includes(o.status))).map(g=>({...g,received:g.orders.filter(o=>o.status==='Saņemts')}));
}
function reviewGroup(j){return reviewGroups().find(g=>g.first===j)}
function reviewExists(g,role){return db.reviews.some(r=>r.group===g.key&&r.role===role)}
function reviewProductNames(g){return [...new Set(g.received.map(o=>db.products[o.i].name))].join(', ')}
function starText(n){return '★'.repeat(n)+'☆'.repeat(5-n)}
function reviewOptions(role){return role==='buyer'?['Svaigi produkti','Laba komunikācija','Atbilstoša cena','Viegli atrast','Precīzs saņemšanas laiks']:['Ieradās laikā','Laba komunikācija','Ievēroja norunu','Ātra saņemšana']}
function openReview(j,role){
  const g=reviewGroup(j);if(!g||!['buyer','seller'].includes(role)||reviewExists(g,role)||g.sellerKey==='own')return;
  reviewOrder=j;reviewRole=role;reviewRating=0;reviewTags=[];reviewOrigin=document.activeElement;const dlg=$('reviewDialog');
  renderReview();if(!dlg.open)laukurShowModal(dlg);
}
$('reviewDialog').addEventListener('close',()=>{if(reviewOrigin&&reviewOrigin.isConnected)reviewOrigin.focus()});
function closeReview(){$('reviewDialog').close()}
function renderReview(){
  const g=reviewGroup(reviewOrder);if(!g)return;
  $('reviewDialog').innerHTML='<div class="review-top"><strong>Novērtēt '+(reviewRole==='buyer'?'pārdevēju':'pircēju')+'</strong><button type="button" aria-label="Aizvērt" onclick="closeReview()">✕</button></div><form class="review-body" onsubmit="submitReview(event)"><h2>'+esc(reviewRole==='buyer'?g.seller:g.buyer)+'</h2><p class="review-context">'+esc(reviewProductNames(g))+' · Saņemts</p><div class="review-stars" role="group" aria-label="Vērtējums no 1 līdz 5">'+[1,2,3,4,5].map(n=>'<button type="button" data-rating="'+n+'" aria-label="'+n+' no 5 zvaigznēm" aria-pressed="false" onclick="selectRating('+n+')">☆</button>').join('')+'</div><p class="review-label" id="reviewLabel">Izvēlies vērtējumu</p><label>Kas tev patika? (pēc izvēles)</label><div class="review-tags">'+reviewOptions(reviewRole).map((tag,i)=>'<button type="button" class="review-tag" data-tag="'+i+'" aria-pressed="false" onclick="toggleReviewTag('+i+')">'+esc(tag)+'</button>').join('')+'</div><label for="reviewComment">Komentārs (nav obligāts)</label><textarea id="reviewComment" placeholder="Dalies pieredzē…" maxlength="500"></textarea><button type="submit" class="wide" id="reviewSubmit" disabled>Publicēt atsauksmi</button><small class="inbox-note" id="reviewError" role="status">Demo atsauksme tiek saglabāta šajā ierīcē.</small></form>';
}
function selectRating(n){if(![1,2,3,4,5].includes(n))return;reviewRating=n;document.querySelectorAll('#reviewDialog [data-rating]').forEach(b=>{const x=+b.dataset.rating;b.classList.toggle('selected',x<=n);b.textContent=x<=n?'★':'☆';b.setAttribute('aria-pressed',String(x===n))});$('reviewLabel').textContent=['','Ļoti slikti','Slikti','Apmierinoši','Labi','Izcili'][n];$('reviewSubmit').disabled=false}
function toggleReviewTag(i){const tag=reviewOptions(reviewRole)[i];if(!tag)return;if(reviewTags.includes(tag))reviewTags=reviewTags.filter(t=>t!==tag);else reviewTags.push(tag);document.querySelectorAll('#reviewDialog [data-tag]').forEach(b=>b.setAttribute('aria-pressed',String(reviewTags.includes(reviewOptions(reviewRole)[+b.dataset.tag]))))}
function submitReview(e){
  e.preventDefault();const g=reviewGroup(reviewOrder);if(!g||reviewExists(g,reviewRole)||!Number.isInteger(reviewRating)||reviewRating<1||reviewRating>5||g.sellerKey==='own')return;
  const r={group:g.key,role:reviewRole,sellerKey:g.sellerKey,author:reviewRole==='buyer'?g.buyer:g.seller,rating:reviewRating,tags:[...reviewTags],comment:$('reviewComment').value.trim().slice(0,500),ts:Date.now()};
  db.reviews.push(r);try{save()}catch(err){db.reviews.pop();$('reviewError').textContent='Neizdevās saglabāt atsauksmi. Mēģini vēlreiz.';return}
  $('reviewDialog').close();render();
}
function reviewPending(role){
  const groups=reviewGroups().filter(g=>!reviewExists(g,role)&&g.sellerKey!=='own');
  if(!groups.length)return '';
  return '<h3 class="review-subhead">'+(role==='buyer'?'Novērtē pirkumu':'Novērtē pircēju')+'</h3>'+groups.slice().reverse().map(g=>'<article class="review-pending"><h3>'+esc(role==='buyer'?g.seller:g.buyer)+'</h3><p><small>'+esc(reviewProductNames(g))+' · Saņemts</small></p><button class="wide contact-button" onclick="openReview('+g.first+',\''+role+'\')">☆ Atstāt atsauksmi</button></article>').join('');
}
function reviewHistory(role){const rs=db.reviews.filter(r=>r.role===role).slice().reverse();if(!rs.length)return '';const groups=reviewGroups();return '<article class="review-history-card"><details><summary>Sniegtās atsauksmes ('+rs.length+')</summary>'+rs.map(r=>{const g=groups.find(g=>g.key===r.group);return '<div class="review-card"><strong>'+esc(g?(role==='buyer'?g.seller:g.buyer):'Pabeigts darījums')+'</strong><p><span class="review-stars-display" aria-label="'+r.rating+' no 5">'+starText(r.rating)+'</span></p>'+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+r.tags.map(t=>'<span class="review-chip">'+esc(t)+'</span>').join('')+'</div>'}).join('')+'</details></article>'}
function reviewSummary(rs){if(!rs.length)return '<p class="public-profile-note">Vēl nav atsauksmju.</p>';const avg=(rs.reduce((sum,r)=>sum+r.rating,0)/rs.length).toFixed(1).replace('.',',');return '<div class="review-summary"><span class="review-stars-display" aria-hidden="true">★</span><strong>'+avg+'</strong><small>('+rs.length+' '+(rs.length===1?'atsauksme':'atsauksmes')+')</small></div>'}
function reviewList(rs,title='Atsauksmes'){const tags=new Map();rs.forEach(r=>r.tags.forEach(t=>tags.set(t,(tags.get(t)||0)+1)));return '<article><h3 style="margin:0">'+esc(title)+'</h3>'+reviewSummary(rs)+[...tags].sort((a,b)=>b[1]-a[1]).map(([t,n])=>'<span class="review-chip">'+esc(t)+' · '+n+'</span>').join('')+rs.slice().reverse().map(r=>'<div class="review-card"><b>'+esc(r.author)+'</b><p><span class="review-stars-display" aria-label="'+r.rating+' no 5">'+starText(r.rating)+'</span> <small>'+esc(timeLabel(r.ts))+'</small></p>'+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+r.tags.map(t=>'<span class="review-chip">'+esc(t)+'</span>').join('')+'<p><small>✓ Pabeigts demo darījums</small></p></div>').join('')+'</article>'}
function available(i){const p=db.products[i];if(!p)return 0;if(p.cloud)return offerVisible(i)?p.qty:0;return Math.max(0,Number(p.qty)||0)}
function marketScopedProducts(){
 return [...marketScopeIds].map(id=>cloudMarketIndices.get(id)).filter(i=>Number.isInteger(i)&&db.products[i]?.cloud).sort((a,b)=>a-b).map(i=>({...db.products[i],i}));
}
function matches(){let q=query.toLowerCase().split(/[,; ]+/).filter(Boolean);return marketScopedProducts().filter(p=>offerVisible(p.i)&&(!q.length||q.some(w=>p.name.toLowerCase().includes(w))))}
function openProduct(i){if(!offerVisible(i)||db.products[i]?.cloud&&!cloudContextVisible(i)){laukurAlert('Piedāvājums pašlaik nav aktīvs.');render();return}detail=i;amount=1;render();if(db.products[i]?.cloud)cloudLoadMarket(false)}
function add(){if(!cloudUser)guestLoginPrompt('Lai rezervētu produktu, pieraksties savā KlauKur kontā.')}
function demoReservationError(message){demoReservationMessage=message;if(page===1)refreshRouteResults();else render()}
function send(){if(!cloudUser)guestLoginPrompt('Lai nosūtītu rezervācijas, pieraksties savā KlauKur kontā.')}
function approve(j){if(!cloudUser)guestLoginPrompt('Lai apstiprinātu rezervāciju, pieraksties savā KlauKur kontā.')}
function status(j,s){if(!cloudUser)guestLoginPrompt('Lai apstrādātu rezervāciju, pieraksties savā KlauKur kontā.')}
const demoTownCoords={'koknese':[56.650,25.433],'aizkraukle':[56.60108,25.25425],'lielvārde':[56.72066,24.80743]};
const routePlaces={'Rīga':[56.9496,24.1052],'Jēkabpils':[56.49903,25.85735],'Koknese':demoTownCoords.koknese,'Aizkraukle':demoTownCoords.aizkraukle,'Lielvārde':demoTownCoords['lielvārde'],'Ogre':[56.8162,24.6140],'Pļaviņas':[56.6178,25.7250],'Jelgava':[56.6511,23.7214],'Daugavpils':[55.8833,26.5333],'Rēzekne':[56.5103,27.3409],'Valmiera':[57.5387,25.4264],'Cēsis':[57.3127,25.2749],'Liepāja':[56.5047,21.0108],'Ventspils':[57.3894,21.5606],'Jūrmala':[56.968,23.770]};
const routeEndpoint='https://router.project-osrm.org/route/v1/driving/';
const laukurPerfSamples=new Map(),LAUKUR_PERF_LIMIT=40;
function laukurPerfRecord(kind,start,ok){
 const duration=Math.max(0,Math.round(performance.now()-start));
 const bucket=laukurPerfSamples.get(kind)||{count:0,errors:0,samples:[]};bucket.count++;if(!ok){bucket.errors++;const entry=diagnosticPerf[kind];if(entry)diagnosticLog(...entry,navigator.onLine===false?'network':'failed')}
 bucket.samples.push(duration);if(bucket.samples.length>LAUKUR_PERF_LIMIT)bucket.samples.shift();laukurPerfSamples.set(kind,bucket)
}
function laukurPerfAdmin(){
 const labels={world:'Valstu kartes kopsavilkums',market:'Piedāvājumu ielāde',reservations:'Rezervāciju ielāde',route:'Maršruta aprēķins',stops:'Brauciens ar pieturām'};
 const rows=Object.entries(labels).map(([key,label])=>{const x=laukurPerfSamples.get(key);if(!x)return '<div class="admin-status-line"><span>'+label+'</span><small>Nav mērījumu</small></div>';
 const mean=Math.round(x.samples.reduce((a,b)=>a+b,0)/x.samples.length);
 return '<div class="admin-status-line"><span>'+label+'<small class="admin-overview-sub">'+x.count+' pieprasījumi · '+x.errors+' kļūdas</small></span><strong>'+mean+' ms</strong></div>'}).join('');
 return '<section class="admin-overview-group"><h3>Ātrdarbība</h3><article class="admin-overview-detail">'+rows+'</article><p class="admin-note">Šīs ierīces pašreizējās sesijas mērījumi; vidējais no pēdējām '+LAUKUR_PERF_LIMIT+' pabeigtajām darbībām. Lietotāju dati netiek nosūtīti.</p></section>';
}
async function routeFetchStable(url,signal){
 // One retry on network or gateway failure only, never on a rate limit.
 for(let attempt=0;;attempt++){
  if(signal.aborted)throw new DOMException('Aborted','AbortError');
  try{const response=await fetch(url,{signal});if(attempt||![502,503,504].includes(response.status)||response.headers.get('Retry-After'))return response;try{await response.body?.cancel()}catch(e){}}
  catch(e){if(attempt||signal.aborted||e.name==='AbortError')throw e}
  await new Promise(resolve=>setTimeout(resolve,1500));
  if(signal.aborted)throw new DOMException('Aborted','AbortError');lastRouteRequest=Date.now();
 }
}

let routeAlternatives=[],routeAllOptions=[];
let routePanelCollapsed=false,routeData=null,routeError='',routePending=false,routeSerial=0,routeAbort=null,lastRouteRequest=0,drawnRoute=null,routeLayer=null;
const routeCache=new Map(),routeAmounts=new Map(),routeDistanceCache=new Map();
let stopPlan=null,stopPlanPending='',stopPlanError='',stopPlanErrorKey='',stopSerial=0,stopAbort=null,stopDeparture='',stopWait=10,routeAutoTimer=null,routeAutoKey='';const stopPlanCache=new Map();
function normalizePlace(s){return String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function resolveRouteStartPoint(){return routeStartGPS?.label===from?routeStartGPS.point:resolveRoutePoint(from)}
function resolveRoutePoint(input){
  const value=String(input).trim(),num=value.match(/^(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)$/);
  if(num){const a=Number(num[1]),b=Number(num[2]);return a>=-90&&a<=90&&b>=-180&&b<=180?[a,b]:null}
  const name=Object.keys(routePlaces).find(n=>normalizePlace(n)===normalizePlace(value));return name?routePlaces[name]:null;
}
function clearRoute(){routeAlternativeCollapsed=false;routeReviewMapOnly=false;routeResetOfferDetail();routeCancelOfferPreview();clearStopPlan();routeSerial++;if(routeAbort)routeAbort.abort();routeAbort=null;routeData=null;routeAlternatives=[];routeAllOptions=[];routePanelCollapsed=false;routeLastPanelStep=2;routeOpenSteps=new Set([1]);routeError='';routePending=false;routeDistanceCache.clear()}
function routeTime(seconds){const mins=Math.round(seconds/60);return (mins>=60?Math.floor(mins/60)+' h ':'')+(mins%60)+' min'}
function routeKm(km){return km.toLocaleString('lv-LV',{maximumFractionDigits:1,minimumFractionDigits:0})+' km'}
function routePicking(){return routeAlternatives.length>0&&routeOpenSteps.has(5)}
function routePreferenceHTML(){return '<div class="route-preference"><label for="routePreference">Maršruta veids</label><select id="routePreference" onchange="routeSetPreference(this.value)">'+[['recommended','Ieteicamais'],['fast','Ātrākais'],['short','Īsākais']].map(([k,label])=>'<option value="'+k+'" '+(routePreference===k?'selected':'')+'>'+label+'</option>').join('')+'</select><small>Izvēle no servisa atrastajiem variantiem; segums un ceļa drošība nav garantēta.</small></div>'}
let routePreference='recommended';
function routePreferredOption(options,preference=routePreference){return [...options].sort((a,b)=>preference==='short'?a.distance-b.distance||a.duration-b.duration:preference==='fast'?a.duration-b.duration:(a.recommendation??99)-(b.recommendation??99)||a.duration-b.duration)[0]}
function routeSetPreference(value){if(!['recommended','fast','short'].includes(value))return;routePreference=value;const preferred=routePreferredOption(routeAlternatives);if(routePicking()&&preferred&&preferred!==routeData){routeChooseAlternative(routeAlternatives.indexOf(preferred));}else refreshRouteResults()}
function routeOptionLabel(r){return routeTime(r.duration)+' · '+routeKm(r.distance/1000)}
function routeReadAlternatives(json,cacheKey){
 if(json.code!=='Ok'||!Array.isArray(json.routes))throw Error('No route');
 const options=[],seen=new Set();
 for(const r of json.routes){
  if(!Number.isFinite(r.distance)||!Number.isFinite(r.duration)||r.distance<=0||r.duration<=0||!Array.isArray(r.geometry?.coordinates)||r.geometry.coordinates.length<2)continue;
  const line=r.geometry.coordinates.map(c=>[c[1],c[0]]);
  if(!line.every(c=>c.every(Number.isFinite)))continue;
  const signature=JSON.stringify(line);if(seen.has(signature))continue;seen.add(signature);
  options.push({line,distance:r.distance,duration:r.duration,start:line[0],end:line.at(-1),recommendation:options.length,key:cacheKey+':'+options.length});
 }
 if(!options.length)throw Error('No route');
 options.sort((a,b)=>a.duration-b.duration);
 return options.slice(0,4);
}
// Only offer reasonably quick routes with a meaningfully distinct product-search corridor.
// Distance is measured from a sample point to the entire competing polyline, not just its waypoints.
const ROUTE_MAX_TIME_FACTOR=1.30,ROUTE_MAX_CORRIDOR_OVERLAP=.50;
function routeTimeEligible(options){
 if(!options.length)return [];
 const fastest=options[0].duration;
 return options.filter(option=>option.duration<=fastest*ROUTE_MAX_TIME_FACTOR+1e-6);
}
function routeRadiusIndex(line,threshold){
 const grid=new Map(),long=[],size=threshold;
 const key=(x,y)=>x+','+y;
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],seg=[a,b],x0=Math.floor(Math.min(a[0],b[0])/size),x1=Math.floor(Math.max(a[0],b[0])/size),y0=Math.floor(Math.min(a[1],b[1])/size),y1=Math.floor(Math.max(a[1],b[1])/size);
  if((x1-x0+1)*(y1-y0+1)>256){long.push(seg);continue}
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=key(x,y);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(seg)}
 }
 const limit=threshold*threshold;
 function touches(p,[a,b]){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy,t=d?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d)):0;
  return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2<limit;
 }
 return p=>{
  if(long.some(s=>touches(p,s)))return true;
  const cx=Math.floor(p[0]/size),cy=Math.floor(p[1]/size);
  for(let x=cx-1;x<=cx+1;x++)for(let y=cy-1;y<=cy+1;y++)for(const seg of grid.get(key(x,y))||[])if(touches(p,seg))return true;
  return false;
 };
}
function routeDistinctCorridor(line,indexes,r){
 const step=Math.min(1,Math.max(.25,r/2)),separate=p=>indexes.every(near=>!near(p));
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/step));
  for(let k=0;k<n;k++){const t=k/n;if(separate([a[0]+dx*t,a[1]+dy*t]))return true}
 }
 return separate(line.at(-1));
}
function routeOptionsForRadius(options,km){
 const candidates=routeTimeEligible(options);if(candidates.length<2)return candidates;
 const r=Number(km);if(!Number.isFinite(r)||r<=0)return candidates.slice(0,1);
 const first=candidates[0],lat=first.start[0],lng=first.start[1],sx=111.32*Math.max(.1,Math.cos((lat+first.end[0])*Math.PI/360));
 const project=p=>[(p[1]-lng)*sx,(p[0]-lat)*111.32];
 // Allow up to 50% overlap across the corridor width (diameter = 2r) at a distinct section.
 const separation=2*r*(1-ROUTE_MAX_CORRIDOR_OVERLAP);
 const accepted=[first],indexes=[routeRadiusIndex(first.line.map(project),separation)];
 for(const option of candidates.slice(1)){
  const line=option.line.map(project);
  if(routeDistinctCorridor(line,indexes,r)){accepted.push(option);indexes.push(routeRadiusIndex(line,separation))}
  if(accepted.length===3)break;
 }
 return accepted;
}
function routeRefreshCriteria(){routeAlternatives=routeOptionsForRadius(routeAllOptions,radius)}
function filterPreferenceKey(){return 'laukur-filter-preferences-v1:'+String(cloudUser?.id||'guest')}
function filterPreferenceSave(){
 try{localStorage.setItem(filterPreferenceKey(),JSON.stringify({routeRadius:radius,routeSort:routeOfferSort,nearbyRadius,nearbySort:nearbySortPreference}))}catch(e){}
}
function filterPreferenceRestore(){
 radius=5;routeOfferSort='stops';nearbyRadius=20;nearbySortPreference='auto';routeCategorySet.clear();routeCategoryProductFilters.clear();routeCatalogTab='';
 try{
  const p=JSON.parse(localStorage.getItem(filterPreferenceKey())||'null');if(!p)return;
  if([1,5,10,20].includes(p.routeRadius))radius=p.routeRadius;
  if(['stops','time','price'].includes(p.routeSort))routeOfferSort=p.routeSort;
  if([5,20,50].includes(p.nearbyRadius))nearbyRadius=p.nearbyRadius;
  if(['auto','distance','price','name','stops'].includes(p.nearbySort))nearbySortPreference=p.nearbySort;
  // Active product selections are session-only. Ignore legacy persisted filters.

 }catch(e){}
}
function routeSetRadius(value){
 const n=Number(value);if(![1,5,10,20].includes(n))return;
 const picking=routePicking();radius=n;filterPreferenceSave();routeRefreshCriteria();
 // Do not change a confirmed route simply because its product filter has changed.
 // In the comparison screen only, highlight the fastest eligible option if the old preview is filtered out.
 if(picking&&!routeAlternatives.includes(routeData)&&routeAlternatives.length){clearStopPlan();routeDistanceCache.clear();routeData=routeAlternatives[0]}
 refreshRouteResults();
 if(picking)fitMapOffers();
}
// Preserve the chosen road branch when recalculating the trip with pickup stops.
// Select up to two shape points on the chosen route far from competing variants.
function routeOptionAnchors(option,alternatives){
 const rivals=alternatives.filter(r=>r!==option);if(!rivals.length)return [];
 const line=option.line,scale=111.32*Math.max(.1,Math.cos((option.start[0]+option.end[0])*Math.PI/360));
 const cumulative=[0];
 for(let i=1;i<line.length;i++)cumulative.push(cumulative[i-1]+Math.hypot((line[i][0]-line[i-1][0])*111.32,(line[i][1]-line[i-1][1])*scale));
 const total=cumulative.at(-1);if(total<4)return [];
 function distance(p,other){
  const sx=111.32*Math.cos(p[0]*Math.PI/180);let min=Infinity;
  for(let i=1;i<other.length;i++){
   const a=other[i-1],b=other[i],ax=(a[1]-p[1])*sx,ay=(a[0]-p[0])*111.32,bx=(b[1]-p[1])*sx,by=(b[0]-p[0])*111.32,dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy,t=d?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/d)):0;
   min=Math.min(min,Math.hypot(ax+t*dx,ay+t*dy));
  }return min;
 }
 const candidates=[];let i=1;
 for(let f=.15;f<=.86;f+=.1){
  const at=f*total;while(i<cumulative.length-1&&cumulative[i]<at)i++;
  const length=cumulative[i]-cumulative[i-1];if(length<=0)continue;
  const t=(at-cumulative[i-1])/length,a=line[i-1],b=line[i],p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const separation=Math.min(...rivals.map(r=>distance(p,r.line)));
  if(separation>=.8)candidates.push({point:p,separation,f});
 }
 candidates.sort((a,b)=>b.separation-a.separation);
 const chosen=[];for(const c of candidates){if(chosen.every(s=>Math.abs(s.f-c.f)>=.25))chosen.push(c);if(chosen.length===2)break}
 return chosen.map(c=>c.point);
}
function routeStopWaypoints(base,stops){
 const entries=stops.map((s,stopIndex)=>({point:s.point,progress:s.progress,stopIndex}));
 for(const point of base.anchors||[]){
  if(stops.some(s=>nearbyDistanceFrom(s.point,point)<.4))continue;
  entries.push({point,progress:routeProgress(point),stopIndex:-1});
 }
 return entries.sort((a,b)=>a.progress-b.progress||((a.stopIndex<0)-(b.stopIndex<0))||a.stopIndex-b.stopIndex);
}
function routeStopArrivals(legs,entries,count){
 let elapsed=0;const arrivals=Array(count);
 for(let i=0;i<entries.length;i++){elapsed+=legs[i].duration;if(entries[i].stopIndex>=0)arrivals[entries[i].stopIndex]=elapsed}
 return arrivals;
}
function routeLoadAlternatives(options){
 routeAllOptions=routeTimeEligible(options);for(const option of routeAllOptions)if(!option.anchors)option.anchors=routeOptionAnchors(option,routeAllOptions);routeRefreshCriteria();routeData=routePreferredOption(routeAlternatives);routePanelCollapsed=true;
 if(routeDirectPickupMatches()){routeAllOptions=routeData?[routeData]:routeAllOptions.slice(0,1);routeAlternatives=routeAllOptions;routeData=routeAlternatives[0];if(routeDirectPickup.pickupEta&&Number.isFinite(Date.parse(routeDirectPickup.pickupEta)))stopDeparture=localDateTimeValue(Date.parse(routeDirectPickup.pickupEta)-routeData.duration*1000);}
 const next=routeDirectStops||routeDirectPickupMatches()?4:2;if(routeAlternatives.length>1){routeOpenSteps=new Set([5]);}else{routeOpenSteps=new Set([next]);routeLastPanelStep=next;routeDirectStops=false;}
}
function routeChooseAlternative(index){
 if(!routePicking()||!routeAlternatives[index]||routeData===routeAlternatives[index])return;
 clearStopPlan();routeDistanceCache.clear();routeData=routeAlternatives[index];refreshRouteResults();
}
function routeConfirmAlternative(){if(!routePicking())return;routeAlternativeCollapsed=false;const next=routeDirectStops?4:2;routeDirectStops=false;routeNavigateStep(next)}
function routeAlternativeContent(){
 return routePreferenceHTML()+'<div class="route-alternatives" role="group" aria-label="Maršruta varianti">'+routeAlternatives.map((r,i)=>'<button type="button" class="route-option" aria-pressed="'+(r===routeData)+'" onclick="routeChooseAlternative('+i+')"><span class="route-option-line"></span><strong>'+esc(routeTime(r.duration))+'</strong><small>'+esc(routeKm(r.distance/1000))+(r===routePreferredOption(routeAlternatives,'fast')?' · Ātrākais':'')+'</small></button>').join('')+ '</div><div class="route-compare-radius"><label for="routeCompareRadius">Meklēšanas rādiuss</label><select id="routeCompareRadius" onchange="routeSetRadius(this.value)">'+[1,5,10,20].map(n=>'<option value="'+n+'" '+(radius===n?'selected':'')+'>'+n+' km</option>').join('')+'</select></div><p class="route-choice-hint">'+(routeAlternatives.length>1?'<span aria-hidden="true" class="laukur-tip-mark">✦</span> Salīdzini maršrutu ilgumu un piedāvājumus pa ceļam; vari izvēlēties kartē vai šeit.':'Pie šī rādiusa nav pietiekami atšķirīgu alternatīvu.')+'</p>';
}
async function calculateRoute(){
  if(!cloudUser){guestLoginPrompt('Pieraksties, lai plānotu maršrutu.');return}if(routePending||locationPending)return;
  if(!reservationWithinLimit(stopDeparture)){routeError=reservationLimitMessage;refreshRouteResults();return}
  if(!routeReady())return;const start=resolveRouteStartPoint(),end=buyerTripReplanIntent?.endLabel===to?buyerTripReplanIntent.end:resolveRoutePoint(to);
  if(!start||!end){routeError='Izvēlies pilsētu no saraksta vai izmanto GPS ikonu sākumpunktam.';refreshRouteResults();return}
  if(start[0]===end[0]&&start[1]===end[1]){routeError='Sākumpunktam un galamērķim jāatšķiras.';refreshRouteResults();return}
  if(!stopDeparture)stopDeparture=defaultDeparture();clearRoute();const cacheKey=JSON.stringify([start,end]),id=routeSerial;const cached=routeCache.get(cacheKey);
  if(cached){routeLoadAlternatives(cached);routeRemember(start);refreshRouteResults();if(page===1&&detail<0&&publicSeller===null){fitMapOffers();routeSendDirectIfRequested();window.scrollTo(0,0);}return}
  routePending=true;refreshRouteResults();const controller=new AbortController();routeAbort=controller;const perfStart=performance.now();
  try{
    const wait=Math.max(0,1000-(Date.now()-lastRouteRequest));if(wait)await new Promise(r=>setTimeout(r,wait));if(id!==routeSerial)return;
    lastRouteRequest=Date.now();const timeout=setTimeout(()=>controller.abort(),15000);
    let response;try{
      const url=routeEndpoint+start[1]+','+start[0]+';'+end[1]+','+end[0]+'?alternatives=3&overview=full&geometries=geojson&steps=false&generate_hints=false';
      response=await routeFetchStable(url,controller.signal);
      // Some OSRM deployments only permit a single alternative. Retry only on an explicit unsupported/invalid request.
      if(response.status===400){
        const issue=await response.clone().json().catch(()=>null);
        if(['TooBig','InvalidOptions','InvalidQuery','InvalidValue','NotImplemented'].includes(issue?.code)){
          await new Promise(r=>setTimeout(r,Math.max(0,1000-(Date.now()-lastRouteRequest))));if(id!==routeSerial)return;
          lastRouteRequest=Date.now();response=await routeFetchStable(url.replace('alternatives=3','alternatives=true'),controller.signal);
        }
      }
    }finally{clearTimeout(timeout)}
    if(!response.ok)throw Error('HTTP '+response.status);const json=await response.json(),options=routeReadAlternatives(json,cacheKey);
    if(id!==routeSerial)return;routeLoadAlternatives(options);routeRemember(start);routeCache.set(cacheKey,options);if(routeCache.size>20)routeCache.delete(routeCache.keys().next().value);
  }catch(e){if(id===routeSerial)routeError='Maršrutu pašlaik nevar aprēķināt. Pārbaudi internetu un mēģini vēlreiz.'}
  finally{if(id===routeSerial){laukurPerfRecord('route',perfStart,!!routeData&&!routeError);routePending=false;routeAbort=null;refreshRouteResults();if(routeData&&page===1&&detail<0&&publicSeller===null){fitMapOffers();routeSendDirectIfRequested();window.scrollTo(0,0);}}}
}
function routeDistance(p){
 const pt=productCoords(p);return routeData&&pt?routeProgressInfo(pt).distance:Infinity;
}
function routeCandidates(){return matches().filter(buyerTripReplanMatches).filter(routeCategoryMatches).map(p=>({...p,routeKm:routeDistance(p)})).filter(p=>p.routeKm<=radius).sort((a,b)=>a.routeKm-b.routeKm)}
function routeMatches(){const sel=selectedStops(),plan=activeStopPlan(sel);return routeCandidates().filter(p=>offerAvailableOnRoute(p,sel,plan))}
function offerArrivalEstimate(p,sel=selectedStops(),plan=activeStopPlan(sel)){
  if(!routeData)return null;const point=productCoords(p);if(!point)return null;
  const key=JSON.stringify([sellerKey(p),point]),existing=sel.stops.findIndex(g=>g.key===key);
  if(plan&&existing>=0)return stopArrivalDate(plan.arrivals[existing],existing);
  const progress=routeProgressInfo(point);if(!Number.isFinite(progress.at)||!Number.isFinite(progress.total)||progress.total<=0)return null;
  const before=sel.stops.filter(g=>g.key!==key&&g.progress<progress.at).length;
  return stopArrivalDate(routeData.duration*Math.max(0,Math.min(1,progress.at/progress.total)),before);
}
function expiryAllows(p,arrival){if(p.cloud)return !p.availableUntil||(arrival&&Number.isFinite(arrival.getTime())&&arrival.getTime()<Date.parse(p.availableUntil));if(!p.date||!arrival||!Number.isFinite(arrival.getTime()))return true;const m=String(p.date).match(/^\d{4}-\d{2}-\d{2}$/);if(!m)return true;const end=new Date(m[0]+'T23:59:59.999');return arrival.getTime()<=end.getTime()}
function offerAvailableOnRoute(p,sel,plan){
  if(!reservationWithinLimit(stopDeparture))return false;
  const arrival=offerArrivalEstimate(p,sel,plan);if(!reservationWithinLimit(arrival))return false;if(!arrival)return !p.cloud||availabilityAt(sellerSchedule(p).settings,new Date())===true;
  const at=p.cloud&&arrival.getTime()<Date.now()?new Date():arrival;return expiryAllows(p,at)&&checkAvailabilityWindow(sellerSchedule(p).settings,at,stopWait)!==false;
}
function clearStopPlan(){cancelAutomaticStops();stopSerial++;if(stopAbort)stopAbort.abort();stopAbort=null;stopPlan=null;stopPlanPending='';stopPlanError='';stopPlanErrorKey=''}
const routeProjectionCaches=new WeakMap();
function routeProgressInfo(pt){
 if(!routeData)return {at:Infinity,total:Infinity,distance:Infinity};
 let cache=routeProjectionCaches.get(routeData);
 if(!cache){cache=new Map();routeProjectionCaches.set(routeData,cache)}
 const key=pt.join(',');if(cache.has(key))return cache.get(key);
 let min=Infinity,at=0,along=0;
 const scale=111.32*Math.cos(pt[0]*Math.PI/180);
 for(let i=1;i<routeData.line.length;i++){const a=routeData.line[i-1],b=routeData.line[i],ax=(a[1]-pt[1])*scale,ay=(a[0]-pt[0])*111.32,bx=(b[1]-pt[1])*scale,by=(b[0]-pt[0])*111.32,dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy,len=Math.sqrt(d),t=d?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/d)):0,dist=Math.hypot(ax+t*dx,ay+t*dy);if(dist<min){min=dist;at=along+t*len}along+=len}
 const result={at,total:along,distance:min};
 if(cache.size>=4000)cache.delete(cache.keys().next().value);
 cache.set(key,result);return result;
}
function routeProgress(pt){return routeProgressInfo(pt).at}
function selectedStops(){
  const groups=new Map(),excluded=[];
  for(const o of (cloudUser?routeTripItems():db.cart)){const p=o.product||db.products[o.i];if(!p)continue;const point=productCoords(p);if(!point||(!o.booked&&(!offerVisible(o.i)||o.amount>available(o.i)))){excluded.push({name:p.name,reason:!point?'Nav kartes koordinātu':'Daudzums nav pieejams'});continue}
    const key=JSON.stringify([sellerKey(p),point]);if(!groups.has(key))groups.set(key,{key,point,seller:demoSellerDisplay(p),place:p.place||'',items:[],exact:precisePickup(p),progress:routeProgress(point),offset:routeDistance(p)});const g=groups.get(key);g.exact=g.exact&&precisePickup(p);g.items.push({name:p.name,icon:p.icon,unit:p.unit,amount:o.amount,i:o.i,booked:!!o.booked});
  }
  const stops=[...groups.values()].sort((a,b)=>a.progress-b.progress||a.offset-b.offset||a.key.localeCompare(b.key));
  return {stops,excluded,key:routeData?JSON.stringify([routeData.key,stops.map(g=>g.key)]):''};
}
function mapSinglePickup(items=cloudTripItems()){
 if(!items.length||items.length!==cloudTrip.size)return null;
 const p=items[0].product,point=p&&productCoords(p);if(!p||!precisePickup(p)||!point)return null;
 const key=JSON.stringify([sellerKey(p),point]);
 if(!items.every(o=>o.product&&precisePickup(o.product)&&JSON.stringify([sellerKey(o.product),productCoords(o.product)])===key))return null;
 return {key,point,destination:point.map(v=>v.toFixed(6)).join(', '),seller:demoSellerDisplay(p),place:p.place||''};
}
function routeDirectPickupMatches(selection){
 return !!(routeDirectPickup&&to.trim()===routeDirectPickup.destination&&(!selection||selection.stops.length===1&&selection.stops[0].key===routeDirectPickup.key&&selection.excluded.length===0));
}
function activeStopPlan(selection=selectedStops()){
 if(routeData&&routeDirectPickupMatches(selection)){
  const g=selection.stops[0],direct=routeDirectPickup;
  if(direct.plan?.key!==selection.key||direct.base!==routeData){
   direct.base=routeData;direct.plan={key:selection.key,line:routeData.line,distance:routeData.distance,duration:routeData.duration,start:routeData.start,end:g.point,stops:[{point:g.point,seller:g.seller,place:g.place}],arrivals:[routeData.duration],directPickup:true};
  }
  return direct.plan;
 }
 return stopPlan&&stopPlan.key===selection.key?stopPlan:null;
}
function displayedRoute(){return routeData?(activeStopPlan()||routeData):null}
const reservationLimitMs=5*24*60*60*1000;
const reservationLimitMessage='Produktus var rezervēt ne vairāk kā 5 dienas uz priekšu.';
function reservationWithinLimit(value,now=Date.now()){if(value==null||value==='')return true;const at=new Date(value).getTime();return Number.isFinite(at)&&at<=now+reservationLimitMs}
function localDateTimeValue(value){const d=new Date(value);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)}
function reservationMaxDeparture(){return localDateTimeValue(Date.now()+reservationLimitMs)}
function defaultDeparture(){return localDateTimeValue(Date.now())}
function routeReservationWithinLimit(items){if(page!==1||!routeData)return true;return reservationWithinLimit(stopDeparture)&&items.every(s=>reservationWithinLimit(offerArrivalEstimate(db.products[s.i])))}
function changeStopDeparture(value){stopDeparture=value||defaultDeparture();const el=$('routeDeparture');if(el){el.value=stopDeparture;el.max=reservationMaxDeparture()}if(!reservationWithinLimit(stopDeparture))routeError=reservationLimitMessage;else if(routeError===reservationLimitMessage)routeError='';refreshRouteResults()}
function changeStopWait(value){stopWait=[5,10].includes(+value)?+value:10;refreshRouteResults()}
function stopArrivalDate(seconds,index){const start=stopDeparture?new Date(stopDeparture):new Date();return new Date(start.getTime()+(seconds+index*stopWait*60)*1000)}
function stopArrival(seconds,index){const start=stopDeparture?new Date(stopDeparture):new Date(),arrival=stopArrivalDate(seconds,index);if(!Number.isFinite(arrival.getTime()))return '—';return (arrival.toDateString()===start.toDateString()?'':arrival.toLocaleDateString('lv-LV',{day:'numeric',month:'short'})+' ')+arrival.toLocaleTimeString('lv-LV',{hour:'2-digit',minute:'2-digit'})}
const sampleSellerSchedules={
  ilze:{mode:'schedule',days:[0,1,2,3,4,5,6],start:'09:00',end:'18:00'},
  'jānis':{mode:'schedule',days:[1,2,3,4,5],start:'07:00',end:'14:00'}
};
function sellerSchedule(p){if(!p)return {settings:null,demo:false};if(p.testOffer)return {settings:{mode:'active'},demo:true};if(p.cloud)return {settings:p.schedule||null,demo:false};return myPublication(p)?{settings:db.sellerAvailability,demo:false}:{settings:sampleSellerSchedules[String(p.seller||'').trim().toLocaleLowerCase('lv')]||null,demo:true}}
function scheduleDescription(settings){
  if(!settings)return 'Saņemšanas laiks pēc vienošanās';
  if(settings.mode==='active')return 'Aktīvs, līdz izslēdz';
  if(settings.mode==='online')return Date.now()<settings.until?'Aktīvs, kamēr KlauKur ir atvērts':'Pašlaik neaktīvs';
  if(settings.mode==='inactive')return 'Pašlaik neaktīvs';
  if(settings.mode==='timed')return (Date.now()<settings.until?'Aktīvs līdz ':'Aktivitāte beidzās ')+new Date(settings.until).toLocaleString('lv-LV',{timeZone:'Europe/Riga',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  if(settings.mode==='schedule'){const days=settings.days||[],names=['Sv','Pr','Ot','Tr','Ce','Pk','Se'];const label=days.length===7?'Katru dienu':days.length===5&&[1,2,3,4,5].every(n=>days.includes(n))?'Darbdienās':[1,2,3,4,5,6,0].filter(n=>days.includes(n)).map(n=>names[n]).join(', ')||'Nav aktīvu dienu';return label+' '+settings.start+'–'+settings.end}
  return 'Saņemšanas laiks nav zināms';
}
function checkAvailabilityWindow(settings,arrival,duration){
  if(settings?.mode==='online')return availabilityAt(settings,new Date())===true?null:false;
  const first=availabilityAt(settings,arrival);if(first!==true)return first;
  if(duration<=0)return true;const end=arrival.getTime()+duration*60000;
  for(let t=arrival.getTime()+60000;t<end;t+=60000)if(availabilityAt(settings,new Date(t))!==true)return false;
  return availabilityAt(settings,new Date(end-1))===true;
}
function stopAvailability(g,index,plan){
  const p=db.products[g.items[0]?.i],{settings,demo}=sellerSchedule(p),desc=(demo?'Demo · ':'')+scheduleDescription(settings);
  const arrival=plan?stopArrivalDate(plan.arrivals[index],index):offerArrivalEstimate(p);if(!arrival)return {state:'unknown',text:'Ierašanās laiks vēl nav aprēķināts',desc,demo,eta:null};
  const tooLate=g.items.some(o=>!o.booked)&&!reservationWithinLimit(arrival),expired=g.items.some(o=>!o.booked&&!expiryAllows(db.products[o.i],arrival)),checks=g.items.map(o=>checkAvailabilityWindow(sellerSchedule(db.products[o.i]).settings,arrival,stopWait)),available=expired||tooLate||checks.includes(false)?false:checks.every(x=>x===true)?true:null;
  return {state:available===true?'available':available===false?'unavailable':'unknown',text:tooLate?'! Saņemšana pēc 5 dienu limita':expired?'! Beidzies derīguma termiņš':available===true?'✓ Pieejams plānotajā laikā':available===false?'! Laiks nesakrīt':'? Jāvienojas par laiku',desc,demo,eta:Number.isFinite(arrival.getTime())?arrival.toISOString():null};
}
function availabilityQuestion(items,eta){
  const d=eta?new Date(eta):null,valid=d&&Number.isFinite(d.getTime()),products=items.map(o=>o.name+' — '+o.amount+' '+o.unit).join('; ');
  const when=valid?d.toLocaleDateString('lv-LV',{day:'2-digit',month:'2-digit',year:'numeric'})+' ap plkst. '+d.toLocaleTimeString('lv-LV',{hour:'2-digit',minute:'2-digit'}):'manā plānotajā braucienā';
  return 'Labdien! Vai '+when+' būtu iespējams saņemt '+products+'? Paldies!';
}
function askTimeLabel(eta){const d=eta?new Date(eta):null;return d&&Number.isFinite(d.getTime())?'Vai varēs saņemt ap '+d.toLocaleTimeString('lv-LV',{hour:'2-digit',minute:'2-digit'})+'?':'Vai varēs saņemt?'}
function askStopAvailability(index){
  if(page!==1||!routeData)return;
  const sel=selectedStops(),plan=activeStopPlan(sel),g=sel.stops[index];if(!g||!g.items.length||myPublication(db.products[g.items[0].i]))return;
  const info=stopAvailability(g,index,plan);
  contactProduct(g.items[0].i,'buyer',-1,availabilityQuestion(g.items,info.eta));
}
function askRouteOfferAvailability(i){
  if(page!==1||!routeData)return;const p=db.products[i];if(!p||myPublication(p))return;
  const arrival=offerArrivalEstimate(p),eta=arrival&&Number.isFinite(arrival.getTime())?arrival.toISOString():null;
  contactProduct(i,'buyer',-1,availabilityQuestion([{name:p.name,amount:routeAmount(i),unit:p.unit}],eta));
}
function stopAvailabilityHTML(info){return '<span class="stop-availability '+esc(info.state)+'">'+esc(info.text)+'</span>'}
function stopAvailabilityForOrder(i){
  if(page!==1||!routeData)return null;const sel=selectedStops(),plan=activeStopPlan(sel);if(!plan)return null;
  const idx=sel.stops.findIndex(g=>g.items.some(o=>o.i===i));return idx<0?null:stopAvailability(sel.stops[idx],idx,plan);
}
function routeAvailabilityWarnings(){
  if(page!==1||!routeData)return [];const sel=selectedStops(),plan=activeStopPlan(sel);return sel.stops.map((g,i)=>({g,info:stopAvailability(g,i,plan)})).filter(x=>x.info.state==='unavailable');
}
function pickupEtaLabel(eta){const d=new Date(eta);return Number.isFinite(d.getTime())?d.toLocaleString('lv-LV',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}
function orderArrivalNote(o){return o.pickupEta?'<small class="stop-schedule">Plānotā ierašanās: '+esc(pickupEtaLabel(o.pickupEta))+(o.pickupAvailability==='unavailable'?' · Laiks jāsaskaņo':o.pickupAvailability==='unknown'?' · Pēc vienošanās':'')+'</small>':''}

async function calculateStops(){
  if(!routeData||routePicking())return;const selection=selectedStops(),{stops,key}=selection;if(!stops.length||stops.length>10||stopPlanPending===key)return;
  if(!stopDeparture)stopDeparture=defaultDeparture();
  clearStopPlan();const id=stopSerial,base=routeData,cached=stopPlanCache.get(key);
  if(cached){stopPlan=cached;refreshRouteResults();return}
  stopPlanPending=key;refreshRouteResults();const controller=new AbortController();stopAbort=controller;const perfStart=performance.now();
  try{
    const wait=Math.max(0,1000-(Date.now()-lastRouteRequest));if(wait)await new Promise(r=>setTimeout(r,wait));if(id!==stopSerial)return;
    const entries=routeStopWaypoints(base,stops),points=[base.start,...entries.map(s=>s.point),base.end],coords=points.map(p=>p[1]+','+p[0]).join(';');lastRouteRequest=Date.now();
    const timeout=setTimeout(()=>controller.abort(),15000);let json;
    try{const response=await routeFetchStable(routeEndpoint+coords+'?overview=full&geometries=geojson&steps=false&generate_hints=false',controller.signal);if(!response.ok)throw Error('HTTP '+response.status);json=await response.json()}finally{clearTimeout(timeout)}
    const r=json.routes&&json.routes[0];if(json.code!=='Ok'||!r||!Number.isFinite(r.distance)||!Number.isFinite(r.duration)||!Array.isArray(r.geometry?.coordinates)||r.geometry.coordinates.length<2||!Array.isArray(r.legs)||r.legs.length!==entries.length+1||!r.legs.every(l=>Number.isFinite(l.duration)&&l.duration>=0))throw Error('No route');
    const line=r.geometry.coordinates.map(c=>[c[1],c[0]]);if(!line.every(c=>c.every(Number.isFinite)))throw Error('Bad geometry');
    if(id!==stopSerial)return;const arrivals=routeStopArrivals(r.legs,entries,stops.length);
    const result={key,line,distance:r.distance,duration:r.duration,start:line[0],end:line.at(-1),stops:stops.map(g=>({point:g.point,seller:g.seller,place:g.place})),arrivals};
    stopPlanCache.set(key,result);if(stopPlanCache.size>20)stopPlanCache.delete(stopPlanCache.keys().next().value);if(selectedStops().key===key)stopPlan=result;
  }catch(e){if(id===stopSerial){stopPlanError='Braucienu ar pieturām neizdevās aprēķināt. Mēģini vēlreiz.';stopPlanErrorKey=key}}
  // Recalculating stops updates the route line without moving the user's map viewport.
  finally{if(id===stopSerial){laukurPerfRecord('stops',perfStart,!stopPlanError&&!!stopPlan);stopPlanPending='';stopAbort=null;refreshRouteResults()}}
}
function saveSelectedTrip(batch){
  if(!routeData)return;const sel=selectedStops(),plan=activeStopPlan(sel);if(!plan)return;
  db.lastTripPlan={batch,from:from.trim(),to:to.trim(),distance:plan.distance,duration:plan.duration,wait:stopWait,departure:stopDeparture||defaultDeparture(),stops:sel.stops.map((g,i)=>({seller:g.seller,place:g.place,items:g.items.map(o=>({name:o.name,amount:o.amount,unit:o.unit})),arrival:stopArrival(plan.arrivals[i],i),availability:stopAvailability(g,i,plan)})),end:stopArrival(plan.duration,sel.stops.length),ts:Date.now()};
}
function savedTripView(){
  const trip=db.lastTripPlan;if(!trip||!db.orders.some(o=>o.batch===trip.batch&&['Gaida apstiprinājumu','Apstiprināts'].includes(o.status)))return '';
  return '<article class="review-history-card"><details><summary>🚗 Plānotais brauciens · '+esc(trip.from)+' → '+esc(trip.to)+'</summary><div class="stop-list">'+trip.stops.map((g,i)=>'<div class="stop-row"><span class="stop-num">'+(i+1)+'</span><div class="stop-row-content"><strong>'+esc(g.seller)+'</strong><small>'+esc(g.place)+'</small><small>'+g.items.map(o=>esc(o.name)+' · '+o.amount+' '+esc(o.unit)).join(', ')+'</small>'+(g.availability?stopAvailabilityHTML(g.availability):'')+'</div><div class="stop-time">'+esc(g.arrival)+'<small>ierašanās</small></div></div>').join('')+'</div><div class="stop-total"><div><strong>'+routeKm(trip.distance/1000)+' · '+routeTime(trip.duration+trip.stops.length*trip.wait*60)+'</strong></div><div>Galamērķī ap <strong>'+esc(trip.end)+'</strong></div></div><small>Plāns saglabāts rezervēšanas brīdī. Tas vēl netiek pārrēķināts pēc rezervāciju statusa izmaiņām.</small></details></article>';
}
function changeDestination(value){if(buyerTripReplanIntent&&value!==to)buyerTripReplanIntent.endLabel=null;routeDirectPickup=null;routeDirectStops=false;to=value;clearRoute();refreshRouteResults()}
const mapTileUrl='https://tile.openstreetmap.org/{z}/{x}/{y}.png';
let activeMap=null,activeMapMode=null,activeMapElement=null,markerLayer=null,mapRequest=null,visibleMapIndexes='',mapViewport={},mapUserPoint=null,mapUserMarker=null,nearbyRadiusLayer=null,mapLocating=false,mapLocationStatus='',mapInitialLocationRequested=false,mapInitialViewportChanged=false;
// Map appearance preference is local to this browser. No extra location requests.
let laukurThemePreference='auto';
try{const saved=localStorage.getItem('laukur-map-theme');if(['auto','light','dark'].includes(saved))laukurThemePreference=saved}catch(e){}
function mapSolarElevation(date,lat,lng){
 const radians=Math.PI/180,year=date.getUTCFullYear(),day=(Date.UTC(year,date.getUTCMonth(),date.getUTCDate())-Date.UTC(year,0,1))/86400000+1;
 const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
 const hours=date.getUTCHours()+date.getUTCMinutes()/60+date.getUTCSeconds()/3600;
 const g=2*Math.PI/days*(day-1+(hours-12)/24);
 const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
 const decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 const solarMinutes=((hours*60+eq+4*lng)%1440+1440)%1440,angle=(solarMinutes/4-180)*radians;
 const x=Math.sin(lat*radians)*Math.sin(decl)+Math.cos(lat*radians)*Math.cos(decl)*Math.cos(angle);
 return Math.asin(Math.max(-1,Math.min(1,x)))/radians;
}
function mapAutoNight(date,point,zone){
 const valid=Array.isArray(point)&&point.length===2&&point.every(Number.isFinite)&&Math.abs(point[0])<=90&&Math.abs(point[1])<=180;
 // Use already-known map location, or a coarse Latvia reference in the Riga time zone.
 const p=valid?point:zone==='Europe/Riga'?[56.9,24.1]:null;
 if(p)return mapSolarElevation(date,p[0],p[1])<-.833;
 const hour=date.getHours();return hour>=20||hour<7;
}
function mapIsDark(){return document.documentElement.dataset.laukurTheme==='dark'}
function mapCurrentTheme(date=new Date(),point=mapUserPoint,zone=Intl.DateTimeFormat().resolvedOptions().timeZone){
 return laukurThemePreference==='auto'?(mapAutoNight(date,point,zone)?'dark':'light'):laukurThemePreference;
}
function applyLaukurTheme(){
 const next=mapCurrentTheme(),changed=document.documentElement.dataset.laukurTheme!==next;
 document.documentElement.dataset.laukurTheme=next;
 for(const select of document.querySelectorAll('[data-map-theme-select]'))select.value=laukurThemePreference;
 for(const label of document.querySelectorAll('[data-map-theme-current]'))label.textContent=uiText(next==='dark'?'theme.currentDark':'theme.currentLight');
 if(changed&&activeMap){
  if(activeMapMode===0)drawNearbyRadius();
  if(activeMapMode===1){routeRadiusSource=null;drawnRoute=null;updateMapRoute()}
 }
}
function setLaukurTheme(mode){
 if(!['auto','light','dark'].includes(mode))return;
 laukurThemePreference=mode;try{localStorage.setItem('laukur-map-theme',mode)}catch(e){}
 applyLaukurTheme();
}
function mapThemeControl(){
 return '<div class="map-theme-setting"><label>'+uiHTML('settings.theme')+'<select data-map-theme-select onchange="setLaukurTheme(this.value)">'+[['auto','theme.auto'],['light','theme.light'],['dark','theme.dark']].map(([value,label])=>'<option value="'+value+'" '+(laukurThemePreference===value?'selected':'')+'>'+uiHTML(label)+'</option>').join('')+'</select></label><small data-map-theme-current>'+uiHTML(mapIsDark()?'theme.currentDark':'theme.currentLight')+'</small></div>';
}
function mapZonePalette(){return mapIsDark()?{...mapSearchZoneStyle,color:'#9bd8aa',opacity:.8,fillColor:'#74bc87',fillOpacity:.11}:mapSearchZoneStyle}
function precisePickup(p){return !!p&&typeof p.lat==='number'&&typeof p.lng==='number'&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180}
function productCoords(p){
  if(precisePickup(p))return [p.lat,p.lng];
  if(p.cloud)return null;
  return demoTownCoords[String(p.place||'').trim().toLocaleLowerCase('lv')]||null;
}
// Group only exact pickup locations belonging to the same seller, not just nearby pins.
function pickupGroupKey(p){
 const point=productCoords(p);if(!precisePickup(p)||!point||p.cloud&&!p.sellerId)return JSON.stringify(['individual',p.cloudId||p.testId||p.i]);
 return JSON.stringify([sellerKey(p),point]);
}
function pickupGroups(entries,getProduct=x=>x){
 const groups=new Map();
 for(const entry of entries){const p=getProduct(entry);if(!p)continue;const key=pickupGroupKey(p);if(!groups.has(key))groups.set(key,{key,product:p,entries:[]});groups.get(key).entries.push(entry)}
 return [...groups.values()];
}
function pickupDistinctNames(items){return new Set(items.map(p=>String(p.name||p.icon||'').trim().toLocaleLowerCase('lv'))).size}
function pickupGroupHeader(g,count=g.entries.length,timeLabel=''){
 const p=g.product,badge='<span class="pickup-stop-badge">'+count+' prod. · 1 pietura</span>';
 return '<div class="pickup-group-head"><div><strong>'+esc(demoSellerDisplay(p))+'</strong>'+(!p.testOffer&&p.cloud?cloudRatingHTML(p.sellerId,'seller'):'')+'<small class="pickup-location">📍 '+esc(p.place||'Saņemšanas vieta')+'</small></div>'+(timeLabel?'<div class="route-group-meta">'+badge+'<small class="route-group-time">'+esc(timeLabel)+'</small></div>':badge)+'</div>';
}
// Geographic bubbles count unique seller + pickup point; individual cards still show products.
const mapPickupCountCache=new WeakMap();
function mapPickupCount(g){
 if(Number.isFinite(g.pickupCount))return g.pickupCount;
 const items=g.items;let count=mapPickupCountCache.get(items);
 if(count===undefined){count=new Set(items.map(pickupGroupKey)).size;mapPickupCountCache.set(items,count)}
 return count;
}
function mapPickupSummary(g,partial=false){return 'Saņemšanas vietas: '+(partial?'vismaz ':'')+mapPickupCount(g)+' · Produkti: '+(g.productCount??g.items.length)}
function mapIsPickupBundle(g){
 if(g.national||g.items.length<2)return false;const first=g.items[0];
 const key=pickupGroupKey(first);return precisePickup(first)&&(!first.cloud||!!first.sellerId)&&g.items.every(p=>pickupGroupKey(p)===key);
}
function groupMapItems(items){
  const groups=new Map();
  for(const p of items){const point=productCoords(p);if(!point)continue;const key=point.join(',');if(!groups.has(key))groups.set(key,{point,items:[]});groups.get(key).items.push(p)}
  return [...groups.values()];
}
let lastWorkspaceMap=null,lastNearbyWorkspaceMap=null;
function map(items=matches(),fullscreen=false){
  mapRequest={mode:page,items,route:page===1?(routePicking()?routeData:displayedRoute()):null,alternatives:page===1&&routePicking()?routeAlternatives:[]};
  if(page===0||page===1){lastWorkspaceMap=mapRequest;if(page===0)lastNearbyWorkspaceMap=mapRequest}
  const unknown=items.filter(p=>!productCoords(p)).length;
  const canvas='<div id="laukurMap" class="laukur-map" role="region" aria-label="Interaktīva Latvijas karte"><div class="map-error">Ielādē karti…</div></div>';if(fullscreen)return canvas;
  return canvas+'<div class="map-actions"><button type="button" onclick="fitMapOffers()">'+(page===1?'Rādīt visu maršrutu':'Rādīt visus kartes piedāvājumus')+'</button>'+(page===0?'<button type="button" onclick="locateOnMap()" id="mapLocate" '+(mapLocating?'disabled':'')+'>'+(mapLocating?'Nosakām atrašanās vietu…':'📍 Mana atrašanās vieta')+'</button>':'')+'</div><small class="map-message" id="mapStatus" role="status">'+esc(page===0?mapLocationStatus:'')+'</small><small class="map-message" id="mapTileStatus" role="status"></small><small class="map-note">Pārdevēja izvēlētās atzīmes norāda saņemšanas punktu. '+(unknown?' '+unknown+' piedāvājumiem vēl nav kartes koordinātu; tie redzami sarakstā.':'')+' <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">Ziņot par kartes kļūdu</a></small>';
}
function workspaceBackgroundMap(nearbyOnly=false){
 const saved=!nearbyOnly&&page===2&&buyerTripMapId?buyerTripMapRoute(buyerTripById(buyerTripMapId)):null;
 if(saved){mapRequest={mode:0,items:[],route:saved,alternatives:[]};return '<div id="laukurMap" class="laukur-map" role="region" aria-label="Saglabātā brauciena karte"></div>'}
 const snapshot=nearbyOnly?lastNearbyWorkspaceMap:lastWorkspaceMap;
 mapRequest=snapshot?{...snapshot,items:snapshot.items.filter(p=>!p.testOffer||testOffersEnabled)}:{mode:0,items:nearbyItems(nearbyBaseItems(),true),route:null,alternatives:[]};if(nearbyOnly)lastWorkspaceMap=mapRequest;
 return '<div id="laukurMap" class="laukur-map" role="region" aria-label="Karte fonā"><div class="map-error">Ielādē karti…</div></div>';
}
function workspacePanelKey(){return [page,detail,publicSeller===null?'':typeof publicSeller==='object'?publicSeller.sellerId:publicSeller,page===3?sellPanel:''].join('|')}
function workspacePanelHTML(h,key){
 if(page===2&&buyerTripMapId&&buyerTripMapRoute(buyerTripById(buyerTripMapId)))return '<div class="nearby-stage workspace-backdrop saved-trip-map-backdrop">'+workspaceBackgroundMap()+activeDriveMapTools(buyerTripMapId)+'</div>'+activeDrivePanel(buyerTripById(buyerTripMapId));
 const label=page===2?uiText('nav.purchases'):page===3?uiText('nav.sell'):uiText('nav.profile');
 return '<div class="nearby-stage workspace-backdrop" inert aria-hidden="true">'+workspaceBackgroundMap()+'</div><section class="workspace-panel" aria-label="'+esc(label)+'" data-workspace-key="'+esc(key)+'"><div class="workspace-panel-head">'+nearbyTool(page===3&&sellPanel==='edit'?'close':'minimize',page===3&&sellPanel==='edit'?'Atpakaļ uz karti':'Minimizēt paneli','goMapFromNav()')+'</div><div class="workspace-panel-body" id="workspacePanelBody">'+h+'</div></section>';
}
function removeActiveMap(){
  activeDriveClearLayers();if(!activeMap)return;
  try{const c=activeMap.getCenter();mapViewport[activeMapMode]={center:[c.lat,c.lng],zoom:activeMap.getZoom()};activeMap.remove()}catch(e){}
  activeMap=null;activeMapElement=null;activeMapMode=null;livePickupLayer=null;markerLayer=null;mapUserMarker=null;nearbyRadiusLayer=null;routeRadiusLayer=null;routeRadiusSource=null;routeRadiusValue=0;routeRadiusSources=[];routeRadiusPreview=false;routeLayer=null;drawnRoute=null;visibleMapIndexes='';
}
function fitMapOffers(){
  if(!activeMap||!mapRequest)return;
  if(activeMapMode===1&&routeDirectPickupMatches()){const plan=activeStopPlan();if(plan?.directPickup){routeFitSentPlan(plan);return}}
  const pts=groupMapItems(mapRequest.items).map(g=>g.point);if(mapRequest.route)pts.push(...mapRequest.route.line);for(const option of mapRequest.alternatives||[])if(option!==mapRequest.route)pts.push(...option.line);if(activeMapMode===1&&routeRadiusLayer){const b=routeRadiusLayer.getBounds();if(b.isValid())pts.push(b.getSouthWest(),b.getNorthEast())}
  if(!pts.length)activeMap.setView([56.88,24.6],7);else if(pts.length===1)activeMap.setView(pts[0],13);else activeMap.fitBounds(pts,activeMapMode===1&&mapRequest.alternatives?.length>1?{paddingTopLeft:[26,112],paddingBottomRight:[26,Math.min(215,activeMap.getSize().y*.38)],maxZoom:13}:activeMapMode===0&&activeMap.getSize().y>220?{paddingTopLeft:[55,85],paddingBottomRight:[60,65],maxZoom:13}:{padding:[40,45],maxZoom:13});
}
let routePickupPopupContext=null;
function routePickupPopupToggle(i){
 const context=routePickupPopupContext;if(!context||!routeSelectionMap())return;
 if(!routeTogglePotential(i)||!activeMap||!mapRequest)return;
 const items=mapRequest.items.filter(p=>context.keys.has(String(p.cloudId||p.testId||p.i)));
 if(items.length)activeMap.openPopup(mapMarkerPopup({...context,items}),context.point,{maxHeight:280,autoPan:false});
}
function mapMarkerPopup(group){
 const items=group.items,groups=pickupGroups(items);
 return '<h3>'+esc(groups.length===1&&items.length>1?'Produkti vienuviet':mapPickupSummary(group))+'</h3>'+groups.map(g=>'<div class="map-pickup-group">'+(g.entries.length>1?pickupGroupHeader(g):'<small>'+esc(demoSellerDisplay(g.product))+' · '+esc(g.product.place||'')+'</small>')+g.entries.map(p=>routeSelectionMap()?'<button type="button" class="pickup-map-choice" aria-pressed="'+cloudTrip.has(p.cloudId)+'" onclick="routePickupPopupToggle('+p.i+')" '+(!routePotentialCanToggle(p)?'disabled':'')+'>'+(cloudTrip.has(p.cloudId)?'✓ ':'')+esc(p.icon)+' '+esc(p.name)+' · €'+Number(p.price).toFixed(2)+' / '+esc(p.unit)+'</button>':'<button type="button" onclick="openMapProduct('+p.i+')">'+esc(p.icon)+' '+esc(p.name)+' · €'+Number(p.price).toFixed(2)+' / '+esc(p.unit)+'</button>').join('')+'</div>').join('');
}
const MAP_CLUSTER_MAX_SPAN=25000,MAP_DETAIL_CLUSTER_ZOOM=9;
function mapClusterSize(count){return count<10?40:count<100?46:count<1000?50:58}
function mapGroupSelected(g){return g.items.some(p=>p.cloud&&cloudTrip.has(p.cloudId))}
function mapSinglePinHTML(p,selected){
 const label=(selected?'✓ ':'')+'€'+Number(p.price).toFixed(2);
 return '<div class="laukur-pin-content'+(p.testOffer?' test-map-pin':'')+(selected&&routeSelectionMap()?' map-route-selected':'')+'" '+(selected?'style="outline:3px solid #38834b"':'')+'><span class="pin-emoji">'+esc(p.icon)+'</span><span>'+label+'</span></div>';
}
function mapBundlePinHTML(g,selected){
 const icons=g.items.slice(0,3).map((p,i)=>'<span class="pickup-pin-icon icon-'+i+'" aria-hidden="true">'+esc(p.icon||'🌱')+'</span>').join('');
 const chosen=g.items.filter(p=>p.cloud&&cloudTrip.has(p.cloudId)).length;
 const count=chosen?(chosen===g.items.length?'✓'+chosen:chosen+'/'+g.items.length):String(g.items.length);
 return '<div class="laukur-pin-content map-pickup-bundle'+(g.items.some(p=>p.testOffer)?' test-map-pin':'')+(selected?' map-route-selected':'')+'">'+icons+'<span class="pickup-pin-count">'+esc(count)+'</span></div>';
}
function mapPinDimensions(locations,map){
 const dimensions=new Map(),samples=new Map(),holder=document.createElement('div');
 holder.style.cssText='position:absolute;left:-10000px;top:0;width:76px;height:36px;visibility:hidden;pointer-events:none';
 for(const g of locations){const bundle=mapIsPickupBundle(g);if(g.items.length!==1&&!bundle)continue;const p=g.items[0],selected=mapGroupSelected(g),html=bundle?mapBundlePinHTML(g,selected):mapSinglePinHTML(p,selected);
  if(!samples.has(html)){const sample=document.createElement('div');sample.className='laukur-pin leaflet-marker-icon';sample.style.cssText='position:absolute;top:0;left:0;width:76px;height:36px';sample.innerHTML=html;holder.appendChild(sample);samples.set(html,sample.firstElementChild)}
  dimensions.set(p,samples.get(html));
 }
 if(!dimensions.size)return dimensions;
 map.getContainer().appendChild(holder);
 try{const measured=new Map();for(const [p,el] of dimensions){if(!measured.has(el)){const r=el.getBoundingClientRect();measured.set(el,{w:r.width||76,h:r.height||34})}dimensions.set(p,measured.get(el))}}finally{holder.remove()}
 return dimensions;
}
function mapMarkerShapes(g,p,dimensions){
 const selected=mapGroupSelected(g),pad=selected?3:0;
 if(g.items.length>1&&!mapIsPickupBundle(g)){const r=mapClusterSize(mapPickupCount(g))/2+pad;return [{x:p.x,y:p.y,r,l:p.x-r,t:p.y-r,b:p.y+r,h:p.x+r}]}
 const size=dimensions.get(g.items[0])||{w:76,h:34},bottom=p.y-36+size.h;
 return [{l:p.x-size.w/2-pad,h:p.x+size.w/2+pad,t:p.y-36-pad,b:bottom+pad},{l:p.x-7,h:p.x+7,t:bottom-3,b:bottom+8}];
}
function mapShapesOverlap(a,b){
 if(a.h<=b.l||b.h<=a.l||a.b<=b.t||b.b<=a.t)return false;
 if(a.r&&b.r)return Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r;
 if(a.r||b.r){const c=a.r?a:b,q=a.r?b:a;return Math.hypot(c.x-Math.max(q.l,Math.min(q.h,c.x)),c.y-Math.max(q.t,Math.min(q.b,c.y)))<c.r}
 return true;
}
function mapGroupCenter(points){return [points.reduce((n,p)=>n+p[0],0)/points.length,points.reduce((n,p)=>n+p[1],0)/points.length]}
function clusterDetailedMapItems(locations,map,zoom,dimensions=mapPinDimensions(locations,map)){
 let groups=locations.map(g=>({...g,points:[g.point]}));
 // Recheck the smaller, centered cluster bubbles after merging overlapping markers.
 while(groups.length>1){
  const grid=new Map(),parent=groups.map((_,i)=>i),shapes=groups.map(g=>mapMarkerShapes(g,map.project(g.point,zoom),dimensions));
  const ranges=groups.map(g=>g.points.reduce((r,p)=>[Math.min(r[0],p[0]),Math.min(r[1],p[1]),Math.max(r[2],p[0]),Math.max(r[3],p[1])],[Infinity,Infinity,-Infinity,-Infinity]));
  const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};
  let changed=false;
  for(let i=0;i<groups.length;i++){
   const keys=new Set(),candidates=new Set();
   for(const s of shapes[i])for(let x=Math.floor(s.l/100);x<=Math.floor(s.h/100);x++)for(let y=Math.floor(s.t/60);y<=Math.floor(s.b/60);y++)keys.add(x+':'+y);
   for(const k of keys)for(const j of grid.get(k)||[])candidates.add(j);
   for(const j of candidates){
    let a=root(i),b=root(j);if(a===b||!shapes[i].some(s=>shapes[j].some(q=>mapShapesOverlap(s,q))))continue;
    const x=ranges[a],y=ranges[b],merged=[Math.min(x[0],y[0]),Math.min(x[1],y[1]),Math.max(x[2],y[2]),Math.max(x[3],y[3])];
    if(map.distance([merged[0],merged[1]],[merged[2],merged[3]])>MAP_CLUSTER_MAX_SPAN)continue;
    parent[b]=a;ranges[a]=merged;changed=true;
   }
   for(const k of keys){if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i)}
  }
  if(!changed)break;
  const merged=new Map();for(let i=0;i<groups.length;i++){const k=root(i),g=groups[i];if(!merged.has(k))merged.set(k,{points:[],items:[]});const v=merged.get(k);v.points.push(...g.points);v.items.push(...g.items)}
  groups=[...merged.values()].map(g=>({...g,point:mapGroupCenter(g.points)}));
 }
 return groups;
}

const MAP_COUNTRY_ZOOM=5;
const MAP_COUNTRY_LV={id:'LV',name:'Latvija',center:[56.70519,26.43821],diameter:1.655193};
const MAP_BALTIC_COUNTRIES={LV:MAP_COUNTRY_LV,EE:{id:'EE',name:'Igaunija',center:[58.76664,25.83558],diameter:1.850381},LT:{id:'LT',name:'Lietuva',center:[55.30192,24.26747],diameter:1.980652}};
let mapCountryData=null,mapCountryLoading=false,mapCountryFailedAt=0,mapCountryCache=new Map();
function mapEnsureCountries(){
 if(mapCountryData||mapCountryLoading||Date.now()-mapCountryFailedAt<30000)return;
 mapCountryLoading=true;
 fetch('./map-country-boundaries.json?v=1').then(r=>{if(!r.ok)throw Error('countries');return r.json()}).then(data=>{
  if(!Array.isArray(data.countries)||!data.countries.length)throw Error('countries');
  mapCountryData=data.countries;mapCountryCache.clear();visibleMapIndexes='';
  if(activeMap&&activeMap.getZoom()<=MAP_COUNTRY_ZOOM)updateMapMarkers()
 }).catch(()=>{mapCountryFailedAt=Date.now()}).finally(()=>{mapCountryLoading=false})
}
function mapCountryRingContains(x,y,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside}
 return inside
}
function mapCountryForProduct(p,point){
 const [lat,lng]=point,code=p.countryCode||(p.testOffer?'LV':null);
 if(code){if(MAP_BALTIC_COUNTRIES[code])return MAP_BALTIC_COUNTRIES[code];const known=mapCountryData?.find(c=>c.id===code);if(known)return known}
 if(!mapCountryData)return null
 const key=point.join(',');if(mapCountryCache.has(key))return mapCountryCache.get(key);
 let found=null;
 for(const country of mapCountryData){if(country.polys.some(poly=>{const b=poly.bbox;return lng>=b[0]&&lng<=b[2]&&lat>=b[1]&&lat<=b[3]&&mapCountryRingContains(lng,lat,poly.rings[0])&&!poly.rings.slice(1).some(r=>mapCountryRingContains(lng,lat,r))})){found=MAP_BALTIC_COUNTRIES[country.id]||country;break}}
 if(mapCountryCache.size>=6000)mapCountryCache.delete(mapCountryCache.keys().next().value);mapCountryCache.set(key,found);return found
}
function mapWorldSummaryEligible(){
 return page===0&&detail<0&&publicSeller===null&&!nearbyHasFilter()&&activeMapMode===0&&!!activeMap&&activeMap.getZoom()<=MAP_COUNTRY_ZOOM;
}
function mapWorldSummaryMode(){
 // A minimised search panel can leave nearbyFlowActive true. It must not disable the national summary.
 return mapWorldSummaryEligible()&&!nearbyPanel;
}
let mapWorldSummaryState=null;
function mapWorldSummaryKey(){return JSON.stringify([cloudUser?.id||null,cloudAuthGeneration,!!testOffersEnabled])}
function mapWorldSummaryRows(){
 const state=mapWorldSummaryState;
 return state?.key===mapWorldSummaryKey()&&Array.isArray(state.rows)?state.rows:null;
}
function mapWorldSummaryPaintStatus(){
 const el=$('marketFetchStatus');if(!el||!mapWorldSummaryEligible())return;
 const state=mapWorldSummaryState?.key===mapWorldSummaryKey()?mapWorldSummaryState:null;
 const message=Array.isArray(state?.rows)?(state.error?'Valstu kopsavilkums vēl nav atjaunots.':''):(state?.error?'Neizdevās ielādēt valstu kopsavilkumu. Mēģināsim vēlreiz.':'Ielādē valstu kopsavilkumu…');
 el.textContent=message;el.dataset.worldSummary='1';
}
function mapWorldSummaryRequest(){
 if(!cloudReady||!cloudClient||navigator.onLine===false)return Promise.resolve(mapWorldSummaryRows());
 const key=mapWorldSummaryKey(),demo=!!testOffersEnabled;
 if(mapWorldSummaryState?.key!==key)mapWorldSummaryState={key,rows:null,time:0,error:false,failedAt:0,promise:null};
 const state=mapWorldSummaryState;
 if(state.promise)return state.promise;
 if(Array.isArray(state.rows)&&Date.now()-state.time<MARKET_CACHE_MS)return Promise.resolve(state.rows);
 if(state.error&&Date.now()-state.failedAt<15000)return Promise.resolve(state.rows);
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
 state.promise=(async()=>{
  try{
   const {data,error}=await cloudClient.rpc('laukur_world_summary',{p_include_demo:demo}).abortSignal(controller.signal);
   if(error||!Array.isArray(data)||data.some(r=>!r||!Number.isFinite(Number(r.pickup_count))||!Number.isFinite(Number(r.product_count))||[r.south,r.west,r.north,r.east].some(v=>v==null||!Number.isFinite(Number(v)))))throw error||Error('world summary');
   if(mapWorldSummaryState!==state||mapWorldSummaryKey()!==key)return null;
   state.rows=data;state.time=Date.now();state.error=false;return data;
  }catch(e){
   if(mapWorldSummaryState!==state||mapWorldSummaryKey()!==key)return null;
   state.error=true;state.failedAt=Date.now();
   setTimeout(()=>{if(mapWorldSummaryState===state&&mapWorldSummaryKey()===key&&mapWorldSummaryEligible())mapWorldSummaryRequest()},15100);
   return state.rows;
  }finally{
   clearTimeout(timeout);state.promise=null;
   if(mapWorldSummaryState===state&&mapWorldSummaryKey()===key&&mapWorldSummaryEligible()){
    visibleMapIndexes='';mapWorldSummaryPaintStatus();updateMapMarkers();
   }
  }
 })();
 return state.promise;
}
function mapWorldSummaryGroups(rows,map){
 const size=map.getSize();
 return rows.map(r=>{
  const coords=[r.south,r.west,r.north,r.east].map(Number),pickupCount=Number(r.pickup_count),productCount=Number(r.product_count);
  if(!coords.every(Number.isFinite)||coords[0]>coords[2]||coords[1]>coords[3]||pickupCount<10||!Number.isFinite(productCount))return null;
  const [south,west,north,east]=coords,country=MAP_BALTIC_COUNTRIES[r.country_code]||mapCountryData?.find(c=>c.id===r.country_code)||null;
  const points=[[south,west],[north,east]],point=country?.center||[(south+north)/2,(west+east)/2],q=map.latLngToContainerPoint(point);
  return {country,points,point,items:[],pickupCount,productCount,compact:true,national:true,completeSummary:true,buffered:q.x<0||q.x>size.x||q.y<0||q.y>size.y};
 }).filter(Boolean)
}
function mapCountryGroups(items,map,zoom){
 mapEnsureCountries();
 if(mapWorldSummaryEligible()){const rows=mapWorldSummaryRows();return rows?mapWorldSummaryGroups(rows,map):[]}
 const byCountry=new Map(),size=map.getSize();
 for(const p of items){const point=productCoords(p);if(!point)continue;const country=mapCountryForProduct(p,point),key=country?.id||'region:'+Math.floor(point[0]/3)+':'+Math.floor(point[1]/3);
  if(!byCountry.has(key))byCountry.set(key,{country,points:[],items:[]});const g=byCountry.get(key);g.items.push(p);g.points.push(point)}
 return [...byCountry.values()].map(g=>{const point=g.country?.center||mapGroupCenter(g.points),q=map.latLngToContainerPoint(point);
  return {...g,point,compact:true,national:true,buffered:q.x<0||q.x>size.x||q.y<0||q.y>size.y}
 })
}
function mapCountryMarkerStyle(g,zoom,partial=false){
 const count=mapPickupCount(g),label=String(count)+(partial?'+':''),wanted=count<10?30:count<100?36:44;
 // Diameter is measured inside the simplified national polygon at world zoom 0.
 const maxInside=g.country?g.country.diameter*Math.pow(2,zoom):12,diameter=Math.max(1,Math.min(wanted,Math.floor(maxInside)));
 const font=Math.min(13,Math.floor(diameter*.8/(Math.max(1,label.length)*.6)),Math.floor(diameter*.65));
 return {diameter,label:font>=7?label:'',font:Math.max(7,font),hit:Math.max(24,diameter)}
}

function clusterMapItems(items,map,zoom=map.getZoom(),sparse=false){
 const locations=groupMapItems(items);
 // At continental scale, group by country rather than by individual screen distance.
 if(zoom<=MAP_COUNTRY_ZOOM)return mapCountryGroups(items,map,zoom);
 if(zoom>=MAP_DETAIL_CLUSTER_ZOOM&&!sparse)return clusterDetailedMapItems(locations,map,zoom);
 const grid=new Map(),parent=locations.map((_,i)=>i),pixels=locations.map(g=>map.project(g.point,zoom));
 const [thresholdX,thresholdY]=[44,30];
 const ranges=locations.map(g=>[g.point[0],g.point[1],g.point[0],g.point[1]]);
 const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};
 const unite=(a,b)=>{
  a=root(a);b=root(b);if(a===b)return;
  const x=ranges[a],y=ranges[b],merged=[Math.min(x[0],y[0]),Math.min(x[1],y[1]),Math.max(x[2],y[2]),Math.max(x[3],y[3])];
  // Prevent a chain of nearby screen markers from merging distant towns.
  if(map.distance([merged[0],merged[1]],[merged[2],merged[3]])>MAP_CLUSTER_MAX_SPAN)return;
  parent[b]=a;ranges[a]=merged;
 };
 for(let i=0;i<locations.length;i++){
  const p=pixels[i],x=Math.floor(p.x/thresholdX),y=Math.floor(p.y/thresholdY);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
   for(const j of grid.get((x+dx)+':'+(y+dy))||[]){
    if(root(i)!==root(j)&&Math.abs(p.x-pixels[j].x)<thresholdX&&Math.abs(p.y-pixels[j].y)<thresholdY)unite(i,j);
   }
  }
  const key=x+':'+y;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(i);
 }
 const clusters=new Map();
 for(let i=0;i<locations.length;i++){
  const key=root(i),g=locations[i];if(!clusters.has(key))clusters.set(key,{points:[],items:[]});
  const cluster=clusters.get(key);cluster.points.push(g.point);cluster.items.push(...g.items);
 }
 return [...clusters.values()].map(g=>({...g,point:[g.points.reduce((n,p)=>n+p[0],0)/g.points.length,g.points.reduce((n,p)=>n+p[1],0)/g.points.length]}));
}
function openMapCluster(group,marker){
 if(!activeMap||!mapRequest)return;
 const zoom=activeMap.getZoom(),maxZoom=activeMap.getMaxZoom()||19;
 if(group.national&&zoom<=MAP_COUNTRY_ZOOM){const bounds=L.latLngBounds(group.points),target=activeMap.getBoundsZoom(bounds,false,L.point(64,64));activeMap.closePopup();activeMap.setView(bounds.getCenter(),Math.min(maxZoom,Math.max(MAP_COUNTRY_ZOOM+1,Math.min(zoom+3,target))),{animate:true});return}
 if(group.points.length>1&&zoom<maxZoom){
  if(clusterMapItems(group.items,activeMap,maxZoom).length>1){
   const bounds=L.latLngBounds(group.points),target=activeMap.getBoundsZoom(bounds,false,L.point(64,64));
   activeMap.closePopup();activeMap.setView(bounds.getCenter(),Math.min(maxZoom,Math.max(zoom+1,Math.min(zoom+3,target))),{animate:true});return;
  }
 }
 if(mapRequest.mode===0)openNearbyOffers(group.items.map(p=>p.i));
 else if(routeSelectionMap()){routePickupPopupContext={point:group.point,points:group.points,keys:new Set(group.items.map(p=>String(p.cloudId||p.testId||p.i)))};activeMap.openPopup(mapMarkerPopup(group),group.point,{maxHeight:280})}else{marker.bindPopup(mapMarkerPopup(group),{maxHeight:260});marker.openPopup()}
}

/* A wide map keeps a small, geographically distributed set of product cards in
   the foreground. All other offers retain a clickable compact marker. */
// Use the geographic viewport, not a phone-specific screen size, for regional simplification.
function mapSparseView(map,zoom){
 if(zoom<=8)return true;
 const b=map.getBounds(),c=map.getCenter();
 const width=map.distance([c.lat,b.getWest()],[c.lat,b.getEast()]),height=map.distance([b.getSouth(),c.lng],[b.getNorth(),c.lng]);
 return width>=220000||height>=155000;
}
// At a full-country view, omit individual pins and keep only larger clusters.
function mapNationalView(map,zoom){
 if(zoom<=7)return true;
 const b=map.getBounds(),c=map.getCenter();
 // A tall viewport alone is not a full-country view. Keep the regional overview
 // while there is still useful geographic detail horizontally.
 const width=map.distance([c.lat,b.getWest()],[c.lat,b.getEast()]),height=map.distance([b.getSouth(),c.lng],[b.getNorth(),c.lng]);
 return width>=400000&&height>=200000;
}
// The Baltic/continental overview is deliberately quieter than a single-country view.
function mapWideMinimum(map,zoom){
 if(zoom<=6)return 10;
 const b=map.getBounds(),c=map.getCenter(),width=map.distance([c.lat,b.getWest()],[c.lat,b.getEast()]),height=map.distance([b.getSouth(),c.lng],[b.getNorth(),c.lng]);
 return width>=450000&&height>=500000?10:8;
}
function mapSparseShapes(pt,selected){const pad=selected?3:0;return [{l:pt.x-38-pad,h:pt.x+38+pad,t:pt.y-27-pad,b:pt.y+pad}]}
function mapCompactSize(count,zoom){return count===1?22:count<10?(zoom<=7?24:28):count<100?30:36}
function routeSelectionMap(){return page===1&&mapRequest?.mode===1&&!!routeData&&!routePicking()}
function mapVisualGroups(items,map,zoom,dimensions=null){
 const wideMinimum=mapWideMinimum(map,zoom);
 if(zoom<=MAP_COUNTRY_ZOOM)return mapCountryGroups(items,map,zoom).filter(g=>routeSelectionMap()||mapPickupCount(g)>=wideMinimum);
 const size=map.getSize(),inside=(pt,pad=0)=>pt.x>=-pad&&pt.x<=size.x+pad&&pt.y>=-pad&&pt.y<=size.y+pad;
 const visible=items.filter(p=>{const c=productCoords(p);return c&&inside(map.latLngToContainerPoint(c))});
 const sparse=mapSparseView(map,zoom),base=clusterMapItems(visible,map,zoom,sparse),wide=sparse||zoom<MAP_DETAIL_CLUSTER_ZOOM;
 if(!base.length)return [];
 if(mapNationalView(map,zoom))return base.filter(g=>routeSelectionMap()||mapPickupCount(g)>=wideMinimum).map(g=>({...g,compact:true}));
 const singles=groupMapItems(visible).filter(g=>g.items.length===1||mapIsPickupBundle(g)).map(g=>({...g,points:[g.point]}));
 const dims=sparse?null:dimensions||mapPinDimensions(singles,map);
 const candidates=singles.map(g=>{const p=g.items[0],pt=map.latLngToContainerPoint(g.point),shapes=sparse?mapSparseShapes(pt,mapGroupSelected(g)):mapMarkerShapes(g,pt,dims);return {p,g,pt,shapes,key:String(p.cloudId||p.testId||p.i),type:String(p.name||p.icon).toLocaleLowerCase('lv')}});
 // Keep detailed, already-separated pins as they are at local zoom.
 const primary=[],chosen=new Set(),types=new Set(),occupied=[];
 // On the regional overview, favour cards that would otherwise be hidden.
 // Do not turn a visible 7+ pickup cluster into an invisible smaller cluster.
 const clusterByItem=new Map();if(sparse&&!routeSelectionMap())for(const g of base)for(const p of g.items)clusterByItem.set(p,g);
 const canFeature=c=>{
  if(!sparse||routeSelectionMap()||mapGroupSelected(c.g))return true;
  const g=clusterByItem.get(c.p);if(!g||mapPickupCount(g)<7)return true;
  const card=new Set(c.g.items);
  return mapPickupCount({items:g.items.filter(p=>!chosen.has(p)&&!card.has(p))})>=7;
 };
 const add=c=>{primary.push({...c.g,primary:true,sparse});for(const p of c.g.items)chosen.add(p);for(const p of c.g.items)types.add(String(p.name||p.icon).toLocaleLowerCase('lv'));occupied.push(...c.shapes)};
 if(!wide){const existing=new Set(base.filter(g=>g.items.length===1||mapIsPickupBundle(g)).map(g=>g.items[0]));for(const c of candidates)if(existing.has(c.p))add(c)}
 const available=candidates.filter(c=>c.shapes.every(s=>s.l>=4&&s.h<=size.x-4&&s.t>=4&&s.b<=size.y-4));
 const span=Math.max(1,Math.hypot(size.x,size.y));
 while(primary.length<(sparse?6:10)){
  let best=null,score=-Infinity;
  for(const c of available){
   if(chosen.has(c.p)||!canFeature(c)||c.shapes.some(s=>occupied.some(q=>mapShapesOverlap(s,q))))continue;
   const distance=primary.length?Math.min(...primary.map(g=>{const p=map.latLngToContainerPoint(g.point);return Math.hypot(p.x-c.pt.x,p.y-c.pt.y)})):span-Math.hypot(c.pt.x-size.x/2,c.pt.y-size.y/2);
   const v=(mapGroupSelected(c.g)?4:0)+(!types.has(c.type)?.55:0)+(c.g.items.length>1?.25:0)+distance/span;
   if(v>score||(v===score&&(!best||c.key<best.key))){best=c;score=v}
  }
  if(!best)break;add(best);
 }
 if(!primary.length&&candidates.length){const eligible=candidates.filter(canFeature);if(eligible.length){const c=eligible.reduce((a,b)=>Math.hypot(a.pt.x-size.x/2,a.pt.y-size.y/2)<=Math.hypot(b.pt.x-size.x/2,b.pt.y-size.y/2)?a:b);add(c)}}
 const remaining=[];
 for(const g of base){
  const rest=g.items.filter(p=>!chosen.has(p));if(!rest.length||(sparse&&mapPickupCount({items:rest})<7&&!routeSelectionMap()))continue;
  const points=[...new Map(rest.map(p=>{const pt=productCoords(p);return [pt.join(','),pt]})).values()];
  remaining.push({...g,items:rest,points,point:mapGroupCenter(points),compact:true});
 }
 // Try small pixel offsets only when needed to keep the clickable count clear
 // of a foreground product or another count; data coordinates stay unchanged.
 remaining.sort((a,b)=>mapPickupCount(b)-mapPickupCount(a));
 for(const g of remaining){
  const pt=map.latLngToContainerPoint(g.point),r=mapCompactSize(mapPickupCount(g),zoom)/2;
  const offsets=[[0,0],[0,14],[12,12],[-12,12],[18,0],[-18,0],[0,24],[18,20],[-18,20],[0,-18]];
  let best=offsets[0],bestScore=Infinity;
  for(const [dx,dy] of offsets){
   const x=pt.x+dx,y=pt.y+dy,s={x,y,r,l:x-r,h:x+r,t:y-r,b:y+r};
   const overlap=occupied.filter(q=>mapShapesOverlap(s,q)).length;
   const off=inside({x,y},-r)?0:20;
   const value=overlap*50+off+Math.hypot(dx,dy)/50;
   if(value<bestScore){bestScore=value;best=[dx,dy]}
  }
  g.offset=best;const x=pt.x+best[0],y=pt.y+best[1];occupied.push({x,y,r,l:x-r,h:x+r,t:y-r,b:y+r});
 }
 return [...remaining,...primary];
}
// Pre-render a small reserve of compact markers outside the visible viewport.
function mapBufferedGroups(items,map,zoom,dimensions=null){
 const wideMinimum=mapWideMinimum(map,zoom);
 if(zoom<=MAP_COUNTRY_ZOOM)return mapCountryGroups(items,map,zoom).filter(g=>routeSelectionMap()||mapPickupCount(g)>=wideMinimum);
 const sparse=mapSparseView(map,zoom),national=mapNationalView(map,zoom),visible=mapVisualGroups(items,map,zoom,dimensions),size=map.getSize(),buckets=new Map();
 for(const p of items){
  const point=productCoords(p);if(!point)continue;const q=map.latLngToContainerPoint(point);
  if(q.x>=0&&q.x<=size.x&&q.y>=0&&q.y<=size.y)continue;
  if(q.x< -size.x*MARKET_PRELOAD_X||q.x>size.x*(1+MARKET_PRELOAD_X)||q.y< -size.y*MARKET_PRELOAD_Y||q.y>size.y*(1+MARKET_PRELOAD_Y))continue;
  // Keep each group's center outside the viewport. This avoids counting offscreen items in an on-screen bubble.
  const side=q.x<0?'left':q.x>size.x?'right':q.y<0?'top':'bottom';
  if(!buckets.has(side))buckets.set(side,[]);buckets.get(side).push(p)
 }
 const buffered=[];for(const outside of buckets.values())for(const g of clusterMapItems(outside,map,zoom,sparse))if(routeSelectionMap()||(national?mapPickupCount(g)>=wideMinimum:!sparse||mapPickupCount(g)>=7))buffered.push({...g,compact:true,buffered:true});
 return [...buffered,...visible];
}
function mapClusterOpacity(count,zoom,selected=false){
 if(selected||count<2)return 1;
 if(zoom<=8)return count<10?.45:.70;
 if(zoom===9)return count<10?.75:.85;
 return 1;
}
// Keep unchanged DOM markers through viewport updates instead of recreating the entire layer.
const mapRenderedMarkers=new WeakMap();
let markerSignatureRequest=null,markerSignatureProducts='';
// The seller's working map can hide product markers without changing search filters or reservations.
const mapOfferVisibilityMemory=new Map();
function mapOfferVisibilityKey(){return 'laukur-map-offers-v1:'+String(cloudUser?.id||'guest')}
function mapOffersVisible(){const key=mapOfferVisibilityKey();try{const raw=localStorage.getItem(key);if(raw!==null)return raw!=='off'}catch(e){}return mapOfferVisibilityMemory.get(key)!==false}
function mapSetOffersVisible(visible){
 const key=mapOfferVisibilityKey();mapOfferVisibilityMemory.set(key,!!visible);
 try{localStorage.setItem(key,visible?'on':'off')}catch(e){}
 visibleMapIndexes='';if(!visible)activeMap?.closePopup();updateMapMarkers();
}
function mapSettingsOffersHTML(){return '<label class="map-settings-toggle"><input type="checkbox" '+(mapOffersVisible()?'checked':'')+' onchange="mapSetOffersVisible(this.checked)"><span>Rādīt piedāvājumus kartē<small>Maršruta plānošanā un piedāvājumu sarakstā tie paliek pieejami.</small></span></label>'}
function updateMapMarkers(){
  if(!activeMap||!markerLayer||!mapRequest)return;
  if(mapRequest.mode===0&&!mapOffersVisible()){
    if(visibleMapIndexes!=='offers-hidden'){markerLayer.clearLayers();mapRenderedMarkers.delete(markerLayer);visibleMapIndexes='offers-hidden'}return;
  }
  if(markerSignatureRequest!==mapRequest){
    markerSignatureRequest=mapRequest;
    markerSignatureProducts=JSON.stringify(mapRequest.items.map(p=>[p.i,p.name,p.price,p.qty,p.icon,p.seller,p.sellerId,p.place,p.testOffer,productCoords(p)]));
  }
  const world=mapWorldSummaryEligible();if(world){mapWorldSummaryRequest();mapWorldSummaryPaintStatus()}else{const status=$('marketFetchStatus');if(status?.dataset.worldSummary==='1'){status.textContent='';delete status.dataset.worldSummary}}
  const zoom=activeMap.getZoom(),center=activeMap.getCenter(),size=activeMap.getSize(),key=zoom+'|'+(world?JSON.stringify(mapWorldSummaryRows()):'detail')+'|'+(marketTruncated?'partial':'full')+'|'+center.lat.toFixed(5)+','+center.lng.toFixed(5)+'|'+size.x+','+size.y+'|'+JSON.stringify([...cloudTrip.keys()].sort())+'|'+markerSignatureProducts;
  if(key===visibleMapIndexes)return;visibleMapIndexes=key;
  const previous=mapRenderedMarkers.get(markerLayer)||new Map(),next=new Map();
  for(const g of mapBufferedGroups(mapRequest.items,activeMap,zoom)){
    const first=g.items[0],single=g.items.length===1&&!g.national,bundle=mapIsPickupBundle(g),selected=mapGroupSelected(g),compact=!!g.compact;
    let icon,title;
    if(g.national){
      const partial=!g.completeSummary&&marketTruncated,spec=mapCountryMarkerStyle(g,zoom,partial),count=mapPickupCount(g),name=g.country?.name||'Reģions';
      title=name+' · '+mapPickupSummary(g,partial);
      const html='<div class="map-country-marker'+(selected&&routeSelectionMap()?' map-route-selected':'')+'" style="width:'+spec.diameter+'px;height:'+spec.diameter+'px;font-size:'+spec.font+'px;opacity:'+(spec.label?mapClusterOpacity(count,zoom,selected):Math.max(.7,mapClusterOpacity(count,zoom,selected)))+'">'+esc(spec.label)+'</div>';
      icon=L.divIcon({className:'laukur-pin laukur-country-pin',html,iconSize:[spec.hit,spec.hit],iconAnchor:[spec.hit/2,spec.hit/2],popupAnchor:[0,-spec.diameter/2]});
    }else if((single||bundle)&&!compact){
      const html=bundle?mapBundlePinHTML(g,selected):mapSinglePinHTML(first,selected);
      title=(bundle?demoSellerDisplay(first)+' · '+g.items.length+' produkti · 1 pietura':first.name)+' · '+first.place+(first.testOffer?' · TESTA PIEDĀVĀJUMS':'');
      icon=L.divIcon({className:'laukur-pin'+(g.sparse?' map-sparse-pin':''),html,iconSize:g.sparse?(bundle?[59,27]:[54,27]):bundle?[84,36]:[76,36],iconAnchor:g.sparse?(bundle?[29.5,27]:[27,27]):bundle?[42,36]:[38,36],popupAnchor:g.sparse?[0,-26]:[0,-35]});
    }else{
      const count=mapPickupCount(g),n=mapCompactSize(count,zoom),[dx,dy]=g.offset||[0,0];
      title=bundle?demoSellerDisplay(first)+' · '+mapPickupSummary(g):single?first.name+' · '+first.place+(first.testOffer?' · TESTA PIEDĀVĀJUMS':''):mapPickupSummary(g)+' · '+(g.points.length===1?first.place:'tuvumā')+(g.items.some(p=>p.testOffer)?' · ietver testa datus':'');
      const html='<div class="laukur-cluster-count map-compact-count'+(single?(g.buffered||routeSelectionMap()?' map-buffer-product':' map-compact-dot'):'')+(bundle?' pickup-compact-count':'')+(selected?' is-selected':'')+(selected&&routeSelectionMap()?' map-route-selected':'')+(g.items.some(p=>p.testOffer)?' test-map-cluster':'')+(zoom<=7&&count<10?' map-compact-faded':'')+'" style="--cluster-opacity:'+mapClusterOpacity(count,zoom,selected)+'">'+(single?(g.buffered||routeSelectionMap()?esc(first.icon||'🌱'):'<span></span>'):count)+'</div>';
      icon=L.divIcon({className:'laukur-pin laukur-cluster laukur-compact-pin',html,iconSize:[n,n],iconAnchor:[n/2-dx,n/2-dy],popupAnchor:[dx,dy-n/2]});
    }
    const markerKey=JSON.stringify([g.items.map(p=>String(p.cloudId||p.testId||p.i)).sort(),g.point,icon.options.className,icon.options.html,icon.options.iconAnchor,icon.options.iconSize,title,!!g.buffered,compact]);
    let marker=previous.get(markerKey);
    if(!marker){marker=L.marker(g.point,{icon,title,alt:title,keyboard:!g.buffered,riseOnHover:true,zIndexOffset:compact?0:1000}).addTo(markerLayer);
      marker.getElement()?.setAttribute('aria-label',title);marker.on('click',()=>{const group=marker.laukurGroup;return group.items.length===1&&!group.national?openMapProduct(group.items[0].i):openMapCluster(group,marker)})}
    marker.laukurGroup=g;next.set(markerKey,marker);
  }
  for(const [key,marker] of previous)if(!next.has(key))markerLayer.removeLayer(marker);
  mapRenderedMarkers.set(markerLayer,next);
}
// Shared subtle search-zone appearance. Non-interactive so map pins remain tappable.
const mapSearchZoneStyle={pane:'nearbyRadiusPane',color:'#28613d',opacity:.48,weight:1.5,dashArray:'6 5',fillColor:'#48965b',fillOpacity:.07,interactive:false};
let routeRadiusLayer=null,routeRadiusSource=null,routeRadiusValue=0,routeRadiusSources=[],routeRadiusPreview=false;
const routeRadiusOutlineCache=new WeakMap();
function mapSearchZonePane(){
 const pane=activeMap.getPane('nearbyRadiusPane')||activeMap.createPane('nearbyRadiusPane');pane.style.zIndex='350';pane.style.pointerEvents='none';
}
// Approximate a kilometre corridor using overlapping circles at regular intervals.
// Only the uncovered arcs are retained, so there are no internal circle outlines.
// Round sharp joins between exposed circle arcs without changing the route filter.
// Keep ordinary circular arc samples unchanged; replace sharp vertices with short quadratic fillets.
function roundRouteRadiusJoins(path,r){
 if(path.length<3)return path;
 const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const closed=gap(path[0],path[path.length-1])<=r*2e-5;
 const pts=closed?path.slice(0,-1):path,output=[],count=pts.length;
 for(let i=0;i<count;i++){
  const p=pts[i];
  if(!closed&&(i===0||i===count-1)){output.push(p);continue}
  const a=pts[(i+count-1)%count],b=pts[(i+1)%count],before=gap(a,p),after=gap(p,b);
  if(before<r*1e-7||after<r*1e-7){output.push(p);continue}
  const ux=(p[0]-a[0])/before,uy=(p[1]-a[1])/before,vx=(b[0]-p[0])/after,vy=(b[1]-p[1])/after;
  // Arc samples turn by at most 7.5 degrees. Only sharper transitions need a fillet.
  if(ux*vx+uy*vy>Math.cos(11*Math.PI/180)){output.push(p);continue}
  const cut=Math.min(r*.12,before*.46,after*.46);
  const start=[p[0]-ux*cut,p[1]-uy*cut],end=[p[0]+vx*cut,p[1]+vy*cut];
  for(let k=0;k<=6;k++){
   const t=k/6,s=1-t;output.push([s*s*start[0]+2*s*t*p[0]+t*t*end[0],s*s*start[1]+2*s*t*p[1]+t*t*end[1]]);
  }
 }
 if(closed&&output.length)output.push(output[0]);
 return output;
}
function routeRadiusOutline(line,r){
 if(!Array.isArray(line)||!line.length||!Number.isFinite(r)||r<=0)return [];
 const first=line[0],last=line[line.length-1],lat0=first[0],lng0=first[1];
 const sx=111.32*Math.max(.1,Math.cos((lat0+last[0])*Math.PI/360)),sy=111.32;
 const project=p=>[(p[1]-lng0)*sx,(p[0]-lat0)*sy],unproject=p=>[lat0+p[1]/sy,lng0+p[0]/sx];
 const pts=line.filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])).map(project);
 if(!pts.length)return [];
 const step=r*.75,eps=r*1e-7,centres=[pts[0]],dedup=new Set();
 const unique=p=>Math.round(p[0]/eps)+','+Math.round(p[1]/eps);
 dedup.add(unique(pts[0]));
 const add=p=>{const key=unique(p);if(!dedup.has(key)){dedup.add(key);centres.push(p)}};
 let remaining=step;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<=eps)continue;
  let at=remaining;
  while(at<=d){add([a[0]+dx*at/d,a[1]+dy*at/d]);if(centres.length>10000)return [];at+=step}
  remaining=at-d;
 }
 add(pts[pts.length-1]);
 // Grid lookup limits overlap checks to neighbouring circles.
 const cell=2*r,grid=new Map(),cellKey=(x,y)=>x+','+y;
 for(let i=0;i<centres.length;i++){
  const p=centres[i],key=cellKey(Math.floor(p[0]/cell),Math.floor(p[1]/cell));
  if(!grid.has(key))grid.set(key,[]);grid.get(key).push(i);
 }
 const tau=2*Math.PI,arcs=[];
 function arc(p,start,end){
  if(end-start<1e-7)return;
  const n=Math.max(2,Math.ceil((end-start)/(Math.PI/24))),points=[];
  for(let k=0;k<=n;k++){const a=start+(end-start)*k/n;points.push([p[0]+r*Math.cos(a),p[1]+r*Math.sin(a)])}
  arcs.push(points);
 }
 for(let i=0;i<centres.length;i++){
  const p=centres[i],cx=Math.floor(p[0]/cell),cy=Math.floor(p[1]/cell),covered=[];
  let duplicate=false;
  for(let x=cx-1;x<=cx+1;x++)for(let y=cy-1;y<=cy+1;y++)for(const j of grid.get(cellKey(x,y))||[]){
   if(j===i)continue;
   const q=centres[j],dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);
   if(d<eps){if(j<i)duplicate=true;continue}
   if(d>=2*r)continue;
   const mid=(Math.atan2(dy,dx)+tau)%tau,half=Math.acos(Math.min(1,d/(2*r))),a=mid-half,b=mid+half;
   if(a<0){covered.push([0,b],[a+tau,tau])}else if(b>tau){covered.push([a,tau],[0,b-tau])}else covered.push([a,b]);
  }
  if(duplicate)continue;
  covered.sort((a,b)=>a[0]-b[0]);let end=0;
  for(const [a,b] of covered){if(a>end)arc(p,end,a);end=Math.max(end,b)}
  if(end<tau)arc(p,end,tau);
 }
 // Join adjacent boundary arcs into clean continuous outlines; dashed lines don't restart at each circle.
 const snap=r*1e-5,ends=new Map(),used=new Set();
 const bucket=p=>[Math.floor(p[0]/snap),Math.floor(p[1]/snap)];
 for(let i=0;i<arcs.length;i++){
  const [x,y]=bucket(arcs[i][0]),key=cellKey(x,y);if(!ends.has(key))ends.set(key,[]);ends.get(key).push(i);
 }
 const lines=[];
 for(let i=0;i<arcs.length;i++){
  if(used.has(i))continue;
  const path=arcs[i].slice();used.add(i);
  while(true){
   const p=path[path.length-1],[x,y]=bucket(p);let next=-1,best=snap*2;
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const j of ends.get(cellKey(x+dx,y+dy))||[]){
    if(used.has(j))continue;const q=arcs[j][0],dist=Math.hypot(p[0]-q[0],p[1]-q[1]);if(dist<best){best=dist;next=j}
   }
   if(next<0)break;used.add(next);path.push(...arcs[next].slice(1));
  }
  lines.push(roundRouteRadiusJoins(path,r).map(unproject));
 }
 return lines;
}
function drawRouteRadius(){
 if(!activeMap||activeMapMode!==1)return;
 // In comparison show all search corridors; after selection show the chosen base route only.
 // Product distance is measured against that base route, even after adding pickup stops.
 const source=mapRequest?.route&&!routeDirectPickupMatches()?routeData:null,km=Number(radius);
 const picking=routePicking(),options=source&&picking?(mapRequest.alternatives||[]):[];
 const sources=source?[...options.filter(option=>option!==source),source]:[];
 if(source===routeRadiusSource&&km===routeRadiusValue&&picking===routeRadiusPreview&&sources.length===routeRadiusSources.length&&sources.every((option,i)=>option===routeRadiusSources[i]))return;
 if(routeRadiusLayer){routeRadiusLayer.remove();routeRadiusLayer=null}
 routeRadiusSource=source;routeRadiusValue=km;routeRadiusSources=sources;routeRadiusPreview=picking;
 if(!source?.line||!Number.isFinite(km)||km<=0)return;
 mapSearchZonePane();
 const layers=[];
 for(const option of sources){
  if(!option?.line)continue;
  let cache=routeRadiusOutlineCache.get(option);if(!cache){cache=new Map();routeRadiusOutlineCache.set(option,cache)}
  if(!cache.has(km))cache.set(km,routeRadiusOutline(option.line,km));
  const outline=cache.get(km);if(!outline.length)continue;
  const chosen=option===source;
  const previewStyle=picking?(chosen?{color:mapIsDark()?'#9bd8aa':'#28613d',opacity:mapIsDark()?.9:.72,weight:1.8}:{color:mapIsDark()?'#a1afc0':'#76899a',opacity:mapIsDark()?.65:.5,weight:1.5}):{};
  layers.push(L.polyline(outline,{...mapZonePalette(),fill:false,weight:1.5,smoothFactor:.25,lineJoin:'round',lineCap:'round',...previewStyle}));
 }
 if(layers.length)routeRadiusLayer=L.featureGroup(layers).addTo(activeMap);
}
function drawNearbyRadius(){
 if(!activeMap||activeMapMode!==0)return;
 const center=nearbyScope==='near'?mapUserPoint:nearbyScope==='city'&&nearbyCity?nearbyCityCenter():null;
 const radius=nearbyScope==='near'?nearbyRadius:nearbyCityRadius;
 if(!center||!Number.isFinite(radius)||radius<=0){if(nearbyRadiusLayer){nearbyRadiusLayer.remove();nearbyRadiusLayer=null}return}
 if(nearbyRadiusLayer){nearbyRadiusLayer.setStyle(mapZonePalette());nearbyRadiusLayer.setLatLng(center);nearbyRadiusLayer.setRadius(radius*1000);return}
 mapSearchZonePane();
 nearbyRadiusLayer=L.circle(center,{...mapZonePalette(),radius:radius*1000}).addTo(activeMap);
}
function drawMapUser(){
  if(mapRequest?.route?.savedTrip){if(nearbyRadiusLayer){nearbyRadiusLayer.remove();nearbyRadiusLayer=null}if(mapUserMarker){mapUserMarker.remove();mapUserMarker=null}activeDrivePaint();return}
  activeDriveClearLayers();drawNearbyRadius();
  if(!activeMap||activeMapMode!==0||!mapUserPoint)return;
  if(mapUserMarker)mapUserMarker.setLatLng(mapUserPoint);
  else mapUserMarker=L.circleMarker(mapUserPoint,{radius:8,color:'white',weight:3,fillColor:'#287ad1',fillOpacity:1}).addTo(activeMap).bindTooltip('Tava atrašanās vieta');
}
function mapMotionReduced(){return typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches}
const GPS_FOCUS_DURATION=1.05;
function mapGPSFocus(map,point,zoom){
 if(!map)return;
 if(mapMotionReduced()||typeof map.flyTo!=='function'){map.setView(point,zoom,{animate:false});return}
 map.flyTo(point,zoom,{animate:true,duration:GPS_FOCUS_DURATION,easeLinearity:.25});
}
function focusMapAround(point,radiusKm,smooth=false){
 if(!activeMap||activeMapMode!==0||!point)return;
 const [lat,lng]=point,dy=radiusKm/111.2,dx=radiusKm/(111.2*Math.max(.1,Math.cos(lat*Math.PI/180)));
 const bounds=[[Math.max(-85,lat-dy),lng-dx],[Math.min(85,lat+dy),lng+dx]],options={padding:[16,24],maxZoom:13,animate:false};
 if(smooth&&!mapMotionReduced()&&typeof activeMap.flyToBounds==='function')activeMap.flyToBounds(bounds,{...options,animate:true,duration:GPS_FOCUS_DURATION,easeLinearity:.25});
 else activeMap.fitBounds(bounds,options);
}
function maybeInitialMapLocation(){
 if(mapInitialLocationRequested||page!==0||detail>=0||publicSeller!==null)return;
 mapInitialLocationRequested=true;locateOnMap(true);
}
function locateOnMap(automatic=false){
  if(mapLocating||page!==0)return;
  const status=$('mapStatus'),button=$('mapLocate');
  if(!navigator.geolocation){diagnosticLog('gps','locate','unavailable');mapLocationStatus=automatic?'':'Ierīce neatbalsta atrašanās vietu.';if(status)status.textContent=mapLocationStatus;if(nearbyFlowPanels.includes(nearbyPanel)&&nearbyScope==='near')render();return}
  mapLocating=true;mapLocationStatus=automatic?'':'Nosakām atrašanās vietu…';if(status)status.textContent=mapLocationStatus;if(button){button.disabled=true;button.setAttribute('aria-busy','true')}if(nearbyFlowPanels.includes(nearbyPanel)&&nearbyScope==='near')render();
  const finish=(message)=>{mapLocating=false;mapLocationStatus=message;if(page===0){const st=$('mapStatus'),b=$('mapLocate');if(st)st.textContent=message;if(b){b.disabled=false;b.removeAttribute('aria-busy')}if(detail<0&&publicSeller===null&&nearbyScope==='near')render()}};
  const failed=(error)=>{if(!automatic||nearbyScope==='near')diagnosticLog('gps','locate',diagnosticGpsCode(error));finish(automatic&&nearbyScope!=='near'?'':'Atrašanās vietu neizdevās noteikt. Pārbaudi pārlūka atļaujas.')};
  try{navigator.geolocation.getCurrentPosition(pos=>{
    const {latitude:lat,longitude:lng}=pos.coords;
    if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>85||Math.abs(lng)>180){failed();return}
    mapUserPoint=[lat,lng];nearbyApplyDefaultScope();applyLaukurTheme();
    if(page===0&&detail<0&&publicSeller===null&&activeMap&&activeMapMode===0){
      drawMapUser();
      if(nearbyScope==='near')focusMapAround(mapUserPoint,nearbyRadius,!automatic);
      else if(!automatic){if(nearbyScope!=='city')mapGPSFocus(activeMap,mapUserPoint,12)}
      else if(nearbyScope==='all'&&!mapInitialViewportChanged&&!nearbyProduct)focusMapAround(mapUserPoint,15);
    }
    if(automatic&&(!activeMap||activeMapMode!==0)&&!mapInitialViewportChanged)delete mapViewport[0];
    finish(automatic?'':'Atrašanās vieta parādīta ar zilu punktu.');
  },failed,{enableHighAccuracy:false,timeout:12000,maximumAge:60000})}catch(e){failed()}
}
function openMapProduct(i){
  if(page===0&&detail<0&&publicSeller===null){openNearbyOffers([i]);return}
  if(page===1&&routeData){activeMap?.closePopup();routeTogglePotential(i);return}
  openProduct(i);
}
function updateMapRoute(){
  if(!activeMap||!routeLayer||!mapRequest)return;drawRouteRadius();const route=mapRequest.route,alternatives=mapRequest.alternatives||[],picking=alternatives.length>1;
  if(drawnRoute===route&&!picking&&!routeLayer._laukurPicking)return;
  routeLayer.clearLayers();drawnRoute=route;routeLayer._laukurPicking=picking;if(!route)return;
  const dark=mapIsDark(),casing=dark?'#162438':'#fff',alternativeColor=dark?'#a1afc0':'#76899a',chosenColor=dark?'#6caaff':'#1769d2';
  if(picking)for(const [i,option] of alternatives.entries()){
   if(option===route)continue;
   L.polyline(option.line,{color:casing,weight:11,opacity:.85,interactive:false}).addTo(routeLayer);
   L.polyline(option.line,{color:alternativeColor,weight:7,opacity:.92,lineCap:'round',lineJoin:'round',bubblingMouseEvents:false}).addTo(routeLayer).on('click',()=>routeChooseAlternative(i));
   L.polyline(option.line,{color:alternativeColor,weight:18,opacity:0,bubblingMouseEvents:false}).addTo(routeLayer).on('click',()=>routeChooseAlternative(i));
  }
  L.polyline(route.line,{color:casing,weight:10,opacity:1,lineCap:'round',lineJoin:'round',interactive:false}).addTo(routeLayer);
  L.polyline(route.line,{color:chosenColor,weight:6,opacity:1,lineCap:'round',lineJoin:'round',interactive:false}).addTo(routeLayer);
  if(picking)for(const [i,option] of alternatives.entries()){
   const point=option.anchors?.[0];if(!point)continue;
   const icon=L.divIcon({className:'route-option-map-label-wrap',html:'<span class="route-option-map-label'+(option===route?' is-selected':'')+'">'+esc(routeTime(option.duration))+'</span>',iconSize:[78,30],iconAnchor:[39,15]});
   L.marker(point,{icon,title:routeOptionLabel(option),keyboard:true,zIndexOffset:200}).addTo(routeLayer).on('click',()=>routeChooseAlternative(i));
  }
  for(const [i,stop] of (route.directPickup&&!route.savedTrip?[]:(route.stops||[])).entries()){const visual=route.savedTrip?activeDriveStopVisual(route.tripId,stop):null;const icon=L.divIcon({className:'laukur-pin',html:visual?'<div class="stop-map-pin saved-stop-pin" style="background:'+visual.background+'">'+(visual.done?'✓':i+1)+'</div>':'<div class="stop-map-pin">'+(i+1)+'</div>',iconSize:[29,29],iconAnchor:[15,15]});const marker=L.marker(stop.point,{icon,title:'Pietura '+(i+1)+' · '+stop.seller+(visual?' · '+visual.label:''),zIndexOffset:1000,keyboard:true}).addTo(routeLayer);marker.bindPopup(()=>routeStopPopup(route,i))}
  for(const [point,type,label] of [[route.start,'start','A'],[route.end,'end','B']].filter(([,type])=>!(route.savedTrip&&route.directPickup&&type==='end'))){const icon=L.divIcon({className:'laukur-pin',html:'<div class="route-endpoint route-endpoint-'+type+'">'+label+'</div>',iconSize:[25,25],iconAnchor:[12,12]});L.marker(point,{icon,title:type==='start'?'Sākumpunkts':'Galamērķis',keyboard:true}).addTo(routeLayer)}
}
function mountMap(){
  const el=$('laukurMap');
  if(!el||!mapRequest){removeActiveMap();return}
  if(activeMap&&activeMapMode===mapRequest.mode&&activeMapElement){if(el!==activeMapElement)el.replaceWith(activeMapElement);activeMap.invalidateSize({pan:false});updateMapMarkers();updateMapRoute();drawMapUser();livePickupDraw();livePickupPoll();marketScheduleLoad();return}
  removeActiveMap();
  if(typeof L==='undefined'){el.innerHTML='<div class="map-error">Karti nevar ielādēt. Piedāvājumus vari apskatīt sarakstā.</div>';return}
  try{
    el.innerHTML='';activeMapElement=el;activeMapMode=mapRequest.mode;activeMap=L.map(el,{scrollWheelZoom:activeMapMode===0||activeMapMode===1,zoomControl:false,attributionControl:true,maxZoom:19,preferCanvas:true});
    const tile=L.tileLayer(mapTileUrl,{maxZoom:19,updateWhenIdle:false,updateInterval:150,keepBuffer:3,updateWhenZooming:true,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'});
    tile.on('tileerror',()=>{diagnosticLog('map','tiles',navigator.onLine===false?'network':'failed');const st=$('mapTileStatus');if(st)st.textContent='Daļa kartes fona nav ielādēta. Pārbaudi interneta savienojumu.'});tile.on('tileload',()=>{const st=$('mapTileStatus');if(st)st.textContent=''});tile.addTo(activeMap);
    routeLayer=L.layerGroup().addTo(activeMap);markerLayer=L.layerGroup().addTo(activeMap);livePickupLayer=L.layerGroup().addTo(activeMap);visibleMapIndexes='';const view=mapViewport[activeMapMode];
    if(view)activeMap.setView(view.center,view.zoom);else if(activeMapMode===0&&mapUserPoint&&nearbyScope!=='city')focusMapAround(mapUserPoint,nearbyScope==='near'?nearbyRadius:15);else fitMapOffers();
    activeMap.on('dragstart zoomstart',activeDriveManualCamera);let markerFrame=0;const mountedMap=activeMap;
    activeMap.on('zoomend moveend resize',()=>{if(!markerFrame)markerFrame=requestAnimationFrame(()=>{markerFrame=0;if(activeMap===mountedMap)updateMapMarkers()});marketScheduleLoad()});if(activeMapMode===0){el.addEventListener('pointerdown',()=>{mapInitialViewportChanged=true},{passive:true});el.addEventListener('wheel',()=>{mapInitialViewportChanged=true},{passive:true})}updateMapMarkers();updateMapRoute();drawMapUser();livePickupDraw();livePickupPoll();marketScheduleLoad();
  }catch(e){removeActiveMap();el.innerHTML='<div class="map-error">Karti neizdevās atvērt. Piedāvājumi pieejami sarakstā.</div>'}
}
function demoBasketRemove(i){
 const previous=db.cart;db.cart=previous.filter(x=>x.i!==i);
 try{save()}catch(e){db.cart=previous;demoReservationMessage='Neizdevās atjaunot maršruta plānu.'}render();
}
function cartView(){return cloudUser?cloudTripView():''}
// Latvijas pilsētas: Administratīvo teritoriju un apdzīvoto vietu likuma pielikums, redakcija 22.08.2026; https://likumi.lv/ta/id/315654
const LV_CITY_NAMES=["Ainaži","Aizkraukle","Aizpute","Aknīste","Aloja","Alūksne","Ape","Auce","Ādaži","Baldone","Baloži","Balvi","Bauska","Brocēni","Carnikava","Cesvaine","Cēsis","Dagda","Daugavpils","Dobele","Durbe","Grobiņa","Gulbene","Iecava","Ikšķile","Ilūkste","Jaunjelgava","Jelgava","Jēkabpils","Jūrmala","Kandava","Kārsava","Koknese","Krāslava","Kuldīga","Ķegums","Ķekava","Lielvārde","Liepāja","Līgatne","Limbaži","Līvāni","Lubāna","Ludza","Madona","Mārupe","Mazsalaca","Ogre","Olaine","Pāvilosta","Piltene","Pļaviņas","Preiļi","Priekule","Rēzekne","Rīga","Rūjiena","Sabile","Salacgrīva","Salaspils","Saldus","Saulkrasti","Seda","Sigulda","Skrunda","Smiltene","Staicele","Stende","Strenči","Subate","Talsi","Tukums","Valdemārpils","Valka","Valmiera","Vangaži","Varakļāni","Ventspils","Viesīte","Viļaka","Viļāni","Zilupe"];
// Approximate city centres, not administrative boundaries. Sources: existing routePlaces, https://geokeo.com/database/town/lv/ (pages 1–4), https://www.geonames.org/ and https://en.wikipedia.org/wiki/Carnikava.
const LV_CITY_CENTERS={"Ainaži":[57.86366,24.35865],"Aizkraukle":[56.60108,25.25425],"Aizpute":[56.72263,21.60674],"Aknīste":[56.16147,25.74835],"Aloja":[57.77016,24.87609],"Alūksne":[57.42055,27.05043],"Ape":[57.54045,26.69046],"Auce":[56.4653,22.89603],"Ādaži":[57.0708,24.3368],"Baldone":[56.74031,24.39398],"Baloži":[56.87562,24.11801],"Balvi":[57.13302,27.26502],"Bauska":[56.40829,24.18767],"Brocēni":[56.68453,22.56646],"Carnikava":[57.1333,24.2833],"Cesvaine":[56.96579,26.30898],"Cēsis":[57.3127,25.2749],"Dagda":[56.09488,27.53741],"Daugavpils":[55.8833,26.5333],"Dobele":[56.62575,23.27727],"Durbe":[56.58605,21.37266],"Grobiņa":[56.53686,21.1676],"Gulbene":[57.17597,26.75147],"Iecava":[56.59758,24.19874],"Ikšķile":[56.83751,24.49752],"Ilūkste":[55.97669,26.29766],"Jaunjelgava":[56.616,25.07973],"Jelgava":[56.6511,23.7214],"Jēkabpils":[56.49903,25.85735],"Jūrmala":[56.968,23.77],"Kandava":[57.04088,22.77421],"Kārsava":[56.78745,27.67338],"Koknese":[56.65,25.433],"Krāslava":[55.89521,27.16193],"Kuldīga":[56.9686,21.96068],"Ķegums":[56.74706,24.72495],"Ķekava":[56.82618,24.23365],"Lielvārde":[56.72066,24.80743],"Liepāja":[56.5047,21.0108],"Līgatne":[57.23314,25.03979],"Limbaži":[57.51466,24.71315],"Līvāni":[56.35319,26.17766],"Lubāna":[56.90412,26.71812],"Ludza":[56.54772,27.72421],"Madona":[56.85175,26.21848],"Mārupe":[56.9054,24.0511],"Mazsalaca":[57.86607,25.05111],"Ogre":[56.8162,24.614],"Olaine":[56.79059,23.9332],"Pāvilosta":[56.88887,21.18252],"Piltene":[57.22596,21.67277],"Pļaviņas":[56.6178,25.725],"Preiļi":[56.29374,26.72667],"Priekule":[56.44949,21.60069],"Rēzekne":[56.5103,27.3409],"Rīga":[56.9496,24.1052],"Rūjiena":[57.89735,25.32613],"Sabile":[57.0483,22.57109],"Salacgrīva":[57.75676,24.35704],"Salaspils":[56.86345,24.35452],"Saldus":[56.66593,22.49362],"Saulkrasti":[57.26339,24.41524],"Seda":[57.65029,25.75095],"Sigulda":[57.15406,24.85671],"Skrunda":[56.67684,22.01561],"Smiltene":[57.42432,25.90454],"Staicele":[57.83413,24.74767],"Stende":[57.14293,22.53366],"Strenči":[57.62783,25.68591],"Subate":[56.00552,25.90629],"Talsi":[57.24519,22.5903],"Tukums":[56.96698,23.15245],"Valdemārpils":[57.36931,22.58951],"Valka":[57.77291,26.01603],"Valmiera":[57.5387,25.4264],"Vangaži":[57.09222,24.54462],"Varakļāni":[56.61398,26.76155],"Ventspils":[57.3894,21.5606],"Viesīte":[56.34575,25.56571],"Viļaka":[57.18494,27.67416],"Viļāni":[56.55496,26.92886],"Zilupe":[56.38643,28.12147]};
// Local, explicitly fictional load-test fixtures. Never persisted as marketplace products.
// Demo offers are enabled on first visit in the beta; remember explicit opt-outs.
let testOffersEnabled=true;
try{testOffersEnabled=localStorage.getItem('laukur-map-test-offers-v1')!=='0'}catch(e){}
const testOfferCatalog=[
 ['Zemenes','🍓',5,'kg'],['Mellenes','🫐',7,'kg'],['Avenes','🫐',8,'kg'],['Ķirši','🍒',4,'kg'],
 ['Āboli','🍎',1.8,'kg'],['Bumbieri','🍐',2.2,'kg'],['Plūmes','🍑',3,'kg'],['Vīnogas','🍇',4.5,'kg'],
 ['Olas','🥚',.35,'gab.'],['Medus','🍯',8.5,'kg'],['Siers','🧀',11,'kg'],['Biezpiens','🧀',5,'kg'],
 ['Piens','🥛',1.4,'l'],['Sviests','🧈',9,'kg'],['Kartupeļi','🥔',.8,'kg'],['Burkāni','🥕',1.2,'kg'],
 ['Gurķi','🥒',2.5,'kg'],['Tomāti','🍅',3.5,'kg'],['Sīpoli','🧅',1.3,'kg'],['Ķiploki','🧄',6,'kg'],
 ['Kāposti','🥬',1,'kg'],['Paprika','🫑',3,'kg'],['Ķirbji','🎃',1.5,'kg'],['Gailenes','🍄',9,'kg'],
 ['Maize','🍞',3,'gab.'],['Forele','🐟',10,'kg'],['Zirņi','🫘',2.5,'kg'],['Auzu milti','🌾',2,'kg'],
 ['Dilles','🌿',.8,'saišķis'],['Ievārījums','🫙',4.5,'burka'],['Upenes','🫐',5,'kg'],['Vistas gaļa','🐔',7,'kg']
];
function createTestOffers(centres){
 const towns=Object.keys(centres),extra=['Jēkabpils','Rīga','Ogre','Rēzekne','Jelgava','Daugavpils','Valmiera','Cēsis','Liepāja','Ventspils','Jēkabpils','Ogre','Pļaviņas','Koknese','Aizkraukle','Jaunjelgava','Lielvārde','Ķegums','Rīga','Jēkabpils','Saldus','Talsi'];
 const locations=towns.slice();for(let i=0;locations.length<100;i++)locations.push(extra[i%extra.length]);for(let i=0;locations.length<300;i++)locations.push(towns[i%towns.length]);
 const counts=new Map();
 return locations.slice(0,300).map((city,i)=>{
  const [name,icon,base,unit]=testOfferCatalog[(i*7+Math.floor(i/32)*3)%testOfferCatalog.length],n=counts.get(city)||0;counts.set(city,n+1);
  const center=centres[city],angle=i*2.39996323,km=n?Math.min(.9,.25+n*.16):0;
  const lat=center[0]+Math.cos(angle)*km/111.2,lng=center[1]+Math.sin(angle)*km/(111.2*Math.cos(center[0]*Math.PI/180));
  return {testOffer:true,testId:'fixture-'+(i+1),name,icon,unit,price:Math.round(base*(.85+(i%7)*.055)*100)/100,qty:5+(i*17)%46,place:city,seller:'Testa piedāvājums',lat:Number(lat.toFixed(5)),lng:Number(lng.toFixed(5)),active:true};
 });
}
function ensureTestOffers(){if(cloudReady)cloudLoadMarket();}
function setTestOffers(enabled){
 const changed=testOffersEnabled!==Boolean(enabled);testOffersEnabled=Boolean(enabled);if(changed&&nearbyScope==='city'&&nearbyCity&&nearbyCityAuto)nearbyStartCityAuto();if(testOffersEnabled)ensureTestOffers();
 try{localStorage.setItem('laukur-map-test-offers-v1',testOffersEnabled?'1':'0')}catch(e){}
 if(!testOffersEnabled){
  for(const [key,s] of cloudTrip){if(db.products[s.i]?.testOffer&&!s.reservationId&&!cloudTripLocked(s))cloudTrip.delete(key)}
  if(nearbyProduct&&!nearbyBaseItems().some(p=>p.name===nearbyProduct))nearbyProduct='';
  nearbySelectedIndexes=nearbySelectedIndexes.filter(i=>!db.products[i]?.testOffer);
  if(detail>=0&&db.products[detail]?.testOffer)detail=-1;
  if(routeOfferDetailKey?.startsWith('fixture:'))routeResetOfferDetail();
 }
 if(page===1&&$('routeFullscreen'))refreshRouteResults();else render();cloudLoadMarket(false);
}
function testOfferSwitch(){
 return '<label class="map-settings-toggle"><input type="checkbox" '+(testOffersEnabled?'checked':'')+' onchange="setTestOffers(this.checked)"><span>Rādīt testa piedāvājumus<small>Latvijā, Lietuvā un Igaunijā · izdomāti piedāvājumi ar Stripe testa maksājumiem.</small></span></label>';
}
function guideTestQuantityPreview(p,route){
 if(route||!guideIsActive()||!laukurGuideSteps[laukurGuideIndex]?.fullProduct||(cloudUser&&stripeSandboxAllowed))return '';
 return '<div class="route-quantity-row"><label>Daudzums</label><div class="route-qty"><button type="button" disabled aria-label="Samazināt">−</button><output>1</output><button type="button" disabled aria-label="Palielināt">+</button></div></div><div class="route-total"><span>Kopā</span><strong>€'+Number(p.price).toFixed(2)+'</strong></div>';
}
function testOfferCard(p,route=false,tripFlow=false,foldTitle=false){
 const distance=route&&Number.isFinite(p.routeKm)?' · '+routeKm(p.routeKm)+' no maršruta':Number.isFinite(p.nearbyKm)?' · '+(p.nearbyKm<1?Math.round(p.nearbyKm*1000)+' m':p.nearbyKm.toFixed(1)+' km'):'';
 return '<article class="'+(route?'route-offer':'nearby-offer-item')+' test-offer-card" '+(route?'id="routeOffer'+p.i+'"':'')+'><div class="nearby-offer-head"><span class="nearby-offer-icon" aria-hidden="true">'+esc(p.icon)+'</span><div class="nearby-offer-title">'+nearbyFoldTitleHTML(p,foldTitle)+'<small class="test-offer-label">TESTA PIEDĀVĀJUMS</small><small class="pickup-location">📍 '+esc(p.place)+esc(distance)+'</small></div><div class="nearby-offer-price">€'+Number(p.price).toFixed(2)+'<small>/ '+esc(p.unit)+'</small></div></div><small>Pieejams atkārtoti · līdz '+p.qty+' '+esc(p.unit)+' katrā rezervācijā</small><p class="test-offer-note">Izdomāts piedāvājums. Saņemšanas vieta ir ilustratīva.</p>'+guideTestQuantityPreview(p,route)+(cloudUser?(stripeSandboxAllowed?cloudControls(p.i,true,tripFlow):'<p class="test-offer-note">Testa maksājumiem nepieciešams testa pircēja profils.</p>'):'<button type="button" class="wide" onclick="guestLoginPrompt(\'Pieraksties, lai rezervētu testa piedāvājumu.\')">Pierakstīties, lai rezervētu</button>')+'</article>';
}

function nearbyBaseItems(){return marketScopedProducts().filter(p=>offerVisible(p.i)&&(!p.cloud||cloudScheduleNow(p)))}
function nearbyDistanceFrom(point,center){
 if(!center||!point)return null;
 const rad=Math.PI/180,dLat=(point[0]-center[0])*rad,dLng=(point[1]-center[1])*rad;
 const a=Math.sin(dLat/2)**2+Math.cos(center[0]*rad)*Math.cos(point[0]*rad)*Math.sin(dLng/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,a))));
}
function nearbyDistance(p){return nearbyDistanceFrom(productCoords(p),mapUserPoint)}
function nearbyCityCenter(city=nearbyCity){return LV_CITY_CENTERS[city]||null}
function nearbyCityKm(p,city=nearbyCity){return nearbyDistanceFrom(productCoords(p),nearbyCityCenter(city))}
function nearbyCityMatchProduct(p,city){const km=nearbyCityKm(p,city);return nearbyCityMatches(p.place,city)||(km!==null&&km<=nearbyCityRadius)}
function nearbyFocusCity(){
 const center=nearbyCityCenter();if(page!==0||!activeMap||activeMapMode!==0||!center)return;
 const dy=nearbyCityRadius/111.2,dx=nearbyCityRadius/(111.2*Math.cos(center[0]*Math.PI/180));
 activeMap.fitBounds([[center[0]-dy,center[1]-dx],[center[0]+dy,center[1]+dx]],{padding:[24,36],maxZoom:13,animate:false});
}
// City baseline tiers from CSP 2026 population data (GIR01); unknown cities use 25 km.
const cityRadiusPopulationGroups={10:['Rīga'],15:['Daugavpils','Liepāja','Jelgava','Jūrmala'],20:['Jēkabpils','Ogre','Rēzekne','Valmiera','Ventspils'],30:['Jaunjelgava','Koknese','Pļaviņas','Vangaži','Brocēni','Ape','Smiltene','Sabile','Stende','Valdemārpils','Kandava']};
const CITY_RADIUS_STEPS=[3,5,10,15,20,25,30,50],CITY_AUTO_TARGET=20,CITY_AUTO_MAX=50;
function nearbyCityBaseline(city){for(const [km,names] of Object.entries(cityRadiusPopulationGroups))if(names.includes(city))return Number(km);return 25}
function nearbyStartCityAuto(city=nearbyCity){
 nearbyCityAuto=true;nearbyCityStartRadius=nearbyCityBaseline(city);nearbyCityRadius=nearbyCityStartRadius;nearbyCityAutoPhase=city?'initial':'idle';nearbyCityAutoRevision++;
}
function nearbySetCityRadius(value){
 if(value==='auto'){nearbyStartCityAuto();render();nearbyFocusCity();marketScheduleLoad();return}
 const n=Number(value);if(!CITY_RADIUS_STEPS.includes(n))return;nearbyCityAuto=false;nearbyCityAutoPhase='done';nearbyCityAutoRevision++;nearbyCityRadius=n;render();nearbyFocusCity();marketScheduleLoad()
}
function nearbyCityAdaptiveDecision(products,truncated,phase,start,current,center,includeDemo=false){
 // Count currently available offers with known pickup coordinates; include demo only when enabled.
 const distances=products.filter(p=>(p.testOffer===false||(includeDemo&&p.testOffer===true))&&p.active&&p.qty>0&&(!p.availableUntil||Date.parse(p.availableUntil)>Date.now())&&cloudScheduleNow(p)).map(p=>nearbyDistanceFrom(productCoords(p),center)).filter(km=>km!==null&&Number.isFinite(km)&&km<=CITY_AUTO_MAX).sort((a,b)=>a-b);
 const target=distances[CITY_AUTO_TARGET-1];
 if(phase==='initial'){
  if(target!==undefined&&target<=current||current>=CITY_AUTO_MAX||truncated)return {radius:current,phase:'done'};
  return {radius:CITY_AUTO_MAX,phase:'wide'};
 }
 if(phase==='wide'){
  // If the result was truncated, do not assume missing rows mean low supply.
  const radius=target===undefined||truncated?current:CITY_RADIUS_STEPS.find(km=>km>=start&&km>=target)??CITY_AUTO_MAX;
  return {radius,phase:'done'};
 }
 return {radius:current,phase:'done'};
}
function nearbyAdvanceCityAuto(data,scope){
 if(scope.kind!=='city'||scope.autoRevision!==nearbyCityAutoRevision||!nearbyCityAuto||!['initial','wide'].includes(nearbyCityAutoPhase))return false;
 const center=nearbyCityCenter();if(!center)return false;
 const previous=nearbyCityRadius,next=nearbyCityAdaptiveDecision(data.products,data.truncated,nearbyCityAutoPhase,nearbyCityStartRadius,previous,center,scope.demo===true);
 nearbyCityAutoPhase=next.phase;nearbyCityRadius=next.radius;return previous!==next.radius;
}
function nearbyItems(base=nearbyBaseItems(),forMap=false,ignoreProduct=false){
 const words=query.toLowerCase().split(/[,; ]+/).filter(Boolean);
 let items=base.filter(p=>ignoreProduct||routeCategoryMatches(p)&&(!words.length||words.some(w=>p.name.toLowerCase().includes(w))));
 if(!forMap&&nearbyScope==='all'&&!nearbyScopeChosen&&marketCurrent?.scope.kind==='viewport')items=items.filter(p=>marketPointIn(marketViewport(0),p));
 if(nearbyScope==='city'){if(nearbyCity)items=items.filter(p=>nearbyCityMatchProduct(p,nearbyCity));else if(!forMap)return []}
 if(nearbyScope==='near'){
  if(!mapUserPoint){if(!forMap)return []}
  else items=items.map(p=>({...p,nearbyKm:nearbyDistance(p)})).filter(p=>p.nearbyKm!==null&&p.nearbyKm<=nearbyRadius).sort((a,b)=>a.nearbyKm-b.nearbyKm);
 }
 return items;
}
let nearbyFlowActive=false;
const nearbyFlowPanels=['filters','offers','review','trip'];
function nearbyHasFilter(){return !!query.trim()||routeCategorySet.size>0||nearbyScope!=='all'}
function nearbyApplyDefaultScope(){if(nearbyScopeChosen||!nearbyFlowPanels.includes(nearbyPanel)||!mapUserPoint)return false;nearbyScope='near';nearbyScopeChosen=true;return true}
function nearbySetScope(scope){if(!['all','near','city'].includes(scope))return;nearbyOpenCategory='';nearbyScopeChosen=true;nearbyScope=scope;nearbyCityOpen=false;nearbyCityActive=-1;render();if(scope==='city'&&nearbyCity)nearbyFocusCity();else if(scope==='near'&&mapUserPoint)focusMapAround(mapUserPoint,nearbyRadius)}
function nearbyCityKey(s){return String(s||'').trim().normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('lv')}
function nearbyCityMatches(place,city){const key=nearbyCityKey(city);return !!key&&(nearbyCityKey(place)===key||String(place||'').split(/[,;()]/).some(part=>nearbyCityKey(part)===key))}
function nearbyCityNames(){return [...LV_CITY_NAMES].sort((a,b)=>a.localeCompare(b,'lv'))}
function nearbyCitySuggestions(query=nearbyCityQuery){
 const key=nearbyCityKey(query),names=nearbyCityNames();
 return (key?names.filter(name=>nearbyCityKey(name).startsWith(key)):names).slice(0,12);
}
function nearbyCitySuggestionHTML(){
 const choices=nearbyCitySuggestions();return choices.length?choices.map((city,i)=>'<button type="button" class="nearby-city-option" role="option" id="nearbyCityOption'+i+'" aria-selected="'+(i===nearbyCityActive)+'" data-city="'+esc(city)+'" onclick="nearbySetCity(this.dataset.city)">'+esc(city)+'</button>').join(''):'<p class="nearby-city-no-match" role="status">Nav atbilstošu pilsētu.</p>';
}
function nearbyPaintCitySuggestions(){
 const list=$('nearbyCitySuggestions'),input=$('nearbyCity'),note=$('nearbyCitySelected');
 if(!list||!input)return;
 list.hidden=!nearbyCityOpen;input.setAttribute('aria-expanded',String(nearbyCityOpen));list.innerHTML=nearbyCityOpen?nearbyCitySuggestionHTML():'';
 if(nearbyCityOpen&&nearbyCityActive>=0)input.setAttribute('aria-activedescendant','nearbyCityOption'+nearbyCityActive);else input.removeAttribute('aria-activedescendant');
 if(note){note.hidden=!nearbyCity||nearbyCityKey(nearbyCityQuery)===nearbyCityKey(nearbyCity);note.textContent=nearbyCity?'Atlasītā vieta: '+nearbyCity:''}
}
function nearbySearchCity(value){if(!value.trim()&&nearbyCity){nearbyClearCity();return}nearbyCityQuery=value;nearbyCityOpen=true;nearbyCityActive=-1;nearbyPaintCitySuggestions()}
function nearbyOpenCity(){nearbyCityOpen=true;nearbyCityActive=-1;nearbyPaintCitySuggestions()}
function nearbyCityKeys(event){
 if(event.key==='Escape'){nearbyCityOpen=false;nearbyCityActive=-1;nearbyPaintCitySuggestions();event.preventDefault();return}
 if(!['ArrowDown','ArrowUp','Enter'].includes(event.key))return;
 const choices=nearbyCitySuggestions();if(event.key==='Enter'){event.preventDefault();if(choices.length)nearbySetCity(choices[nearbyCityActive>=0?nearbyCityActive:0]);return}
 event.preventDefault();nearbyCityOpen=true;nearbyCityActive=choices.length?Math.max(0,Math.min(choices.length-1,nearbyCityActive+(event.key==='ArrowDown'?1:-1))):-1;nearbyPaintCitySuggestions();if(nearbyCityActive>=0)$('nearbyCityOption'+nearbyCityActive)?.scrollIntoView({block:'nearest'});
}
function nearbySetCity(value){nearbyOpenCategory='';const city=nearbyCityNames().find(name=>nearbyCityKey(name)===nearbyCityKey(value));if(!city)return;if(nearbyCity!==city)nearbyStartCityAuto(city);nearbyCity=city;nearbyCityQuery=city;nearbyCityOpen=false;nearbyCityActive=-1;render();nearbyFocusCity()}
function nearbyClearCity(){nearbyStartCityAuto('');nearbyCity='';nearbyCityQuery='';nearbyCityOpen=true;nearbyCityActive=-1;render();$('nearbyCity')?.focus()}
function nearbyCityInput(){
 return '<label for="nearbyCity">Pilsēta</label><div class="nearby-city-field"><input type="text" id="nearbyCity" role="combobox" aria-autocomplete="list" aria-controls="nearbyCitySuggestions" aria-expanded="'+nearbyCityOpen+'" '+(nearbyCityOpen&&nearbyCityActive>=0?'aria-activedescendant="nearbyCityOption'+nearbyCityActive+'" ':'')+'value="'+esc(nearbyCityQuery)+'" placeholder="Ieraksti pilsētas nosaukumu" autocomplete="off" autocorrect="off" spellcheck="false" onfocus="nearbyOpenCity()" oninput="nearbySearchCity(this.value)" onkeydown="nearbyCityKeys(event)"></div><div class="nearby-city-options" id="nearbyCitySuggestions" role="listbox" aria-label="Pilsētu ieteikumi" '+(nearbyCityOpen?'':'hidden')+'>'+(nearbyCityOpen?nearbyCitySuggestionHTML():'')+'</div><small id="nearbyCitySelected" '+(!nearbyCity||nearbyCityKey(nearbyCityQuery)===nearbyCityKey(nearbyCity)?'hidden':'')+'>'+ (nearbyCity?'Atlasītā vieta: '+esc(nearbyCity):'')+'</small>';
}
function nearbySetRadius(value){const n=Number(value);if(![5,20,50].includes(n))return;nearbyRadius=n;filterPreferenceSave();render();if(nearbyScope==='near')focusMapAround(mapUserPoint,n)}
function nearbyResetFilters(){nearbyScope='all';nearbyCity='';nearbyCityQuery='';nearbyCityOpen=false;nearbyCityActive=-1;nearbyStartCityAuto('');nearbyProduct='';query='';routeCategorySet.clear();routeCategoryProductFilters.clear();nearbyRadius=20}
function nearbyClearFilters(){mapInitialViewportChanged=true;nearbyScopeChosen=false;nearbyResetFilters();filterPreferenceSave();render();if(activeMap&&activeMapMode===0)activeMap.fitBounds([[55.6,20.8],[58.2,28.4]],{padding:[35,40]});marketScheduleLoad()}
function nearbyShowResults(){mapInitialViewportChanged=true;nearbyPanel='';render();if(nearbyScope==='city'&&nearbyCity)nearbyFocusCity();else if(nearbyScope==='near'&&mapUserPoint)focusMapAround(mapUserPoint,nearbyRadius);else fitMapOffers()}
function nearbyDemoPending(i){return null}
function nearbyDemoAmount(i){return Math.max(1,Math.min(Math.floor(available(i)),nearbyDemoQty.get(i)??1))}
function nearbyDemoChange(i,delta){if(cloudUser||nearbyDemoPending(i)||myPublication(db.products[i]))return;nearbyDemoQty.set(i,Math.max(1,Math.min(Math.floor(available(i)),nearbyDemoAmount(i)+delta)));nearbyDemoFeedback.delete(i);render()}
function nearbyDemoReserve(i){if(!cloudUser)guestLoginPrompt('Lai rezervētu produktu, pieraksties savā KlauKur kontā.')}
function nearbyDemoBookedRoute(i){
 if(cloudUser||!nearbyDemoPending(i))return;
 const point=productCoords(db.products[i]);
 if(!point){go(2);return}
 const same=routeData?.end&&nearbyDistanceFrom(routeData.end,point)<0.05;
 if(!same){to=point[0].toFixed(6)+', '+point[1].toFixed(6);clearRoute()}
 go(1);if(routeReady()&&!routeData)calculateRoute();else if(routeData)routeNavigateStep(4);
}
function nearbyDemoControls(i){
 const p=db.products[i];if(p?.testOffer)return '<p class="test-offer-note">Testa dati – rezervēšana nav pieejama.</p>';if(myPublication(p))return '<p class="profile-note">Tavs piedāvājums.</p>';
 const pending=null,n=nearbyDemoAmount(i),basket='';
 const direct='<button type="button" class="wide" onclick="nearbyDemoReserve('+i+')">Rezervēt</button>';
 return '<div class="route-quantity-row"><label>Daudzums</label><div class="route-qty"><button type="button" aria-label="Samazināt" onclick="nearbyDemoChange('+i+',-1)" '+(pending||n<=1?'disabled':'')+'>−</button><output>'+n+'</output><button type="button" aria-label="Palielināt" onclick="nearbyDemoChange('+i+',1)" '+(pending||n>=available(i)?'disabled':'')+'>+</button></div></div><div class="route-total"><span>Kopā</span><strong>€'+(n*p.price).toFixed(2)+'</strong></div>'+basket+direct+(nearbyDemoFeedback.has(i)?'<p class="reservation-feedback is-error" role="status">'+esc(nearbyDemoFeedback.get(i))+'</p>':'');
}
const nearbyExpandedTripCards=new Set(),nearbyExpandedOfferCards=new Set();
function openNearbyOffers(indexes){
 if(page!==0)return;
 nearbyExpandedTripCards.clear();nearbyExpandedOfferCards.clear();
 nearbySelectedIndexes=[...new Set(indexes)].filter(i=>Number.isInteger(i)&&offerVisible(i)&&(!db.products[i]?.cloud||cloudContextVisible(i)));
 activeMap?.closePopup();nearbyPanel='product';nearbyCityOpen=false;nearbyCityActive=-1;render();
}
function nearbyDemoToggleBasket(i){if(!cloudUser)guestLoginPrompt('Pieraksties, lai plānotu maršrutu.')}
function nearbyOfferActions(p,secondary=false){
 if(!cloudUser||!p.cloud||myPublication(p))return '';
 const i=p.i,selected=p.cloud?cloudTrip.has(p.cloudId):db.cart.some(o=>o.i===i),locked=p.cloud&&selected&&cloudTripLocked(cloudTrip.get(p.cloudId));
 const basket=(!p.cloud||precisePickup(p))?'<button type="button" class="'+(secondary?'wide nearby-reserve-secondary':'nearby-basket-primary')+'" aria-pressed="'+selected+'" onclick="'+(p.cloud?'cloudToggleTrip':'nearbyDemoToggleBasket')+'('+i+')" '+(p.cloud&&(cloudOrderAction||locked)?'disabled':'')+'>'+(locked?'✓ Rezervēts maršrutam':selected?'✓ Maršrutā · noņemt':'＋ Pievienot maršrutam')+'</button>':'';
 return basket?'<div class="nearby-offer-actions">'+basket+'</div>':'';
}
function nearbyRelatedOffers(p){
 const point=productCoords(p);if(!point)return [];
 const key=point.join(','),seller=sellerKey(p);
 return nearbyBaseItems().filter(q=>q.i!==p.i&&sellerKey(q)===seller&&productCoords(q)?.join(',')===key);
}
function nearbyRelatedIcons(p){
 const others=nearbyRelatedOffers(p);if(!others.length)return '';
 const visible=others.slice(0,5),remaining=others.length-visible.length;
 const items=visible.map(q=>'<button type="button" class="nearby-related-icon" onclick="openNearbyOffers(['+q.i+'])" title="'+esc(q.name)+'" aria-label="'+esc('Apskatīt '+q.name)+'">'+esc(q.icon||'🧺')+'</button>').join('');
 const more='<button type="button" class="nearby-related-more" onclick="openNearbyOffers(['+[p.i,...others.map(q=>q.i)].join(',')+'])" aria-label="Apskatīt visus produktus vienuviet">'+(remaining>0?'+'+remaining+' · ':'')+'Visi</button>';
 return '<div class="nearby-related"><small>Vēl vienuviet</small><div class="nearby-related-icons">'+items+more+'</div></div>';
}
function nearbySellerLine(p){
 const chat=myPublication(p)?'':'<button type="button" class="nearby-chat-icon" aria-label="Rakstīt pārdevējam" title="Rakstīt pārdevējam" onclick="'+(cloudUser&&p.cloud?'cloudChatProduct':'contactProduct')+'('+p.i+')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 21 11.5Z"/><path d="M8 11.5h9"/></svg></button>';
 return '<div class="nearby-seller-line">'+sellerProfileLink(p.i)+chat+'</div>';
}
function productDescriptionHTML(p,expanded=false){
 const description=String(p.description||'').trim();
 if(!description)return '';
 return expanded?'<div class="product-description"><b>Apraksts</b><p>'+esc(description)+'</p></div>':'<details class="product-description"><summary>Apraksts</summary><p>'+esc(description)+'</p></details>';
}
function nearbyFoldKey(p){return p.cloudId||'local:'+p.i}
function nearbyToggleOfferCard(i,focus=true){
 const p=db.products[i];if(!p||nearbyPanel!=='product'||!nearbySelectedIndexes.includes(i))return;
 const key=nearbyFoldKey({...p,i}),selected=!!(p.cloud&&cloudTrip.has(p.cloudId)),set=selected?nearbyExpandedTripCards:nearbyExpandedOfferCards;
 const opening=!set.has(key);if(opening)set.add(key);else set.delete(key);
 render();if(focus)$('nearbyTripToggle'+i)?.focus({preventScroll:true});
 if(opening)requestAnimationFrame(()=>nearbyCenterOpenedOffer(i));
}
// Scroll only the offers sheet, never the underlying map. Large cards prioritize their purchase controls.
function nearbyOfferScrollTarget(current,maxScroll,viewTop,viewHeight,cardTop,cardHeight,actionBottom=null){
 const padding=12,usable=Math.max(0,viewHeight-padding*2);
 let top=current+cardTop-viewTop+(cardHeight-viewHeight)/2;
 if(cardHeight>usable)top=Number.isFinite(actionBottom)?current+actionBottom-viewTop-viewHeight+padding:current+cardTop-viewTop-padding;
 return Math.max(0,Math.min(maxScroll,top));
}
function nearbyCenterOpenedOffer(i){
 if(page!==0||nearbyPanel!=='product'||!nearbySelectedIndexes.includes(i))return;
 const body=$('nearbySheetBody'),details=$('nearbyTripDetails'+i),toggle=$('nearbyTripToggle'+i);
 if(!body||!details||details.hidden||!body.contains(details)||toggle?.getAttribute('aria-expanded')!=='true')return;
 const card=details.closest('.nearby-trip-selected.is-open')||details,v=body.getBoundingClientRect(),r=card.getBoundingClientRect();
 if(!body.clientHeight||!r.height)return;
 const actions=[...details.querySelectorAll('.nearby-basket-primary:not(:disabled),.nearby-reserve-secondary:not(:disabled)')];
 const fallback=details.querySelector('button.wide:not(:disabled)'),bottom=actions.length?Math.max(...actions.map(a=>a.getBoundingClientRect().bottom)):fallback?fallback.getBoundingClientRect().bottom:null;
 const top=nearbyOfferScrollTarget(body.scrollTop,Math.max(0,body.scrollHeight-body.clientHeight),v.top,body.clientHeight,r.top,r.height,bottom),reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 if(Math.abs(top-body.scrollTop)>1)body.scrollTo({top,behavior:reduce?'auto':'smooth'});
}
function nearbyOfferFoldClick(event,i){
 if(event.defaultPrevented||event.button!==0||event.target?.closest?.('button,a,input,select,textarea,label,summary,[role="button"],[contenteditable]')||window.getSelection?.()?.toString())return;
 nearbyToggleOfferCard(i,false);
}
function nearbyFoldTitleHTML(p,fold){
 return fold?'<button type="button" class="nearby-fold-title" id="nearbyTripToggle'+p.i+'" aria-expanded="true" aria-controls="nearbyTripDetails'+p.i+'" onclick="nearbyToggleOfferCard('+p.i+')" aria-label="'+esc('Sakļaut '+p.name)+'"><b>'+esc(p.name)+'</b><span aria-hidden="true">⌃</span></button>':'<b>'+esc(p.name)+'</b>';
}
function nearbyUnselectedOfferCard(p,selected,grouped,tripFlow){
 const collapsed=!nearbyExpandedOfferCards.has(nearbyFoldKey(p)),id='nearbyTripDetails'+p.i;
 if(!collapsed)return '<div class="nearby-offer-fold-open" id="'+id+'" onclick="nearbyOfferFoldClick(event,'+p.i+')">'+nearbyOfferCard(p,selected,grouped,tripFlow,true)+'</div>';
 const meta=(p.testOffer?'Demo':'');
 return '<div class="nearby-trip-selected nearby-offer-unselected"><div class="nearby-trip-selected-row"><button type="button" class="nearby-trip-selected-toggle" id="nearbyTripToggle'+p.i+'" aria-expanded="false" aria-controls="'+id+'" onclick="nearbyToggleOfferCard('+p.i+')" aria-label="'+esc('Izvērst '+p.name)+'"><span class="nearby-trip-selected-icon" aria-hidden="true">'+esc(p.icon||'🧺')+'</span><span class="nearby-trip-selected-name"><b>'+esc(p.name)+'</b>'+(meta?'<small>'+esc(meta)+'</small>':'')+'</span><strong class="nearby-trip-selected-price">€'+Number(p.price).toFixed(2)+'<small>/ '+esc(p.unit)+'</small></strong><span class="nearby-trip-chevron" aria-hidden="true">⌄</span></button></div><div id="'+id+'" hidden></div></div>';
}
function nearbySelectedTripCard(p,selected,grouped,tripFlow){
 const trip=cloudTrip.get(p.cloudId),locked=cloudTripLocked(trip),order=cloudTripReservation(trip),active=order&&['pending','confirmed'].includes(order.status),open=nearbyExpandedTripCards.has(p.cloudId),n=active?Number(order.quantity):Number(trip.amount),price=active?Number(order.price_cents)/100:Number(p.price);
 const amount=Number.isFinite(n)&&Number.isFinite(price)?'€'+(n*price).toFixed(2):'—';
 const detailId='nearbyTripDetails'+p.i;
 const meta=esc(n)+' '+esc(active?order.unit||p.unit:p.unit)+(p.testOffer?' · Demo':'')+(active?' · '+esc(cloudStatusLabels[order.status]||'Rezervēts'):locked?' · Gaida statusu':'');
 const toggle='<button type="button" class="nearby-trip-selected-toggle" id="nearbyTripToggle'+p.i+'" aria-expanded="'+open+'" aria-controls="'+detailId+'" onclick="nearbyToggleOfferCard('+p.i+')"><span class="nearby-trip-selected-check" aria-hidden="true">✓</span><span class="nearby-trip-selected-icon" aria-hidden="true">'+esc(p.icon||'🧺')+'</span><span class="nearby-trip-selected-name"><b>'+esc(p.name)+'</b><small>'+meta+'</small></span><strong class="nearby-trip-selected-price">'+amount+'</strong><span class="nearby-trip-chevron" aria-hidden="true">'+(open?'⌃':'⌄')+'</span></button>';
 const remove=!locked&&!open?'<button type="button" class="nearby-trip-remove" aria-label="'+esc('Noņemt '+p.name+' no maršruta')+'" title="Noņemt no maršruta" onclick="cloudRemoveTrip('+p.i+')" '+(cloudOrderAction?'disabled':'')+'>×</button>':'';
 return '<div class="nearby-trip-selected'+(open?' is-open':'')+'"'+(open?' onclick="nearbyOfferFoldClick(event,'+p.i+')"':'')+'><div class="nearby-trip-selected-row">'+toggle+remove+'</div><div id="'+detailId+'" '+(open?'':'hidden')+'>'+(open?nearbyOfferCard(p,selected,grouped,tripFlow):'')+'</div></div>';
}
function nearbyOfferCard(p,selected=false,grouped=false,tripFlow=false,foldTitle=false){
 if(p.testOffer)return testOfferCard(p,false,tripFlow,foldTitle);
 const dist=p.nearbyKm===undefined?'':(' · '+(p.nearbyKm<1?Math.round(p.nearbyKm*1000)+' m':p.nearbyKm.toFixed(1)+' km')+(p.cloud?'':' (aptuveni)'));
 return '<article class="nearby-offer-item"><div class="nearby-offer-head">'+offerProductVisual(p)+'<div class="nearby-offer-title">'+nearbyFoldTitleHTML(p,foldTitle)+nearbySellerLine(p)+'<small class="pickup-location">📍 '+esc(p.place||'Vieta nav norādīta')+esc(dist)+'</small></div><div class="nearby-offer-price">€'+Number(p.price).toFixed(2)+'<small>/ '+esc(p.unit)+'</small></div></div><div class="nearby-offer-stock"><small>Pieejams: '+available(p.i)+' '+esc(p.unit)+'</small>'+'</div>'+productDescriptionHTML(p,selected)+(grouped?'':nearbyRelatedIcons(p))+(cloudUser&&p.cloud?cloudControls(p.i,true,tripFlow):nearbyDemoControls(p.i))+'</article>';
}
function nearbyFilterForm(options,items){
 const waiting=nearbyScope==='near'&&!mapUserPoint,chooseCity=nearbyScope==='city'&&!nearbyCity;
 const scopeButton=(value,label)=>'<button type="button" aria-pressed="'+(nearbyScope===value)+'" onclick="nearbySetScope(\''+value+'\')">'+label+'</button>';
 let h='<div class="nearby-search"><label>Kur meklēt?</label><div class="nearby-scope" role="group" aria-label="Meklēšanas vieta">'+scopeButton('near','Manā apkārtnē')+scopeButton('city','Pilsēta')+scopeButton('all','Visā Latvijā')+'</div>'+(nearbyScope==='all'&&!nearbyScopeChosen?'<small>Redzamās kartes zonas piedāvājumi. Izvēlies “Visā Latvijā”, lai meklētu plašāk.</small>':'');
 if(nearbyScope==='city'){h+=nearbyCityInput();if(nearbyCity)h+='<div class="nearby-city-radius"><label for="nearbyCityRadius">Apkārtne ap pilsētas centru</label><select id="nearbyCityRadius" onchange="nearbySetCityRadius(this.value)"><option value="auto" '+(nearbyCityAuto?'selected':'')+'>Automātiski · '+nearbyCityRadius+' km</option>'+CITY_RADIUS_STEPS.map(n=>'<option value="'+n+'" '+(!nearbyCityAuto&&n===nearbyCityRadius?'selected':'')+'>'+n+' km</option>').join('')+'</select></div><small class="nearby-distance-note">Pilsētas nosaukums vai atrašanās vieta izvēlētajā rādiusā (taisnā līnijā).</small>'}
 if(nearbyScope==='near')h+='<div class="nearby-distance-row"><div><label for="nearbyRadius">Rādiuss</label><select id="nearbyRadius" onchange="nearbySetRadius(this.value)">'+[5,20,50].map(n=>'<option value="'+n+'" '+(n===nearbyRadius?'selected':'')+'>'+n+' km</option>').join('')+'</select></div>'+locationFieldButton('nearbyLocate','locateOnMap()',mapLocating)+'</div><small class="nearby-distance-note">'+(waiting?(mapLocationStatus||'Lai atrastu tuvākos piedāvājumus, atļauj noteikt atrašanās vietu.'):'Attālums taisnā līnijā no tavas atrašanās vietas.')+'</small>';
 h+='<div class="route-filter-fields"><label>Produktu kategorijas</label>'+routeCategoryButtons(routeSameStopModel({ready:true},true))+'</div></div>';
 return h;
}
function mapIcon(name){
 const paths={pin:'<path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',route:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a4 4 0 0 0 0-8h-4a2 2 0 0 1 0-4h6"/>',list:'<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r=".7"/><circle cx="4" cy="12" r=".7"/><circle cx="4" cy="18" r=".7"/>',gear:'<path d="M10 2h4l.6 3.1a7.5 7.5 0 0 1 1.6.9l3-1 2 3.5-2.4 2.1a7.5 7.5 0 0 1 0 1.8l2.4 2.1-2 3.5-3-1a7.5 7.5 0 0 1-1.6.9L14 21h-4l-.6-3.1a7.5 7.5 0 0 1-1.6-.9l-3 1-2-3.5 2.4-2.1a7.5 7.5 0 0 1 0-1.8L2.8 8.5l2-3.5 3 1a7.5 7.5 0 0 1 1.6-.9Z"/><circle cx="12" cy="11.5" r="3"/>',filter:'<path d="M4 7h16M7 12h10M10 17h4"/><circle cx="8" cy="7" r="2" fill="white"/><circle cx="15" cy="12" r="2" fill="white"/>',locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',fit:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',basket:'<path d="M3 10h18l-2 10H5L3 10Zm4 0 4-6m6 6-4-6M9 13v4m6-4v4"/>',minimize:'<path d="M5 12h14"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>'};
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
}
function locationFieldButton(id,action,pending,disabled=false){
 const title=pending?'Nosakām atrašanās vietu…':'Noteikt atrašanās vietu atkārtoti';
 return '<button type="button" class="location-field-icon" id="'+id+'" onclick="'+action+'" aria-label="'+title+'" title="'+title+'" aria-busy="'+!!pending+'" '+(pending||disabled?'disabled':'')+'>'+mapIcon('locate')+'</button>';
}
function paintLocationFieldButton(id,pending,disabled=false){const button=$(id);if(!button)return;const title=pending?'Nosakām atrašanās vietu…':'Noteikt atrašanās vietu atkārtoti';button.disabled=!!(pending||disabled);button.setAttribute('aria-busy',String(!!pending));button.setAttribute('aria-label',title);button.title=title}
function marketNearbyAction(){
 if(page===0&&(nearbyFlowActive||nearbyFlowPanels.includes(nearbyPanel))){nearbyFlowActive=false;nearbyPanel='';render();return}
 nearbyFlowActive=true;nearbyPanel='filters';nearbyOpenCategory='';nearbyCityOpen=false;nearbyCityActive=-1;
 const defaultApplied=nearbyApplyDefaultScope();if(page===0)render();else go(0);
 if(defaultApplied)focusMapAround(mapUserPoint,nearbyRadius);
}
function marketRouteAction(){
 if(!cloudUser){guestLoginPrompt('Pieraksties, lai plānotu maršrutu.');return}
 if(page===1&&detail<0&&publicSeller===null){
  if(routeCurrentStep()){
   if(!routeData||routePicking()){go(0);return}
   routeMinimizePanel();return
  }
  routeNavigateStep(routeLastPanelStep);return
 }
 if(page===0){nearbyPanel='';nearbyFlowActive=false;nearbyCityOpen=false;nearbyCityActive=-1}
 if(routeData&&!routeCurrentStep())routeOpenSteps=new Set([routeLastPanelStep]);
 go(1);
}
function routeDraftStopCount(){return cloudUser?new Set(cloudTripItems().filter(o=>!o.booked&&precisePickup(o.product)).map(o=>JSON.stringify([sellerKey(o.product),productCoords(o.product)]))).size:0}
function routeDraftBadgeHTML(){const count=routeDraftStopCount();return count?'<b class="route-draft-badge" aria-label="'+count+' plānotās pieturas">'+count+'</b>':''}
function marketTabs(){
 const offersOpen=page===0&&(nearbyFlowActive||nearbyFlowPanels.includes(nearbyPanel)),routeOpen=page===1&&Boolean(routeCurrentStep());
 return '<div class="market-tabs" role="group" aria-label="'+uiHTML('map.search')+'"><button type="button" class="market-nearby-tab" data-guide="map-offers" aria-pressed="'+offersOpen+'" aria-expanded="'+offersOpen+'" '+(page===0?'aria-controls="nearbySheet" ':'')+'onclick="marketNearbyAction()">'+mapIcon('pin')+'<span>'+uiHTML('map.nearby')+'</span></button><button type="button" class="market-route-tab" aria-pressed="'+routeOpen+'" aria-expanded="'+routeOpen+'" '+(page===1?'aria-controls="routeFlowSheet" ':'')+'onclick="marketRouteAction()">'+mapIcon('route')+'<span>'+uiHTML('map.onRoute')+'</span>'+routeDraftBadgeHTML()+'</button></div>';
}
function nearbyTool(icon,label,action,attrs='',badge=''){return '<button type="button" class="nearby-tool" aria-label="'+esc(label)+'" title="'+esc(label)+'" onclick="'+action+'" '+attrs+'>'+mapIcon(icon)+(badge!==''?'<span class="nearby-tool-badge">'+esc(badge)+'</span>':'')+'</button>'}
function nearbyToggle(panel){
 if(['review','trip'].includes(panel)&&!cloudUser){guestLoginPrompt('Pieraksties, lai plānotu maršrutu.');return}
 if(nearbyFlowPanels.includes(panel)){nearbyFlowActive=true;if(nearbyPanel==='filters'&&panel!=='filters')routeRecentRemember()}
 nearbyPanel=nearbyPanel===panel?'':panel;
 const defaultApplied=nearbyApplyDefaultScope();nearbyCityOpen=false;nearbyCityActive=-1;render();if(defaultApplied)focusMapAround(mapUserPoint,nearbyRadius);
}
function nearbyOpenStep(panel){if(nearbyPanel!==panel)nearbyToggle(panel)}
function nearbyPanelTools(items){
 if(!nearbyFlowActive&&!nearbyFlowPanels.includes(nearbyPanel))return '';
 const trips=cloudUser?cloudTripItems():[],stops=pickupGroups(trips.filter(o=>precisePickup(o.product)),o=>o.product).length;
 return '<div class="route-flow-actions">'+[['filters','filter','Filtri',''],['offers','list','Piedāvājumi',items.length],['review','basket','Pārskats',trips.length],['trip','route','Pieturas',stops]].map(([panel,icon,label,count])=>'<button type="button" class="route-flow-tool" data-nearby-panel="'+panel+'" aria-pressed="'+(nearbyPanel===panel)+'" onclick="nearbyToggle(\''+panel+'\')">'+mapIcon(icon)+'<span>'+label+'</span>'+(count!==''?'<b>'+count+'</b>':'')+'</button>').join('')+'</div>';
}
function nearbyTripStopsHTML(){
 const trips=cloudTripItems().filter(o=>precisePickup(o.product)),groups=pickupGroups(trips,o=>o.product);
 if(!groups.length)return '<p class="nearby-empty">Vēl nav atzīmētu saņemšanas pieturu.</p>';
 return '<p class="route-summary-info">Saņemšanas vietas. Braukšanas secību un laikus aprēķinās, veidojot maršrutu.</p>'+groups.map(g=>'<section class="pickup-group-section">'+pickupGroupHeader(g)+g.entries.map(o=>'<p>'+esc(o.product.name)+' · '+esc(o.amount)+' '+esc(o.product.unit)+'</p>').join('')+'</section>').join('')+cloudFeedbackHTML();
}
function nearbySelect(value){nearbyOpenCategory='';nearbyProduct=value;render();marketScheduleLoad()}
let nearbyOpenCategory='',nearbySortPreference='auto';
function nearbySortMode(){
 const point=nearbyScope==='city'?nearbyCityCenter():mapUserPoint;
 return nearbySortPreference==='auto'||(nearbySortPreference==='distance'&&!point)?(point?'distance':'name'):nearbySortPreference;
}
function nearbySetSort(value){if(!['auto','distance','price','name','stops'].includes(value))return;nearbySortPreference=value;filterPreferenceSave();render()}
function nearbyToggleCategory(key){nearbyOpenCategory=nearbyOpenCategory===key?'':key;render()}
function nearbySortLabel(){return nearbyScope==='city'?'Tuvāk pilsētas centram':'Tuvāk man'}
function nearbySortControl(){
 const point=nearbyScope==='city'?nearbyCityCenter():mapUserPoint,mode=nearbySortMode();
 const options=[...(point?[['distance',nearbySortLabel()]]:[]),['stops','Mazāk pieturu'],['price','Zemākā cena'],['name','Pēc nosaukuma']];
 return '<div class="nearby-result-sort"><label for="nearbySort">Kārtot pēc</label><select id="nearbySort" onchange="nearbySetSort(this.value)">'+options.map(([value,label])=>'<option value="'+value+'" '+(mode===value?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select></div>';
}
function nearbyDisplayDistance(p){return nearbyScope==='city'?nearbyCityKm(p):nearbyDistance(p)}
function nearbyUnitKey(p){const unit=String(p.unit||'').trim().toLowerCase();return unit==='l'||unit==='litri'?'litri':unit}
function nearbyPickupCards(items,selected=false,preferStops=false){
 const groups=pickupGroups(items),foldable=selected&&items.length>1,tripFlow=!!(foldable&&cloudUser&&items.some(p=>p.cloud&&cloudTrip.has(p.cloudId)));
 const renderCard=(p,grouped=false)=>foldable?(cloudUser&&p.cloud&&cloudTrip.has(p.cloudId)?nearbySelectedTripCard(p,selected,grouped,tripFlow):nearbyUnselectedOfferCard(p,selected,grouped,tripFlow)):nearbyOfferCard(p,selected,grouped,tripFlow);
 if(preferStops)groups.sort((a,b)=>pickupDistinctNames(b.entries)-pickupDistinctNames(a.entries)||((a.product.nearbyKm??Infinity)-(b.product.nearbyKm??Infinity))||demoSellerDisplay(a.product).localeCompare(demoSellerDisplay(b.product),'lv'));
 return groups.map(g=>g.entries.length>1?'<section class="pickup-group-section">'+pickupGroupHeader(g)+g.entries.map(p=>renderCard(p,true)).join('')+'</section>':renderCard(g.product)).join('');
}
function nearbySortedCards(items){
 const mode=nearbySortMode(),byName=(a,b)=>a.name.localeCompare(b.name,'lv')||a.i-b.i;
 const entries=items.map(p=>{const km=nearbyDisplayDistance(p);return {...p,nearbyKm:km===null?undefined:km}});
 const cmpPrice=(a,b)=>Number(a.price)-Number(b.price)||byName(a,b);
 if(mode==='price'){
  const units=new Map();for(const p of entries){const key=nearbyUnitKey(p);if(!units.has(key))units.set(key,[]);units.get(key).push(p)}
  return [...units.entries()].sort(([a],[b])=>a.localeCompare(b,'lv')).map(([unit,offers])=>(units.size>1?'<p class="nearby-price-unit">Cena par '+esc(unit||'vienību')+'</p>':'')+offers.sort(cmpPrice).map(p=>nearbyOfferCard(p)).join('')).join('');
 }
 entries.sort(mode==='distance'?(a,b)=>((a.nearbyKm??Infinity)-(b.nearbyKm??Infinity))||byName(a,b):byName);
 return nearbyPickupCards(entries,false,mode==='stops');
}
function nearbyGroupedResults(items){
 if(!items.length)return '';
 const sort=nearbySortControl();
 if(nearbyProduct||nearbySortMode()==='stops')return sort+nearbySortedCards(items);
 const groups=new Map();for(const p of items){const key=categoryGroupKey(p);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p)}
 const ordered=rankCategoryEntries(routeCategoryGroups,items,categoryGroupKey).filter(([key])=>groups.has(key));
 const first=ordered[0]?.[0];
 const open=guideIsActive()&&laukurGuideSteps[laukurGuideIndex]?.sample?(groups.has(nearbyOpenCategory)?nearbyOpenCategory:first):nearbyOpenCategory;
 return sort+ordered.map(([key,icon,label])=>{
  const offers=groups.get(key),expanded=open===key;
  return '<section class="nearby-category"><button type="button" class="nearby-category-toggle" data-category="'+key+'" aria-expanded="'+expanded+'" aria-controls="nearbyCategory-'+key+'" onclick="nearbyToggleCategory(this.dataset.category)"><span class="category-icon" aria-hidden="true">'+icon+'</span><span>'+esc(label)+'</span><span class="category-count">'+offers.length+'</span><span class="category-chevron" aria-hidden="true">'+(expanded?'⌃':'⌄')+'</span></button><div id="nearbyCategory-'+key+'" class="nearby-category-body" '+(expanded?'':'hidden')+'>'+(expanded?nearbySortedCards(offers):'')+'</div></section>';
 }).join('');
}
function nearbySheet(items,options,unknown){
 if(!nearbyPanel||(!cloudUser&&['review','trip'].includes(nearbyPanel)))return '<section id="nearbySheet" hidden></section>';
 let title='',content='';
 if(nearbyPanel==='filters'){
  title='Filtri';content=nearbyFilterForm(options,items);
 }else if(nearbyPanel==='offers'){
  title='Piedāvājumi';
  const waiting=nearbyScope==='near'&&!mapUserPoint,chooseCity=nearbyScope==='city'&&!nearbyCity;
  if(!marketScopeReady()&&!waiting&&!chooseCity)content+=cloudMarketStatus();
  if(waiting)content+='<p class="nearby-empty">Nosaki atrašanās vietu, lai redzētu piedāvājumus savā apkārtnē.</p>';
  else if(chooseCity)content+='<p class="nearby-empty">Izvēlies pilsētu.</p>';
  else if(marketScopeReady()){if(marketTruncated)content+='<p class="nearby-note">Rādīta daļa piedāvājumu. Sašaurini meklēšanas zonu vai filtru.</p>';content+='<div class="nearby-results-label"><strong>'+items.length+' '+(items.length===1?'piedāvājums':'piedāvājumi')+'</strong><small>Bez priekšapmaksas'+'</small></div>'+nearbySortControl()+nearbySortedCards(items);if(!items.length)content+='<p class="nearby-empty">Nav atbilstošu piedāvājumu. Pamēģini citus filtrus.</p>'}
 }else if(nearbyPanel==='product'){
  const selected=nearbySelectedIndexes.map(i=>({...db.products[i],i})).filter(p=>offerVisible(p.i)&&cloudScheduleNow(p));
  title=selected.length===1?'Piedāvājums':'Piedāvājumi';
  content=selected.length?nearbyPickupCards(selected,true):'<p class="nearby-empty">Piedāvājums šobrīd nav pieejams.</p>';
 }else if(nearbyPanel==='review'){
  title='Pirkumu pārskats';content=cloudTripView(true,true)||'<p>Vēl nav atzīmētu produktu.</p>';
 }else if(nearbyPanel==='trip'){
  title='Maršruts';content=nearbyTripStopsHTML();
 }else if(nearbyPanel==='settings'){
  title='Kartes iestatījumi';
  content=mapSettingsOffersHTML()+testOfferSwitch()+livePickupSellerSettings()+mapThemeControl();
 }else{
  title='Par karti';
  content=guideEntryHTML()+cloudMarketStatus()+'<p class="nearby-note">Testa versija · rezervācijas bez priekšapmaksas.</p><p>Pārdevēja izvēlētās atzīmes norāda saņemšanas punktu. '+(unknown?' '+unknown+' piedāvājumiem vēl nav kartes koordinātu; tie redzami sarakstā.':'')+'</p><small class="map-note"><a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">Ziņot par kartes kļūdu</a></small>';
 }
 const ready=marketScopeReady()&&!(nearbyScope==='near'&&!mapUserPoint)&&!(nearbyScope==='city'&&!nearbyCity);
 const flowFooter=nearbyPanel==='filters'?'<button type="button" class="route-step-secondary" onclick="nearbyClearFilters()" '+(!nearbyHasFilter()?'disabled':'')+'>Notīrīt</button><button type="button" onclick="nearbyOpenStep(\'offers\')" '+(!ready?'disabled':'')+'>Skatīt piedāvājumus · '+items.length+'</button>':nearbyPanel==='offers'?'<button type="button" class="route-step-secondary" onclick="nearbyOpenStep(\'filters\')">‹ Filtri</button><button type="button" onclick="nearbyOpenStep(\'review\')" '+(!cloudUser||!cloudTrip.size?'disabled':'')+'>Pārskats · '+(cloudUser?cloudTrip.size:0)+'</button>':nearbyPanel==='review'?'<button type="button" class="route-step-secondary" onclick="nearbyOpenStep(\'offers\')">‹ Piedāvājumi</button><button type="button" onclick="nearbyOpenStep(\'trip\')" '+(!cloudTrip.size?'disabled':'')+'>Pieturas</button>':nearbyPanel==='trip'?'<button type="button" onclick="cloudPlanTrip(true,false)" '+(!cloudTripItems().some(o=>precisePickup(o.product))||cloudOrderAction?'disabled':'')+'>Aprēķināt maršrutu</button>':'';
 const footer=nearbyFlowPanels.includes(nearbyPanel)?'<div class="route-flow-footer">'+flowFooter+'</div>':nearbyPanel==='product'&&cloudUser&&cloudTrip.size?'<div class="nearby-trip-footer"><button type="button" class="wide" onclick="cloudPlanTrip(true,'+Boolean(mapSinglePickup())+')" '+(cloudOrderAction?'disabled':'')+'>'+(mapSinglePickup()?'Sūtīt rezervācijas un rādīt maršrutu':'Rezervācijas un maršruts ›')+'</button></div>':'';
 return '<section class="nearby-sheet" id="nearbySheet" data-panel="'+esc(nearbyPanel)+'" aria-label="'+esc(title)+'"><div class="nearby-sheet-head"><h2>'+esc(title)+'</h2>'+nearbyTool('minimize','Minimizēt paneli',"nearbyPanel='';render()")+'</div><div class="nearby-sheet-body" id="nearbySheetBody">'+content+'</div>'+footer+'</section>';
}
function nearbyPage(){
 const base=nearbyBaseItems(),options=[];
 const items=nearbyItems(base),mapItems=nearbyItems(base,true),unknown=mapItems.filter(p=>!productCoords(p)).length,tripCount=cloudUser?cloudTrip.size:0;
 const pane=(name)=>'aria-expanded="'+(nearbyPanel===name)+'" aria-controls="nearbySheet"';
 const status=!cloudReady?'Savienojamies…':cloudMarketError?'Kļūda · atjaunot':cloudMarketLoading?'Ielādē…':marketTruncated?'Rādīta daļa piedāvājumu · pietuvini karti':'';
 const controls=cloudUser&&tripCount&&!nearbyFlowActive&&!nearbyFlowPanels.includes(nearbyPanel)?'<div class="nearby-tools-top">'+nearbyTool('route',uiText('map.plan'),"nearbyToggle('trip')",pane('trip'),tripCount)+'</div>':'';
 const lower='<div class="nearby-tools-bottom">'+nearbyTool('locate',uiText('map.location'),'locateOnMap()','id="mapLocate" '+(mapLocating?'disabled aria-busy="true"':''))+nearbyTool('info','Informācija par karti un pamācība',"nearbyToggle('info')",pane('info'))+'</div>';
 const statusBar='<div class="nearby-map-notices">'+(testOffersEnabled?'<button type="button" class="nearby-status-chip test-mode-chip" onclick="nearbyToggle(\'offers\')">TESTA DATI</button>':'')+(nearbyScope==='city'&&nearbyCity&&!mapItems.length?'<small class="map-message" role="status">Nav atbilstošu piedāvājumu.</small>':nearbyScope==='city'&&nearbyCity&&unknown===mapItems.length&&unknown>0?'<small class="map-message" role="status">Piedāvājumiem nav norādītas kartes koordinātas.</small>':'')+(nearbyHasFilter()?'<button type="button" class="nearby-status-chip" onclick="nearbyToggle(\'offers\')">'+esc([routeCatalogSelectionText(),query.trim(),nearbyScope==='near'?'Apkārtnē · '+nearbyRadius+' km':nearbyScope==='city'?(nearbyCity?nearbyCity+' · '+nearbyCityRadius+' km':'Pilsēta'):''].filter(Boolean).join(' · '))+'</button>':'')+(status?'<button type="button" class="nearby-status-chip" onclick="nearbyToggle(\'info\')">'+esc(status)+'</button>':'')+'<small id="marketFetchStatus" class="map-message" role="status"></small><small class="map-message" id="mapStatus" role="status">'+esc(mapLocationStatus)+'</small><small class="map-message" id="mapTileStatus" role="status"></small>'+(publishNotice?'<small class="map-message" role="status">'+esc(publishNotice)+'</small>':'')+'</div>';
 return '<div class="nearby-stage'+(!cloudUser?' guest-map':'')+((nearbyFlowActive||nearbyFlowPanels.includes(nearbyPanel))?' nearby-flow-active':'')+'">'+map(mapItems,true)+'<div class="nearby-mode">'+marketTabs()+'</div>'+controls+'<div class="nearby-tools-left"'+(guideIsActive()&&laukurGuideSteps[laukurGuideIndex]?.gearForeground?' data-guide-foreground style="z-index:6"':'')+'>'+nearbyTool('gear','Kartes iestatījumi',"nearbyToggle('settings')",pane('settings'))+'</div>'+lower+statusBar+activeDriveShortcut()+livePickupBanner()+livePickupQueue()+'<div class="nearby-control-dock"><div id="nearbyPanelTools">'+nearbyPanelTools(items)+'</div>'+nearbySheet(items,options,unknown)+'</div></div>';
}
function routeReady(){return Boolean(from.trim()&&to.trim())}

function updateRoutePanel(d=routeDashboard()){
 for(let n=1;n<=4;n++){
  const head=$('routeStepHead'+n),body=$('routeStepBody'+n),section=$('routeStep'+n),summary=$('routeStepSummary'+n),open=routeOpenSteps.has(n);
  if(head)head.setAttribute('aria-expanded',String(open));if(body)body.hidden=!open;if(section)section.classList.toggle('route-step-open',open);
  if(summary)summary.textContent=routeStepSubtitle(n,d);
 }
 const filter=$('routeFilterWrap'),fs=$('routeFilterSummary');if(filter)filter.hidden=!d.ready;if(fs)fs.textContent=routeFilterSummary();
}
function toggleRoutePanel(){routeToggleStep(1)}
function routePatchNode(current,next){
 if(current.isEqualNode(next))return;
 if(current.nodeType!==next.nodeType||current.nodeName!==next.nodeName||(current.nodeType===1&&current.id!==next.id)){current.replaceWith(next.cloneNode(true));return}
 if(current.nodeType!==1){current.nodeValue=next.nodeValue;return}
 for(const a of [...current.attributes])if(!next.hasAttribute(a.name))current.removeAttribute(a.name);
 for(const a of [...next.attributes])if(current.getAttribute(a.name)!==a.value)current.setAttribute(a.name,a.value);
 if(current.childNodes.length!==next.childNodes.length){current.replaceChildren(...[...next.childNodes].map(n=>n.cloneNode(true)));return}
 for(let i=0;i<next.childNodes.length;i++)routePatchNode(current.childNodes[i],next.childNodes[i]);
}
function routePatchOfferBody(body,html){
 const t=document.createElement('template');t.innerHTML=html;
 if(body.childNodes.length!==t.content.childNodes.length){body.innerHTML=html;return}
 for(let i=0;i<t.content.childNodes.length;i++)routePatchNode(body.childNodes[i],t.content.childNodes[i]);
}
let routeRenderContext=null;
function refreshRouteResults(){
 if(!$('routeFullscreen')){if(page===0&&nearbyPanel==='filters'){const active=document.activeElement,field=active?.id==='routeQuery',selection=field?[active.selectionStart,active.selectionEnd]:null,choice=active?.dataset.choiceId;render();if(field&&$('routeQuery')){$('routeQuery').focus({preventScroll:true});$('routeQuery').setSelectionRange(...selection)}else if(choice)[...document.querySelectorAll('[data-choice-id]')].find(x=>x.dataset.choiceId===choice)?.focus({preventScroll:true});else if(active?.id)$(active.id)?.focus({preventScroll:true})}return;}
 syncAutomaticStops();const d=routeDashboard(),n=routeCurrentStep();const motionPrevious=panelMotionBefore(n?'route:'+n:'');
 const mapHost=$('routeMapArea');mapRequest=null;
 const html=d.ready?map(routeMapItems(d),true):workspaceBackgroundMap(true);if(!$('laukurMap'))mapHost.innerHTML=html;mapHost.hidden=false;mapHost.inert=!d.ready;if(d.ready)mapHost.removeAttribute('aria-hidden');else mapHost.setAttribute('aria-hidden','true');
 $('routeFullscreen').classList.toggle('route-ready',d.ready);
 $('routeTopSummary').innerHTML=routeTopSummary(d);
 $('routePanelTools').innerHTML=routePanelTools(d,n);
 const panel=$('routeFlowSheet'),body=$('routeFlowBody'),old=Number(panel.dataset.step),scroll=body.scrollTop;
 panel.hidden=!n;panel.dataset.step=String(n);
 const tab=document.querySelector('.market-route-tab');if(tab){tab.setAttribute('aria-pressed',String(Boolean(n)));tab.setAttribute('aria-expanded',String(Boolean(n)));tab.querySelector('.route-draft-badge')?.remove();const badge=routeDraftBadgeHTML();if(badge)tab.insertAdjacentHTML('beforeend',badge)} 
 $('routeFlowTitle').textContent=routeStepTitles[n]||'';
 const headActions=$('routeFlowHeadActions'),headHTML=routeFlowHeadActions(n,d);if(headActions.dataset.rendered!==headHTML){const toggling=headActions.contains(document.activeElement)&&document.activeElement?.classList.contains('route-choice-toggle');headActions.innerHTML=headHTML;headActions.dataset.rendered=headHTML;if(toggling)headActions.querySelector('.route-choice-toggle')?.focus({preventScroll:true})}body.hidden=n===5&&routeAlternativeCollapsed;
 const active=document.activeElement,activeId=active?.id,action=body.contains(active)?active.getAttribute('onclick'):null;
 if(old!==n||n>=3){let content;routeRenderContext=d;try{content=routeFlowContent(n,d)}finally{routeRenderContext=null}if(old===n&&n===3)routePatchOfferBody(body,content);else body.innerHTML=content;body.scrollTop=old===n?scroll:0;if(old===n&&activeId)$(activeId)?.focus({preventScroll:true});else if(old===n&&action){const btn=[...body.querySelectorAll('button')].find(b=>b.getAttribute('onclick')===action);btn?.focus({preventScroll:true})}}
 $('routeFlowFooter').innerHTML=routeFlowFooter(n,d);
 const btn=$('calculateRouteButton');if(btn){btn.disabled=locationPending||routePending||!routeReady()||!reservationWithinLimit(stopDeparture);btn.textContent=routePending?'Aprēķina maršrutu…':'Aprēķināt maršrutu'}
 const status=$('routeInputStatus');if(status)status.innerHTML=routeInputStatus();
 const count=$('routeFilteredCount');if(count)count.textContent=String(d.items.length);
 if(n===2)routePaintCategories(d.sameStop);
 panelMotionAfter(motionPrevious);mountMap();
}
function routeAmount(i){const p=db.products[i];if(!p)return 0;return Math.max(1,Math.min(available(i),routeAmounts.get(i)??db.cart.find(o=>o.i===i)?.amount??1))}
function changeRouteAmount(i,delta){
  const n=Math.max(1,Math.min(available(i),routeAmount(i)+delta));routeAmounts.set(i,n);const el=$('routeQty'+i),total=$('routeTotal'+i),addButton=$('routeAdd'+i),minus=$('routeMinus'+i),plus=$('routePlus'+i);if(el)el.textContent=n;if(total)total.textContent='€'+(n*db.products[i].price).toFixed(2);if(minus)minus.disabled=n<=1;if(plus)plus.disabled=n>=available(i);if(addButton){const c=db.cart.find(o=>o.i===i);addButton.textContent=c&&c.amount===n?'✓ Pievienots':c?'Saglabāt daudzumu':'Pievienot rezervācijai';addButton.classList.toggle('route-added',Boolean(c&&c.amount===n));addButton.disabled=Boolean(c&&c.amount===n)}}
function addRouteProduct(i){if(!cloudUser)guestLoginPrompt('Pieraksties, lai plānotu maršrutu.')}
function routeOfferCard(p){
  if(p.testOffer)return testOfferCard(p,true);
  if(p.cloud)return cloudRouteOfferCard(p);
  const n=routeAmount(p.i),stock=available(p.i),cart=db.cart.find(o=>o.i===p.i),added=cart&&cart.amount===n;
  return '<article class="route-offer" id="routeOffer'+p.i+'"><div class="route-offer-heading"><div class="route-offer-icon">'+esc(p.icon)+'</div><div class="route-offer-main"><b>'+esc(p.name)+'</b>'+sellerProfileLink(p.i)+'<small class="pickup-location">📍 '+esc(p.place)+' · '+routeKm(p.routeKm)+' no maršruta</small><small>Pieejams: '+stock+' '+esc(p.unit)+'</small>'+(!sellerSchedule(p).settings?'<small>Saņemšanas laiks jāsaskaņo</small>':'')+'</div><div class="route-price">€'+Number(p.price).toFixed(2)+'<small>/ '+esc(p.unit)+'</small></div></div><div class="route-quantity-row"><label>Daudzums</label><div class="route-qty"><button type="button" aria-label="Samazināt daudzumu" id="routeMinus'+p.i+'" onclick="changeRouteAmount('+p.i+',-1)" '+(n<=1?'disabled':'')+'>−</button><output id="routeQty'+p.i+'">'+n+'</output><button type="button" aria-label="Palielināt daudzumu" id="routePlus'+p.i+'" onclick="changeRouteAmount('+p.i+',1)" '+(n>=stock?'disabled':'')+'>+</button></div></div><div class="route-total"><span>Kopā</span><strong id="routeTotal'+p.i+'">€'+(n*p.price).toFixed(2)+'</strong></div><button type="button" id="routeAdd'+p.i+'" class="wide '+(added?'route-added':'')+'" onclick="addRouteProduct('+p.i+')" '+(added?'disabled':'')+'>'+(added?'✓ Pievienots':cart?'Saglabāt daudzumu':'Pievienot maršrutam')+'</button>'+(!sellerSchedule(p).settings&&!myPublication(p)?'<button type="button" class="wide route-availability-ask" onclick="askRouteOfferAvailability('+p.i+')">💬 '+esc(askTimeLabel(offerArrivalEstimate(p)))+'</button>':'')+'</article>';
}


function cancelAutomaticStops(){if(routeAutoTimer!==null)clearTimeout(routeAutoTimer);routeAutoTimer=null;routeAutoKey=''}
function syncAutomaticStops(){
 if(guideIsActive())return;
 if(page!==1||detail>=0||publicSeller!==null||!routeData||routePicking()){cancelAutomaticStops();return}
 const selection=selectedStops(),{stops,key}=selection;
 if(!stops.length||stops.length>10){
  if(routeAutoTimer!==null||stopPlan||stopPlanPending||stopPlanError)clearStopPlan();
  return;
 }
 if(activeStopPlan(selection)||stopPlanPending===key||routeAutoKey===key||stopPlanErrorKey===key)return;
 if(stopPlan||stopPlanPending||stopPlanError||routeAutoTimer!==null)clearStopPlan();
 // Coalesce rapid product selections and only calculate when the stop set changes.
 const cached=stopPlanCache.get(key);if(cached){stopPlan=cached;return}
 routeAutoKey=key;
 routeAutoTimer=setTimeout(()=>{
  routeAutoTimer=null;routeAutoKey='';
  if(guideIsActive()||page!==1||detail>=0||publicSeller!==null||!routeData||routePicking())return;
  if(selectedStops().key!==key){refreshRouteResults();return}
  calculateStops();
 },400);
}
function routeTotalSeconds(d){return d.shown?d.shown.duration+(d.plan&&!d.plan.directPickup?d.selection.stops.length*stopWait*60:0):0}
function routeTripWaiting(){if(page!==1||!routeData)return false;const s=selectedStops();return s.stops.length>0&&!activeStopPlan(s)}
function routeRetryStops(){clearStopPlan();refreshRouteResults()}
function routeAutomaticStatus(d){
 if(!d.ready)return '';
 const {stops,excluded,key}=d.selection,count=stops.length;
 if(!count&&!excluded.length)return '';
 let h='<div class="route-auto-status" role="status" aria-live="polite">';
 if(count>10)h+='<strong>Vienā braucienā līdz 10 pieturām</strong><small>Noņem kādu produktu, lai aprēķinātu maršrutu.</small>';
 else if(count&&d.plan){
  h+='<strong>✓ '+count+' '+(count===1?'pietura':'pieturas')+' · '+count*stopWait+' min saņemšanai</strong><small>'+routeKm(d.plan.distance/1000)+' · '+routeTime(routeTotalSeconds(d))+' kopā · Galamērķī ap '+esc(stopArrival(d.plan.duration,count))+'</small>';
  const warning=stops.map((g,i)=>stopAvailability(g,i,d.plan)).filter(a=>a.state==='unavailable').length;
  if(warning)h+='<small class="route-auto-warning">'+warning+' '+(warning===1?'pieturā':'pieturās')+' saņemšanas laiks nesakrīt. Maini izbraukšanas laiku vai noņem produktu.</small>';
 }else if(count&&stopPlanErrorKey===key&&stopPlanError)h+='<strong>Maršrutu ar pieturām neizdevās aprēķināt.</strong><button type="button" class="route-step-secondary" onclick="routeRetryStops()">Mēģināt vēlreiz</button>';
 else if(count)h+='<strong>Aprēķina braucienu ar '+count+' '+(count===1?'pieturu':'pieturām')+'…</strong><small>'+stopWait+' min katrai pieturai.</small>';
 if(excluded.length)h+='<small class="route-auto-warning">Maršrutā nav iekļauti: '+excluded.map(o=>esc(o.name)+' ('+esc(o.reason)+')').join(', ')+'.</small>';
 return h+'</div>';
}
function routeStopPopup(route,index){
 if(route.savedTrip)return activeDriveStopPopup(route,index);
 const point=route.stops[index],s=selectedStops(),g=s.key===route.key?s.stops[index]:null;
 if(!point)return '';
 return '<h3>'+esc('Pietura '+(index+1)+' · '+(g?.seller||point.seller))+'</h3><p>'+esc(point.place||'')+'</p><strong>Ierašanās ap '+esc(stopArrival(route.arrivals[index],index))+'</strong><p>'+stopWait+' min saņemšanai</p>'+(g?g.items.map(o=>'<small>'+esc(o.icon)+' '+esc(o.name)+' · '+o.amount+' '+esc(o.unit)+'</small>').join(''):'');
}

const routeStepTitles=['','Maršruts','Filtri','Piedāvājumi','Maršruts','Izvēlies maršrutu','Pirkumu pārskats'];
let routeAlternativeCollapsed=false;
let routeDirectPickup=null,routeDirectStops=false,routeLastPanelStep=2,routeOpenSteps=new Set([1]),routeFilterOpen=false,routeOfferPreviewTimer=null,routeOfferDetailKey=null,routeOfferGridScroll=0;
function routeDashboard(){
 const ready=!!routeData,picking=routePicking(),selection=ready?selectedStops():null,plan=ready&&!picking?activeStopPlan(selection):null,candidates=ready&&!picking?routeCandidates():[],items=candidates.filter(p=>offerAvailableOnRoute(p,selection,plan)),shown=ready?(plan||routeData):null;
 const d={ready,items,shown,selection,plan,selected:cloudUser?routeTripEntries().length:db.cart.length,hidden:candidates.length-items.length};
 if(ready&&!picking&&[2,3].includes(routeCurrentStep())&&routeCategorySet.size)d.sameStop=routeSameStopModel(d);
 return d;
}
function routeStepSubtitle(n,d){
 if(n===1){const a=from.trim(),b=to.trim();return a||b?(a||'Sākumpunkts')+' → '+(b||'Galamērķis'):'Norādi sākumpunktu un galamērķi'}
 if(n===2){if(!d.ready)return 'Pēc maršruta aprēķina';if(d.selection.stops.length&&!d.plan)return routeKm(d.shown.distance/1000)+' · '+(d.selection.stops.length>10||stopPlanErrorKey===d.selection.key?'Pieturas vēl jāaprēķina':'Pārrēķina pieturas…');return routeKm(d.shown.distance/1000)+' · '+routeTime(routeTotalSeconds(d))+(d.selection.stops.length?' · '+d.selection.stops.length+' '+(d.selection.stops.length===1?'pietura':'pieturas'):'')}
 if(n===3)return d.ready?d.items.length+' piedāvājumi'+(d.selected?' · '+d.selected+' atzīmēti':''):'Atzīmē vēlamos produktus';
 if(n===6)return d.selected?d.selected+' '+(d.selected===1?'produkts':'produkti'):'Pārskati izvēlētos produktus';
 if(n===4)return d.selected?d.selected+' '+(d.selected===1?'produkts':'produkti'):'Pārskati maršruta pieturas';
 return '';
}
function routeStepShell(n,body,d){
 const open=routeOpenSteps.has(n);
 return '<section class="route-step '+(open?'route-step-open':'')+'" id="routeStep'+n+'"><button class="route-step-head" type="button" id="routeStepHead'+n+'" aria-expanded="'+open+'" aria-controls="routeStepBody'+n+'" onclick="routeToggleStep('+n+')"><span class="route-step-number">'+n+'</span><span class="route-step-label"><strong>'+routeStepTitles[n]+'</strong><small id="routeStepSummary'+n+'">'+esc(routeStepSubtitle(n,d))+'</small></span><span aria-hidden="true" class="route-step-chevron"></span></button><div class="route-step-body" id="routeStepBody'+n+'" '+(open?'':'hidden')+'>'+body+'</div></section>';
}
const routeCategoryGroups=[
 ['berries','🍓','Ogas',['🍓','🫐']],
 ['fruit','🍎','Augļi',['🍒','🍎','🍐','🍑','🍇','🍉']],
 ['veg','🥕','Dārzeņi',['🥔','🥕','🥒','🍅','🧅','🧄','🥬','🫑','🌽','🎃','🫘']],
 ['eggs','🥚','Olas',['🥚']],
 ['honey','🍯','Medus',['🍯']],
 ['dairy','🥛','Piena produkti',['🧀','🧈','🥛']],
 ['mushrooms','🍄','Sēnes',['🍄']],
 ['meat','🥩','Gaļa',['🐔','🥩']],
 ['fish','🐟','Zivis',['🐟']],
 ['grain','🍞','Maize un graudi',['🍞','🌾']],
 ['nuts','🌰','Rieksti',['🌰']],
 ['herbs','🌿','Garšaugi',['🌿']],
 ['preserves','🫙','Konservējumi',['🫙']],
 ['plants','🌻','Stādi un ziedi',['🌻']],
 ['other','🌱','Citi',['🌱']]
];
const routeCategorySet=new Set();
const routeCategoryProductFilters=new Map();
let routeCatalogTab='';
const routeRecentMemory=new Map();
function routeRecentKey(){return cloudUser?.id?'laukur-route-recent-products-v1:'+cloudUser.id:''}
function routeCatalogGroup(key){return routeCategoryGroups.find(g=>g[0]===key)}
function routeCatalogValidate(row){
 const group=routeCatalogGroup(row?.group);if(!group)return null;
 const value=typeof row.value==='string'?row.value:'';
 if(!value)return {group:group[0],value:'',icon:group[1],label:group[2]};
 if(value.startsWith('icon:')){
  const icon=value.slice(5),entry=productIconGroups.find(g=>g[0]===icon);
  return entry&&group[3].includes(icon)?{group:group[0],value,icon,label:entry[1]}:null;
 }
 const label=typeof row.label==='string'?row.label.trim().slice(0,200):'';
 return label&&routeProductChoiceKey(label)===value?{group:group[0],value,icon:group[3].includes(row.icon)?row.icon:group[1],label}:null;
}
function routeCatalogId(row){return JSON.stringify([row.group,row.value])}
function routeRecentRead(){
 const key=routeRecentKey();if(!key)return [];
 let rows=routeRecentMemory.get(key)||[];
 try{const raw=localStorage.getItem(key);if(raw!==null){const value=JSON.parse(raw);if(Array.isArray(value))rows=value}}catch(e){}
 const seen=new Set(),out=[];for(const row of rows){const r=routeCatalogValidate(row);if(!r||seen.has(routeCatalogId(r)))continue;seen.add(routeCatalogId(r));out.push(r);if(out.length>=24)break}return out;
}
function routeRecentRemember(){
 const key=routeRecentKey();if(!key||!routeCategorySet.size)return;
 const chosen=[...routeCategorySet].map(group=>{
  const specific=routeCategoryProductFilters.get(group),g=routeCatalogGroup(group);
  return routeCatalogValidate({group,value:specific?.key||'',label:specific?.label||g?.[2],icon:specific?.key.startsWith('icon:')?specific.key.slice(5):specific?automaticProductIcon(specific.label):g?.[1]});
 }).filter(Boolean);
 const ids=new Set(chosen.map(routeCatalogId)),rows=[...chosen,...routeRecentRead().filter(r=>!ids.has(routeCatalogId(r)))].slice(0,24);
 routeRecentMemory.set(key,rows);try{localStorage.setItem(key,JSON.stringify(rows))}catch(e){}
}
function routeCatalogActiveTab(){return routeCatalogTab|| (routeRecentRead().length?'recent':'all')}
function routeSetCatalogTab(tab){if(!['recent','all'].includes(tab))return;routeCatalogTab=tab;routePaintCategories(page===0?routeSameStopModel({ready:true},true):routeDashboard().sameStop)}
function routeCatalogChoose(button){
 const row=routeCatalogValidate({group:button.dataset.group,value:button.dataset.value,label:button.dataset.label,icon:button.dataset.icon});if(!row)return;
 const current=routeCategoryProductFilters.get(row.group)?.key||'';
 if(routeCategorySet.has(row.group)&&current===row.value){routeCategorySet.delete(row.group);routeCategoryProductFilters.delete(row.group)}
 else {routeCategorySet.add(row.group);if(row.value)routeCategoryProductFilters.set(row.group,{key:row.value,label:row.label});else routeCategoryProductFilters.delete(row.group)}
 filterPreferenceSave();refreshRouteResults();
}
function routeCatalogStar(row,model){
 if(!row.value)return model?.stars.has(row.group);
 return model?.productStars?.get(row.group)?.has(row.value)||false;
}
function routeCatalogChip(row,model){
 const pressed=routeCategorySet.has(row.group)&&(routeCategoryProductFilters.get(row.group)?.key||'')===row.value,star=routeCatalogStar(row,model);
 return '<button type="button" class="route-category-chip" data-group="'+esc(row.group)+'" data-value="'+esc(row.value)+'" data-label="'+esc(row.label)+'" data-icon="'+esc(row.icon)+'" data-choice-id="'+esc(routeCatalogId(row))+'" aria-label="'+esc(row.label+(star?' · Pieejams vienā pieturā ar visām pašreizējām izvēlēm':''))+'" aria-pressed="'+pressed+'" onclick="routeCatalogChoose(this)"><span aria-hidden="true">'+esc(row.icon)+'</span><span class="route-category-name">'+esc(row.label)+'</span><span class="route-category-star" aria-hidden="true" '+(star?'':'hidden')+'>✦</span></button>';
}
function routeCatalogGrid(model){
 const tab=routeCatalogActiveTab(),recent=routeRecentRead(),clear='<button type="button" class="route-category-chip route-category-reset" data-choice-id="clear" aria-pressed="'+(!routeCategorySet.size)+'" onclick="routeToggleCategory(\'all\')"><span aria-hidden="true">🧺</span><span>Bez filtra</span></button>';
 if(tab==='recent')return '<div class="route-category-grid">'+clear+recent.map(r=>routeCatalogChip(r,model)).join('')+'</div>'+(recent.length?'':'<p class="route-catalog-empty">Šeit parādīsies pēdējos maršrutos izmantotie produkti.</p>');
 const nearby=page===0;
 if(nearby&&(!routeOfferScopeReady()||nearbyScope==='near'&&!mapUserPoint||nearbyScope==='city'&&!nearbyCity)){
  const message=nearbyScope==='near'&&!mapUserPoint?'Nosaki atrašanās vietu, lai redzētu pieejamos produktus.':nearbyScope==='city'&&!nearbyCity?'Izvēlies pilsētu, lai redzētu pieejamos produktus.':cloudMarketError?'Neizdevās ielādēt pieejamos produktus.':'Ielādē pieejamos produktus…';
  return '<div class="route-category-grid">'+clear+'</div><p class="route-catalog-empty" role="status">'+esc(message)+'</p>';
 }
 // In nearby search, the catalogue is based on the geographic scope, not the
 // currently selected product filters, so buyers can add other available items.
 const offers=nearby?nearbyItems(nearbyBaseItems(),false,true):loadedCategoryOffers().filter(p=>marketInScope(p)&&(!routeData||routeDistance(p)<=radius));
 const groupCounts=nearby?countCategoryEntries(offers,categoryGroupKey):null,iconCounts=nearby?countCategoryEntries(offers,categoryOfferIcon):null;
 const broad=rankCategoryEntries(routeCategoryGroups,offers,categoryGroupKey).filter(([group])=>!nearby||groupCounts.has(group)).map(([group,icon,label,icons])=>({
  group,icon:nearby&&!iconCounts.has(icon)?[...icons].sort((a,b)=>(iconCounts.get(b)||0)-(iconCounts.get(a)||0))[0]:icon,label,value:''
 }));
 const types=rankCategoryEntries(productIconGroups,offers,categoryOfferIcon).filter(([icon])=>!nearby||iconCounts.has(icon)).map(([icon,label])=>{
  const group=routeCategoryGroups.find(g=>g[3].includes(icon));return group?{group:group[0],icon,label,value:'icon:'+icon}:null;
 }).filter(Boolean);
 return '<div class="route-category-grid">'+clear+broad.map(r=>routeCatalogChip(r,model)).join('')+'</div>'+(types.length?'<div class="route-catalog-heading">Produktu veidi</div><div class="route-category-grid">'+types.map(r=>routeCatalogChip(r,model)).join('')+'</div>':'<p class="route-catalog-empty" role="status">Izvēlētajā teritorijā pašlaik nav pieejamu produktu.</p>');
}
// Use listing counts, not mixed quantities (kg/l/pieces). Preserve the canonical
// category order for ties, and never reorder the name/icon classification rules.
function categoryOfferIcon(p){return productIconSet.has(p.iconOverride)?p.iconOverride:productIconSet.has(p.icon)?p.icon:automaticProductIcon(p.name,p.category)}
function categoryGroupKey(p){const icon=categoryOfferIcon(p);return routeCategoryGroups.find(g=>g[3].includes(icon))?.[0]||'other'}
function countCategoryEntries(items,keyFor){
 const counts=new Map(),seen=new Set();for(const p of items){const id=p.cloudId;if(id&&seen.has(id))continue;if(id)seen.add(id);const key=keyFor(p);counts.set(key,(counts.get(key)||0)+1)}return counts;
}
function rankCategoryEntries(entries,items,keyFor){const counts=countCategoryEntries(items,keyFor);return [...entries].sort((a,b)=>(counts.get(b[0])||0)-(counts.get(a[0])||0))}
function loadedCategoryOffers(){return db.products.filter((p,i)=>p&&offerVisible(i))}
function routeRankedCategories(){
 const offers=page===0?nearbyItems(nearbyBaseItems(),false,true):loadedCategoryOffers().filter(p=>marketInScope(p)&&(!routeData||routeDistance(p)<=radius));
 return rankCategoryEntries(routeCategoryGroups,offers,categoryGroupKey);
}
function rankedProductIcons(){return rankCategoryEntries(productIconGroups,loadedCategoryOffers(),categoryOfferIcon)}
function routeProductChoiceKey(name){return String(name||'').trim().normalize('NFC').toLocaleLowerCase('lv').replace(/\s+/g,' ')}
function routeCategoryMatches(p){
 if(!routeCategorySet.size)return true;
 const key=categoryGroupKey(p),specific=routeCategoryProductFilters.get(key);
 return routeCategorySet.has(key)&&(!specific||(specific.key.startsWith('icon:')?categoryOfferIcon(p)===specific.key.slice(5):routeProductChoiceKey(p.name)===specific.key));
}
function routeChoiceLabel(key){
 return routeCategoryProductFilters.get(key)?.label||routeCategoryGroups.find(g=>g[0]===key)?.[2]||key;
}
// Full coverage requires all actual product choices at one pickup. Broad categories are
// intentionally broad until the buyer refines them to a named product.
function routeOfferScopeReady(){return !cloudMarketError&&marketCurrent?.key===marketKey(marketScope())}
function routeSameStopModel(d,nearby=false){
 const stars=new Map(),groups=[],partials=[],choices=new Map(),optionStars=new Map(),productStars=new Map();
 // A selection may reload pinned data without changing the route search scope.
 // Keep the already loaded scope usable instead of briefly removing recommendations.
 if(!d?.ready||!routeCategorySet.size||!routeOfferScopeReady())return {stars,groups,partials,choices,optionStars,productStars};
 const wanted=[...routeCategorySet],words=query.toLowerCase().split(/[,; ]+/).filter(Boolean);
 const scoped=nearby?nearbyItems(nearbyBaseItems(),false,true):marketScopedProducts();
 if(nearby)for(const p of scoped){const key=categoryGroupKey(p),name=routeProductChoiceKey(p.name);if(!routeCategorySet.has(key)||!name)continue;if(!choices.has(key))choices.set(key,new Map());choices.get(key).set(name,p.name)}
 const eligible=scoped.filter(p=>(nearby||buyerTripReplanMatches(p))&&offerVisible(p.i)&&precisePickup(p)&&p.sellerId&&!myPublication(p)&&available(p.i)>=1&&(!p.testOffer||stripeSandboxAllowed));
 for(const g of pickupGroups(eligible)){
  const initialKeys=new Set(g.entries.map(categoryGroupKey));if(!wanted.some(k=>initialKeys.has(k)))continue;
  const km=nearby?0:routeDistance(g.product);if(!nearby&&km>radius)continue;
  const entries=nearby?g.entries:g.entries.filter(p=>offerAvailableOnRoute(p,d.selection,d.plan)).map(p=>({...p,routeKm:km}));
  const keys=new Set(entries.map(categoryGroupKey));
  for(const p of entries){const key=categoryGroupKey(p),name=routeProductChoiceKey(p.name);if(!routeCategorySet.has(key)||!name)continue;if(!choices.has(key))choices.set(key,new Map());if(!choices.get(key).has(name))choices.get(key).set(name,p.name)}
  if(entries.length<2)continue;
  const matched=new Set(entries.filter(routeCategoryMatches).map(categoryGroupKey));
  if(words.length&&!entries.some(p=>routeCategoryMatches(p)&&words.some(w=>String(p.name||'').toLowerCase().includes(w))))continue;
  for(const key of wanted){
   if(wanted.length<2||!wanted.every(k=>k===key||matched.has(k)))continue;
   if(!optionStars.has(key))optionStars.set(key,new Set());
   for(const p of entries)if(categoryGroupKey(p)===key)optionStars.get(key).add(routeProductChoiceKey(p.name));
  }
  if(matched.size===wanted.length){
   for(const key of keys)if(!routeCategorySet.has(key))stars.set(key,(stars.get(key)||0)+1);
   for(const p of entries){const key=categoryGroupKey(p);if(routeCategorySet.has(key))continue;if(!productStars.has(key))productStars.set(key,new Set());const set=productStars.get(key);set.add('icon:'+categoryOfferIcon(p));set.add(routeProductChoiceKey(p.name));}
   if(wanted.length>=2)groups.push({...g,entries,matched:[...matched],missing:[]});
  }else if(matched.size>=2){partials.push({...g,entries,matched:[...matched],missing:wanted.filter(k=>!matched.has(k))})}
 }
 return {stars,groups,partials,choices,optionStars,productStars};
}
function routeSpecificFilters(model){
 let h='';
 for(const key of routeCategorySet){
  const current=routeCategoryProductFilters.get(key),names=new Map(model?.choices.get(key)||[]);
  if(current&&!names.has(current.key))names.set(current.key,current.label);
  // A buyer can explicitly ask for milk even if a seller only has cheese/curd.
  if(page!==0&&key==='dairy'&&!names.has('piens'))names.set('piens','Piens');
  if(names.size<2&&!current&&key!=='dairy')continue;
  const category=routeCategoryGroups.find(g=>g[0]===key)?.[2]||key,starred=model?.optionStars.get(key);
  h+='<div class="route-specific-row"><label for="routeSpecific-'+key+'">'+esc(category)+'</label><select id="routeSpecific-'+key+'" data-category="'+key+'" onchange="routeSetSpecificProduct(this.dataset.category,this.value,this.options[this.selectedIndex].dataset.name)"><option value="">Visa kategorija</option>'+[...names].sort((a,b)=>a[1].localeCompare(b[1],'lv')).map(([name,label])=>'<option value="'+esc(name)+'" data-name="'+esc(label)+'" '+(current?.key===name?'selected':'')+'>'+(starred?.has(name)?'✦ ':'')+esc(label)+'</option>').join('')+'</select></div>';
 }
 return h;
}
function routeSetSpecificProduct(key,value,label){
 if(!routeCategorySet.has(key))return;
 if(!value)routeCategoryProductFilters.delete(key);else {const row=routeCatalogValidate({group:key,value,label});if(row)routeCategoryProductFilters.set(key,{key:row.value,label:row.label})}
 filterPreferenceSave();refreshRouteResults();
}
function routeCategoryLabel(key,label,model){
 const count=model?.stars.get(key)||0;return (routeCategoryProductFilters.get(key)?.label||label)+(count?' · Pieejams vienā pieturā ar visām pašreizējām izvēlēm':'');
}
function routeSameStopHint(model){
 if(!model||!routeCategorySet.size)return '';
 const n=routeCategorySet.size;
 let h=model.stars.size?'<small><span class="laukur-tip-mark" aria-hidden="true">✦</span> Šī kategorija pieejama kopā ar visām pašreizējām izvēlēm vienā pieturā. Lai precizētu konkrētu produktu, izvēlies tā nosaukumu zem kategorijām.</small>':'';
 if(n>=2&&model.groups.length)h+='<button type="button" class="wide route-step-secondary" onclick="'+(page===0?"nearbyOpenStep(\'offers\')":"routePreviewOffers()")+'">✦ Visas '+n+' izvēles vienā pieturā · '+model.groups.length+'</button>';
 else if(n>=2&&marketScopeReady())h+='<small>Pašlaik nav vienas pieturas ar visām '+n+' izvēlēm.</small>';
 if(model.partials.length)h+='<small>'+model.partials.length+' pieturās pieejamas vairākas, bet ne visas izvēles.</small>';
 return h;
}
function routeCatalogSelectionText(){return routeCategorySet.size?'Atlasīts: '+[...routeCategorySet].map(routeChoiceLabel).join(', '):''}
function routeCategoryButtons(model){
 const tab=routeCatalogActiveTab();
 return '<div class="route-catalog-tabs" role="group" aria-label="Produktu katalogs"><button type="button" id="routeCatalogRecentTab" aria-pressed="'+(tab==='recent')+'" onclick="routeSetCatalogTab(\'recent\')"><span aria-hidden="true">◷</span> Nesenie</button><button type="button" id="routeCatalogAllTab" aria-pressed="'+(tab==='all')+'" onclick="routeSetCatalogTab(\'all\')"><span aria-hidden="true">▦</span> Visi</button></div><div class="route-catalog-search" id="routeCatalogSearch" '+(tab==='all'?'':'hidden')+'><label for="routeQuery">Meklēt produktu (pēc izvēles)</label><input id="routeQuery" placeholder="Zemenes, olas, medus..." value="'+esc(query)+'" oninput="query=this.value;refreshRouteResults()"></div><div class="route-catalog-query-active" id="routeCatalogQueryActive" '+(tab==='recent'&&query.trim()?'':'hidden')+'><small id="routeCatalogQueryText">'+esc(query.trim())+'</small><button type="button" aria-label="Notīrīt produkta meklēšanu" onclick="routeClearQuery()">×</button></div><small class="route-catalog-selection" id="routeCatalogSelection">'+esc(routeCatalogSelectionText())+'</small><div class="route-catalog-content" id="routeCatalogContent">'+routeCatalogGrid(model)+'</div><div class="route-specific-filters" id="routeSpecificFilters">'+routeSpecificFilters(model)+'</div><div class="route-same-stop-hint" id="routeSameStopHint">'+routeSameStopHint(model)+'</div>';
}
function routeClearQuery(){query='';const field=$('routeQuery');if(field)field.value='';refreshRouteResults()}
function routePaintCategories(model){
 const grid=$('routeCatalogContent');if(!grid)return;
 const tab=routeCatalogActiveTab(),search=$('routeCatalogSearch'),activeQuery=$('routeCatalogQueryActive'),queryText=$('routeCatalogQueryText');if(search)search.hidden=tab!=='all';if(activeQuery)activeQuery.hidden=tab!=='recent'||!query.trim();if(queryText)queryText.textContent=query.trim();const selection=$('routeCatalogSelection');if(selection)selection.textContent=routeCatalogSelectionText();$('routeCatalogRecentTab')?.setAttribute('aria-pressed',String(tab==='recent'));$('routeCatalogAllTab')?.setAttribute('aria-pressed',String(tab==='all'));
 const html=routeCatalogGrid(model);if(grid.dataset.rendered!==html){
  const focus=grid.contains(document.activeElement)?document.activeElement?.dataset.choiceId:null,scroll=grid.dataset.tab===tab?grid.scrollTop:0;
  grid.innerHTML=html;grid.dataset.rendered=html;grid.dataset.tab=tab;grid.scrollTop=scroll;
  if(focus)[...grid.querySelectorAll('[data-choice-id]')].find(b=>b.dataset.choiceId===focus)?.focus({preventScroll:true});
 }
 const specifics=$('routeSpecificFilters');if(specifics){const html=routeSpecificFilters(model);if(specifics.dataset.rendered!==html){const focus=document.activeElement?.id;specifics.innerHTML=html;specifics.dataset.rendered=html;if(focus?.startsWith('routeSpecific-'))$(focus)?.focus({preventScroll:true})}}
 const hint=$('routeSameStopHint');if(hint){const html=routeSameStopHint(model);if(hint.innerHTML!==html)hint.innerHTML=html}
}
function routeToggleCategory(key){
 if(key==='all'){routeCategorySet.clear();routeCategoryProductFilters.clear()}else if(routeCategoryGroups.some(g=>g[0]===key)){if(routeCategorySet.has(key)){routeCategorySet.delete(key);routeCategoryProductFilters.delete(key)}else routeCategorySet.add(key)}else return;
 filterPreferenceSave();refreshRouteResults();
}
function routeFilterSummary(){return radius+' km · '+(buyerTripReplanIntent?.filter?'Plānotās preces'+(routeCategorySet.size?' · ':''):'')+(routeCategorySet.size?routeRankedCategories().filter(g=>routeCategorySet.has(g[0])).map(g=>routeChoiceLabel(g[0])).join(', '):buyerTripReplanIntent?.filter?'': 'Visi produkti')+(query.trim()?' · '+query.trim():'')}
function routeFilters(d){
 return '<div class="route-filter-fields"><label for="routeRadius">Attālums no maršruta</label><select id="routeRadius" onchange="routeSetRadius(this.value)">'+[1,5,10,20].map(n=>'<option value="'+n+'" '+(radius===n?'selected':'')+'>'+n+' km</option>').join('')+'</select><div class="route-filter-catalog"><label>Produktu kategorijas</label>'+routeCategoryButtons(d?.sameStop)+'</div></div><p class="route-summary-info">Attālums mērīts taisnā līnijā līdz maršrutam.</p>';
}
function routeClearFilters(){if(buyerTripReplanIntent)buyerTripReplanIntent.filter=false;query='';routeCategorySet.clear();routeCategoryProductFilters.clear();const r=$('routeRadius'),q=$('routeQuery');if(r)r.value=5;if(q)q.value='';routeSetRadius(5)}
function routeUnavailableNote(){return '<p class="route-screen-note">Vispirms norādi sākumpunktu un galamērķi un aprēķini maršrutu.</p><button type="button" class="wide route-step-secondary" onclick="routeNavigateStep(1)">Atvērt maršrutu</button>'}
function routeMapContent(d){
 if(!d.ready)return routeUnavailableNote();
 return buyerTripReplanNote()+'<div class="route-summary"><div><strong>'+routeKm(d.shown.distance/1000)+'</strong><small>'+(d.shown===routeData?'Attālums':'Attālums ar pieturām')+'</small></div><div><strong>'+routeTime(routeTotalSeconds(d))+'</strong><small>'+(d.plan?'Ar saņemšanas pauzēm':'Aptuvenais braukšanas laiks')+'</small></div></div>'+routeAutomaticStatus(d)+map(routeMapItems(d))+'<p class="route-summary-info">Maršruts no OSRM (bez tiešsaistes satiksmes datiem). Produktu attālums mērīts taisnā līnijā līdz maršrutam.</p>'+(cloudUser?cloudMarketStatus():'')+'<button type="button" class="wide" onclick="routeNavigateStep(3)">Skatīt piedāvājumus ('+d.items.length+')</button>';
}
function routeProductKey(p){return p.testOffer?'fixture:'+p.testId:p.cloud?'cloud:'+p.cloudId:'demo:'+p.i}
let routeNavigationMode='';
function routeResetOfferDetail(){routeOfferDetailKey=null;routeOfferGridScroll=0;routeNavigationMode=''}
let routeOfferSort='stops',routeOfferOrderSignature='',routeOfferOrderMemory=new Map();
function routeSetOfferSort(value){if(!['stops','time','price'].includes(value))return;routeOfferSort=value;filterPreferenceSave();routeOfferOrderSignature='';routeOfferOrderMemory.clear();refreshRouteResults()}
function routeOfferStableLayout(){
 const signature=JSON.stringify([routeData?.key,radius,[...routeCategorySet].sort(),[...routeCategoryProductFilters].map(([key,v])=>[key,v.key]).sort(),query,stopDeparture,stopWait,routeOfferSort,testOffersEnabled]);
 if(signature!==routeOfferOrderSignature){routeOfferOrderSignature=signature;routeOfferOrderMemory.clear()}
}
function routeRememberOrder(items,order,keyFor){
 // Existing cards keep their order; newly loaded cards append, rather than jumping ahead.
 for(const item of items){const key=keyFor(item);if(!order.has(key))order.set(key,order.size)}
 return [...items].sort((a,b)=>order.get(keyFor(a))-order.get(keyFor(b)));
}
function routeStableOfferGroups(ordered,section){
 const groups=routeOfferGroups(ordered);
 if(!routeOfferOrderMemory.has(section))routeOfferOrderMemory.set(section,{groups:new Map(),products:new Map()});
 const memory=routeOfferOrderMemory.get(section);
 return routeRememberOrder(groups,memory.groups,g=>g.key).map(g=>{
  if(!memory.products.has(g.key))memory.products.set(g.key,new Map());
  return {...g,entries:routeRememberOrder(g.entries,memory.products.get(g.key),item=>item.p.cloudId||item.p.testId||'local:'+item.p.i)};
 });
}
function routeOfferSortControl(){
 return '<div class="route-offer-sort"><label for="routeOfferSort">Kārtot pēc</label><select id="routeOfferSort" onchange="routeSetOfferSort(this.value)">'+[['stops','Mazāk pieturu'],['time','Ātrāk sasniedzami'],['price','Lētākie (salīdzināmi)']].map(([value,label])=>'<option value="'+value+'" '+(routeOfferSort===value?'selected':'')+'>'+label+'</option>').join('')+'</select></div>'+(routeOfferSort==='price'?'<small>Salīdzina vienādu produktu un mērvienību komplektus, pa vienai vienībai.</small>':'');
}
function routeOrderedOffers(d){
 const departure=new Date(stopDeparture||defaultDeparture()).getTime();
 return d.items.map(p=>{
  const arrival=offerArrivalEstimate(p,d.selection,d.plan),stamp=arrival?.getTime();
  return {p,seconds:Number.isFinite(stamp)&&Number.isFinite(departure)?Math.max(0,(stamp-departure)/1000):Infinity};
 }).sort((a,b)=>a.seconds-b.seconds||a.p.routeKm-b.p.routeKm||String(a.p.name).localeCompare(String(b.p.name),'lv')||a.p.i-b.p.i);
}
function routeOfferGroups(ordered){
 const active=new Set(cloudTripItems().filter(x=>x.product&&precisePickup(x.product)&&(x.booked||offerVisible(x.i)&&x.amount<=available(x.i))).map(x=>pickupGroupKey(x.product)));
 const groups=pickupGroups(ordered,x=>x.p).map(g=>{
  const prices=new Map();
  for(const {p} of g.entries){const k=JSON.stringify([String(p.name).trim().toLocaleLowerCase('lv'),nearbyUnitKey(p)]),price=Number(p.price);if(!prices.has(k)||price<prices.get(k))prices.set(k,price)}
  return {...g,coverage:pickupDistinctNames(g.entries.map(x=>x.p)),existing:active.has(g.key),seconds:g.entries[0].seconds,signature:JSON.stringify([...prices.keys()].sort()),price:[...prices.values()].reduce((sum,p)=>sum+p,0)};
 });
 const eta=(a,b)=>(a.seconds-b.seconds)||a.product.routeKm-b.product.routeKm||a.key.localeCompare(b.key);
 return groups.sort((a,b)=>{
  if(routeOfferSort==='time')return eta(a,b);
  if(routeOfferSort==='price')return b.coverage-a.coverage||a.signature.localeCompare(b.signature,'lv')||a.price-b.price||eta(a,b);
  return Number(b.existing)-Number(a.existing)||b.coverage-a.coverage||eta(a,b);
 });
}
function routeOfferGroupsHTML(ordered,coverage=null,section='remaining'){
 let html='',singles=[];
 const flush=()=>{if(singles.length){html+='<div class="route-offer-grid" aria-label="Piedāvājumi">'+singles.map(item=>routeOfferTile(item)).join('')+'</div>';singles=[]}};
 for(const g of routeStableOfferGroups(ordered,section)){
  if(g.entries.length===1){singles.push(g.entries[0]);continue}
  const time=Number.isFinite(g.seconds)?'≈ '+routeTime(g.seconds)+' līdz pieturai':'Laiks nav zināms';
  const match=coverage?.get(g.key),missing=match?.missing||[];
  flush();html+='<section class="pickup-group-section">'+pickupGroupHeader(g,g.entries.length,time)+(missing.length?'<small class="route-match-missing">Trūkst: '+esc(missing.map(routeChoiceLabel).join(', '))+'</small>':'')+'<div class="route-offer-grid" aria-label="Produkti vienā pieturā">'+g.entries.map(item=>routeOfferTile(item,false,!!match&&!routeCategoryMatches(item.p))).join('')+'</div></section>';
 }
 flush();return html;
}
function routeSelectedGroupsHTML(selected){
 return pickupGroups(selected,x=>x.p).map(g=>{
  const cards=g.entries.map(({p})=>routeSelectedOfferCard(p)).join('');
  if(g.entries.length===1)return cards;
  const total=g.entries.reduce((sum,{p})=>{const s=cloudTrip.get(p.cloudId),o=cloudTripReservation(s);return sum+Number(o?o.quantity:s?.amount||0)*Number(p.price)},0);
  return '<section class="pickup-group-section">'+pickupGroupHeader(g)+cards+'<div class="route-total"><span>Kopā vienā pieturā</span><strong>€'+total.toFixed(2)+'</strong></div></section>';
 }).join('');
}
function pickupSavingsHTML(selection){
 if(!selection?.stops)return '';
 const count=selection.stops.reduce((sum,g)=>sum+g.items.length,0),saved=count-selection.stops.length;
 return saved>0?'<small class="pickup-saving-note">'+count+' produkti · '+selection.stops.length+' '+(selection.stops.length===1?'pietura':'pieturas')+' · par '+(saved*stopWait)+' min mazāk saņemšanai nekā katram produktam atsevišķi.</small>':'';
}
function routeOfferTile(item,showTime=true,extra=false){
 const {p,seconds}=item,selected=p.cloud?cloudTrip.has(p.cloudId):db.cart.some(o=>o.i===p.i);
 const time=Number.isFinite(seconds)?'≈ '+routeTime(seconds):'Laiks nav zināms';
 const price=p.price!=null&&Number.isFinite(Number(p.price))?'€'+Number(p.price).toFixed(2):'',unit=String(p.unit||'').trim();
 return '<button type="button" class="route-offer-tile'+(extra?' route-extra-tile':'')+(!showTime?' route-group-tile':'')+(selected?' is-selected':'')+(p.testOffer?' is-test-offer':'')+'" id="routeOfferTile'+p.i+'" onclick="routeTogglePotential('+p.i+')" aria-pressed="'+selected+'" '+(!routePotentialCanToggle(p)?'disabled':'')+' aria-label="'+esc(p.name+(price?', '+price+(unit?' / '+unit:''):'')+', '+time+(p.testOffer?', testa piedāvājums':'')+(selected?', pievienots maršrutam':''))+'">'+(selected?'<span class="route-tile-check" aria-hidden="true">✓</span>':p.testOffer?'<span class="test-tile-badge" aria-hidden="true">T</span>':'')+'<span class="route-tile-icon" aria-hidden="true">'+esc(p.icon||'🧺')+'</span><strong class="route-tile-name">'+esc(p.name)+'</strong>'+(price?'<span class="route-tile-price">'+esc(price)+(unit?'<span class="route-tile-unit">/'+esc(unit)+'</span>':'')+'</span>':'')+(extra?'<span class="route-tile-extra">Papildu</span>':'')+(showTime?'<small>'+esc(time)+'</small>':'')+'</button>';
}
function routePotentialCanToggle(p){
 if(!p||!p.cloud||!cloudUser||cloudOrderAction)return false;
 const s=cloudTrip.get(p.cloudId);if(s)return !cloudTripLocked(s);
 return !myPublication(p)&&precisePickup(p)&&cloudContextVisible(p.i)&&available(p.i)>=1&&(!p.testOffer||stripeSandboxAllowed);
}
function routeTogglePotential(i){
 if(page!==1||!routeData||routePicking())return false;
 const p=db.products[i];if(!routePotentialCanToggle(p&&{...p,i}))return false;
 routeCancelOfferPreview();cloudToggleTrip(i);return true;
}
function routeOpenOffer(i){return routeTogglePotential(i)}
function routeSelectedProducts(){
 return routeTripItems().filter(o=>o.product).map(o=>{const p=db.products[o.i];return {...(o.booked?{...p,...o.product}:o.product),i:o.i,routeKm:routeDistance(o.product)}});
}
let routeReviewMapOnly=false;
function routeMapItems(d){
 const step=routeCurrentStep();
 if(d.plan?.directPickup){routeReviewMapOnly=true;return routeSelectedProducts().filter(p=>productCoords(p))}
 // Retain the current map mode when its panel is minimized.
 if(step!==0)routeReviewMapOnly=step===6||step===4;
 if(routePicking())return d.items;
 const byId=new Map((routeReviewMapOnly?[]:d.items).map(p=>[p.cloudId||'local:'+p.i,p]));
 for(const p of routeSelectedProducts())if(productCoords(p))byId.set(p.cloudId||'local:'+p.i,p);
 return [...byId.values()];
}
function routeScrollToSelected(){$('routeSelectedOffers')?.scrollIntoView({block:'start',behavior:'smooth'})}
function routeSelectedOfferCard(p){
 const s=cloudTrip.get(p.cloudId);if(!s)return '';
 const o=cloudTripReservation(s),locked=cloudTripLocked(s),live=db.products[p.i],eligible=!locked&&live&&cloudContextVisible(p.i)&&available(p.i)>=1&&!myPublication(live)&&(!p.testOffer||stripeSandboxAllowed);
 const n=o?Number(o.quantity):eligible?cloudDesired(p.i):s.amount;
 return '<article class="route-offer route-selected-card'+(p.testOffer?' test-offer-card':'')+'" id="routeOffer'+p.i+'"><div class="route-offer-heading">'+offerProductVisual(p,'route')+'<div class="route-offer-main"><b>'+esc(p.name)+'</b><small>'+esc(p.seller)+'</small><small class="pickup-location">📍 '+esc(p.place||'')+'</small><small>€'+Number(p.price).toFixed(2)+' / '+esc(p.unit)+'</small></div>'+(!locked?'<button type="button" class="basket-remove" aria-label="Noņemt produktu no maršruta" onclick="routeTogglePotential('+p.i+')" '+(cloudOrderAction?'disabled':'')+'>×</button>':'')+'</div>'+productDescriptionHTML(p,true)+(p.testOffer?'<p class="test-offer-note">Izdomāts piedāvājums. Saņemšanas vieta ir ilustratīva.</p>':'')+'<div class="route-quantity-row"><label>Daudzums</label><div class="route-qty"><button type="button" id="cloudMinus'+p.i+'" onclick="cloudChangeQty('+p.i+',-1)" aria-label="Samazināt" '+(!eligible||cloudOrderAction||n<=1?'disabled':'')+'>−</button><output id="cloudQty'+p.i+'">'+n+'</output><button type="button" id="cloudPlus'+p.i+'" onclick="cloudChangeQty('+p.i+',1)" aria-label="Palielināt" '+(!eligible||cloudOrderAction||n>=Math.floor(available(p.i))?'disabled':'')+'>+</button></div></div><div class="route-total"><span>Kopā</span><strong id="cloudTotal'+p.i+'">€'+(n*Number(p.price)).toFixed(2)+'</strong></div>'+(o?'<small>✓ '+esc(cloudStatusLabels[o.status])+'</small>'+cloudPlanReservationAction(o):locked?'<small>Gaida rezervācijas statusu.</small>':!eligible?'<small>Piedāvājums izvēlētajā laikā nav pieejams.</small>':'<button type="button" class="wide" onclick="cloudReserveOne('+p.i+')" '+(cloudOrderAction||routeTripWaiting()?'disabled':'')+'>Rezervēt</button>')+cloudFeedbackHTML(p.cloudId)+'</article>';
}
function routeBackToOffers(){
 const key=routeOfferDetailKey,scroll=routeOfferGridScroll;
 const previous=routeMatches().find(p=>routeProductKey(p)===key);
 routeOfferDetailKey=null;refreshRouteResults();
 const body=$('routeFlowBody');if(body)body.scrollTop=scroll;
 if(previous)$('routeOfferTile'+previous.i)?.focus({preventScroll:true});
}
function routeProductsContent(d){
 if(!d.ready)return routeUnavailableNote();
 routeOfferStableLayout();
 const status=cloudMarketLoading&&!routeOfferScopeReady()?'<p role="status">Ielādē piedāvājumus…</p>':cloudMarketError?cloudMarketStatus():marketTruncated?'<p role="status">Rādīta daļa maršruta piedāvājumu. Samazini meklēšanas rādiusu.</p>':'';
 const groups=d.sameStop?.groups||[],partials=d.sameStop?.partials||[],keys=new Set([...groups,...partials].map(g=>g.key)),remaining=d.items.filter(p=>!keys.has(pickupGroupKey(p))),n=routeCategorySet.size;
 const section=(items,label,star=false)=>items.length?'<div class="route-same-stop-heading"><h3>'+(star?'<span class="laukur-tip-mark" aria-hidden="true">✦</span> ':'')+label+'</h3><span class="sell-count">'+items.length+'</span></div>'+routeOfferGroupsHTML(routeOrderedOffers({...d,items:items.flatMap(g=>g.entries)}),new Map(items.map(g=>[g.key,g])),star?'complete':'partial:'+items[0].matched.length):'';
 let featured=section(groups,'Visas '+n+' izvēles vienā pieturā',true);
 for(let count=n-1;count>=2;count--)featured+=section(partials.filter(g=>g.matched.length===count),count+' no '+n+' izvēlēm vienā pieturā');
 const note=n>=2&&routeOfferScopeReady()&&!groups.length?'<p class="route-screen-note">Nav atrasta viena pietura ar visām '+n+' izvēlēm.</p>':'';
 return buyerTripReplanNote()+status+routeOfferSortControl()+note+featured+(remaining.length?(featured?'<h3>Pārējie piedāvājumi</h3>':'')+routeOfferGroupsHTML(routeOrderedOffers({...d,items:remaining})):!featured?'<p class="route-screen-note">Nav atbilstošu piedāvājumu.</p>':'');
}
function routeReviewContent(d){
 if(!d.ready)return routeUnavailableNote();
 return cloudTrip.size?'<div id="routeSelectedOffers" class="route-primary-products">'+cloudTripView(true)+'</div>':'<div id="routeSelectedOffers" class="route-primary-products"><h3>Maršrutam atzīmētie produkti</h3><p class="route-screen-note">Vēl nav atzīmētu produktu.</p><button type="button" class="wide route-step-secondary" onclick="routeNavigateStep(3)">Skatīt piedāvājumus</button>'+cloudFeedbackHTML()+'</div>';
}
// External navigation is released only for actual active reservation records, not button clicks.
function routeNavigationPoint(p){return Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180}
function routeNavigationState(d){
 const entries=routeTripEntries(),total=entries.length;
 let sent=0,waiting=0,sendable=0;
 for(const [key,s] of entries){
  const found=cloudTripReservation(s),o=found&&cloudOrderById(found.id);
  if(o&&o.buyer_id===cloudUser?.id&&(o.product_id||'reservation:'+o.id)===key&&['pending','confirmed'].includes(o.status)){sent++;if(o.status==='pending')waiting++;continue}
  const p=db.products[s.i];if(!s.reservationId&&!cloudTripLocked(s)&&p?.cloud&&p.cloudId===key&&cloudContextVisible(s.i)&&!myPublication(p)&&Number.isInteger(s.amount)&&s.amount>=1&&s.amount<=available(s.i)&&(!p.testOffer||stripeSandboxAllowed))sendable++;
 }
 const calculated=!!(d.ready&&d.plan&&d.selection&&d.plan.key===d.selection.key&&d.selection.stops.length&&d.selection.excluded.length===0&&d.selection.stops.reduce((n,g)=>n+g.items.length,0)===total&&d.plan.stops.length===d.selection.stops.length&&routeNavigationPoint(routeData?.start)&&routeNavigationPoint(routeData?.end)&&d.plan.stops.every(g=>routeNavigationPoint(g.point)));
 const ready=!!(cloudUser&&cloudOrdersReady&&!cloudOrdersError&&!cloudOrderAction);
 return {total,sent,waiting,sendable,calculated,ready,enabled:ready&&calculated&&total>0&&sent===total,canSend:ready&&connectionReady()&&calculated&&sendable>0&&sent+sendable===total};
}
function routeFitSentPlan(plan){
 if(!activeMap||activeMapMode!==1||!plan?.line?.length)return;
 const pts=[...plan.line,...plan.stops.map(s=>s.point)].filter(routeNavigationPoint);if(!pts.length)return;
 const size=activeMap.getSize(),sheet=$(plan.directPickup?'routeTopSummary':'routeFlowSheet')?.getBoundingClientRect(),mapRect=$('laukurMap')?.getBoundingClientRect();
 let right=28,bottom=32,top=Math.min(100,size.y*.18);
 if(sheet&&mapRect&&sheet.width&&sheet.height){
  if(size.x>=600&&sheet.left>mapRect.left+size.x*.35)right=Math.max(28,Math.min(size.x*.65,mapRect.right-sheet.left+15));
  else if(plan.directPickup)top=Math.max(top,Math.min(size.y*.55,sheet.bottom-mapRect.top+15));
  else bottom=Math.max(32,Math.min(size.y*.72,mapRect.bottom-sheet.top+14));
 }
 activeMap.fitBounds(pts,{paddingTopLeft:[24,top],paddingBottomRight:[right,bottom],maxZoom:15,animate:panelMotionAllowed()});
}
async function routeSendFromStops(){
 if(routeCurrentStep()!==4&&!(routeCurrentStep()===0&&routeDirectPickupMatches()))return;
 const d=routeDashboard(),state=routeNavigationState(d);
 if(!state.canSend)return;
 const uid=cloudUser?.id,route=routeData,planKey=d.plan?.key;
 const sent=await cloudReserveTrip();
 if(!sent||cloudUser?.id!==uid||page!==1||routeData!==route||routeCurrentStep()!==4)return;
 requestAnimationFrame(()=>{
  if(cloudUser?.id!==uid||page!==1||routeData!==route||routeCurrentStep()!==4)return;
  const plan=activeStopPlan();if(plan?.key===planKey)routeFitSentPlan(plan);
 });
}
function routeSendDirectIfRequested(){
 const direct=routeDirectPickup;
 if(!connectionReady()){if(direct)direct.sendIntent=null;return}
 if(!direct?.sendIntent||page!==1||routeCurrentStep()!==4||!routeDirectPickupMatches())return;
 const intent=JSON.stringify([cloudUser?.id,[...cloudTrip].map(([id,t])=>[id,t.amount,t.reservationId||null])]),expected=direct.sendIntent;
 if(intent!==expected){direct.sendIntent=null;return}
 const d=routeDashboard();if(d.plan?.directPickup&&routeNavigationState(d).canSend){direct.sendIntent=null;routeSendFromStops()}
}
function routeNavigationTargets(d){
 if(d.plan.directPickup){const p=d.plan.stops[0];return [{point:p.point,label:p.seller+(p.place?' · '+p.place:'')}]}
 return [...d.plan.stops.map((s,i)=>({point:s.point,label:'Pietura '+(i+1)+' · '+s.seller+(s.place?' · '+s.place:'')})),{point:routeData.end,label:'Galamērķis · '+to}];
}
function routeGoogleSegments(d){
 const targets=routeNavigationTargets(d),segments=[];
 // Google Maps mobile browsers support three intermediate waypoints. Split without losing stops.
 let origin=routeData.start;
 for(let i=0;i<targets.length;i+=4){
  const group=targets.slice(i,i+4),last=group[group.length-1],params=new URLSearchParams({api:'1',origin:origin.join(','),destination:last.point.join(','),travelmode:'driving',dir_action:'navigate'});
  if(group.length>1)params.set('waypoints',group.slice(0,-1).map(p=>p.point.join(',')).join('|'));
  segments.push({url:'https://www.google.com/maps/dir/?'+params.toString(),label:last.label});origin=last.point;
 }
 return segments;
}
function routeWazeSegments(d){
 return routeNavigationTargets(d).map(s=>({label:s.label,url:'https://www.waze.com/ul?'+new URLSearchParams({ll:s.point.join(','),navigate:'yes',utm_source:'Laukur'}).toString()}));
}
function routeOpenNavigation(provider,index=null){
 if((routeCurrentStep()!==4&&!(routeCurrentStep()===0&&routeDirectPickupMatches()))||!['google','waze'].includes(provider))return;
 const d=routeDashboard();if(!routeNavigationState(d).enabled){refreshRouteResults();return}
 const links=provider==='google'?routeGoogleSegments(d):routeWazeSegments(d);
 if(index===null&&(provider==='google'||d.plan.directPickup)&&links.length===1){window.open(links[0].url,'_blank','noopener,noreferrer');return}
 if(index===null){
  routeNavigationMode=routeNavigationMode===provider?'':provider;refreshRouteResults();
  if(routeNavigationMode)$('routeNavigationOptions')?.scrollIntoView({block:'end',behavior:'smooth'});
  return;
 }
 if(Number.isInteger(index)&&links[index])window.open(links[index].url,'_blank','noopener,noreferrer');
}
function routeNavigationContent(d){
 const s=routeNavigationState(d);
 if(!s.total)return '';
 let status=cloudOrderAction?'Nosūta rezervācijas…':cloudOrdersError?'Rezervāciju statusu neizdevās pārbaudīt.':!s.ready?'Pārbaudām rezervāciju statusu.':s.sent===s.total?'✓ Rezervācijas nosūtītas ('+s.sent+'/'+s.total+')':s.sent?'Nosūtītas '+s.sent+' no '+s.total+' rezervācijām.':'Vispirms nosūti rezervācijas.';
 const hint=s.enabled?(s.waiting?s.waiting+' rezervācijām vēl jāsaņem apstiprinājums. Pirms došanās pārbaudi pirkumu statusu.':'Vari atvērt navigāciju.'):s.ready&&!s.canSend?(s.calculated?'Pārskati produktu pieejamību un rezervāciju statusu sadaļā Pārskats.':'Pārbaudi, vai visas pieturas ir iekļautas aprēķinātajā maršrutā.'):'Navigācija būs pieejama pēc visu rezervāciju nosūtīšanas.';
 let h='<div class="route-navigation-status" role="status"><strong>'+esc(status)+'</strong><small>'+esc(hint)+'</small></div>'+cloudFeedbackHTML();
 if(s.enabled&&routeNavigationMode){
  const google=routeNavigationMode==='google',links=google?routeGoogleSegments(d):routeWazeSegments(d);
  h+='<section class="route-navigation-options" id="routeNavigationOptions"><h3>'+(google?'Google Maps · maršruta posmi':'Waze · navigācija pa pieturām')+'</h3><p>'+(google?'Atver posmus secīgi, lai nepazaudētu nevienu pieturu.':'Pēc saņemšanas atgriezies KlauKur un atver nākamo pieturu. Seko secībai.')+'</p>'+links.map((link,i)=>'<button type="button" class="route-step-secondary" onclick="routeOpenNavigation(\''+routeNavigationMode+'\','+i+')">'+esc((google?'Posms '+(i+1)+' · ':'')+link.label)+' ↗</button>').join('')+'</section>';
 }
 return h;
}
// Brand icons from the official Google Play app listings, embedded to avoid third-party requests.
// Google Maps: com.google.android.apps.maps; Waze: com.waze.
const routeNavigationIcons={google:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAYAAAA+VemSAABuhklEQVR4Ae3AA6AkWZbG8f937o3IzKdyS2Oubdu2bdu2bdu2bWmMnpZKr54yMyLu+Xa3anqmhztr1a/aNlddddX/RgRXXXXV/1YEV1111f9WBFddddX/VgRXXXXV/1YEV1111f9WBFddddX/VgRXXXXV/1YEV1111f9WBFddddX/VgRXXXXV/1YEV1111f9WBFddddX/VgRXXXXV/1YEV1111f9WBFddddX/VgRXXXXV/1YEV1111f9WBFddddX/VgRXXXXV/1YEV1111f9WBFddddX/VgRXXXXV/1YEV1111f9WVK76H81MGAEBaSAI7mdGCYAgsY2coCQQAApzRXCFgMAWtnCAs1FDAKzaGpWgUEiSnp6r/sdCts1V/2MZSO6XQJIYCAA6xPOwyUycotTKZZmkDUBEQAiACWhuhBqdBYNBPQQkEJWr/udCts1V/3N5DQ5olWYBQDFRJkRCG3EUTGAKVsEIc4UMEgiABBqQwIRp1MMJup7WzzEVNRPThErDjKhuc9X/WMi2uep/LBskns2AgYRMcM9lAWAgQSSYKwRYYLBFBqiABeaZEgIwMDlxCYIreq76HwzZNlf9j7XiAIAEQBREYCoAxhghROGKwARJYhszR4Iwl8ngNHLDbmQf1BGYgK6jVS4r6wEORzi5yVX/YyHb5qr/sbwGCShAJJBcluAEaiUTMsFpQhAhIrisxRJREQUIEjCQBmPIxqwEOLHMgBgJhJghKlf9D0blqv/RlEAFYgJNHK3Mpb2e3d3C8gie/jTYX03ctT9x26XGnUfi7LpjLzsGgFlQc2RDS072I9dvm5tPVK4/0XF8s+OajeTENT3XnDDXLJZsFDMDVt2Mfc05bvPCSOKq/zbItrnqf6wn3XqOc2c7nva0DZ5ya8c952BvarQ6wGyg649hJwC2sZIrDEC6J4ERGAUrYA2MhpGJbmluXXTcJ6MQb3gS3uQMvMwtEzfe2HjoTT0vjCSu+m+DbJur/s0Gg1oSakQRALJhBChMfZI0OgJRWI4TtStUhAbIEkQASto0cfHcxFOf3Hjc303cdlsyuCMJXERGoUXQAjIKFqzbRBJYMCEmoCFSkBYtAgADk0wCibAggeYkEACJOcrGXiaXnBw5GRcDH3HzCV7hofCghyQvcyyIGRwV6Bs0LZmNHesZzA6PwBVvzVEb2S1gZvQJm2NCHHLUVaIt6Bq0avoQV/2bIdvmqn+zCajmsskjS0xEUKgAzIcB03PkiZglc4TGjuU4Mm10bAxnufvp5kl/W3ja44Pz54J1BjEL6MSKRgIuhaYgQ0whkoAQazeahQUTYgIaIgVp0SIAMDDJJJAICxKYZCQRBgkmYB0wCCagNagHyd/3S6bNxlvNFrzNmcZjXmLkkS82p6NjI2GKgRWVniDaRKhSRpgq1GkNPTTNKAnExMSaghFbXPVvhmybq/7tMrnkkYY5qTlMQA+XgAS2c5+IDaIVWMPRuETHxNF9Hbf+3j5/+2cjU5psMMm4Jq2IUWKisGwzrKAJmoIpggloCiwYZZqFBRNiAhoiBWnRIgAwMMkkkAgLEpgCBNjmfkZIYKDvzd76gAyxvQ9j6fnLU7CcVrzNsMMbvvTIW75Gx8bmEWW9ZnNulnmSsoJ+dgTaJ2ODZc5Z0NFi4oiRbj1jYxVwjKv+7ZBtc9W/3ZjQBRMwZZJTY1ag2DBM0G3AAENdsqcDzj5xzd2/vubCE1e0SA4XE2YDawdrzlBglFmpMWGaNgGYEKNEU9CASSYJxgK2aIIJkUBTMGEgGCUADEwyCSTCggQsSEHLJGnYRoAcKE3GQIkZR1uVo4TtJUyGvekSJ2py5/oEdxyDD9+aeI/XrJx5DDxkPeDZmoO2iUrQAw1Qg/kA9BNTMUmhJ7jq3wzZNlf9mx0Cm6MBWHeiJ9E6IZKDztQBxvXAxb/e455fWnHxacnRDhwdHxmzUfI0RrQIRjXWYdbqGDXDmpMxkoI0jBITYpRoBhMMBayg2TSJCWgK0iYVjBIABiaZBBJhQQKyyRBN0AIsgIQ0YViq4B4O1is2mtjRjMMNGHqo+7DJRQ7Hbc5tVm67sORVevNZbyhe9+X2KN0myhkXs2N7gtodsipr1jlj+2BGzA19x1X/Zsi2uerfbAkImNloaphkFQVnMJvEk3/lb7n9d/cY792iv6bnoO4zrAp9d4ZBM9yNNIIxKyvEoGSISosKmjGpkTYTYgImCqOEEQ2zLoEVNJsm0SQmRNqkglECwMAkk0AiLEhAbiRBFpGCFpCAldhmqoWZYf/okJjPKSliGJltFFZeM9YFi6NdapzgTlYcd+Np6y0uHYNvfml411ffZd5t0TmYxkaLjpm5bOpWVOZc9W+GbJur/u1WDeYFMmEYWc1n7CXs//JtrH/sL9hdn8DXLthXkMuerY1tpnlyYRxYT4VQT0alKZhKso5kFIzZkdkxlh4rmBBNYpSYXGhAClYhrKDZNIkmMSHSJhWMEgAGJpkEEmFBAoSxTSY0Q2KagAKpZLne43gLFqWw3ujZS2BI5l3PMBPNhfHSnXSbprZjtNk2Gzpkfd8hjzt1DYdpfvZlRt7iNRvrWSUuJXVryV7p6A432djkqn87ZNtc9W+XZvSaLJXaxPj7t3P+Z5/APbevuHj8BDvzYFwZzRasZ5XdoZHZ09c5bo2DGmTMsHqmUpkUDEDLjubCsm9YMCGaCqPE5EJKpGApsIJmkxFMQLNomFQwSgAYmGQSSIQFCTCDnAyjaS2BwAWoAQU0wSET3awyLhtjBouFmAzraPTDkrFs0eawcbhkFWLcmLE1HLHqBuat8OcpXmy74ytefsYbvdwEDLCcsV5UZlz174Bsm6teoAOSrRVQA4AsEOuEXlighMMilk/f5+D7/ozxL+5mOnGM5bEtwmKVQSKaKiOVMSqjOlKVRKyiw0BTYZQYojJFYUKYYCQYIxglmoJ0MCGmCKaAiSAxTcGEmRATYAVpM8kkgQUTwoIJYUECtgGwIAVpsCC5woIU2MbisuQBZMwzhQFIJQAoWbdkY2ODg4OJJ+fAOz/GfPErj9x0/SYMHdSBs1E53oKOicPSmNOxXsNGbVA6rnqBCK56obaWcDgPVpG0Cqtx5Pw8mEJohHPrI/of+QvKp/wosyfcw3jjcS5pQuPAXlsh8wCJDGGeJZxcYQDCIPOvJoPMc5DEf7c5I2XcJbcar9eP/NTjGjf/xHF+8Pc7lmUfZ+MMazpdYFwVNj2jHI1slIvci7jqhUK2zVUv0AD0Cev1QFv0GNgYEq0b0+ER+1/3Kxw86W4cCy6eOM64uclsVZh2j1icPsWlCaygUVirMqlnikKj0hQMqqSCpmCMwkhhjEJDNAUTwRTBpGBCNCBVGRBTwKjANk3BhGkSTWJCGJhkmoUFadECJoTFZc0GwIIUpMGC5AoLUmAbi8uSB5AxzxQGIJUAoGTaPOJw7yQ35ZqjzYFjqtx2cMCTe/Eu12zzRW9QuP54ZZpNbLAHR5Wzs03OuABrqDOueoGQbXPVC7SaGm25ZnNzAyZgmiDE/h89gTu+/qfYbBtM155g2fV005w2BctaqN0MHY4sF5uYyhRipGNUx6RKUyEVrFUxwRiVKcRIYVKhRTAhRipNMJaguZCGpmCUmCIYCCyYEBOmSTSJZmHBKOMULcAEk0wiErCg2QBYkII0WJBcYUEKbGNxWfIAMuaZwgCkEgCUDJ5T+ot048CcbS52hToesZ1rHj+v7AK/8epbvMJLDmyuCqvNTQZg1eBMTqirXPUCEVz1Qs1VmG/MGAKmOpJthK/7ZQ6/4Mc4deY0R9ceI7uObjUxO1yzOSYbDUxjr4yEARIZ5CScBACJDIEACCdhkEEYgIIIBIAMkADIXCZzmQxhCCAQMs8igyRkLpP5L7XRH3J86DiYTnBbFKa2RrNGHC+82Fi4JZe8zm8v+YJf3OG+zU1mwCbQyoTEVS8csm2ueoGGYeCgTOyUnr277qF86HcydT1HmbTNOdtHC86rUU6fZJqgHypRZpyf1ujENjn2NAWpykAwqWOMnqZCEozR0RRMiEmVUcEQlSZhBSOVETFG0BBJYUKMElPASCUFiZgwUwQTkBYpGGVM0DCpoGGaRAIWNBsAC1KQBguSKyxIgW0sLkseQMY8UxiAVAKAkrYOyqLHxw842p84UTdIL7njPphfu8U1cYn9vYGn7JhN7fAnb3OBR1xzGoZDsmwRZc5VLxDBVS/U1FdORg+/+/fUN/kCLuwEqxwYT26wsTaaV04dP4Z2D9hYTSQT56dDup1NfLgCTDiB5H4ikQ0kADLPIokwhLlMhpAIQEBgAigS4oowl0lChjDPl3hOMv/p+o2e1p1jun0kXLm7TSyHbW562CZaNi4MC1Yn1zx6Dx7t23nx77+Wv3hKcNSfZKWRq14oZNtc9YKtl/hn/pS7vuVn4JotznjBpT7oVmKUOFpsw5h4tuCgCyIWLDRjNSRHXQFtYERTZaQyRGWKjkbFEuuYkQQNMUZljMIo0SikYKRnimCUmBAmmAimCAaZkYqBSaIJJkQDJkQKRhkTpCARE8aIFmDDhAGwIAVpsCC5woIU2MbisuQBZMwzhQFIJQAoWeUBs24HL0b6w5FeCy4VMa722d7aRRxn2TYYFxOrS6LFHVyYHePbXu463uUVhcRVLxjB/3cTjG2PQ1bspmEN+yxZsoYRlt/zY+x/8w9xY1eZtcb+wpT1yIoRLSpdGylhSpvYWCfdemQ9DKRgNhmlwcY2IimGalEx1aK4ETkRTBQnxUmxKDbFAKa40dlUDIDDAFSLokQkoUaQQCIJhZFEoSAgDDKEuSJB5oWyDUCYy2SexQILsABxv1QC4Egs6OoG6YlcwioKl2KFdUTZCI7yJOe7ynxacTCsOHW68uDlNuXmyrs96W/59h+DI4DDS1zkEocAyyXZ1jAtOVwe8P8cwf9zTSNZdthsczbW+wyzZIMFy9bgG7+P1S/+KRfqwOF1c1obmXYPGLugzHpmByPPljxfSsCI5H52AwAZGSQBAIkMwfOTPKfkfhLPEgAyMoR5vsSzSeLfzzyQxYtsczVxqZs44cLBPec42O548dsa191tPrQ9ga/4bWCzcGLaJo8abTFDZcVuXTBbdPw/R/D/3IVSmB3ABPTzOb0n1kcHlG/5GS78zC9wYiqUUzsclcbp1nFsAtNYeWClEZGgxDaQoAQnQQIgQ5jLAiMSAaS5TEmQhHkmA4m4IkhkkEEGkYRBhuCKAMJcJgmZK5QAhHkWSQCE+RdJ4l9i8byUAKSSB7IgxXOYxiVjbbDZsVdGlhuFLgsP3biGbur4gic8nS/5VWjDLrONgknG1ZwNoC7F/3ME/8+dmIKjLRCG1mMas2/+bsr3/iirzQVsdsxs8u6LFCfjRkVTMltN5KJgmzAIE4DSQAIgEkhQEk6uSMIJSsiGDDJIECQCZAhM2AQCJQCQAAgjEkhkniUQz00kkhEAiQAwEpcFIAkZwjxL8KIyAFbyQKnkfpZ5tsQyACjpusoWwcpr6okFR+OKp7Nkv+t42f1j7NDxybfv8S2/O9A4YkWlp9J7CdHz/xzB/3M1kwHjEAToK76X5S/9Mls7lVm/QTu/y04TXVfY3TAXykTNZGMSZTJhYzcgkRORBEA2IBGJnAgjJ0GCTDgRSZCgRAYZwkmQAIQESsIQmDAE5n4yhIwMgZBBBhmKQOY5SOL5CZ4tEDL/JqnE4jmY+yWQPIuSBGal0saJcvGAE1RKrdSE5Tjy+I2Jaz3jYdMRH3NPz3f/8lk6YDkvHGqizfj/juD/ubFc4viROBSsv+374Tt+mL15heOn2FkdUmpBVeSigMyxZWM+JWNNViVBiTAiMQ0wkCAjN+SGSIJEJDLIiUjCiQwyBEnIiCuCRE5kCBmRiCSAcFIAkQBIBgxKgkQyAAXxbEkYIAkDMkXmfpJ4bsGLxkqeRUnyADIAFs8huWK/F0sltVa8HpnVwrwWNmczohTW7OHZjJv2L/Gh9+3wo398O4sGa+asPfH/HMH/c3XooBvpfuvXqV/8LRw89lqu9XHO7u3TzYLDzcLRwQHTwQFxsGZjaARw1CV0Qk4AbAMGADcgAZDBNgDhBIyAMM8SJM+WyEbmsnAic1kg5ESAeE7BFZIIQAZkAMTzkvkPYfG8lABY5oFSYPEcVrWibgaLOfu5YjUs2WPNelpz88XGarviNicXK64ZVrznXzb++Ol3c+xih1X5f47g/zn3W9x165+y+tBPIl7ierQrVocDx+cde4eHLHtzYgqurZusF2J3QyznIhBb+yMAQQJJGOQEQAYwYMJANgACgAQZkYABkCHMcwiS+4UBmQcKmzCIK8I8HwlAmOdL5nlI4l8rxb+ekv4gKYOJ9UQXhWkmNucLaMn57WA62+jHQ4w4ngccn1/Da//GvTxleiplOfH/HLJt/g/b45Cdg032ZrBVQZrIsVICGA45O/0DZ970q8nZknPzgWvKDvcd7XOsHGe5vaAfEhNkFFI9GR0ZFVNBwVjmmCBjRqrSoqeVGY2C1TGVOUnQVJjU06JnikKjQhRW6kmCKQqNyhSFkUJTwYJlqUxpJleyzJgiWAMZiUrhqEEqaAqag9HBqCAJLBhyxFW0IsYw60wmOqwgBEMBTVAAFTPFwCobmXOCYAoDkOIyyzSMeSYlBlCSgCNJJZKwDCQWQJJKLJNKUALgMMgkYBpWAkmKy7JV1luF2X6wPrnH5sX7uINHM5zZ5+A1O/prjtPYYM0uJjk+naQNjalb07FBdPxfRvB/nNc93prYMViwGvYpBfY0MCzMxmf8EIwHTKc2mU0Be0fM+xk1BKs1kEAig0hesOR5KLHNi0LmuZjLMokIur5QKkDiNjKNyTBMDG3OeiqMDVoY5g0Wa6bZJVb1AqM6VhMsx0YzlL4ym4PKmjEP0TCAG2Oao8ksW0fEgr6Iivm3M/8SKwFIwDbmihTPlIQOmeUhvQ/x0IjoeXgAu8n7/vU+ZbXBfGm2XNngOLSBUgszbXCp7vF/HJX/444NHdMMWg8adlF/goEDGLfgu76dzd/6Gzg+53BaMU8xCfrS4/VI13UACDBXBIChictkLpMBcZkMEsggwOKZEkjkggRpIyAEjSRIhBBCBAZEgTRTWzNqwNHR93OqOhKIMjEBo4ORIFuBFsgbBKAZVDrS0BpME2TCzD0zesaSeBa4E5liGGAaTdFAFyOwyQtjrkgAJc/NAkhSYAFKUGKuSBnboAQlz5ZYEGEigjIXpYklheP1AtuGH717k9f6o7N86OtssWSLrSVM855BazaysKGe/+Oo/F+3PVFXlSOP9IvKfDWQ6wpn/4r+M76NfMlrGDtRLx1Sug2GPqhT4gA6w9oQiWnYBbthCRHYYCcEmAZu4MRuIGEDSmQIiQASAAOJDEQCEBSSK8LQlMhBZqPrOmoNqmCgMGKm1lgPDRVTShA1EEm2RpPoa8e8Fo5WA9SCo6MVsXQydCY7oS7o9yrT1ECmiwoFhkmoVGJRYOBFZgEkABbPkgJIwCRgACUGbGMl90slVgIAJtWz9iZDt6JMybp23F0vcE2ZsT0c58Nuv41HPf1mXu+mGfd0wUJwLI8YXZhNO1D5v4zg/7hzTJBmY9Ex39vkoAzENGfnnd6J6aHXcH42omxsq2Il2RpqE7HR0dYrkJEhDEEiJzLPlAQgQ5hnkSEMAoJnkxNlI4Awl8kgg2xEEjYoCYOAnEZMQxJuybhaMw0rCmY+72ilw6XDpYPao7qBtKBNPetlITZmtBpA0LtyrPSc9Izto575+Qo9uBRyWuP1PrNxzUYFl8LuVHmRKLlfCsAAQJJKACxI8SzmCiu5TEkqsXgmY8EUK+ogDqYVo5bM6iZ76hl8yInxLjanwuv/wzkOLtzLNStYc4kpOjq2YOD/OoL/404fFQ42RvbYhQ2xNW4xfcVHsDuHOi+cOQz6vTUoaW1kMSRujVZEGRrhxCQikQ0AGGVDACR2AklgggQlJoEEEjkhk2dLUCKScCKSAGSQQQaRhJOuL+TUWB0tWa0GbBERKBrSwNAnh16xu9pnf71kzAT1QCWnyuFhz/poznoJw3rNtFzhccVMSza6JUdHSxRJN9uAKKRHpIHM5HDV+BcpSQAl97MAEovLzLNZYHFZygBkJCmwABLLWGA3rH12tGZTjaaBOorFcIx9zzm/uWZnYwFPusSn/01l2Drk5GTq/iZTCYbK/3VU/q/rOrbGialWztd9dn798fhnvovjZ16fu7sLXN9OQB6ycqOqUIoZi/ByTS09BsKQ4jIBATSukCEEaZ4lDAYEyIC4QgkyMiAuE/dLAoESAeGgCWZdMLVCUCnRMYVYu7Eej5hyhLyFipl1A7OZmG8V+oVRFQBdd8hE4bDB+aW450BcWM7Yn2ASXNfdyXLc4XDahtig6wdCEzMVTnUFN/PCJFdYAMlzM4CSFFgACSQpLstIrkgguZ/dSIGiZ83AIoJkxnI6pOsWLOuCZUm2Lu3x0JNzvua+5A2ffgdvetOjWNcJKNQ6ADP+D0O2zf9hThhizWw5Yx2XmD3iZvZvfiXmsxF5zn0zc4aOru/IaWLlhNmC/sisNxfUSZggo5LqyKikejKCJMiywFRSlVZmtOhpFDJmGDGVTaxgVCWjMqlnUkdGpSmYNMNAU2WKwqTKoCCppIKhr1iVKTsOB3EwDDCDk9cd58y1Cx7x2Ats7cw4fmLBxnbQzRI0AokQZs79GslqMHsHIxcuDewfNf7gySf486cPPP6ewIvKsQ3o2j7RRK1bHNoApLjMMg1jrmgxAeBIIEmBZQgD0JSgJAVWw0ogSQGYViYArAQSy9gmlQBEt8X5aY9jNmUG++MB3aKynJLZnmjHLiI/hGV/N1sXC0/6wFdgK5b0bZN1XGKmY/wfhmyb/8WGaaSrHQJaa5QoOJPWGrVWYITW02Kf9dd8K+1Hv5U6fzFKvYO+bdNqBQeEsAIrsDoMEEFqhiSaCqgjo5LqyOgAMcUcq6Op0GJGi56MjlSPFaxbD33HmkD9nCgL1pNopTAQlI2eS4eN+ew6DvdGyuZEdo3lKLrFcfbamqmdZD1tsXMjvPiriIe/5MTmzoAC0HH+XVYHrOoml47EX//Dil/9hzlf+dQlj9xe8GCdZVhsMdw7o24J9wccrQ7p5ic47GfEwcS0aJRmTEOzQmuNspqopXDUgeoImBRYiTWRMhakEscEgJXYJmWsJJVcFglA0gBIJSixDEBZrzjYPMHmeJaL04yPf8RpPvE1HsqJ9ZrsZygTgMQARASSsE1rjVor/4sh2+Z/seYkFGCTmZRSsE1mUkqhTUuiLrjzzqdz02u8JsP1L8365B5ltyf6Q7rY5jIVrMAKrIIJiMDqMEFGBXVkVFIdREcCUyxIBamOVnpSPS1mZFRMoH6Ho3Eiux7HjDEL68lMUambmxys4Nj8BJd0iaGb6HyCkZ4jB6uLlbxuxmNeoeMxr5gcvxFgkzZtkRN0PRD8uxwCm+PAuhXOF3EDjYtnL/Czf3+K9/5zOEHlUWVgrD2bg1mfgHafaJumi0R7Sw57EZ2oNmMBNntW6zXNySwaKQOJlVhJCwNJChwTAFbSSCCxIJXYRsUkBpJUghIDyACUCfY2BvplpcsLRL/NH7z+Y7jmuuDYuA0dl9nGNpIAkMT/AVT+lysKABpGJTCAhAUGDiv0F+GmL/sWLp6unJjM6shszLa5XYfcwLPZBvEA5n7CmOR+dgMVHigMKQiD0yAYx5E2NaKfkSRFha3NTY6aGaaJ0/0Z7h3vpl9s0rHN2cND+qMgjjVe7oNu4FGPPk2/3SCWNAqZC4qgzgGWwIJ/j3EAdz19N3GMoGXH1g3X8F6nxLu8cuO3n3qB9/6Z5Fx/musPzFYNTswabS8ZrxlZnlpwbBBNjSUjOQy4iTFX3KANzjGCwTLGJMY2KYMBEgvsBIEFqcQ2kCTJZUqeRQYglazKwHwQq35gxjZnl2u+4G+fwXdcdyNjQgfYBiAiAMhMJPF/ALJt/hezjW0sCAUJpBMyKaUQ08TePzyVnbd5A/IlXorwEfuXerZ9wLh1mhiXXKZCIoiCVTCBBUSHFVgdVqWpklFBHUmQZYERGR0tepp6WvSkKqmAus0AaDanlTnjZBo9I8HaJthBs45zech0OON4d4aHveNpbni9nvkyYF4xMDYwUOtIkOQ0Y1rBbIt/n1wyDAtiBlV70EbWOsU0Qe0hlnA4X/HLvxt8wJ8MXD9ucWIOG9OKCx2spgF1lZwaO4s5niamMrFaHXGsm3GpNCCxEitJGStJgZVQGmAaBhIrSSWJAUOYVAKAEsukEgBIBq3ZOpxx6VSjjwXdasX5ts/fvvJjePTDb6RgWmtIokYBwDa2iQj+lyP4X04G2wAkYAyZFAWBYL9D3/p57F9zEu8dcLhOcuOIPSXd2APJ86UEwDYAdsM0AGSAJEjsBjJ2AzcgkRNhwkl6ImSGYU3BkI2jgz1QsrE5p252UAsbe1s84mVP8Vpfey03vt5EuWTaorJul5hyoggKkGOQ2Sj1kNnWAf9ezQPFd1N9EeeMizrFELDul3RcousmjjPnnV/liL9+vyPe5caL/Oly4L71nP1l8Ih1hzcqhwyU1UgrwiEW8zm3zgasxAILUmBBCqzkCtNoQGIlqSQxYABSCUpQYplUckWSmJ1amLqROm3g3GOXRlT4jL+9SGUNgCRsY55TZvK/HLJt/jcztGwQwhJujUCUKGAz/fnfw9u8IvUlX5tzjJw6HGmLJaETHE7BhiYATOAooCAJiIIJpCAJMjpQJaMjVUEdVjBFjwkyKi1mZPS06El1WMHhWnRbW6waZPREt0GqMlBYZWOVRyhP8BLv9dJsv2bHDOiHOfQdqxHm3RojbAgKtlEABG09UGZz/j0G4JCJbaCuK7jB7JADHbG1nnPQjrMxT6Kd5ai7lprwS3+8zyc+fgvuEuPxi9y8njEh7p5NtGHNFsFso+PicEBXKlYCScpYSUZiJQYyRgCsBJIUJImVALg0DCCTSgCSBiQAXa6I2Q5HqyXZwTDbZ3vc5NJB4Tfe+AZe/aYHASCb+8k8S0TwvxjB/xGSKIhAFAW0ZLh0wPStX0Pc8HAujQec3t9A18+pQ894uIR+4IVScr8gAXM/04DkgWQuk0E2MsxmMyKCxWLBMKyQk1nXc3h4CMCN19zE637dy7L5mtAdbdOP26yraSQlEztpg4jswYV0IbOCA5c5/159Thw/MnWoUGFvXuBwh8J10B9n2IDIJee7Y2wMsA54/Vfe5ufeauSlTt/NrbHP2Ttvpw/TOuhqRRJHw8DOIVgJQAosSIEBc7/ESgBSkCQoAUCJZZB5tgQSACvZSwgScp+mBcfLxMWW1NkBX/a4Ozk6OqK1BgokYRsASQTifzmC/+1sAIQAKKWAhFcDe5cuMf3yjxE7t5BRWdcl3HvEviZmsU037POvlzxQkIgkDCiBBAwkAKUGexd3SU/UWrHNcnVIy5GXfemX4uYveGnKeJxjF04y3xhZdft0VIqDOgPlApRQlhBLrIEmaEpaXfHvZ9joGHpYlSQZIJYEMK0aJ/OQc4JTnsOqsc2SzTjHQ0/3/OAHXM/HXH8Ld9w4447j4vS5gZ1WGDc61m4cnVrwQil5tgQMgAGUJM+WSiBJDICVAJTNMxws76DTDv18n4sHczbKEYoDfvXsir2DfYZhAEAISUhCErb5Xw7ZNv+bDcmlfo9jF4/DcTjSmmRi6/yc4Ts+gfrLf8n9UgJAEs+iAgRIpAIsiELyTGUGDloEVodVcRRQJQlaXZAEjo4peiZ1ZHRYlVRwbnOT7YOJ2WzGfq0crhbEsnDzuz+Ga9/0FLWc4X81L/m6P9vjo37xGK+wJS5tLulzh6Ojp8DiOHJCmJSxkhaJYyJlDDSNQGIBGMdEKjGATCqxABJIrCRlUAJJYq5IUgAGEgCUfMaZx/Lur9txy6XrYAGtHrGKZHO9xaVuybFY8L8Ywf9yUw9b3oJjyXRxJOnYWq7I7aT7nB/gOZnnL3lOyXNQAgAJSq4wkDynJEgeaPvCim6jsH+4ZNIW89WKh737Y7jxTR/Nupzhfz0HH/pi1/IT7zDnT/M8Uw8HF3bZ4iaO6gorsQ1AClCSgAGUQHKFsZJnkQGwABJIrAQZlDx/BpLLlAB82rk/YHO5Awt4cl2xH5XNscOGYzHjfzmC/+VqSwqVe+IQTnZsjcG0OEH82I9y+yM2uV8KJCEJAAPmuSXIPCdzRfL8GUggURow4USYcLLoTb8Wy9On6e7a5bp3e2lOv9EtQHLI/35jrPEGvM2DL/G9ryGeflthfSNMO8HmmKQgZZKGaRhABiX3s8z9ErAMQCqBBMDisuQKK7EAEkhSBhIAlFiJlbAMfvPvz0G/5kb1HHfFWdEEl0j+l0O2zf9iS8OoFTPPmB01VpvJ/FzP9DqPot5yA22dQPBARtxPEhAQIgkgQCIlLis9OGgSVoejw6qgQiqYYo6jYAotejI6WvQkFVQYOnPYX0fctuTke740177zS9JZcGByqyfE/2qXgGMJY1szqvDjv3XI+/35ETdsT3TdRGs9kGQkVmIlTUZhUkkyAWAlqQQllkklANaEBZCkDEqsBBKARnJFghIAK4EEYNOFC4sVB2/+GszjFDEkOFAPKw/Mo+d/MYL/5RYTzFplLcGssWINd9xJXLiDdnEfAEggAbAAGWSeLQGABJIrzBUJSpBBCSSQoAQSkSgbkIgGJGQDErvR9zvonrOceo2bOfnOL8+aAVZi2u6JceB/u2MJ946QXWFRR97u9Y/xAY8wty2TYz5BKkmBAStJGZQ0GnYDJVaCEpRYptGwG0nDSiBJGZRYid1oJI0EEkhQAomVQIIMMhf6BvuVv9/dpQwjrZmLM2Cc6KPjfzmC/+XW3ZpZVraPLrGuM0zl8Ge/mXjoI9g70/FAVgIgCUkoABlkIHkWJQBgACABgAQlyABAAglKwECCG4EJEpFM941ce03l2k9+LYrNvG3R5lAYOOqC/+0OxxWnZ8msjeSwILTm697uOsr1N3KwuyRpNDWsJAErSSWQWMZKUJJKLGM3ILESSFKQMgBWYjdSBgASlKAEEiuBBBlIIDl51Dizsc3PPulOcMfYw8mEVQ+tNf6XI/hfrtjsd6CYU4bG4uASm5//NUxlRmmF+1kgCUkAGDDPRQkkzym5InlOyWVKIBGJ0oCBRE6CZGTJxke8AVVmOSypCSsZCIoq/9vNZz20Q6BQ+olFwrAOnvC6Bzx5PmIBJI1GkgBAYpn7pZL7pcDiMisBA2AlACmeKbEAEkis5DIZSKzESi6UI87qLF949zO4lIdQRAPmLZDE/3IE/8sVFWYeQTOWvZn+4Qlw05z18Y7NXfG8kufPPKfk2ZJnSyABQMlzUBIGASYBOPGuL8XOYx/Ffus4XgsTR+RYWFGZrQb+tyvrQGVitwjGCp6xmu/x0GNzvu9VT5NKUjxLKnmg5H4GEkggQcmzKHk2A4kFKAGABAAZSB6oCubVLO6b8Q+H5xAQbcVBmahT4X85gv/lRGHKkexhOw/Y/4O/hRM3sXm+wYk1ABaX2QbASlCCEsJkGIcggDCOhsIoGqiRMoqGIhFJkOAkbAqQXhN1zaIm03qfxbxg1hzeWLn27V8fCmyXCmVG7TbY7oIFwLznf70ZBCc4TgcdUOAEO8TmnHd7xQ0eu1PZd2PYHIjVRY6VE2xNPbvDRdYBkyYmkkmNSQ0rsRLLIJMaSRpmpDEBCUrEhJxYicMgAwmaQCOiIUaOl8ZqKixvTH79r5/KjGCsc7qhQr/mfzmC/+WOhsasbBC5YnRw6ld/kXZim4MNKOMOFs8iieeW3C8BkMQVyf0U5n6SgEQyAK0dMe9n3DEcMR+D48ePcU/usX3fihve7c35/+5zX+YmDrvKsVVjOnOSPS5xPi9w08YJ7AkAlEACCUqQgSSVAEACAAlKIAGABJkrEkieLQE4jGQzKmTyPZeewJ3DEgR9H4yZ/C9H8L/cFEFJgDV5zwH93/4OzGeoCtocyUhGMpBYiWQkIxmFkQSAZJBBRhKSkQwkEkACDcmgCTRhjZjGIhYsezG1FfOLB8ze8GXYeYnH8P/dqz48+MBrdnhaim59iNVY1YFlWxIlQQkkFpcZgCQFkEACJmWuSCCxEoeBBBJIUAIGEpSgCRczjUtmIzyNS6xXE71hTSKC/+UI/pebV8GUZFnQ//kT4GShrNdsTsGlGEEJShSGMJKBBBLJAKCEMACpRBKWsYzCSAZNKBKFQQ3JKBr93CzHFdfNN2mtcXh4iZ2uZ/G+b4hH/t9rdc2nvewMui1id58g2Ng6xe56l+yMlVgJJFaCTCqBBJJUI5WgCTQBicOgBiRoAk2gBjTQBJqABpjSGus8ZAND3eLcfRdhZVYeqNHxvxzB/3I9aybvMdIz/ukf4usfSmsDWAQHSEIS5gpJSMIhUiAZyaBEMpKBRGEUBhrISEYy0JAMaiiSwHTRMAOb64E6NFav+2Lo1HFG8/9eDjNO3rjm427c5u5+k6N2iOo2i8U2fQ5AghIrQY3UBCRWYhmUoAQSSBwGEkggAQMNSFACCWqgBE1km6BPsjZKEz/2jL+FgIUqJvhfjuB/u2FCsyBGOHzy76J2kv0+GPuJbRqEIYzCKAxKHEYykrESK5FERgJAGEgAFEYyEqAJRUORKBowMTUxJ1EestqYmA2FxVu+FofjRB/8vxc9aBIf/DKFabZFiwOOjo5YMuNEAyuxDDKpBBLLgEklkMAEJA4DE2gCJaiBJlCCJqCBGpDABCStmGBinxVtY84PjrfTatJjlmPyvxzB/3JTLCjM6O65SHfP32CSjhlTGSHmgAEDRgIHIIMMMgqQBCSQKAyAJCQDiWRQIgEkaEJKFACFEo3WHXEQK/oXexgnb3ooy64HzP93I7BxacG1Zxa8wZmkWsR0kVVOrN1ABiCVAFhclkpQAgkyDgMJABjLWAkkkIBBCSSQoAQlUQtqI0mDMuNsG3jGuMvoxpzgfzmC/+XWtcJqBufuZOvgPvaONTbXC2ZtYuzm3E8SDyQJSQAgAyAJAEgALJAESiCBRBLPlsyyh3nhnvkhm+f2mL3Fq8BYODYEq27i/7uOEe+I3jM+5JGFtiwcWwxcM59xW5dAkkoggQRMKkHJZTJXJJCg5IrkCgMGJZBAghIwYHCj1mAewfb5NVvn1ty72mdUEsn/dgT/yy1oEMny8X+F54+m5gDzS8S0yXo24BCUwGEchjAqQBii4TAOQzVEotKILlEdUTeRZYJIKIlqQpmgNlQbURrhp7CcTVx7+BCmk2vKK7w4GaLLEaj8f1cOC6oFRvOaD7+Rg87cFUf4YEX0kEoggcQyaAJNwARMWIk1gSZQAxpoQIyIEUVD0ZAaioYikRJFQ9Go2VjXwJ5Y9Zc4Oime/vSzVDbI2cj/cgT/JzS68+ehFiSBgIDSGpKBBMACyUACSQokIxkrURjCQOIwkABIBhlIFEYykDjMWCvYlPEc/cMeBXVGE1BNIP6/8xxQok5shHmdM1ss2pxSBpIGACTIoAQAEmSQgeTZEpQ8ixIASFACBhKUQAJJc8I0QktaJq01nr7aBZvWzP9yBP/LCdE8Um97BrnoqMBQE4rpp4QwhCGMZBzGYRxGMoQhjGQIozAOIxnJUBOHIRqUxJEQDZeGZKZuQWSjjHcye4VXJuucDFhX6Ej+vxtLMrUkBIuAd37wCTR1eLaGnEANZCCBBE0gA4k1gRLUgAZKIEENNAEJmkAJGEhQAgkYMHSmB2ZKmAmF+ZvpLJ1FjcL/cgT/B7RpDXc8BeYdIdOKmWqjtAmHcRiHcUkUQAABBEhAgIpwgANUBAEESEBJVICSEA2XJMJQJqKfoXGgcJH+pV4OUQjACDn5/y4JShZKAxCv/aAdjqZknE3UNUACE9YEmkg10IRjAiXQQBNoAhqoAYlkFA1oQANNoAlooAaaQBMqUJUUEjoRJH+zPkdmIon/5aj8LydAyxWcfzpsbyOPKKBhqhJFAGAlkgAjwEokASDAEiFhgSRSIAkEkgAghCSsxEqkwqwWxmGX2F6QN9xENKg2FpABhf/XCkLqYQXjZsf1JxK6gWVJ5qNwN2ElYCBBE5aB5DJNgEEJJJJBCRhI0MQVBiWQQIISgJYm2kTLJDNJT9x6dI795RE7WxsU8b8Zwf8B5fCIabgLFZBECZGlQZcQDaIRAYQhDNGIAIdxGAoQhjAUcBgVIIxKomhQEqLhaFAmVI3KRMSAY0nc8hjG0oFBnuhcQOL/uzIBkZAwuTKn8ogTPZMnSoDVgAaayJgAgybQBJpADZRAgiZQAxpoAk2AQQ00ARNoAjXAQENM0AnCFJJSxDAN7OdASvwvR/C/nU0crVnWSwAoTLVQGHpBGMIQRjIO4zCpRDJEQiSKxCVRJJREkSgSCRxASShAaRDG0XA0yCVjf0R5+CvQGKEANASMIf6/CzfWMcDMYKhT8ObXH0frNeNsBE2gBBIwaAISMJaBBCbQhASQoAlogEETkECCEjCQoAmUVIx7yJJUTO0LGy7seyQR/8sR/F8wDAwlEVdIXJYdSEISAKlEMpKQBBhJADgEgAWSMGAglUgGAIwECgOJZFoumboJ3fgIkhUIUIKDgasIs88h9I1qYF147VM71GFk7BsAkKQMSiwAgxJIIHm2BCX3UxgASFACBhKUQAJJG0eGbAzZ8DRikn4ye+OKkf/1qPwvt5wKi3NPYq5N1nWgrzOUjbJujLNKl4kkHIkAiWdKHAKMJFBDEkikgOCKEAaIRBIOARAhALJUTuw9lf0bH8QWm9BGprJBjhOL3kDH/2ctO46XHTKhKwmz4Ewv1nSUXJIhrkhQI2QgQQkkjpErEjAogQQSG1ADEgCUQAIGQGFckzKuKW50m3OWbc2qrDmbl9jwAOr5X4zK/3IhYGpEBApACUApIgGKMUYSkKSMJEAASMYykiDAAgSSSAFhLguQwBhCSJACMCrQdQUwSBhTFEDj/zsJDEjiMkPf96BEMmCuSCABgxJIwABAAgYlkEACgBJILlMCCRgAhQEoEqkkImitgZIIGIYBJP6Xo/K/XBUwDXR9xQGWgUbUwG5QABJzhUJAIokrEoUA4xAIKMZASDjEFcYBknCAMQphGlTTzSoTSRcdAKUEZuL/uwhomPs5YWNzDkwowAnIQAIJaoBByRWNy5RAAglKwFymBBIAMApzRQIQARLUEOtcowqKYLVa8X8Alf/lokC2gVphKoloEBPUgtxAQhKQWCDxTAYSh5GEBZJwgEIAEEAkAAYcQhIKYYEkLFBnYlZJAAIBCGwj8f+bAAwANghmsx7UkMACSFAiGdSABBIAMXFFAgkYSCC5ogEgmcucoAQMgAIKUEK0YUS1EAXW6zVC/C9H5f8AO6EX6qDlSEgQIISUADgEJEgAWICMZCSwwAKFQSIFklCYFEgCGSQkQQgwlIQxoXDVv0QCAE1IBjUU5gqDEphABhJIUAIJGJRAAomCZzKQAKAEDEoAIAkKaEJRMBMRBQe01kig8L8alf8DrIQwdKaNE12pkCOqgWUAJAABiUM8ixKHEEAYh0BCgCSyJgIkAeAQDiGJBFRAg0lPCEEmlOCqZxPifgoYhhWoYQZQcEUCCWpAghJIwKAEABLUkAwAJCi5wqAEABLJAJgGJLaABCbsBkX8H0Dlf7kGqApHoiI8GbqCV2uiFmwjCdMAkAQykEhCYYyRRAoIkBKHMEYyhACDhAIcYIwk6AyRDG2gIkgQ4AQVcdUVtpEEAavVEWjCbkgACTKQQIImwFymiSsSZCQDCUquMJcpgUQylykBcAIkZEPRMIFtaq38H0Dlf7kkqRKQEMZKKJA0VATNgJGElRgjCRAWSEKAwwhA4BBWIgnCSJACBA4AQwgwKgFhMhuQ4OCyllC4yiCJBxqGAUhMIgQykECCEjAoebYEGUjAoAQADEquSJ5FCRgA26Ak00QEBkyjlIIx/8tR+V9uYKLfuomjWc/GaqJuDtAGxsVxeq1Qx2WSEOAwYABCwkpSoDAGCJCElRiIqJhEIRygSAiTAkkokuxhMezjNoP5BQ44wXaYyB6C/9+cmMIQjZEgAsblguNlj7MbMzaGxhUJGDQBCTJXJFckKAEAgxKA8MRlSiQBBgNKAFRNt54YtipOiOU+m+65ZWOHwaKK/80I/pcrVFjMqbGPZz01OpBQBxI4jMOkEocBIAxhCEOFKKAIoogo4DAqgQpIhjAOQxjCOIAAAlTBc9DFQ8ayAjoCEaVgmf/3DHUKimG7JZvAXluTmcyGBBJIwKDkOSWQQPJsBiUAkKAEJQBgAFByvxRYoDQV06tw1MGi9lSL/+UI/pfrCDi+TVcGcmNGqEIFdQ11hjAqoAKUhruEClRwSVSEilE1qoYC0RlKoipcEwqoGhVDMYShJJSELvGihzufwMQE2dNNgJORif/v1koYjRRoPSHDn+zfzkFZ0zsBgxpoAiZQAzUggQQlKEENMCiBBCYgAQMGDEpQAgkkkECiAs5GTegUrDuz1c/pFPwvR+V/uZLQjm1TKrQ+KOsKmaibICcgQGAlkhBGAgsgIZLLQlhGEqlEIcAQAhKHQMJhKAYACVdI7RD3/iriA7GDSoJGTM//dwfFzDphxCqSueCnzz+OdZfU0sCNy2SuSCBByRUGJQCQQHKZkiuSKxIQkDyLjBRkAdyINiEMtbDZzZAB8b8Zlf/lbPDGFmx0ZBxAMZZRHfFkVAw0BEgiBUiAuSyMAUk4EktYiSRSoAKSsAwBhHEIJKxGCxE6xnD0SywIBNQyQa5QzPj/rhBQoG9wMK+0hL85upO+X5AekcwVyWVKwACgJJxggAQlABKgBMBOIAEAgcwVCUCRmYpgmHAmK5KFZmyUDmxA/C9G5X85C9QvYOexxPoiY9kkiql1wg4oxjIACAQokhSXmUQSKZCMBQQgkBKVgmUUxiEIQwAkhDAJmtPqCp2/C47fADKjR6oB8f/acQrYsE76jcrdh7tA41Sp7C1XeBZcYS5TckVyRYISADAKAwkAJCh5FiUAkDyLwQVCRoKDSF5S28xrT0MU/lcj+F8uA0rp4dhLUXyBqW/QGYqhK2RtuBgquDSoSRajAioQVaiYqKAiVEElUUko4NpQTShAJI6ESKhANCwRdU3dhNXdvw5AY4aiI8xVDRJDVyjAb9/9JIhCZoMCqIEaKEETkMAEJJCgBhgwKIEEEkiQgQQSSCCBBCUoQYmniWYTIaIKZuaxcZx57VCI/+UI/pdLAAVsPIiSR2RJKEAYlYJkJEMYQhBGMpIhDCGIABkKqEBEQIEIkMABlnEYwhDGYRwGmRIr6uJ6Vhf+GJhoQIk5yPx/Z2AdwboTI8lv3fdEwnApB6ZFARJIILkiuUwJSgBQghJIILlM5jkllym5woBxJumGJKIW6IIHxxa9elL8b0flf7l+APcb5GOuYbz3DDPuo/TXM65F19+L2OJ+qQSJyyQAsnKZAgwoDBIosYQKWKAwCpECBISxYL6q7J08QBeuZWv8Jlw+j37/FIfbSzbbDIL/15RQPDJVsVov+c5zfwmlp3QdUxo08WwGkmdREphnkQGABHNFNJ7NgHmgaQE7Y2HVTWi9YBF38sjrH4VaR5YEgv/FCP6Xc4A8oe2HIHapZZOpjJSugwIUoICqKKWgAlGFCqiAAgiwEsIQxmEcRmEcRjKSSAEBDiAEIWLjkFydoJuPLHsYnvRkpm3o2goq/++ta6NYFIK/v/1p0FcWm3NmwwSaAAADBhIAlKDkOchckVymBCXPyTynxDZVgVoyMrFeNW7eOgmCYv63I/jfrgBu5KlHU8oaup5WR5gZakFVqAM6oAd1AV1AB/TgMKqJClDABSgNFcgwFHCBLKBiKOBishiHoS/gfcochk5MT/lO1ox07Rhoj//v1grcVfpMvu9pfwwykydKG+nDgIEEEpSgBBJIIEEGGQBIAFACAAkYMGCeLYHksjQhEWOyijUx9Tzq2LWkQE7+lyP4X85KoNKO3UjduhZ0RPYd7pdQK3SGmlAaLg1qQhmhNCiJa+ICrolrQjV0gauJDlwTaqKSZDEOQ01UEtdkEGR3SHSV6B4Ew/fD+snQLSA7/r/rh4EGPOPeO/j+9ZOZAW15SJtBKClqFJkiUzAFUwRFUASQQAIJSlACCSRgnlMCyXNKaEmnoNUVN8zOcPP8JKMhIvhfjuB/uaQBHW3ew3WvgXUWlRkZBzhMi4EWE1kajkaLiSxJliSjQQ/uDB3QGWrimtAZ18QFXMDVuBp3xkW4GlczxSHRHWOtRu0bni0ZnvY9DAKGBf/fzadk5uS77v5LVjuNWoONEOrM5DWQQIIayKAGJDABEyhBCZqABBpgwKBEJCIRiQABIhGJSASsp5GIgBh5pROPBgc2/xcQ/C8nAEHxBLe8KcsKUSZCE60TrsbVZEmyJK6NLA3XxDVRSVwTV1A1rsbVuApXQ2foTBajAq6Ja5LFUMFdT9dV1h6xJ1q/Q7v3exkO7wPM/3sbHXeev4tvvvhXUDuW05LN2QxaY+0JZFADEkggQRMoQQkkkIABgxKUoASS55RA8pyS0UkKKANvcOYlQFABSP6XI/hfLghGklkrcPNr0jqIOKDEHHWNqCKqiM6oM1FFVKFqogNXUAEiyQIUUAGiQQWHyTCu4Jo4DGFUwGGybtCXgaEMjFFIn0LDLvu3fyOt3Mn/dysaX3/nH3Df4Vl2VqZOScsRxsYVCSSQQIKSKwwYMGAAUAIACSTPlkDybAkkkABEVxmzASOvuf1IKEEVNCf/yxH8LxcUJq2gFdqJh0AnpAOIBVGMCqhAlEKpAUWoBioFCoBxgMMQhjCEIYxkCKMwkkkBEhRIGQJaaZRxgfslrVvBcIzgUSwvfA6HecT/d8/YvZMvveuPODlU1JLT3Zz1MBAkpIHkWZQAgAGA5FmUXJFckUACyXNKHigMdIUxG5A8YnaKQVw2ZuN/OYL/7dIEM+hg3Rnd9BFosc9BfycA7hruGu4arSauSZZGloYLaNaIbiJmJrrE1bgaVzFVoAbZBdkJdUF2ZqxmqqYVU4o42NhnXjqc2xwd22dv+xyKGzn7l28OE+QA47RkaiswTMN5YGT0Jf7XWx6wdgPDaNjlCFaXoCWXDO91x0+xNaw46AeGGLkvjmgzs+ob226IhmiIhmiIhkhEIsAx4ZiwEiuxEiuxwALJSEYykpGEJCQhia4PRi6wKh2ffM3rs9/N6BNoh4gF/8sR/C+XmQhDrOlcWNz8xmiEsjD2Ng7jMKkEJQpDGMJYiSQIAWAJQqTAISThMJKRTCpJgSQkkYKMJfaC9IIsSzKWmAX2nIwld931vUR/ga4O1FKYJijlFMO6ULXN/3b7iy2QmKY1cuO4N2B2jIPS+KOn/BFPetpTaTbHjh1jVguRpiiotaIinkXJc0ogeU7Jv1ZdN2ZekMOdvOaxV+JYJ1rAuqvMgv/tCP6Xc0x0mEyINOXBr4njevoyQ31AAAEqQkW4AAVUhaogjMM4DGEcRgUIk2EoxsVkMUgQAoksghAZYIEFjoIFBqyCBfeu3pvV3QXyGI2B0q3JOKCUwFPwv932CjysyS6oIXJlxhEunb2Lt7v7hznKNWVWsBvTak2x6UpgmTEbKEHJc0peNAlKUIISlKAEJShBiZuQg61iXv3kK4NGYE0yw+J/O4L/5RQNtcDMmHLEs0q79o0py6Rt76ECKpDFuAIFKJBhMowrqIALZDEq4DBZjCoQxmEIk8WoQBbjMFmM2SDrilaWpBckm7SyptUlyRbDuTM84+DdWO9fJLxJ0tE4oFRYj0v+t2sF5p7TtwIp2kJ0Hni7v/tujtoes2ObqC8sl0d4mpiXDufEOK6xkueUQPJsiQxyIicyyCASkYh/mesml7zL2515BbYLHDFRsrFI2KPxvxzB/3KJYV1wgalOkMAj3wm8z9A1XBPXRCVxTVwT14SaUJMMk2FcgQJZDBVUIMNkmCwmiyFMFpPFOAQSTdACsogmaAFZRCpoAXU6we7BH3Hb7ldjHeIc6biO5kvMF4X/7Uo3cn4mpkNDCqYDPu3JP8pfrm7j9HLGehhwiFLFbN7R9YVpmkhPRBdAAgkkVySQQHJF8hyU/GsEwaSLvOctbw2RjAmog8b/BQT/yyUBE8BEVSGXM+L6V6ad3GacelzBFVyBMCrgAi7gAhSgAGGo4AoO4wIqkAUIIMAVMgwhHCaLcXdE84LmBa4rHCvSmyRbUAZmWz3roXLX0dfwtLt+HHSIgBx3gMr/drvTIacaDDuFs3XFT936B3zhrT/HogumZrKNlCKiFBqNMUckU2tFbjxbAslzUPIclPxrlXHF5uYNvOKplwL22GbGpA6AHQf/yxH8LycK9JCeqHRkZwrHyAe/N31b4QAHOIAisgAFKKAqKOACBDiAgAxwgAMIQ5gM4QBCOAwhHCIBQliQgowgBSloCnI+0fIY4+HNPG3vvbnnvt9hOIBaxcAu/9vN63G8t8cGI39+39/xTk//YU4cO80os55PzGuhYlqODNkYPDKpEQHjOAIJJM9BCUr+ZQYMGDBgwIABA2bJeT70mrdkS2AVQo0BoIIy+V+O4H+5SsA8aetKySD7XTgCXfvhzMtFJCEJQlggCUkgYcCAJBzCAklIwgJCADiEwlhcIeEQhLAXZCyhrrAX2AscSxxL7DmX9nq0uMi8Xk/bfVX+6o534/zqp7HB0zH+txOgWc9P3/0HvOnffCOnVzP6S4DNYhZ4mBjHkWbTzSpRCsM40lpD5nkpeaAAAgiSMIQhDGET5l+01+3yIde8Jaz2WdMBK+oAGKZc878cwf9yzQMGFlFhhJGR3U2I7pEcPOgdKct9hvmSg8UBXQRLRpbHTBcTuIPOuCauCSXJ0qA0KA1Kg064BC5BhsgQLYIUNAVUo5hjerI0Jk2MVAYX1hqhH+jqBoNvp8ZxpvER/NG5t+Ef7vhNVAvrCUiTuUcamIA1MIETxhFIw3REeskEDMA0AhP/bhNXTNPEOgcgIZMpG5eYGA0DCcMKM7JkoI0TGA4nmLU9fuD23+BtnvBDlNmMxTRwfmsgugr7jZh1ZCYVwZBoNBt1TlAopeNfkkpSSQpSkDIpk4IULMY1UcUUG9Suxz7PKsyydQxxifc7855cMz+EoSOYs+dNugIIosz5X47gf7sMAExCgY6gMBIzWGy9BVpM7I9zjnGKQ8+Aie2jAw67PZIZKUhxmQWSIIQkAFJggQWSSIGBFJcZsMACE6QgFaQCA5NPcrTeYQpYx0U2ju+Qh2/Nnx68Hn/81O9lZjg3XWClHcLgus8wg4wJxYqhgyGE65xolTIkMSXUFa4H/Hu1VQOglsosRZsmJkwlODZVjrSmHwyas9priJ7EsE4268g3/fUv8e67v8KpoePBw4y7j4nTU2UpiNmc/2xDBOPYEBPTOLLpbSiN4x0s90be8saXZLPbgJlYA10EMmCTmP/lCP6XK8yZSKaSIOipdFyAgHrs7WnHXo/QBUI9Y3dIrxkMxxgRbb4LIQhBCEI0QQIJNIEBCxKwgBApsMCABSlIQQosYcCAFWR3EXWV5fI4sTFyabzIvu+mn96UP7vvvfiZOz+fY1NhI2E/1ixbgO8hw9hzNg8P6ddLlAZ1KIIaQZVYtiX/XnVesAEbSkepPRmFvTC7FXYIhr6w30G/M6cCzomL813e/ve/ig+9+BtsXZo47JM7x32uKVvstZGtLKyK+M92WIKODjNAS4ajwsaYXOQSr3vqZXmj44+AJlazwkDS80wSCvG/HMH/cgoIKi5AAWVHNwkCxvmc6boP4+QmLMc1s9roZ5XVbMFMx9F8hZVkMVlMhiFMFpPFOAwhLGFBE1hAiARaQCpIm1SQGAOpwAqaRGszNNun3+rYPThkWF/PfCc4nPaYl9fmibf/Kt/09PfhKas/Y9swK9BxHXXoWA7ARpA9TNHI0iATEvCMKGf49yoGjcmUjUOZo2Gk3xvYOQqOJ6xGUw6WbE9wDyNlWPIXl57Mg3//C/jF/SdTOrHYP2J7e5Nqsbq4x7CoEIVysOY/WzP00TNOS7pSOFJHVTCO+3zSo96C3nOwICozoADkRHri/wCC/+2UBBBUzBrcUfIUZmDZAde+DmX7dVgv76OyTc5XHG5eJGtHWR8jQxhoAofIIgjhEA7RAixwCEI0QQKEIEQTNIlm0xQ0BamgSSRBFLPeu4mpHTKr11Lm93G0WrJeLejmlXpMXDq4g6/723fmp+/9fsq0idb7rOuKjYCzWnBeHSsKSZJa4bbG4j/EIHAf1FLZRNRamXZ6pg04mAYW0VOyYzcvcs10ia95/E/zqn/2Fewd7rNVN7h+JfbnhrN7LBYLVsdmLA4TjY02q/xn22jiiIacdBazzS3OluQ1Fg/n9XceTevEfjQqsDUKEtZKmpMk+V+O4H+5dU5gUxImJhwFVBBJcAH1O7DzccSiMTo5VE/JyrpvxARZRBZBiBQgkSEcwiEs0QJSkAKHsKAFJGBBC2gBTdACUtAUNIRDTFxkOVyiW4ysDk9yeJQcv2afvYNLDJ3J2RbX6NX45b//Bj76r96YPzx8Mt1UGMrdnFnCmWVlayyIwtBBm03IA/PlyL+XMYerJR4aTADJPkkj2VLlQltxtGN+7fzf8tBf/0w+7dJvcZLClgsDcAdHnDl1inPLffajMevmaLmitMZqw/xn20hxWAe2ZtsMw0DmEUzm825+a6LOWSrIqFQDY0KAukpRJRv/2yHb5n+xpWGRR9A2WPcrIJi1HrxmrKbmnLacGO96TdYX/hpzkqoku6RfHdL6BfdLcZnFZSkwgQlSkBZNwgqawBZrFdIwSYxURgqDguZCwxxhkkbrJu677xhlscFi5yRn9+8EbXG+JHU8ybLt0y1OcjCtuXN1Dy924rV5i1Nvy0ts3UzXnwDPaZms5hMFMQdYJixm/LskMEwwqxwK3Aa21g2iAgO/eelxvO/f/Si31UN84Twc3+BYmeODgTbr2Qg4WweOl026g4kLywOOndhh2db0w4RLzwuXPAclL5x5oFma/YXYbnOOxiPW60Pe4PTL84sv+7G4F5ODlJgNCS0ZFh0doAZjgY7/1ZBt87/YCpjnLgzHWc8aqSX9tEUZB5j1OM+iOMPy0k+zfsrb0I1nmDaP2F6eYHd2SO9CisvMFQ5xv3RgghRMCCNaBAZSweAgDaMKE8FIYVDQXJgQR5xgOV2itWvQxpKDAVrMiW6L85fOk7MN1t3IyILDZTKuGyUWnI/GHWXN9f0jeetbXpc33Xktjg0nQDDOoQFdQgn+Xc7ROL0SKLhztuYEhY3JfPe9f8b7PO0n2Dk4x3JsdP0G19Zt9oYlFxfJToGye8g0n7EYgv1OlFJYzOfsew17e5woc/ZL8MIlz0HJC2ceaKqNRROHhyKunXO0dzd/+ujP4LE3vxyVFbNVB7MCw4RrsCzBbEzKFKwWMOd/NWTb/F9mOAJmmhge/+Ecrr8F+6Ec9bdyw/o6DsvIAxlxRQBBUwLQFCRiAkzQEAbWqiRicmFUMLgwUhgdJOJQhXSwzo6BYA2sEVN2TO44Ihgl1hYDwTQFowsrglFi2dbcGckzLq34+Ie+BW+184qcOPlQrqlnOJxgsy4BMAUcWCAJIQDkAJvMJABkCDHITDQ6ZnQky4OLPG7/6XzHPX/Ed937p6xiYKfOUS64n20geE7Jv1/yHJTcTxIPZMA2zzJeol/cwMU2sX10xHs++GF87WM/g2XAwgNEz/9hyLb5P2yaJqIeEd7hcPl4ePJjGf1IWpzDo6m1AmBxhQWAFQAkYEESNIlmaArSwgoGgkRMLowKBhcGBxOFRByqMLkyZmGtYLBYEwwuZHYcWowSawVDC0ZXphQrBRPiIArH1h13jyvupnFHL47WyQedegVefXYjL3bj67KIGTv9JsfqgrlACRiaobTG2ItRUICSjeXykPumI86z5gl3/AU/PTydn9p9ErSR7bHSDZD9jHWYviT3sw0Ezyn5j5E8ByUAknhutjHPVIJptWZrtsne0Z3c9ro/yMZGYcaCbj3BrPJ/GLJt/g+b8hJ1gqk/BiwZ7vgedPZDyOkmLswO2aICYMQDpbjMBElgBROQFk1BIhIYVUmLiWBwMCgYXJkQaTik0lQZs2NwsCQZHIz0NFcOMxgFA8FgMWVlncHgYApx0YVjh2ZaVC56otvaYPf8LpTK4/MSh9OMnbLg4eUkj+hO86DZCY7PtljMZqgUVjXYPJzIwxW35gF/US7xhPE8excuUi4eoVu2mMYkViPHYpMoPXtARk+MEHXN/WwDwX+s5DklD6Qw97PNA4Vh5Rlbdcm5vJvvvfkjeNdHvhlNwOosfX8Ggv/LkG3zf1mODGqA6IcZh7Mj4glvChf/jPOnZyzWHVeI+5lnkplcAUhEk5gQaZEEFgzuaApGm5GOATG5YxQ0i0OC5o4pO1aIAVgRjNnRCJaujIiBYG0xtcJgMRAMgrNd4cShaCnOVjjIZKPNyDG5OA+22sBSsBdwKLFsxpOJKSnN2DOmgAwIBYsMulIYi1hXmB80Wl9okZQE54SdlFlH6TpiybPYBoL/HMlzSp6f4DkNscE43Mrr3vBYfvalvoh+f2S53ZGs2Bzn0PF/GZX/8zrW6tjeBY6PdHS067+H5CHUYQdrAgIMqQAAEgAEJkgggSQwIhEtAoBG0DAmaEASTJjmIBENkYgWYAeTTQJNJgkyTRNMmCRIQ0M0QyKOOTjsG6sJ+n6DY0dmY7bNM3zIqq9sHom5gz4LJ10YCdZFrGsyYSIbMs9iQcPUTMpgDnZ2mA8TW5MhTNuYQTG5XhEHB1C2+K8RXJFcEVyRPFDynBbtEC12+IYbP5IA2nZHl7tUHWdkpKPj/zAq/8cNAfMB2Jlw65DOU45tMx3+Lrr4GqROAmAVLnOAwEpApMGCNKQggSYwkEDDGJEKbEgLS5ggLUzQJFqKZmMFaZEEadEQVpCITJECO7BEIrrdib0umUfHNK7IMPvDkr4k16177usbDZENWopMaBMUm7BZA1MNpgAZZg2qxVCCqcB1R4fEBFkre63R9pONDEqrlDLjqJj/VA4uU3JFcEVyRfBAFtjmfodxiR+87qN52PHr2WNNpWNjWLA/H9gqPf/HUfk/bmRkc6y0rlLGXTQLYjpBd8Ors7F+P47WPwaumAADAgiSKyxIhCVsYQVGWAIbI0yQFlaQQBI0G0ukhQEjrKDZJGCJBEyQFrZIgQkSSAJLjMc3WHlgWk6sx4mum+FpgkVldTRyNFsQI9QGs1EYmCIYetGK2FjPGDGDEzfQZAxUAlE49AXKmHRakLUQfQ90HA5r1n2w2RovlIP/EA4uU3JFABBOUlyWmDRYPMt7nnkV3uZhrwqa2GBGeMkBC7ZzyTpgxv9pBP/HlTzEm8J7ps2CujrBKu5lPsLGDR+LZazkfilIAggAEnG/FKR4lgQsaJgUJGCCxFiBEQnYwoIUWGAC26TF/SzAQcMAJCYxq6Mlm1k4NlTmscWqzVizxaATrOIUp/aD7XWF6DhcdOxv9Bz2wZSJ1hNL71GnA44PK7Y9oNnAsBhAazbGI3TiBG1rg3VfGaOR04p+OCTaIdQj/vsFEECAAyswgQmags9+sfendXuQlWqIvWBznlyMBbPhiP/jkG3z/9h9yz9h9Yw34xQXuKBrOPA2W3oGc21yODwE6jkAJkRzoSESkYgkGFxIxORgIBhcGChMFklwQDC5MrkyEAwWA8HahXTlwMEEjA7GDNYURovRwYQ4zIIFU8IETA5GQzMkYnRgwDYN0TDNYBsraBYQ2MaAbUDYxoIUVzh4TgGAba4InoODy5Q8i4PnJV4488K4FNrRkr4rlFI4347Y2jpBXBr5xVf7YF7t+Ivx/xjB/3Mnuxfj5PEv5e5hi7l3mI0HpG9mrQXOPQCSAAKLy6wgCSwuS8CCBFIAQRJYQfJAIgUNc79EQABgCYAUJM9JEv8ekng2I4l/neQ5KPmvoHFN2VhQpmCshWs1px4t+fKb34CX3HkI/88R/D9X2WLz2vciTr0De+snc7wbmGLFYbuGuriLJEhMAiZIRLOxIC0SkYhmYQUmSAxAw4AwQSLSxjYmMIEJnsXBsziAAEASzxYASAJAEi+a5H6SuMI8ByXPKYHkhVLyn22vJvPRXNqp7K0O2O2S158/iA94yTdiHhv8P0fw/52OWKtww3WfR3fiBMthTY47uL8P6mkmRBIkIgVNgRWkRUo0gQEL0qJZNIlJwgQmSEESpAITpCARzQIgAQtSkApsY4EJAHAA4tkEBACSeNEkKHkgieek5LlJQhIAkPxXOzYs2N0SW8sjZiVoU+V7XvMjORqTgf/3CP7f22AYj6jlDDed/CMulZHiiTpdwyGBBQ3RFKQhEWnRJAykRQOaRQMsSAsTpMUkk4AlTDBJpCERFlgBBBDgAAsrwAGI5xU8P5J4IEm8KCQhiWdR8pwSAElIApL/WAIECBAgQIAAEd0Wp86vON6JdVvztJf+JKJtULsFm+OS/+cI/p8bYmSnbEDr0NZN3HjtT+CN25jGexgdpEUqSENTYEGTSAUTIiWagozAQFqkgrRoEiZIgrRpFiYwQWKSoFlYkIAVJAbAghRA8ECSAJAEDh5IEpJ4IMk8ByUoeTYDRhLPouQ5JZA8WwLJf4V1rmhbM249uMjvvPgHcf01t6AJ+jXQBf/PEfw/pykh1riZ/bFw7PTLsFE+F7qJkitSgYEU2CIJUpA2EKQNQLNJBSmRNiloGFuYIBVYPFOQBMkVTgHifklgm+cVPD+SeCBJPKcEQBLPouQ5GUk8ixKUPDdJPFvyn63Ol5wd13zVI96Hl775FVFreJacLUfgGf/PEfw/15UkVzOiio2uZ9Vu5LprPpwtPgJNd2MABA4sSAwEEFiQCtICgrQxYAVGQJAC2wBYkIgUL0RwhcDBfwRJQHI/SbyoJPFsyX+1vfFePnbr5fjoR78ZO4c9UQwccLr2rBv/3xH8fxeVmB8QhupAPgt1k2sf/qEM174ya+5mNRnU0XJOY6QhlsMmU7dipDCqMAomCpNEs2mYtEkKE2LIkcmJFZjAguaRhpgQEyItkiskgZI0pIQJnlvIQCLul8gQXBEY2dgGAtsAJMYEAEqjNEqjTMA8UGZiG9vYwjbPFjwHJSh5TgYMGDDP7aAf2GKTtWcMHZxshaNRZLfgyAe82eab8Okv/65wOLK7ObILzFfbaKx0mP/nCP6fa5kkCQK0RvUiDujyDLd038G8fyTML7A/3kFUMY4d62nJ8VNwtHeSZ3FggVNYQVpYAQRXBAC2AQEBBC+IbXAgiecmiftJ4oWRxP1k/oMl/14njmbcNV2AuubYMONcwM6i42DYp/Yn+ZxXemtOdJtA0tOxQWWKibHCVMX/cwT/z4V6xBwMeEbhOE1nIeDE4rE8eOunabOLxHzO4DX4GH1/nPO7F6mL8yQiEYlIhAXNYEHDpCAxFqSFCRJImxQkgSUAUlxm8XxJ4n6SeCBJSOJ+krhfkYBEEgCBQAlK/nWS55VA8hyUvKjkDWbHF3RM7I5rlIULbQ92Oh732I/i5aaT0GBvZgKI9QAhUhD8v0fw/5wkRCUxNhROExG0uIdWLrJ56gYe1v81WhywWl5H2ThiNa4wBbxJItIiCRLRFJggFZjAKRKRFiAAIIAgzbNYXGYFOEhBYv4lYZCEgDBIQhLBcwoAkvvJvEgkIYlnS56/5DkoQcm/5Ghmztw3MbRkvWE2bcjK393wfjzk9M0wNKZq1M0JoExJjcrMEKuB/+cI/p9rucY2Kvs0nQMahROQO5ALprjA6dMvxU3xa+Tx3+bSgaFrdLNryXYNDdEUTIAJmsUkMSEmwBIQQJAEzSIRzQCBBSmAwAgAi3+VMM8iQOYySdxPEgCBAZCEzL9MCUokIQkASJ6/5F9rNh6yt73Jxjjn4Su4Z7rAzz7yvXn0g16as+2QYatnkJk7Ka0RG3MuGyc06/h/juD/PSMK4R3wjHSCg/AGhTmFYxBw8/Uvx/XlK8nFP9BcWE3nyG6PJEiEFUyIBExghAmSIC2SIDGWMIEVJMH90sY2zcY2JkiCf4kkXpAAAgMJQHC/BEASLzIlzymB5Hkl/xqH22bIiVnMeMp4iS968bfkTR/yyrTBHOsXDEBtpjua0GpkEDhgCjiQ+X+O4P+5EnNswBC5jbOCwAAxgjsgmYYZD7/mI3jUqS9kjKfj7gLDaBKRiLRJAhM0Q1o0hG0sSIwJksA2CSQmJUwAkOL5ksT9JPH8SEIS95PE/QIBiSQAAgEJJP8qSiTxnBJInlPyorpmt7GKfe7VRT79MW/DJz/0TWlMzIroDyY2Errawawnuo4EhjZRQzQP/D9H8P+dYWgXyDjEGokyAokN6cQ2tqj9Ln1fuWXrU7hl69M5XB4Q1aTAglQAkAquCHBgAghA3C8RADiwDUCKZ0nxPCTx3CQh8xwk8R9JEv+ZLnWFMq755Ae9Jp934xvT2pwgISbW8zlh2CcZKlhGmMgGTRybgv/nCP6/E8y6kwSblNIh5kBQKoRmQDANgjwOnKfUJY84/bG8+A2fy97wF3i2gtWMeWxwyQMHXSPmA+OwwjrOAAwSGYWmoBkSY4uIIC3SAgIcQCAFkpBEEqRFQ5grJCEJAAsk80ASl1lCEgCSgEQSFpdZUAJCRmEkEYawAWMb2zwHJZKQhCSeLXlOCUA/BlFFzhp9g1q3aOugG0fWXGBfIx958vX4lJvehLa5YK8kDAUOGrMCFNgh6AF1lRmi62bQBep6/p8juOqFUqyJAk7IXODs6ZlzZv76POz4p7DcH1jPL3FE4Xg9TuxNrFaV3JhzlBeBAAsDIAzYwoLE3M82ABb/YYJnk/lXk/h3SpZ1Yk8TdRLrnFjuXcDXb3Lx1IIcCu+98TJ80Eu9PjuL4yz3DtmkUGvBMoOSq14ogqv+BYkFBJAz5CQKnFi8OI84+ZGc3riBQafYnY7Q0HFyJtpUWZG0ahrGgoZIAIIEcAABBLYxwgru1yws/t0CkMRzk4TMZZIAQMnzMmCeg5LnL3keM6gHa7IF/dacjWs2aBfO4rP73HTsoXzhi70lj9IpUGFrZ5tcjzAm2pyzzDVXvVAEV71QjQ7UQBARqAxYhxRN7Myu4VVv/g7G4e/p5yN7HLG/uoGNnX3CI85NjEgLEySiGazAChJhIBUA2MYEaQFgixdGEoH4lwRXSAJA5gVSmOfPPAclKHleyQMt1gMbsznroVETfPEiO8CmFvzUK30Y1x+7gbGbcckDa6CbdQyaSDU2Y8ZVLxTBVS+Usgcm0AghIubYjWSfKAfs6MG87aN+nbH9CauuZ69bsjo4wU5ZII2kRSpoBhO0gLSYMJMMBABJkAT3swLzbJJ4YQpCPFsgnpsMwbNJAhJIJPEsSp4/8zyUoOQ5JfdbV1OjsH36GIcXLyEFZ0vyt6/7ybxUXMNhJKOCUntWh0cEEH3P4XpF5ap/AcFVL1TIhAQABrkQ3kG5TdEMAdf0j+bNbvwLDqdfQ/MF6ykYVoUahVSQFhY0hAlSkBImaBgjbAPQgCQAAAEgCQBJPD8yl0miIMQVMs8SPCeZ55I8pwSS52WeLyXPKYGkV+XcbOTwcI+ymHG+L/zpy34Mt8zPkM3MqcRqYKsFx/oF49ESAYvZgnEcueqFIrjqhZIaQY+zIw2IK1yBGeqBTG7sXpx3f+gT0fDXeKMybowMhz0GUmAFBmxhAqeAAAvbWIHFs6R5kUnigSRxP5nLJHE/SQDIPJcEQBLPlkDynMzzpeS5lRUQjWE84NJqyZ+9xEfxEjuP5CA6ohMlYU5AGqqp8w6PazwMqARXvVAEV71wTjCEIdkntUtyRHrAjAwc4JjRR89D5w/nDR/8TVxqT+C+1SH9rAEBFgAgzBUWGLAAAgAc4MA2ACn+UwT/dY5qsL1KNlL82mt9KC916uFUZhzLYDkeYCfMg1UZORSMEZSErvQ0zFUvFMFVL5x6CKBAjW2C45TYoNYe0dGzQWPgKBsAL735Brzt6c/kVCR3Z2WZaxblFLvrZH8xsWJkeXjEbJyxLgPNhSTAgW0AJBGCkmAFtgCAQASBKDJhsMCCFBiABBIwEhDiOSW2CZ6TDHJwvyJRJJ4teU4GIIaeuebsaeCoH9nOkRaNeZkxqaflyL6D73zU+/L63cvguqCmQcBshkoAwTx6NglmBJrNoASz6LnqhSK46t8lRyj0zPuktYsQBzz22nfh5U5+Bse4HdXk3uFOrptfw3p3zeZ8mxMbZ7iz3sFs2AHAghSA+K8gif8oJ7YKFw4vUOqcnXHBvcPEIjruW53jWG+WfcdP3vLOvNlNL8nFzcTAqhPTes2iBVf9uxBc9e9SisGNQIRPkKsjtoCXOf3mvOa178phHnB8OME57uWavI5DH3CJPW7wQ9krl7DAKWxhcZltbGPxryKeP0n8Z7mvO6CbJs6MFc23mccmh2OyfXyHw3vu4HNveiPe5uZXoZttE7GgNiOglp4W4qp/F4Kr/n1iojVjAhWYxuO43ceZuubVTn80b7D5LtzaP4Pt9UkOZvss1hvsxz406KgApMBckRgIsHhRBAIgzHMIiedHEv+RDp1sX3easlxzcPEcXS9O1Dn7h4d85KPeiM+4+U2YFj27bWAOFIvZ4QRVrEmu+nchuOrfZWozolQaE63s0i16pBsQSzYMb3Xj+/MqZ96EW/U0NnIHu7CpDe5aPJUThzs0CwssSAEEFpfZ5kUhgyQkIYmCABD/+WbDBqvlyKVFo583tnPkLu3znluvxKe+1LvDfI6pnG5zBowroMJSsNHEVf8uBFf9u6TBGpEDI6hcNk2gSNqs58NPfAYPO/FiHJY9luOKutxkpz/Fvg6xwIIUpEVyhQUQvCgkcT/xbJJ4IEn8R6trMT9Khk5oq+e26YBXPfYovvml34PFuMMFNZgMtaBhTQLMRZ9ALVz170Jw1b9LLRCMRFZqO4YYGdknmUEJMpOpa3zhqW9EJ6FvW6xD9KtTLDdGLHAKm2exjW3+tcK8yCTxHyHKxPaxLWINB/euufaah/GbD38fvNgCxEkX1jkxhtmKnjEnMkxpcMhV/04EV/27JBfQsIESaOAUNeaUsmBoB8yplN4cbVzki09+K2frOQ62DthbLSnTFgApnpMFBP8eYZ6DJP5T1DV3HlzAdQHz4/zJi30Es53TzOi42A1kwpZ7uqOJocIYEBa0RnLVvxPBVf8uVSehBzqgB0VFdBRBX7ZIQIfJ1E5ywif5/Ff4AgYS6yzz9Q5tOcPz5Pi0ou8rqzQlJ07MZlyUSIFDmMDi2RxIAsA2Ms9XABKAAZABEkiKxANJRuY55GriWPRMJdnrVrSY2DkcicWcSUE3JmzMWR8MPOOVP40b62kuppHhxFSJAsyAjY6eYJsKAuaFba76dyK46j/VEAPDptjJxvlteNT6MXzj9Z/FM8o27dhTqUwcaxs8bWNimPaJWTDknPvOH3Cm50Uiif8s/bzjaFgTFPosLLJy+2Ii9o7Qcklozmoa+fOX+1C2jp2gdZUTdGSaoQZX/aciuOo/VbBmfxrIBZyaksNV8JCtl+Yrrn8fbs0LcGzgaefOc7pcy1EmHpe4BN3GFsPBin8rSfxHOCgJXaHPwrx1TFNy4/HTnPcRW5szLk3wM494b178hkeSLZktRQr2o9Gnueo/FcFV/6maxanYZMrA3qM/1hgFr3Xt6/DOx96Tu8cDTu2cZH2xcWq1iStQl8x7cUDHf7fSBWMXxNDYcMUJ53YvcXO3wz1HF/nsh7wZb3nTK7OvnpPa4LAdEYaZKkzmqv9UBFf9p1qwBUA/NQ6qKIx0kVxaJx9xywfy5puvyd2sOVPMLrAzHMcNlnlEvznnv9s0JVtrM8msSrJaFI7FnNunfT7wzCvzqQ99U84xcXwSLWDanmHBRoKVXPWfiuCq/1wTnPUlpn5kezjG+qDDGRxT4ICPfdD78xhfy+0bu+RM5LSgaJspG/14yL+FJAAk8e+1WCWsRspMTNVMOXG2mJc5/hi+8RXeD5fCaW2jvTUHTBxz4WBYQiarTlz1n4rgqv9UKdgucwrBgNmsFU2wWhRynJjNtvn2R38w9/kYJ6bC0fEReaJkgca/iiQk8R/pZGxw10aibGxguqMRE/zxwz6Axg6m4oCyvc1WExdyxXYsoASicNV/KoKr/lMNNZkfBEfrQswEZcVytkaIQuWII+rsRn78ho/mN2Of2XQPbbiX1bENyrjJv0QS/5nuyxU7OzscHR0yTgPLTfjrl/4QfOokdazEmMhw2EETnCw9TAOsJ8RV/8kIrvpPNSdgq2NzVqkA3ZwFM2YIOthcDqz6jode8xi+6/r35S8vjHSLk0wX9xk2GtHMugTqOg5b4ih0QzKNa7owAkJCMpAACIAknAgIgwxFQhKBuF/XzcjJbNQ5ZWioTag1ShHLmmzON9nf3efkxgYHq0N+8OHvz8N3XoqMOVH2YBYg2AT6KEDAood5ZcZV/8kIrvpvNdUFIzC7NPBWN786n3niTXliGTi2nmilkJgpR6b1wHVTTxiGE5v0fc/BMPDvNTqJbAwHB5RSWO/MyIDFhSX9ujENa27J4PbNkU+59k15q5tfmc3lRA+0sXLVfyuCq/5btW7G9tE+PibY7/igl3kPXlK3cKFrbE1msVhwfCrUNJdmjeU4sL50wBQBUfj3auOa+XzO0Uysc4LVyDpM256zvvYYvRq3apdXyIfw0S/xLmwczqFPyuEew2yDq/5bEVz132pmyI05Q05c2qnsMuNbHvRerDdPc/7oItpbcskDLWDdifnOFosxCFU26fn36kpFY2MVxhLH6FBUJoTvvcQl77G1cx3f9JB3Y6PbZNnB0E1Qg+Sq/2YEV/33UtJaYR0Ltps5NcDxYw/hK65/W24rAwcB4/aCCbNzcU2MjbbT0zUj8+9WSmE9Dpx0Rx+Fo4ByOHD9ULmxzchhzdff9Pa87HUvBstEvUg2mGZbbOTAVf+tCK7677UacQl21hDVEFCnwute94p8zA1vwpM2GtceVo67hwimi5eICFbDwLry75bDmqOF2OhmrKaRS8OSbSpn+8bTzjQ+5pY34R1PvzLLNfQRxLRkBkzLCU3JVf+tkG1z1X+f9QDqoJhsjbHvqE5KG1l5yZv9+edw2/5ZHrJzksMyYZvFBHeXib6BHACkTWIawjZpAzCZy9LGEs3GNomBQE72e7OxFoeeWKhnczbn1sN7YbbJ/mt/E20KjnkOFVDCBGRAB4ir/vsQXPXf6vys41I/wLAm3DEAjPugwtQd5/uufWOe8rDC7f1Au2+X/Z2Oo4NDNCvMm/j3Kl1le2XqamBzZ5uNEe7RGja2ecp174bZ4Fj0uB6yq8ZyBGpj6kfW5qr/XgRX/bc6hTjGDBYLmME2UPpjUCpbwA3XvhFfyeuyf3Q7F6/b5sSFHk5ssH245MiVpJE0bHM/AxCkAkkASOKBJAGg9cSlHOD4jHGZnJtXNNzDp596GR78oDdkGyACaZPjFBZdAB2Vjllw1X8vZNtc9T/WPtCN9/Dov/osrh0nNo7E+bmYlaBV08YEwCkSkwrSxhYpyEwADCTQbGxjgS2k5Nh8gyfuXuAEPdUj99YRv9a3s9sf4zhX/Q9GcNX/aNtekjrJDz38w/kL7TMeT+ZjZZ2Vfn3Ei8o2z09Zrbk9Vpwa5uwseu7t9viFl/5k9rpjHM+LXPU/GsFV/6OlRmrrefTJl+AL5q/Dfed22T8zo4VZZfLcbPOisA1A7Tq6pYnjc56+fw8fc/L1eLUzL8fOCnDjqv/RCK76Hy2mnl5wYoB3eqm35p6t43TDmpUPOJM7ANjmRWGb59ZlZRWFiSUbi+N86sPeDQZDB8QOV/2PRnDV/2hDnbOnFQTc1K7hu294F/7u8BxdX1mWwvNjGwDb/EuOnMxWjfPrPb7pse/G8WPXcKyKYXmWgZ6r/kcjuOp/NLdkJ3rWbc3QF974Ya/NG7SHUZhxsD7kX8s2z6EEhzvijaaH8dbXvwrRgIC6fZJirvqfjeCq/9FmDu7Vmlk/Y75u9KuBz3rU2/C4/Qt0GwXb/HvstTXjeMinPuZt2G7HiFxywMCKQrG56n80gqv+ZwuoIVgdEX2hlk1e9rqX5J13Xpp7p0O6fgOOkv0SLHtRPDGXGG3IGauAQrClOWsa+2VgL0Y2LzZUNznqkjefvRwv+6CXQQZ3MzbGiRUDDOKq/9EIrvofLdNs09MWPYwTex1Ui0+86XU4b7G8dBEdmzNOa07Qwzq5cLTP8dmCsU50EfS14779XY6NhZ2d48yPJi7dtMlsnJjWyaff+Fps0XNYwauBsQt2qFC56n82gqv+R2tVlGacDQQDYIuXOfnivPaJl2HYClZecYtmTGlK1zPbOsa5SxfpqpgB+/v7zE4cZx1icd8R3u7h4JC76z5ves3L80onXoy2mmhAlBk9lWIzdVz1PxvBVf+jNWCUqOuEChsk1MLQd3z2DW/KM9ohx/Yb58cj4uIR+1s9bib6jjKu4XDNuNGRmDbrmY5WlLXZKj2rHPiCW96UaV5otdIDhNAaJpnGVf/DEVz1P5oHowjoZkxu9ONIT2WX4BU2Hssbzx/NE7bE8ZhxcZH4aKCuTS46GEcIcTgTbbmkTBOr7Z5TU8fT+4G32XpxXnrzYZxTR3SF2mDdJpiMqPQ2V/2PRnDV/2gLQQHGKoiOGgUO11zjDrrgix7xThzGnItVzBZzNiZRFEzDSPaF9bxQh4lZCWgTOxRunzU4LHzGg9+M1vecpsCUUIC+su5NZKI0V/2PRnDV/2xhaksGm0JAVCYZJrjUw6O3Hsnnd6/Gk9njxH6jLSoXNHCq38RRGMfGdf0WgwdKb+zGfiafe8Mb8dKnHsNYRB1hNSwBqEB2HaQhzFX/oxFc9T/a2FYQwSaBJ5jGETbmHJbGJlA958Nf9i14h2MvyZ9sHhJ7S/pTxzg3HrGxFiez43Bvn9nOApYrnjQ74s12Hs7HPPR1GbVgPsAqR/qNBW4DjBPzJqIWDtW46n80ZNtc9b9WG2HqIPKQr/uLn+Cz9n+Xg82JMxfWXL95nNoOeYpW7M1mzPY7Pvfk6/OJL/k2HPQLZgldcNX/Xsi2uep/rUOO2Lx3Rbv2OPcxsbp4Hz9x9Dd80b2/yYWLd0HMmHnGlzzojXj7h74ynU5wkor2RsrmBhSu+t8L2TZX/e+1hkkj6kXB0IBmclix3KxsujKG6CZBm5i6QnWBbBAFSnDV/1oEV/2vtl9g2XcUgNWKCzrioIfY3CG1wbno6Nyxb3GuiJodlOC+TkxFXPW/GrJtrvrfK0eg4whwwEYCU6K+wTiANsnlGneFmFfWwJrGMRcYgZ6r/vdCts1V/3tNQIXGFQVo00BUSExxYRKMiMUEQ0AXBQ2wF42dWrjqfy2Cq/5XO6zABG4rVm2X5gOoQdJTDmbsrZbUNVSAKvoo7DNxNB2xWQtX/a+GbJur/hdbMVj0zGCESSCB02QvAPohWfbBfJzQ0GibHaXBsjQWdFz1vxayba666qr/jQiuuuqq/60Irrrqqv+tCK666qr/rQiuuuqq/60Irrrqqv+tCK666qr/rQiuuuqq/60Irrrqqv+tCK666qr/rQiuuuqq/60Irrrqqv+tCK666qr/rQiuuuqq/60Irrrqqv+tCK666qr/rQiuuuqq/60Irrrqqv+tCK666qr/rQiuuuqq/60Irrrqqv+tCK666qr/rQiuuuqq/60Irrrqqv+t+EfEfOIv3/zfUQAAAABJRU5ErkJggg==',waze:'data:image/png;base64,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'};
function routeNavigationAppButton(provider,enabled){
 const label=provider==='google'?'Google Maps':'Waze';
 return '<button type="button" class="route-nav-app" aria-label="'+label+'" title="'+label+'" onclick="routeOpenNavigation(\''+provider+'\')" '+(!enabled?'disabled':'')+'><img src="'+routeNavigationIcons[provider]+'" width="36" height="36" alt=""></button>';
}
function routeStopsFooter(d){
 const s=routeNavigationState(d);
 if(!s.total)return '<button type="button" onclick="routeMinimizePanel()">Karte</button>';
 if(s.sent!==s.total||cloudOrderAction)return '<button type="button" onclick="routeSendFromStops()" '+(!s.canSend?'disabled':'')+'>'+(cloudOrderAction?'Nosūta…':'Sūtīt rezervācijas un rādīt maršrutu')+'</button>';
 return (buyerTripRouteId&&buyerTripById(buyerTripRouteId)?activeDriveLaunchHTML(buyerTripRouteId):routeNavigationAppButton('google',s.enabled)+routeNavigationAppButton('waze',s.enabled));
}
function routeStopBookingLabel(group){
 if(!group?.items?.length||!cloudOrdersReady||cloudOrdersError)return '';
 let confirmed=0,waiting=0;
 for(const item of group.items){
  const product=db.products[item.i],trip=product&&cloudTrip.get(product.cloudId),linked=trip&&cloudTripReservation(trip),order=linked&&cloudOrderById(linked.id);
  if(order?.status==='confirmed')confirmed++;else if(order?.status==='pending')waiting++;
 }
 const total=group.items.length;
 if(confirmed===total)return '✓ Apstiprināts';
 if(confirmed+waiting===0)return 'Nav nosūtīts';
 return [confirmed?'Apstiprināti '+confirmed+'/'+total:'',waiting?'Gaida '+waiting+'/'+total:'',total>confirmed+waiting?'Nav nosūtīti '+(total-confirmed-waiting):''].filter(Boolean).join(' · ');
}
function routeFocusStop(index){
 const p=activeStopPlan()?.stops[index]?.point;if(!routeNavigationPoint(p)||!activeMap||activeMapMode!==1)return;
 activeMap.setView(p,Math.max(activeMap.getZoom(),13),{animate:true});
}
function routeTripSummaryHTML(d){
 if(!d.plan||!d.selection)return '';
 const plan=d.plan,direct=!!plan.directPickup;
 const money=cents=>'€'+(cents/100).toFixed(2);
 const time=(i)=>direct&&routeDirectPickup?.pickupEta?pickupEtaLabel(routeDirectPickup.pickupEta):stopArrival(plan.arrivals[i],i);
 let total=0;
 const rows=plan.stops.map((stop,i)=>{
  const group=d.selection.stops[i],items=group?.items||[],amount=items.reduce((sum,item)=>{
   const p=db.products[item.i],trip=p&&cloudTrip.get(p.cloudId),o=trip&&cloudTripReservation(trip),cents=o?Number(o.price_cents):Math.round(Number(p?.price||0)*100);
   return sum+Number(item.amount||0)*cents
  },0);total+=amount;
  const status=routeStopBookingLabel(group),pending=status.includes('Gaida'),approved=status==='✓ Apstiprināts';
  const products=items.map(x=>esc(x.icon||'🧺')+' '+esc(x.name)+' · '+esc(x.amount)+' '+esc(x.unit)).join(' · ');
  return '<div class="trip-summary-stop"><span class="trip-summary-number">'+(direct?'B':i+1)+'</span><div class="trip-summary-location"><b>'+esc(stop.seller||stop.place)+'</b><small>'+esc(stop.place||'')+'</small><small>'+products+'</small></div><div class="trip-summary-meta"><b>'+money(amount)+'</b><small>'+esc(time(i))+'</small><small class="trip-summary-status '+(pending?'trip-status-pulse':approved?'trip-status-approved':'')+'">'+esc(status)+'</small></div>'+(!direct?'<button type="button" class="route-stop-focus" aria-label="Rādīt pieturu kartē" onclick="routeFocusStop('+i+')">⌖</button>':'')+'</div>';
 }).join('');
 const start='<div class="trip-summary-stop trip-summary-endpoint"><span class="trip-summary-number">A</span><b>'+esc(from||'Sākumpunkts')+'</b><small>'+esc(stopDeparture?new Date(stopDeparture).toLocaleTimeString('lv-LV',{hour:'2-digit',minute:'2-digit'}):'')+'</small></div>';
 const end=direct?'':'<div class="trip-summary-stop trip-summary-endpoint"><span class="trip-summary-number">B</span><b>'+esc(to||'Galamērķis')+'</b><small>'+esc(stopArrival(plan.duration,plan.stops.length))+'</small></div>';
 return '<section class="trip-summary"><div class="trip-summary-metrics"><span><small>Attālums</small><b>'+esc(routeKm(plan.distance/1000))+'</b></span><span><small>Ilgums</small><b>'+esc(routeTime(routeTotalSeconds(d)))+'</b></span><span><small>Produkti</small><b>'+money(total)+'</b></span></div>'+start+rows+end+'</section>';
}
function routeReserveContent(d){
 if(!d.ready)return routeUnavailableNote();
 return '<div class="route-stop-wait"><label for="routeStopWait">Laiks katrā pieturā</label><select id="routeStopWait" onchange="changeStopWait(this.value)">'+[5,10].map(n=>'<option value="'+n+'" '+(n===stopWait?'selected':'')+'>'+n+' min</option>').join('')+'</select></div>'+routeAutomaticStatus(d)+pickupSavingsHTML(d.selection)+routeTripSummaryHTML(d)+(!d.selected?'<p class="route-screen-note">Vēl nav atzīmētu produktu.</p>':'')+'<p class="route-summary-info">Braukšanas laiks ir aptuvens, bez tiešsaistes satiksmes datiem.</p>'+routeNavigationContent(d);
}

const routeHistoryStoragePrefix='laukur-route-history-v1:';
const routeHistoryMemory=new Map();
function routeHistoryKey(){return cloudUser?.id?routeHistoryStoragePrefix+cloudUser.id:''}
function routeHistoryId(start,end){return JSON.stringify([normalizePlace(start),normalizePlace(end)])}
function routeHistoryValidPoint(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180}
function routeHistoryTrim(rows){
 const unique=new Map();
 for(const r of rows){
  if(!r||typeof r.from!=='string'||typeof r.to!=='string'||!r.from.trim()||!r.to.trim()||!Number.isFinite(r.used)||!routeHistoryValidPoint(r.start))continue;
  const id=routeHistoryId(r.from,r.to);
  if(!unique.has(id))unique.set(id,{id,from:r.from,to:r.to,start:r.start,used:r.used,star:!!r.star});
 }
 const sorted=[...unique.values()].sort((a,b)=>b.used-a.used);
 // Five most recent routes plus every starred route; never duplicate a favorite.
 return sorted.filter((r,i)=>i<5||r.star);
}
function routeHistoryRead(){
 const key=routeHistoryKey();if(!key)return [];
 try{const raw=localStorage.getItem(key);if(raw!==null){const rows=JSON.parse(raw);if(Array.isArray(rows))return routeHistoryTrim(rows)}}catch(e){}
 return routeHistoryMemory.get(key)||[];
}
function routeHistoryWrite(rows){
 const key=routeHistoryKey();if(!key)return [];
 const saved=routeHistoryTrim(rows);routeHistoryMemory.set(key,saved);
 try{localStorage.setItem(key,JSON.stringify(saved))}catch(e){}
 return saved;
}
function routeRemember(start){
 if(!cloudUser||!routeData||!routeHistoryValidPoint(start))return;
 const a=from.trim(),b=to.trim();if(!a||!b)return;
 const id=routeHistoryId(a,b),rows=routeHistoryRead(),previous=rows.find(r=>r.id===id);
 routeHistoryWrite([{id,from:a,to:b,start:[...start],used:Date.now(),star:!!previous?.star},...rows.filter(r=>r.id!==id)]);
}
function routeHistoryRows(){
 const rows=routeHistoryRead();if(!rows.length)return '';
 const group=(title,items)=>items.length?'<div class="route-history-group"><small>'+title+'</small>'+items.map(r=>'<div class="route-history-row"><button type="button" class="route-history-load" data-route-key="'+esc(r.id)+'" onclick="routeHistorySelect(this.dataset.routeKey)"><span>'+esc(r.from)+' → '+esc(r.to)+'</span></button><button type="button" class="route-history-star'+(r.star?' is-starred':'')+'" data-route-key="'+esc(r.id)+'" aria-pressed="'+r.star+'" aria-label="'+esc((r.star?'Noņemt no saglabātajiem: ':'Saglabāt maršrutu: ')+r.from+' → '+r.to)+'" onclick="routeHistoryToggle(this.dataset.routeKey)">'+(r.star?'★':'☆')+'</button></div>').join('')+'</div>':'';
 return group('Saglabātie maršruti',rows.filter(r=>r.star))+group('Nesenie maršruti',rows.filter(r=>!r.star));
}
function routeHistoryToggle(id){
 const rows=routeHistoryRead(),match=rows.find(r=>r.id===id);if(!match)return;
 routeHistoryWrite(rows.map(r=>r.id===id?{...r,star:!r.star}:r));
 const host=$('routeHistory');if(host){host.innerHTML=routeHistoryRows();[...host.querySelectorAll('.route-history-star')].find(b=>b.dataset.routeKey===id)?.focus({preventScroll:true})}
}
function routeHistorySelect(id){
 routeDirectPickup=null;routeDirectStops=false;
 const r=routeHistoryRead().find(x=>x.id===id);if(!r)return;
 buyerTripReplanIntent=null;locationRequest++;locationPending=false;locationMessage='';from=r.from;to=r.to;
 routeStartGPS={label:from,point:[...r.start]};stopDeparture=defaultDeparture();clearRoute();found=false;
 const start=$('routeStart'),end=$('routeDestination'),departure=$('routeDeparture');
 if(start)start.value=from;if(end)end.value=to;if(departure)departure.value=stopDeparture;
 const status=document.querySelector('.location-status');if(status)status.textContent='';
 paintLocationFieldButton('routeLocate',false);refreshRouteResults();
 $('calculateRouteButton')?.focus({preventScroll:true});
}

function routeInputContent(){
 return buyerTripReplanNote()+(routeDirectPickup?.productId&&routeDirectPickupMatches()?'<p class="route-screen-note" role="status">✓ Rezervācijas pieprasījums nosūtīts. Aprēķinām maršrutu līdz pārdevējam.</p>':'')+'<datalist id="routePlaces">'+Object.keys(routePlaces).map(name=>'<option value="'+esc(name)+'"></option>').join('')+'</datalist><label for="routeStart">No kurienes?</label><div class="nearby-city-field route-start-field"><input id="routeStart" list="routePlaces" placeholder="Mana atrašanās vieta vai pilsēta" value="'+esc(from)+'" oninput="changeStart(this.value)">'+locationFieldButton('routeLocate','useMyLocation(true)',locationPending)+'</div><small class="location-status" role="status" aria-live="polite">'+esc(locationMessage)+'</small><label for="routeDestination">Uz kurieni?</label><input id="routeDestination" list="routePlaces" placeholder="Piem., Rīga" value="'+esc(to)+'" oninput="changeDestination(this.value)" '+(routeDirectPickup?.productId&&routeDirectPickupMatches()?'readonly':'')+'>'+(routeDirectPickup?.pickupEta&&routeDirectPickupMatches()?'<small>Saņemšana: '+esc(pickupEtaLabel(routeDirectPickup.pickupEta))+'</small>':'<label for="routeDeparture">Izbraukšanas laiks</label><input id="routeDeparture" type="datetime-local" max="'+esc(reservationMaxDeparture())+'" value="'+esc(stopDeparture||defaultDeparture())+'" onchange="changeStopDeparture(this.value)"><small>Rezervācijas līdz 5 dienām uz priekšu.</small>')+'<button type="button" class="wide" id="calculateRouteButton" onclick="calculateRoute()" '+(!routeReady()||routePending||locationPending||!reservationWithinLimit(stopDeparture)?'disabled':'')+'>'+(routePending?'Aprēķina maršrutu…':'Aprēķināt maršrutu')+'</button><div id="routeInputStatus" role="status">'+routeInputStatus()+'</div><div id="routeHistory" class="route-history">'+routeHistoryRows()+'</div><p class="route-screen-note">Maršruta aprēķinam sākuma un beigu koordinātas tiek nosūtītas OSRM demo pakalpojumam.</p>';
}
function routeInputStatus(){return routeError?'<p class="route-error" role="alert">'+esc(routeError)+'</p>':routePending?'<p class="route-screen-note">Meklē braukšanas ceļu…</p>':''}
function routeResults(d=routeDashboard()){
 return routeStepShell(3,'<div id="routeProductsContent">'+(routeOpenSteps.has(3)?routeProductsContent(d):'')+'</div>',d)+routeStepShell(6,'<div id="routeReviewContent">'+(routeOpenSteps.has(6)?routeReviewContent(d):'')+'</div>',d)+routeStepShell(4,'<div id="routeReserveContent">'+(routeOpenSteps.has(4)?routeReserveContent(d):'')+'</div>',d);
}
function routeCurrentStep(){return routeData?([...routeOpenSteps][0]||0):1}
function routeDirectPickupContent(d){
  const state=routeNavigationState(d),g=d.plan.stops[0];
  const pickup=routeDirectPickup?.pickupEta,scheduled=pickup&&Number.isFinite(Date.parse(pickup)),depart=scheduled?Date.parse(pickup)-d.plan.duration*1000:null;
  const schedule=scheduled?'<small>Saņemšana: '+esc(pickupEtaLabel(pickup))+'</small><small>'+esc(depart<Date.now()?'Lai ierastos laikā, jāizbrauc agrāk.':'Izbraukšana ap '+pickupEtaLabel(depart))+'</small>':'';
  const status=cloudOrderAction?'Nosūta rezervācijas…':state.sent===state.total&&state.total?(state.waiting?'Gaida pārdevēja apstiprinājumu':'✓ Rezervācijas apstiprinātas'):!state.ready?'Pārbauda rezervācijas…':!state.canSend?'Pārbaudi produktu pieejamību un rezervāciju statusu.':'';
  return '<div class="route-full-summary" style="display:grid;gap:6px"><span><strong>'+esc(g.seller)+(g.place?' · '+esc(g.place):'')+'</strong><small>'+esc(routeKm(d.plan.distance/1000)+' · '+routeTime(d.plan.duration))+'</small>'+schedule+(status?'<small role="status">'+esc(status)+'</small>':'')+'</span>'+routeTripSummaryHTML(d)+cloudFeedbackHTML()+'<div class="route-flow-footer" style="padding:0;border:0;background:transparent;box-shadow:none">'+(state.sent===state.total&&state.total?(buyerTripRouteId&&buyerTripById(buyerTripRouteId)?activeDriveLaunchHTML(buyerTripRouteId):routeNavigationAppButton('google',state.enabled)+routeNavigationAppButton('waze',state.enabled)):'<button type="button" onclick="routeSendFromStops()" '+(!state.canSend?'disabled':'')+'>'+(cloudOrderAction?'Nosūta…':'Sūtīt rezervācijas un rādīt maršrutu')+'</button>')+'</div></div>';
}
function routeTopSummary(d){
 return d.ready?'<button type="button" class="route-full-summary" onclick="'+(routeAllOptions.length>1&&!routePicking()?'routeReopenAlternatives()':'routeToggleStep(1)')+'" aria-label="Rediģēt maršrutu"><span><strong>'+esc(from)+' → '+esc(to)+'</strong><small>'+esc(routePicking()?routeOptionLabel(routeData):routeStepSubtitle(2,d))+(testOffersEnabled?' · TESTA DATI':'')+'</small></span><span class="route-edit-label">Mainīt ›</span></button>':'';
}
function routeReopenAlternatives(){routeAlternativeCollapsed=false;routeResetOfferDetail();routeCancelOfferPreview();if(routeAllOptions.length<2)return;clearStopPlan();routeRefreshCriteria();if(!routeAlternatives.includes(routeData)){routeDistanceCache.clear();routeData=routeAlternatives[0]}routeOpenSteps=new Set([5]);refreshRouteResults();fitMapOffers()}
function routePanelTools(d,n){
 if(!d.ready||routePicking())return '';
 return '<div class="route-flow-actions">'+[[2,'filter','Filtri',''],[3,'list','Piedāvājumi',d.items.length],[6,'basket','Pārskats',d.selected],[4,'route','Pieturas',d.selection?.stops.length||0]].map(([step,icon,label,count])=>'<button type="button" class="route-flow-tool" aria-pressed="'+(step===n)+'" onclick="routeToggleStep('+step+')">'+mapIcon(icon)+'<span>'+label+'</span>'+(count!==''?'<b>'+count+'</b>':'')+'</button>').join('')+'</div>';
}
function routeFlowContent(n,d){
 if(n===4&&d.plan?.directPickup)return routeDirectPickupContent(d);
 return n===5?routeAlternativeContent():n===1?routeInputContent():n===2?routeFilters(d):n===3?routeProductsContent(d):n===6?routeReviewContent(d):n===4?routeReserveContent(d):'';
}
function routeMinimizePanel(){const n=routeCurrentStep();if([1,2,3,4,6].includes(n))routeLastPanelStep=n;routeResetOfferDetail();routeCancelOfferPreview();routeOpenSteps.clear();refreshRouteResults()}
function routeViewFinalMap(){routeResetOfferDetail();routeCancelOfferPreview();if(routePicking()){routeConfirmAlternative();return}routeOpenSteps.clear();refreshRouteResults();fitMapOffers()}
function routeCancelOfferPreview(){
 if(routeOfferPreviewTimer!==null){clearTimeout(routeOfferPreviewTimer);routeOfferPreviewTimer=null}
 $('laukurMap')?.classList.remove('route-offer-preview');
}
function routePreviewOffers(){
 if(page!==1||!cloudUser||!routeData||routeCurrentStep()!==2||!marketScopeReady())return;
 routeRecentRemember();routeResetOfferDetail();
 routeCancelOfferPreview();const source=routeData;
 routeReviewMapOnly=false;routeOpenSteps.clear();refreshRouteResults();fitMapOffers();
 $('laukurMap')?.classList.add('route-offer-preview');
 routeOfferPreviewTimer=setTimeout(()=>{
  routeOfferPreviewTimer=null;$('laukurMap')?.classList.remove('route-offer-preview');
  // Do not reopen the sheet if the user moved elsewhere or chose another action.
  if(page===1&&cloudUser&&detail<0&&publicSeller===null&&routeData===source&&routeCurrentStep()===0&&$('routeFullscreen'))routeNavigateStep(3);
 },2000);
}
function routeChoiceToggle(){if(!routePicking())return;routeAlternativeCollapsed=!routeAlternativeCollapsed;refreshRouteResults()}
function routeFlowHeadActions(n,d){
 if(n===5)return '<button type="button" class="route-choice-confirm" onclick="routeConfirmAlternative()">Turpināt</button><button type="button" class="route-choice-toggle" aria-label="'+(routeAlternativeCollapsed?'Izvērst':'Sakļaut')+' maršruta variantus" aria-expanded="'+(!routeAlternativeCollapsed)+'" aria-controls="routeFlowBody" onclick="routeChoiceToggle()">'+(routeAlternativeCollapsed?'⌄':'⌃')+'</button>';
 return (n===2?'<button class="route-filter-top" type="button" aria-label="Ritināt filtrus uz augšu" title="Uz augšu" onclick="routeFilterToTop()">↑</button>':'')+nearbyTool('minimize','Minimizēt paneli',d.ready?'routeMinimizePanel()':'go(0)','id="routeFlowClose"');
}
function routeFilterToTop(){const panel=$('routeFlowSheet'),body=$('routeFlowBody');if(panel)panel.scrollTop=0;if(body)body.scrollTop=0}
function routeFlowFooter(n,d){
 if(n===5)return '';
 if(n===2&&cloudMarketError)return '<button type="button" class="wide" onclick="cloudLoadMarket()">Atjaunot piedāvājumus</button>';
 if(n===2)return '<button type="button" class="route-step-secondary" onclick="routeMinimizePanel()">Atlasīt kartē</button><button type="button" onclick="routePreviewOffers()" '+(!marketScopeReady()?'disabled':'')+'>'+(marketScopeReady()?'Skatīt piedāvājumus':'Ielādē piedāvājumus…')+' (<span id="routeFilteredCount">'+d.items.length+'</span>)</button>';
 if(n===3)return '<button type="button" class="route-step-secondary" onclick="routeNavigateStep(2)">‹ Filtri</button><button type="button" onclick="routeNavigateStep(6)" '+(!d.selected?'disabled':'')+'>Pārskats · '+d.selected+'</button>';
 if(n===6)return '<button type="button" class="route-step-secondary" onclick="routeNavigateStep(3)">‹ Piedāvājumi</button><button type="button" onclick="routeNavigateStep(4)" '+(!d.selected?'disabled':'')+'>Pieturas · '+(d.selection?.stops.length||0)+'</button>';
 if(n===4)return d.plan?.directPickup?'':routeStopsFooter(d);
 return '';
}
function routePage(){
 syncAutomaticStops();const d=routeDashboard(),n=routeCurrentStep();
 return '<div class="nearby-stage route-fullscreen'+(d.ready?' route-ready':'')+'" id="routeFullscreen"><div id="routeMapArea" '+(d.ready?'':'inert aria-hidden="true"')+'>'+(d.ready?map(routeMapItems(d),true):workspaceBackgroundMap(true))+'</div><div class="nearby-mode">'+marketTabs()+'</div><div class="route-control-dock"><div id="routeTopSummary">'+routeTopSummary(d)+'</div><div id="routePanelTools">'+routePanelTools(d,n)+'</div><section class="nearby-sheet route-flow-sheet" id="routeFlowSheet" data-step="'+n+'" '+(n?'':'hidden')+' aria-label="Maršruta plānošana"><div class="nearby-sheet-head"><h2 id="routeFlowTitle">'+esc(routeStepTitles[n]||'')+'</h2>'+'<div class="route-flow-head-actions" id="routeFlowHeadActions">'+routeFlowHeadActions(n,d)+'</div></div><div class="nearby-sheet-body" id="routeFlowBody" '+(n===5&&routeAlternativeCollapsed?'hidden':'')+'>'+routeFlowContent(n,d)+'</div><div class="route-flow-footer" id="routeFlowFooter">'+routeFlowFooter(n,d)+'</div></section></div>'+livePickupBanner()+'<small class="route-map-message" id="mapTileStatus" role="status"></small></div>';
}
function routeToggleStep(n){
 if(routeCurrentStep()===2&&[3,4,6].includes(n)&&routeData)routeRecentRemember();
 routeResetOfferDetail();routeCancelOfferPreview();if(!routeStepTitles[n]||!routeData&&n!==1)return;
 if([1,2,3,4,6].includes(n))routeLastPanelStep=n;
 routeOpenSteps=routeCurrentStep()===n&&routeData?new Set():new Set([n]);
 refreshRouteResults();
}
function routeNavigateStep(n){
 if(routeCurrentStep()===2&&[3,4,6].includes(n)&&routeData)routeRecentRemember();
 routeResetOfferDetail();routeCancelOfferPreview();if(!routeStepTitles[n]||!routeData&&n!==1)return;
 if([1,2,3,4,6].includes(n))routeLastPanelStep=n;
 routeOpenSteps=new Set([n]);refreshRouteResults();
}
function routeRevealStep(n){if(routeCurrentStep()!==n)routeNavigateStep(n)}

/* Animate real panel changes, never a routine rerender of the same view. */
let laukurPanelGhost=null, panelMotionClick=null;
const panelMotionAnchors=new Map();
function panelMotionWide(){return window.innerWidth>=600&&window.innerHeight>=560}
function panelMotionButtonRect(el){if(!el||!el.getBoundingClientRect)return null;const r=el.getBoundingClientRect();return r.width>0&&r.height>0?{left:r.left,top:r.top,width:r.width,height:r.height}:null}
function panelMotionCapture(event){const el=event.target?.closest?.('button,a,[role="button"],summary');if(!el||!panelMotionWide())return;const rect=panelMotionButtonRect(el);if(!rect)return;const click={el,rect};panelMotionClick=click;setTimeout(()=>{if(panelMotionClick===click)panelMotionClick=null},0)}
function panelMotionKeySelector(key){const [family,name]=key.split(':');if(family==='workspace'&&['2','3','4'].includes(name))return '[data-guide-nav="'+name+'"]';if(family==='nearby'&&['filters','offers','review','trip','settings','info'].includes(name))return '[data-nearby-panel="'+name+'"]';if(family==='route'&&['2','3','4','6'].includes(name))return '#routePanelTools button[onclick="routeToggleStep('+name+')"]';return family==='route'?'.market-route-tab':family==='nearby'?'.market-nearby-tab':null}
function panelMotionKeyRect(key){const selector=panelMotionKeySelector(key);if(!selector)return null;for(const el of document.querySelectorAll(selector)){const r=panelMotionButtonRect(el);if(r)return r}return null}
function panelMotionAnchor(key,opening){if(opening){const click=panelMotionClick,rect=click?.rect||panelMotionKeyRect(key);if(rect)panelMotionAnchors.set(key,{el:click?.el,rect});else panelMotionAnchors.delete(key);return rect}const stored=panelMotionAnchors.get(key),el=stored?.el;if(el){if(el.isConnected){const live=panelMotionButtonRect(el);if(live)return live}const id=el.id,action=el.getAttribute?.('onclick');if(id||action){for(const candidate of document.querySelectorAll('button,a,[role="button"],summary')){if(id?candidate.id===id:candidate.getAttribute('onclick')===action){const live=panelMotionButtonRect(candidate);if(live)return live}}}return stored.rect}return panelMotionKeyRect(key)||stored?.rect||null}
function panelMotionDirection(rect,button,distance=14){if(!rect||!button||!rect.width||!rect.height)return null;const x=button.left+button.width/2,y=button.top+button.height/2,rx=rect.left,ry=rect.top,w=rect.width,h=rect.height;const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));let dx=x-clamp(x,rx,rx+w),dy=y-clamp(y,ry,ry+h);if(Math.hypot(dx,dy)<1){dx=x-(rx+w/2);dy=y-(ry+h/2)}const length=Math.hypot(dx,dy);if(length<1)return null;return {offset:(distance*dx/length).toFixed(2)+'px '+(distance*dy/length).toFixed(2)+'px',origin:(100*clamp((x-rx)/w,0,1)).toFixed(1)+'% '+(100*clamp((y-ry)/h,0,1)).toFixed(1)+'%'}}
function laukurPrepareDialogMotion(dialog,openingAnchor=null){if(!dialog||dialog.id==='laukurGuide'||!dialog.style)return;dialog.style.removeProperty('--laukur-dialog-shift-x');dialog.style.removeProperty('--laukur-dialog-shift');dialog.style.removeProperty('--laukur-dialog-origin');if(!panelMotionWide())return;const anchor=openingAnchor||panelMotionClick?.rect||(dialog.id==='inboxDialog'?panelMotionButtonRect($('noticeHeader')):null);if(!anchor)return;const view={left:0,top:0,width:window.innerWidth,height:window.innerHeight};if(dialog.id==='inboxDialog'){const top=(parseFloat(dialog.style.getPropertyValue('--inbox-top'))||60)+8,right=(parseFloat(dialog.style.getPropertyValue('--inbox-right'))||0)+12,w=Math.min(560,view.width-24);Object.assign(view,{left:view.width-right-w,top,width:w,height:Math.min(780,view.height-top-12)})}const direction=panelMotionDirection(view,anchor);if(direction){const [x,y]=direction.offset.split(' ');dialog.style.setProperty('--laukur-dialog-shift-x',x);dialog.style.setProperty('--laukur-dialog-shift',y);dialog.style.setProperty('--laukur-dialog-origin',direction.origin)}}
function laukurShowModal(dialog,anchor=null){if(!dialog)return;laukurPrepareDialogMotion(dialog,anchor);dialog.showModal()}
/* KlauKur Pulse: public content, account-scoped read state, local guest fallback. */
const brandPulseSeen=new Set(),brandPulseReadPrefix='klaukur-insight-read-v1:',brandPulseKinds={fact:'Fakts',tip:'Ieteikums',insight:'Atziņa',statistic:'Statistika'};
const brandPulseIntro='🍎 Fakti, ieteikumi un atziņas vēl aug dobē! 🌱 Drīzumā novāksim pirmo ražu un dalīsimies ar tevi.';
let brandPulsePost=null,brandPulseUid=null,brandPulseEpoch=0,brandPulseRequest=0,brandPulseRemoteRead=false,brandPulseLoaded=false,brandPulseLoading=false;
const brandPulsePending=new Set();
function brandPulseKey(){return brandPulsePost?brandPulseReadPrefix+(brandPulseUid||'guest')+':'+brandPulsePost.id:brandPulseReadPrefix+'klaukur-intro-20261229'}
function brandPulseIsSeen(){const key=brandPulseKey();try{return brandPulseRemoteRead||brandPulseSeen.has(key)||localStorage.getItem(key)==='1'}catch{return brandPulseRemoteRead||brandPulseSeen.has(key)}}
function brandPulsePaint(){
 const button=$('brandPulseButton');if(!button)return;
 const unread=!brandPulseIsSeen();button.dataset.newFact=String(unread);button.setAttribute('aria-label',unread?'KlauKur — jauna atziņa':'KlauKur — atziņa apskatīta');
}
function brandPulseRender(){
 const p=brandPulsePost,c=$('brandPulseContent'),t=$('brandPulsePostTitle'),k=$('brandPulseKind');if(!c||!t||!k)return;
 c.textContent=p?p.body:brandPulseIntro;c.dataset.insightId=p?p.id:'klaukur-intro-20261229';t.hidden=!p;k.hidden=!p;t.textContent=p?.title||'';k.textContent=p?brandPulseKinds[p.kind]||'Atziņa':'';brandPulsePaint();
}
async function brandPulseSyncRead(){
 const p=brandPulsePost,uid=brandPulseUid,key=brandPulseKey(),epoch=brandPulseEpoch;
 if(!p||!uid||!cloudClient||cloudUser?.id!==uid||brandPulseRemoteRead||brandPulsePending.has(key))return;
 brandPulsePending.add(key);
 try{const {error}=await cloudClient.from('laukur_pulse_reads').insert({post_id:p.id},{defaultToNull:false});if(error&&error.code!=='23505')return;if(epoch===brandPulseEpoch&&cloudUser?.id===uid&&brandPulsePost?.id===p.id){brandPulseRemoteRead=true;brandPulsePaint()}}catch{}finally{brandPulsePending.delete(key)}
}
function brandPulseMarkRead(){
 if(!$('brandPulseDialog')?.open)return;
 const key=brandPulseKey();brandPulseSeen.add(key);try{localStorage.setItem(key,'1')}catch{}brandPulsePaint();if(brandPulsePost)void brandPulseSyncRead();
}
async function brandPulseLoad(force=false){
 if(!cloudClient||!cloudReady)return;
 const uid=cloudUser?.id||null;
 if(uid!==brandPulseUid){brandPulseUid=uid;brandPulseEpoch++;brandPulseRemoteRead=false;brandPulseLoading=false;brandPulseLoaded=false;brandPulsePaint()}
 if(brandPulseLoading&&!force)return;
 const epoch=brandPulseEpoch,req=++brandPulseRequest,still=()=>epoch===brandPulseEpoch&&req===brandPulseRequest&&(cloudUser?.id||null)===uid;
 brandPulseLoading=true;
 try{
  const {data,error}=await cloudClient.from('laukur_pulse_posts').select('id,kind,title,body,published_at').eq('status','published').order('published_at',{ascending:false}).order('id',{ascending:false}).limit(1).maybeSingle();
  if(!still()||error)return;
  // Do not display a newly fetched post until its read state is resolved.
  let remote=false;
  if(data&&uid){const read=await cloudClient.from('laukur_pulse_reads').select('post_id').eq('user_id',uid).eq('post_id',data.id).maybeSingle();if(!still())return;remote=read.error?brandPulsePost?.id===data.id&&brandPulseRemoteRead:!!read.data}
  if(!still())return;
  brandPulsePost=data||null;brandPulseRemoteRead=remote;brandPulseLoaded=true;brandPulseRender();
  if($('brandPulseDialog')?.open&&!document.hidden)brandPulseMarkRead();else if(data&&uid&&brandPulseIsSeen()&&!remote)void brandPulseSyncRead();
 }catch{}finally{if(still())brandPulseLoading=false}
}
function brandPulseOpen(){
 const dialog=$('brandPulseDialog');if(!dialog||dialog.open)return;
 laukurShowModal(dialog,panelMotionButtonRect($('brandPulseButton')));
 brandPulseMarkRead();void brandPulseLoad();
}
window.addEventListener('storage',e=>{if(e.key===brandPulseKey()){brandPulsePaint();if(brandPulseIsSeen()&&brandPulsePost)void brandPulseSyncRead()}});
window.addEventListener('online',()=>void brandPulseLoad());
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if($('brandPulseDialog')?.open)brandPulseMarkRead();void brandPulseLoad()}});
setInterval(()=>{if(!document.hidden)void brandPulseLoad()},120000);
brandPulsePaint();
/* One accessible, account-scoped queue for app confirmations and warnings. */
const laukurPromptQueue=[];
let laukurPromptActive=null,laukurPromptCooling=false;
function laukurPromptAnchor(){return panelMotionClick?.rect||panelMotionButtonRect(document.activeElement)}
function laukurPromptCurrent(req){return req.uid===cloudUser?.id&&req.epoch===cloudAuthGeneration}
function laukurPromptDialog(){
 let dialog=$('laukurPromptDialog');if(dialog)return dialog;
 dialog=document.createElement('dialog');dialog.id='laukurPromptDialog';dialog.className='review-dialog laukur-prompt-dialog';dialog.setAttribute('aria-labelledby','laukurPromptTitle');dialog.setAttribute('aria-describedby','laukurPromptText');
 dialog.innerHTML='<div class="laukur-prompt-body"><h2 id="laukurPromptTitle"></h2><p id="laukurPromptText"></p><div class="laukur-prompt-actions"><button type="button" class="laukur-prompt-cancel" id="laukurPromptCancel"></button><button type="button" class="laukur-prompt-confirm" id="laukurPromptConfirm"></button></div></div>';
 document.body.appendChild(dialog);
 $('laukurPromptCancel').addEventListener('click',()=>laukurPromptRespond(false));
 $('laukurPromptConfirm').addEventListener('click',()=>laukurPromptRespond(true));
 dialog.addEventListener('cancel',e=>{e.preventDefault();laukurPromptRespond(false)});
 dialog.addEventListener('close',laukurPromptClosed);
 return dialog;
}
function laukurPromptRespond(accepted){const req=laukurPromptActive,dialog=$('laukurPromptDialog');if(!req||!dialog?.open)return;req.accepted=accepted===true;dialog.close()}
function laukurPromptClosed(){
 const req=laukurPromptActive;if(!req)return;laukurPromptActive=null;laukurPromptCooling=true;
 req.resolve(req.accepted===true&&laukurPromptCurrent(req));
 setTimeout(()=>{laukurPromptCooling=false;laukurPromptPump()},220);
}
function laukurPromptPump(){
 if(laukurPromptActive||laukurPromptCooling)return;
 while(laukurPromptQueue.length){
  const req=laukurPromptQueue.shift();if(!laukurPromptCurrent(req)){req.resolve(false);continue}
  try{
   const dialog=laukurPromptDialog(),cancel=$('laukurPromptCancel'),confirmButton=$('laukurPromptConfirm');
   $('laukurPromptTitle').textContent=req.title;$('laukurPromptText').textContent=req.text;
   cancel.hidden=!req.confirm;cancel.textContent=req.cancelLabel;confirmButton.textContent=req.confirmLabel;
   cancel.autofocus=req.confirm;confirmButton.autofocus=!req.confirm;laukurPromptActive=req;
   laukurShowModal(dialog,req.anchor);(req.confirm?cancel:confirmButton).focus();return;
  }catch(e){laukurPromptActive=null;req.resolve(false);console.warn('KlauKur: dialogu neizdevās atvērt')}
 }
}
function laukurPrompt(text,confirm,options={}){
 const message=String(text);if(confirm&&[laukurPromptActive,...laukurPromptQueue].some(r=>r?.confirm&&r.text===message))return Promise.resolve(false);
 return new Promise(resolve=>{laukurPromptQueue.push({text:message,confirm,title:options.title||(confirm?'Apstiprini darbību':'Paziņojums'),cancelLabel:options.cancelLabel||'Atcelt',confirmLabel:options.confirmLabel||(confirm?'Apstiprināt':'Labi'),anchor:options.anchor||laukurPromptAnchor(),uid:cloudUser?.id,epoch:cloudAuthGeneration,accepted:false,resolve});laukurPromptPump()});
}
function laukurConfirm(text,options){return laukurPrompt(text,true,options)}
function laukurAlert(text,options){return laukurPrompt(text,false,options)}
function laukurPromptReset(){for(const r of laukurPromptQueue.splice(0))r.resolve(false);if(laukurPromptActive){laukurPromptActive.accepted=false;const dialog=$('laukurPromptDialog');if(dialog?.open)dialog.close();else laukurPromptClosed()}}

function panelMotionAllowed(){return typeof Element!=='undefined'&&typeof Element.prototype.animate==='function'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}
function panelMotionCurrent(){
 const el=$('main')?.querySelector('.workspace-panel,#routeFlowSheet:not([hidden]),#nearbySheet:not([hidden])');
 if(!el||el.hidden)return {el:null,key:''};
 if(el.classList.contains('workspace-panel'))return {el,key:'workspace:'+String(el.dataset.workspaceKey||'').split('|')[0]};
 return {el,key:el.id==='routeFlowSheet'?'route:'+el.dataset.step:'nearby:'+el.dataset.panel};
}
function panelMotionFamily(key){return key.split(':')[0]}
function panelMotionVector(key,el,opening=false){
 if(panelMotionWide()){
  const direction=panelMotionDirection(panelMotionButtonRect(el),panelMotionAnchor(key,opening));if(direction)return direction;
  if(key==='nearby:offers')return {offset:'0px -14px',origin:'left top'};
  if(panelMotionFamily(key)==='nearby')return {offset:'-14px 0px',origin:'left top'};
  if(panelMotionFamily(key)==='route')return {offset:'14px 0px',origin:'right top'};
 }
 return {offset:'0px 18px',origin:'center bottom'};
}
function panelMotionClearGhost(){if(laukurPanelGhost){laukurPanelGhost.remove();laukurPanelGhost=null}}
function panelMotionBefore(nextKey){
 const {el,key}=panelMotionCurrent();
 if(!panelMotionAllowed()||key===nextKey)return key;
 panelMotionClearGhost();
 // In-place switches only animate the new panel; closing uses a short inert visual copy.
 if(!el||nextKey&&panelMotionFamily(key)===panelMotionFamily(nextKey))return key;
 const rect=el.getBoundingClientRect();if(!rect.width||!rect.height)return key;
 const computed=getComputedStyle(el),ghost=el.cloneNode(true),{offset,origin}=panelMotionVector(key,el);
 const oldBody=el.querySelector('.nearby-sheet-body,.workspace-panel-body'),newBody=ghost.querySelector('.nearby-sheet-body,.workspace-panel-body');
 ghost.removeAttribute('id');ghost.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
 ghost.querySelectorAll('iframe,script,video,audio,object,embed').forEach(node=>node.remove());
 ghost.setAttribute('aria-hidden','true');ghost.inert=true;ghost.classList.add('laukur-panel-ghost');
 Object.assign(ghost.style,{left:rect.left+'px',top:rect.top+'px',right:'auto',bottom:'auto',width:rect.width+'px',height:rect.height+'px',maxWidth:'none',maxHeight:'none',minWidth:'0',minHeight:'0',margin:'0',transform:'none',translate:'none',scale:'none',background:computed.background,color:computed.color,border:computed.border,borderRadius:computed.borderRadius,boxShadow:computed.boxShadow,display:computed.display,flexDirection:computed.flexDirection,transformOrigin:origin});
 document.body.appendChild(ghost);laukurPanelGhost=ghost;
 if(oldBody&&newBody){newBody.scrollTop=oldBody.scrollTop;newBody.scrollLeft=oldBody.scrollLeft}
 const end=()=>{ghost.remove();if(laukurPanelGhost===ghost)laukurPanelGhost=null};
 try{const anim=ghost.animate([{opacity:Number.isFinite(Number(computed.opacity))?Number(computed.opacity):1,translate:'0px 0px',scale:'1'},{opacity:0,translate:offset,scale:'.96'}],{duration:170,easing:'cubic-bezier(.4,0,.8,1)',fill:'forwards'});anim.onfinish=end;anim.oncancel=end;setTimeout(end,350)}catch{end()}
 return key;
}

/* FLIP the actual route controls between foldable/phone and wide layouts. */
let routeDockPrevious=null,routeDockResizeFrame=0;
const routeDockAnimations=new WeakMap();
function routeDockRect(el){
 if(!el||el.hidden||!el.getClientRects().length)return null;
 const r=el.getBoundingClientRect();return r.width>0&&r.height>0?{x:r.left,y:r.top,w:r.width,h:r.height}:null;
}
function routeDockTrack(){
 const root=$('routeFullscreen');if(!root){routeDockPrevious=null;return false}
 const wide=window.matchMedia('(min-width:600px) and (min-height:560px)').matches,step=Number($('routeFlowSheet')?.dataset.step||0);
 const prior=routeDockPrevious,switchLayout=!!prior&&prior.wide!==wide,switchStep=!!prior&&prior.step!==step;
 const current={wide,step,boxes:{}};let movedSheet=false;
 for(const id of ['routeTopSummary','routeFlowSheet','routePanelTools']){
  const el=$(id),old=prior?.boxes[id];
  if(!el||!el.childElementCount||el.hidden)continue;
  const previousAnimation=routeDockAnimations.get(el);
  // A routine refresh must not replace the target geometry with an in-flight animation rectangle.
  if(!switchLayout&&!switchStep&&previousAnimation?.playState==='running'&&old){current.boxes[id]=old;continue}
  if((switchLayout||switchStep)&&previousAnimation?.playState==='running')previousAnimation.cancel();
  const box=routeDockRect(el);if(!box)continue;current.boxes[id]=box;
  if(!prior||!panelMotionAllowed()||switchLayout||!switchStep)continue;
  try{
   if(old){
    const dx=old.x-box.x,dy=old.y-box.y;
    if(Math.abs(dx)+Math.abs(dy)<5)continue;
    const sx=switchLayout?Math.max(.7,Math.min(1.3,old.w/box.w)):1;
    // Keep text readable while the position travels; only width changes slightly on fold/unfold.
    const animation=el.animate([{translate:dx+'px '+dy+'px',scale:sx+' 1',transformOrigin:'left top'},{translate:'0px 0px',scale:'1',transformOrigin:'left top'}],{duration:320,easing:'cubic-bezier(.22,.75,.22,1)'});
    routeDockAnimations.set(el,animation);if(id==='routeFlowSheet')movedSheet=true;
   }else if(id!=='routeFlowSheet'){
    const animation=el.animate([{opacity:0,translate:wide?'12px 0px':'0px 12px'},{opacity:1,translate:'0px 0px'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});
    routeDockAnimations.set(el,animation);
   }
  }catch{}
 }
 routeDockPrevious=current;return movedSheet;
}
function routeDockSchedule(){
 if(routeDockResizeFrame)return;
 routeDockResizeFrame=requestAnimationFrame(()=>{routeDockResizeFrame=0;routeDockTrack()});
}

function panelMotionAfter(previousKey){
 const movedRouteSheet=routeDockTrack();const {el,key}=panelMotionCurrent();if(movedRouteSheet){if(panelMotionWide()&&key&&key!==previousKey)panelMotionAnchor(key,true);return;}if(!el||!key||key===previousKey||!panelMotionAllowed())return;
 const {offset,origin}=panelMotionVector(key,el,true);
 try{el.animate([{opacity:0,translate:offset,scale:'.96',transformOrigin:origin},{opacity:1,translate:'0px 0px',scale:'1',transformOrigin:origin}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'})}catch{}
}

function render(){if(!cloudUser){if(page===1)page=0;marketMode=0;if(['review','trip'].includes(nearbyPanel))nearbyPanel=''}mapRequest=null;const isNearby=page===0&&detail<0&&publicSeller===null,priorSheet=$('nearbySheet'),sheetScroll=priorSheet?.dataset.panel===nearbyPanel?$('nearbySheetBody')?.scrollTop||0:0,cityFocus=isNearby&&nearbyCityOpen&&document.activeElement?.id==='nearbyCity',citySelection=cityFocus?[$('nearbyCity').selectionStart,$('nearbyCity').selectionEnd]:null;const workspaceOverlay=[2,3,4].includes(page),panelKey=workspacePanelKey(),priorWorkspace=$('workspacePanelBody'),panelScroll=priorWorkspace?.closest('.workspace-panel')?.dataset.workspaceKey===panelKey?priorWorkspace.scrollTop:0;const fullscreenMap=isNearby||page===1&&detail<0&&publicSeller===null||workspaceOverlay;const motionNext=workspaceOverlay?'workspace:'+page:isNearby&&nearbyPanel?'nearby:'+nearbyPanel:page===1&&detail<0&&publicSeller===null&&routeCurrentStep()?'route:'+routeCurrentStep():'';const motionPrevious=panelMotionBefore(motionNext);document.documentElement.classList.toggle('workspace-overlay-mode',workspaceOverlay);document.documentElement.classList.toggle('nearby-map-mode',fullscreenMap);document.body.classList.toggle('nearby-map-mode',fullscreenMap);let h='';if(publicSeller!==null){h=sellerPublicPage()}else if(detail>=0&&db.products[detail]?.testOffer){h='<button onclick="backSubScreen()">‹ Atpakaļ</button>'+testOfferCard({...db.products[detail],i:detail})}else if(detail>=0&&db.products[detail]?.cloud){h=cloudOfferDetail(detail)}else if(detail>=0){let p=db.products[detail];h='<button onclick="backSubScreen()">‹ Atpakaļ</button><article><div style="font-size:70px;text-align:center">'+esc(p.icon)+'</div><h2>'+esc(p.name)+'</h2>'+sellerProfileLink(detail)+' · '+esc(p.place)+(precisePickup(p)?'<small class="pickup-tag">📍 Pārdevēja norādīts saņemšanas punkts</small>':'')+'<p>€'+p.price+' / '+esc(p.unit)+' · Pieejams: '+available(detail)+' '+esc(p.unit)+'</p><label>Vēlamais daudzums</label><button onclick="amount=Math.max(1,amount-1);render()">−</button> <strong>'+amount+'</strong> <button onclick="amount=Math.min(available(detail),amount+1);render()">+</button><h3>Kopā: €'+(amount*p.price).toFixed(2)+'</h3><button class="wide" onclick="add()" '+(!offerVisible(detail)||available(detail)<amount?'disabled':'')+'>Rezervēt</button>'+(!myPublication(p)?'<div class="favorite-actions">'+favoriteButton(detail)+'<button class="contact-button" onclick="contactProduct('+detail+')">💬 Rakstīt pārdevējam</button></div>':'')+'<p>Bez priekšapmaksas.</p></article>'}
else if(page===0){h=nearbyPage()}else if(page===1){h=routePage()}
else if(page===2){h=reservationPage()}
else if(page===3){h=sellPage()}
else if(page===5){h=cloudAdminPage()}
else h=profilePage(); if(workspaceOverlay)h=workspacePanelHTML(h,panelKey);updateInboxBadges();$('main').innerHTML=h;panelMotionAfter(motionPrevious);if($('workspacePanelBody'))$('workspacePanelBody').scrollTop=panelScroll;if($('nearbySheetBody'))$('nearbySheetBody').scrollTop=sheetScroll;if(cityFocus&&$('nearbyCity')){const field=$('nearbyCity');field.focus({preventScroll:true});if(citySelection)field.setSelectionRange(...citySelection)}mountMap();mountPickupMap();$('nav').innerHTML=[[0,'🗺️','nav.map'],[2,'🧺','nav.purchases'],[4,'👤','nav.profile'],[3,'➕','nav.sell']].map(([n,icon,label])=>'<button type="button" data-guide-nav="'+n+'" '+(n===3?'class="sell-nav" id="sellNavButton" ':n===2?'id="purchaseNavButton" ':'')+(page===n||n===0&&page===1||page===5&&n===4?'aria-current="page" ':'')+'onclick="'+('workspaceNavAction('+n+')')+'"><b aria-hidden="true">'+([2,3].includes(n)?'<span class="sell-nav-icon">'+icon+'<span class="nav-number-badge '+(n===3?'nav-attention-badge':'nav-trip-badge')+'" id="'+(n===3?'sellNavDot':'purchaseNavBadge')+'" hidden></span></span>':icon)+'</b>'+uiHTML(label)+'</button>').join('');paintSellNavBadge();paintPurchaseNavBadge();paintPurchaseRefreshState();syncMapNavHeight();sellPriceAdviceSchedule();if(isNearby&&!guideIsActive())maybeInitialMapLocation();scheduleGuideLayout()}
function rememberReservationGroup(el){
  const key=el.dataset.group;if(el.open)openReservationGroups.add(key);else openReservationGroups.delete(key)
}
function reservationProduct(o,showSeller=false){
  const p=db.products[o.i];if(!p)return '';
  const active=o.status==='Apstiprināts'||o.status==='Gaida apstiprinājumu';
  const cls=o.status==='Apstiprināts'?'approved':o.status==='Gaida apstiprinājumu'?'waiting':'closed';
  return '<div class="reservation-product"><b>'+esc(p.icon)+' '+esc(p.name)+'</b>'+(showSeller?'<p><small>'+sellerProfileLink(o.i)+' · '+esc(p.place)+'</small></p>':'')+'<p>'+esc(o.amount)+' '+esc(p.unit)+' · €'+(o.amount*p.price).toFixed(2)+'</p>'+orderArrivalNote(o)+'<span class="reservation-status '+cls+'">'+esc(o.status)+'</span>'+(active?'<div class="reservation-product-actions">'+(o.status==='Apstiprināts'?'<button onclick="status('+o.j+',\'Saņemts\')">Atzīmēt saņemšanu (demo)</button>':'')+'<button class="reservation-cancel" onclick="status('+o.j+',\'Atcelts\')">Atcelt</button></div>':'')+(!myPublication(p)?'<button class="wide contact-button" onclick="contactProduct('+o.i+')">💬 Rakstīt pārdevējam</button>':'')+'</div>';
}
function reservationPage(){
 if(!cloudReady)return '<h2>'+uiHTML('nav.purchases')+'</h2><p>'+uiHTML('common.connecting')+'</p>';
 if(cloudUser)return '<h2>'+uiHTML('nav.purchases')+'</h2><div class="buyer-purchases"><div id="cloudBuyerOrders">'+cloudOrdersView(false)+'</div></div>';
 return '<h2>'+uiHTML('nav.purchases')+'</h2><article><p>'+uiHTML('purchases.signIn')+'</p><button type="button" class="wide" onclick="guestAuthSignIn()">'+uiHTML('common.signIn')+'</button></article>';
}
function myPublication(p){return !!p&&(p.cloud?cloudUser?.id===p.sellerId:p.owned===true||p.icon==='🌱')}
function historyItems(){
  const seen=new Set(),items=[];
  for(let i=db.products.length-1;i>=0;i--){
    const p=db.products[i];if(!myPublication(p))continue;
    const key=p.name.trim().toLocaleLowerCase('lv')+'|'+p.unit;if(seen.has(key))continue;
    seen.add(key);items.push({...p,i});
  }
  return items;
}
function toggleSellPanel(panel){
 if(!cloudUser){guestLoginPrompt('Pieraksties, lai pārvaldītu pārdošanu un rezervācijas.');return}
 if(cloudPublishing||!['availability','requests','new','history','income'].includes(panel))return;
 if(sellPanel==='edit'){if(cloudPublishing)return;cloudClearProductEdit();}
 if(sellPanel==='new'&&$('pn'))rememberSellDraft();
 if(sellPanel==='requests'){cloudSellerHistoryOpen=false;demoSellerHistoryOpen=false}
 pickupRequest++;pickupGeoPending=false;pickupCityOpen=false;pickupCityActive=-1;pickupRows=[];pickupSearchPending=false;sellPanel=sellPanel===panel?'':panel;if(sellPanel==='new')cloudPublishMessage='';render();if(sellPanel==='new'){if(!salePointsReady)void salePointLoad();maybeAutoPickup();$('sellWizard')?.scrollIntoView({block:'start',behavior:'smooth'})}
 if(cloudUser){if(sellPanel==='availability'&&!cloudOwnScheduleReady)cloudLoadOwnSchedule();if(sellPanel==='requests')cloudLoadReservations();if(sellPanel==='history')cloudLoadProducts();if(sellPanel==='income')sellerIncomeLoad()}
}
function sellAvailabilitySummary(){
 const ready=cloudUser?cloudOwnScheduleReady:true,active=ready&&(cloudUser?availabilityAt(cloudOwnSchedule,new Date())===true:sellerActiveAt());
 if(!ready)return '<span class="sell-status-dot unknown"></span><span>'+(cloudScheduleLoading?'Ielādē…':'Nav ielādēts')+'</span>';
 return '<span class="sell-status-dot '+(active?'active':'inactive')+'"></span><span>'+(active?'Aktīvs':'Neaktīvs')+'</span>';
}
function sellRequestCount(){
 if(cloudUser)return cloudOrders.filter(o=>o.seller_id===cloudUser.id&&(o.status==='pending'||sellerCorrectionPending(o))).length;
 return 0;
}
function sellRequestBadge(){
 const n=sellRequestCount();return n?'<span class="sell-request-number" aria-label="'+n+' gaida apstiprinājumu">'+n+'</span>':'';
}
function sellRequestSubtitle(){
 const n=sellRequestCount();return n?'Gaida apstiprinājumu':cloudUser&&cloudOrdersError?'Neizdevās ielādēt':cloudUser&&!cloudOrdersReady?'Ielādē…':'Nav jaunu pieprasījumu';
}
function sellerExpiredCount(){
 if(!cloudUser||!cloudProductsReady||!salePointsReady)return 0;
 const expired=t=>!!t&&Date.parse(t)<=Date.now(),products=new Map(cloudProducts.filter(p=>p.seller_id===cloudUser.id&&!p.is_demo&&Number(p.quantity)>0).map(p=>[p.id,p]));
 const links=salePointLinks.filter(l=>products.has(l.product_id)),linked=new Set(links.map(l=>l.product_id));
 return links.filter(l=>l.enabled&&expired(l.available_until)).length+[...products.values()].filter(p=>!linked.has(p.id)&&p.is_active&&expired(p.available_until)).length;
}
function sellerAttentionCount(){
 if(!cloudUser)return 0;
 const exp=sellerExpiredCount();
 const reviews=cloudReviewReady?cloudOrders.filter(o=>o.seller_id===cloudUser.id&&o.status==='received'&&!cloudReviewMine(o.id)).length:0;
 return sellRequestCount()+exp+reviews;
}
function purchaseTripCount(){return cloudUser&&cloudOrdersReady?(buyerTripsReady?buyerPurchaseGroups().planned.length:0)+(cloudTrip.size?1:0):0}
function paintNavNumber(id,buttonId,n,label,detail){
 const badge=$(id),button=$(buttonId);if(!badge||!button)return;badge.hidden=!n;badge.textContent=n>99?'99+':String(n||'');button.setAttribute('aria-label',label+(n?' · '+detail+': '+n:''));
}
function paintSellNavBadge(){paintNavNumber('sellNavDot','sellNavButton',sellerAttentionCount(),uiText('nav.sell'),'Jāpievērš uzmanība')}
function paintPurchaseNavBadge(){paintNavNumber('purchaseNavBadge','purchaseNavButton',purchaseTripCount(),uiText('nav.purchases'),'Plānotie braucieni')}
function paintSellRequestBadge(){paintSellNavBadge();const badge=$('sellRequestBadge'),sub=$('sellRequestSubtitle');if(badge)badge.innerHTML=sellRequestBadge();if(sub)sub.textContent=sellRequestSubtitle()}
function sellPointCount(){return cloudUser&&salePointsReady?salePoints.length:null}
function sellPointBadge(){
 const n=sellPointCount();return n===null?'':'<span class="sell-request-number sell-point-number'+(n===0?' sell-zero-number':'')+'" aria-label="Pārdošanas punktu skaits: '+n+'">'+n+'</span>';
}
function sellPointSubtitle(){const n=sellerExpiredCount();return n?'Beidzies termiņš: '+n:'Mani produkti'}
function paintSellPointBadge(){paintSellNavBadge();const el=$('sellPointBadge'),sub=$('sellPointSubtitle');if(el)el.innerHTML=sellPointBadge();if(sub)sub.textContent=sellPointSubtitle()}
function sellHeading(){
 return '<div class="sell-heading"><h2>'+uiHTML('nav.sell')+'</h2><button type="button" class="sell-availability-button" aria-label="'+uiHTML('sell.changeAvailability')+'" aria-expanded="'+(sellPanel==='availability')+'" onclick="toggleSellPanel(\'availability\')"><span class="sell-availability-label">'+uiHTML('sell.availability')+'</span><span class="sell-tile-status" id="'+(cloudUser?'cloudSellSchedule':'sellerPanelAvailability')+'">'+sellAvailabilitySummary()+'</span><svg class="sell-availability-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button></div>';
}
function sellMenu(){
 const tile=(panel,title,sub,extra='')=>'<button type="button" class="sell-menu-tile" aria-expanded="'+(sellPanel===panel||panel==='history'&&sellPanel==='edit')+'" onclick="toggleSellPanel(\''+panel+'\')"><strong>'+title+'</strong>'+extra+sub+'</button>';
 return '<div class="sell-actions sell-menu">'+tile('new','＋ '+uiHTML('nav.sell'),'<small>'+uiHTML('sell.create')+'</small>')+tile('requests',uiHTML('sell.requests'),'<small id="sellRequestSubtitle">'+esc(sellRequestSubtitle())+'</small>','<span id="sellRequestBadge" class="sell-request-badge-slot">'+sellRequestBadge()+'</span>')+tile('history','Pārdošanas punkti','<small id="sellPointSubtitle">'+sellPointSubtitle()+'</small>','<span id="sellPointBadge" class="sell-request-badge-slot">'+sellPointBadge()+'</span>')+tile('income','Ienākumu pārskats','<small>Atskaites un eksports</small>')+'</div>';
}

/* Seller-side report: current reservation/payment snapshots, never a tax return. */
let sellerIncomeState=null,sellerIncomeView={period:'year',year:0,month:0,half:0};
const sellerIncomeDateFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Riga',year:'numeric',month:'2-digit',day:'2-digit'});
const sellerIncomeMoneyFormat=new Intl.NumberFormat('lv-LV',{style:'currency',currency:'EUR'});
function sellerIncomeDay(value){
 const t=Date.parse(value);return Number.isFinite(t)?sellerIncomeDateFormat.format(new Date(t)):'';
}
function sellerIncomeMoney(cents){return sellerIncomeMoneyFormat.format(cents/100)}
function sellerIncomeReset(){sellerIncomeState=null;sellerIncomeView={period:'year',year:0,month:0,half:0}}
function sellerIncomePaint(){const el=$('sellerIncomeReport');if(el)el.innerHTML=sellerIncomeHTML()}
async function sellerIncomeLoad(){
 if(!cloudUser||!cloudClient)return;
 const uid=cloudUser.id;if(sellerIncomeState?.uid===uid&&sellerIncomeState.loading)return;
 const s={uid,loading:true,ready:false,error:false,orders:[],payments:new Map(),finance:new Map(),payout:null,financeError:false};sellerIncomeState=s;sellerIncomePaint();
 const still=()=>sellerIncomeState===s&&cloudUser?.id===uid;
 try{
  for(let off=0;;off+=200){
   const {data,error}=await cloudClient.from('reservations').select('id,transaction_number,seller_id,product_name,quantity,unit,price_cents,status,is_demo,created_at,updated_at').eq('seller_id',uid).order('id').range(off,off+199);
   if(!still())return;if(error||!Array.isArray(data))throw error||Error('reservations');
   s.orders.push(...data.filter(o=>o.seller_id===uid&&!o.is_demo));if(data.length<200)break;
  }
  for(let off=0;off<s.orders.length;off+=100){
   const ids=s.orders.slice(off,off+100).map(o=>o.id);
   const {data,error}=await cloudClient.from('reservation_payment_tests').select('reservation_id,test_mode,currency,status,amount_cents,capture_amount_cents,captured_at,transfer_status,transfer_amount_cents,transferred_at').in('reservation_id',ids);
   if(!still())return;if(error||!Array.isArray(data))throw error||Error('payments');
   for(const p of data)if(ids.includes(p.reservation_id))s.payments.set(p.reservation_id,p);
  }
  try{
   for(let off=0;off<Math.max(1,s.orders.length);off+=100){
    const ids=s.orders.slice(off,off+100).map(o=>o.id);
    const {data,error}=await cloudClient.rpc('klaukur_seller_finance_report',{p_reservation_ids:ids});
    if(!still())return;if(error||data?.sandbox!==true||!Array.isArray(data.payments))throw error||Error('finance');
    for(const f of data.payments)if(ids.includes(f.reservation_id))s.finance.set(f.reservation_id,f);
    s.payout=data.payout||null;
   }
  }catch(e){if(!still())return;s.financeError=true;s.finance.clear();s.payout=null}
  if(still()){s.ready=true;s.loadedAt=new Date().toISOString()}
 }catch(e){if(still()){s.error=true;s.orders=[];s.payments.clear()}}
 finally{if(still()){s.loading=false;sellerIncomePaint()}}
}
function sellerIncomeCents(n){const value=Number(n);return Number.isSafeInteger(value)&&value>=0?value:0}
function sellerIncomeEntry(o,p,f){
 const reserved=sellerIncomeCents(Math.round(Number(o.quantity)*Number(o.price_cents)));
 const stripeCaptured=p&&['captured','refunded'].includes(p.status)&&!!sellerIncomeDay(p.captured_at)&&String(p.currency).toLowerCase()==='eur';
 const amount=stripeCaptured?sellerIncomeCents(p.capture_amount_cents??p.amount_cents):0;
 const refunded=stripeCaptured&&p.status==='refunded'?amount:0;
 const received=o.status==='received';
 const test=p?.test_mode===true;
 const realStripe=stripeCaptured&&p.test_mode===false;
 const unverified=received&&!p?reserved:0;
 const transferred=realStripe&&p.status==='captured'&&p.transfer_status==='transferred'?sellerIncomeCents(p.transfer_amount_cents):0;
 const date=stripeCaptured?sellerIncomeDay(p.captured_at):sellerIncomeDay(['received','cancelled','rejected'].includes(o.status)?o.updated_at:o.created_at);
 const basis=stripeCaptured?'Stripe iekasēšanas datums':['received','cancelled','rejected'].includes(o.status)?'Rezervācijas pēdējās izmaiņas':'Rezervācijas izveidošana';
 const method=test?'Testa maksājums':realStripe?'Stripe':!p?(received?'Bez apstiprināta maksājuma':'Nav maksājuma'):'Maksājums nav pabeigts';
 return {id:o.id,transaction_number:o.transaction_number,product:o.product_name||'Produkts',quantity:Number(o.quantity)||0,unit:o.unit||'',status:o.status,method,date,basis,reserved,received,test,realStripe,
  gross:realStripe?amount:0,refund:realStripe?refunded:0,transferred,unverified,
  testGross:test?(f?.captured_cents??null):0,testRefund:test?(f?.refunded_cents??null):0,
  testFee:test?(f?.service_fee_cents??null):null,testTransferred:test?(f?.net_transfer_cents??null):null,
  testSettled:test&&f?.settled===true,testTransferStatus:test?f?.transfer_status:null};
}
function sellerIncomeEntries(){
 const s=sellerIncomeState;if(!s?.ready||s.uid!==cloudUser?.id)return [];
 return s.orders.map(o=>sellerIncomeEntry(o,s.payments.get(o.id),s.finance?.get(o.id))).filter(r=>r.date).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
}
function sellerIncomePeriodBounds(view=sellerIncomeView){
 const now=sellerIncomeDateFormat.format(new Date()),year=Number(view.year)||Number(now.slice(0,4)),month=Number(view.month)||Number(now.slice(5,7)),half=Number(view.half)||Math.ceil(Number(now.slice(5,7))/6);
 const startMonth=view.period==='month'?month:view.period==='half'?(half===1?1:7):1;
 const months=view.period==='month'?1:view.period==='half'?6:12;
 const start=String(year)+'-'+String(startMonth).padStart(2,'0')+'-01';
 const endYear=year+Math.floor((startMonth-1+months)/12),endMonth=(startMonth-1+months)%12+1;
 const end=String(endYear)+'-'+String(endMonth).padStart(2,'0')+'-01';
 return {year,month,half,start,end,label:view.period==='month'?new Intl.DateTimeFormat('lv-LV',{timeZone:'UTC',month:'long',year:'numeric'}).format(new Date(year,startMonth-1,15)):view.period==='half'?year+'. gada '+half+'. pusgads':year+'. gads'};
}
function sellerIncomeSummary(rows){
 const totals={gross:0,refund:0,transferred:0,unverified:0,testGross:0,testRefund:0,testFee:0,testTransferred:0,testGrossUnknown:0,testRefundUnknown:0,testFeeUnknown:0,testTransferUnknown:0,testPending:0,testCount:0,completed:0,testCompleted:0,cancelled:0,rejected:0,open:0,unsettled:0,products:[]},products=new Map();
 for(const r of rows){
  for(const key of ['gross','refund','transferred','unverified'])totals[key]+=r[key];
  if(r.test){
   totals.testCount++;if(r.received)totals.testCompleted++;
   for(const [key,unknown] of [['testGross','testGrossUnknown'],['testRefund','testRefundUnknown'],['testTransferred','testTransferUnknown']]){
    if(r[key]===null||r[key]===undefined)totals[unknown]++;else totals[key]+=r[key];
   }
   if(r.testGross===null||r.testGross>0){if(r.testFee===null)totals.testFeeUnknown++;else totals.testFee+=r.testFee;if(!r.testSettled)totals.testPending++}
   continue
  }
  if(r.status==='cancelled')totals.cancelled++;
  if(r.status==='rejected')totals.rejected++;
  if(['pending','confirmed'].includes(r.status))totals.open++;
  if(r.received){
   totals.completed++;
   if(!r.realStripe&&r.method!=='Bez apstiprināta maksājuma')totals.unsettled++;
   const key=JSON.stringify([r.product,r.unit]),p=products.get(key)||{name:r.product,unit:r.unit,quantity:0,value:0};p.quantity+=r.quantity;p.value+=r.gross-r.refund+r.unverified;products.set(key,p);
  }
 }
 totals.net=totals.gross-totals.refund;totals.products=[...products.values()].sort((a,b)=>b.value-a.value||a.name.localeCompare(b.name));return totals;
}
function sellerIncomeReportData(){
 const all=sellerIncomeEntries(),period=sellerIncomePeriodBounds(),rows=all.filter(r=>r.date>=period.start&&r.date<period.end),annualPeriod=sellerIncomePeriodBounds({period:'year',year:period.year}),annual=sellerIncomeSummary(all.filter(r=>r.date>=annualPeriod.start&&r.date<annualPeriod.end));
 return {all,period,rows,totals:sellerIncomeSummary(rows),annual};
}
function sellerIncomeSelect(key,value){
 if(key==='period'&&['month','half','year'].includes(value))sellerIncomeView.period=value;
 else if(key==='year'&&Number.isInteger(+value)&&+value>=2000&&+value<=2100)sellerIncomeView.year=+value;
 else if(key==='month'&&+value>=1&&+value<=12)sellerIncomeView.month=+value;
 else if(key==='half'&&[1,2].includes(+value))sellerIncomeView.half=+value;
 sellerIncomePaint();
}
function sellerIncomeStatus(r){return (cloudStatusLabels[r.status]||r.status)+(r.refund||r.testRefund?' · atmaksāts':'')}
function sellerIncomeQuantity(n){return new Intl.NumberFormat('lv-LV',{maximumFractionDigits:8}).format(n)}
function sellerIncomeStatsHTML(t){
 const stat=(label,value,extra='')=>'<div class="seller-income-stat '+extra+'"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>';
 const money=(value,unknown=0)=>unknown||value===null||value===undefined?'Nav datu':sellerIncomeMoney(value);
 const s=sellerIncomeState,p=s?.payout,realDataMissing=t.gross>0,unknown=t.testGrossUnknown||t.testRefundUnknown||t.testFeeUnknown;
 const testNet=unknown?null:t.testGross-t.testRefund-t.testFee;
 const payout=p?.complete===true?p:null;
 return '<div class="seller-income-stats">'+stat('Pircēji samaksājuši',sellerIncomeMoney(t.gross))+stat('Pircējiem atgriezts',realDataMissing?'Nav pārbaudītu datu':sellerIncomeMoney(t.refund))+stat('Pakalpojumu izmaksas',realDataMissing?'Nav datu':sellerIncomeMoney(0))+stat('Tavi ienākumi',realDataMissing?'Nav datu':sellerIncomeMoney(0),'seller-income-primary')+stat('Pārskaitīts uz maksājumu kontu',sellerIncomeMoney(t.transferred))+stat('Saņemts bez apstiprināta maksājuma',sellerIncomeMoney(t.unverified))+stat('Pabeigti darījumi (bez testiem)',String(t.completed))+stat('Atceltas / noraidītas',t.cancelled+' / '+t.rejected)+'</div><small class="seller-income-note">Pārskaitījums uz maksājumu kontu nav izmaksa bankā. Reālo maksājumu komisiju un atmaksu uzskaite vēl nav aktivizēta.</small>'+(t.unsettled?'<small class="seller-income-note" role="status">'+t.unsettled+' saņemtām rezervācijām maksājums nav pabeigts.</small>':'')+
 '<div class="seller-income-test"><b>Sandbox · testa darījumi</b><small>Testa nauda nav īsti ienākumi. Demo piedāvājumi nav iekļauti.</small><div class="seller-income-stats">'+stat('Pircēji samaksājuši',money(t.testGross,t.testGrossUnknown))+stat('Pircējiem atgriezts',money(t.testRefund,t.testRefundUnknown))+stat('Pakalpojumu izmaksas',money(t.testFee,t.testFeeUnknown))+stat('Tavi testa ienākumi',money(testNet),'seller-income-primary')+stat('Pārskaitīts uz maksājumu kontu',money(t.testTransferred,t.testTransferUnknown))+stat('Pabeigti testa darījumi',String(t.testCompleted))+'</div>'+ (t.testPending?'<small>'+esc(t.testPending)+' darījumiem vēl nav pilnas finanšu informācijas.</small>':'')+(s?.financeError?'<small role="status">Neizdevās ielādēt pārbaudīto finanšu informāciju.</small>':'')+
 '<b>Izmaksas uz banku · viss laiks (tests)</b><small>Attiecas uz visu testa maksājumu kontu, arī Demo darījumiem, nevis atlasīto periodu.</small><div class="seller-income-stats">'+stat('Atzīmēts kā izmaksāts',money(payout?.paid_cents))+stat('Gaida izmaksu',money(payout?.pending_cents))+stat('Neizdevās / atcelts',money(payout?.failed_cents))+'</div><small>'+(payout?'Maksājumu pakalpojuma statuss, nevis bankas apstiprinājums.':p?'Izmaksu dati nav pietiekami aktuāli vai pilnīgi.':'Izmaksu dati nav pieejami.')+'</small></div>';
}
function sellerIncomeProductsHTML(t){
 if(!t.products.length)return '<p class="seller-income-note">Šajā periodā nav saņemtu produktu ārpus testa maksājumiem.</p>';
 return '<div class="seller-income-products">'+t.products.map(p=>'<div><span><b>'+esc(p.name)+'</b><small>'+esc(sellerIncomeQuantity(p.quantity)+' '+p.unit)+'</small></span><strong>'+esc(sellerIncomeMoney(p.value))+'</strong></div>').join('')+'</div><small class="seller-income-note">Daudzums atbilstoši saņemtajām rezervācijām, nevis uzmērīts faktiskais daudzums.</small>';
}
function sellerIncomeTransactionsHTML(rows){
 if(!rows.length)return '<p class="seller-income-note">Šajā periodā nav darījumu.</p>';
 return '<div class="seller-income-table-wrap"><table class="seller-income-table"><thead><tr><th>Datums / produkts</th><th>Statuss / maksājums</th><th>Summa</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.date)+'<br><b>'+esc(r.product)+'</b>'+(r.transaction_number?'<small>'+esc(r.transaction_number)+'</small>':'')+'<small>'+esc(sellerIncomeQuantity(r.quantity)+' '+r.unit)+'</small></td><td>'+esc(sellerIncomeStatus(r))+'<small>'+esc(r.method)+'</small>'+(r.test&&r.testGross>0?'<small>'+esc(r.testTransferStatus==='transferred'?'Pārskaitīts uz maksājumu kontu':r.testTransferStatus==='not_started'?'Pārskaitījums nav sākts':'Pārskaitījuma statuss nav apstiprināts')+'</small>':'')+'</td><td>'+esc(r.test&&(r.testGross===null||r.testRefund===null)?'Nav datu':sellerIncomeMoney(r.realStripe?r.gross-r.refund:r.test&&r.testGross>0?r.testGross-r.testRefund:r.unverified||r.reserved))+(r.test&&r.testGross>0?'<small>Pakalpojumu izmaksas: '+esc(r.testFee===null?'Nav datu':sellerIncomeMoney(r.testFee))+'</small>':'')+'</td></tr>').join('')+'</tbody></table></div><small class="seller-income-note">Atvērtu, atceltu un noraidītu rezervāciju summa ir rezervētā, nevis saņemtā summa.</small>';
}
function sellerIncomeHTML(){
 const s=sellerIncomeState;
 if(!s||s.uid!==cloudUser?.id||s.loading)return '<p role="status">Ielādē ienākumu uzskaiti…</p>';
 if(s.error||!s.ready)return '<p role="status">Neizdevās ielādēt pilnus darījumu un maksājumu datus.</p><button type="button" class="wide" onclick="sellerIncomeLoad()">Mēģināt vēlreiz</button>';
 const {all,period,rows,totals,annual}=sellerIncomeReportData(),years=[...new Set([Number(sellerIncomeDateFormat.format(new Date()).slice(0,4)),period.year,...all.map(r=>Number(r.date.slice(0,4)))])].sort((a,b)=>b-a);
 const option=(value,label,selected)=>'<option value="'+esc(value)+'" '+(selected?'selected':'')+'>'+esc(label)+'</option>';
 const periodOptions=[['month','Mēnesis'],['half','Pusgads'],['year','Gads']].map(([key,title])=>'<button type="button" aria-pressed="'+(sellerIncomeView.period===key)+'" onclick="sellerIncomeSelect(\'period\',\''+key+'\')">'+title+'</button>').join('');
 const monthOptions=Array.from({length:12},(_,i)=>option(i+1,new Intl.DateTimeFormat('lv-LV',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,i,1))),period.month===i+1)).join('');
 const sub=sellerIncomeView.period==='month'?'<label>Mēnesis<select onchange="sellerIncomeSelect(\'month\',this.value)">'+monthOptions+'</select></label>':sellerIncomeView.period==='half'?'<label>Pusgads<select onchange="sellerIncomeSelect(\'half\',this.value)">'+option(1,'Janvāris–jūnijs',period.half===1)+option(2,'Jūlijs–decembris',period.half===2)+'</select></label>':'';
 const annualValue=annual.net+annual.unverified;
 return '<div class="seller-income-period">'+periodOptions+'</div><div class="seller-income-selects"><label>Gads<select onchange="sellerIncomeSelect(\'year\',this.value)">'+years.map(y=>option(y,y,y===period.year)).join('')+'</select></label>'+sub+'</div><h4>'+esc(period.label)+'</h4>'+sellerIncomeStatsHTML(totals)+'<div class="seller-income-limit"><div><b>'+period.year+'. gada uzskaitītā vērtība</b><strong>'+esc(sellerIncomeMoney(annualValue))+'</strong></div><small>Ietver neapstiprinātu saņemto rezervāciju vērtību, neietver testus un ienākumus ārpus KlauKur. Nodokļu atvieglojumi un sliekšņi atkarīgi no ienākumu veida; šis nav nodokļa aprēķins. <a href="https://www.vid.gov.lv/lv/saimnieciskas-darbibas-veiceji" target="_blank" rel="noopener noreferrer">VID informācija</a></small></div><h4>Saņemtie produkti</h4>'+sellerIncomeProductsHTML(totals)+'<details class="seller-history-fold"><summary>Darījumu saraksts · '+rows.length+'</summary>'+sellerIncomeTransactionsHTML(rows)+'</details><small class="seller-income-note">Demo piedāvājumi izslēgti. Periodi pēc Rīgas laika; Stripe darījumiem izmanto iekasēšanas datumu, pārējiem — rezervācijas datumu vai tās pēdējās izmaiņas. Vēlākas pilnas atmaksas attēlotas pie sākotnējā maksājuma, nevis atmaksas periodā. Šis ir KlauKur pārskats, nevis bankas konta izraksts vai VID deklarācija.</small><div class="seller-income-export"><button type="button" onclick="sellerIncomePrint()">Drukāt / PDF</button><button type="button" class="route-step-secondary" onclick="sellerIncomeCSV()">Excel (CSV)</button></div><button type="button" class="edit-repeat" onclick="sellerIncomeLoad()">Atjaunot datus</button>';
}
function sellerIncomeCSVCell(value){
 let s=String(value??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;
 return '"'+s.replace(/"/g,'""')+'"';
}
function sellerIncomeCSV(){
 if(!sellerIncomeState?.ready||sellerIncomeState.uid!==cloudUser?.id)return;
 const {period,rows}=sellerIncomeReportData(),money=n=>n===null||n===undefined?'':(n/100).toFixed(2).replace('.',',');
 const data=[['Datums','Datuma pamats','Darījuma ID','Rezervācijas ID','Produkts','Daudzums','Mērvienība','Statuss','Maksājuma veids','Rezervētā vērtība EUR','Stripe reāli iekasēts EUR','Reāla atmaksa EUR','Stripe pārskaitīts EUR','Bez maksājuma apstiprinājuma EUR','Stripe tests iekasēts EUR','Stripe testa atmaksa EUR','Testa pakalpojumu izmaksas EUR','Testa pārskaitīts uz maksājumu kontu EUR'],...rows.map(r=>[r.date,r.basis,r.transaction_number||'',r.id,r.product,String(r.quantity).replace('.',','),r.unit,sellerIncomeStatus(r),r.method,money(r.reserved),money(r.gross),money(r.refund),money(r.transferred),money(r.unverified),money(r.testGross),money(r.testRefund),money(r.testFee),money(r.testTransferred)])];
 const blob=new Blob(['\uFEFF'+data.map(row=>row.map(sellerIncomeCSVCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='laukur-ienakumu-uzskaite-'+period.start+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function sellerIncomePrint(){
 if(!sellerIncomeState?.ready||sellerIncomeState.uid!==cloudUser?.id)return;
 const {period,rows,totals}=sellerIncomeReportData(),w=window.open('','_blank');if(!w){laukurAlert('Atļauj uznirstošos logus, lai saglabātu PDF.');return}
 w.opener=null;w.document.open();w.document.write('<!doctype html><html lang="lv"><meta charset="utf-8"><title>KlauKur · Ienākumu pārskats</title><style>body{font:13px system-ui;color:#222;max-width:900px;margin:32px auto;padding:0 12px}h1{font-size:23px}h2{font-size:17px}.seller-income-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.seller-income-stat,.seller-income-test{border:1px solid #ccc;padding:8px;break-inside:avoid}.seller-income-stat small,.seller-income-stat strong,small{display:block}.seller-income-note{margin:8px 0}.seller-income-products>div{display:flex;justify-content:space-between;border-bottom:1px solid #ddd;padding:5px 0}table{width:100%;border-collapse:collapse;font-size:12px}td,th{padding:7px;text-align:left;border-bottom:1px solid #ddd}tr{break-inside:avoid}.seller-income-test{margin-top:8px}.seller-income-test span{display:block}@media print{body{margin:0}}</style><h1>KlauKur · Pārdevēja ienākumu pārskats</h1><p>'+esc(cloudProfile?.farm||cloudProfile?.display_name||cloudUser.user_metadata?.full_name||'Pārdevējs')+' · '+esc(period.label)+'</p><p>Pārskats sagatavots '+esc(sellerIncomeDay(sellerIncomeState.loadedAt))+'; periodi pēc Rīgas laika. Demo piedāvājumi izslēgti. Vēlākas pilnas atmaksas attēlotas pie sākotnējā maksājuma. Šis nav bankas izraksts vai VID deklarācija.</p>'+sellerIncomeStatsHTML(totals)+'<h2>Saņemtie produkti</h2>'+sellerIncomeProductsHTML(totals)+'<h2>Darījumu saraksts</h2>'+sellerIncomeTransactionsHTML(rows)+'</html>');w.document.close();w.focus();setTimeout(()=>w.print(),200);
}

let pickupOpen=false,pickupMessage='',pickupGeoPending=false,pickupRequest=0,pickupCityOpen=false,pickupCityActive=-1,pickupRows=[],pickupTimer=null,pickupSearchPending=false;
function removePickupMap(){}
function mountPickupMap(){}
function pickupSelected(d){const loc=d?.pickupLocation;return !!(loc&&loc.address===d.place&&precisePickup(d)&&loc.lat===d.lat&&loc.lng===d.lng)}
function pickupStatusText(d){return pickupMessage||(pickupGeoPending?'Meklējam tuvākās adreses…':pickupSelected(d)?(d.pickupReused?'✓ Izmantota pēdējā saņemšanas adrese. Vari to mainīt.':'✓ Saņemšanas adrese izvēlēta.'):'Izvēlies adresi no piedāvātā saraksta.')}
function pickupForm(d){
 return '<div class="pickup-details"><small id="pickupPointStatus" class="pickup-status" role="status">'+esc(pickupStatusText(d))+'</small><small class="pickup-help">Izvēlētā adrese un tās koordinātas būs redzamas pircējiem. Adrešu avots: <a href="https://data.gov.lv/dati/lv/dataset/varis-atvertie-dati/resource/a510737a-18ce-400f-ad4b-04fce5228272" target="_blank" rel="noopener">Valsts adrešu reģistrs</a>.</small></div>';
}
function updatePickupControls(){
 const status=$('pickupPointStatus'),locate=$('pickupLocate'),submit=$('cloudPublishButton');
 if(status)status.textContent=pickupStatusText(sellDraft);
 if(locate)paintLocationFieldButton('pickupLocate',pickupGeoPending,cloudPublishing);
 if(submit)submit.disabled=cloudPublishing||pickupGeoPending||productPhotoBusy||(sellPanel!=='edit'&&!pickupSelected(sellDraft));const cancel=$('cloudEditCancel');if(cancel)cancel.disabled=cloudPublishing;sellWizardUpdateButtons();
}
function pickupCityInput(d){
 if(!pickupGeoPending&&d.pickupAutoCandidate&&d.pickupAutoCandidate.address===d.place&&!pickupSelected(d)){
  if(!pickupRows.some(loc=>loc.id===d.pickupAutoCandidate.id))pickupRows=[d.pickupAutoCandidate];
  pickupCityOpen=true;if(pickupCityActive<0)pickupCityActive=pickupRows.findIndex(loc=>loc.id===d.pickupAutoCandidate.id);
 }
 return '<label for="pl">'+uiHTML('sell.pickup')+' <span aria-hidden="true">*</span></label><div class="nearby-city-field pickup-city-field"><input type="text" id="pl" maxlength="200" value="'+esc(d.place||'')+'" placeholder="'+uiHTML('sell.pickupExample')+'" required role="combobox" aria-autocomplete="list" aria-controls="pickupCitySuggestions" aria-expanded="'+pickupCityOpen+'" autocomplete="off" autocorrect="off" spellcheck="false" onfocus="pickupOpenCities()" oninput="pickupSearchCity(this.value)" onkeydown="pickupCityKeys(event)" onblur="pickupCityBlur()">'+locationFieldButton('pickupLocate','locatePickup()',pickupGeoPending,cloudPublishing)+'</div><div class="nearby-city-options pickup-city-options" id="pickupCitySuggestions" role="listbox" aria-label="Reģistrētās adreses" '+(pickupCityOpen?'':'hidden')+'>'+(pickupCityOpen?pickupCitySuggestionHTML():'')+'</div>';
}
function pickupCitySuggestionHTML(){
 return pickupRows.length?pickupRows.map((loc,i)=>'<button type="button" class="nearby-city-option" role="option" id="pickupCityOption'+i+'" aria-selected="'+(i===pickupCityActive)+'" onpointerdown="event.preventDefault()" onclick="pickupSelectCity('+i+')" aria-label="'+esc(loc.address)+'">'+(sellDraft?.pickupAutoCandidate?.id===loc.id?'✓ Apstiprināt atrasto adresi':esc(loc.address))+(Number.isFinite(loc.distance)?' · '+loc.distance+' m':'')+'</button>').join(''):'<p class="nearby-city-no-match" role="status">'+esc(pickupSearchPending?'Meklējam adreses…':pickupMessage||'Ieraksti vismaz 3 simbolus, lai meklētu adresi.')+'</p>';
}
function pickupPaintCities(){
 const field=$('pl'),list=$('pickupCitySuggestions');if(!field||!list)return;
 field.setAttribute('aria-expanded',String(pickupCityOpen));if(pickupCityOpen&&pickupCityActive>=0)field.setAttribute('aria-activedescendant','pickupCityOption'+pickupCityActive);else field.removeAttribute('aria-activedescendant');
 list.hidden=!pickupCityOpen;list.innerHTML=pickupCityOpen?pickupCitySuggestionHTML():'';
}
function pickupCurrent(id){return id===pickupRequest&&!!cloudUser&&page===3&&sellPanel==='new'&&!!$('pn')}
function pickupValidRows(data){return (Array.isArray(data?.locations)?data.locations:[]).filter(loc=>typeof loc.id==='string'&&typeof loc.address==='string'&&loc.address.length&&Number.isFinite(loc.lat)&&Number.isFinite(loc.lng)).slice(0,12)}
function pickupFind(value){
 clearTimeout(pickupTimer);const id=++pickupRequest;pickupGeoPending=false;pickupRows=[];pickupCityActive=-1;pickupCityOpen=true;pickupSearchPending=value.trim().length>=3;pickupMessage='';pickupPaintCities();updatePickupControls();
 if(!pickupSearchPending)return;
 pickupTimer=setTimeout(async()=>{
  if(!pickupCurrent(id))return;
  try{
   const {data,error}=await cloudClient.functions.invoke('address-search',{body:{query:value.trim()}});
   if(!pickupCurrent(id))return;if(error||!Array.isArray(data?.locations))throw Error('lookup');
   pickupRows=pickupValidRows(data);pickupMessage=pickupRows.length?'Izvēlies precīzu adresi.':'Adrese nav atrasta. Izmēģini ielu, mājas nosaukumu vai pagastu.';
  }catch(e){if(!pickupCurrent(id))return;pickupMessage='Adrešu meklētājs šobrīd nav pieejams. Mēģini vēlreiz.'}
  if(pickupCurrent(id)){pickupSearchPending=false;pickupPaintCities();updatePickupControls()}
 },500);
}
function pickupOpenCities(){if(pickupGeoPending||pickupSelected(sellDraft))return;if(sellDraft?.pickupAutoCandidate?.address===$('pl').value&&pickupRows.length){pickupCityOpen=true;pickupPaintCities();return}pickupFind($('pl').value)}
function pickupCityBlur(){setTimeout(()=>{if(document.activeElement?.id!=='pl'&&document.activeElement?.id!=='pickupLocate'&&!$('pickupCitySuggestions')?.contains(document.activeElement)&&!pickupGeoPending&&!sellDraft?.pickupAutoCandidate){pickupCityOpen=false;pickupCityActive=-1;pickupPaintCities()}},130)}
function pickupSearchCity(value){
 if(!$('pn'))return;rememberSellDraft();sellDraft.place=value;sellDraft.pickupEdited=true;sellDraft.pickupOther=true;delete sellDraft.pickupReused;
 delete sellDraft.lat;delete sellDraft.lng;delete sellDraft.pickupLocation;delete sellDraft.pickupAutoCandidate;pickupFind(value);
}
function pickupSelectCity(i){
 const loc=pickupRows[i];if(!loc||!$('pn'))return;
 clearTimeout(pickupTimer);pickupRequest++;pickupGeoPending=false;pickupSearchPending=false;$('pl').value=loc.address;rememberSellDraft();sellDraft.pickupEdited=true;sellDraft.pickupOther=true;delete sellDraft.pickupReused;delete sellDraft.pickupAutoCandidate;sellDraft.pickupLocation=loc;sellDraft.lat=loc.lat;sellDraft.lng=loc.lng;sellDraftPersist();
 pickupMessage='✓ Saņemšanas adrese izvēlēta.';pickupCityOpen=false;pickupCityActive=-1;pickupRows=[];pickupPaintCities();updatePickupControls();
}
function pickupCityKeys(event){
 if(event.key==='Escape'){pickupCityOpen=false;pickupCityActive=-1;pickupPaintCities();event.preventDefault();return}
 if(!['ArrowDown','ArrowUp','Enter'].includes(event.key))return;
 if(event.key==='Enter'){if(pickupCityOpen){event.preventDefault();if(pickupRows.length)pickupSelectCity(pickupCityActive>=0?pickupCityActive:0)}return}
 event.preventDefault();pickupCityOpen=true;pickupCityActive=pickupRows.length?Math.max(0,Math.min(pickupRows.length-1,pickupCityActive+(event.key==='ArrowDown'?1:-1))):-1;pickupPaintCities();if(pickupCityActive>=0)$('pickupCityOption'+pickupCityActive)?.scrollIntoView({block:'nearest'});
}
function maybeAutoPickup(){
 if(!cloudUser||page!==3||sellPanel!=='new'||!$('pn')||!salePointsReady||salePoints.length||!$('pickupLocate'))return;
 rememberSellDraft();if(sellDraft.repeat||sellDraft.pickupEdited||sellDraft.pickupAutoAttempted||pickupSelected(sellDraft))return;
 sellDraft.pickupAutoAttempted=true;locatePickup(true);
}
function pickupPrefillNearest(rows){
 if(!rows.length||!$('pl'))return false;
 const nearest=rows[0];$('pl').value=nearest.address;rememberSellDraft();
 sellDraft.pickupAutoCandidate=nearest;delete sellDraft.pickupReused;delete sellDraft.pickupLocation;delete sellDraft.lat;delete sellDraft.lng;
 pickupCityActive=0;return true;
}
function locatePickup(automatic=false){
 if(pickupGeoPending||cloudPublishing||!cloudUser||page!==3||sellPanel!=='new'||!$('pn')||!$('pickupLocate'))return;
 rememberSellDraft();if(!automatic)sellDraft.pickupOther=true;delete sellDraft.pickupAutoCandidate;clearTimeout(pickupTimer);const id=++pickupRequest;pickupSearchPending=false;pickupRows=[];pickupCityOpen=true;pickupCityActive=-1;
 if(!navigator.geolocation){diagnosticLog('gps','seller_location','unavailable');pickupMessage='GPS nav pieejams. Meklē adresi pēc nosaukuma.';pickupPaintCities();updatePickupControls();return}
 pickupGeoPending=true;pickupMessage='Nosakām atrašanās vietu…';pickupPaintCities();updatePickupControls();
 const finish=message=>{if(!pickupCurrent(id))return;pickupGeoPending=false;pickupCityOpen=true;pickupMessage=message;pickupPaintCities();updatePickupControls()};
 try{navigator.geolocation.getCurrentPosition(async pos=>{
  if(!pickupCurrent(id))return;
  const {latitude:lat,longitude:lng,accuracy}=pos.coords;
  if(!Number.isFinite(lat)||!Number.isFinite(lng)||accuracy>150){finish('GPS precizitāte nepietiekama. Izvēlies adresi pēc nosaukuma.');return}
  try{
   const {data,error}=await cloudClient.functions.invoke('address-search',{body:{mode:'nearby',lat:Number(lat.toFixed(4)),lng:Number(lng.toFixed(4))}});
   if(!pickupCurrent(id))return;if(error||!Array.isArray(data?.locations))throw Error('lookup');
   pickupRows=pickupValidRows(data).filter(loc=>Number.isFinite(loc.distance)).sort((a,b)=>a.distance-b.distance);if(pickupPrefillNearest(pickupRows))finish('Pārbaudi un apstiprini atrasto adresi vai izvēlies citu.');else finish('150 m attālumā nav reģistrētu adrešu. Meklē adresi pēc nosaukuma.');
  }catch(e){finish('Tuvākās adreses neizdevās atrast. Meklē adresi pēc nosaukuma.')}
 },error=>{if(pickupCurrent(id))diagnosticLog('gps','seller_location',diagnosticGpsCode(error));finish('Neizdevās noteikt atrašanās vietu. Meklē adresi pēc nosaukuma.')},{enableHighAccuracy:true,timeout:15000,maximumAge:0})}catch(e){finish('GPS nav pieejams. Meklē adresi pēc nosaukuma.')}
}

const productIconGroups=[
 ['🍓','Zemenes',['zemen']],['🫐','Mellenes un citas ogas',['mellen','krumen','dzerven','brūkle','brukle','jāņog','janog','upen','aronij','kazene','kazenes','ērkšķog','erkskog','aven','ogas','ogu']],
 ['🍒','Ķirši',['ķirs','kirs']],['🍎','Āboli',['ābol','abol']],['🍐','Bumbieri',['bumbier']],['🍑','Persiki un plūmes',['persik','plūm','plum','aprikoz']],['🍇','Vīnogas',['vīnog','vinog']],
 ['🥚','Olas',['olas','olu','ola']],['🍯','Medus',['medus','medu','medū','medū','bišu','bisu']],['🧀','Siers un biezpiens',['sier','biezpien']],['🧈','Sviests',['sviest']],['🥛','Piens un krējums',['pien','krējum','krejum','kefīr','kefir','jogurt']],
 ['🥔','Kartupeļi',['kartup','kartupeļ']],['🥕','Burkāni',['burkān','burkan']],['🥒','Gurķi',['gurķ','gurk']],['🍅','Tomāti',['tomāt','tomat']],['🧅','Sīpoli',['sīpol','sipol']],['🧄','Ķiploki',['ķiplok','kiplok']],['🥬','Kāposti un zaļumi',['kāpost','kapost','salāt','salat','spināt','spinat']],['🫑','Paprika',['paprik','pipar']],['🌽','Kukurūza',['kukurūz','kukuruz']],['🎃','Ķirbji un kabači',['ķirb','kirb','kabac','kabač']],['🍄','Sēnes',['sēn','senes','gailen','baravik','bekas']],
 ['🐔','Putnu gaļa',['vistas gaļ','vistas gal','tītara','titara']],['🥩','Gaļa',['gaļ','gala','liellop','cūk','cuk','jēr','jer']],['🐟','Zivis',['ziv','forel','lasis','līdak','lidak']],['🍞','Maize',['maiz','kūk','kuk','cepum']],['🌾','Graudi',['graud','milti','milt','auzas','kvieš','kvies']],['🌿','Garšaugi',['dill','pēters','peters','bazilik','piparmētr','piparmetr','tēja','teja']],['🫙','Konservējumi',['ievārīj','ievarij','konserv','sīrup','sirup']],['🫘','Pākšaugi',['pup','zirņ','zirn']],['🌰','Rieksti',['riekst']],['🌻','Ziedi un stādi',['zied','stād','stad','puķ','puk']],['🍉','Melones',['melon','arbūz','arbuz']],['🌱','Cits produkts',[]]
];
const productIconSet=new Set(productIconGroups.map(g=>g[0]));
function automaticProductIcon(name,category=''){
  for(const input of [name,category]){const normalized=String(input||'').toLocaleLowerCase('lv').normalize('NFC');for(const [icon,,words] of productIconGroups){if(words.some(word=>normalized.includes(word)))return icon;}}
  return '🌱';
}
function chosenProductIcon(p){return productIconSet.has(p.iconOverride)?p.iconOverride:automaticProductIcon(p.name,p.category)}
function productCategoryForIcon(icon){return productIconGroups.find(group=>group[0]===icon)?.[1]||'Cits produkts'}
function refreshDemoPublications(){
  let changed=false;
  for(const p of db.products){
    if(!p||!myPublication(p))continue;
    // The old prototype used a sprout to identify newly published products.
    if(p.owned!==true){p.owned=true;changed=true;}
    if(!p.iconOverride&&(!p.icon||p.icon==='🌱')){const icon=automaticProductIcon(p.name,p.category);if(icon!==p.icon){p.icon=icon;changed=true;}}
  }
  if(changed){try{save()}catch(e){/* display is still corrected in memory */}}
}
function demoSellerDisplay(p){if(p.cloud)return p.seller;return myPublication(p)?'Mans demo piedāvājums':(p.seller||'Pārdevējs')}
// Seller form: automatic defaults, and comparable advertised prices (not completed sales).
function sellSuggestedUnit(name,icon){
 const n=String(name||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 if(icon==='🥛')return /krejum|jogurt/.test(n)?'kg':'litri';
 if(['🥚','🍞','🫙','🌻','🌿'].includes(icon))return 'gab.';
 return 'kg';
}
function sellPriceName(n){return String(n||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
const sellSinglePriceTypes=new Set(['🍓','🍒','🍎','🍐','🍇','🥚','🍯','🧈','🥔','🥕','🥒','🍅','🧅','🧄','🫑','🌽']);
function sellPriceKind(name,icon){
 const n=sellPriceName(name);if(!n)return '';
 if(automaticProductIcon(name)!==icon)return 'name:'+n;
 if(sellSinglePriceTypes.has(icon))return 'icon:'+icon;
 const words=productIconGroups.find(g=>g[0]===icon)?.[2]||[];
 const root=words.map(sellPriceName).filter(Boolean).sort((a,b)=>b.length-a.length).find(w=>n.includes(w));
 return root?'root:'+root:'name:'+n;
}
function sellSamePriceProduct(a,b,icon){
 const x=sellPriceName(a),y=sellPriceName(b);return !!x&&!!y&&(x===y||sellPriceKind(a,icon)===sellPriceKind(b,icon));
}
function sellPriceSummary(rows,name,icon,unit,uid,allowDemo){
 const units=unit==='litri'?['litri','l']:[unit];
 const matches=rows.filter(r=>r.seller_id!==uid&&r.icon===icon&&units.includes(r.unit)&&sellSamePriceProduct(name,r.name,icon)&&Number.isSafeInteger(Number(r.price_cents))&&Number(r.price_cents)>0);
 const real=matches.filter(r=>r.is_demo===false),demo=matches.filter(r=>r.is_demo===true);
 const actual=real.length>=3&&new Set(real.map(r=>r.seller_id)).size>=2,chosen=actual?real:allowDemo&&demo.length>=3?demo:[];
 if(!chosen.length)return null;
 const prices=chosen.map(r=>Number(r.price_cents)).sort((a,b)=>a-b),at=(p,round)=>prices[round((prices.length-1)*p)];
 return {prices:[at(.25,Math.floor),at(.5,Math.round),at(.75,Math.ceil)],min:prices[0],max:prices[prices.length-1],count:prices.length,demo:!actual};
}
let sellPriceTimer=null,sellPriceRequest=0,sellPriceState=null,sellPriceCache=new Map();
function sellPriceContext(){
 const form=$('sellPriceAdvice'),name=$('pn')?.value?.trim(),unit=$('pu')?.value,uid=cloudUser?.id;if(!form||!name||!unit||!uid||page!==3||!['new','edit'].includes(sellPanel))return null;
 const icon=chosenProductIcon({name,iconOverride:$('productIconChoice')?.value||''});
 return {name,unit,uid,icon,key:JSON.stringify([uid,sellPriceName(name),unit,icon,!!testOffersEnabled]),cacheKey:JSON.stringify([uid,icon,unit])};
}
function sellPriceAdvicePaint(){
 const box=$('sellPriceAdvice');if(!box)return;const ctx=sellPriceContext(),s=sellPriceState;
 if(!ctx){box.innerHTML='';return}
 if(!s||s.key!==ctx.key||s.loading){box.innerHTML='<small role="status">Meklē salīdzināmās cenas…</small>';return}
 if(s.error){box.innerHTML='<small role="status">Neizdevās ielādēt cenu piemērus. Vari ievadīt cenu pats.</small> <button type="button" class="edit-repeat" onclick="sellRetryPriceAdvice()">Mēģināt vēlreiz</button>';return}
 const a=s.summary;if(!a){box.innerHTML='<small>Nav pietiekami daudz salīdzināmu piedāvājumu. Ievadi savu cenu.</small>';return}
 const fmt=c=>new Intl.NumberFormat('lv-LV',{style:'currency',currency:'EUR'}).format(c/100),current=Math.round(Number($('pp')?.value)*100),labels=['Zemāka','Tipiska','Augstāka'];
 const unique=new Set(a.prices),buttons=a.prices.map((c,i)=>'<button type="button" class="sell-price-choice" aria-pressed="'+(current===c)+'" onclick="sellChoosePrice('+c+')"><small>'+labels[i]+'</small><strong>'+esc(fmt(c))+'</strong></button>').join('');
 box.innerHTML='<small class="sell-price-source">'+(a.demo?'Testa cenu piemēri · nav tirgus cenas':'Citu pārdevēju piedāvātās cenas')+' · '+a.count+' piedāvājumi</small><div class="sell-price-range">'+esc(fmt(a.min))+' – '+esc(fmt(a.max))+' / '+esc(ctx.unit)+'</div><div class="sell-price-options">'+(unique.size===1?'<button type="button" class="sell-price-choice" aria-pressed="'+(current===a.prices[0])+'" onclick="sellChoosePrice('+a.prices[0]+')"><small>Tipiska</small><strong>'+esc(fmt(a.prices[0]))+'</strong></button>':buttons)+'</div>';
}
function sellChoosePrice(cents){const ctx=sellPriceContext(),s=sellPriceState;if(!ctx||s?.key!==ctx.key||!s.summary?.prices.includes(cents)||cloudPublishing)return;const field=$('pp');if(!field)return;field.value=(cents/100).toFixed(2);rememberSellDraft();sellPriceAdvicePaint()}
function sellRetryPriceAdvice(){sellPriceState=null;sellPriceAdviceSchedule()}
function sellPriceAdviceSchedule(){
 const ctx=sellPriceContext();if(!ctx){clearTimeout(sellPriceTimer);sellPriceTimer=null;sellPriceRequest++;sellPriceState=null;sellPriceAdvicePaint();return}
 if(sellPriceState?.key===ctx.key){sellPriceAdvicePaint();return}
 clearTimeout(sellPriceTimer);const req=++sellPriceRequest;sellPriceState={key:ctx.key,loading:true};sellPriceAdvicePaint();
 sellPriceTimer=setTimeout(()=>sellLoadPriceAdvice(ctx,req),350);
}
async function sellLoadPriceAdvice(ctx,req){
 const still=()=>req===sellPriceRequest&&sellPriceContext()?.key===ctx.key;
 try{
  let cached=sellPriceCache.get(ctx.cacheKey);
  if(!cached||Date.now()-cached.time>60000){
   const units=ctx.unit==='litri'?['litri','l']:[ctx.unit],rows=[];
   for(let offset=0;offset<600;offset+=200){
    const {data,error}=await cloudClient.from('products').select('name,icon,unit,price_cents,seller_id,is_demo').eq('icon',ctx.icon).in('unit',units).eq('is_active',true).gt('quantity',0).neq('seller_id',ctx.uid).or('available_until.is.null,available_until.gt.'+new Date().toISOString()).order('id').range(offset,offset+199);
    if(!still())return;if(error)throw error;rows.push(...(data||[]));if(!data||data.length<200)break;
   }
   cached={rows,time:Date.now()};sellPriceCache.set(ctx.cacheKey,cached);if(sellPriceCache.size>30)sellPriceCache.delete(sellPriceCache.keys().next().value);
  }
  if(!still())return;sellPriceState={key:ctx.key,summary:sellPriceSummary(cached.rows,ctx.name,ctx.icon,ctx.unit,ctx.uid,testOffersEnabled)};
 }catch(e){if(!still())return;sellPriceState={key:ctx.key,error:true}}
 sellPriceAdvicePaint();
}
function productIconField(d){
  return '<div class="product-icon-field"><span id="productIconPreview" class="product-icon-preview" aria-live="polite">'+esc(chosenProductIcon(d))+'</span><div><label for="productIconChoice">Produkta kategorija un ikona</label><select id="productIconChoice"><option value="">Automātiski · '+esc(productCategoryForIcon(automaticProductIcon(d.name)))+'</option>'+rankedProductIcons().map(([icon,label])=>'<option value="'+esc(icon)+'" '+(d.iconOverride===icon?'selected':'')+'>'+esc(icon)+' '+esc(label)+'</option>').join('')+'</select></div></div>';
}
/* Beta 0.35: point listings share the existing physical product, not copied stock. */
let salePoints=[],salePointLinks=[],salePointsReady=false,salePointsLoading=false,salePointsError=false,salePointEpoch=0,salePointMessage='',salePointBusy=false,salePointOpen=new Map(),salePointGpsBusy=false,salePointGpsBackground=false,salePointQueuedGps=null,salePointDialogEpoch=0,salePointSearchRows=[],salePointSearchChoice=null;
const salePointUUID=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
function salePointFind(id){return salePoints.find(p=>p.id===id)}
function salePointLink(point,product){return salePointLinks.find(l=>l.point_id===point&&l.product_id===product)}
function salePointProduct(id){return cloudProducts.find(p=>p.id===id&&!p.is_demo)}
function salePointActive(p){return !!p?.selected&&Date.parse(p.presence_until)>Date.now()&&cloudOwnScheduleReady&&availabilityAt(cloudOwnSchedule,new Date())===true}
function salePointOrdered(){const rank=p=>salePointActive(p)?2:p.selected?1:0;return salePoints.map(p=>({p,rank:rank(p)})).sort((a,b)=>b.rank-a.rank||a.p.name.localeCompare(b.p.name,'lv')).map(item=>item.p)}
function salePointRevealActive(){const header=$('salePointPanel')?.querySelector?.('.sale-point-card.active .sale-point-header');if(header&&typeof header.scrollIntoView==='function')header.scrollIntoView({block:'nearest',behavior:'smooth'})}
function salePointReset(){salePointEpoch++;salePointDialogEpoch++;salePoints=[];salePointLinks=[];salePointsReady=false;salePointsLoading=false;salePointsError=false;salePointMessage='';salePointBusy=false;salePointGpsBusy=false;salePointGpsBackground=false;salePointQueuedGps=null;salePointOpen.clear();const d=$('salePointDialog');if(d?.open)d.close()}
function salePointPaint(){const host=$('salePointPanel');if(host){const html=salePointHTML();if(host._pointHTML!==html){host.innerHTML=html;host._pointHTML=html}}paintSellPointBadge()}
function salePointStatus(text){salePointMessage=text;salePointPaint()}
async function salePointLoad(){if(!cloudUser||!cloudClient||salePointsLoading||navigator.onLine===false)return;const uid=cloudUser.id,epoch=++salePointEpoch;salePointsLoading=true;salePointPaint();
 try{
  const [a,b]=await Promise.all([cloudClient.from('laukur_sale_points').select('id,seller_id,name,area,anchor_lat,anchor_lng,latitude,longitude,selected,presence_until,created_at').eq('seller_id',uid),cloudClient.from('laukur_point_products').select('point_id,product_id,seller_id,price_cents,available_until,enabled,updated_at').eq('seller_id',uid)]);
  if(epoch!==salePointEpoch||cloudUser?.id!==uid)return;if(a.error||b.error)throw Error('load');salePoints=a.data||[];salePointLinks=b.data||[];salePointsReady=true;salePointsError=false;
 }catch{if(epoch===salePointEpoch)salePointsError=true}finally{if(epoch===salePointEpoch){salePointsLoading=false;salePointPaint();sellPickupRefresh()}}
}
function salePointToggle(id){const p=salePointFind(id);if(!p||salePoints.length<2)return;salePointOpen.set(id,!(salePointOpen.has(id)?salePointOpen.get(id):salePointActive(p)));salePointPaint();[...($('salePointPanel')?.querySelectorAll('[data-point-fold]')||[])].find(el=>el.dataset.pointFold===id)?.focus({preventScroll:true})}
function salePointExpiry(l){if(!l.available_until)return 'Bez termiņa';const d=Date.parse(l.available_until);if(!Number.isFinite(d))return 'Termiņš nav zināms';if(d<=Date.now())return 'Termiņš beidzies';return 'Līdz '+new Intl.DateTimeFormat('lv-LV',{timeZone:'Europe/Riga',day:'numeric',month:'numeric',year:'numeric'}).format(new Date(d-1))}
const salePointPencil='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l5-1 12-12a2.8 2.8 0 0 0-4-4L5 15l-1 5Z"/></svg>';
const salePointTrash='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7"/></svg>';
const salePointGpsIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></svg>';
function salePointUnassigned(){if(!salePointsReady||(typeof cloudProductsReady!=='undefined'&&!cloudProductsReady))return [];const linked=new Set(salePointLinks.map(l=>l.product_id));return cloudProducts.filter(p=>!p.is_demo&&!linked.has(p.id))}
function salePointUnassignedHTML(disabled=''){const rows=salePointUnassigned();if(!rows.length)return '';return '<section class="sale-point-card sale-point-unassigned"><h3>Produkti bez pārdošanas punkta</h3><p class="profile-note">Tie nav redzami pircējiem, bet to atlikums ir saglabāts.</p>'+rows.map(p=>'<div class="sale-point-unassigned-row"><div><strong>'+esc(p.icon||'🌱')+' '+esc(p.name)+'</strong><small>Atlikums: '+esc(sellerIncomeQuantity(Number(p.quantity)))+' '+esc(p.unit)+'</small></div>'+ (salePoints.length?'<button type="button" class="edit-repeat" onclick="salePointAssignOrphan(\''+esc(p.id)+'\')"'+disabled+'>Pievienot punktam</button>':'')+'<button type="button" class="cloud-product-edit sale-point-icon sale-product-remove" title="Dzēst produktu" aria-label="Dzēst '+esc(p.name)+'" onclick="salePointArchive(\''+esc(p.id)+'\')"'+disabled+'>'+salePointTrash+'</button></div>').join('')+(!salePoints.length?'<p class="profile-note">Izveido jaunu pārdošanas punktu, lai pievienotu produktus.</p>':'')+'</section>'}
function salePointHTML(){
 if(!salePointsReady){return '<h3>Pārdošanas punkti</h3><p class="profile-note">'+(salePointsError?'Neizdevās ielādēt pārdošanas punktus.':'Ielādē pārdošanas punktus…')+'</p>'+(salePointsError?'<button type="button" class="edit-repeat" onclick="salePointLoad()">Mēģināt vēlreiz</button>':'')}
 const msg=salePointMessage?'<p class="cloud-status" role="status">'+esc(salePointMessage)+'</p>':'';
 const disabled=salePointBusy||salePointGpsBusy?' disabled':'';
 const foldable=salePoints.length>1,pointHTML=salePointOrdered().map(q=>{
  const id=esc(q.id),active=salePointActive(q),open=!foldable||(salePointOpen.has(q.id)?salePointOpen.get(q.id):active),links=salePointLinks.filter(l=>l.point_id===q.id),status=active?'Aktīvs':q.selected?(Date.parse(q.presence_until)>Date.now()?(cloudOwnScheduleReady?'Ārpus darba laika':'Pārbauda grafiku'):'Nav GPS pārbaudes'):'Neaktīvs';
  const rows=links.map(l=>{const p=salePointProduct(l.product_id);if(!p)return '';const expired=l.available_until&&Date.parse(l.available_until)<=Date.now(),qty=Number(p.quantity),available=qty>0&&!expired&&l.enabled;return '<div class="sale-point-row'+(!available?' unavailable':'')+'"><div class="sale-point-product"><strong>'+esc(p.icon||'🌱')+' '+esc(p.name)+'</strong><small class="'+(expired?'sale-point-expired':'')+'">'+esc(salePointExpiry(l))+(!l.enabled?' · Paslēpts':'')+'</small></div><div class="sale-point-price"><b>€'+(Number(l.price_cents)/100).toFixed(2)+'</b><small>/ '+esc(p.unit)+'</small></div><div class="sale-point-stock '+(qty<=0?'sale-point-expired':'')+'"><b>'+esc(sellerIncomeQuantity(qty))+'</b><small>'+esc(p.unit)+'</small></div><button type="button" class="cloud-product-edit sale-point-icon" title="Rediģēt cenu, atlikumu un termiņu" aria-label="Rediģēt '+esc(p.name)+'" onclick="salePointEdit(\''+id+'\',\''+esc(p.id)+'\')"'+disabled+'>'+salePointPencil+'</button></div>'}).join('');
  return '<article class="sale-point-card'+(active?' active':'')+'"><div class="sale-point-header">'+(foldable?'<button type="button" class="sale-point-head" data-point-fold="'+id+'" aria-expanded="'+open+'" onclick="salePointToggle(this.dataset.pointFold)">':'<div class="sale-point-head">')+'<span class="sale-point-pin" aria-hidden="true">⌖</span><span class="sale-point-heading"><b>'+esc(q.name)+'</b><small>'+links.length+' piedāvājumi</small></span>'+(foldable?'<svg class="sale-point-chevron" viewBox="0 0 16 16" aria-hidden="true" style="transform:rotate('+(open?180:0)+'deg)"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>':'</div>')+'<button type="button" class="sale-point-badge sale-point-activate '+(active?'on':'off')+'" title="'+(active?'Deaktivizēt punktu':'Aktivizēt ar GPS')+'" aria-label="'+esc((active?'Deaktivizēt ':'Aktivizēt ')+q.name)+'" aria-pressed="'+active+'" onclick="salePointGps(\''+id+'\',\''+(active?'deactivate':'activate')+'\')"'+(salePointBusy||salePointGpsBusy&&!salePointGpsBackground?' disabled':'')+'>'+esc(status)+'</button><button type="button" class="cloud-product-edit sale-point-icon sale-point-gps" title="Precizēt punkta koordinātes ar GPS" aria-label="Precizēt '+esc(q.name)+' atrašanās vietu ar GPS" onclick="salePointGps(\''+id+'\',\'move\')"'+disabled+'>'+salePointGpsIcon+'</button><button type="button" class="cloud-product-edit sale-point-icon sale-point-delete" title="Dzēst pārdošanas punktu" aria-label="Dzēst '+esc(q.name)+'" onclick="salePointDelete(\''+id+'\')"'+disabled+'>'+salePointTrash+'</button></div>'+
  (open?'<div class="sale-point-body"><small class="sale-point-address">'+esc(q.area)+'</small><div class="sale-point-actions"><button type="button" class="edit-repeat" onclick="salePointGps(\''+id+'\',\''+(q.selected?(active?'deactivate':'activate'):'activate')+'\')"'+disabled+'>'+(active?'Deaktivizēt punktu':'Aktivizēt ar GPS')+'</button>'+(q.selected&&!active?'<button type="button" class="edit-repeat" onclick="salePointGps(\''+id+'\',\'deactivate\')"'+disabled+'>Deaktivizēt</button>':'')+(q.selected&&!active&&Date.parse(q.presence_until)>Date.now()&&cloudOwnScheduleReady?'<button type="button" class="edit-repeat" onclick="toggleSellPanel(\'availability\')"'+disabled+'>Pārbaudīt pieejamību</button>':'')+'<button type="button" class="edit-repeat" onclick="salePointRename(\''+id+'\')"'+disabled+'>Mainīt nosaukumu</button></div>'+
  (links.length?'<div class="sale-point-row sale-point-column-head"><span>Produkts</span><span>Cena</span><span>Atlikums</span><span></span></div>'+rows:'<p class="profile-note">Šajā punktā nav produktu.</p>')+
  '<div class="sale-point-actions sale-point-add"><button type="button" onclick="salePointNewProduct(\''+id+'\')"'+disabled+'>＋ Jauns produkts</button><button type="button" class="edit-repeat" onclick="salePointAddExisting(\''+id+'\')"'+disabled+'>Pievienot jau izveidotu</button>'+(links.length&&salePoints.length>1?'<button type="button" class="edit-repeat" onclick="salePointClone(\''+id+'\')"'+disabled+'>Dublēt visus piedāvājumus</button>':'')+'</div></div>':'')+'</article>'
 }).join('');
 return '<div class="sale-point-title"><h3>Pārdošanas punkti</h3></div>'+msg+(pointHTML||'<p class="profile-note">Izveido savu pirmo pārdošanas punktu.</p>')+'<button type="button" class="wide sale-point-new" onclick="salePointCreate()"'+disabled+'>＋ Jauns pārdošanas punkts</button>'+salePointUnassignedHTML(disabled)+'<p class="profile-note">Viens aktīvs punkts vienlaikus. Aktivizē un precizē ar GPS, atrodoties līdz 500 m no punkta. Pārbaude darbojas atvērtā KlauKur; preču atlikums ir kopīgs visos tā paša produkta piedāvājumos.</p>'
}
function salePointSessionKey(){return cloudUser?'laukur-point-presence:'+cloudUser.id:''}
function salePointSession(){try{return sessionStorage.getItem(salePointSessionKey())||''}catch{return ''}}
function salePointRemember(id){try{if(id)sessionStorage.setItem(salePointSessionKey(),id);else sessionStorage.removeItem(salePointSessionKey())}catch{}}
function salePointPosition(){return new Promise((resolve,reject)=>{if(!navigator.geolocation){reject(Error('gps'));return}navigator.geolocation.getCurrentPosition(p=>resolve({p_lat:p.coords.latitude,p_lng:p.coords.longitude,p_accuracy:p.coords.accuracy}),reject,{enableHighAccuracy:true,maximumAge:0,timeout:12000})})}
const salePointErrors={accuracy:'GPS precizitāte nepietiekama; mēģini vēlreiz atklātā vietā.',outside:'Atrodies ārpus 500 m rādiusa. Izvēlies tuvāku punktu vai izveido jaunu.',not_selected:'Aktīvais punkts mainīts citā ierīcē.',open_orders:'Ir neizpildītas rezervācijas.'};
async function salePointGps(id,action,background=false){
 if(!cloudUser||!salePointFind(id)||salePointBusy)return;if(navigator.onLine===false){if(!background)salePointStatus('Nav interneta savienojuma. Aktivizēšanas pārbaudei vajadzīgs savienojums.');return}
 if(salePointGpsBusy){if(!background&&salePointGpsBackground){salePointQueuedGps={uid:cloudUser.id,id,action};salePointStatus('Pabeidzam GPS pārbaudi, tad izpildīsim izvēlēto darbību…')}return}
 const uid=cloudUser.id,p=salePointFind(id),wasActive=salePointActive(p),anchor=laukurPromptAnchor(),epoch=cloudAuthGeneration;let didActivate=false;salePointGpsBusy=true;salePointGpsBackground=background;if(!background)salePointStatus(action==='deactivate'?'Deaktivizējam…':'Nosakām atrašanās vietu…');
 try{
  let args={p_point:id,p_action:action};if(action!=='deactivate')Object.assign(args,await salePointPosition());if(cloudUser?.id!==uid)return;
  let {data,error}=await cloudClient.rpc('laukur_point_gps',args);if(error)throw error;if(cloudUser?.id!==uid||cloudAuthGeneration!==epoch)return;
  if(data?.state==='open_orders'&&!background){if(!await laukurConfirm('Ir neizpildītas rezervācijas. To iepriekšējās saņemšanas vietas neizmainīsies. Vai turpināt?',{anchor,title:'Pārdošanas vietas maiņa',confirmLabel:'Turpināt'})){if(cloudUser?.id===uid&&cloudAuthGeneration===epoch)salePointMessage='Darbība atcelta.';return}if(cloudUser?.id!==uid||cloudAuthGeneration!==epoch||!salePointFind(id))return;Object.assign(args,await salePointPosition(),{p_accept_open:true});if(cloudUser?.id!==uid||cloudAuthGeneration!==epoch)return;({data,error}=await cloudClient.rpc('laukur_point_gps',args));if(error)throw error}
  if(cloudUser?.id!==uid)return;
  if(data?.ok){
   if(action==='activate'){salePointRemember(id);salePointOpen.clear();salePointOpen.set(id,true);for(const q of salePoints){q.selected=q.id===id;q.presence_until=q.id===id?data.presence_until:null}didActivate=data.state==='active';salePointPaint();if(!cloudOwnScheduleReady||salePointActive(p)!==didActivate)cloudLoadOwnSchedule()}
   if(action==='move'&&p.selected)salePointRemember(id);
   if(action==='deactivate'){p.selected=false;p.presence_until=null;if(salePointSession()===id)salePointRemember('')}
   if((action==='refresh'||action==='move')&&p.selected&&data.presence_until)p.presence_until=data.presence_until;if(action==='move'&&data.moved){p.latitude=args.p_lat;p.longitude=args.p_lng}
   if(!background||wasActive!==(data.state==='active')){if(!background)salePointMessage=action==='move'?(data.moved?(data.distance>0?'Pārdošanas vieta precizēta par '+data.distance+' m.':'Pārdošanas vieta precizēta.'):'Pārdošanas vieta jau sakrīt ar GPS.')+(!p.selected?' Lai sāktu tirgot, nospied punkta statusu “Neaktīvs”.':''):action==='deactivate'?'Punkts deaktivizēts.':data.state==='active'?'Pārdošanas punkts aktivizēts.':'GPS pārbaudīts. Pārdošana vēl nav aktīva: pārbaudi pārdevēja pieejamību un darba laiku.';salePointEpoch++;salePointsLoading=false;await salePointLoad();cloudLoadProducts();cloudLoadMarket(false)}
  }else{
   if(data?.state==='not_selected'){salePointRemember('');p.selected=false;p.presence_until=null;salePointEpoch++;salePointsLoading=false;await salePointLoad()}
   if(!background)salePointMessage=(salePointErrors[data?.state]||'Darbību neizdevās apstiprināt.')+(data?.state==='outside'&&Number.isFinite(Number(data.distance))?' Attālums: '+Math.round(Number(data.distance))+' m.':'');
   if(data?.state==='outside'&&p.selected){p.presence_until=null;if(wasActive||!background){await salePointLoad();cloudLoadProducts();cloudLoadMarket(false)}}
  }
 }catch(e){if(cloudUser?.id===uid&&!background)salePointMessage='GPS vai savienojums nav pieejams. Mēģini vēlreiz.'}
 finally{if(cloudUser?.id===uid){salePointGpsBusy=false;salePointGpsBackground=false;const queued=salePointQueuedGps;salePointQueuedGps=null;salePointPaint();if(didActivate&&!background)salePointRevealActive();if(queued?.uid===uid)void salePointGps(queued.id,queued.action)}}
}
async function salePointStopPresence(){const id=salePointSession();if(!id||!cloudUser)return;salePointRemember('');try{await cloudClient.rpc('laukur_point_gps',{p_point:id,p_action:'deactivate'})}catch{}}
function salePointHeartbeat(){if(!cloudUser||document.hidden||navigator.onLine===false||!salePointsReady)return;const id=salePointSession();if(!id)return;const point=salePointFind(id);if(!point?.selected){salePointRemember('');return}if(!salePointGpsBusy&&!salePointBusy)salePointGps(id,'refresh',true)}
function salePointDialog(title,html){let d=$('salePointDialog');if(!d){d=document.createElement('dialog');d.id='salePointDialog';d.className='review-dialog cloud-cancel-dialog sale-point-dialog';document.body.appendChild(d);d.addEventListener('close',()=>{salePointDialogEpoch++})}
 salePointDialogEpoch++;d.innerHTML='<div class="cloud-cancel-form"><h3>'+esc(title)+'</h3>'+html+'<p class="cloud-status" id="salePointDialogStatus" role="status"></p><button class="reservation-cancel" type="button" onclick="$(\'salePointDialog\').close()">Aizvērt</button></div>';if(!d.open)laukurShowModal(d);return d
}
function salePointDialogStatus(text){const e=$('salePointDialogStatus');if(e)e.textContent=text}
async function salePointWrite(name,args,success){if(salePointBusy||!cloudUser)return;const uid=cloudUser.id,ep=salePointDialogEpoch;salePointBusy=true;salePointPaint();salePointDialogStatus('Saglabājam…');
 try{const {data,error}=await cloudClient.rpc(name,args);if(error)throw error;if(cloudUser?.id!==uid)return;if(ep===salePointDialogEpoch&&$('salePointDialog')?.open)$('salePointDialog').close();salePointMessage=typeof success==='function'?success(data):success;salePointEpoch++;salePointsLoading=false;await salePointLoad();cloudLoadProducts();cloudLoadMarket(false);return data}
 catch(e){if(cloudUser?.id===uid){const m=String(e?.message||'');salePointDialogStatus(m.includes('open_orders')?'Nevar noņemt vai dzēst, kamēr ir neizpildītas rezervācijas. Vispirms pabeidz vai atcel attiecīgos darījumus.':m.includes('changed')?'Atlikums vai piedāvājums mainījies. Aizver logu, atjauno sarakstu un mēģini vēlreiz.':m.includes('expiry')?'Izvēlies termiņu, kas nav pagājis.':'Neizdevās saglabāt. Pārbaudi savienojumu un ievadītos datus.');if(!$('salePointDialog')?.open)salePointMessage='Neizdevās saglabāt izmaiņas.'}}
 finally{if(cloudUser?.id===uid){salePointBusy=false;salePointPaint()}}
}
function salePointCreate(){salePointSearchRows=[];salePointSearchChoice=null;salePointDialog('Jauns pārdošanas punkts','<form onsubmit="salePointCreateSave(event)"><label for="pointName">Nosaukums</label><input id="pointName" maxlength="200" required placeholder="Piemēram, Jelgavas tirgus"><label for="pointAddress">Reģistrēta adrese</label><input id="pointAddress" maxlength="200" placeholder="Iela, mājas nosaukums vai pilsēta" oninput="salePointSearchChoice=null;salePointSearchRows=[];$(\'pointAddressResults\').innerHTML=\'\';"><button type="button" class="edit-repeat" onclick="salePointSearch()">Meklēt adresi</button><div id="pointAddressResults"></div><button type="submit" class="wide">Izveidot punktu</button></form>')}
async function salePointSearch(){const q=$('pointAddress')?.value.trim();if(!q||q.length<3){salePointDialogStatus('Ieraksti vismaz trīs simbolus.');return}const ep=salePointDialogEpoch,uid=cloudUser?.id;salePointDialogStatus('Meklējam adreses…');
 try{const {data,error}=await cloudClient.functions.invoke('address-search',{body:{query:q}});if(ep!==salePointDialogEpoch||cloudUser?.id!==uid||$('pointAddress')?.value.trim()!==q)return;if(error)throw error;salePointSearchRows=pickupValidRows(data);salePointSearchChoice=null;$('pointAddressResults').innerHTML=salePointSearchRows.map((x,i)=>'<button type="button" class="nearby-city-option" onclick="salePointChooseAddress('+i+')">'+esc(x.address)+'</button>').join('');salePointDialogStatus(salePointSearchRows.length?'Izvēlies adresi.':'Adrese nav atrasta.')}
 catch{if(ep===salePointDialogEpoch)salePointDialogStatus('Adrešu meklētājs šobrīd nav pieejams.')}
}
function salePointChooseAddress(i){const p=salePointSearchRows[i];if(!p)return;salePointSearchChoice=p;$('pointAddress').value=p.address;$('pointAddressResults').innerHTML='';salePointDialogStatus('Adrese izvēlēta.')}
async function salePointCreateSave(e){e.preventDefault();const p=salePointSearchChoice,name=$('pointName').value.trim(),uid=cloudUser?.id,ep=salePointDialogEpoch;if(!p||!name||$('pointAddress').value!==p.address){salePointDialogStatus('Izvēlies reģistrētu adresi un nosaukumu.');return}
 if(salePointBusy)return;salePointBusy=true;salePointDialogStatus('Pārbaudām adresi…');
 try{const {data,error}=await cloudClient.functions.invoke('address-search',{body:{mode:'verify',id:p.id}});if(ep!==salePointDialogEpoch||uid!==cloudUser?.id)return;if(error||!data?.location||data.location.address!==p.address||data.location.lat!==p.lat||data.location.lng!==p.lng)throw Error('address');salePointBusy=false;const id=await salePointWrite('laukur_point_create',{p_name:name,p_area:p.address,p_lat:p.lat,p_lng:p.lng},'Pārdošanas punkts saglabāts.');if(id){salePointOpen.set(id,true);salePointPaint()}}
 catch{if(ep===salePointDialogEpoch)salePointDialogStatus('Adreses pārbaude neizdevās.')}finally{if(uid===cloudUser?.id)salePointBusy=false}
}
function salePointRename(id){const p=salePointFind(id);if(!p)return;salePointDialog('Pārdošanas punkta nosaukums','<form onsubmit="event.preventDefault();salePointWrite(\'laukur_point_rename\',{p_point:\''+esc(id)+'\',p_name:$(\'pointRename\').value.trim()},\'Nosaukums saglabāts.\')"><label for="pointRename">Nosaukums</label><input id="pointRename" maxlength="200" required value="'+esc(p.name)+'"><button type="submit" class="wide">Saglabāt</button></form>')}
function salePointDelete(id){const p=salePointFind(id);if(!p||salePointBusy||salePointGpsBusy||!salePointUUID(id))return;const links=salePointLinks.filter(l=>l.point_id===id),unassigned=links.filter(l=>!salePointLinks.some(other=>other.point_id!==id&&other.product_id===l.product_id)).length;salePointDialog('Dzēst pārdošanas punktu?','<p><strong>'+esc(p.name)+'</strong></p><p>Pārdošanas punkts un tā piedāvājumu piesaiste tiks dzēsta. Produkti, kopīgais atlikums un darījumu vēsture paliks.</p>'+(unassigned?'<p>Produkti bez cita punkta ('+unassigned+') būs pieejami sadaļā “Produkti bez pārdošanas punkta”.</p>':'')+(p.selected?'<p>Šis punkts vairs nebūs aktīvs un netiks automātiski aizstāts ar citu punktu.</p>':'')+'<p class="profile-note">Ja ir neizpildītas rezervācijas, punktu nevarēs dzēst.</p><form onsubmit="salePointDeleteSave(event,\''+esc(id)+'\')"><button type="submit" class="reservation-cancel wide sale-point-delete-confirm">Dzēst punktu</button></form>')}
function salePointDeleteSave(e,id){e.preventDefault();if(!salePointFind(id)||!salePointUUID(id)||salePointBusy||salePointGpsBusy)return;salePointWrite('laukur_point_delete',{p_point:id},data=>{if(salePointSession()===id)salePointRemember('');salePointOpen.delete(id);salePointEpoch++;salePointsLoading=false;salePoints=salePoints.filter(p=>p.id!==id);salePointLinks=salePointLinks.filter(l=>l.point_id!==id);const n=Number(data?.unassigned||0);return 'Pārdošanas punkts dzēsts.'+(n?' Saglabāti produkti bez punkta: '+n+'.':'')})}
function salePointAssignOrphan(id){const product=salePointUnassigned().find(p=>p.id===id);if(!product||!salePoints.length)return;salePointDialog('Pievienot produktu punktam','<p>'+esc(product.name)+'</p><form onsubmit="event.preventDefault();salePointWrite(\'laukur_point_attach\',{p_point:$(\'pointOrphanTarget\').value,p_product:\''+esc(id)+'\'},\'Produkts pievienots. Atlikums un termiņš nav mainīti.\')"><label for="pointOrphanTarget">Pārdošanas punkts</label><select id="pointOrphanTarget">'+salePointOrdered().map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select><button type="submit" class="wide">Pievienot</button></form>')}
function salePointDetach(id,product){
 const q=salePointFind(id),p=salePointProduct(product);if(!q||!p||!salePointLink(id,product)||salePointBusy)return;
 const other=salePointLinks.some(l=>l.product_id===product&&l.point_id!==id);
 salePointDialog('Noņemt produktu no punkta?','<p><strong>'+esc(p.name)+'</strong> · '+esc(q.name)+'</p><p>'+(other?'Produkts paliks citos pārdošanas punktos.':'Produkts pāries uz sadaļu “Produkti bez pārdošanas punkta”.')+' Atlikums un darījumu vēsture nemainīsies.</p><p class="profile-note">Ja produktam ir neizpildītas rezervācijas, noņemšana tiks bloķēta.</p><form onsubmit="salePointDetachSave(event,\''+esc(id)+'\',\''+esc(product)+'\')"><button type="submit" class="reservation-cancel wide sale-point-delete-confirm">Noņemt no šī punkta</button></form>');
}
function salePointDetachSave(e,id,product){e.preventDefault();if(!salePointLink(id,product)||!salePointUUID(id)||!salePointUUID(product)||salePointBusy)return;salePointWrite('laukur_point_detach',{p_point:id,p_product:product},data=>{salePointLinks=salePointLinks.filter(l=>l.point_id!==id||l.product_id!==product);return data?.unassigned?'Produkts pārvietots uz produktiem bez punkta.':'Produkts noņemts no punkta.'})}
function salePointArchive(id){
 const p=salePointUnassigned().find(x=>x.id===id);if(!p||salePointBusy||!salePointUUID(id))return;
 salePointDialog('Dzēst produktu?','<p><strong>'+esc(p.name)+'</strong></p><p>Produkts pazudīs no produktu saraksta. Darījumu vēsture paliks. Ja ir neizpildītas rezervācijas, dzēšana tiks bloķēta.</p><form onsubmit="salePointArchiveSave(event,\''+esc(id)+'\')"><button type="submit" class="reservation-cancel wide sale-point-delete-confirm">Dzēst produktu</button></form>');
}
function salePointArchiveSave(e,id){e.preventDefault();if(!salePointUUID(id)||!salePointUnassigned().some(p=>p.id===id)||salePointBusy)return;salePointWrite('laukur_point_archive_orphan',{p_product:id},()=>{cloudProductsEpoch++;cloudProductsLoading=false;cloudProducts=cloudProducts.filter(p=>p.id!==id);return 'Produkts dzēsts no kataloga.'})}
function salePointExpiryToggle(){const d=$('pointEditExpiry'),check=$('pointEditUnlimited'),label=$('pointEditExpiryLabel');if(d&&check){const unlimited=check.checked;d.disabled=unlimited;d.required=!unlimited;d.hidden=unlimited;if(label)label.hidden=unlimited;}}
function salePointEdit(id,product){const l=salePointLink(id,product),p=salePointProduct(product);if(!p||!l)return;salePointDialog(p.name+' · '+salePointFind(id).name,'<form onsubmit="salePointEditSave(event,\''+esc(id)+'\',\''+esc(product)+'\')"><label for="pointEditPrice">Cena (€ / '+esc(p.unit)+')</label><input type="number" id="pointEditPrice" min=".01" max="21474836.47" step=".01" required value="'+(l.price_cents/100).toFixed(2)+'"><label for="pointEditQty">Kopīgais atlikums ('+esc(p.unit)+')</label><input type="number" id="pointEditQty" min="0" max="999999999" step="any" required value="'+esc(p.quantity)+'"><small>Atlikums attiecas uz šo produktu visos tā pārdošanas punktos.</small><label id="pointEditExpiryLabel" for="pointEditExpiry" '+(!l.available_until?'hidden':'')+'>Publicēšanas termiņš</label><input type="date" id="pointEditExpiry" '+(!l.available_until?'disabled hidden':'required')+' value="'+esc(cloudEditDate(l.available_until))+'"><label class="sale-point-check sale-point-unlimited"><input type="checkbox" id="pointEditUnlimited" onchange="salePointExpiryToggle()" '+(!l.available_until?'checked':'')+'> ∞ Bez termiņa</label><label class="sale-point-check"><input type="checkbox" id="pointEditEnabled" '+(l.enabled?'checked':'')+'> Piedāvājums ieslēgts šajā punktā</label><button type="submit" class="wide">Saglabāt</button></form>'+(salePoints.length>1?'<button type="button" class="edit-repeat wide" onclick="salePointClone(\''+esc(id)+'\',\''+esc(product)+'\')">Dublēt uz citu punktu</button>':'')+'<button type="button" class="edit-repeat wide" onclick="$(\'salePointDialog\').close();cloudEditProduct(\''+esc(product)+'\',true)">Rediģēt produkta nosaukumu, foto un aprakstu</button><button type="button" class="reservation-cancel wide sale-point-remove-listing" onclick="salePointDetach(\''+esc(id)+'\',\''+esc(product)+'\')">Noņemt produktu no šī punkta</button>');
 // Capture the exact values read at edit start. A background refresh must not
 // silently replace the optimistic lock if another device reserved stock.
 const d=$('salePointDialog');d.dataset.expectedQty=String(p.quantity);d.dataset.expectedUpdated=l.updated_at;d.dataset.expectedExpiry=l.available_until||''
}
function salePointEditSave(e,id,product){e.preventDefault();const d=$('salePointDialog'),money=Number($('pointEditPrice').value),price=Math.round(money*100),qty=Number($('pointEditQty').value),date=$('pointEditExpiry').value,old=d.dataset.expectedExpiry||null;if(!Number.isInteger(price)||price<1||Math.abs(money*100-price)>.001||!Number.isFinite(qty)||qty<0){salePointDialogStatus('Pārbaudi cenu un atlikumu.');return}
 const unlimited=$('pointEditUnlimited').checked;if(!unlimited&&!date){salePointDialogStatus('Izvēlies datumu vai atzīmē “Bez termiņa”.');return}const expiry=unlimited?null:date===cloudEditDate(old)?old:rigaExpiry(date);
 salePointWrite('laukur_point_edit',{p_point:id,p_product:product,p_price:price,p_quantity:qty,p_expiry:expiry,p_enabled:$('pointEditEnabled').checked,p_expected_quantity:Number(d.dataset.expectedQty),p_expected_updated:d.dataset.expectedUpdated},'Piedāvājums un kopīgais atlikums saglabāts.')
}
function salePointClone(source,product=null){const choices=salePoints.filter(p=>p.id!==source);if(!choices.length){salePointDialogStatus('Vispirms izveido citu pārdošanas punktu.');return}
 salePointDialog(product?'Dublēt piedāvājumu':'Dublēt visus piedāvājumus','<form onsubmit="event.preventDefault();salePointWrite(\'laukur_point_clone\',{p_source:\''+esc(source)+'\',p_target:$(\'pointCloneTarget\').value,p_product:'+(product?'\''+esc(product)+'\'':'null')+'},n=>n?\'Pievienoti piedāvājumi: \'+n+\'. Atlikums un termiņš nav palielināti.\':\'Piedāvājumi jau pastāv.\')"><label for="pointCloneTarget">Uz pārdošanas punktu</label><select id="pointCloneTarget">'+choices.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select><p class="profile-note">Kopējais preces atlikums nemainās. Cena un publicēšanas termiņš tiek pārkopēti.</p><button type="submit" class="wide">Dublēt</button></form>')
}
function salePointAddExisting(target){const present=new Set(salePointLinks.filter(l=>l.point_id===target).map(l=>l.product_id)),choices=[...salePointLinks.filter(l=>l.point_id!==target&&!present.has(l.product_id)&&salePointProduct(l.product_id)),...salePointUnassigned().map(p=>({point_id:'unassigned',product_id:p.id}))];if(!choices.length){salePointDialog('Pievienot esošu produktu','<p>Nav citu produktu, ko pievienot šim punktam.</p>');return}
 salePointDialog('Pievienot esošu produktu','<form onsubmit="event.preventDefault();salePointAddSave(\''+esc(target)+'\')"><label for="pointAddExisting">Produkts un avota punkts</label><select id="pointAddExisting">'+choices.map(l=>'<option value="'+esc(l.point_id+'|'+l.product_id)+'">'+esc(salePointProduct(l.product_id).name+' · '+(l.point_id==='unassigned'?'Bez pārdošanas punkta':salePointFind(l.point_id)?.name))+'</option>').join('')+'</select><button type="submit" class="wide">Pievienot</button></form>')
}
function salePointAddSave(target){const [source,product]=$('pointAddExisting').value.split('|');if(source==='unassigned'){salePointWrite('laukur_point_attach',{p_point:target,p_product:product},'Produkts pievienots. Atlikums un termiņš nav mainīti.');return}salePointWrite('laukur_point_clone',{p_source:source,p_target:target,p_product:product},'Produkts pievienots ar kopīgu atlikumu.')}
function salePointDraft(p,base){
 const d={...base,pointId:p.id,pointName:p.name,place:p.area,pickupLocation:{id:p.id,address:p.area,lat:p.anchor_lat,lng:p.anchor_lng},lat:p.anchor_lat,lng:p.anchor_lng,pickupEdited:true,pickupOther:false,pointChoiceRequired:false};
 delete d.pickupReused;delete d.pickupAutoCandidate;return d;
}
function salePointNewProduct(id){const p=salePointFind(id);if(!p||cloudPublishing||productPhotoBusy)return;if(sellPanel==='new'&&$('pn'))rememberSellDraft();productPhotoClear();pickupRequest++;pickupGeoPending=false;pickupCityOpen=false;pickupRows=[];sellDraft=salePointDraft(p,{name:'',qty:'',unit:'kg',price:'',place:'',date:'',category:'',description:'',iconOverride:''});sellPanel='new';cloudPublishMessage='';render();$('sellWizard')?.scrollIntoView({block:'start',behavior:'smooth'})}

let cloudProducts=[],cloudProductsLoading=false,cloudProductsError=false,cloudProductsReady=false,cloudProductsEpoch=0,cloudAuthGeneration=0,cloudPublishing=false,cloudPublishMessage='',cloudPublishPending=null;
const CLOUD_PRODUCT_COLUMNS='id,seller_id,name,category,unit,price_cents,quantity,area,is_active,available_until,created_at,icon,latitude,longitude,photo_path,description,is_demo';

let cloudProductBusyId='',cloudProductMessage='',cloudProductsHiddenOpen=false,cloudProductDisplaySignature='';
function cloudProductVisibility(p){
 const expired=!!p.available_until&&Date.parse(p.available_until)<=Date.now(),soldOut=Number(p.quantity)<=0;
 if(expired)return {visible:false,eligible:false,label:'Derīguma termiņš beidzies'};
 if(soldOut)return {visible:false,eligible:false,label:'Izpārdots'};
 if(!p.is_active)return {visible:false,eligible:true,label:'Deaktivizēts'};
 if(!cloudOwnScheduleReady)return {visible:false,checking:true,eligible:true,label:'Pārbauda pārdevēja pieejamību…'};
 if(availabilityAt(cloudOwnSchedule,new Date())!==true)return {visible:false,eligible:true,label:cloudOwnSchedule.mode==='inactive'?'Paslēpts · pārdevējs neaktīvs':'Paslēpts · ārpus pieejamības laika'};
 return {visible:true,eligible:true,label:'Aktīvs · redzams pircējiem'};
}
function cloudProductCard(p){
 const v=cloudProductVisibility(p),busy=cloudProductBusyId===p.id;
 return '<div class="history-item cloud-product-item"><div class="cloud-product-top"><b>'+esc(productIconSet.has(p.icon)?p.icon:'🌱')+' '+esc(p.name)+'</b><div class="cloud-product-tools"><span class="cloud-visibility '+(v.visible?'visible':'hidden-product')+'">'+esc(v.label)+'</span><button type="button" class="cloud-product-edit" title="Rediģēt produktu" aria-label="Rediģēt '+esc(p.name)+'" onclick="cloudEditProduct(\''+esc(p.id)+'\')" '+(cloudProductBusyId||cloudPublishing?'disabled':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l5-1 12-12a2.8 2.8 0 0 0-4-4L5 15l-1 5Z"/></svg></button></div></div><p>'+esc(p.quantity)+' '+esc(p.unit)+' · €'+(p.price_cents/100).toFixed(2)+' / '+esc(p.unit)+'</p><small>'+esc(p.area)+(p.available_until?' · Derīgs līdz '+esc(new Intl.DateTimeFormat('lv-LV',{timeZone:'Europe/Riga',dateStyle:'medium'}).format(new Date(new Date(p.available_until).getTime()-1))):'')+'</small>'+productPhotoHTML(p)+productDescriptionHTML(p)+(v.eligible?'<button type="button" class="cloud-product-toggle '+(p.is_active?'is-on':'')+'" aria-pressed="'+!!p.is_active+'" onclick="cloudToggleProduct(\''+esc(p.id)+'\')" '+(cloudProductBusyId?'disabled':'')+'>'+(busy?'Saglabājam…':p.is_active?'Deaktivizēt':'Aktivizēt')+'</button>':'')+(v.eligible&&p.is_active&&!v.visible&&!v.checking?'<small>Produkts ir aktivizēts, bet pircēji to pašlaik neredz.</small>':'')+'</div>';
}
function cloudProductList(){
 const status=cloudProductMessage?'<p class="cloud-status" role="status">'+esc(cloudProductMessage)+'</p>':'';
 if(cloudProductsLoading&&!cloudProductsReady)return '<p class="sell-empty">Ielādē tavus produktus…</p>'+status;
 if(cloudProductsError&&!cloudProductsReady)return '<p class="sell-empty">Neizdevās ielādēt produktus.</p><button type="button" class="wide" onclick="cloudLoadProducts()">Mēģināt vēlreiz</button>'+status;
 if(!cloudProducts.length)return '<p class="sell-empty">Te parādīsies tavi produkti pēc pirmās publicēšanas.</p>'+status;
 const active=cloudProducts.filter(p=>{const v=cloudProductVisibility(p);return v.visible||v.checking}),hidden=cloudProducts.filter(p=>!active.includes(p));
 return status+(cloudProductsError?'<p class="profile-note">Neizdevās atjaunot produktu sarakstu.</p>':'')+'<div class="seller-list-heading"><strong>'+(cloudOwnScheduleReady?'Aktīvie produkti':'Publicētie produkti')+'</strong><span class="sell-count">'+active.length+'</span></div>'+(active.map(cloudProductCard).join('')||'<p class="sell-empty">Šobrīd nav pircējiem redzamu produktu.</p>')+(hidden.length?'<details class="seller-history-fold" '+(cloudProductsHiddenOpen?'open':'')+' ontoggle="cloudProductsHiddenOpen=this.open"><summary><span>Paslēptie produkti</span><span class="sell-count">'+hidden.length+'</span></summary>'+hidden.map(cloudProductCard).join('')+'</details>':'');
}
async function cloudToggleProduct(id){
 if(!cloudUser||!cloudClient||cloudProductBusyId)return;
 const p=cloudProducts.find(x=>x.id===id&&x.seller_id===cloudUser.id);if(!p||!cloudProductVisibility(p).eligible)return;
 const uid=cloudUser.id,generation=cloudAuthGeneration,desired=!p.is_active;
 cloudProductBusyId=id;cloudProductMessage='';cloudPaintProducts();
 try{
  const {data,error}=await cloudClient.from('products').update({is_active:desired}).eq('id',id).eq('seller_id',uid).eq('is_active',p.is_active).select(CLOUD_PRODUCT_COLUMNS).maybeSingle();
  if(error)throw error;if(!data)throw Error('changed');
  if(cloudUser?.id!==uid||generation!==cloudAuthGeneration)return;
  cloudProductsEpoch++;cloudProductsLoading=false;cloudProductsError=false;cloudProducts=cloudProducts.map(x=>x.id===id?data:x);
  const old=cloudMarketIndices.get(id);if(old!==undefined&&db.products[old])db.products[old].active=desired;
  cloudProductMessage=desired?(cloudProductVisibility(data).visible?'✓ Produkts aktivizēts un redzams pircējiem.':'✓ Produkts aktivizēts. Redzamība atkarīga no tava pieejamības režīma.'):'✓ Produkts paslēpts. To vari atkārtoti aktivizēt zem “Paslēptie produkti”.';
  cloudMarketEpoch++;cloudMarketLoading=false;cloudLoadMarket();cloudLoadProducts();
 }catch(e){if(cloudUser?.id===uid&&generation===cloudAuthGeneration){cloudProductMessage='Neizdevās mainīt produkta statusu. Atjauno sarakstu un mēģini vēlreiz.';cloudLoadProducts()}}
 finally{if(cloudUser?.id===uid&&generation===cloudAuthGeneration){cloudProductBusyId='';cloudPaintProducts()}}
}

function cloudPaintProducts(){paintSellNavBadge();const el=$('cloudProductList');if(el)el.innerHTML=cloudProductList();salePointPaint();paintSellPointBadge();sellTemplatePaint()}
async function cloudLoadProducts(){
  if(!cloudUser||!cloudClient||cloudProductsLoading||navigator.onLine===false)return;
  const id=cloudUser.id,epoch=++cloudProductsEpoch;cloudProductsLoading=true;cloudProductsError=false;cloudPaintProducts();salePointLoad();
  try{const {data,error}=await cloudClient.from('products').select(CLOUD_PRODUCT_COLUMNS).eq('seller_id',id).is('archived_at',null).order('created_at',{ascending:false});if(epoch!==cloudProductsEpoch||cloudUser?.id!==id)return;if(error)throw error;cloudProducts=data||[];cloudProductsReady=true;}
  catch(e){if(epoch===cloudProductsEpoch)cloudProductsError=true;}
  finally{if(epoch===cloudProductsEpoch){cloudProductsLoading=false;cloudPaintProducts()}}
}
const PRODUCT_PHOTO_LIMIT=200000,PRODUCT_PHOTO_BUCKET='laukur-product-photos';
let productPhotoDraft=null,productPhotoBusy=false,productPhotoSeq=0,productPhotoMessage='';
function productPhotoCrop(w,h){if(!Number.isFinite(w)||!Number.isFinite(h)||w<160||h<120)throw Error('small');const ratio=4/3,sw=Math.min(w,h*ratio),sh=sw/ratio;return {x:(w-sw)/2,y:(h-sh)/2,w:sw,h:sh}}
function productPhotoJPEG(canvas,quality){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob&&blob.type==='image/jpeg'?resolve(blob):reject(Error('encoding')),'image/jpeg',quality))}
async function compressProductPhoto(file){
 if(!file||file.size<1||file.size>30*1024*1024||file.type==='image/svg+xml'||(file.type&&!file.type.startsWith('image/')))throw Error('file');
 const source=URL.createObjectURL(file),img=new Image();
 try{
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('decode'));img.src=source});
  const crop=productPhotoCrop(img.naturalWidth,img.naturalHeight);
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw Error('canvas');
  let width=Math.max(4,Math.floor(Math.min(960,crop.w)/4)*4);
  while(width>=Math.min(160,Math.floor(crop.w/4)*4)){
   canvas.width=width;canvas.height=width*3/4;ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,crop.x,crop.y,crop.w,crop.h,0,0,canvas.width,canvas.height);
   for(const quality of [.88,.82,.76,.70,.64,.56,.45]){const blob=await productPhotoJPEG(canvas,quality);if(blob.size<=PRODUCT_PHOTO_LIMIT)return {blob,w:canvas.width,h:canvas.height}}
   const next=Math.floor(width*.8/4)*4;if(next>=width)break;width=next;
  }
  throw Error('size');
 }finally{URL.revokeObjectURL(source)}
}
function productPhotoClear(){productPhotoSeq++;productPhotoBusy=false;if(productPhotoDraft?.url)URL.revokeObjectURL(productPhotoDraft.url);productPhotoDraft=null;productPhotoMessage=''}
function productPhotoFieldHTML(){return '<div id="productPhotoField" class="product-photo-field">'+productPhotoPickerHTML()+'</div>'}
function productPhotoPickerHTML(){
 const p=productPhotoDraft,disabled=cloudPublishing||productPhotoBusy,existing=sellPanel==='edit'&&!sellDraft?.removePhoto?productPhotoURL(sellDraft?.editOriginal?.photo_path):'';
 return '<label for="productPhotoInput">Produkta foto (neobligāts)</label><div class="product-photo-picker">'+(p?'<img class="product-photo-preview" src="'+esc(p.url)+'" alt="Apgrieztā produkta foto priekšskatījums"><small>'+p.w+' × '+p.h+' px · '+Math.ceil(p.blob.size/1000)+' KB</small>':existing?'<img class="product-photo-preview" src="'+esc(existing)+'" alt="Pašreizējais produkta foto">':'')+'<input type="file" id="productPhotoInput" accept="image/*" '+(disabled?'disabled':'')+' onchange="chooseProductPhoto(this)"><div class="product-photo-picker-actions"><button type="button" class="route-step-secondary" onclick="$(\'productPhotoInput\').click()" '+(disabled?'disabled':'')+'>'+ (productPhotoBusy?'Apstrādājam foto…':p||existing?'Nomainīt foto':'📷 Pievienot foto')+'</button>'+(p||existing||productPhotoBusy?'<button type="button" class="route-step-secondary" onclick="removeDraftProductPhoto()" '+(cloudPublishing?'disabled':'')+'>'+(productPhotoBusy?'Atcelt':'Noņemt')+'</button>':'')+'</div><small>Foto būs publiski redzams. Automātisks 4:3 apgriezums, līdz 200 KB.</small>'+(productPhotoMessage?'<small class="product-photo-error" role="status">'+esc(productPhotoMessage)+'</small>':'')+'</div>';
}
function productPhotoPaint(){const el=$('productPhotoField');if(el)el.innerHTML=productPhotoPickerHTML();updatePickupControls()}
function removeDraftProductPhoto(){if(cloudPublishing)return;const wasBusy=productPhotoBusy;productPhotoClear();if(!wasBusy&&sellPanel==='edit'&&sellDraft?.editOriginal)sellDraft.removePhoto=true;productPhotoPaint()}
async function chooseProductPhoto(input){
 const file=input.files?.[0];if(!file||!cloudUser||cloudPublishing||productPhotoBusy)return;
 const uid=cloudUser.id,seq=++productPhotoSeq;productPhotoBusy=true;productPhotoMessage='';productPhotoPaint();
 try{
  const result=await compressProductPhoto(file);
  if(seq!==productPhotoSeq||cloudUser?.id!==uid)return;
  if(productPhotoDraft?.url)URL.revokeObjectURL(productPhotoDraft.url);
  productPhotoDraft={...result,uid,token:crypto.randomUUID(),url:URL.createObjectURL(result.blob)};if(sellPanel==='edit'&&sellDraft?.editOriginal)sellDraft.removePhoto=false;
 }catch(e){if(seq===productPhotoSeq&&cloudUser?.id===uid)productPhotoMessage=e.message==='small'?'Attēls ir pārāk mazs. Izvēlies lielāku foto.':'Foto neizdevās apstrādāt. Izvēlies JPG, PNG vai citu ierīcē atbalstītu attēlu līdz 30 MB.'}
 finally{if(seq===productPhotoSeq&&cloudUser?.id===uid){productPhotoBusy=false;productPhotoPaint()}}
}
function productPhotoURL(path){
 if(typeof path!=='string'||!(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?\.jpg$/).test(path))return '';
 return cloudBase+'/storage/v1/object/public/'+PRODUCT_PHOTO_BUCKET+'/'+path;
}
function productPhotoPath(p){
 const path=p.photoPath||p.photo_path,id=p.cloudId||p.id,owner=p.sellerId||p.seller_id;
 return owner&&id&&typeof path==='string'&&(path===owner+'/'+id+'.jpg'||path.startsWith(owner+'/'+id+'-'))&&productPhotoURL(path)?path:'';
}
function productPhotoButton(p,full=false){
 const path=productPhotoPath(p);if(!path)return '';
 const src=productPhotoURL(path);
 return '<button class="product-photo-open" type="button" data-photo="'+esc(path)+'" data-photo-name="'+esc(p.name||'Produkts')+'" onclick="openProductPhoto(this)" aria-label="Palielināt foto: '+esc(p.name||'Produkts')+'"><img src="'+esc(src)+'" alt="'+esc(p.name||'Produkta foto')+'" loading="'+(full?'eager':'lazy')+'" decoding="async" onerror="this.closest(\'button\').hidden=true"><span class="product-photo-zoom" aria-hidden="true">⌕</span></button>';
}
function productPhotoHTML(p,full=false){
 const button=productPhotoButton(p,full);
 return button?'<div class="product-photo-wrap'+(full?' is-full':'')+'">'+button+'</div>':'';
}
function offerProductVisual(p,kind='nearby'){
 const full=kind==='large',fallbackClass=full?'offer-visual-large':kind==='route'?'route-offer-icon':'nearby-offer-icon';
 return '<div class="offer-product-visual'+(full?' is-large':'')+'">'+productPhotoButton(p,full)+'<span class="offer-visual-fallback '+fallbackClass+'" aria-hidden="true">'+esc(p.icon||'🌱')+'</span></div>';
}
function openProductPhoto(button){
 const src=productPhotoURL(button.dataset.photo);if(!src)return;
 const dialog=$('productPhotoDialog'),img=$('productPhotoLarge');img.alt=button.dataset.photoName||'Produkta foto';img.src=src;laukurShowModal(dialog);
}
function closeProductPhoto(){const dialog=$('productPhotoDialog');if(dialog.open)dialog.close()}
$('productPhotoDialog').addEventListener('click',e=>{if(e.target===$('productPhotoDialog'))closeProductPhoto()});
$('productPhotoDialog').addEventListener('close',()=>{$('productPhotoLarge').removeAttribute('src')});
const sellExpiryOptions=[['manual','sell.expiryCustom'],['week','sell.expiryWeek'],['month','sell.expiryMonth'],['quarter','sell.expiryQuarter'],['halfyear','sell.expiryHalfyear'],['none','sell.expiryNone']];
function sellExpiryDate(kind,today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Riga',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())){
 const [year,month,day]=today.split('-').map(Number),date=new Date(Date.UTC(year,month-1,day));
 if(kind==='week')date.setUTCDate(date.getUTCDate()+7);
 else{const months={month:1,quarter:3,halfyear:6}[kind];if(!months)return '';date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()+months);const max=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();date.setUTCDate(Math.min(day,max))}
 return date.toISOString().slice(0,10);
}
function sellExpirySelectedIndex(value,d=sellDraft){
 // A manually selected date remains custom even if it matches a quick duration.
 if(d?.expiryChoice==='manual')return 0;
 if(!value)return cloudEditIsRepublish(d)&&d?.expiryChoice!=='none'?0:sellExpiryOptions.length-1;
 const index=sellExpiryOptions.findIndex(([kind])=>kind!=='manual'&&kind!=='none'&&value===sellExpiryDate(kind));
 return index<0?0:index;
}
function sellExpirySliderLabel(index){return uiText(sellExpiryOptions[index][1])}
function sellExpiryChoicesHTML(value,d=sellDraft){
 const index=sellExpirySelectedIndex(value,d);
 return '<div class="sell-expiry-choices" id="sellExpiryChoices" style="--expiry-progress:'+index*20+'%"><div class="sell-expiry-rail"><div class="sell-expiry-ticks" aria-hidden="true">'+sellExpiryOptions.map((_,i)=>'<span class="'+(i<=index?'reached':'')+'"></span>').join('')+'</div><input id="sellExpirySlider" type="range" min="0" max="5" step="1" value="'+index+'" aria-label="'+uiHTML('sell.expiryQuick')+'" aria-valuetext="'+esc(sellExpirySliderLabel(index))+'" oninput="sellExpirySlide(this)" '+(cloudPublishing?'disabled':'')+'></div><div class="sell-expiry-labels">'+sellExpiryOptions.map(([kind,label],i)=>'<button type="button" class="sell-expiry-label" data-expiry="'+kind+'" aria-label="'+uiHTML(label)+'" '+(kind==='manual'?'aria-controls="sellExpiryDateField" aria-expanded="'+(index===0)+'" ':'')+'aria-pressed="'+(i===index)+'" onclick="sellChooseExpiry(this.dataset.expiry)" '+(cloudPublishing?'disabled':'')+'>'+(kind==='none'?'<span class="sell-expiry-infinity" aria-hidden="true">∞</span> '+uiHTML(label):uiHTML(label))+'</button>').join('')+'</div></div>';
}
function sellExpiryFieldHTML(d,optional=false){
 const title=uiHTML(optional?'sell.expiryOptional':'sell.expiry'),min=optional||cloudEditIsRepublish(d)?' min="'+esc(new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Riga'}).format(new Date()))+'"':'';
 if(d.pointMetadataOnly)return '<label for="pd">'+title+'</label><input id="pd" type="date" value="'+esc(d.date)+'" readonly>';
 const custom=sellExpirySelectedIndex(d.date,d)===0;
 return '<label for="sellExpirySlider">'+title+'</label>'+sellExpiryChoicesHTML(d.date,d)+'<div class="sell-expiry-date" id="sellExpiryDateField" '+(custom?'':'hidden')+'><input id="pd" type="date" aria-label="'+uiHTML('sell.expiryCustom')+'"'+min+' value="'+esc(d.date)+'" '+(custom?'required':'')+'></div>';
}
function sellExpirySlide(input){const option=sellExpiryOptions[Number(input.value)];if(option)sellChooseExpiry(option[0])}
function sellChooseExpiry(kind){
 const field=$('pd');if(!field||cloudPublishing||!sellExpiryOptions.some(([k])=>k===kind))return;
 if(kind!=='manual')field.value=sellExpiryDate(kind);
 rememberSellDraft();sellDraft.expiryChoice=kind;sellDraftPersist();sellPaintExpiryChoices();
}
function sellPaintExpiryChoices(){
 const field=$('pd'),root=$('sellExpiryChoices'),slider=$('sellExpirySlider'),dateField=$('sellExpiryDateField');if(!field||!root||!slider||!dateField)return;
 const index=sellExpirySelectedIndex(field.value),custom=index===0;dateField.hidden=!custom;field.required=custom;
 root.style.setProperty('--expiry-progress',index*20+'%');slider.value=String(index);slider.setAttribute('aria-valuetext',sellExpirySliderLabel(index));
 root.querySelectorAll('.sell-expiry-ticks span').forEach((tick,i)=>tick.classList.toggle('reached',i<=index));
 root.querySelectorAll('.sell-expiry-label').forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===index));if(i===0)button.setAttribute('aria-expanded',String(custom));button.disabled=cloudPublishing});slider.disabled=cloudPublishing;
}


// Seller's optional description prompts and reusable drafts. No claims are generated unless selected.
const sellDescriptionCommon=[['own','Pašu audzēts / ražots','Pašu audzēts vai ražots.'],['local','Vietējais produkts','Vietējais produkts.'],['limited','Ierobežots daudzums','Ierobežots daudzums.']];
const sellDescriptionHarvest=[['today','Šodien salasīts','Salasīts šodien.','fresh'],['yesterday','Vakar salasīts','Salasīts vakar.','fresh'],['sweet','Salds','Salda garša.'],['large','Liels izmērs','Liels izmērs.','size'],['small','Mazs izmērs','Mazs izmērs.','size']];
const sellDescriptionVeg=[['fresh','Svaigi novākts','Svaigi novākts.'],['washed','Mazgāts','Mazgāts.','clean'],['unwashed','Nemazgāts','Nemazgāts.','clean'],['young','Jaunā raža','Jaunā raža.']];
const sellDescriptionGroups={
 '🍓':[...sellDescriptionHarvest,['nopesticide','Bez pesticīdiem','Audzēts bez pesticīdu lietošanas.']],
 '🫐':sellDescriptionHarvest,'🍒':sellDescriptionHarvest,'🍎':sellDescriptionHarvest,'🍐':sellDescriptionHarvest,'🍑':sellDescriptionHarvest,'🍇':sellDescriptionHarvest,'🍉':sellDescriptionHarvest,
 '🥚':[['free','Brīvā turēšana','Brīvās turēšanas vistu olas.'],['today','Dētas šodien','Dētas šodien.','fresh'],['yesterday','Dētas vakar','Dētas vakar.','fresh'],['s','S izmērs','S izmērs.','size'],['m','M izmērs','M izmērs.','size'],['l','L izmērs','L izmērs.','size'],['xl','XL izmērs','XL izmērs.','size']],
 '🍄':[['today','Šodien lasītas','Lasītas šodien.','fresh'],['yesterday','Vakar lasītas','Lasītas vakar.','fresh'],['clean','Tīrītas','Tīrītas.'],['wild','Mežā lasītas','Mežā lasītas.','source'],['cult','Audzētas','Audzētas.','source']],
 '🍯':[['flowers','Ziedu','Ziedu medus.','type'],['linden','Liepu','Liepu medus.','type'],['buckwheat','Griķu','Griķu medus.','type'],['liquid','Šķidrs','Šķidrs medus.','state'],['crystal','Kristalizējies','Kristalizējies medus.','state']],
 '🥔':sellDescriptionVeg,'🥕':sellDescriptionVeg,'🥒':sellDescriptionVeg,'🍅':sellDescriptionVeg,'🧅':sellDescriptionVeg,'🧄':sellDescriptionVeg,'🥬':sellDescriptionVeg,'🫑':sellDescriptionVeg,'🌽':sellDescriptionVeg,'🎃':sellDescriptionVeg,
 '🥛':[['fresh','Svaigs','Svaigs produkts.'],['past','Pasterizēts','Pasterizēts.','processing'],['raw','Nepasterizēts','Nepasterizēts.','processing'],['whole','Pilnpiens','Pilnpiens.','fat'],['skim','Vājpiens','Vājpiens.','fat']],
 '🧀':[['fresh','Svaigs','Svaigs produkts.'],['salt','Sālīts','Sālīts.','salt'],['unsalt','Nesālīts','Nesālīts.','salt']],
 '🧈':[['salt','Sālīts','Sālīts.','salt'],['unsalt','Nesālīts','Nesālīts.','salt']],
 '🌻':[['pot','Podiņā','Podiņā.','plant'],['bare','Bez podiņa','Bez podiņa.','plant'],['outdoor','Piemērots dārzam','Piemērots audzēšanai dārzā.'],['indoor','Piemērots telpām','Piemērots audzēšanai telpās.']],
 '🌿':[['fresh','Svaigi','Svaigi.','state'],['dried','Kaltēti','Kaltēti.','state'],['pot','Podiņā','Podiņā.']],
 '🐟':[['fresh','Svaigs','Svaigs produkts.','state'],['frozen','Saldēts','Saldēts.','state'],['clean','Tīrīts','Tīrīts.']],
 '🐔':[['fresh','Svaigs','Svaigs produkts.','state'],['frozen','Saldēts','Saldēts.','state']],
 '🥩':[['fresh','Svaigs','Svaigs produkts.','state'],['frozen','Saldēts','Saldēts.','state']],
 '🍞':[['today','Cepts šodien','Cepts šodien.','fresh'],['yesterday','Cepts vakar','Cepts vakar.','fresh'],['sourdough','Ar ieraugu','Cepts ar ieraugu.']],
 '🌾':[['ground','Malts','Malts.'],['whole','Pilngraudu','Pilngraudu produkts.']],
 '🫙':[['homemade','Mājražots','Mājražots.'],['jar','Stikla burkā','Iepakots stikla burkā.']],
 '🫘':[['fresh','Svaigi','Svaigi.','state'],['dry','Kaltēti','Kaltēti.','state']],
 '🌰':[['shelled','Lobīti','Lobīti.','shell'],['unshelled','Nelobīti','Nelobīti.','shell']]
};
function sellDescriptionOptions(d){return [...(sellDescriptionGroups[chosenProductIcon(d)]||[]),...sellDescriptionCommon]}
function sellDescriptionHTML(d){
 const options=sellDescriptionOptions(d),selected=d.descriptionTags||[];
 return '<div class="sell-description-head"><strong><span class="laukur-tip-mark" aria-hidden="true">✦</span> Kas raksturo tavu produktu?</strong><small>Atzīmē tikai atbilstošo.</small></div><div class="sell-description-options" role="group" aria-label="Produkta īpašības">'+options.map(([id,label])=>'<button type="button" class="sell-description-chip" data-description-tag="'+esc(id)+'" aria-pressed="'+selected.includes(id)+'" onclick="sellDescriptionToggle(this.dataset.descriptionTag)" '+(cloudPublishing?'disabled':'')+'>'+esc(label)+'</button>').join('')+'</div><small id="sellDescriptionMessage" class="profile-note" role="status">'+esc(d.descriptionMessage||'')+'</small>';
}
function sellDescriptionPaint(){const root=$('sellDescriptionHelp');if(root&&sellDraft)root.innerHTML=sellDescriptionHTML(sellDraft)}
function sellDescriptionCompose(base,options,selected){return [String(base||'').trim(),...options.filter(([id])=>selected.includes(id)).map(x=>x[2])].filter(Boolean).join(' ')}
function sellDescriptionToggle(id){
 const field=$('pc');if(!field||!sellDraft||cloudPublishing)return;
 const d=sellDraft,options=sellDescriptionOptions(d),chosen=options.find(x=>x[0]===id);if(!chosen)return;
 const current=field.value,tags=d.descriptionGenerated===current?(d.descriptionTags||[]):[],base=d.descriptionGenerated===current?(d.descriptionBase||''):current;
 const selected=tags.includes(id)?tags.filter(x=>x!==id):[...tags.filter(x=>!chosen[3]||options.find(o=>o[0]===x)?.[3]!==chosen[3]),id];
 const text=sellDescriptionCompose(base,options,selected);if(text.length>500){d.descriptionMessage='Apraksts jau sasniedz 500 rakstzīmju ierobežojumu.';sellDescriptionPaint();return}
 field.value=text;rememberSellDraft();Object.assign(sellDraft,{descriptionTags:selected,descriptionBase:base,descriptionGenerated:text,descriptionMessage:''});sellDescriptionPaint();
}
function sellDescriptionReset(d){delete d.descriptionTags;delete d.descriptionBase;delete d.descriptionGenerated;delete d.descriptionMessage}
function sellDescriptionContextChange(previous,d,field){
 if(!d||!$('sellDescriptionHelp'))return;
 if(field==='pc'){sellDescriptionReset(d);sellDescriptionPaint();return}
 if(field!=='pn'&&field!=='productIconChoice')return;
 if(chosenProductIcon(previous)!==chosenProductIcon(d)){
  if(previous.descriptionGenerated===d.description&&Array.isArray(previous.descriptionTags)&&previous.descriptionTags.length){d.description=previous.descriptionBase||'';$('pc').value=d.description}
  sellDescriptionReset(d);sellDescriptionPaint();
 }
}
// Templates and last verified pickup are saved on this browser, scoped to the signed-in seller.
const sellAssistMemory=new Map();
function sellAssistData(){
 const uid=cloudUser?.id;if(!uid)return {templates:[],pickup:null};
 if(sellAssistMemory.has(uid))return sellAssistMemory.get(uid);
 let raw={};try{raw=JSON.parse(localStorage.getItem('laukur.sell-assist.v1:'+uid)||'{}')||{}}catch(e){}
 const data={templates:Array.isArray(raw.templates)?raw.templates.filter(t=>sellTemplateValid(t)).slice(0,30):[],pickup:sellAssistValidPickup(raw.pickup)?raw.pickup:null};sellAssistMemory.set(uid,data);return data;
}
function sellAssistPersist(data){
 const uid=cloudUser?.id;if(!uid)return false;sellAssistMemory.set(uid,data);
 try{localStorage.setItem('laukur.sell-assist.v1:'+uid,JSON.stringify(data));return true}catch(e){return false}
}
function sellTemplateValid(t){return !!t&&typeof t.name==='string'&&t.name.trim()&&t.name.length<=200&&typeof t.description==='string'&&t.description.length<=500&&['kg','gab.','litri'].includes(t.unit)&&Number.isInteger(t.price_cents)&&t.price_cents>=1&&t.price_cents<=2147483647}
function sellTemplateRows(d){
 const query=sellPriceName(d?.name),saved=sellAssistData().templates.filter(sellTemplateValid).map(t=>({...t,key:'saved:'+sellPriceName(t.name),saved:true})),past=cloudProducts.filter(p=>p.seller_id===cloudUser?.id&&!p.is_demo).map(p=>({...p,description:p.description||'',key:'product:'+p.id,saved:false})).filter(sellTemplateValid);
 const result=[],seen=new Set();for(const t of [...saved,...past]){const n=sellPriceName(t.name);if(!n||seen.has(n)||query&&!n.includes(query))continue;seen.add(n);result.push(t)}
 return result.sort((a,b)=>{if(!query)return 0;const score=t=>sellPriceName(t.name)===query?0:sellPriceName(t.name).startsWith(query)?1:2;return score(a)-score(b)}).slice(0,5);
}
function sellTemplateHTML(d){
 const rows=sellTemplateRows(d);if(!rows.length)return '';
 return '<div class="sell-template-head"><strong>Iepriekšējie produkti un veidnes</strong><small>Izvēlies, lai aizpildītu cenu, mērvienību un aprakstu.</small></div><div class="sell-template-list">'+rows.map(t=>'<div class="sell-template-row"><button type="button" class="sell-template-use" data-template-key="'+esc(t.key)+'" onclick="sellApplyTemplate(this.dataset.templateKey)" '+(cloudPublishing?'disabled':'')+'><span class="sell-template-icon">'+esc(productIconSet.has(t.icon)?t.icon:automaticProductIcon(t.name))+'</span><span><strong>'+esc(t.name)+'</strong><small>'+esc((t.price_cents/100).toFixed(2).replace('.',','))+' € / '+esc(t.unit)+(t.saved?' · Veidne':'')+'</small></span><span aria-hidden="true">›</span></button>'+(t.saved?'<button type="button" class="sell-template-remove" data-template-key="'+esc(t.key)+'" aria-label="Dzēst veidni '+esc(t.name)+'" onclick="sellRemoveTemplate(this.dataset.templateKey)">×</button>':'')+'</div>').join('')+'</div>';
}
function sellTemplatePaint(){const root=$('sellTemplateChoices');if(root&&sellDraft)root.innerHTML=sellTemplateHTML(sellDraft)}
function sellApplyTemplate(key){
 if(!cloudUser||cloudPublishing||sellPanel!=='new'||!$('pn')||!sellDraft)return;
 const t=sellTemplateRows(sellDraft).find(x=>x.key===key);if(!t)return;
 $('pn').value=t.name;$('pu').value=t.unit;$('pp').value=(t.price_cents/100).toFixed(2);$('pc').value=t.description;$('productIconChoice').value=productIconSet.has(t.icon)&&t.icon!==automaticProductIcon(t.name)?t.icon:'';
 sellDescriptionReset(sellDraft);sellDraft.unitManual=true;rememberSellDraft();sellDraft.unitManual=true;sellTemplatePaint();sellDescriptionPaint();sellPriceAdviceSchedule();
 const status=$('sellTemplateStatus');if(status)status.textContent='Veidne aizpildīta. Pārbaudi cenu un aprakstu, īpaši svaigumu.';
}
function sellSaveTemplate(){
 if(!cloudUser||cloudPublishing||sellPanel!=='new'||!$('pn'))return;rememberSellDraft();const d=sellDraft,t={name:d.name.trim(),description:d.description.trim(),unit:d.unit,price_cents:Math.round(Number(d.price)*100),icon:chosenProductIcon(d)};
 const status=$('sellTemplateSaveStatus');if(!sellTemplateValid(t)){if(status)status.textContent='Ievadi nosaukumu, mērvienību un cenu, lai saglabātu veidni.';return}
 const data=sellAssistData(),n=sellPriceName(t.name);data.templates=[t,...data.templates.filter(x=>sellPriceName(x.name)!==n)].slice(0,30);const saved=sellAssistPersist(data);sellTemplatePaint();if(status)status.textContent=saved?'✓ Veidne saglabāta šajā ierīcē.':'✓ Veidne saglabāta šai sesijai.';
}
function sellRemoveTemplate(key){
 if(!cloudUser||cloudPublishing||!key.startsWith('saved:'))return;const data=sellAssistData();data.templates=data.templates.filter(t=>'saved:'+sellPriceName(t.name)!==key);sellAssistPersist(data);sellTemplatePaint();const status=$('sellTemplateStatus');if(status)status.textContent='Veidne noņemta.';
}
function sellAssistValidPickup(loc){return !!loc&&typeof loc.id==='string'&&loc.id.length>0&&typeof loc.address==='string'&&loc.address.length>0&&loc.address.length<=200&&precisePickup(loc)}
function sellRememberPickup(loc){if(!sellAssistValidPickup(loc)||!cloudUser)return;const data=sellAssistData();data.pickup={id:loc.id,address:loc.address,lat:loc.lat,lng:loc.lng};sellAssistPersist(data)}
function sellDraftStorageKey(){return cloudUser?.id?'laukur-sell-draft-v1:'+cloudUser.id:''}
function sellDraftPersist(){
 const key=sellDraftStorageKey(),d=sellDraft;if(!key||sellPanel!=='new'||!d||d.editOriginal||d.repeat)return;
 try{
  if(![d.name,d.qty,d.price,d.description].some(v=>String(v||'').trim())){localStorage.removeItem(key);return}
  const out={name:String(d.name||'').slice(0,200),qty:String(d.qty||''),unit:d.unit,price:String(d.price||''),place:String(d.place||'').slice(0,200),date:String(d.date||''),description:String(d.description||'').slice(0,500),iconOverride:String(d.iconOverride||''),category:String(d.category||''),unitManual:!!d.unitManual,expiryChoice:d.expiryChoice||'',pickupEdited:!!d.pickupEdited,pickupOther:!!d.pickupOther,pointChoiceRequired:!!d.pointChoiceRequired};
  if(pickupSelected(d)&&sellAssistValidPickup(d.pickupLocation)){const x=d.pickupLocation;out.pickupLocation={id:x.id,address:x.address,lat:x.lat,lng:x.lng}}if(salePointUUID(d.pointId)){out.pointId=d.pointId;out.pointName=d.pointName||''}
  localStorage.setItem(key,JSON.stringify(out));
 }catch(e){}
}
function sellDraftRestore(base){
 const key=sellDraftStorageKey();if(!key)return base;
 try{
  const d=JSON.parse(localStorage.getItem(key)||'null');if(!d||typeof d.name!=='string'||typeof d.description!=='string')return base;
  const safe={...base,name:d.name.slice(0,200),qty:String(d.qty||''),unit:['kg','gab.','litri'].includes(d.unit)?d.unit:'kg',price:String(d.price||''),description:d.description.slice(0,500),place:String(d.place||'').slice(0,200),date:/^\d{4}-\d{2}-\d{2}$/.test(d.date)?d.date:'',iconOverride:productIconSet.has(d.iconOverride)?d.iconOverride:'',unitManual:!!d.unitManual,expiryChoice:d.expiryChoice||'',pickupEdited:!!d.pickupEdited,pickupOther:!!d.pickupOther,pointChoiceRequired:!!d.pointChoiceRequired,wizardStep:0};
  delete safe.pickupLocation;delete safe.lat;delete safe.lng;delete safe.pickupReused;delete safe.pointId;delete safe.pointName;
  if(sellAssistValidPickup(d.pickupLocation)&&d.pickupLocation.address===safe.place){safe.pickupLocation=d.pickupLocation;safe.lat=d.pickupLocation.lat;safe.lng=d.pickupLocation.lng;safe.pickupEdited=true}
  if(salePointUUID(d.pointId)&&safe.pickupLocation?.id===d.pointId){safe.pointId=d.pointId;safe.pointName=String(d.pointName||'').slice(0,200)}safe.category=productCategoryForIcon(chosenProductIcon(safe));return safe;
 }catch(e){return base}
}
function sellDraftForget(){const key=sellDraftStorageKey();if(key)try{localStorage.removeItem(key)}catch(e){}}
function sellDraftRestart(){if(sellPanel!=='new'||cloudPublishing||productPhotoBusy)return;sellDraftForget();productPhotoClear();pickupRequest++;pickupGeoPending=false;pickupCityOpen=false;pickupRows=[];pickupMessage='';const point=salePointFind(sellDraft?.pointId);sellDraft=sellNewDraft();if(point)sellDraft=salePointDraft(point,sellDraft);render();maybeAutoPickup()}
function sellNewDraft(){
 const loc=sellAssistData().pickup,base={name:'',qty:'',unit:'kg',price:'',place:cloudProfile?.pickup||'',date:'',category:'',description:'',iconOverride:''};const point=salePoints.find(p=>p.selected)||(salePoints.length===1?salePoints[0]:null);if(point)return salePointDraft(point,base);
 return sellAssistValidPickup(loc)?{...base,place:loc.address,pickupLocation:{...loc},lat:loc.lat,lng:loc.lng,pickupEdited:true,pickupReused:true}:base;
}

// Existing sale points are the primary pickup choice. Choosing a point never activates it.
function sellPickupClear(d){
 const next={...d,place:''};
 for(const key of ['pointId','pointName','pickupLocation','lat','lng','pickupReused','pickupAutoCandidate'])delete next[key];
 return next;
}
function sellPickupNormalize(d){
 if(!d||!salePointsReady)return d;
 if(d.pointId){
  const p=salePointFind(d.pointId);
  return p?salePointDraft(p,d):{...sellPickupClear(d),pointChoiceRequired:true,pickupOther:false};
 }
 if(d.pickupOther||!salePoints.length)return d;
 const point=!d.pointChoiceRequired&&(salePoints.find(p=>p.selected)||(salePoints.length===1?salePoints[0]:null));
 return point?salePointDraft(point,d):{...sellPickupClear(d),pointChoiceRequired:true};
}
function sellPickupSignature(d){
 return JSON.stringify([salePointsReady,salePointsError,!!d.pickupOther,d.pointId||'',salePointOrdered().map(p=>[p.id,p.name,p.area,p.anchor_lat,p.anchor_lng,salePointActive(p),p.selected])]);
}
function sellPickupHTML(d){
 const points=salePointsReady?salePointOrdered():[],chosen=d.pointId|| (d.pickupOther?'address':'');
 if(!points.length){
  const status=!salePointsReady?'<small class="profile-note">'+(salePointsError?'Pārdošanas punktus neizdevās ielādēt. <button type="button" class="edit-repeat" onclick="salePointLoad()">Mēģināt vēlreiz</button>':'Ielādē pārdošanas punktus…')+'</small>':'';
  if(d.pointId&&!salePointsReady)return status+'<label for="pl">'+uiHTML('sell.pickup')+'</label><input id="pl" value="'+esc(d.place)+'" readonly>';
  return status+pickupCityInput(d)+pickupForm(d);
 }
 const picker='<label for="sellPickupPoint">Pārdošanas punkts</label><select id="sellPickupPoint" onchange="sellPickupChoose(this.value)" '+(cloudPublishing?'disabled':'')+'><option value="" disabled '+(!chosen?'selected':'')+'>Izvēlies pārdošanas punktu</option>'+points.map(p=>'<option value="'+esc(p.id)+'" '+(chosen===p.id?'selected':'')+'>'+esc(p.name+(salePointActive(p)?' · Aktīvs':''))+'</option>').join('')+'<option value="address" '+(chosen==='address'?'selected':'')+'>Cita adrese</option></select>';
 if(d.pointId)return picker+'<label for="pl">'+uiHTML('sell.pickup')+'</label><input id="pl" value="'+esc(d.place)+'" readonly>';
 if(d.pickupOther)return picker+pickupCityInput(d)+pickupForm(d);
 return picker+'<input id="pl" type="hidden" value="">';
}
function sellPickupHost(d){return '<div id="sellPickupHost" data-signature="'+esc(sellPickupSignature(d))+'">'+sellPickupHTML(d)+'</div>'}
function sellPickupCancelLookup(){clearTimeout(pickupTimer);pickupRequest++;pickupGeoPending=false;pickupSearchPending=false;pickupCityOpen=false;pickupCityActive=-1;pickupRows=[];pickupMessage=''}
function sellPickupRefresh(){
 const host=$('sellPickupHost');if(!host||sellPanel!=='new'||page!==3||cloudPublishing||!sellDraft||!$('pn'))return;
 if(host.dataset.signature===sellPickupSignature(sellDraft))return;
 rememberSellDraft();const prior=sellDraft,next=sellPickupNormalize(prior);
 if(next.pointId!==prior.pointId||!next.pickupOther&&salePoints.length&&!prior.pointId)sellPickupCancelLookup();
 sellDraft=next;host.innerHTML=sellPickupHTML(next);host.dataset.signature=sellPickupSignature(next);sellDraftPersist();updatePickupControls();
 if(sellWizardStep()===4)$('sellWizardSummary').innerHTML=sellWizardSummary(next);
 if(!salePoints.length)maybeAutoPickup();
}
function sellPickupChoose(value){
 const host=$('sellPickupHost');if(!host||cloudPublishing||sellPanel!=='new'||!sellDraft)return;
 const point=salePointFind(value);if(!point&&value!=='address')return;
 rememberSellDraft();sellPickupCancelLookup();
 if(point)sellDraft=salePointDraft(point,sellDraft);
 else{
  const loc=sellAssistData().pickup;
  sellDraft={...sellPickupClear(sellDraft),pickupOther:true,pointChoiceRequired:false,pickupEdited:false};
  if(sellAssistValidPickup(loc))sellDraft={...sellDraft,place:loc.address,pickupLocation:{...loc},lat:loc.lat,lng:loc.lng,pickupEdited:true,pickupReused:true};
 }
 host.innerHTML=sellPickupHTML(sellDraft);host.dataset.signature=sellPickupSignature(sellDraft);sellDraftPersist();updatePickupControls();$('sellPickupPoint')?.focus({preventScroll:true});
}

const sellWizardTitles=['sell.step.product','sell.step.quantityPrice','sell.step.media','sell.step.pickupExpiry','sell.step.summary'];
const sellWizardShortTitles=['sell.step.product','sell.short.price','sell.short.photo','sell.short.pickup','sell.short.summary'];
function sellWizardProgressHTML(step){
 return sellWizardTitles.map((title,i)=>'<li class="'+(i<step?'completed':i===step?'current':'upcoming')+'" '+(i===step?'aria-current="step"':'')+' aria-label="'+esc((i+1)+'. '+uiText(title)+(i<step?uiText('sell.stepDone'):i===step?uiText('sell.stepCurrent'):''))+'"><span class="step-dot" aria-hidden="true">'+(i<step?'✓':i+1)+'</span><span class="step-label" aria-hidden="true">'+uiHTML(sellWizardShortTitles[i])+'</span></li>').join('');
}
function sellWizardStep(d=sellDraft){const n=Number(d?.wizardStep||0);return Number.isInteger(n)?Math.max(0,Math.min(4,n)):0}
function sellWizardSummary(d){
 const money=v=>new Intl.NumberFormat(uiLocale(),{style:'currency',currency:'EUR'}).format(Number(v)||0),date=d.date?new Intl.DateTimeFormat(uiLocale(),{dateStyle:'medium',timeZone:'Europe/Riga'}).format(new Date(d.date+'T12:00:00Z')):uiText('sell.expiryNone');
 const photo=productPhotoDraft&&productPhotoDraft.uid===cloudUser?.id?productPhotoDraft.url:'';
 const row=(label,value,step)=>'<div class="sell-summary-row"><div><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div><button type="button" class="sell-summary-edit" aria-label="'+uiHTML('common.edit')+' '+esc(label.toLocaleLowerCase(uiLocale()))+'" onclick="sellWizardGo('+step+')">'+uiHTML('common.edit')+'</button></div>';
 return '<div class="sell-summary-product">'+(photo?'<img src="'+esc(photo)+'" alt="'+uiHTML('sell.productPhoto')+'">':'<span aria-hidden="true" class="sell-summary-emoji">'+esc(chosenProductIcon(d))+'</span>')+'<div><strong>'+esc(d.name||uiText('sell.step.product'))+'</strong><small>'+esc(productCategoryForIcon(chosenProductIcon(d)))+'</small></div><button type="button" class="sell-summary-edit" onclick="sellWizardGo(0)">'+uiHTML('common.edit')+'</button></div>'+
 row(uiText('sell.quantity'),String(d.qty||'')+' '+d.unit,1)+row(uiText('sell.short.price'),money(d.price)+' / '+d.unit,1)+row(uiText('sell.pickup'),d.pointName?d.pointName+' · '+d.place:d.place||uiText('sell.pickupMissing'),3)+row(uiText('sell.expiry'),date,3)+row(uiText('sell.step.media'),(photo?uiText('sell.photoAdded'):uiText('sell.noPhoto'))+(d.description?' · '+d.description:' · '+uiText('sell.noDescription')),2);
}
function sellWizardForm(d){
 const step=sellWizardStep(d),section=(n,body)=>'<section class="sell-wizard-step" data-sell-step="'+n+'" '+(n===step?'':'hidden')+' aria-label="'+uiHTML(sellWizardTitles[n])+'">'+body+'</section>';
 const name='<label for="pn">'+uiHTML('sell.name')+'</label><input id="pn" maxlength="200" value="'+esc(d.name)+'" placeholder="'+uiHTML('sell.nameExample')+'" required>'+productIconField(d)+'<div class="sell-template-choices" id="sellTemplateChoices">'+sellTemplateHTML(d)+'</div><small class="profile-note" id="sellTemplateStatus" role="status"></small>';
 const price='<label for="pq">'+uiHTML('sell.quantity')+'</label><input id="pq" type="number" min="1" max="999999999" step="1" value="'+esc(d.qty)+'" required><label for="pu">'+uiHTML('sell.unit')+'</label><select id="pu">'+['kg','gab.','litri'].map(u=>'<option '+(u===d.unit?'selected':'')+'>'+u+'</option>').join('')+'</select><label for="pp">'+uiHTML('sell.price')+'</label><input id="pp" type="number" min=".01" max="21474836.47" step=".01" value="'+esc(d.price)+'" required><div id="sellPriceAdvice" class="sell-price-advice" aria-live="polite"></div>';
 const media=productPhotoFieldHTML()+'<div class="sell-description-help" id="sellDescriptionHelp">'+sellDescriptionHTML(d)+'</div><label for="pc">'+uiHTML('sell.description')+'</label><textarea id="pc" rows="3" maxlength="500" aria-describedby="productDescriptionTips" placeholder="'+uiHTML('sell.descriptionExample')+'">'+esc(d.description||'')+'</textarea><small id="productDescriptionTips" class="product-description-tip"><span aria-hidden="true" class="laukur-tip-mark">✦</span> '+uiHTML('sell.descriptionTip')+'</small>';
 const pickup=sellPickupHost(d)+sellExpiryFieldHTML(d,true);
 return '<article class="sell-form sell-wizard" id="sellWizard"><div class="sell-wizard-heading"><h3>'+uiHTML('sell.new')+'</h3><button type="button" class="sell-draft-reset" onclick="sellDraftRestart()" aria-label="Notīrīt melnrakstu">Sākt no jauna</button><small id="sellWizardCount">'+uiHTML('sell.stepCount',{current:step+1,total:5})+'</small></div><ol class="sell-wizard-progress" id="sellWizardProgress" aria-label="'+uiHTML('sell.progress')+'">'+sellWizardProgressHTML(step)+'</ol><h4 id="sellWizardTitle" tabindex="-1">'+uiHTML(sellWizardTitles[step])+'</h4><form id="sellWizardForm" novalidate onsubmit="sellWizardSubmit(event)" oninput="rememberSellDraft(event)">'+section(0,name)+section(1,price)+section(2,media)+section(3,pickup)+section(4,'<div id="sellWizardSummary">'+(step===4?sellWizardSummary(d):'')+'</div><div class="sell-template-save"><button type="button" class="route-step-secondary" onclick="sellSaveTemplate()">'+uiHTML('sell.saveTemplate')+'</button><small id="sellTemplateSaveStatus" role="status" class="profile-note"></small></div>')+
 '<p id="sellWizardError" class="cloud-status sell-wizard-error" role="status"></p><div class="sell-wizard-actions"><button type="button" class="route-step-secondary" id="sellWizardBack" onclick="sellWizardGo(sellWizardStep()-1)" '+(step===0?'hidden':'')+' '+(cloudPublishing?'disabled':'')+'>'+uiHTML('common.back')+'</button><button type="submit" id="sellWizardNext" '+(step===4?'hidden':'')+' '+(cloudPublishing||step===2&&productPhotoBusy||step===3&&pickupGeoPending?'disabled':'')+'>'+uiHTML('common.next')+'</button><button type="submit" id="cloudPublishButton" '+(step!==4?'hidden':'')+' '+(cloudPublishing||pickupGeoPending||productPhotoBusy||!pickupSelected(d)?'disabled':'')+'>'+(cloudPublishing?uiHTML('common.saving'):uiHTML('sell.publish'))+'</button></div></form></article>';
}
function sellWizardUpdateButtons(){
 const next=$('sellWizardNext'),back=$('sellWizardBack');if(!next||!back)return;
 const step=sellWizardStep();next.disabled=cloudPublishing||step===2&&productPhotoBusy||step===3&&pickupGeoPending;back.disabled=cloudPublishing;
}
function sellWizardPaint(move=false){
 const form=$('sellWizardForm');if(!form)return;const step=sellWizardStep();
 form.querySelectorAll('[data-sell-step]').forEach(el=>{el.hidden=Number(el.dataset.sellStep)!==step});
 $('sellWizardCount').textContent=uiText('sell.stepCount',{current:step+1,total:5});$('sellWizardTitle').textContent=uiText(sellWizardTitles[step]);
 $('sellWizardProgress').innerHTML=sellWizardProgressHTML(step);
 $('sellWizardBack').hidden=step===0;$('sellWizardNext').hidden=step===4;$('cloudPublishButton').hidden=step!==4;
 if(step===4)$('sellWizardSummary').innerHTML=sellWizardSummary(sellDraft);
 $('sellWizardError').textContent='';updatePickupControls();sellWizardUpdateButtons();
 if(move){$('sellWizardTitle').focus({preventScroll:true});$('sellWizard')?.scrollIntoView({block:'start',behavior:'smooth'})}
}
function sellWizardGo(step){
 if(!$('sellWizardForm')||cloudPublishing||!Number.isInteger(step)||step<0||step>4||step>sellWizardStep())return;
 rememberSellDraft();sellDraft.wizardStep=step;sellWizardPaint(true);
}
function sellWizardFieldError(step){
 const ids=[['pn'],['pq','pu','pp'],['pc'],['pl','pd']][step]||[];
 for(const id of ids){const input=$(id);if(!input||!input.checkValidity()||(id==='pn'&&!input.value.trim()))return {id,text:id==='pn'?'Ievadi produkta nosaukumu.':'Pārbaudi ievadīto informāciju.'}}
 if(step===2&&productPhotoBusy)return {text:'Uzgaidi, kamēr foto tiek apstrādāts.'};
 if(step===3&&!salePointsReady&&!salePointsError)return {text:'Uzgaidi, kamēr ielādējas pārdošanas punkti.'};
 if(step===3&&!salePointsReady&&salePointsError&&sellDraft.pointId)return {text:'Neizdevās pārbaudīt pārdošanas punktu. Mēģini ielādēt punktus vēlreiz.'};
 if(step===3&&salePoints.length&&!sellDraft.pointId&&!sellDraft.pickupOther)return {id:'sellPickupPoint',text:'Izvēlies pārdošanas punktu vai citu adresi.'};
 if(step===3&&!pickupSelected(sellDraft))return {id:'pl',text:'Izvēlies saņemšanas adresi no piedāvātā saraksta.'};
 if(step===3&&pickupGeoPending)return {text:'Uzgaidi, kamēr tiek atrasta adrese.'};
 return null;
}
function sellWizardShowError(step,error){
 sellDraft.wizardStep=step;sellWizardPaint(false);$('sellWizardError').textContent=error.text;
 const field=error.id&&$(error.id);if(field){field.focus({preventScroll:true});if(!field.checkValidity())field.reportValidity()}
}
function sellWizardSubmit(event){
 event.preventDefault();if(!cloudUser||cloudPublishing||!$('sellWizardForm'))return;
 rememberSellDraft();const step=sellWizardStep();
 if(step<4){const error=sellWizardFieldError(step);if(error){sellWizardShowError(step,error);return}sellDraft.wizardStep=step+1;sellWizardPaint(true);return}
 for(let i=0;i<4;i++){const error=sellWizardFieldError(i);if(error){sellWizardShowError(i,error);return}}
 publish(event);
}

function cloudSellPage(){
  if(sellPanel==='new'){if(!sellDraft)sellDraft=sellDraftRestore(sellNewDraft());sellDraft=sellPickupNormalize(sellDraft)}
  const d=sellDraft||{name:'',qty:'',unit:'kg',price:'',place:cloudProfile?.pickup||'',date:'',category:'',description:'',iconOverride:''};
  let h=sellHeading()+moderationHost()+'<p class="profile-note" id="realSellerName">Īstais pārdevēja konts'+(cloudProfile?.farm||cloudProfile?.display_name?' · '+esc(cloudProfile.farm||cloudProfile.display_name):'')+'</p>';
  if(sellPanel==='availability')h+='<article><h3>Pārdošanas pieejamība</h3><div id="cloudScheduleQuick">'+cloudScheduleToolbar()+'</div></article>';
  h+=sellMenu();
  if(sellPanel==='requests')h+='<article><h3>Rezervācijas pieprasījumi</h3><div id="cloudIncoming">'+cloudOrdersView(true)+'</div></article>';
  if(sellPanel==='income')h+='<article class="seller-income-panel"><h3>Ienākumu pārskats</h3><div id="sellerIncomeReport">'+sellerIncomeHTML()+'</div></article>';
  if(sellPanel==='new')h+=sellWizardForm(d);
  if(sellPanel==='edit')h+='<article class="sell-form"><h3>'+(cloudEditIsRepublish(d)?'Publicēt atkārtoti':'Rediģēt produktu')+'</h3>'+(cloudEditIsRepublish(d)?'<p class="profile-note">Derīguma termiņš beidzies. Pārbaudi daudzumu un cenu, tad izvēlies jaunu termiņu vai Bez termiņa.</p>':'')+'<form onsubmit="publish(event)" oninput="rememberSellDraft(event)"><label for="pn">Nosaukums</label><input id="pn" maxlength="200" value="'+esc(d.name)+'" required>'+productIconField(d)+productPhotoFieldHTML()+'<label for="pq">Daudzums</label><input id="pq" type="number" min="'+(cloudEditIsRepublish(d)?'1':'0')+'" max="999999999" step="1" value="'+esc(d.qty)+'" '+(d.pointMetadataOnly?'readonly':'')+' required><label for="pu">Mērvienība</label><select id="pu" '+(d.pointMetadataOnly?'disabled':'')+'>'+['kg','gab.','litri'].map(u=>'<option '+(u===d.unit?'selected':'')+'>'+u+'</option>').join('')+'</select><label for="pp">Cena par mērvienību (€)</label><input id="pp" type="number" min=".01" max="21474836.47" step=".01" value="'+esc(d.price)+'" '+(d.pointMetadataOnly?'readonly':'')+' required><div id="sellPriceAdvice" class="sell-price-advice" aria-live="polite"></div>'+(sellPanel==='edit'?'<label for="pl">Saņemšanas vieta</label><input id="pl" value="'+esc(d.place)+'" readonly>':pickupCityInput(d)+pickupForm(d))+sellExpiryFieldHTML(d)+'<label for="pc">Apraksts (neobligāts)</label><textarea id="pc" rows="3" maxlength="500" aria-describedby="productDescriptionTips" placeholder="Piemēram, šorīt salasītas mellenes…">'+esc(d.description||'')+'</textarea><small id="productDescriptionTips" class="product-description-tip"><span aria-hidden="true" class="laukur-tip-mark">✦</span> Pircējiem noderēs informācija par izcelsmi, svaigumu, šķirni, audzēšanu, sastāvu, alergēniem, iepakojumu un uzglabāšanu.</small><button id="cloudPublishButton" class="wide" '+(cloudPublishing||pickupGeoPending||productPhotoBusy||(sellPanel!=='edit'&&!pickupSelected(d))?'disabled':'')+'>'+(cloudPublishing?'Saglabājam…':sellPanel==='edit'?cloudEditSubmitLabel(d):'Publicēt produktu')+'</button>'+(sellPanel==='edit'?'<div class="cloud-product-edit-actions"><button type="button" id="cloudEditCancel" class="route-step-secondary wide" onclick="cloudCancelProductEdit()" '+(cloudPublishing?'disabled':'')+'>Atcelt</button></div>':'')+'</form></article>';
  h+='<p id="cloudPublishStatus" class="cloud-status" role="status">'+esc(cloudPublishMessage)+'</p>';if(sellPanel==='history')h+='<section id="salePointPanel" aria-label="Pārdošanas punkti">'+salePointHTML()+'</section>';
  return h;
}
function rigaExpiry(date){
  if(!date)return null;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('date');
  const start=new Date(date+'T00:00:00Z');if(!Number.isFinite(start.getTime())||start.toISOString().slice(0,10)!==date)throw Error('date');
  const target=start.getTime()+86400000,fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Riga',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  let guess=target;for(let i=0;i<3;i++){const parts=Object.fromEntries(fmt.formatToParts(new Date(guess)).map(x=>[x.type,x.value]));const wall=Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second);guess+=target-wall;}
  return new Date(guess).toISOString();
}
function cloudProductPayload(p){
  if(!pickupSelected(p))throw Error('pickup');
  const name=String(p.name||'').trim(),area=String(p.place||'').trim(),description=String(p.description||'').trim(),icon=chosenProductIcon(p),category=productCategoryForIcon(icon),quantity=Number(p.qty),price_cents=Math.round(Number(p.price)*100);
  if(!name||name.length>200||!area||area.length>200||description.length>500||!['kg','gab.','litri'].includes(p.unit)||!Number.isInteger(quantity)||quantity<1||quantity>999999999||!Number.isInteger(price_cents)||price_cents<1||price_cents>2147483647||Math.abs(Number(p.price)*100-price_cents)>0.0001)throw Error('fields');
  const available_until=rigaExpiry(p.date);if(available_until&&new Date(available_until)<=new Date())throw Error('date');
  return {name,category,description,unit:p.unit,price_cents,quantity,area,icon,is_active:true,available_until,latitude:precisePickup(p)?p.lat:null,longitude:precisePickup(p)?p.lng:null};
}

function cloudEditIsRepublish(d=sellDraft,now=Date.now()){if(d?.pointMetadataOnly)return false;const until=d?.editOriginal?.available_until;return !!until&&Date.parse(until)<=now}
function cloudEditSubmitLabel(d=sellDraft){return cloudEditIsRepublish(d)?uiText('sell.republish'):uiText('common.saveChanges')}
function cloudEditDate(value){return value?new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Riga'}).format(new Date(new Date(value).getTime()-1)):''}
function cloudClearProductEdit(){if(!sellDraft?.editOriginal)return;productPhotoClear();sellDraft=null;cloudPublishMessage='';cloudPublishPending=null;repeatDateRequired=false;}
function cloudCancelProductEdit(){if(cloudPublishing)return;cloudClearProductEdit();sellPanel='history';render();cloudLoadProducts();}
function cloudEditProduct(id,metadataOnly=false){
 if(!cloudUser||cloudPublishing||cloudProductBusyId)return;
 const p=cloudProducts.find(x=>x.id===id&&x.seller_id===cloudUser.id);if(!p)return;
 productPhotoClear();pickupRequest++;pickupGeoPending=false;pickupOpen=false;pickupCityOpen=false;pickupRows=[];pickupMessage='';cloudPublishPending=null;cloudPublishMessage='';cloudProductMessage='';
 sellDraft={editOriginal:{...p},pointMetadataOnly:!!metadataOnly,name:p.name,qty:String(p.quantity),unit:p.unit,price:(p.price_cents/100).toFixed(2),place:p.area,date:cloudEditDate(p.available_until),category:p.category,description:p.description||'',iconOverride:productIconSet.has(p.icon)?p.icon:'',removePhoto:false};
 sellPanel='edit';render();document.querySelector('.sell-form')?.scrollIntoView({block:'start',behavior:'smooth'});
}
async function cloudSaveProductEdit(){
 const d=sellDraft,old=d?.editOriginal,uid=cloudUser?.id,generation=cloudAuthGeneration;
 if(!old||!uid||old.seller_id!==uid||!cloudClient||cloudPublishing||productPhotoBusy)return;
 const photo=productPhotoDraft?.uid===uid?productPhotoDraft:null;
 const republish=cloudEditIsRepublish(d);let next,patch={};
 try{
  const name=String(d.name||'').trim(),description=String(d.description||'').trim(),quantity=Number(d.qty),price_cents=Math.round(Number(d.price)*100),icon=chosenProductIcon(d);
  if(!name||name.length>200||description.length>500||!['kg','gab.','litri'].includes(d.unit)||String(d.qty).trim()===''||!Number.isInteger(quantity)||quantity<(republish?1:0)||quantity>999999999||!Number.isInteger(price_cents)||price_cents<1||price_cents>2147483647||Math.abs(Number(d.price)*100-price_cents)>0.0001)throw Error('fields');
  if(!d.pointMetadataOnly&&d.expiryChoice==='manual'&&!d.date)throw Error('date');
  if(republish&&(!d.expiryChoice||(!d.date&&d.expiryChoice!=='none')))throw Error('republish-date');
  const sameDate=!republish&&d.date===cloudEditDate(old.available_until),available_until=sameDate?old.available_until:rigaExpiry(d.date);
  if(!sameDate&&available_until&&Date.parse(available_until)<=Date.now())throw Error(republish?'republish-date':'date');
  const photo_path=photo?uid+'/'+old.id+'-'+photo.token+'.jpg':d.removePhoto?null:old.photo_path;
  next={name,description,quantity,price_cents,unit:d.unit,icon,category:icon===old.icon?old.category:productCategoryForIcon(icon),available_until,photo_path,...(republish?{is_active:true}:{})};
  for(const [key,value] of Object.entries(next)){if(d.pointMetadataOnly&&!['name','description','icon','category','photo_path'].includes(key))continue;if(key==='quantity'?Number(old[key])!==value:(old[key]??null)!==(value??null))patch[key]=value;}
 }catch(e){cloudPublicationStatus(e.message==='republish-date'?'Izvēlies jaunu derīguma termiņu vai Bez termiņa.':e.message==='date'?'Izvēlies derīguma datumu, kas nav pagājis.':'Pārbaudi produkta nosaukumu, cenu un daudzumu.');return;}
 if(!Object.keys(patch).length){cloudCancelProductEdit();return;}
 cloudPublishing=true;for(const input of document.querySelectorAll('.sell-form input,.sell-form select,.sell-form textarea'))input.disabled=true;productPhotoPaint();const button=$('cloudPublishButton');if(button)button.textContent='Saglabājam…';cloudPublicationStatus(republish?'Publicējam atkārtoti…':'Saglabājam izmaiņas…');
 const currentUser=()=>cloudUser?.id===uid&&generation===cloudAuthGeneration;
 const matches=row=>!!row&&Object.entries(patch).every(([key,v])=>key==='quantity'?Number(row[key])===v:key==='available_until'&&v?Date.parse(row[key])===Date.parse(v):(row[key]??null)===(v??null));
 try{
  if(photo){
   if(photo.blob.size>PRODUCT_PHOTO_LIMIT||photo.blob.type!=='image/jpeg')throw Error('photo');
   const result=await cloudClient.storage.from(PRODUCT_PHOTO_BUCKET).upload(next.photo_path,photo.blob,{contentType:'image/jpeg',cacheControl:'86400',upsert:true});if(result.error)throw Error('photo');
  }
  if(!currentUser())return;
  let query=cloudClient.from('products').update(patch).eq('id',old.id).eq('seller_id',uid);
  for(const key of new Set([...Object.keys(patch),...(republish?['quantity','available_until','is_active']:[])])){query=old[key]==null?query.is(key,null):query.eq(key,old[key]);}
  let {data,error}=await query.select(CLOUD_PRODUCT_COLUMNS).maybeSingle();
  if(error||!data){
   const check=await cloudClient.from('products').select(CLOUD_PRODUCT_COLUMNS).eq('id',old.id).eq('seller_id',uid).maybeSingle();
   if(!check.error&&matches(check.data))data=check.data;
   else if(!check.error&&!error)throw Error('changed');
   else throw Error('save');
  }
  if(!currentUser())return;
  if(old.photo_path&&old.photo_path!==data.photo_path){try{await cloudClient.storage.from(PRODUCT_PHOTO_BUCKET).remove([old.photo_path]);}catch(e){/* the new photo is already saved */}}
  if(!currentUser())return;
  cloudProductsEpoch++;cloudProductsLoading=false;cloudProducts=cloudProducts.map(p=>p.id===data.id?data:p);cloudProductMessage=(republish?'✓ Produkts publicēts atkārtoti: ':'✓ Izmaiņas saglabātas: ')+data.name;
  cloudPublishing=false;cloudClearProductEdit();if(page===3){sellPanel='history';render();}cloudMarketEpoch++;cloudMarketLoading=false;cloudLoadMarket();cloudLoadProducts();
 }catch(e){if(currentUser())cloudPublicationStatus(e.message==='photo'?'Foto neizdevās augšupielādēt. Mēģini vēlreiz.':e.message==='changed'?'Produkts mainījies citā ierīcē vai rezervācijas laikā. Atcel rediģēšanu, atjauno sarakstu un mēģini vēlreiz.':'Neizdevās apstiprināt saglabāšanu. Pārbaudi savienojumu un mēģini vēlreiz.');}
 finally{if(currentUser()){cloudPublishing=false;for(const input of document.querySelectorAll('.sell-form input,.sell-form select,.sell-form textarea'))input.disabled=false;productPhotoPaint();const btn=$('cloudPublishButton');if(btn&&sellPanel==='edit')btn.textContent=cloudEditSubmitLabel();}}
}

function cloudPublicationStatus(msg){cloudPublishMessage=msg;const el=$('cloudPublishStatus');if(el)el.textContent=msg;}
async function cloudPublishProduct(p){
  if(!cloudClient||!cloudUser||cloudPublishing||productPhotoBusy)return;
  if(moderationMine?.suspended){cloudPublicationStatus('Jaunu piedāvājumu publicēšana apturēta. Skati administrācijas paziņojumu.');return}
  const sellerId=cloudUser.id,generation=cloudAuthGeneration,photo=productPhotoDraft?.uid===cloudUser.id?productPhotoDraft:null,pointTarget=salePointUUID(sellDraft?.pointId)?sellDraft.pointId:null;let body;
  try{body=cloudProductPayload(p)}catch(e){cloudPublicationStatus(e.message==='pickup'?'Izvēlies reģistrētu saņemšanas adresi.':e.message==='date'?'Izvēlies derīguma datumu, kas nav pagājis.':'Pārbaudi produkta nosaukumu, cenu, daudzumu un saņemšanas vietu.');return;}
  const fingerprint=JSON.stringify({...body,pointTarget,photoToken:photo?.token||null});if(!cloudPublishPending||cloudPublishPending.fingerprint!==fingerprint||cloudPublishPending.sellerId!==sellerId)cloudPublishPending={id:crypto.randomUUID(),fingerprint,sellerId};const publicationId=cloudPublishPending.id;body.photo_path=photo?sellerId+'/'+publicationId+'.jpg':null;
  cloudPublishing=true;productPhotoPaint();const button=$('cloudPublishButton');if(button){button.disabled=true;button.textContent='Saglabājam…'}cloudPublicationStatus('Saglabājam produktu datubāzē…');
  try{
    let loc=null;if(!pointTarget){const verification=await cloudClient.functions.invoke('address-search',{body:{mode:'verify',id:p.pickupLocation.id}});loc=verification.data?.location;if(verification.error||!loc)throw Error('pickup verification unavailable');if(loc.address!==body.area||loc.lat!==body.latitude||loc.lng!==body.longitude)throw Error('pickup address changed');}
    if(cloudUser?.id!==sellerId||generation!==cloudAuthGeneration)return;
    if(photo){
      if(photo.blob.size>PRODUCT_PHOTO_LIMIT||photo.blob.type!=='image/jpeg')throw Error('photo size');
      cloudPublicationStatus('Augšupielādējam produkta foto…');
      const upload=await cloudClient.storage.from(PRODUCT_PHOTO_BUCKET).upload(body.photo_path,photo.blob,{contentType:'image/jpeg',cacheControl:'86400',upsert:true});
      if(upload.error)throw Error('photo upload');
      if(cloudUser?.id!==sellerId||generation!==cloudAuthGeneration)return;
    }
    let data,error;if(pointTarget){const result=await cloudClient.rpc('laukur_point_publish',{p_point:pointTarget,p_id:publicationId,p_data:body});error=result.error;if(!error){const read=await cloudClient.from('products').select(CLOUD_PRODUCT_COLUMNS).eq('id',publicationId).eq('seller_id',sellerId).maybeSingle();data=read.data;error=read.error}}else ({data,error}=await cloudClient.from('products').insert({id:publicationId,seller_id:sellerId,...body}).select(CLOUD_PRODUCT_COLUMNS).single());
    if(error||!data){const retry=await cloudClient.from('products').select(CLOUD_PRODUCT_COLUMNS).eq('id',publicationId).eq('seller_id',sellerId).maybeSingle();if(retry.error||!retry.data){if(!retry.error&&body.photo_path&&cloudUser?.id===sellerId&&generation===cloudAuthGeneration){try{await cloudClient.storage.from(PRODUCT_PHOTO_BUCKET).remove([body.photo_path])}catch(e){}}throw error;}data=retry.data;}
    if(cloudUser?.id!==sellerId||generation!==cloudAuthGeneration)return;
    cloudProductsEpoch++;cloudProductsLoading=false;cloudPublishPending=null;cloudProducts=[data,...cloudProducts.filter(p=>p.id!==data.id)];if(loc)sellRememberPickup(loc);if(!sellDraft?.repeat)sellDraftForget();cloudPublishMessage='✓ Produkts saglabāts: '+data.name;cloudPublishing=false;productPhotoClear();pickupRequest++;pickupGeoPending=false;pickupOpen=false;pickupMessage='';pickupCityOpen=false;pickupCityActive=-1;sellDraft=null;cloudProductMessage='';if(page===3&&sellPanel==='new'){sellPanel='history';const visibility=cloudProductVisibility(data);if(!visibility.visible&&!visibility.checking)cloudProductsHiddenOpen=true;}if(page===3)render();cloudLoadProducts();cloudLoadMarket();
  }catch(e){if(cloudUser?.id===sellerId&&generation===cloudAuthGeneration)cloudPublicationStatus(e?.message?.includes('seller profile name required')?'Vispirms saglabā savu vārdu vai saimniecības nosaukumu sadaļā Profils.':String(e?.message).includes('pickup')?'Saņemšanas adresi nevarēja pārbaudīt. Izvēlies to vēlreiz vai mēģini vēlāk.':String(e?.message).includes('photo')?'Foto neizdevās augšupielādēt. Pārbaudi savienojumu un mēģini vēlreiz.':'Neizdevās apstiprināt saglabāšanu. Pārbaudi interneta savienojumu un mēģini vēlreiz; tas pats pieprasījums netiks dublēts.');}
  finally{if(cloudUser?.id===sellerId&&generation===cloudAuthGeneration){cloudPublishing=false;productPhotoPaint();const current=$('cloudPublishButton');if(current){current.textContent=uiText('sell.publish')}}}
}
function resetCloudProducts(){salePointReset();productPhotoClear();closeProductPhoto();cloudProductBusyId='';cloudProductMessage='';cloudProductsHiddenOpen=false;cloudProductDisplaySignature='';cloudAuthGeneration++;cloudProductsEpoch++;cloudProducts=[];cloudProductsLoading=false;cloudProductsError=false;cloudProductsReady=false;cloudPublishing=false;cloudPublishMessage='';cloudPublishPending=null;sellDraft=null;sellPanel='';repeatDateRequired=false;pickupRequest++;pickupOpen=false;pickupGeoPending=false;pickupMessage='';pickupCityOpen=false;pickupCityActive=-1;}

function sellPage(){
 if(!cloudReady)return '<h2>'+uiHTML('nav.sell')+'</h2><article>'+uiHTML('common.connecting')+'</article>';
 if(cloudUser)return cloudSellPage();
 return '<h2>'+uiHTML('nav.sell')+'</h2><article><p>'+uiHTML('sell.signIn')+'</p><button type="button" class="wide" onclick="guestAuthSignIn()">'+uiHTML('common.signIn')+'</button></article>';
}
function rememberSellDraft(event){
  const previous=sellDraft||{},field=event?.target?.id;
  sellDraft={...previous,repeat:!!previous.repeat,name:$('pn').value,qty:$('pq').value,unit:$('pu').value,price:$('pp').value,place:$('pl').value,date:$('pd').value,description:$('pc').value,iconOverride:$('productIconChoice')?.value||''};
  if(field==='pu')sellDraft.unitManual=true;
  if(field==='pd')sellDraft.expiryChoice='manual';
  const autoIcon=automaticProductIcon(sellDraft.name),icon=productIconSet.has(sellDraft.iconOverride)?sellDraft.iconOverride:autoIcon;
  sellDraft.category=productCategoryForIcon(icon);
  const option=$('productIconChoice')?.options[0];if(option)option.textContent='Automātiski · '+productCategoryForIcon(autoIcon);
  const preview=$('productIconPreview');if(preview)preview.textContent=icon;
  if((field==='pn'||field==='productIconChoice')&&sellDraft.name.trim()&&!sellDraft.unitManual&&!sellDraft.editOriginal&&!sellDraft.repeat){sellDraft.unit=sellSuggestedUnit(sellDraft.name,icon);$('pu').value=sellDraft.unit}
  if(field==='pn'||field==='productIconChoice'||field==='pu')sellPriceAdviceSchedule();else if(field==='pp')sellPriceAdvicePaint();else if(field==='pd')sellPaintExpiryChoices();
  if($('sellWizardForm')){sellDescriptionContextChange(previous,sellDraft,field);if(field==='pn'){sellTemplatePaint();const status=$('sellTemplateStatus');if(status)status.textContent=''}sellDraftPersist()}
}
function editRepeat(i){
  const p=db.products[i];if(!p||!myPublication(p))return;
  productPhotoClear();pickupRequest++;pickupGeoPending=false;pickupOpen=false;pickupMessage='';sellDraft={repeat:true,name:p.name,qty:p.qty,unit:p.unit,price:p.price,place:p.place,date:'',category:p.category||'',description:p.description||'',iconOverride:p.iconOverride||'',...(precisePickup(p)?{lat:p.lat,lng:p.lng}:{})};repeatDateRequired=!!p.date;sellPanel='new';render();
}
function savePublication(p){if(!cloudUser)guestLoginPrompt('Pieraksties, lai publicētu produktus.');return false}
function repeatPublish(i){
  const p=db.products[i];if(!p||!myPublication(p))return;if(p.date){editRepeat(i);return}
  if(!p.name||!p.place||!Number.isFinite(+p.qty)||+p.qty<1||!Number.isFinite(+p.price)||+p.price<.01){editRepeat(i);return}
  savePublication({name:p.name,qty:+p.qty,unit:p.unit,price:+p.price,place:p.place,date:'',category:p.category||'',description:p.description||'',iconOverride:p.iconOverride||'',...(precisePickup(p)?{lat:p.lat,lng:p.lng}:{})});
}
function publish(e){e.preventDefault();if(pickupGeoPending||productPhotoBusy||cloudPublishing)return;rememberSellDraft();if(sellPanel==='edit'){cloudSaveProductEdit();return;}const product={name:$('pn').value,qty:+$('pq').value,unit:$('pu').value,price:+$('pp').value,place:$('pl').value,date:$('pd').value,description:$('pc').value,category:sellDraft.category||'',iconOverride:sellDraft.iconOverride,pickupLocation:sellDraft.pickupLocation,...(precisePickup(sellDraft)?{lat:sellDraft.lat,lng:sellDraft.lng}:{})};if(cloudUser)cloudPublishProduct(product);else savePublication(product)}
const LAUKUR_AUTH_URL='https://evaldsa.github.io/laukur/';
const cloudBase="https://gpfcdvpzhcdqcrnmveno.supabase.co",cloudPublishable="sb_publishable_Dm_q2_yjAm6GNc4-kG3Sfg_a3veDB1o";
const cloudClient=window.supabase?.createClient(cloudBase,cloudPublishable,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
let cloudUser=null,cloudProfile=null,cloudReady=false,cloudLoading=false,cloudBusy=false,cloudMode='login',cloudMessage='',cloudRecovery=false,cloudEpoch=0;
let cloudProviders=null,cloudProviderError=false;
const cloudProviderNames={google:'Google',facebook:'Facebook'};
function cloudSafeAvatar(value){
  try{const u=new URL(value);const host=u.hostname.toLowerCase();if(u.protocol!=='https:'||u.username||u.password||u.port||[...u.searchParams.keys()].some(k=>/token|secret|key/i.test(k)))return '';
    if(host==='googleusercontent.com'||host.endsWith('.googleusercontent.com')||host==='graph.facebook.com'||host==='fbcdn.net'||host.endsWith('.fbcdn.net'))return u.href;
  }catch(e){}return '';
}
let welcomeIntroSeen=false,googleWelcomeSeen=false,welcomeGuidePending=false;
function guestLoginPrompt(message='Lai turpinātu, pieraksties savā KlauKur kontā.'){
 if(cloudUser)return;
 const dialog=$('guestAuthDialog');$('guestAuthText').textContent=message;
 if(!dialog.open)laukurShowModal(dialog);
}
function guestAuthSignIn(){$('guestAuthDialog').close();googleWelcomeRemember();cloudMode='login';go(4)}
function guestAccountCard(title,message){return '<h2>'+esc(title)+'</h2><article><p>'+esc(message)+'</p><button type="button" class="wide" onclick="guestLoginPrompt()">Pierakstīties</button></article>'}
function googleWelcomeRemember(){welcomeIntroSeen=true;googleWelcomeSeen=true}
function googleWelcomeDismiss(){googleWelcomeRemember();welcomeGuidePending=false;for(const id of ['welcomeIntro','googleWelcome']){const dialog=$(id);if(dialog?.open)dialog.close()}}
function googleWelcomeSkip(){googleWelcomeDismiss();if(page!==0||detail>=0||publicSeller!==null)go(0)}
function welcomeIntroDecline(){
 welcomeIntroSeen=true;const dialog=$('welcomeIntro');if(dialog?.open)dialog.close();
 if(page!==0||detail>=0||publicSeller!==null)go(0);
 googleWelcomeMaybe();
}
function startWelcomeGuide(){
 welcomeIntroSeen=true;welcomeGuidePending=true;const dialog=$('welcomeIntro');if(dialog?.open)dialog.close();
 startLaukurGuide();
 if(!guideIsActive()){welcomeGuidePending=false;googleWelcomeMaybe()}
}
function googleWelcomeMaybe(){
 if(!cloudReady||!cloudClient||cloudUser||cloudRecovery||cloudBusy||cloudMode==='reset'||document.querySelector('dialog[open]'))return;
 if(!welcomeIntroSeen){const intro=$('welcomeIntro');if(!intro?.showModal)return;welcomeIntroSeen=true;laukurShowModal(intro);return}
 if(googleWelcomeSeen||welcomeGuidePending||!cloudProviders)return;
 const dialog=$('googleWelcome');if(!dialog?.showModal)return;
 const google=cloudProviders.google===true;
 $('googleWelcomeIcon').hidden=!google;
 $('googleWelcomeButtonLabel').textContent=google?uiText('welcome.google'):uiText('common.signIn');
 googleWelcomeRemember();laukurShowModal(dialog);
}
async function googleWelcomeSignIn(){
 const btn=$('googleWelcomeButton'),label=$('googleWelcomeButtonLabel'),err=$('googleWelcomeError');
 if(!btn||btn.disabled||!cloudReady||cloudUser||cloudBusy)return;
 if(!cloudProviders?.google){googleWelcomeDismiss();cloudMode='login';go(4);return}
 btn.disabled=true;label.textContent='Atveram Google…';err.textContent='';
 await cloudSocialSignIn('google');
 if(!cloudBusy){btn.disabled=false;label.textContent=uiText('welcome.google');if(!cloudUser)err.textContent='Neizdevās pierakstīties. Mēģini vēlreiz.';}
}
$('welcomeIntro').addEventListener('cancel',e=>{e.preventDefault();welcomeIntroDecline()});
$('googleWelcome').addEventListener('cancel',e=>{e.preventDefault();googleWelcomeSkip()});
function cloudSocialView(){
  const icon={google:'<span class="social-google" aria-hidden="true">G</span>',facebook:'<span class="social-facebook" aria-hidden="true">f</span>'};
  return '<div class="social-buttons">'+Object.keys(cloudProviderNames).map(provider=>'<button type="button" class="social-button" '+(!cloudProviders?.[provider]||cloudBusy?'disabled':'')+' onclick="cloudSocialSignIn(\''+provider+'\')">'+icon[provider]+'<span>Turpināt ar '+cloudProviderNames[provider]+'</span></button>').join('')+'</div>'+(!cloudProviders?.google||!cloudProviders?.facebook?'<small class="social-note">'+(cloudProviderError?'Sociālo kontu pieejamību neizdevās pārbaudīt. Pārlādē lapu.':cloudProviders?'Neaktīvās pierakstīšanās iespējas vēl tiek sagatavotas.':'Pārbaudām sociālo kontu pieejamību…')+'</small>':'')+'<div class="social-divider"><span>vai ar e-pastu</span></div>';
}
async function cloudCheckProviders(){
  try{const response=await fetch(cloudBase+'/auth/v1/settings',{headers:{apikey:cloudPublishable}});if(!response.ok)throw Error('settings');const settings=await response.json();cloudProviders={google:settings.external?.google===true,facebook:settings.external?.facebook===true};}
  catch(e){cloudProviderError=true;cloudProviders={google:false,facebook:false}}
  const el=$('cloudSocial');if(el)el.innerHTML=cloudSocialView();googleWelcomeMaybe();
}
async function cloudSocialSignIn(provider){
  if(!cloudClient||cloudBusy||!cloudProviders?.[provider]||!Object.hasOwn(cloudProviderNames,provider))return;
  cloudBusy=true;const el=$('cloudSocial');if(el)el.innerHTML=cloudSocialView();cloudStatus('Atveram '+cloudProviderNames[provider]+'…');
  try{try{sessionStorage.setItem('laukur-oauth-pending','1')}catch(e){}const {error}=await cloudClient.auth.signInWithOAuth({provider,options:{redirectTo:LAUKUR_AUTH_URL}});if(error)throw error;}
  catch(e){try{sessionStorage.removeItem('laukur-oauth-pending')}catch(e){}cloudBusy=false;if(el)el.innerHTML=cloudSocialView();cloudStatus('Neizdevās pierakstīties ar '+cloudProviderNames[provider]+'. Mēģini vēlreiz.');}
}
let stripeSandboxAllowed=false,stripeSandboxSellerAllowed=false,stripeSandboxVersion=0,stripeSandboxChecking=false;
let walletWelcomePendingUid=null,walletWelcomeOpenUid=null;const walletWelcomeSeen=new Set();
const stripePaymentChecks=new Map(),stripeAuthorizationActions=new Map();
let stripePaymentCheckRun=null;
let stripeJsPromise=null;
function resetStripeSandbox(){sandboxWalletState=null;walletWelcomePendingUid=null;walletWelcomeOpenUid=null;const dialog=$('walletWelcome');if(dialog?.open)dialog.close();stripeSandboxAllowed=false;stripeSandboxSellerAllowed=false;stripeSandboxChecking=false;stripeSandboxVersion++;stripePaymentCheckRun=null;stripePaymentChecks.clear();stripeAuthorizationActions.clear()}
let sandboxWalletState=null;
function sandboxWalletMoney(cents){return new Intl.NumberFormat('lv-LV',{style:'currency',currency:'EUR'}).format(cents/100)}
function sandboxWalletHTML(){
 if(!cloudUser||!termsAccepted()||!stripeSandboxAllowed)return '';
 const s=sandboxWalletState?.uid===cloudUser?.id?sandboxWalletState:null,open=s?.open===true,p=s?.projection;
 const balance=p?sandboxWalletMoney(p.summary.available_cents):s?.projectionError?'Nav datu':'…';
 let h='<button type="button" class="profile-wallet-balance" aria-expanded="'+open+'" aria-controls="sandboxWalletPanel" onclick="sandboxWalletToggle()"><span class="profile-wallet-label"><strong>KlauKur maciņš</strong><small>Simulētais testa atlikums</small></span><strong class="profile-wallet-amount">'+esc(balance)+'</strong><span class="profile-wallet-chevron" aria-hidden="true">'+(open?'⌃':'⌄')+'</span></button>';
 if(!open)return h+'<div id="sandboxWalletPanel" hidden></div>';
 h+='<section id="sandboxWalletPanel" class="seller-income-test"><b>Sandbox · darījumu simulācija</b><small>Aprēķins no saviem testa maksājumiem, neiekļaujot Demo piedāvājumus. Tas nav Stripe atlikums vai papildu ieskaitījums, un summas nevar tērēt vai izmaksāt.</small>';
 const money=c=>c===null||c===undefined?'Nav datu':sandboxWalletMoney(c);
 const stat=(label,c,extra='')=>'<div class="seller-income-stat '+extra+'"><small>'+esc(label)+'</small><strong>'+esc(money(c))+'</strong></div>';
 if(s.loading)return h+'<small role="status">Ielādē testa maciņu…</small></section>';
 h+=sandboxPayoutSummary(s)+sandboxPayoutHTML(s);
 if(p){
  const t=p.summary,labels={completed:'Pabeigts',pending:'Gaida pabeigšanu',authorized:'Autorizēts (neiekasēts)',review:'Gaida pārbaudi',refunded:'Atmaksāts',cancelled:'Atcelts',waiting_payment:'Gaida maksājumu'};
  h+='<div class="seller-income-stats">'+stat('Simulētais atlikums',t.available_cents,'seller-income-primary')+stat('Gaida pabeigšanu (pirms maksas)',t.pending_unknown?null:t.known_pending_cents)+'</div>';
  if(t.review_count)h+='<small role="status">'+esc(t.review_count)+' darījumiem vēl nav pietiekamu finanšu datu.</small>';
  h+='<small>Simulācijas maksu aprēķina no pārbaudītās summas pēc korekcijām un atmaksām, izmantojot maksājuma laikā saglabāto likmi. Reāli nekas netiek ieturēts.</small>';
  h+='<details class="seller-history-fold"><summary>Darījumu vēsture · '+esc(t.total)+'</summary>'+(!p.rows.length?'<small>Nav testa maksājumu darījumu.</small>':'<div class="seller-income-products">'+p.rows.map(r=>'<div><span><b>'+esc(r.product_name||'Testa darījums')+'</b>'+(cloudOrderById(r.reservation_id)?.transaction_number?'<small>'+esc(cloudOrderById(r.reservation_id).transaction_number)+'</small>':'')+'<small>'+esc(labels[r.wallet_status]||'Gaida pārbaudi')+'</small><small>Samaksāts: '+esc(money(r.captured_cents))+' · Atgriezts: '+esc(money(r.refunded_cents))+'</small>'+(r.fee_cents!==null?'<small>Pakalpojumu izmaksas (simulācija): '+esc(money(r.fee_cents))+'</small>':'')+'</span><strong>'+esc(money(r.wallet_status==='completed'?r.available_cents:r.pending_cents))+'</strong></div>').join('')+'</div>')+(t.total>p.rows.length?'<small>Redzami pēdējie '+esc(p.rows.length)+' darījumi; atlikumā iekļauti visi.</small>':'')+'</details>';
 }else h+='<small role="alert">Darījumu simulācija nav pieejama.</small>';
 h+='<details class="seller-history-fold"><summary>Atsevišķs testa piemērs</summary><small>Fiksētā demonstrācija nav iekļauta darījumu atlikumā.</small>';
 const d=s.data;
 if(!d)h+='<small>Neizdevās ielādēt testa piemēru.</small>';
 else{
  h+='<div class="seller-income-stats">'+stat('Piemēra atlikums',d.available_cents)+stat('Gaida pabeigšanu',d.pending_cents)+'</div>';
  if(!d.events.length)h+='<button type="button" onclick="sandboxWalletLoad(true)">Izveidot testa piemēru</button>';
  else{const labels={pending:'Gaida pabeigšanu',released:'Darījums pabeigts',cancelled:'Darījums atcelts'};
  h+='<details class="seller-history-fold"><summary>Piemēra vēsture · '+d.events.length+'</summary><div class="seller-income-products">'+d.events.map(e=>{const amount=e.event_type==='released'?e.available_delta_cents:e.pending_delta_cents;return '<div><span><b>'+esc(labels[e.event_type]||'Testa darījums')+'</b><small>Testa darījums '+esc(e.example_ref)+'</small></span><strong>'+esc((amount>0?'+':amount<0?'−':'')+sandboxWalletMoney(Math.abs(amount)))+'</strong></div>'}).join('')+'</div></details>';}
 }
 return h+'</details>'+sandboxSplitHTML(s)+'<button type="button" onclick="sandboxWalletLoad(false)">Atjaunot</button></section>';
}
function sandboxSplitState(s){
 if(!s.split)s.split={open:false,price:'10,00',source:s.data?.available_cents>0&&!s.projection?.summary.available_cents?'example':'transactions',useWallet:true,busy:false,error:'',quote:null,seq:0};
 return s.split;
}
function sandboxSplitPrice(value){
 const normalized=String(value??'').trim().replace(',','.');
 if(!/^\d{1,4}(?:\.\d{1,2})?$/.test(normalized))return null;
 const [whole,fraction='']=normalized.split('.'),c=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 return Number.isSafeInteger(c)&&c>=1&&c<=100000?c:null;
}
function sandboxSplitHTML(s){
 const f=sandboxSplitState(s),disabled=f.busy?' disabled':'',q=f.quote;
 const line=(label,c)=>'<div class="admin-status-line"><span>'+esc(label)+'</span><strong>'+esc(sandboxWalletMoney(c))+'</strong></div>';
 let h='<details class="seller-history-fold" '+(f.open?'open':'')+' ontoggle="sandboxSplitSetOpen(this.open)"><summary>Kombinētā maksājuma simulācija</summary><small>Izvēlies testa atlikumu un pirkuma summu. Nauda netiek rezervēta, ieturēta vai tērēta.</small><form onsubmit="sandboxSplitQuote(event)"><label for="sandboxSplitPrice">Pirkuma summa (€)</label><input id="sandboxSplitPrice" type="text" inputmode="decimal" maxlength="7" value="'+esc(f.price)+'" oninput="sandboxSplitChange(\'price\',this.value)"'+disabled+' required><label for="sandboxSplitSource">Testa atlikuma avots</label><select id="sandboxSplitSource" onchange="sandboxSplitChange(\'source\',this.value)"'+disabled+'><option value="transactions" '+(f.source==='transactions'?'selected':'')+'>No testa darījumiem</option><option value="example" '+(f.source==='example'?'selected':'')+'>Atsevišķais testa piemērs</option></select><label class="cloud-remove"><input type="checkbox" '+(f.useWallet?'checked':'')+' onchange="sandboxSplitChange(\'useWallet\',this.checked)"'+disabled+'> Izmantot maciņu</label><button type="submit"'+disabled+'>'+(f.busy?'Aprēķina…':'Aprēķināt maksājumu')+'</button></form><div id="sandboxSplitResult" aria-live="polite">';
 if(f.error)h+='<small role="alert">'+esc(f.error)+'</small>';
 if(q)h+='<div class="seller-income-test">'+line('Pirkuma summa',q.price_cents)+line('No maciņa',q.wallet_cents)+line('Ar karti',q.card_cents)+line('Atlikums pēc hipotētiskā pirkuma',q.remaining_cents)+'<small>Simulācija. Faktiskais testa atlikums nav mainīts.</small></div>';
 return h+'</div></details>';
}
function sandboxSplitSetOpen(open){const s=sandboxWalletState;if(s?.uid===cloudUser?.id&&s.split)s.split.open=open===true}
function sandboxSplitChange(key,value){
 const s=sandboxWalletState;if(!cloudUser||s?.uid!==cloudUser.id||!s.split||s.split.busy)return;
 const f=s.split;if(key==='price')f.price=String(value).slice(0,7);else if(key==='source'&&['transactions','example'].includes(value))f.source=value;else if(key==='useWallet')f.useWallet=value===true;else return;
 f.quote=null;f.error='';const el=$('sandboxSplitResult');if(el)el.textContent='';
}
async function sandboxSplitQuote(event){
 event?.preventDefault();
 const s=sandboxWalletState;if(!cloudUser||!termsAccepted()||!stripeSandboxAllowed||s?.uid!==cloudUser.id||!s.open||s.loading||s.payoutForm?.busy)return;
 const f=sandboxSplitState(s);if(f.busy)return;f.open=true;f.quote=null;f.error='';
 const cents=sandboxSplitPrice(f.price);
 if(cents===null){f.error='Ievadi summu no 0,01 € līdz 1000,00 € (ne vairāk kā divi cipari aiz komata).';sandboxWalletPaint();return}
 const source=f.source,use=f.useWallet,seq=++f.seq;
 const still=()=>sandboxWalletState===s&&cloudUser?.id===s.uid&&stripeSandboxAllowed&&f.seq===seq;
 f.busy=true;sandboxWalletPaint();
 try{
  const {data:q,error}=await cloudClient.rpc('klaukur_wallet_split_quote',{p_price_cents:cents,p_source:source,p_use_wallet:use});
  if(!still())return;
  if(error||q?.sandbox!==true||q.quote_only!==true||q.currency!=='EUR'||q.source!==source||q.use_wallet!==use||q.price_cents!==cents||!['balance_cents','wallet_cents','card_cents','remaining_cents'].every(k=>Number.isSafeInteger(q[k])&&q[k]>=0)||q.wallet_cents!==(use?Math.min(q.balance_cents,cents):0)||q.card_cents!==cents-q.wallet_cents||q.remaining_cents!==q.balance_cents-q.wallet_cents)throw error||Error('quote');
  f.quote=q;
 }catch(e){if(still())f.error='Neizdevās aprēķināt testa maksājumu. Mēģini vēlreiz.'}
 finally{if(still()){f.busy=false;sandboxWalletPaint()}}
}
function sandboxPayoutForm(s){
 if(!s.payoutForm)s.payoutForm={open:false,amount:'3,00',busy:false,error:'',requestId:null,requestAmount:null};
 return s.payoutForm;
}
function sandboxPayoutValid(d){
 const nonnegative=v=>Number.isSafeInteger(v)&&v>=0;
 return d?.sandbox===true&&d.synthetic===true&&d.currency==='EUR'&&['available_cents','pending_cents','paid_cents'].every(k=>nonnegative(d[k]))&&Array.isArray(d.rows)&&d.rows.length<=50&&d.rows.every(r=>typeof r.request_id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(r.request_id)&&Number.isSafeInteger(r.amount_cents)&&r.amount_cents>=1&&r.amount_cents<=1000&&['pending','succeeded','failed'].includes(r.status));
}
function sandboxPayoutSummary(s){
 const d=s.payout,f=sandboxPayoutForm(s);
 if(!d)return '';
 const disabled=f.busy||s.loading?' disabled':'',days=d.auto_days_remaining;
 const dayText=Number.isSafeInteger(days)&&days>=0?(days===0?'Šodien (gaida apstrādi)':days===1?'Pēc 1 dienas':'Pēc '+days+' dienām'):'Grafiks nav pieejams';
 const due=d.available_cents>0?dayText:'Nav izmaksājama atlikuma';
 let h='<section class="seller-income-test" aria-label="Testa izmaksu grafiks"><div class="seller-income-stat seller-income-primary"><small>Pieejamais izmaksu testa atlikums</small><strong style="font-size:clamp(24px,6vw,32px)">'+esc(sandboxWalletMoney(d.available_cents))+'</strong></div><div class="admin-status-line"><span><b>Automātiskā izmaksa</b><small>'+esc(due)+'</small></span><strong>'+esc(sandboxWalletMoney(d.available_cents))+'</strong></div>';
 if(d.pending_cents>0)h+='<small>Gaida izmaksu: '+esc(sandboxWalletMoney(d.pending_cents))+'</small>';
 if(d.available_cents>0)h+='<button type="button" class="wide" onclick="sandboxPayoutOpenManual()"'+disabled+'>Izmaksāt ātrāk · tests</button>';
 else if(!s.data?.events.length)h+='<button type="button" onclick="sandboxWalletLoad(true)"'+disabled+'>Izveidot testa piemēru</button>';
 return h+'<small>Atsevišķs Sandbox atlikums. Reāla nauda netiek izmaksāta.</small></section>';
}
function sandboxPayoutOpenManual(){
 const s=sandboxWalletState;
 if(!cloudUser||s?.uid!==cloudUser.id||!s.open||!s.payout||s.payout.available_cents<=0)return;
 const f=sandboxPayoutForm(s);if(f.busy)return;f.open=true;f.amount=(s.payout.available_cents/100).toFixed(2).replace('.',',');sandboxWalletPaint();
 const field=$('sandboxPayoutAmount');if(field){field.focus();field.scrollIntoView?.({block:'nearest',behavior:'smooth'})}
}
function sandboxPayoutHTML(s){
 const f=sandboxPayoutForm(s),d=s.payout,disabled=f.busy||s.loading?' disabled':'',line=(label,c)=>'<div class="admin-status-line"><span>'+esc(label)+'</span><strong>'+esc(sandboxWalletMoney(c))+'</strong></div>';
 let h='<details class="seller-history-fold" '+(f.open?'open':'')+' ontoggle="sandboxPayoutSetOpen(this.open)"><summary>Izmaksu simulācija</summary><small>Izmanto tikai atsevišķā testa piemēra atlikumu. Bankas konts un Stripe netiek izmantoti.</small>';
 if(!d)return h+'<small>Izmaksu testa dati nav pieejami.</small></details>';
 h+='<div class="seller-income-test">'+line('Pieejamais piemēra atlikums',d.available_cents)+line('Gaida izmaksu',d.pending_cents)+line('Veiksmīgi izmaksāts (tests)',d.paid_cents)+'</div>';
 if(f.error)h+='<small role="alert">'+esc(f.error)+'</small>';
 if(d.auto_test_allowed===true&&d.available_cents>0&&d.pending_cents===0)h+='<button type="button" onclick="sandboxPayoutAction(null,\'auto_test\')"'+disabled+'>Simulēt 80. dienu (administrators)</button>';
 if(d.pending_cents>0)h+='<small>Vispirms pabeidz gaidošo testa izmaksu.</small>';else if(d.available_cents>0)h+='<form onsubmit="sandboxPayoutAction(event,\'start\')"><label for="sandboxPayoutAmount">Izmaksājamā summa (€)</label><input id="sandboxPayoutAmount" type="text" inputmode="decimal" maxlength="5" value="'+esc(f.amount)+'" oninput="sandboxPayoutSetAmount(this.value)"'+disabled+' required><button type="submit"'+disabled+'>'+(f.busy?'Apstrādā…':'Pieprasīt testa izmaksu')+'</button></form>';
 else if(!s.data?.events.length)h+='<small>Vispirms izveido atsevišķo testa piemēru augstāk.</small>';
 else h+='<small>Nav pieejama testa atlikuma.</small>';
 const pending=d.rows.filter(r=>r.status==='pending'),resolved=d.rows.filter(r=>r.status!=='pending');
 if(pending.length)h+='<b>Gaidošās testa izmaksas</b>'+pending.map(r=>'<div class="seller-income-test">'+line(r.source==='automatic'||r.source==='automatic_test'?'Automātiskā izmaksa · gaida apstrādi':'Gaida apstrādi',r.amount_cents)+'<button type="button" onclick="sandboxPayoutAction(null,\'succeeded\',\''+esc(r.request_id)+'\')"'+disabled+'>Simulēt veiksmīgu izmaksu</button><button type="button" onclick="sandboxPayoutAction(null,\'failed\',\''+esc(r.request_id)+'\')"'+disabled+'>Simulēt neveiksmīgu izmaksu</button></div>').join('');
 h+='<details class="seller-history-fold"><summary>Izmaksu vēsture · '+resolved.length+'</summary>'+(resolved.length?'<div class="seller-income-products">'+resolved.map(r=>'<div><span><b>'+esc((r.source==='automatic'||r.source==='automatic_test'?'Automātiski · ':'')+(r.status==='succeeded'?'Izmaksāts (tests)':'Neizdevās · summa atgriezta'))+'</b><small>'+esc(cloudAdminDate(r.resolved_at))+'</small></span><strong>'+esc(sandboxWalletMoney(r.amount_cents))+'</strong></div>').join('')+'</div>':'<small>Nav pabeigtu testa izmaksu.</small>')+'</details>';
 return h+'</details>';
}
function sandboxPayoutSetOpen(open){const s=sandboxWalletState;if(s?.uid===cloudUser?.id&&s.payoutForm)s.payoutForm.open=open===true}
function sandboxPayoutSetAmount(value){const s=sandboxWalletState;if(s?.uid!==cloudUser?.id||!s.payoutForm||s.payoutForm.busy)return;const f=s.payoutForm;f.amount=String(value).slice(0,5);f.error=''}
async function sandboxPayoutAction(event,action,id=null){
 event?.preventDefault();
 const s=sandboxWalletState;if(!cloudUser||!termsAccepted()||!stripeSandboxAllowed||s?.uid!==cloudUser.id||!s.open||s.loading||!s.payout)return;
 const f=sandboxPayoutForm(s);if(f.busy)return;f.open=true;f.error='';
 let amount=null;
 if(action==='start'){
  if(s.payout.pending_cents>0){f.error='Jau ir gaidoša testa izmaksa.';sandboxWalletPaint();return}
  const field=event?.currentTarget?.querySelector('#sandboxPayoutAmount');if(field)f.amount=String(field.value);
  amount=sandboxSplitPrice(f.amount);
  if(amount===null||amount>1000||amount>s.payout.available_cents){f.error='Ievadi summu, kas nepārsniedz pieejamo testa atlikumu.';sandboxWalletPaint();return}
  if(!f.requestId||f.requestAmount!==amount){if(!globalThis.crypto?.randomUUID){f.error='Neizdevās izveidot testa pieprasījumu.';sandboxWalletPaint();return}f.requestId=crypto.randomUUID();f.requestAmount=amount}
  id=f.requestId;
 }else if(action==='auto_test'){if(s.payout.auto_test_allowed!==true||s.payout.available_cents<=0||s.payout.pending_cents>0)return;id=null}
 else if(!['succeeded','failed'].includes(action)||!s.payout.rows.some(r=>r.request_id===id&&r.status==='pending'))return;
 const still=()=>sandboxWalletState===s&&cloudUser?.id===s.uid&&stripeSandboxAllowed;
 if(s.split){s.split.seq++;s.split.quote=null;s.split.error='';s.split.busy=false}
 f.busy=true;sandboxWalletPaint();
 try{
  const {data:d,error}=await cloudClient.rpc('klaukur_wallet_payout_simulation',{p_action:action,p_amount_cents:amount,p_request_id:id});
  if(!still())return;if(error||!sandboxPayoutValid(d))throw error||Error('payout');
  s.payout=d;if(s.data)s.data={...s.data,available_cents:d.available_cents};
  if(action==='start'){f.requestId=null;f.requestAmount=null;f.amount=''}
 }catch(e){if(still()){if(e?.code==='55000'){f.error='Jau ir gaidoša testa izmaksa. Pārbaudi tās statusu.';try{const {data:current,error:readError}=await cloudClient.rpc('klaukur_wallet_payout_simulation',{p_action:'read',p_amount_cents:null,p_request_id:null});if(still()&&!readError&&sandboxPayoutValid(current)){s.payout=current;if(s.data)s.data={...s.data,available_cents:current.available_cents}}}catch(_){}}else f.error='Testa izmaksa neizdevās vai tās statuss vēl nav zināms. Atjauno datus un pārbaudi gaidošās izmaksas.'}}
 finally{if(still()){f.busy=false;sandboxWalletPaint()}}
}
function sandboxWalletPaint(){const el=$('sandboxWalletEntry');if(el)el.innerHTML=sandboxWalletHTML()}
function sandboxWalletEnsure(refresh=false){
 if(!cloudUser||!termsAccepted()||!stripeSandboxAllowed||!$('sandboxWalletEntry'))return;
 if(sandboxWalletState?.uid!==cloudUser.id)sandboxWalletState={uid:cloudUser.id,open:false,loading:false,error:false,data:null,projection:null,projectionError:false,payout:null};
 const s=sandboxWalletState;if(!s.loading&&(refresh||!s.data&&!s.error||!s.projection&&!s.projectionError))return sandboxWalletLoad(false);
}
function sandboxWalletToggle(){
 if(!cloudUser||!termsAccepted()||!stripeSandboxAllowed)return;
 if(sandboxWalletState?.uid!==cloudUser.id)sandboxWalletState={uid:cloudUser.id,open:false,loading:false,error:false,data:null,projection:null,projectionError:false,payout:null};
 const s=sandboxWalletState;s.open=!s.open;sandboxWalletPaint();if(s.open&&!s.loading&&(!s.data||!s.projection))sandboxWalletLoad(false);
}
async function sandboxWalletLoad(create=false){
 const s=sandboxWalletState;if(!cloudUser||!termsAccepted()||!stripeSandboxAllowed||!s||s.uid!==cloudUser.id||s.loading||s.payoutForm?.busy)return;
 if(create&&(!s.open||!s.data||s.data.events.length))return;
 const still=()=>sandboxWalletState===s&&cloudUser?.id===s.uid&&stripeSandboxAllowed;
 if(s.split){s.split.seq++;s.split.quote=null;s.split.error='';s.split.busy=false}
 s.loading=true;s.error=false;s.projectionError=false;sandboxWalletPaint();
 const nonnegative=v=>Number.isSafeInteger(v)&&v>=0;
 try{
  const [demo,projection]=await Promise.allSettled([cloudClient.rpc('klaukur_wallet_sandbox',{p_create_example:create===true}),cloudClient.rpc('klaukur_wallet_transaction_projection')]);
  if(!still())return;
  const d=demo.status==='fulfilled'?demo.value?.data:null;
  if(demo.status!=='fulfilled'||demo.value?.error||d?.sandbox!==true||d?.synthetic!==true||d.currency!=='EUR'||!nonnegative(d.available_cents)||!nonnegative(d.pending_cents)||!Array.isArray(d.events)||d.events.length>5||d.events.some(e=>!Number.isSafeInteger(e.pending_delta_cents)||!Number.isSafeInteger(e.available_delta_cents)||!['pending','released','cancelled'].includes(e.event_type))){s.error=true;s.data=null}else s.data=d;
  const p=projection.status==='fulfilled'?projection.value?.data:null,t=p?.summary;
  if(projection.status!=='fulfilled'||projection.value?.error||p?.sandbox!==true||p?.projection!==true||p.currency!=='EUR'||!t||!['total','available_cents','known_pending_cents','pending_unknown','review_count'].every(k=>nonnegative(t[k]))||!Array.isArray(p.rows)||p.rows.length>30||p.rows.some(r=>!['completed','pending','authorized','review','refunded','cancelled','waiting_payment'].includes(r.wallet_status)||!['captured_cents','refunded_cents','fee_cents','pending_cents','available_cents'].every(k=>r[k]===null||nonnegative(r[k])))){s.projectionError=true;s.projection=null}else s.projection=p;
  try{const {data:pd,error:pe}=await cloudClient.rpc('klaukur_wallet_payout_simulation',{p_action:'read'});if(!still())return;if(pe||!sandboxPayoutValid(pd))throw pe||Error('payout');s.payout=pd;if(s.data)s.data={...s.data,available_cents:pd.available_cents}}catch(e){if(still())s.payout=null}
 }catch(e){if(still()){s.error=true;s.data=null;s.projectionError=true;s.projection=null;s.payout=null}}
 finally{if(still()){s.loading=false;sandboxWalletPaint()}}
}
function stripeSandboxEntryHTML(){return cloudUser&&termsAccepted()&&stripeSandboxAllowed?(stripeSandboxSellerAllowed?'<button type="button" onclick="location.href=\'./stripe-onboarding.html\'"><span>💳 Testa pārdevēja konts</span><span aria-hidden="true">›</span></button>':'')+'<button type="button" class="stripe-wallet-entry" onclick="location.href=\'./stripe-wallet.html\'"><span>💳 Pievienot testa pircēja bankas karti</span><span aria-hidden="true">›</span></button>':''}
function walletWelcomeAlreadySeen(uid){
 if(walletWelcomeSeen.has(uid))return true;
 try{return localStorage.getItem('laukur-wallet-welcome-'+uid)==='1'}catch(e){return false}
}
function walletWelcomeRemember(uid){
 if(!uid)return;walletWelcomeSeen.add(uid);try{localStorage.setItem('laukur-wallet-welcome-'+uid,'1')}catch(e){}
}
function walletWelcomeDecline(){
 walletWelcomeRemember(walletWelcomeOpenUid);walletWelcomeOpenUid=null;const dialog=$('walletWelcome');if(dialog?.open)dialog.close();
}
function walletWelcomeAccept(){
 if(!cloudUser||cloudUser.id!==walletWelcomeOpenUid||!termsAccepted()||!stripeSandboxAllowed)return;
 walletWelcomeDecline();location.href='./stripe-wallet.html?from=welcome';
}
$('walletWelcome').addEventListener('cancel',()=>walletWelcomeDecline());
async function walletWelcomeMaybe(){
 const uid=walletWelcomePendingUid,v=stripeSandboxVersion;
 if(!uid||cloudUser?.id!==uid||!termsAccepted()||!stripeSandboxAllowed||walletWelcomeAlreadySeen(uid))return;
 walletWelcomePendingUid=null;
 try{
  const {data,error}=await cloudClient.functions.invoke('stripe-buyer',{body:{action:'list'}});
  if(error||!/^pk_test_/.test(data?.publishableKey||'')||!Array.isArray(data?.cards)||data.cards.length!==0)return;
  if(cloudUser?.id!==uid||v!==stripeSandboxVersion||!termsAccepted()||!stripeSandboxAllowed||walletWelcomeAlreadySeen(uid)||document.querySelector('dialog[open]'))return;
  const dialog=$('walletWelcome');if(!dialog?.showModal)return;
  walletWelcomeOpenUid=uid;laukurShowModal(dialog);
 }catch(e){}
}
async function stripeCheckSandboxAccess(){
 if(!cloudUser||!cloudClient||!termsAccepted()||stripeSandboxChecking)return;
 const uid=cloudUser.id,v=stripeSandboxVersion;stripeSandboxChecking=true;
 try{const {data,error}=await cloudClient.rpc('laukur_enroll_google_buyer_test');if(cloudUser?.id===uid&&v===stripeSandboxVersion){stripeSandboxAllowed=!error&&data?.buyer===true;stripeSandboxSellerAllowed=!error&&data?.seller===true}}
 catch(e){if(cloudUser?.id===uid&&v===stripeSandboxVersion){stripeSandboxAllowed=false;stripeSandboxSellerAllowed=false}}
 finally{if(cloudUser?.id===uid&&v===stripeSandboxVersion){stripeSandboxChecking=false;const el=$('stripeSandboxEntry');if(el)el.innerHTML=stripeSandboxEntryHTML();sandboxWalletPaint();sandboxWalletEnsure(true);if(page===2)cloudPaintOrders();walletWelcomeMaybe()}}
}
let cloudAdminAllowed=false,cloudAdminAccessLoading=false,cloudAdminVersion=0,cloudAdminRequest=0,cloudAdminSection='overview',cloudAdminSearch='',cloudAdminFilter='all',cloudAdminOffset=0,cloudAdminData=null,cloudAdminLoading=false,cloudAdminError='';
let cloudAdminProblemPerson=null,cloudAdminProblemReturn=null,cloudAdminProblemOpen=new Set(),cloudAdminRefundActions=new Map();
let pulseAdminDraft={id:null,kind:'fact',title:'',body:''},pulseAdminBusy=false,pulseAdminMessage='';
function pulseAdminReset(){pulseAdminDraft={id:null,kind:'fact',title:'',body:''};pulseAdminBusy=false;pulseAdminMessage=''}
async function pulseAdminLoad(){const {data,error,count}=await cloudClient.from('laukur_pulse_posts').select('id,kind,title,body,status,created_at,published_at,updated_at',{count:'exact'}).order('created_at',{ascending:false}).order('id',{ascending:false}).range(cloudAdminOffset,cloudAdminOffset+29);return {data:{rows:data||[],total:count||0},error}}
function pulseAdminSet(field,value){if(!pulseAdminBusy&&['kind','title','body'].includes(field))pulseAdminDraft[field]=value}
function pulseAdminEdit(id){if(pulseAdminBusy||!cloudAdminAllowed)return;const r=cloudAdminData?.rows?.find(x=>x.id===id&&x.status==='draft');if(!r)return;pulseAdminDraft={id:r.id,kind:r.kind,title:r.title,body:r.body,updated_at:r.updated_at};pulseAdminMessage='';render();$('pulseAdminTitle')?.focus()}
function pulseAdminNew(){if(pulseAdminBusy)return;pulseAdminReset();render()}
async function pulseAdminSave(e){
 e.preventDefault();if(pulseAdminBusy||!cloudAdminAllowed||!cloudUser)return;
 const uid=cloudUser.id,v=cloudAdminVersion,still=()=>cloudUser?.id===uid&&cloudAdminVersion===v;
 const d={kind:pulseAdminDraft.kind,title:pulseAdminDraft.title.trim(),body:pulseAdminDraft.body.trim()},id=pulseAdminDraft.id;
 if(!Object.hasOwn(brandPulseKinds,d.kind)||!d.title||!d.body||d.title.length>100||d.body.length>1000)return;
 pulseAdminBusy=true;pulseAdminMessage='';render();
 try{const q=id?cloudClient.from('laukur_pulse_posts').update(d).eq('id',id).eq('status','draft').eq('updated_at',pulseAdminDraft.updated_at):cloudClient.from('laukur_pulse_posts').insert(d);const {data,error}=await q.select('id').maybeSingle();if(!still())return;if(error||!data)throw error||new Error();pulseAdminDraft={id:null,kind:'fact',title:'',body:''};pulseAdminMessage='Melnraksts saglabāts.';if(cloudAdminSection==='pulse'){cloudAdminOffset=0;await cloudAdminLoad(true)}}
 catch{if(still())pulseAdminMessage='Neizdevās saglabāt melnrakstu. Ja ieraksts mainīts citur, atsvaidzini sarakstu un atver to no jauna.'}
 finally{if(still()){pulseAdminBusy=false;if(page===5&&cloudAdminSection==='pulse')render()}}
}
async function pulseAdminTransition(id,action,button){
 if(pulseAdminBusy||!cloudAdminAllowed||!cloudUser)return;
 const row=cloudAdminData?.rows?.find(x=>x.id===id),publish=action==='published';if(!row||!['published','archived'].includes(action)||(publish?row.status!=='draft':row.status==='archived'))return;
 const uid=cloudUser.id,v=cloudAdminVersion,still=()=>cloudUser?.id===uid&&cloudAdminVersion===v;
 pulseAdminBusy=true;
 try{
  const ok=await laukurConfirm(publish?'Publicēt “'+row.title+'” visiem lietotājiem? Pārliecinies, ka saturs nesatur privātus datus.':'Arhivēt “'+row.title+'”? Tas vairs netiks rādīts lietotājiem.',{title:publish?'Publicēt KlauKur pulsu':'Arhivēt pulsu',confirmLabel:publish?'Publicēt':'Arhivēt',anchor:panelMotionButtonRect(button)});
  if(!ok||!still()||!cloudAdminAllowed)return;
  const {data,error}=await cloudClient.from('laukur_pulse_posts').update({status:action}).eq('id',id).eq('status',row.status).eq('updated_at',row.updated_at).select('id').maybeSingle();if(!still())return;if(error||!data)throw error||new Error();
  if(pulseAdminDraft.id===id)pulseAdminDraft={id:null,kind:'fact',title:'',body:''};pulseAdminMessage=publish?'Pulss publicēts.':'Pulss arhivēts.';void brandPulseLoad(true);if(cloudAdminSection==='pulse')await cloudAdminLoad(true);
 }catch{if(still())pulseAdminMessage='Neizdevās mainīt statusu. Atsvaidzini sarakstu un mēģini vēlreiz.'}
 finally{if(still()){pulseAdminBusy=false;if(page===5&&cloudAdminSection==='pulse')render()}}
}
function pulseAdminPage(data){
 const d=pulseAdminDraft,disabled=pulseAdminBusy?' disabled':'',rows=data.rows||[],total=Number(data.total)||0;
 let html='<article class="admin-row pulse-admin-form"><strong>'+(d.id?'Labot melnrakstu':'Jauna atziņa')+'</strong><p class="admin-note">Publicē tikai pārbaudītus faktus un apkopotu statistiku, kas neatklāj atsevišķu lietotāju privātos datus.</p><form onsubmit="pulseAdminSave(event)"><label for="pulseAdminKind">Veids</label><select id="pulseAdminKind" onchange="pulseAdminSet(\'kind\',this.value)"'+disabled+'>'+Object.entries(brandPulseKinds).map(([v,l])=>'<option value="'+v+'" '+(d.kind===v?'selected':'')+'>'+l+'</option>').join('')+'</select><label for="pulseAdminTitle">Virsraksts</label><input id="pulseAdminTitle" required maxlength="100" value="'+esc(d.title)+'" oninput="pulseAdminSet(\'title\',this.value)"'+disabled+'><label for="pulseAdminBody">Saturs</label><textarea id="pulseAdminBody" required maxlength="1000" rows="5" oninput="pulseAdminSet(\'body\',this.value)"'+disabled+'>'+esc(d.body)+'</textarea><div class="pulse-admin-actions"><button type="submit" class="admin-secondary"'+disabled+'>Saglabāt melnrakstu</button>'+(d.id?'<button type="button" class="admin-secondary" onclick="pulseAdminNew()"'+disabled+'>Atcelt labošanu</button>':'')+'</div></form>'+(pulseAdminMessage?'<p role="status">'+esc(pulseAdminMessage)+'</p>':'')+'</article><div class="admin-list-head"><strong>Saturs un vēsture</strong><small>Kopā: '+esc(total)+'</small></div>';
 html+=rows.length?rows.map(r=>'<article class="admin-row"><div class="admin-row-top"><strong>'+esc(r.title)+'</strong>'+cloudAdminPill(({draft:'Melnraksts',published:'Publicēts',archived:'Arhivēts'})[r.status]||r.status,r.status==='published'?'good':'')+'</div><small>'+esc(brandPulseKinds[r.kind]||'Atziņa')+' · '+esc(cloudAdminDate(r.published_at||r.created_at))+'</small><p class="pulse-admin-body">'+esc(r.body)+'</p><div class="pulse-admin-actions">'+(r.status==='draft'?'<button type="button" class="admin-secondary" onclick="pulseAdminEdit(\''+esc(r.id)+'\')"'+disabled+'>Labot</button><button type="button" class="admin-secondary" onclick="pulseAdminTransition(\''+esc(r.id)+'\',\'published\',this)"'+disabled+'>Publicēt</button>':'')+(r.status!=='archived'?'<button type="button" class="admin-secondary" onclick="pulseAdminTransition(\''+esc(r.id)+'\',\'archived\',this)"'+disabled+'>Arhivēt</button>':'')+'</div></article>').join(''):'<article class="admin-empty">Vēl nav izveidots neviens ieraksts.</article>';
 if(total>30||cloudAdminOffset>0)html+='<div class="admin-pagination"><button type="button" class="admin-secondary" onclick="cloudAdminPaginate(-1)" '+(cloudAdminOffset===0?'disabled':'')+'>‹ Iepriekš</button><small>'+esc(cloudAdminOffset+1)+'–'+esc(Math.min(cloudAdminOffset+rows.length,total))+' / '+esc(total)+'</small><button type="button" class="admin-secondary" onclick="cloudAdminPaginate(1)" '+(cloudAdminOffset+30>=total?'disabled':'')+'>Tālāk ›</button></div>';
 return html;
}

const cloudAdminTabs={overview:'Pārskats',finance:'Finanses',transactions:'Darījumi',moderation:'Moderēšana',users:'Lietotāji',products:'Produkti',reservations:'Rezervācijas',problems:'Problēmas',corrections:'Korekcijas',errors:'Sistēmas kļūdas',betaTests:'Testētāju atskaites',pulse:'KlauKur pulss'};
const cloudAdminFilters={finance:[['all','Viss laiks'],['month','Šomēnes'],['30d','30 dienas'],['7d','7 dienas']],betaTests:[['all','Visi rezultāti'],['pass','Izdevās'],['partial','Ar grūtībām'],['fail','Neizdevās'],['blocked','Nav iespējams']],errors:[['all','Visi statusi'],['new','Jaunas'],['reviewing','Izskatīšanā'],['resolved','Novērstas']],corrections:[['rejected','Noraidītās'],['all','Visas korekcijas'],['approved','Apstiprinātās'],['pending','Gaida lēmumu'],['withdrawn','Atsauktās'],['superseded','Vairs nav aktuālas']],users:[['all','Visi lietotāji'],['seller','Ar produktiem'],['buyer','Bez produktiem'],['admin','Administratori']],products:[['all','Visi produkti'],['published','Publicēti'],['inactive','Deaktivizēti'],['expired','Beidzies termiņš'],['sold_out','Izpārdoti']],reservations:[['all','Visi statusi'],['pending','Gaida apstiprinājumu'],['confirmed','Apstiprinātas'],['received','Saņemtas'],['cancelled','Atceltas'],['rejected','Noraidītas']],problems:[['active','Visi aktīvie'],['archive','Visa vēsture'],['all','Visi statusi'],['open','Jauni'],['reviewing','Izskatīšanā'],['resolved','Atrisināti'],['closed','Slēgti']]};
function resetCloudAdmin(){pulseAdminReset();cloudAdminRefundActions.clear();cloudAdminProblemOpen.clear();cloudAdminProblemPerson=null;cloudAdminProblemReturn=null;cloudAdminVersion++;cloudAdminRequest++;cloudAdminAllowed=false;cloudAdminAccessLoading=false;cloudAdminSection='overview';cloudAdminSearch='';cloudAdminFilter='all';cloudAdminOffset=0;cloudAdminData=null;cloudAdminLoading=false;cloudAdminError=''}
function cloudAdminEntryHTML(){return cloudUser&&cloudAdminAllowed?'<button type="button" onclick="cloudAdminOpen()"><span>⚙ KlauKur administrēšana</span><span aria-hidden="true">›</span></button>':''}
async function cloudCheckAdminAccess(){
 if(!cloudUser||!cloudClient||cloudAdminAccessLoading)return;
 const uid=cloudUser.id,v=cloudAdminVersion;cloudAdminAccessLoading=true;
 try{const {data,error}=await cloudClient.rpc('laukur_admin_access');if(cloudUser?.id!==uid||v!==cloudAdminVersion)return;if(error)throw error;cloudAdminAllowed=data===true}
 catch(e){if(cloudUser?.id===uid&&v===cloudAdminVersion)cloudAdminAllowed=false}
 finally{if(cloudUser?.id===uid&&v===cloudAdminVersion){cloudAdminAccessLoading=false;const el=$('cloudAdminEntry');if(el)el.innerHTML=cloudAdminEntryHTML();if(page===5&&!cloudAdminAllowed){cloudAdminData=null;cloudAdminRequest++;render()}}}
}
function cloudAdminOpen(){if(!cloudUser||!cloudAdminAllowed)return;cloudAdminProblemOpen.clear();cloudAdminProblemPerson=null;cloudAdminProblemReturn=null;cloudAdminSection='overview';cloudAdminSearch='';cloudAdminFilter='all';cloudAdminOffset=0;cloudAdminData=null;go(5);cloudAdminLoad();window.scrollTo(0,0)}
function cloudAdminSwitch(section){if(!Object.hasOwn(cloudAdminTabs,section)||!cloudAdminAllowed)return;if(section===cloudAdminSection){if(!cloudAdminLoading&&!document.querySelector('.admin-problem-form button:disabled')&&![...cloudAdminRefundActions.values()].some(a=>a.busy))cloudAdminLoad(true);return}cloudAdminProblemOpen.clear();cloudAdminProblemPerson=null;cloudAdminProblemReturn=null;cloudAdminSection=section;diagnosticAdminCategory='all';betaTestAdminTask='all';cloudAdminSearch='';cloudAdminFilter=section==='problems'?'active':section==='corrections'?'rejected':'all';cloudAdminOffset=0;cloudAdminLoad()}
function cloudAdminComplaintFilter(id,role,name){
 if(!cloudUser||!cloudAdminAllowed||!(/^[0-9a-f-]{36}$/i.test(id))||!['buyer','seller'].includes(role))return;
 if(!cloudAdminProblemReturn)cloudAdminProblemReturn={section:cloudAdminSection,search:cloudAdminSearch,filter:cloudAdminFilter,offset:cloudAdminOffset,person:cloudAdminProblemPerson};
 cloudAdminProblemPerson={id,role,name:name||''};cloudAdminSection='problems';cloudAdminSearch='';cloudAdminFilter='all';cloudAdminOffset=0;cloudAdminLoad();window.scrollTo(0,0);
}
function cloudAdminClearComplaintFilter(){cloudAdminProblemPerson=null;cloudAdminProblemReturn=null;cloudAdminSearch='';cloudAdminFilter='active';cloudAdminOffset=0;cloudAdminLoad()}
function cloudAdminComplaintBack(){
 const prev=cloudAdminProblemReturn;if(!prev){cloudAdminClearComplaintFilter();return}
 cloudAdminSection=prev.section;cloudAdminSearch=prev.search;cloudAdminFilter=prev.filter;cloudAdminOffset=prev.offset;cloudAdminProblemPerson=prev.person;cloudAdminProblemReturn=null;cloudAdminLoad();window.scrollTo(0,0);
}
function cloudAdminProblemGroup(){return ['active','open','reviewing'].includes(cloudAdminFilter)?'active':['archive','resolved','closed'].includes(cloudAdminFilter)?'archive':'all'}
function cloudAdminProblemNavigation(){
 const group=cloudAdminProblemGroup(),d=cloudAdminData,counts={active:d?.active_total,archive:d?.archive_total,all:d?.all_total};
 const person=cloudAdminProblemPerson;
 const filter=person?'<div class="admin-person-filter"><strong>'+esc((person.role==='buyer'?'Iesniegtie':'Saņemtie')+' pieteikumi · '+(person.name||'Lietotājs'))+'</strong><div class="admin-person-filter-actions"><button type="button" class="admin-secondary" onclick="cloudAdminComplaintBack()">‹ Atpakaļ</button><button type="button" class="admin-secondary" onclick="cloudAdminClearComplaintFilter()">Noņemt atlasi ×</button></div></div>':'';
 return filter+'<div class="admin-problem-tabs" aria-label="Pieteikumu grupa">'+[['active','Aktīvie'],['archive','Vēsture']].map(([key,label])=>'<button type="button" data-filter="'+key+'" aria-pressed="'+(group===key)+'" onclick="cloudAdminFilterChange(this.dataset.filter)">'+label+(counts[key]!=null?' ('+esc(counts[key])+')':'')+'</button>').join('')+'</div>';
}
function cloudAdminSubmit(e){e.preventDefault();cloudAdminSearch=String($('adminSearch')?.value||'').trim().slice(0,100);cloudAdminOffset=0;cloudAdminLoad()}
function cloudAdminFilterChange(value){if(!(cloudAdminFilters[cloudAdminSection]||[]).some(([v])=>v===value))return;cloudAdminSearch=String($('adminSearch')?.value||cloudAdminSearch).trim().slice(0,100);cloudAdminFilter=value;cloudAdminOffset=0;cloudAdminLoad()}
function cloudAdminPaginate(delta){cloudAdminOffset=Math.max(0,cloudAdminOffset+delta*30);cloudAdminLoad()}
function cloudAdminDraftFields(){return [...document.querySelectorAll('#adminSearch,.admin-problem-form select,.admin-problem-form textarea,textarea[id^="refund-reason-"]')].map(el=>({key:el.id?'id:'+el.id:'form:'+el.form?.dataset.id+':'+el.name,el})).filter(({el})=>el.tagName==='SELECT'?[...el.options].some(o=>o.selected!==o.defaultSelected):el.value!==el.defaultValue)}
function cloudAdminRestoreDrafts(drafts){const fields=[...document.querySelectorAll('#adminSearch,.admin-problem-form select,.admin-problem-form textarea,textarea[id^="refund-reason-"]')];for(const d of drafts){const el=fields.find(el=>(el.id?'id:'+el.id:'form:'+el.form?.dataset.id+':'+el.name)===d.key);if(el)el.value=d.value}}
async function cloudAdminLoad(preserve=false){
 if(!cloudUser||!cloudAdminAllowed||!cloudClient)return;
 if(cloudAdminSection==='transactions'){cloudAdminRequest++;cloudAdminLoading=false;cloudAdminData=null;cloudAdminError='';if(page===5)render();return}
 const uid=cloudUser.id,v=cloudAdminVersion,req=++cloudAdminRequest,still=()=>cloudUser?.id===uid&&v===cloudAdminVersion&&req===cloudAdminRequest;
 cloudAdminLoading=true;if(!preserve)cloudAdminData=null;cloudAdminError='';if(page===5){if(preserve){document.querySelector('.admin-tabs button[aria-pressed="true"]')?.setAttribute('aria-busy','true')}else render()}
 try{const {data,error}=await (cloudAdminSection==='moderation'?cloudClient.rpc('laukur_moderation_dashboard'):cloudAdminSection==='errors'?diagnosticAdminLoad():cloudAdminSection==='betaTests'?betaTestAdminLoad():cloudAdminSection==='finance'?financeAdminLoad():cloudAdminSection==='pulse'?pulseAdminLoad():cloudAdminSection==='problems'?cloudClient.rpc('laukur_admin_problem_reports_filtered',{p_search:cloudAdminSearch,p_offset:cloudAdminOffset,p_filter:cloudAdminFilter,p_user:cloudAdminProblemPerson?.id||null,p_role:cloudAdminProblemPerson?.role||null}):cloudClient.rpc('laukur_admin_dashboard',{p_section:cloudAdminSection,p_search:cloudAdminSearch,p_offset:cloudAdminOffset,p_filter:cloudAdminFilter}));if(!still())return;if(error)throw error;cloudAdminData=data;if(cloudAdminOffset>0&&cloudAdminOffset>=Number(data?.total||0)){cloudAdminOffset=Math.max(0,Math.floor((Number(data?.total||0)-1)/30)*30);return cloudAdminLoad()}}
 catch(e){if(still()){cloudAdminError=e?.code==='42501'?'Administratora piekļuve nav pieejama.':'Neizdevās ielādēt datus. Mēģini vēlreiz.';if(e?.code==='42501'){cloudAdminAllowed=false;cloudAdminData=null}}}
 finally{if(still()){cloudAdminLoading=false;if(page===5){const drafts=preserve?cloudAdminDraftFields().map(({key,el})=>({key,value:el.value})):[],scroll=window.scrollY;render();if(preserve){cloudAdminRestoreDrafts(drafts);window.scrollTo(0,scroll)}}}}
}
function cloudAdminDate(value){if(!value)return '—';try{return new Intl.DateTimeFormat('lv-LV',{timeZone:'Europe/Riga',dateStyle:'medium',timeStyle:'short'}).format(new Date(value))}catch(e){return '—'}}
function cloudAdminPill(label,cls=''){return '<span class="admin-pill '+cls+'">'+esc(label)+'</span>'}
function cloudAdminStatus(status){
 const labels={published:['Publicēts','good'],inactive:['Deaktivizēts',''],expired:['Termiņš beidzies','warn'],sold_out:['Izpārdots',''],pending:['Gaida apstiprinājumu','warn'],confirmed:['Apstiprināts','good'],received:['Saņemts','good'],cancelled:['Atcelts','bad'],rejected:['Noraidīts','bad']};
 const [txt,cls]=labels[status]||[status||'Nezināms',''];return cloudAdminPill(txt,cls)
}
function cloudAdminMoney(cents){return new Intl.NumberFormat('lv-LV',{style:'currency',currency:'EUR'}).format(Number(cents||0)/100)}
function cloudAdminOverview(d){
 const metrics=(items)=>'<div class="admin-metrics">'+items.map(([label,value,note])=>'<article class="admin-metric"><small>'+esc(label)+'</small><strong>'+esc(value??0)+'</strong><small>'+esc(note)+'</small></article>').join('')+'</div>';
 const lines=(items)=>items.map(([label,n])=>'<div class="admin-status-line"><span>'+esc(label)+'</span><strong>'+esc(n??0)+'</strong></div>').join('');
 const group=(title,body,note='')=>'<section class="admin-overview-group"><h3>'+esc(title)+'</h3>'+body+(note?'<p class="admin-note">'+esc(note)+'</p>':'')+'</section>';
 return group('Lietotāji',metrics([
 ['Kopā',d.users,'Reģistrēti konti'],['Jauni',d.new_users_30,'Pēdējās 30 dienās'],['Pieslēgušies',d.signed_in_30,'Pēdējās 30 dienās'],['Atkārtoti pircēji',d.repeat_buyers,'Vismaz 2 saņemtas rezervācijas']
 ]))+group('Pārdevēji un produkti',metrics([
 ['Pārdevēji',d.sellers,'Ievietojuši produktus'],['Pieejami šobrīd',d.active_sellers,'Pārdevēji ar pieejamām precēm'],['Produkti',d.products,'Visas publikācijas'],['Publicēti',d.published,'Aktīvi, ar atlikumu un derīgu termiņu'],['Pieejami produkti',d.available,'Pēc pārdevēja grafika']
 ]))+group('Darījumi',metrics([
 ['Rezervācijas',d.reservations,'Kopā'],['Jaunas rezervācijas',d.reservations_30,'Pēdējās 30 dienās'],['Saņemtas',d.received,'Pabeigtas rezervācijas'],['Pircēji',d.completed_buyers,'Vismaz viena saņemta rezervācija'],['Rezervāciju vērtība',cloudAdminMoney(d.completed_value_cents),'Saņemto rezervāciju sākotnējā summa'],['Vidējā vērtība',cloudAdminMoney(d.average_reservation_cents),'Vienas saņemtas rezervācijas vērtība']
 ])+'<article class="admin-overview-detail"><h4>Rezervāciju statusi</h4>'+lines([['Gaida apstiprinājumu',d.pending],['Apstiprinātas',d.confirmed],['Saņemtas',d.received],['Atceltas',d.cancelled],['Noraidītas',d.rejected]])+'</article>','Rezervāciju vērtība nav faktiskie maksājumi; nav atskaitītas korekcijas un atmaksas.')+
 group('Pieprasītākie produkti',Array.isArray(d.top_products)&&d.top_products.length?'<article class="admin-overview-detail">'+d.top_products.map(p=>'<div class="admin-status-line"><span>'+esc(p.name)+'<small class="admin-overview-sub">'+esc(p.received)+' saņemtas</small></span><strong>'+esc(p.requests)+'</strong></div>').join('')+'</article>':'<p class="admin-note">Pēdējās 30 dienās nav rezervāciju.</p>','Pēc rezervāciju skaita pēdējās 30 dienās (visi statusi).')+
 group('Stripe testa maksājumi',metrics([['Iekasētā testa summa',cloudAdminMoney(d.captured_test_cents),'Kopā, pirms atmaksām'],['Jāpārbauda pārskaitījumi',d.transfer_review,'Atkārtoti mēģinājumi vai pārbaude']])+'<article class="admin-overview-detail">'+lines([['Procesā',d.payment_in_progress],['Rezervētas summas',d.payment_authorized],['Iekasēti',d.payment_captured],['Atmaksāti',d.payment_refunded],['Neizdevās',d.payment_failed],['Beidzies termiņš',d.payment_expired],['Atcelti',d.payment_cancelled]])+'</article>','Tikai Sandbox dati; īsta nauda netiek izmantota.')+laukurPerfAdmin();
}
function cloudAdminRatingText(stats){
 return stats?.rating==null||!Number(stats.review_count)?'Nav vērtējumu':'★ '+Number(stats.rating).toLocaleString('lv-LV',{minimumFractionDigits:1,maximumFractionDigits:1})+' ('+Number(stats.review_count)+')';
}
function cloudAdminComplaintDot(stats){
 if(stats?.complaint_recent==null)return '';
 const n=Math.max(0,Number(stats.complaint_recent)||0),cls=n===0?'zero':n<=2?'two':'many',label='Pieteikumi pēdējās 30 dienās: '+n;
 return '<span class="admin-complaint-dot '+cls+'" role="img" aria-label="'+esc(label)+'" title="'+esc(label)+'"></span>';
}
function cloudAdminComplaintLegend(){
 return '<div class="admin-complaint-legend" aria-label="Pieteikumu skaits pēdējās 30 dienās">30 dienās: '+[['zero','0'],['two','1–2'],['many','3+']].map(([cls,label])=>'<span><i class="admin-complaint-dot '+cls+'" aria-hidden="true"></i>'+label+'</span>').join('')+'</div>';
}
function cloudAdminProblemPersonSummary(label,name,stats){
 return '<div class="admin-problem-person"><small>'+esc(label)+'</small><strong>'+esc(name||'—')+'</strong><span class="admin-person-rating">'+esc(cloudAdminRatingText(stats))+cloudAdminComplaintDot(stats)+'</span></div>';
}
function cloudAdminToggleProblem(el){if(!el.isConnected)return;if(el.open)cloudAdminProblemOpen.add(el.dataset.id);else cloudAdminProblemOpen.delete(el.dataset.id)}
function cloudAdminParticipant(label,name,stats,filterName=name,detailsOnly=false){
 const title=label+(name?': '+name:'');
 if(!stats)return '<p>'+esc(title)+'</p>';
 const rating=cloudAdminRatingText(stats);
 const n=Number(stats.complaint_count??0),rate=stats.complaint_rate==null?'—':Number(stats.complaint_rate).toLocaleString('lv-LV',{maximumFractionDigits:1})+'%';
 const rateDetails=Number(stats.completed)>0?esc(stats.complaint_completed??0)+' no '+esc(stats.completed)+' ('+esc(rate)+')':'Nav pabeigtu darījumu';
 const complaintTitle=(label==='Pircējs'?'Iesniegti pieteikumi':'Saņemti pieteikumi')+': '+n,role=label==='Pircējs'?'buyer':'seller';
 const complaintLink=stats.participant_id?'<button type="button" class="admin-complaint-link" data-user="'+esc(stats.participant_id)+'" data-role="'+role+'" data-name="'+esc(filterName||'')+'" onclick="cloudAdminComplaintFilter(this.dataset.user,this.dataset.role,this.dataset.name)"><span>'+esc(complaintTitle)+'</span><span aria-hidden="true">›</span></button>':'<b>'+esc(complaintTitle)+'</b>';
 const complaints=stats.complaint_count==null?'':'<div class="admin-complaint-stats">'+complaintLink+'<div class="admin-complaint-details"><span class="admin-complaint-rate">'+rateDetails+'</span><span>Mēnesī: '+esc(stats.complaint_recent??0)+'</span><span>Atrisināti: '+esc(stats.complaint_resolved??0)+'</span><span>Slēgti: '+esc(stats.complaint_closed??0)+'</span></div></div>';
 return '<div class="admin-participant"><strong>'+esc(title)+'</strong><div class="admin-person-stats"><span>Pabeigti: '+esc(stats.completed??0)+' · Rezervācijas: '+esc(stats.total??0)+'</span>'+(detailsOnly?'':'<span class="admin-person-rating">'+esc(rating)+cloudAdminComplaintDot(stats)+'</span>')+'</div>'+complaints+'</div>';
}
function cloudAdminRefundHTML(r){
 const f=r.refund;if(!f||!Number.isSafeInteger(Number(f.amount_cents)))return '';
 const amount=Number(f.amount_cents),st=f.status,rev=f.reversal_status,a=cloudAdminRefundActions.get(r.id),busy=a?.busy?'disabled':'';
 const labels={requested:'Atmaksa apstiprināta, gaida Stripe',pending:'Atmaksa tiek apstrādāta',requires_action:'Atmaksai nepieciešama papildu darbība',succeeded:'Testa atmaksa veikta',failed:'Atmaksa neizdevās',canceled:'Atmaksa atcelta'};
 let h='<div class="problem-summary admin-refund-panel"><b>Stripe testa atmaksa · '+esc(cloudAdminMoney(amount))+'</b><p>Īsta nauda netiek izmantota.</p>';
 if(st)h+='<p><strong>'+esc(labels[st]||st)+'</strong></p>';
 if(st==='succeeded')h+='<p>'+esc(rev==='reversed'?'Pārdevēja testa pārskaitījums atgriezts.':rev==='retry'?'Pārdevēja pārskaitījuma atgriešana gaida atkārtotu pārbaudi.':'Gaida pārdevēja pārskaitījuma atgriešanu.')+'</p>';
 if(a?.message)h+='<p role="status">'+esc(a.message)+'</p>';
 const active=['open','reviewing'].includes(r.status);
 if(!st&&f.eligible&&!active)h+='<small>Atmaksu var apstiprināt pēc pieteikuma atkārtotas atvēršanas.</small>';
 if(!st&&!f.eligible)h+='<small>Atmaksa nav pieejama: nav pabeigta testa maksājuma un pārskaitījuma.</small>';
 const action=(!st&&f.eligible&&active||st==='requested')?'approve':st&&!f.seller_reason?'notify':st&&!(st==='succeeded'&&rev==='reversed')&&!['failed','canceled'].includes(st)?'refresh':'';
 if(f.seller_reason)h+='<p><b>Pamatojums pārdevējam:</b> '+esc(f.seller_reason)+'</p>';
 else if(['approve','notify'].includes(action))h+='<label for="refund-reason-'+esc(r.id)+'"><b>Pamatojums pārdevējam (obligāts)</b></label><textarea id="refund-reason-'+esc(r.id)+'" rows="3" maxlength="1000" placeholder="Konkrēti izklāsti situāciju un atmaksas lēmuma iemeslu">'+esc(a?.reason||'')+'</textarea><small>Šo tekstu pārdevējs saņems paziņojumā pēc veiksmīgas atmaksas.</small>';
 if(action)h+='<button type="button" class="wide" data-report="'+esc(r.id)+'" data-amount="'+esc(amount)+'" data-action="'+action+'" onclick="cloudAdminRefund(this)" '+busy+'>'+ (a?.busy?'Apstrādā…':action==='approve'?(st?'Atkārtot testa atmaksu':'Apstiprināt pilnu testa atmaksu') :action==='notify'?'Saglabāt pamatojumu un informēt pārdevēju':'Atjaunot atmaksas statusu')+'</button>';
 if(st==='failed'||st==='canceled')h+='<small>Jāpārbauda Stripe Sandbox. Automātisks atkārtots maksājums netiks veikts.</small>';
 return h+'</div>';
}
async function cloudAdminRefund(button){
 if(!cloudUser||!cloudAdminAllowed||cloudAdminSection!=='problems'||!connectionWriteAllowed())return;
 const id=button.dataset.report,action=button.dataset.action,amount=Number(button.dataset.amount),uid=cloudUser.id,v=cloudAdminVersion,still=()=>cloudUser?.id===uid&&v===cloudAdminVersion;
 const row=cloudAdminData?.rows?.find(r=>r.id===id);if(!row||row.refund?.amount_cents!==amount||cloudAdminRefundActions.get(id)?.busy)return;
 const reasonField=$('refund-reason-'+id),reason=reasonField?String(reasonField.value).trim():null;
 if(reasonField&&(reason.length<10||reason.length>1000)){reasonField.setCustomValidity('Ievadi konkrētu pamatojumu (10–1000 rakstzīmes).');reasonField.reportValidity();reasonField.setCustomValidity('');return}
 if(action==='notify'&&!await laukurConfirm('Saglabāt šo pamatojumu? Pēc veiksmīgas testa atmaksas tas tiks nosūtīts pārdevējam.',{title:'Saglabāt pamatojumu',confirmLabel:'Saglabāt',anchor:panelMotionButtonRect(button)}))return;
 if(action==='approve'&&!await laukurConfirm('Apstiprināt pilnu Stripe TESTA atmaksu '+cloudAdminMoney(amount)+'? Šī darbība nav pieteikuma statusa maiņa.',{title:'Testa atmaksa',confirmLabel:'Apstiprināt atmaksu',anchor:panelMotionButtonRect(button)}))return;
 if(!still()||!cloudAdminAllowed||cloudAdminSection!=='problems'||cloudAdminRefundActions.get(id)?.busy||cloudAdminData?.rows?.find(r=>r.id===id)!==row||!connectionWriteAllowed())return;
 cloudAdminRefundActions.set(id,{busy:true,message:action==='notify'?'Saglabā pamatojumu…':'Pārbauda Stripe Sandbox…',reason});cloudAdminProblemOpen.add(id);if(page===5)render();
 try{
  const {data,error}=await cloudClient.functions.invoke('stripe-admin-refund',{body:{action,reportId:id,expectedAmountCents:amount,confirmed:action==='approve',sellerReason:reason}});
  if(!still())return;
  if(error){let message='Atmaksa neizdevās.';try{const e=await error.context?.json();if(typeof e?.error==='string')message=e.error}catch(e){}throw Error(message)}
  if(data?.testMode!==true)throw Error('Nederīga testa atmaksas atbilde.');
  const msg=data.notified?'Pamatojums saglabāts. Paziņojums būs pieejams pārdevējam pēc veiksmīgas atmaksas.':data.status==='succeeded'?(data.reversalStatus==='reversed'?'Testa atmaksa un pārskaitījuma atgriešana pabeigta.':'Atmaksa veikta, pārskaitījuma atgriešana vēl jāpārbauda.'):'Atmaksas statuss atjaunots. Ja nepieciešams, pārbaudi vēlreiz.';
  cloudAdminRefundActions.set(id,{message:msg});
 }catch(e){if(still()){connectionRequireSync(connectionTransportError(e));cloudAdminRefundActions.set(id,{message:String(e?.message||'Atmaksa neizdevās.').slice(0,250),reason})}}
 finally{if(still()){if(cloudAdminRefundActions.get(id)?.busy)cloudAdminRefundActions.delete(id);if(cloudAdminSection==='problems')await cloudAdminLoad()}}
}
function cloudAdminCorrectionHistory(r){
 const f=r.refund,rows=Array.isArray(f?.correction_history)?f.correction_history:[];if(!rows.length)return '';
 const labels={proposed:'Pircējs ierosināja',approved:'Pārdevējs apstiprināja',rejected:'Pārdevējs noraidīja',withdrawn:'Pircējs atsauca'};
 return '<div class="problem-summary"><b>Darījuma summas korekciju vēsture</b><p>Sākotnēji rezervēts: '+esc(cloudAdminMoney(f.original_amount_cents))+' · Galīgā summa: '+esc(cloudAdminMoney(f.amount_cents))+'</p>'+rows.map(n=>'<p><b>'+esc(labels[n.kind]||n.kind)+' · '+esc(cloudAdminMoney(n.amount_cents))+'</b><small>'+esc(cloudAdminDate(n.created_at))+'</small><small>Iemesls: '+esc(correctionReasonText(n.reason,n.note)||'Nav norādīts')+'</small></p>').join('')+'</div>';
}
function cloudAdminProblemRow(r){
 const controls=Object.entries(cloudProblemLabels).map(([v,label])=>'<option value="'+esc(v)+'" '+(r.status===v?'selected':'')+'>'+esc(label)+'</option>').join('');
 const total=cloudAdminMoney(Number(r.quantity)*Number(r.price_cents)),status=cloudAdminPill(cloudProblemLabels[r.status]||r.status,r.status==='resolved'?'good':r.status==='open'?'warn':'');
 return '<article class="admin-row admin-problem-card"><details data-id="'+esc(r.id)+'" '+(cloudAdminProblemOpen.has(r.id)?'open':'')+' ontoggle="cloudAdminToggleProblem(this)"><summary><div class="admin-row-top"><strong>'+esc(r.product_name||'Darījums')+' · '+esc(total)+'</strong>'+status+'</div><small>'+esc(cloudAdminDate(r.created_at))+'</small><div class="admin-problem-people">'+cloudAdminProblemPersonSummary('Pircējs',r.buyer_name,r.buyer_stats)+cloudAdminProblemPersonSummary('Pārdevējs',r.seller_name,r.seller_stats)+'</div><p class="admin-problem-preview">'+esc(r.description)+'</p><div class="admin-problem-expand"><span class="admin-problem-expand-label">Izvērst pieteikumu</span><span class="admin-problem-collapse-label">Sakļaut pieteikumu</span><span class="admin-problem-chevron" aria-hidden="true">⌄</span></div></summary><div class="admin-problem-full"><p><b>Pieteikums:</b></p><p class="admin-problem-description">'+esc(r.description)+'</p><p>'+esc(r.quantity)+' '+esc(r.unit)+' · '+esc(total)+'</p><small>'+ (r.contact_attempted?'Pircējs norāda, ka mēģinājis sazināties ar pārdevēju.':'Saziņas mēģinājums nav norādīts.')+'</small>'+transactionNumberHTML(r.transaction_number)+financeHistoryLink(r.transaction_number)+cloudAdminParticipant('Pircējs',r.buyer_name||'—',r.buyer_stats,r.buyer_name,true)+cloudAdminParticipant('Pārdevējs',r.seller_name||'—',r.seller_stats,r.seller_name,true) +cloudAdminCorrectionHistory(r)+'<button type="button" class="admin-secondary" onclick="moderationComplaintDraft(\''+esc(r.id)+'\')">Pieteikuma palīgs</button><form class="admin-problem-form" data-id="'+esc(r.id)+'" onsubmit="cloudAdminReviewProblem(event)"><label>Statuss<select name="status">'+controls+'</select></label><label>Atbilde pircējam<textarea name="note" rows="3" maxlength="1000" placeholder="Atbildi redzēs pircējs">'+esc(r.resolution_note||'')+'</textarea></label><p role="status"></p><button type="submit">Saglabāt izskatīšanu</button></form>'+cloudAdminRefundHTML(r)+'</div></details></article>';
}
async function cloudAdminReviewProblem(e){
 e.preventDefault();const form=e.currentTarget,button=form.querySelector('button'),feedback=form.querySelector('[role=status]'),status=form.elements.status.value,note=form.elements.note.value.trim(),uid=cloudUser?.id,v=cloudAdminVersion;
 if(!uid||!cloudAdminAllowed||cloudAdminSection!=='problems'||button.disabled)return;
 if(['resolved','closed'].includes(status)&&!note){feedback.textContent='Norādi atbildi pircējam pirms pieteikuma slēgšanas.';return}
 button.disabled=true;feedback.textContent='Saglabā…';
 try{
  const {data,error}=await cloudClient.rpc('laukur_admin_review_problem',{p_id:form.dataset.id,p_status:status,p_note:note});
  if(cloudUser?.id!==uid||v!==cloudAdminVersion)return;if(error||data!==true)throw error||Error('not found');
  if(cloudAdminSection==='problems'){if(['resolved','closed'].includes(status))cloudAdminProblemOpen.delete(form.dataset.id);await cloudAdminLoad()}
 }catch(err){if(cloudUser?.id===uid&&v===cloudAdminVersion)feedback.textContent='Neizdevās saglabāt. Mēģini vēlreiz.'}
 finally{button.disabled=false}
}
function cloudAdminCorrectionStats(stats,id){
 if(!stats||!Number(stats.requests_30))return '';
 const n=Number(stats.rejected_orders_30)||0,total=Number(stats.orders_30)||0,req=Number(stats.requests_30)||0,rej=Number(stats.rejected_requests_30)||0;
 return '<div class="admin-status-line"><span>Mēnesī: '+esc(n)+' no '+esc(total)+' darījumiem ar noraidījumu</span><strong>'+esc(rej)+'/'+esc(req)+' pieprasījumi</strong></div>'+(id?'<button type="button" class="admin-secondary" data-buyer="'+esc(id)+'" onclick="cloudAdminFilterCorrectionBuyer(this.dataset.buyer)">Skatīt pircēja korekcijas ›</button>':'');
}
function cloudAdminFilterCorrectionBuyer(id){
 if(!cloudAdminAllowed||!(/^[0-9a-f-]{36}$/i.test(id)))return;
 cloudAdminSection='corrections';cloudAdminSearch=id;cloudAdminFilter='all';cloudAdminOffset=0;cloudAdminProblemPerson=null;cloudAdminProblemReturn=null;cloudAdminLoad();window.scrollTo(0,0);
}
function cloudAdminCorrectionRow(r){
 const states={rejected:['Noraidīta','bad'],approved:['Apstiprināta','good'],pending:['Gaida lēmumu','warn'],withdrawn:['Atsaukta',''],superseded:['Vairs nav aktuāla','']};
 const [label,cls]=states[r.status]||[r.status,''];
 return '<article class="admin-row"><div class="admin-row-top"><strong>'+esc(r.product_name||'Darījums')+'</strong>'+cloudAdminPill(label,cls)+'</div><p>Pircējs: <b>'+esc(r.buyer_name||'—')+'</b> · Pārdevējs: '+esc(r.seller_name||'—')+'</p><p><b>'+esc(cloudAdminMoney(r.original_amount_cents))+' → '+esc(cloudAdminMoney(r.amount_cents))+'</b> · Samazinājums '+esc(cloudAdminMoney(Number(r.original_amount_cents)-Number(r.amount_cents)))+'</p><small>Iemesls: '+esc(correctionReasonText(r.reason,r.note)||'Nav norādīts')+'</small><small>Ierosināts: '+esc(cloudAdminDate(r.created_at))+(r.decided_at?' · Lēmums: '+esc(cloudAdminDate(r.decided_at)):'')+'</small><small>Darījums: '+esc(cloudAdminStatusText(r.reservation_status))+' · '+esc(r.reservation_id)+' · Priekšlikums '+esc(r.revision)+'</small>'+cloudAdminCorrectionStats(r.buyer_correction_stats,r.buyer_id)+'</article>';
}
function cloudAdminStatusText(status){return ({pending:'Gaida apstiprinājumu',confirmed:'Apstiprināts',received:'Saņemts',cancelled:'Atcelts',rejected:'Noraidīts'})[status]||status||'—'}
function cloudAdminRow(r){
 if(cloudAdminSection==='errors')return diagnosticAdminRow(r);if(cloudAdminSection==='betaTests')return betaTestAdminRow(r);
 if(cloudAdminSection==='problems')return cloudAdminProblemRow(r);
 if(cloudAdminSection==='corrections')return cloudAdminCorrectionRow(r);
 let title='',pill='',body='';
 if(cloudAdminSection==='users'){title=r.name;pill=r.admin?cloudAdminPill('Administrators','good'):cloudAdminPill(r.seller?'Pārdevējs':'Pircējs');body='<p>'+esc(r.email||'E-pasts nav norādīts')+'</p>'+(r.farm?'<p>'+esc(r.farm)+'</p>':'')+'<small>Reģistrēts: '+esc(cloudAdminDate(r.created_at))+' · '+(r.verified?'E-pasts apstiprināts':'E-pasts nav apstiprināts')+'</small>'+cloudAdminParticipant('Pircējs','',r.buyer_stats,r.name)+cloudAdminParticipant('Pārdevējs','',r.seller_stats,r.name)+cloudAdminCorrectionStats(r.buyer_correction_stats,r.id)}
 else if(cloudAdminSection==='products'){title=(r.icon||'🌱')+' '+r.name;pill=cloudAdminStatus(r.status);body='<p>'+esc(r.seller_name)+' · '+esc(r.area||'')+'</p><p>'+esc(r.quantity)+' '+esc(r.unit)+' · '+esc(cloudAdminMoney(r.price_cents))+' / '+esc(r.unit)+'</p><small>Publicēts: '+esc(cloudAdminDate(r.created_at))+(r.available_until?' · Derīgs līdz '+esc(cloudAdminDate(r.available_until)):'')+'</small>'}
 else{title=(r.icon||'🧺')+' '+r.product_name;pill=cloudAdminStatus(r.status);body=cloudAdminParticipant('Pircējs',r.buyer_name||'—',r.buyer_stats)+cloudAdminParticipant('Pārdevējs',r.seller_name||'—',r.seller_stats)+'<p>'+esc(r.quantity)+' '+esc(r.unit)+' · '+esc(cloudAdminMoney(Number(r.quantity)*Number(r.price_cents)))+'</p><small>'+esc(cloudAdminDate(r.created_at))+' · ID: '+esc(r.id)+'</small>'}
 return '<article class="admin-row"><div class="admin-row-top"><strong>'+esc(title)+'</strong>'+pill+'</div>'+body+(['users','products'].includes(cloudAdminSection)?moderationButton(cloudAdminSection==='users'?'user':'product',r.id):'')+'</article>'
}
function cloudAdminPage(){
 if(!cloudUser||!cloudAdminAllowed)return '<button type="button" class="admin-secondary" onclick="go(4)">‹ Profils</button><article class="admin-empty">Administrēšanas panelis pieejams tikai administratoram.</article>';
 let html='<div class="admin-header"><button type="button" onclick="go(4)">‹ Profils</button></div><h2>KlauKur administrēšana</h2><div class="admin-tabs" aria-label="Administrēšanas sadaļas">'+Object.entries(cloudAdminTabs).map(([key,label])=>'<button type="button" aria-pressed="'+(key===cloudAdminSection)+'" aria-busy="'+(key===cloudAdminSection&&cloudAdminLoading)+'" onclick="cloudAdminSwitch(\''+key+'\')">'+label+'</button>').join('')+'</div>';
 if(cloudAdminSection==='transactions')return html+financeHistoryForm();
 if(cloudAdminSection==='problems')html+=cloudAdminProblemNavigation()+cloudAdminComplaintLegend();
 if(!['overview','moderation','pulse','finance'].includes(cloudAdminSection)){let filters=cloudAdminFilters[cloudAdminSection]||[];if(cloudAdminSection==='problems'){const g=cloudAdminProblemGroup(),allowed=g==='active'?['active','open','reviewing']:g==='archive'?['archive','resolved','closed']:[];filters=filters.filter(([v])=>allowed.includes(v))}html+='<article class="admin-search"><form onsubmit="cloudAdminSubmit(event)"><input id="adminSearch" type="search" aria-label="Meklēt" placeholder="Meklēt…" maxlength="100" value="'+esc(cloudAdminSearch)+'"><button type="submit">Meklēt</button></form>'+(filters.length?'<select aria-label="Filtrs" onchange="cloudAdminFilterChange(this.value)">'+filters.map(([v,label])=>'<option value="'+esc(v)+'" '+(v===cloudAdminFilter?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>':'')+'</article>'}
 if(cloudAdminSection==='errors')html+=diagnosticAdminOptions();
 if(cloudAdminLoading&&!cloudAdminData)return html+'<article class="admin-empty" role="status">Ielādē datus…</article>';
 if(cloudAdminError)html+='<article class="admin-empty admin-error" role="alert">'+esc(cloudAdminError)+' <button type="button" onclick="cloudAdminLoad(true)">Mēģināt vēlreiz</button></article>';
 if(!cloudAdminData)return html+'<article class="admin-empty">Dati vēl nav ielādēti.</article>';
 if(cloudAdminSection==='finance')return html+financeAdminPage(cloudAdminData);
 if(cloudAdminSection==='pulse')return html+pulseAdminPage(cloudAdminData);
 if(cloudAdminSection==='overview')return html+cloudAdminOverview(cloudAdminData);
 if(cloudAdminSection==='moderation')return html+moderationDashboard(cloudAdminData);if(cloudAdminSection==='betaTests')html+=betaTestAdminOptions(cloudAdminData);
 if(cloudAdminSection==='corrections')html+='<p class="admin-note">Mēnesī: pēdējās 30 dienās ierosinātās korekcijas. Atkārtoti piedāvājumi skaitīti atsevišķi; darījumi — tikai vienreiz. Noraidījums pats par sevi nepierāda ļaunprātību.</p>';
 const rows=cloudAdminData.rows||[],total=Number(cloudAdminData.total)||0;
 html+='<div class="admin-list-head"><strong>'+esc(cloudAdminSection==='problems'?(cloudAdminProblemGroup()==='active'?'Aktīvie pieteikumi':cloudAdminProblemGroup()==='archive'?'Pieteikumu vēsture':'Atlasītie lietotāja pieteikumi'):cloudAdminTabs[cloudAdminSection])+'</strong><small>Kopā: '+esc(total)+'</small></div>'+ (rows.length?(cloudAdminSection==='problems'&&cloudAdminProblemGroup()==='all'&&cloudAdminProblemPerson?[['Aktīvie',rows.filter(r=>['open','reviewing'].includes(r.status))],['Vēsture',rows.filter(r=>['resolved','closed'].includes(r.status))]].filter(([,items])=>items.length).map(([label,items])=>'<div class="admin-list-head"><strong>'+label+'</strong></div>'+items.map(cloudAdminRow).join('')).join(''):rows.map(cloudAdminRow).join('')):'<article class="admin-empty">Nav atrastu ierakstu.</article>');
 if(total>30||cloudAdminOffset>0)html+='<div class="admin-pagination"><button type="button" class="admin-secondary" onclick="cloudAdminPaginate(-1)" '+(cloudAdminOffset===0?'disabled':'')+'>‹ Iepriekš</button><small>'+esc(total?Math.min(cloudAdminOffset+1,total):0)+'–'+esc(Math.min(cloudAdminOffset+rows.length,total))+' / '+esc(total)+'</small><button type="button" class="admin-secondary" onclick="cloudAdminPaginate(1)" '+(cloudAdminOffset+30>=total?'disabled':'')+'>Tālāk ›</button></div>';
 return html+(['users','reservations','problems'].includes(cloudAdminSection)?'<p class="admin-note">Pieteikumu statistika ietver visus iesniegtos pieteikumus, nevis pierādītus pārkāpumus. Neliels darījumu skaits var būtiski ietekmēt procentu.</p>':'')+(cloudAdminSection==='problems'?'<p class="admin-note">Pieteikuma statusa maiņa neveic atmaksu un nemaina darījuma maksājumu.</p>':'')+(cloudAdminSection==='reservations'?'<p class="admin-note">Summas ir rezervāciju vērtības, nevis apstiprināti elektroniskie maksājumi.</p>':'')
}
function cloudRefresh(){if(page===4&&detail<0&&publicSeller===null)render()}
function cloudStatus(msg){cloudMessage=msg;const el=$('cloudStatus');if(el)el.textContent=msg;}
function cloudError(err){const c=err?.code||'';if(c==='invalid_credentials')return 'Nepareizs e-pasts vai parole.';if(c==='email_not_confirmed')return 'Vispirms apstiprini e-pasta adresi.';if(c==='email_address_not_authorized')return 'Šī e-pasta adrese vēl nav atļauta testa projektā.';if(c==='over_email_send_rate_limit'||c==='over_request_rate_limit')return 'Pārāk daudz pieprasījumu. Mēģini vēlāk.';if(c==='weak_password')return 'Izvēlies drošāku paroli.';return 'Neizdevās. Pārbaudi interneta savienojumu vai mēģini vēlreiz.';}
async function cloudLoadProfile(){
  if(!cloudUser||!cloudClient)return;
  const id=cloudUser.id,epoch=++cloudEpoch;cloudLoading=true;cloudProfile=null;cloudRefresh();
  try{
    const {data,error}=await cloudClient.from('profiles').select('display_name,area,photo,farm,pickup,hours,description').eq('id',id).maybeSingle();
    if(epoch!==cloudEpoch)return;
    if(error)throw error;
    const meta=cloudUser.user_metadata||{},name=String(meta.full_name||meta.name||'').trim().slice(0,200);
    cloudProfile=data||{display_name:name,area:'',photo:'',farm:'',pickup:'',hours:'',description:'',providerPhoto:cloudSafeAvatar(meta.avatar_url||meta.picture)};
    cloudMessage='';
  }catch(e){if(epoch===cloudEpoch){cloudMessage='Neizdevās ielādēt profilu. Mēģini vēlreiz.';profileFoldState.account=true;}}
  finally{if(epoch===cloudEpoch){cloudLoading=false;cloudRefresh();sandboxWalletEnsure();const sellerLabel=$('realSellerName');if(sellerLabel)sellerLabel.textContent='Īstais pārdevēja konts'+(cloudProfile?.farm||cloudProfile?.display_name?' · '+(cloudProfile.farm||cloudProfile.display_name):'')}}
}
const LAUKUR_TERMS_VERSION='beta-0.1-2026-12-25';
let termsUid=null,termsState='idle',termsEpoch=0,termsNewLogin=false,termsError='',termsLeaving=false;
function termsAccepted(){return !!cloudUser&&termsUid===cloudUser.id&&termsState==='accepted'}
function termsLock(locked){for(const node of [document.querySelector('body>header'),$('main'),$('nav')])if(node)node.inert=locked}
function termsReset(){termsEpoch++;termsUid=null;termsState='idle';termsNewLogin=false;termsError='';termsLeaving=false;termsLock(false);$('termsAgreement').checked=false;const dialog=$('termsWelcome');if(dialog.open)dialog.close();termsPaint()}
function termsPaint(){
 const pending=termsState==='checking'||termsState==='saving'||termsLeaving,required=termsState==='required';
 $('termsAgreement').disabled=!required||pending;
 $('termsConfirm').hidden=termsState==='error';
 $('termsConfirm').disabled=!required||pending||!$('termsAgreement').checked;
 $('termsConfirm').textContent=termsState==='saving'?'Saglabājam…':'Apstiprināt un turpināt';
 $('termsRetry').hidden=termsState!=='error';$('termsRetry').disabled=pending;
 $('termsDecline').disabled=pending;
 $('termsWelcomeError').textContent=termsError;
}
function termsShow(){termsPaint();const dialog=$('termsWelcome');if(!dialog.open)laukurShowModal(dialog)}
$('termsWelcome').addEventListener('cancel',e=>e.preventDefault());
async function termsRead(uid){const {data,error}=await cloudClient.from('laukur_terms_acceptances').select('version,accepted_at').eq('user_id',uid).eq('version',LAUKUR_TERMS_VERSION).maybeSingle();if(error)throw error;return data?.version===LAUKUR_TERMS_VERSION&&!!data.accepted_at}
function termsStart(uid,justSignedIn=false){termsUid=uid;termsNewLogin=justSignedIn;termsLock(true);termsCheck()}
async function termsCheck(){
 const uid=termsUid,epoch=++termsEpoch;if(!uid||cloudUser?.id!==uid)return;
 termsState='checking';termsError='';termsPaint();
 try{const accepted=await termsRead(uid);if(epoch!==termsEpoch||cloudUser?.id!==uid)return;if(accepted){termsContinue(false);return}termsState='required';termsShow()}
 catch(e){if(epoch!==termsEpoch||cloudUser?.id!==uid)return;termsState='error';termsError='Neizdevās pārbaudīt apstiprinājumu. Pārbaudi savienojumu un mēģini vēlreiz.';termsShow()}
}
async function termsConfirm(){
 if(termsState!=='required'||!$('termsAgreement').checked||termsLeaving)return;
 const uid=termsUid,epoch=termsEpoch;if(!uid||cloudUser?.id!==uid)return;termsState='saving';termsError='';termsPaint();
 try{const {error}=await cloudClient.from('laukur_terms_acceptances').insert({version:LAUKUR_TERMS_VERSION});if(error&&error.code!=='23505')throw error;if(epoch!==termsEpoch||cloudUser?.id!==uid)return;if(!await termsRead(uid))throw Error('Acceptance missing');if(epoch!==termsEpoch||cloudUser?.id!==uid)return;termsContinue(true)}
 catch(e){if(epoch!==termsEpoch||cloudUser?.id!==uid)return;termsState='required';termsError='Neizdevās saglabāt apstiprinājumu. Mēģini vēlreiz.';termsPaint()}
}
async function termsDecline(){
 if(termsLeaving||termsState==='checking'||termsState==='saving')return;
 termsLeaving=true;termsPaint();await cloudLogout();if(cloudUser){termsLeaving=false;termsError='Neizdevās izrakstīties. Mēģini vēlreiz.';termsPaint();return}go(0)
}
function termsContinue(newAcceptance){
 if(!cloudUser||cloudUser.id!==termsUid||termsState==='accepted')return;
 termsState='accepted';termsLock(false);$('termsWelcome').close();termsPaint();
 if((newAcceptance||termsNewLogin)&&!walletWelcomeAlreadySeen(termsUid))walletWelcomePendingUid=termsUid;
 render();if(pushSupported())pushPrepare();if(pushOpenKind)pushOpen(pushOpenKind);cloudCheckAdminAccess();moderationLoad();stripeCheckSandboxAccess();cloudLoadProducts();cloudLoadMarket();cloudLoadReservations();cloudLoadOwnSchedule();cloudChatLoad();cloudLoadReviews();cloudLoadWatches();cloudLoadProfile();
}
function cloudSetSession(session,event){
  const next=session?.user||null,changed=next?.id!==cloudUser?.id;const wasReady=cloudReady;cloudReady=true;cloudUser=next;if(changed){diagnosticReset();moderationReset();betaTestReset();laukurPromptReset()}if(changed||!wasReady){pushAccountChanged();void brandPulseLoad();}
  if(next||event==='PASSWORD_RECOVERY'){googleWelcomeDismiss();if($('guestAuthDialog').open)$('guestAuthDialog').close()}
  if(event==='PASSWORD_RECOVERY'){if(changed)termsReset();cloudRecovery=true;cloudMessage='Izveido jaunu paroli.';go(4);return;}
  if(changed){inboxResetAccount();profileFoldReset();livePickupReset();buyerPurchaseReset();laukurReceiptStopArrival(false);laukurReceiptClose();pickupArrivalSent.clear();termsReset();if(nearbyPanel==='product'){nearbyPanel='';nearbySelectedIndexes=[]}resetStripeSandbox();resetCloudAdmin();if(page===5)page=4;resetCloudWatches();resetCloudReviews();resetCloudChat();resetCloudMarket();resetCloudProducts();connectionAccountReset();laukurPerfSamples.clear();filterPreferenceRestore();lastWorkspaceMap=null;lastNearbyWorkspaceMap=null;cloudEpoch++;cloudProfile=null;cloudLoading=false;cloudRecovery=false;if(next){let oauthPending=false;try{oauthPending=sessionStorage.getItem('laukur-oauth-pending')==='1';sessionStorage.removeItem('laukur-oauth-pending')}catch(e){}const justSignedIn=oauthPending||(wasReady&&event==='SIGNED_IN');termsLock(true);if(justSignedIn)go(0);else render();termsStart(next.id,justSignedIn);return;}cloudMessage='';cloudMode='login';}
  if(changed||!wasReady){if(!next)cloudLoadMarket();cloudRefresh();if(page!==4)render();}googleWelcomeMaybe();
}
function cloudInit(){
  if(!cloudClient){cloudReady=true;cloudMessage='Neizdevās ielādēt konta sistēmu. Pārlādē lapu.';cloudRefresh();if(page!==4)render();return;}
  cloudClient.auth.onAuthStateChange((event,session)=>{setTimeout(()=>cloudSetSession(session,event),0)});cloudCheckProviders();
}
function cloudSetMode(mode){cloudMode=mode;cloudMessage='';cloudRefresh()}
let profilePickupTimer=null,profilePickupSeq=0,profilePickupRows=[],profilePickupActive=-1,profilePickupStatus='';
function profilePickupInput(value){
 return '<label for="cloud_pickup">Preču saņemšanas vieta</label><input id="cloud_pickup" type="text" maxlength="200" value="'+esc(value||'')+'" placeholder="Pilsēta, iela, nr. vai mājas nosaukums" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="profilePickupOptions" oninput="profilePickupSearch(this)" onkeydown="profilePickupKeys(event)" onblur="profilePickupClose()"><div id="profilePickupOptions" class="nearby-city-options profile-pickup-options" role="listbox" hidden></div><p id="profilePickupStatus" class="profile-pickup-status" role="status" hidden></p><p class="profile-pickup-note"><span aria-hidden="true" class="laukur-tip-mark">✦</span> Saglabā biežāk izmantoto pārdošanas vietu, lai tā jau būtu norādīta jauna piedāvājuma veidošanas laikā.</p><p class="profile-pickup-note">Meklēšanas tekstu nosūtām <a href="https://data.gov.lv/dati/lv/dataset/varis-atvertie-dati" target="_blank" rel="noopener noreferrer">Valsts adrešu reģistra atvērtajiem datiem (CC BY 4.0)</a>.</p>';
}
function profilePickupPaint(){
 const list=$('profilePickupOptions'),input=$('cloud_pickup'),status=$('profilePickupStatus');
 if(!list||!input||!status)return;
 list.hidden=!profilePickupRows.length;input.setAttribute('aria-expanded',String(!list.hidden));
 list.innerHTML=profilePickupRows.map((row,i)=>'<button type="button" class="nearby-city-option" role="option" tabindex="-1" id="profilePickupOption'+i+'" aria-selected="'+(i===profilePickupActive)+'" onpointerdown="event.preventDefault()" onclick="profilePickupChoose('+i+')">'+esc(row.label)+(row.city?' <small>— precizē adresi</small>':'')+'</button>').join('');
 if(profilePickupActive>=0)input.setAttribute('aria-activedescendant','profilePickupOption'+profilePickupActive);else input.removeAttribute('aria-activedescendant');
 status.hidden=!profilePickupStatus;status.textContent=profilePickupStatus;
}
function profilePickupClose(){
 clearTimeout(profilePickupTimer);profilePickupSeq++;profilePickupRows=[];profilePickupActive=-1;profilePickupStatus='';profilePickupPaint();
}
function profilePickupChoose(index){
 const row=profilePickupRows[index],input=$('cloud_pickup');
 if(!row||!input)return;
 input.value=row.label+(row.city?', ':'');profilePickupClose();
 if(row.city){input.focus();input.setSelectionRange(input.value.length,input.value.length);profilePickupSearch(input)}
}
function profilePickupKeys(event){
 if(event.key==='Escape'){profilePickupClose();return}
 if(!profilePickupRows.length)return;
 if(event.key==='ArrowDown'||event.key==='ArrowUp'){
  event.preventDefault();const count=profilePickupRows.length;
  profilePickupActive=event.key==='ArrowDown'?(profilePickupActive+1)%count:(profilePickupActive<=0?count-1:profilePickupActive-1);
  profilePickupPaint();$('profilePickupOption'+profilePickupActive)?.scrollIntoView({block:'nearest'});
 }else if(event.key==='Enter'&&profilePickupActive>=0){event.preventDefault();profilePickupChoose(profilePickupActive)}
}
function profilePickupSearch(input){
 clearTimeout(profilePickupTimer);const seq=++profilePickupSeq,raw=input.value,query=raw.trim(),userId=cloudUser?.id;
 profilePickupActive=-1;profilePickupRows=[];profilePickupStatus='';
 if(!query||!userId){profilePickupPaint();return}
 const cities=nearbyCitySuggestions(query).map(label=>({label,city:true}));profilePickupRows=cities.slice(0,4);
 if(query.length<3){profilePickupStatus='Ievadi vismaz 3 rakstzīmes, lai meklētu adresi.';profilePickupPaint();return}
 profilePickupStatus='Meklē adreses…';profilePickupPaint();
 const current=()=>seq===profilePickupSeq&&cloudUser?.id===userId&&$('cloud_pickup')===input&&input.value===raw&&document.activeElement===input;
 profilePickupTimer=setTimeout(async()=>{
  if(!current())return;
  try{
   const {data,error}=await cloudClient.functions.invoke('address-search',{body:{query}});
   if(!current())return;
   if(error||!Array.isArray(data?.addresses))throw Error('lookup');
   const addresses=data.addresses.filter(a=>typeof a==='string'&&a.length&&a.length<=200).map(label=>({label,city:false}));
   profilePickupRows=[...cities.slice(0,2),...addresses].slice(0,14);profilePickupActive=-1;
   profilePickupStatus=addresses.length?'':'Adrese nav atrasta. Vari to ievadīt manuāli.';
  }catch(e){if(!current())return;profilePickupStatus='Adrešu meklētājs pašlaik nav pieejams. Vari ievadīt adresi manuāli.'}
  if(current())profilePickupPaint();
 },650);
}
function cloudAuthView(){
  const status='<p id="cloudStatus" class="cloud-status" role="status">'+esc(cloudMessage)+'</p>';
  if(!cloudReady)return '<article class="cloud-account"><p>Notiek savienojums ar kontu…</p></article>';
  if(!cloudClient)return '<article class="cloud-account">'+status+'</article>';
  if(cloudRecovery)return '<article class="cloud-account"><h3>Jauna parole</h3><form onsubmit="cloudResetPassword(event)"><label for="cloudPassword">Jaunā parole</label><input id="cloudPassword" type="password" minlength="8" autocomplete="new-password" required><button class="wide" '+(cloudBusy?'disabled':'')+'>Saglabāt paroli</button></form>'+status+'</article>';
  if(!cloudUser){
    const signup=cloudMode==='signup',reset=cloudMode==='reset';
    return '<article class="cloud-account"><h3>'+(signup?'Izveidot kontu':reset?'Atjaunot paroli':'Pierakstīties KlauKur')+'</h3><p class="profile-note">Tavs īstais konts un profils būs pieejams arī citā ierīcē.</p>'+(!reset?'<div id="cloudSocial">'+cloudSocialView()+'</div>':'')+'<form onsubmit="cloudAuthSubmit(event)"><label for="cloudEmail">E-pasta adrese</label><input id="cloudEmail" type="email" autocomplete="email" required placeholder="vards@epasts.lv">'+(!reset?'<label for="cloudPassword">Parole</label><input id="cloudPassword" type="password" '+(signup?'minlength="8"':'')+' autocomplete="'+(signup?'new-password':'current-password')+'" required placeholder="Parole">':'')+'<button id="cloudSubmit" class="wide" '+(cloudBusy?'disabled':'')+'>'+(signup?'Reģistrēties':reset?'Nosūtīt atjaunošanas saiti':'Pierakstīties')+'</button></form>'+status+'<div class="cloud-actions">'+(signup||reset?'<button type="button" onclick="cloudSetMode(\'login\')">Atpakaļ uz pierakstīšanos</button>':'<button type="button" onclick="cloudSetMode(\'signup\')">Izveidot kontu</button><button type="button" onclick="cloudSetMode(\'reset\')">Aizmirsu paroli</button>')+'</div><p class="cloud-legal-note"><a href="./terms.html">Lietošanas noteikumi – Beta 0.1</a></p></article>';
  }
  const head=profileFoldStart('account',profileAccountHeading(),'cloud-account profile-account-fold')+'<div class="cloud-heading"><div><strong class="cloud-email">'+esc(cloudUser.email||'')+'</strong></div><button type="button" onclick="cloudLogout()" '+(cloudBusy?'disabled':'')+'>Izrakstīties</button></div><div id="cloudScheduleQuick" class="cloud-schedule-quick">'+cloudScheduleToolbar()+'</div>';
  if(cloudLoading)return head+'<p>Notiek profila ielāde…</p>'+profileFoldEnd();
  if(!cloudProfile)return head+status+'<button type="button" onclick="cloudLoadProfile()">Mēģināt vēlreiz</button>'+profileFoldEnd();
  const p=cloudProfile,field=(key,label)=>'<label for="cloud_'+key+'">'+label+'</label><input id="cloud_'+key+'" maxlength="200" value="'+esc(p[key]||'')+'">';
  return head+'<form onsubmit="cloudSaveProfile(event)"><p class="profile-section-label">Pircēja profils</p><div class="profile-top">'+((p.photo?.startsWith('data:image/jpeg;base64,')||p.providerPhoto)?'<img class="profile-avatar" src="'+esc(p.photo||p.providerPhoto)+'" referrerpolicy="no-referrer" alt="Profila attēls">':'<div class="profile-avatar" aria-label="Nav profila attēla">'+esc((p.display_name||'').trim().slice(0,1).toUpperCase()||'👤')+'</div>')+'<div class="profile-photo-actions"><input id="cloudPhoto" type="file" accept="image/*"><label for="cloudPhoto">Izvēlēties bildi</label>'+((p.photo||p.providerPhoto)?'<label class="cloud-remove"><input id="cloudRemovePhoto" type="checkbox"> Noņemt bildi</label>':'')+'</div></div>'+field('display_name','Vārds un uzvārds')+'<details class="seller-profile" '+(cloudSellerDetailsOpen?'open':'')+' ontoggle="cloudSellerDetailsOpen=this.open"><summary>Pārdevēja informācija <small>Pēc izvēles</small></summary>'+field('farm','Saimniecības nosaukums')+profilePickupInput(p.pickup)+'<label for="cloud_description">Par saimniecību</label><textarea id="cloud_description" maxlength="1000">'+esc(p.description||'')+'</textarea></details><button id="cloudSubmit" class="wide" '+(cloudBusy?'disabled':'')+'>Saglabāt profilu</button></form>'+status+profileFoldEnd()+'<article id="sandboxWalletEntry" class="profile-fold-card cloud-account profile-wallet-entry">'+sandboxWalletHTML()+'</article>'+'<article id="cloudMyRatings" class="cloud-my-ratings">'+cloudReviewReceivedHTML()+'</article><article id="cloudWatchSettings" class="profile-card cloud-watch-settings">'+cloudWatchSettingsHTML()+'</article>'+laukurReceiptSoundSettingsHTML();
}
async function cloudAuthSubmit(e){
  e.preventDefault();if(!cloudClient||cloudBusy)return;
  const email=$('cloudEmail').value.trim(),password=$('cloudPassword')?.value,mode=cloudMode;cloudBusy=true;const btn=$('cloudSubmit');if(btn)btn.disabled=true;cloudStatus('Lūdzu, uzgaidi…');
  try{
    let result;
    if(mode==='signup')result=await cloudClient.auth.signUp({email,password,options:{emailRedirectTo:LAUKUR_AUTH_URL}});
    else if(mode==='reset')result=await cloudClient.auth.resetPasswordForEmail(email,{redirectTo:LAUKUR_AUTH_URL});
    else result=await cloudClient.auth.signInWithPassword({email,password});
    if(result.error)throw result.error;
    if(mode==='reset')cloudStatus('Ja adrese ir reģistrēta, uz to tiks nosūtīta paroles atjaunošanas saite.');
    else if(mode==='signup'&&!result.data.session)cloudStatus('Pārbaudi savu e-pastu un apstiprini reģistrāciju. Pēc tam pieraksties.');
    else if(result.data.session){cloudSetSession(result.data.session,'SIGNED_IN');}
  }catch(err){cloudStatus(cloudError(err));}
  finally{cloudBusy=false;if(btn)btn.disabled=false;const current=$('cloudSubmit');if(current)current.disabled=false;}
}
async function cloudLogout(){
  if(cloudBusy)return;cloudBusy=true;cloudStatus('Izrakstīšanās…');
  try{await Promise.race([salePointStopPresence(),new Promise(resolve=>setTimeout(resolve,1500))]);await Promise.race([pushDisable(true),new Promise(resolve=>setTimeout(resolve,4000))]);await Promise.race([cloudStopOnlinePresence(),new Promise(resolve=>setTimeout(resolve,1500))]);const {error}=await cloudClient.auth.signOut({scope:'local'});if(error)throw error;cloudSetSession(null,'SIGNED_OUT');}catch(e){cloudStatus(cloudError(e))}finally{cloudBusy=false;cloudRefresh()}
}
async function cloudResetPassword(e){
  e.preventDefault();if(cloudBusy)return;cloudBusy=true;
  const password=$('cloudPassword').value;
  try{const {error}=await cloudClient.auth.updateUser({password});if(error)throw error;cloudRecovery=false;if(!termsAccepted()&&cloudUser)termsStart(cloudUser.id,true);else await cloudLoadProfile();cloudStatus('Parole atjaunota.');}catch(err){cloudStatus(cloudError(err))}finally{cloudBusy=false;cloudRefresh()}
}
function cloudImage(file){
  return new Promise((resolve,reject)=>{
    if(!file.type.startsWith('image/')||file.size>15000000){reject(new Error('photo'));return;}
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{try{const side=Math.min(img.naturalWidth,img.naturalHeight);if(!side)throw Error('photo');const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#e8efdf';ctx.fillRect(0,0,256,256);ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,256,256);resolve(canvas.toDataURL('image/jpeg',.85));}catch(e){reject(e)}finally{URL.revokeObjectURL(url)}};
    img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('photo'))};img.src=url;
  });
}
async function cloudSaveProfile(e){
  e.preventDefault();if(cloudBusy||!cloudUser||!cloudProfile)return;
  const id=cloudUser.id,epoch=cloudEpoch,btn=$('cloudSubmit'),file=$('cloudPhoto')?.files?.[0],remove=$('cloudRemovePhoto')?.checked,values={};
  for(const key of ['display_name','farm','pickup','description'])values[key]=$('cloud_'+key).value.trim();
  values.area=cloudProfile.area??'';
  values.photo=remove?'':cloudProfile.photo||'';let providerPhotoUnavailable=false;cloudBusy=true;if(btn)btn.disabled=true;cloudStatus('Saglabājam profilu…');
  try{
    if(file)values.photo=await cloudImage(file);else if(!remove&&cloudProfile.providerPhoto){try{const response=await fetch(cloudProfile.providerPhoto,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)});if(!response.ok)throw Error('photo');values.photo=await cloudImage(await response.blob());}catch(e){providerPhotoUnavailable=true;}}
    if(cloudUser?.id!==id||epoch!==cloudEpoch)return;
    const {error}=await cloudClient.from('profiles').upsert({id,...values,updated_at:new Date().toISOString()},{onConflict:'id'});
    if(error)throw error;
    if(cloudUser?.id!==id||epoch!==cloudEpoch)return;
    cloudProfile=values;cloudLoadMarket();cloudMessage=providerPhotoUnavailable?'Profils saglabāts datubāzē. Attēlu nevarēja pārnest — vari to augšupielādēt.':'Profils saglabāts datubāzē.';
  }catch(err){if(epoch===cloudEpoch)cloudStatus(err?.message==='photo'?'Neizdevās apstrādāt bildi. Izvēlies citu failu.':cloudError(err));}
  finally{cloudBusy=false;if(btn)btn.disabled=false;if(epoch===cloudEpoch&&cloudMessage.startsWith('Profils saglabāts datubāzē.'))cloudRefresh()}
}


let cloudMarketEpoch=0,cloudMarketLoading=false,cloudMarketReady=false,cloudMarketError=false,cloudMarketIndices=new Map();
function resetCloudMarket(){
  cloudMarketEpoch++;cloudMarketLoading=false;cloudMarketReady=false;cloudMarketError=false;clearTimeout(marketTimer);marketAbort?.abort();marketAbort=null;marketPending=null;marketCurrent=null;mapWorldSummaryState=null;marketCache.clear();marketSellerCache.clear();marketScopeIds.clear();marketTruncated=false;marketFailed=null;
  db.products=db.products.filter(p=>!p.cloud);cloudMarketIndices.clear();nearbyDemoQty.clear();nearbyDemoFeedback.clear();
  detail=-1;publicSeller=null;subScreens.length=0;nearbyProduct='';from='';routeStartGPS=null;to='';query='';routeCategorySet.clear();routeCategoryProductFilters.clear();stopWait=10;routeFilterOpen=false;routeDirectStops=false;routeDirectPickup=null;locationRequest++;locationPending=false;locationMessage='';mapViewport={};clearRoute();
  if($('inboxDialog').open)closeInbox();resetCloudReservations();resetCloudSchedule();
}
function marketProduct(row,profile){
  const keepCoords=row.latitude!==null&&row.longitude!==null&&row.latitude!==undefined&&row.longitude!==undefined&&Number.isFinite(Number(row.latitude))&&Number.isFinite(Number(row.longitude))&&Math.abs(Number(row.latitude))<=90&&Math.abs(Number(row.longitude))<=180;
  const icon=productIconSet.has(row.icon)?row.icon:automaticProductIcon(row.name,row.category);
  return {cloud:true,cloudId:row.id,testOffer:row.is_demo===true,testId:row.id,countryCode:row.is_demo===true?(/, Igaunija$/.test(row.area||'')?'EE':/, Lietuva$/.test(row.area||'')?'LT':'LV'):row.country_code||null,sellerId:row.seller_id,seller:profile?.farm?.trim()||profile?.display_name?.trim()||'Pārdevējs',sellerDescription:profile?.description||'',name:row.name,icon,place:row.area||'',price:Number(row.price_cents)/100,qty:Number(row.quantity),unit:row.unit,category:productCategoryForIcon(icon),description:row.description||'',active:row.is_active===true,availableUntil:row.available_until,photoPath:row.photo_path||null,...(keepCoords?{lat:Number(row.latitude),lng:Number(row.longitude)}:{})};
}
function cloudPaintMarket(){
  if(page===1&&detail<0&&publicSeller===null){refreshRouteResults();return}if(page===0||detail>=0&&db.products[detail]?.cloud||publicSeller?.kind==='cloud-seller'||publicSeller!==null&&db.products[publicSeller]?.cloud)render();
}

const MARKET_CACHE_MS=25000,MARKET_LIMIT=1200,MARKET_PAGE=200;
let marketCache=new Map(),marketScopeIds=new Set(),marketCurrent=null,marketPending=null,marketTimer=null,marketAbort=null,marketTruncated=false,marketFailed=null;
function marketBox(s,w,n,e){if(![s,w,n,e].every(Number.isFinite)||n<s||e<w)return [];s=Math.max(-90,s);n=Math.min(90,n);if(e-w>=360)return [[s,-180,n,180]];const west=((w+180)%360+360)%360-180,east=west+e-w;return east<=180?[[s,west,n,east]]:[[s,west,n,180],[s,-180,n,east-360]]}
function marketBoundsOf(points,km=0){
 if(!points.length)return [];let s=90,n=-90,w=Infinity,e=-Infinity,previous=null;
 for(const p of points){if(!p||!Number.isFinite(p[0])||!Number.isFinite(p[1]))continue;let x=p[1];if(previous!==null){while(x-previous>180)x-=360;while(x-previous< -180)x+=360}previous=x;s=Math.min(s,p[0]);n=Math.max(n,p[0]);w=Math.min(w,x);e=Math.max(e,x)}
 if(!Number.isFinite(w))return [];const latpad=km/110,lonpad=Math.min(180,km/(110*Math.max(.01,Math.cos(Math.max(Math.abs(s),Math.abs(n))*Math.PI/180))));
 return marketBox(s-latpad,w-lonpad,n+latpad,e+lonpad)
}
function marketContains(outer,inner){return inner.every(b=>outer.some(a=>a[0]<=b[0]+1e-8&&a[1]<=b[1]+1e-8&&a[2]>=b[2]-1e-8&&a[3]>=b[3]-1e-8))}
function marketPointIn(boxes,p){return precisePickup(p)&&boxes.some(b=>p.lat>=b[0]&&p.lat<=b[2]&&p.lng>=b[1]&&p.lng<=b[3])}
const MARKET_PRELOAD_X=.60,MARKET_PRELOAD_Y=.35;
function marketViewport(horizontal=MARKET_PRELOAD_X,vertical=horizontal===0?0:MARKET_PRELOAD_Y){
 if(activeMap&&activeMapMode===0){
  const b=activeMap.getBounds(),w=b.getWest(),e=b.getEast(),s=b.getSouth(),n=b.getNorth(),dx=(e-w)*horizontal,dy=(n-s)*vertical;
  return marketBox(s-dy,w-dx,n+dy,e+dx)
 }
 return [[55.6,20.8,58.2,28.4]]
}
function marketScope(){
 const full=page===0&&(nearbyFlowActive||nearbyFlowPanels.includes(nearbyPanel))||detail>=0||publicSeller!==null;
 const meta={full:!!full,demo:!!testOffersEnabled};
 if(publicSeller!==null){const source=publicSeller?.kind==='cloud-seller'?publicSeller:db.products[publicSeller];if(source?.cloud)return {...meta,kind:'seller',seller:source.sellerId,full:true}}
 if(detail>=0&&db.products[detail]?.cloud)return {...meta,kind:'product',ids:[db.products[detail].cloudId],full:true};
 if(page===1){
  if(!routeData)return {...meta,kind:'idle',boxes:[]};
  const roads=routePicking()?routeAlternatives:[routeData],boxes=roads.flatMap(r=>marketBoundsOf(r.line||[],radius+1));return {...meta,kind:'route',boxes}
 }
 if(page===0){
  if(mapWorldSummaryMode())return {...meta,full:false,kind:'world',boxes:[]};
  if(nearbyScope==='near')return {...meta,kind:'radius',boxes:mapUserPoint?marketBoundsOf([mapUserPoint],nearbyRadius):[]};
  if(nearbyScope==='city')return {...meta,kind:'city',autoRevision:nearbyCityAutoRevision,boxes:nearbyCityCenter()?marketBoundsOf([nearbyCityCenter()],nearbyCityRadius):[]};
  if(nearbyScopeChosen&&(nearbyFlowActive||nearbyFlowPanels.includes(nearbyPanel)))return {...meta,kind:'country',boxes:[[55.6,20.8,58.2,28.4]],name:nearbyProduct||''};
  const inner=marketViewport(0),guard=marketViewport(.18,.12),old=marketCurrent?.scope;
  // Refresh while the current view still has a margin left, rather than only when its edge arrives.
  const boxes=!marketTruncated&&old?.kind==='viewport'&&old.full===meta.full&&old.demo===meta.demo&&marketContains(old.boxes,guard)&&old.boxes.reduce((n,b)=>n+(b[2]-b[0])*(b[3]-b[1]),0)<=Math.max(.0000001,inner.reduce((n,b)=>n+(b[2]-b[0])*(b[3]-b[1]),0))*5.2?old.boxes:marketViewport();
  return {...meta,kind:'viewport',boxes,inner};
 }
 if(page===4&&cloudUser)return {...meta,kind:'context',sellers:[...new Set([cloudUser.id,...cloudFollows.map(x=>x.seller_id)])],full:true};
 return {...meta,kind:'idle',boxes:[]}
}
function marketKey(scope){const {inner,...rest}=scope;return JSON.stringify(rest)}
function marketScopeReady(){return !cloudMarketError&&!cloudMarketLoading&&marketCurrent?.key===marketKey(marketScope())}
function marketInScope(p){return !!p?.cloud&&marketScopeIds.has(p.cloudId)}
function marketPinned(){const ids=new Set([...cloudTrip.keys()]);for(const i of nearbySelectedIndexes)if(nearbyPanel==='product'&&db.products[i]?.cloudId)ids.add(db.products[i].cloudId);if(detail>=0&&db.products[detail]?.cloudId)ids.add(db.products[detail].cloudId);if(page===1&&routeOfferDetailKey){const p=db.products.find(p=>p?.cloud&&routeProductKey(p)===routeOfferDetailKey);if(p)ids.add(p.cloudId)}return [...ids].filter(Boolean).sort()}
function marketScheduleLoad(){clearTimeout(marketTimer);marketTimer=setTimeout(()=>{if(cloudReady&&(page===0||page===1||publicSeller!==null||detail>=0))cloudLoadMarket(false)},300)}
function marketBaseQuery(full,uid,signal){
 let cols=uid?CLOUD_PRODUCT_COLUMNS:CLOUD_PRODUCT_COLUMNS.replace(',created_at','');
 if(!full)cols=cols.replace(',photo_path,description','');
 let q=cloudClient.from('products').select(cols).eq('is_active',true).gt('quantity',0).or('available_until.is.null,available_until.gt.'+new Date().toISOString());
 return signal?q.abortSignal(signal):q
}
async function marketRead(scope,uid,signal,still){
 const rows=new Map();let truncated=false;
 const fetchPages=async(filter,withDemo=scope.demo)=>{
  for(let offset=0;;offset+=MARKET_PAGE){
   let q=filter(marketBaseQuery(scope.full,uid,signal));if(!withDemo)q=q.eq('is_demo',false);
   const {data,error}=await q.order('id').range(offset,offset+MARKET_PAGE-1);if(!still())return;if(error)throw error;
   for(const r of data||[]){if(!rows.has(r.id)&&rows.size>=MARKET_LIMIT){truncated=true;break}rows.set(r.id,r)}
   if(truncated||!data||data.length<MARKET_PAGE)break
  }
 };
 if(scope.kind==='seller')await fetchPages(q=>q.eq('seller_id',scope.seller));
 else if(scope.ids?.length){for(let i=0;i<scope.ids.length&&still()&&!truncated;i+=100)await fetchPages(q=>q.in('id',scope.ids.slice(i,i+100)),true)}
 else if(scope.sellers?.length){for(let i=0;i<scope.sellers.length&&still()&&!truncated;i+=100)await fetchPages(q=>q.in('seller_id',scope.sellers.slice(i,i+100)))}
 else for(const [south,west,north,east] of scope.boxes||[]){if(!still()||truncated)break;await fetchPages(q=>{let v=q.gte('latitude',south).lte('latitude',north).gte('longitude',west).lte('longitude',east);return scope.name?v.eq('name',scope.name):v})}
 return {rows:[...rows.values()],truncated}
}
const marketSellerCache=new Map(),MARKET_SELLER_CACHE_MS=15000,MARKET_SELLER_CACHE_LIMIT=1800;
async function marketHydrate(rows,uid,signal,still,force=false){
 const sellers=[...new Set(rows.map(r=>r.seller_id))],profiles=new Map(),schedules=new Map(),ratings=[],known=[],missing=[];
 for(const id of sellers){
  const cached=marketSellerCache.get(id);
  if(!force&&cached&&Date.now()-cached.time<MARKET_SELLER_CACHE_MS){profiles.set(id,cached.profile);schedules.set(id,cached.schedule);if(cached.ratingKnown){known.push(id);if(cached.rating)ratings.push(cached.rating)}}
  else missing.push(id);
 }
 for(let off=0;off<missing.length;off+=100){
  const ids=missing.slice(off,off+100),query=q=>signal?q.abortSignal(signal):q;
  const [p,a,r]=await Promise.all([
   query(cloudClient.from('seller_public_profiles').select('seller_id,display_name,farm,description').in('seller_id',ids)),
   query(cloudClient.from('seller_availability').select(CLOUD_SCHEDULE_COLS).in('seller_id',ids)),
   query(cloudClient.from('user_rating_summary').select('user_id,role,review_count,rating_sum').eq('role','seller').in('user_id',ids))
  ]);if(!still())return null;if(p.error||a.error)throw p.error||a.error;
  for(const x of p.data||[])profiles.set(x.seller_id,x);for(const x of a.data||[])schedules.set(x.seller_id,cloudScheduleFromRow(x));
  const byId=new Map((r.data||[]).map(x=>[x.user_id,x]));
  if(!r.error){known.push(...ids);ratings.push(...(r.data||[]))}
  if(!r.error)for(const id of ids){marketSellerCache.delete(id);marketSellerCache.set(id,{profile:profiles.get(id),schedule:schedules.get(id),rating:byId.get(id),ratingKnown:true,time:Date.now()});}
  while(marketSellerCache.size>MARKET_SELLER_CACHE_LIMIT)marketSellerCache.delete(marketSellerCache.keys().next().value);
 }
 return {products:rows.map(row=>{const p=marketProduct(row,profiles.get(row.seller_id));p.schedule=schedules.get(row.seller_id)||{mode:'active'};p.marketFull=Object.hasOwn(row,'description');return p}),ratings,known}
}
function marketPrune(){
 const keep=new Set([...marketScopeIds,...marketPinned()]);for(const x of marketCache.values())for(const p of x.products)keep.add(p.cloudId);
 for(const s of subScreens){for(const i of [s.detail,s.publicSeller])if(Number.isInteger(i)&&i>=0&&db.products[i]?.cloudId)keep.add(db.products[i].cloudId)}
 if(Number.isInteger(publicSeller)&&publicSeller>=0&&db.products[publicSeller]?.cloudId)keep.add(db.products[publicSeller].cloudId);
 for(const [id,i] of cloudMarketIndices){const p=db.products[i];if(p&&!keep.has(id)&&!p.marketEvicted)db.products[i]={cloud:true,cloudId:id,sellerId:p.sellerId,name:p.name,icon:p.icon,active:false,qty:0,marketEvicted:true}}
}
function marketStore(result){
 for(const p of result.products){let i=cloudMarketIndices.get(p.cloudId);if(i===undefined){i=db.products.length;cloudMarketIndices.set(p.cloudId,i);db.products.push({...p})}else{const old=db.products[i],next={...p};if(!p.marketFull&&old?.marketFull){next.photoPath=old.photoPath;next.description=old.description;next.marketFull=true}db.products[i]=next}}
 for(const id of result.known){cloudRatingSummary.delete(id+':seller');cloudRatingKnown.add(id)}
 for(const r of result.ratings)cloudRatingSummary.set(r.user_id+':'+r.role,r)
}
async function marketLoadProductIds(ids){
 if(!cloudReady||!cloudClient||!ids.length)return;
 const uid=cloudUser?.id,auth=cloudAuthGeneration,still=()=>cloudUser?.id===uid&&cloudAuthGeneration===auth;
 const raw=await marketRead({kind:'product',ids,full:true,demo:true},uid,null,still);if(!still())return;
 const enriched=await marketHydrate(raw.rows,uid,null,still);if(!still()||!enriched)return;
 marketStore(enriched);const found=new Set(raw.rows.map(p=>p.id));for(const id of ids){const i=cloudMarketIndices.get(id);if(i!==undefined&&!found.has(id))db.products[i].active=false}cloudMarketReady=true;
}
async function cloudLoadMarket(force=true){
 if(!cloudReady||!cloudClient||navigator.onLine===false)return;
 const scope=marketScope(),key=marketKey(scope),pins=marketPinned(),pinKey=JSON.stringify(pins),uid=cloudUser?.id;
 if(cloudMarketLoading&&marketPending?.key===key&&marketPending.pinKey===pinKey&&marketPending.epoch===cloudMarketEpoch)return;
 if(!force&&marketFailed?.key===key&&Date.now()-marketFailed.time<15000)return;
 if(!force&&marketCurrent?.key===key&&marketCurrent.pinKey===pinKey&&Date.now()-marketCurrent.time<MARKET_CACHE_MS&&!cloudMarketError)return;
 if(scope.kind==='idle'){if(marketAbort)marketAbort.abort();marketPending=null;cloudMarketLoading=false;cloudMarketEpoch++;marketScopeIds=new Set();marketCurrent=null;return}
 if(marketAbort)marketAbort.abort();const controller=new AbortController();marketAbort=controller;
 const epoch=++cloudMarketEpoch;marketPending={key,pinKey,epoch};cloudMarketLoading=true;cloudMarketError=false;const indicator=$('marketFetchStatus');if(indicator)indicator.textContent='Ielādē piedāvājumus…';
 const still=()=>epoch===cloudMarketEpoch&&cloudUser?.id===uid&&!controller.signal.aborted;
 let cityRadiusChanged=false;const perfStart=performance.now();
 try{
  let data=force?null:marketCache.get(key);
  if(!data||Date.now()-data.time>=MARKET_CACHE_MS){
   if(scope.kind==='world'){
    const summary=await mapWorldSummaryRequest();
    if(!still())return;
    if(!Array.isArray(summary))throw Error('world summary unavailable');
    data={products:[],ratings:[],known:[],worldRows:summary,truncated:false,time:Date.now()};
   }
   if(!data||Date.now()-data.time>=MARKET_CACHE_MS){
   let raw=await marketRead(scope,uid,controller.signal,still);if(!still())return;
   // If the wider zone hits the cap, prioritize the actual viewport over the surrounding reserve.
   if(scope.kind==='viewport'&&raw.truncated&&scope.inner?.length){
    const focus=await marketRead({...scope,boxes:scope.inner},uid,controller.signal,still);if(!still())return;
    const merged=new Map(focus.rows.map(p=>[p.id,p]));
    for(const p of raw.rows){if(merged.size>=MARKET_LIMIT)break;if(!merged.has(p.id))merged.set(p.id,p)}
    raw={rows:[...merged.values()],truncated:true}
   }
   const enriched=await marketHydrate(raw.rows,uid,controller.signal,still,force);if(!still()||!enriched)return;
   data={...enriched,truncated:raw.truncated,time:Date.now()};
   }
   marketCache.delete(key);marketCache.set(key,data);while(marketCache.size>8)marketCache.delete(marketCache.keys().next().value)
  }
  const visible=new Set(data.products.map(p=>p.cloudId)),need=pins.filter(id=>!visible.has(id)||!scope.full);
  let extra=null;
  if(need.length){const raw=await marketRead({kind:'product',ids:need,full:true,demo:true},uid,controller.signal,still);if(!still())return;extra=await marketHydrate(raw.rows,uid,controller.signal,still);if(!still()||!extra)return}
  if(!still()||marketKey(marketScope())!==key)return;
  marketStore(data);if(extra){marketStore(extra);const got=new Set(extra.products.map(p=>p.cloudId));for(const id of need){const i=cloudMarketIndices.get(id);if(i!==undefined&&!got.has(id))db.products[i].active=false}}
  if(marketCurrent?.key===key&&!data.truncated)for(const id of marketScopeIds)if(!visible.has(id)&&!pins.includes(id)){const i=cloudMarketIndices.get(id);if(i!==undefined)db.products[i].active=false}
  marketFailed=null;marketScopeIds=visible;marketCurrent={scope,key,pinKey,time:data.time,worldRows:data.worldRows||null};marketTruncated=data.truncated;cloudMarketReady=true;marketPrune();cityRadiusChanged=nearbyAdvanceCityAuto(data,scope);
  if($('cloudWatchSettings'))cloudPaintWatches(true);
 }catch(e){if(still()){connectionReadFailure(e);cloudMarketError=true;marketFailed={key,time:Date.now()}}}
 finally{if(still()){laukurPerfRecord(scope.kind==='world'?'world':'market',perfStart,!cloudMarketError);cloudMarketLoading=false;marketPending=null;marketAbort=null;cloudPaintMarket();if(cityRadiusChanged&&page===0&&nearbyScope==='city')nearbyFocusCity();if(marketKey(marketScope())!==key)marketScheduleLoad()}}
}

function cloudMarketStatus(){
  if(!cloudReady)return '<p class="nearby-note" role="status">Savienojamies ar kontu…</p>';
  
  return '<div class="nearby-note" role="status">'+(cloudMarketError?'Neizdevās ielādēt īstos piedāvājumus.':cloudMarketLoading?'Ielādē piedāvājumus…':'Aktīvie piedāvājumi no KlauKur pārdevējiem.')+(cloudMarketError? ' <button type="button" onclick="cloudLoadMarket(true)" '+(cloudMarketLoading?'disabled':'')+'>Mēģināt vēlreiz</button>':'')+'</div>';
}
function cloudOfferDetail(i){
  const p=db.products[i];if(!p||!cloudContextVisible(i))return '<button onclick="backSubScreen()">‹ Atpakaļ</button><article><p>Piedāvājums šobrīd nav pieejams.</p>'+(p?cloudFeedbackHTML(p.cloudId):'')+'</article>';
  return '<button onclick="backSubScreen()">‹ Atpakaļ</button><article>'+offerProductVisual(p,'large')+'<h2>'+esc(p.name)+'</h2>'+sellerProfileLink(i)+' · '+esc(p.place)+(precisePickup(p)?'<small class="pickup-tag">📍 Pārdevēja norādīts saņemšanas punkts</small>':'<small>Saņemšanas koordinātas nav norādītas.</small>')+'<p>€'+p.price.toFixed(2)+' / '+esc(p.unit)+' · Pieejams: '+p.qty+' '+esc(p.unit)+'</p>'+productDescriptionHTML(p,true)+(cloudUser?cloudControls(i):nearbyDemoControls(i))+(cloudUser&&!myPublication(p)?cloudProductWatchButton(p.name):'')+(cloudUser&&cloudTrip.has(p.cloudId)?'<button class="wide" onclick="cloudPlanTrip()">🚗 Izveidot maršrutu</button><button onclick="backSubScreen()">Turpināt produktu atlasi</button>':'')+'</article>';
}

function cloudOpenSellerFromOrder(id){
 const o=cloudOrderById(id);if(!cloudUser||!o||o.buyer_id!==cloudUser.id)return;
 cloudOpenSellerIdentity(o.seller_id,o.seller_name,o.id);
}
function cloudOpenFollowedSeller(sid){
 if(!cloudUser||!cloudFollowEntry(sid))return;
 const o=cloudOrders.find(x=>x.buyer_id===cloudUser.id&&x.seller_id===sid);
 cloudOpenSellerIdentity(sid,cloudFollowName(sid),o?.id||null);
}
function cloudOpenSellerIdentity(sid,fallback,reservationId=null){
 if(!cloudUser||!sid)return;
 const cached=db.products.find(p=>p.cloud&&p.sellerId===sid);
 const source={kind:'cloud-seller',cloud:true,sellerId:sid,seller:cached?.seller||fallback||'Pārdevējs',sellerDescription:cached?.sellerDescription||'',schedule:cached?.schedule||null,reservationId,loading:true,error:false,unavailable:false};
 pushSubScreen();publicSeller=source;detail=-1;render();window.scrollTo(0,0);
 cloudLoadSellerIdentity(source);cloudLoadMarket();cloudLoadReviews();cloudLoadWatches();
}
async function cloudLoadSellerIdentity(source){
 if(!cloudUser||!cloudClient||source?.kind!=='cloud-seller')return;
 const uid=cloudUser.id,auth=cloudAuthGeneration;source.loading=true;source.error=false;source.unavailable=false;if(publicSeller===source)render();
 try{
  const [profile,schedule]=await Promise.all([
   cloudClient.from('seller_public_profiles').select('seller_id,display_name,farm,description').eq('seller_id',source.sellerId).maybeSingle(),
   cloudClient.from('seller_availability').select(CLOUD_SCHEDULE_COLS).eq('seller_id',source.sellerId).maybeSingle()
  ]);
  if(cloudUser?.id!==uid||auth!==cloudAuthGeneration)return;
  if(profile.error||schedule.error)throw profile.error||schedule.error;
  if(profile.data){source.seller=profile.data.farm?.trim()||profile.data.display_name?.trim()||source.seller;source.sellerDescription=profile.data.description||''}
  else source.unavailable=true;
  source.schedule=schedule.data?cloudScheduleFromRow(schedule.data):profile.data?{mode:'active'}:null;
 }catch(e){if(cloudUser?.id===uid&&auth===cloudAuthGeneration)source.error=true}
 finally{if(cloudUser?.id===uid&&auth===cloudAuthGeneration){source.loading=false;if(publicSeller===source)render()}}
}
function cloudRetrySellerIdentity(){if(publicSeller?.kind==='cloud-seller')cloudLoadSellerIdentity(publicSeller)}
function cloudSellerContact(source,products){
 if(myPublication(source))return '';
 if(!cloudUser)return '<button type="button" class="contact-button" onclick="guestLoginPrompt(\'Pieraksties, lai rakstītu pārdevējam.\')">💬 Rakstīt pārdevējam</button>';
 const o=source.reservationId?cloudOrderById(source.reservationId):cloudOrders.find(x=>x.buyer_id===cloudUser?.id&&x.seller_id===source.sellerId);
 const sourceIndex=typeof publicSeller==='number'&&db.products[publicSeller]?.cloud?publicSeller:products[0]?.i;
 const button=o&&o.buyer_id===cloudUser?.id&&o.seller_id===source.sellerId?'<button type="button" class="contact-button" data-reservation="'+esc(o.id)+'" onclick="cloudChatReservation(this.dataset.reservation)">💬 Rakstīt pārdevējam</button>':Number.isInteger(sourceIndex)&&sourceIndex>=0?'<button type="button" class="contact-button" onclick="cloudChatProduct('+sourceIndex+')">💬 Rakstīt pārdevējam</button>':'';
 return '<div class="favorite-actions">'+cloudFollowButton(source.sellerId)+button+'</div>';
}
function cloudSellerPublicPage(source){
 const products=db.products.map((p,i)=>({...p,i})).filter(p=>p.cloud&&p.sellerId===source.sellerId&&marketInScope(p)&&offerVisible(p.i)&&cloudScheduleNow(p));
 const name=String(source.seller||'Pārdevējs'),status=source.loading?'<small role="status">Ielādē profilu…</small>':source.error?'<p class="cloud-status">Neizdevās atjaunot profilu. <button type="button" class="edit-repeat" onclick="cloudRetrySellerIdentity()">Atjaunot</button></p>':source.unavailable?'<p class="profile-note">Publiskā profila informācija pašlaik nav pieejama.</p>':'';
 return '<button onclick="backSubScreen()">‹ Atpakaļ</button><article><div class="public-profile-top"><div class="profile-avatar" aria-hidden="true">'+esc(name.slice(0,1).toUpperCase())+'</div><div><h2>'+esc(name)+'</h2><small>Publiskais pārdevēja profils</small>'+cloudRatingHTML(source.sellerId,'seller',true)+'</div></div>'+status+(source.sellerDescription?'<p>'+esc(source.sellerDescription)+'</p>':'')+(source.schedule?'<p>'+esc(scheduleDescription(sellerSchedule(source).settings))+'</p>':'')+cloudSellerContact(source,products)+'</article><h3>Aktīvie piedāvājumi</h3>'+(products.map(p=>'<article><b>'+esc(p.icon)+' '+esc(p.name)+'</b><p>'+esc(p.place)+' · €'+p.price.toFixed(2)+' / '+esc(p.unit)+' · '+p.qty+' '+esc(p.unit)+'</p><button onclick="openSellerProduct('+p.i+')">Skatīt produktu</button></article>').join('')||(source.loading||cloudMarketLoading||!marketScopeReady()&&!cloudMarketError?'<p>Ielādē piedāvājumus…</p>':(cloudMarketError?'<p>Neizdevās ielādēt piedāvājumus. <button type="button" onclick="cloudLoadMarket()">Atjaunot</button></p>':'<p>Pašlaik nav aktīvu piedāvājumu.'+(cloudUser&&!myPublication(source)?' Vari sekot pārdevējam, lai saņemtu paziņojumu par jauniem produktiem.':'')+'</p>')));
}

function cloudRouteOfferCard(p){
  const eta=offerArrivalEstimate(p);
  return '<article class="route-offer" id="routeOffer'+p.i+'"><div class="route-offer-heading">'+offerProductVisual(p,'route')+'<div class="route-offer-main"><b>'+esc(p.name)+'</b>'+sellerProfileLink(p.i)+'<small class="pickup-location">📍 '+esc(p.place)+' · '+routeKm(p.routeKm)+' no maršruta</small><small>Pieejams: '+p.qty+' '+esc(p.unit)+'</small><small>'+esc(scheduleDescription(sellerSchedule(p).settings))+(eta?' · ap '+esc(eta.toLocaleTimeString('lv-LV',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Riga'})):'')+'</small></div><div class="route-price">€'+p.price.toFixed(2)+'<small>/ '+esc(p.unit)+'</small></div></div>'+productDescriptionHTML(p,true)+cloudControls(p.i,false,true)+'</article>';
}


let cloudBuyerHistoryOpen=false,cloudOrders=[],cloudOrdersBusy=false,cloudOrdersReady=false,cloudOrdersError=false,cloudOrdersEpoch=0,cloudOrderAction=false,cloudOrderMessage='',cloudOrderFeedbackId=null,cloudOrderFeedbackError=false,cloudTrip=new Map(),cloudQty=new Map(),cloudPendingIds=new Map(),cloudSeenNotices=new Set();
let cloudNoticeReadReady=false,cloudNoticeReadLoading=false,cloudNoticeReadVersion=0,cloudNoticeSyncing=false,cloudNoticePending=new Set();
const CLOUD_ORDER_COLS='id,transaction_number,product_id,buyer_id,seller_id,quantity,price_cents,product_name,unit,icon,area,latitude,longitude,buyer_name,seller_name,pickup_eta,status,created_at,updated_at,cancelled_by,cancellation_reason,is_demo';
let cloudCancelTarget=null;
const cloudStatusLabels={pending:'Gaida apstiprinājumu',confirmed:'Apstiprināts',rejected:'Noraidīts',cancelled:'Atcelts',received:'Saņemts'};
let cloudPaymentTests=new Map(),cloudPaymentTestVersion=0,cloudPaymentTestLoading=false,cloudPaymentTestReady=false;
let cloudApprovalPolicy=null,cloudApprovalPolicyLoading=false,cloudApprovalPolicyLoadedAt=0,cloudApprovalClockOffset=0,cloudQuickId=null,cloudQuickDrag=null,cloudQuickCheckBusy=false;const cloudQuickDismissed=new Set();
let cloudProblemNotices=[],cloudProblemNoticeVersion=0,cloudProblemNoticeLoading=false,cloudProblemNoticeSyncing=false,cloudProblemNoticeSeen=new Set(),cloudProblemNoticePending=new Set();
let cloudProblemReports=new Map(),cloudProblemLoading=false,cloudProblemReady=false,cloudProblemVersion=0,cloudProblemTarget=null,cloudProblemSubmitting=false;
const cloudProblemLabels={open:'Jauns',reviewing:'Tiek izskatīts',resolved:'Atrisināts',closed:'Slēgts'};
function resetCloudReservations(){sellerIncomeReset();buyerTripReset();resetCloudQuick();cloudApprovalPolicy=null;cloudApprovalPolicyLoading=false;cloudApprovalPolicyLoadedAt=0;cloudApprovalClockOffset=0;cloudPaymentTestReady=false;resetCloudProblemNotices();cloudProblemVersion++;cloudProblemReports.clear();cloudProblemReady=false;cloudProblemLoading=false;cloudProblemSubmitting=false;cloudCloseProblem();cloudPaymentTestVersion++;cloudPaymentTestLoading=false;cloudPaymentTests.clear();correctionHelpOpen.clear();correctionDrafts.clear();correctionReasonDrafts.clear();correctionBusy.clear();correctionMessages.clear();
 cloudCancelTarget=null;if($('cloudCancelDialog')?.open)$('cloudCancelDialog').close();
 cloudBuyerHistoryOpen=false;cloudSellerHistoryOpen=false;cloudOrdersEpoch++;cloudOrders=[];cloudOrdersBusy=false;cloudOrdersReady=false;cloudOrdersError=false;cloudOrdersLastFull=0;cloudOrderAction=false;cloudOrderMessage='';cloudOrderFeedbackId=null;cloudOrderFeedbackError=false;cloudTrip.clear();cloudQty.clear();cloudPendingIds.clear();cloudNoticeReadVersion++;cloudNoticeReadReady=false;cloudNoticeReadLoading=false;cloudNoticeSyncing=false;cloudSeenNotices.clear();cloudNoticePending.clear();cloudRestoreNoticePending();
}
function cloudNoticeKey(o){return o.id+':'+o.status}
function cloudNoticeStorageKey(){return 'laukur-reservation-notice-pending-v1:'+cloudUser.id}
function cloudRestoreNoticePending(){
 if(!cloudUser)return;
 try{const keys=JSON.parse(localStorage.getItem(cloudNoticeStorageKey())||'[]');if(Array.isArray(keys))for(const key of keys)if(typeof key==='string'&&/^[0-9a-f-]{36}:(pending|received|cancelled|confirmed|rejected)$/.test(key)){cloudNoticePending.add(key);cloudSeenNotices.add(key)}}catch(e){}
}
function cloudStoreNoticePending(){
 if(!cloudUser)return;
 try{const key=cloudNoticeStorageKey();if(cloudNoticePending.size)localStorage.setItem(key,JSON.stringify([...cloudNoticePending]));else localStorage.removeItem(key)}catch(e){}
}
async function cloudLoadNoticeReads(){
 if(!cloudUser||!cloudClient||cloudNoticeReadLoading)return;
 const uid=cloudUser.id,v=cloudNoticeReadVersion,still=()=>cloudUser?.id===uid&&v===cloudNoticeReadVersion;cloudNoticeReadLoading=true;
 try{
  const keys=[];
  for(let off=0;;off+=200){
   const {data,error}=await cloudClient.from('reservation_notice_reads').select('reservation_id,status,read_at').order('reservation_id').order('status').range(off,off+199);
   if(!still())return;if(error)throw error;
   for(const row of data||[]){const key=row.reservation_id+':'+row.status;keys.push(key);inboxRememberRead('reservation:'+key,row.read_at,true)}
   if(!data||data.length<200)break;
  }
  for(const key of keys){cloudSeenNotices.add(key);cloudNoticePending.delete(key)}
  cloudStoreNoticePending();cloudNoticeReadReady=true;updateInboxBadges();if($('inboxDialog').open&&inboxView==='notices')cloudOpenNotices(true);
 }catch(e){console.warn('KlauKur: neizdevās ielādēt paziņojumu statusu',e)}
 finally{if(still()){cloudNoticeReadLoading=false;cloudSyncNoticeReads()}}
}
async function cloudSyncNoticeReads(){
 if(!cloudUser||!cloudClient||cloudNoticeSyncing||!cloudOrdersReady||!cloudNoticePending.size)return;
 const uid=cloudUser.id,v=cloudNoticeReadVersion,still=()=>cloudUser?.id===uid&&v===cloudNoticeReadVersion;cloudNoticeSyncing=true;
 try{
  while(still()&&cloudNoticePending.size){
   const ids=new Set(cloudOrders.map(o=>o.id));
   for(const key of cloudNoticePending)if(!ids.has(key.split(':')[0]))cloudNoticePending.delete(key);
   cloudStoreNoticePending();const batch=[...cloudNoticePending].slice(0,100);if(!batch.length)break;
   const payload=batch.map(key=>{const [reservation_id,status]=key.split(':');return {reservation_id,status}});
   const {error}=await cloudClient.from('reservation_notice_reads').upsert(payload,{onConflict:'user_id,reservation_id,status',ignoreDuplicates:true,defaultToNull:false});
   if(!still())return;if(error)throw error;
   for(const key of batch)cloudNoticePending.delete(key);cloudStoreNoticePending();
  }
 }catch(e){console.warn('KlauKur: paziņojuma statuss vēl nav sinhronizēts',e)}
 finally{if(still())cloudNoticeSyncing=false}
}
function cloudMarkReservationNotices(rows){
 if(!cloudUser)return;
 let changed=false;
 for(const o of rows){const key=cloudNoticeKey(o);if(!cloudSeenNotices.has(key)){cloudSeenNotices.add(key);cloudNoticePending.add(key);inboxRememberRead('reservation:'+key);changed=true}}
 if(changed)cloudStoreNoticePending();cloudSyncNoticeReads();
}

function cloudApprovalNow(){return Date.now()+cloudApprovalClockOffset}
async function cloudLoadApprovalPolicy(){
 if(!cloudUser||!cloudClient||cloudApprovalPolicyLoading||Date.now()-cloudApprovalPolicyLoadedAt<60000)return;
 const uid=cloudUser.id,gen=cloudAuthGeneration,start=Date.now();cloudApprovalPolicyLoading=true;
 try{
  const {data,error}=await cloudClient.from('laukur_reservation_expiry_rules').select('enabled_from,pending_hours,grace_hours,max_days,server_now').single();
  if(error)throw error;if(cloudUser?.id!==uid||cloudAuthGeneration!==gen)return;
  if(!data||!Number.isFinite(Date.parse(data.enabled_from))||!Number.isFinite(Date.parse(data.server_now))||![data.pending_hours,data.grace_hours,data.max_days].every(Number.isFinite))return;
  const changed=JSON.stringify(cloudApprovalPolicy)!==JSON.stringify([data.enabled_from,data.pending_hours,data.grace_hours,data.max_days]);
  cloudApprovalPolicy=[data.enabled_from,data.pending_hours,data.grace_hours,data.max_days];cloudApprovalClockOffset=Date.parse(data.server_now)-(start+Date.now())/2;cloudApprovalPolicyLoadedAt=Date.now();
  if(changed)cloudPaintOrders();
 }catch(e){if(cloudUser?.id===uid&&cloudAuthGeneration===gen)console.warn('KlauKur: termiņi nav ielādēti')}
 finally{if(cloudUser?.id===uid&&cloudAuthGeneration===gen)cloudApprovalPolicyLoading=false}
}
function cloudApprovalDeadline(o,p=cloudPaymentTests.get(o.id)){
 if(!cloudApprovalPolicy||o.status!=='pending')return null;
 const [enabled,hours,grace,days]=cloudApprovalPolicy,created=Date.parse(o.created_at),pickup=Date.parse(o.pickup_eta),capture=Date.parse(p?.capture_before);
 if(!Number.isFinite(created)||created<Date.parse(enabled))return null;
 return Math.min(created+hours*3600000,Number.isFinite(pickup)?pickup+grace*3600000:created+days*86400000,Number.isFinite(capture)?capture:Infinity);
}
function approvalTimeText(ms){
 if(ms<=0)return 'Apstiprināšanas termiņš beidzies';
 const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60);
 return 'Atlicis: '+(h?h+' h ':'')+(h||m?m+' min ': '')+(!h?s%60+' sek':'');
}
function approvalCountdownHTML(deadline){
 if(deadline===null)return '';
 return '<small class="approval-countdown" data-approval-deadline="'+deadline+'">'+esc(approvalTimeText(deadline-cloudApprovalNow()))+'</small>';
}
function paintApprovalDeadlines(){
 const now=cloudApprovalNow();
 document.querySelectorAll('[data-approval-deadline]').forEach(el=>{
  const remaining=Number(el.dataset.approvalDeadline)-now,text=approvalTimeText(remaining);if(el.textContent!==text)el.textContent=text;
  el.dataset.urgent=String(remaining<3600000);el.dataset.expired=String(remaining<=0);
  if(remaining<=0){const btn=el.parentElement?.querySelector('[data-approval-confirm]');if(btn)btn.disabled=true}
 });
}
function cloudQuickRemaining(o,now=cloudApprovalNow()){
 if(!o||o.is_demo||o.status!=='pending'||o.seller_id!==cloudUser?.id)return 0;
 const created=Date.parse(o.created_at);
 return Number.isFinite(created)&&created<=now+2000?Math.max(0,Math.min(60000,created+60000-now)):0;
}
function cloudSellerCanApprove(o,p=cloudPaymentTests.get(o.id)){
 if(!o||o.is_demo||o.status!=='pending'||o.seller_id!==cloudUser?.id||!connectionReady())return false;
 const now=cloudApprovalNow(),deadline=cloudApprovalDeadline(o,p);
 if(deadline!==null&&deadline<=now)return false;
 return !p||p.status==='authorized'&&!p.release_requested_at&&Date.parse(p.capture_before)>now&&(!o.pickup_eta||Date.parse(o.pickup_eta)<Date.parse(p.capture_before));
}
function resetCloudQuick(){
 cloudQuickId=null;cloudQuickDrag=null;cloudQuickCheckBusy=false;cloudQuickDismissed.clear();const box=$('quickRequest');if(box){box.hidden=true;box.innerHTML=''}
}
function quickSwipeReset(){
 cloudQuickDrag=null;$('quickSwipeTrack')?.style.setProperty('--swipe-x','0px');
}
function cloudQuickDismiss(){
 if(cloudQuickId)cloudQuickDismissed.add(cloudQuickId);quickSwipeReset();cloudQuickId=null;const box=$('quickRequest');box.hidden=true;box.innerHTML='';cloudQuickTick();
}
function cloudQuickBuild(o){
 const box=$('quickRequest'),eta=o.pickup_eta?'<p class="quick-request-eta">Plānotā ierašanās: '+esc(new Date(o.pickup_eta).toLocaleString('lv-LV',{timeZone:'Europe/Riga',dateStyle:'short',timeStyle:'short'}))+'</p>':'';
 box.innerHTML='<div class="quick-request-head"><strong>Jauns pieprasījums</strong><span class="quick-request-clock" id="quickRequestClock"></span><button type="button" class="quick-request-close" onclick="cloudQuickDismiss()" aria-label="Aizvērt ātro pieprasījumu">×</button></div><div class="quick-request-bar" aria-hidden="true"><span id="quickRequestBar"></span></div><p class="quick-request-buyer">'+esc(o.buyer_name||'Pircējs')+'</p><div class="quick-request-product"><span aria-hidden="true">'+esc(o.icon||'🧺')+'</span><div><b>'+esc(o.product_name)+'</b><small>'+esc(o.quantity)+' '+esc(o.unit)+'</small></div><strong>€'+(Number(o.quantity)*Number(o.price_cents)/100).toFixed(2)+'</strong></div>'+eta+'<div class="quick-swipe" id="quickSwipeTrack"><span class="quick-swipe-label" id="quickSwipeLabel">Pavelc, lai apstiprinātu</span><button type="button" id="quickSwipeHandle" class="quick-swipe-handle" aria-label="Pavelc pa labi, lai apstiprinātu. Ar tastatūru nospied Enter." onpointerdown="quickSwipeStart(event)" onpointermove="quickSwipeMove(event)" onpointerup="quickSwipeFinish(event)" onpointercancel="quickSwipeReset()" onlostpointercapture="quickSwipeReset()" onclick="if(event.detail===0)cloudQuickConfirm()">→</button></div><p class="quick-request-hint" id="quickRequestHint">Pēc minūtes pieprasījums paliks sadaļā Pārdot.</p>';
}
async function cloudQuickCheckNew(){
 if(!cloudUser||!cloudClient||!cloudOrdersReady||cloudOrdersBusy||cloudQuickCheckBusy||document.hidden||navigator.onLine===false)return;
 const uid=cloudUser.id,gen=cloudAuthGeneration;cloudQuickCheckBusy=true;
 try{
  const {data,error}=await cloudClient.from('reservations').select('id').eq('seller_id',uid).eq('status','pending').gte('created_at',new Date(cloudApprovalNow()-62000).toISOString()).order('created_at',{ascending:false}).limit(30);
  if(cloudUser?.id!==uid||cloudAuthGeneration!==gen)return;
  if(!error&&data?.some(r=>!cloudOrders.some(o=>o.id===r.id))){cloudLoadReservations();return}
  // A small foreground check catches the seller's just-completed transactions between normal refreshes.
  const confirmed=cloudOrders.filter(o=>o.seller_id===uid&&o.status==='confirmed').map(o=>o.id).slice(0,100);
  if(confirmed.length){
   void pickupCodePoll();
   const {data:completed,error:completedError}=await cloudClient.from('reservations').select('id').eq('seller_id',uid).eq('status','received').in('id',confirmed).limit(100);
   if(!completedError&&cloudUser?.id===uid&&cloudAuthGeneration===gen&&completed?.some(r=>cloudOrderById(r.id)?.status==='confirmed'))cloudLoadReservations(false);
  }
 }catch(e){}finally{if(cloudUser?.id===uid&&cloudAuthGeneration===gen)cloudQuickCheckBusy=false}
}
function cloudQuickTick(){
 const box=$('quickRequest');if(!box)return;
 if(!cloudUser||!cloudOrdersReady||document.hidden){box.hidden=true;quickSwipeReset();return}
 for(const o of cloudOrders){if(cloudQuickRemaining(o)>0&&!cloudQuickDismissed.has(o.id))laukurReceiptOnce('request:'+o.id,'request')}
 if(document.querySelector('dialog[open]')){box.hidden=true;quickSwipeReset();return}
 const now=cloudApprovalNow(),eligible=o=>cloudQuickRemaining(o,now)>0&&!cloudQuickDismissed.has(o.id);
 let o=cloudOrders.find(x=>x.id===cloudQuickId&&eligible(x));
 if(!o){o=cloudOrders.filter(eligible).sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)||a.id.localeCompare(b.id))[0];
  quickSwipeReset();cloudQuickId=o?.id||null;
  if(!o){if(!box.hidden)box.hidden=true;if(box.firstChild)box.innerHTML='';return}cloudQuickBuild(o);
 }
 const ms=cloudQuickRemaining(o,now),ratio=Math.max(0,Math.min(1,ms/60000)),sec=Math.ceil(ms/1000),clock=$('quickRequestClock'),bar=$('quickRequestBar'),handle=$('quickSwipeHandle'),track=$('quickSwipeTrack'),label=$('quickSwipeLabel'),hint=$('quickRequestHint');
 if(!clock||!bar||!handle||!track||!label||!hint)return;
 box.hidden=false;laukurReceiptOnce('request:'+o.id,'request');const clockText=sec+' sek';if(clock.textContent!==clockText)clock.textContent=clockText;
 bar.style.width=ratio*100+'%';bar.style.backgroundColor='hsl('+Math.round(8+112*ratio)+' 49% 45%)';
 const ready=cloudPaymentTestReady&&cloudSellerCanApprove(o)&&!cloudOrderAction;
 if(handle.disabled===ready){handle.disabled=!ready;if(!ready)quickSwipeReset()}
 track.classList.toggle('is-disabled',!ready);
 const text=cloudOrderAction?'Apstrādā…':!cloudPaymentTestReady?'Pārbauda maksājumu…':ready?'Pavelc, lai apstiprinātu':cloudPaymentTests.get(o.id)?.status!=='authorized'?'Gaida maksājuma autorizāciju':'Apstiprināšana nav pieejama';
 if(label.textContent!==text)label.textContent=text;
}
function quickSwipeStart(e){
 if(e.button!==0||e.currentTarget.disabled||!cloudQuickId)return;
 const track=$('quickSwipeTrack'),width=Math.max(1,track.clientWidth-e.currentTarget.offsetWidth-6);
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);cloudQuickDrag={id:cloudQuickId,pointer:e.pointerId,x:e.clientX,width,progress:0};
}
function quickSwipeMove(e){
 const d=cloudQuickDrag;if(!d||d.pointer!==e.pointerId||d.id!==cloudQuickId)return;
 d.progress=Math.max(0,Math.min(1,(e.clientX-d.x)/d.width));$('quickSwipeTrack')?.style.setProperty('--swipe-x',(d.progress*d.width)+'px');
}
function quickSwipeFinish(e){
 const d=cloudQuickDrag;if(!d||d.pointer!==e.pointerId)return;quickSwipeMove(e);
 const done=d.progress>=0.9&&d.id===cloudQuickId;quickSwipeReset();if(done)cloudQuickConfirm();
}
async function cloudQuickConfirm(){
 const o=cloudOrders.find(x=>x.id===cloudQuickId);
 if(!cloudPaymentTestReady||!cloudQuickRemaining(o)||!cloudSellerCanApprove(o)||cloudOrderAction)return;
 quickSwipeReset();const handle=$('quickSwipeHandle');if(handle)handle.disabled=true;
 await cloudChangeStatus(o.id,'confirmed');cloudQuickTick();
}

function cloudPaintOrders(){
 paintPurchaseNavBadge();livePickupTick();livePickupPoll();paintSellRequestBadge();let el=$('cloudIncoming');if(el)el.innerHTML=cloudOrdersView(true);
 el=$('cloudBuyerOrders');if(el)el.innerHTML=cloudOrdersView(false);
 updateInboxBadges();if($('inboxDialog').open&&inboxView==='notices'&&cloudUser)cloudOpenNotices(true);paintApprovalDeadlines();cloudQuickTick();activeDriveSyncStatuses();
}
function paintPurchaseRefreshState(){const nav=$('nav');if(!nav)return;for(const button of nav.querySelectorAll('[data-guide-nav]')){const n=Number(button.dataset.guideNav),mode=n===0&&page===1?1:n,busy=navManualRefresh.has(mode)||n===2&&page===2&&!!cloudUser&&cloudOrdersBusy;button.setAttribute('aria-busy',String(busy))}}
let cloudOrdersLastFull=0;
function mergeReservationUpdates(existing,updates){
 const map=new Map(existing.map(o=>[o.id,o]));for(const row of updates)map.set(row.id,row);
 return [...map.values()].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||a.id.localeCompare(b.id));
}
async function cloudLoadReservations(force=true){
 if(!cloudUser||!cloudClient||cloudOrdersBusy||navigator.onLine===false)return;
 const user=cloudUser.id,epoch=++cloudOrdersEpoch,routeOrderReadyBefore=cloudOrdersReady&&!cloudOrdersError,perfStart=performance.now();cloudOrdersBusy=true;cloudOrdersError=false;paintPurchaseRefreshState();cloudLoadApprovalPolicy();
 try{
  let rows=[];
  const maxUpdated=cloudOrders.reduce((max,o)=>Math.max(max,Date.parse(o.updated_at)||0,Date.parse(o.created_at)||0),0);
  // An overlap covers equal timestamps and concurrent updates; full refresh still runs periodically and on every manual action.
  const incremental=!force&&cloudOrdersReady&&maxUpdated>0&&Date.now()-cloudOrdersLastFull<120000;
  for(let offset=0;;offset+=200){
   let q=cloudClient.from('reservations').select(CLOUD_ORDER_COLS);
   if(incremental)q=q.gte('updated_at',new Date(maxUpdated-120000).toISOString());
   const {data,error}=await connectionRead(q.order('created_at',{ascending:false}).order('id').range(offset,offset+199));
   if(epoch!==cloudOrdersEpoch||cloudUser?.id!==user)return;if(error)throw error;rows.push(...(data||[]));if(!data||data.length<200)break
  }
  if(incremental)rows=mergeReservationUpdates(cloudOrders,rows);else cloudOrdersLastFull=Date.now();
  if(cloudOrdersReady)cloudQueueCompletedReviews(cloudOrders,rows);
  const changed=JSON.stringify(rows.map(o=>[o.id,o.status]))!==JSON.stringify(cloudOrders.map(o=>[o.id,o.status]));cloudOrders=rows;cloudOrdersReady=true;connectionReconcileRequests(rows);cloudLoadPaymentTests();cloudLoadProblemReports();cloudLoadProblemNotices();cloudLoadNoticeReads();cloudSyncNoticeReads();cloudPruneTrip();cloudLoadReviews();for(const s of cloudTrip.values()){if(s.reservationId)continue;const p=db.products[s.i],o=rows.find(o=>o.product_id===p?.cloudId&&o.buyer_id===user&&o.status==='pending');if(o){s.reservationId=o.id;s.reservation=o}}if(changed&&$('cloudWatchSettings'))cloudPaintWatches(true);if(changed&&!cloudOrderAction){if(page===0||page===1||page===2)cloudRefreshSelection();if(page===0||page===1)cloudLoadMarket();if(page===3)cloudLoadProducts()}
  return true;
 }catch(e){if(epoch===cloudOrdersEpoch){cloudOrdersError=true;connectionReadFailure(e)}return false}
 finally{if(epoch===cloudOrdersEpoch&&cloudUser?.id===user){laukurPerfRecord('reservations',perfStart,!cloudOrdersError);cloudOrdersBusy=false;paintPurchaseRefreshState();cloudPaintOrders();buyerTripLoad();if(page===1&&routeCurrentStep()===4&&routeOrderReadyBefore!==(cloudOrdersReady&&!cloudOrdersError)){refreshRouteResults();routeSendDirectIfRequested()}}}
}
async function cloudLoadPaymentTests(){
 if(!cloudUser||!cloudClient||cloudPaymentTestLoading||navigator.onLine===false)return;
 const uid=cloudUser.id,v=cloudPaymentTestVersion,still=()=>cloudUser?.id===uid&&cloudPaymentTestVersion===v;cloudPaymentTestLoading=true;
 try{
  let rows=[];
  for(let off=0;;off+=200){
   const {data,error}=await connectionRead(cloudClient.from('reservation_payment_tests').select('id,reservation_id,provider,test_mode,amount_cents,currency,status,authorized_at,capture_before,captured_at,released_at,receipt_requested_at,release_requested_at,transfer_status,transfer_amount_cents,transferred_at,created_at,updated_at,correction_status,correction_revision,correction_amount_cents,capture_amount_cents,correction_reason,correction_note').order('created_at',{ascending:false}).order('id').range(off,off+199));
   if(!still())return;if(error)throw error;rows.push(...(data||[]));if(!data||data.length<200)break;
  }
  const next=new Map();for(const r of rows)if(r.test_mode===true&&!next.has(r.reservation_id))next.set(r.reservation_id,r);
  const changed=JSON.stringify([...next])!==JSON.stringify([...cloudPaymentTests]);cloudPaymentTests=next;const first=!cloudPaymentTestReady;cloudPaymentTestReady=true;
  if(changed||first)cloudPaintOrders();return true;
 }catch(e){if(still()){connectionReadFailure(e);diagnosticLog('payment','payment_load',diagnosticCode(e));console.warn('KlauKur: neizdevās ielādēt testa maksājumu statusu',e)}return false}
 finally{if(still())cloudPaymentTestLoading=false}
}
function stripeLoadJs(){
 if(typeof window.Stripe==='function')return Promise.resolve(window.Stripe);
 if(!stripeJsPromise)stripeJsPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://js.stripe.com/v3/';script.onload=()=>typeof window.Stripe==='function'?resolve(window.Stripe):reject(Error('Stripe kartes pārbaude nav pieejama.'));script.onerror=()=>reject(Error('Neizdevās ielādēt Stripe.'));document.head.appendChild(script)}).catch(e=>{stripeJsPromise=null;throw e});
 return stripeJsPromise;
}
async function stripePaymentAction(id,action,amount){
 const order=cloudOrderById(id),uid=cloudUser?.id,v=stripeSandboxVersion,still=()=>cloudUser?.id===uid&&v===stripeSandboxVersion;
 if(!uid||!cloudClient||!stripeSandboxAllowed||!order||![order.buyer_id,order.seller_id].includes(uid)||stripeAuthorizationActions.get(id)?.busy)return;
 if(action==='prepare'&&(order.buyer_id!==uid||order.status!=='pending'||!Number.isSafeInteger(amount)||['authorized','captured','cancelled','expired','refunded'].includes(cloudPaymentTests.get(id)?.status)))return;
 if(!connectionWriteAllowed())return;
 stripeAuthorizationActions.set(id,{busy:true,message:action==='release'?'Atbrīvojam testa summu…':'Sagatavojam testa autorizāciju…'});cloudPaintOrders();
 const invoke=async()=>{if(!connectionReady())throw Error('Savienojums pārtrūka. Pārbaudi darījuma statusu.');const {data,error}=await cloudClient.functions.invoke('stripe-payment-authorize',{body:{action,reservationId:id,consent:action==='prepare',expectedAmountCents:amount}});if(error){let message='Stripe testa darbība neizdevās.';try{const e=await error.context?.json();if(typeof e?.error==='string')message=e.error}catch(e){}throw Error(message)}if(data?.testMode!==true)throw Error('Nederīga Stripe testa atbilde.');return data};
 try{
  if(action==='release'){const d=await invoke();if(still())stripeAuthorizationActions.set(id,{message:d.released?'Testa summa atbrīvota.':'Gaidām Stripe apstiprinājumu par summas atbrīvošanu.'});return}
  const StripeClass=await stripeLoadJs();if(!still())return;
  let d=await invoke();if(!still())return;
  // The signed payment_intent.created event can arrive just after the first response.
  // Retry the same idempotent authorization session, never create a second payment.
  for(const delay of [800,1600,3200]){
   if(!d.awaitingWebhook)break;
   stripeAuthorizationActions.set(id,{busy:true,message:'Sagatavojam testa maksājumu…'});cloudPaintOrders();
   await new Promise(resolve=>setTimeout(resolve,delay));if(!still())return;
   const current=cloudOrderById(id),payment=cloudPaymentTests.get(id);
   if(current?.status!=='pending'||payment?.release_requested_at||['authorized','captured','cancelled','expired','refunded'].includes(payment?.status)){
    stripeAuthorizationActions.delete(id);return;
   }
   d=await invoke();if(!still())return;
  }
  if(d.awaitingWebhook){stripeAuthorizationActions.set(id,{message:'Stripe vēl apstrādā testa maksājumu. Ja statuss nemainās, pēc brīža turpini autorizāciju.'});return}
  if(!/^pk_test_/.test(d.publishableKey||'')||!/^pi_.*_secret_/.test(d.clientSecret||'')||d.amountCents!==amount||!/^pm_[A-Za-z0-9]+$/.test(d.paymentMethodId||''))throw Error('Nederīga Stripe autorizācijas sesija.');
  if(!connectionReady())throw Error('Savienojums pārtrūka. Pārbaudi darījuma statusu.');
  const stripe=StripeClass(d.publishableKey);
  const result=await stripe.confirmCardPayment(d.clientSecret,{payment_method:d.paymentMethodId});
  if(!still())return;
  if(result.error)throw Error(result.error.message||'Karte noraidīta. Mēģini vēlreiz.');
  stripeAuthorizationActions.set(id,{message:'Stripe apstrādā testa autorizāciju. Gaidām parakstītu apstiprinājumu.'});
 }catch(e){if(still()){connectionRequireSync(connectionTransportError(e));diagnosticLog('payment','authorize',diagnosticCode(e));stripeAuthorizationActions.set(id,{message:String(e?.message||'Darbība neizdevās.').slice(0,250)})}}
 finally{if(still()){const current=stripeAuthorizationActions.get(id);if(current?.busy)stripeAuthorizationActions.set(id,{message:current.message});cloudLoadPaymentTests();cloudLoadReservations();cloudPaintOrders()}}
}
async function stripeFinishPayment(id,amount){
 const order=cloudOrderById(id),payment=cloudPaymentTests.get(id),uid=cloudUser?.id,v=stripeSandboxVersion,still=()=>cloudUser?.id===uid&&v===stripeSandboxVersion;
 if(!uid||!cloudClient||!stripeSandboxAllowed||order?.buyer_id!==uid||!['confirmed','received'].includes(order.status)||!payment||!['authorized','captured'].includes(payment.status)||payment.release_requested_at||paymentFinalAmount(payment)!==amount||paymentCorrectionBlocked(payment)||stripeAuthorizationActions.get(id)?.busy)return;
 if(payment.status==='captured'&&payment.transfer_status==='transferred'||!connectionWriteAllowed())return;
 stripeAuthorizationActions.set(id,{busy:true,message:'Pabeidzam testa darījumu…'});cloudPaintOrders();
 try{
  const {data,error}=await cloudClient.functions.invoke('stripe-payment-finish',{body:{action:'capture',reservationId:id,receiptConfirmed:true,expectedAmountCents:amount}});
  if(!still())return;
  if(error){let message='Testa maksājumu nevarēja pabeigt.';try{const e=await error.context?.json();if(typeof e?.error==='string')message=e.error}catch(e){}throw Error(message)}
  if(data?.testMode!==true)throw Error('Nederīga testa maksājuma atbilde.');
  stripeAuthorizationActions.set(id,{message:data.transferred?'Testa darījums pabeigts.':'Gaidām Stripe apstiprinājumu.'});
 }catch(e){if(still()){connectionRequireSync(connectionTransportError(e));diagnosticLog('payment','capture',diagnosticCode(e));stripeAuthorizationActions.set(id,{message:String(e?.message||'Testa darbība neizdevās.').slice(0,250)})}}
 finally{if(still()){const current=stripeAuthorizationActions.get(id);if(current?.busy)stripeAuthorizationActions.set(id,{message:current.message});cloudLoadReservations();cloudLoadPaymentTests();cloudPaintOrders()}}
}
const correctionHelpOpen=new Set(),correctionDrafts=new Map(),correctionReasonDrafts=new Map(),correctionBusy=new Set(),correctionMessages=new Map();
function paymentFinalAmount(p){return Number(p.capture_amount_cents??(p.correction_status==='approved'?p.correction_amount_cents:p.amount_cents))}
function paymentCorrectionBlocked(p){return ['pending','rejected'].includes(p?.correction_status)}
function correctionAvailable(o,p){return !!(stripeSandboxAllowed&&p?.test_mode&&p.status==='authorized'&&o.status==='confirmed'&&!p.receipt_requested_at&&!p.release_requested_at&&Date.parse(p.capture_before)>Date.now()&&p.amount_cents>50)}
function sellerCorrectionPending(o){const p=cloudPaymentTests.get(o.id);return o.status==='confirmed'&&p?.status==='authorized'&&!p.release_requested_at&&!p.receipt_requested_at&&Date.parse(p.capture_before)>Date.now()&&p.correction_status==='pending'}
function correctionStatusText(p){return ({pending:'Gaida pārdevēja apstiprinājumu',approved:'Abas puses apstiprinājušas',rejected:'Pārdevējs noraidīja korekciju',withdrawn:'Korekcija atsaukta'})[p?.correction_status]||''}
const correctionReasonLabels={quantity:'Daudzums',quality:'Kvalitāte',other:'Cits iemesls'};
function correctionReasonText(reason,note){return reason?(correctionReasonLabels[reason]||'Nav norādīts')+(note?' — '+note:''):''}
function correctionRememberReason(form){const reason=form.elements.reason.value,note=form.elements.note.value;form.elements.note.required=reason==='other';correctionReasonDrafts.set(form.dataset.id,{reason,note})}
function correctionHelp(o,p,seller){
 if(!p||(seller&&!correctionStatusText(p))||(!correctionAvailable(o,p)&&!correctionStatusText(p)))return '';
 const id=esc(o.id),active=correctionAvailable(o,p),busy=correctionBusy.has(o.id)?'disabled':'',status=correctionStatusText(p),amount=p.correction_amount_cents,rev=Number(p.correction_revision||0);
 let body='<p><b>Rezervēts: '+esc(cloudAdminMoney(p.amount_cents))+'</b></p>';
 if(status)body+='<p>'+esc(status)+(amount!=null?' · '+esc(cloudAdminMoney(amount)):'')+'</p>';
 if(p.correction_reason)body+='<small><b>Iemesls:</b> '+esc(correctionReasonText(p.correction_reason,p.correction_note))+'</small>';
 if(amount!=null)body+='<small>Starpība: '+esc(cloudAdminMoney(p.amount_cents-amount))+(['captured','refunded'].includes(p.status)?' atbrīvota.':['cancelled','expired'].includes(p.status)?' · darījums atcelts.':' tiks atbrīvota pēc maksājuma pabeigšanas.')+'</small>';
 const btn=(action,label,cents)=>'<button type="button" class="wide" data-id="'+id+'" data-action="'+action+'" data-cents="'+Number(cents)+'" data-rev="'+rev+'" onclick="correctionAction(this.dataset.id,this.dataset.action,Number(this.dataset.cents),Number(this.dataset.rev))" '+busy+'>'+label+'</button>';
 if(active&&seller&&p.correction_status==='pending')body+=btn('approve','Apstiprināt '+esc(cloudAdminMoney(amount)),amount)+btn('reject','Noraidīt korekciju',amount);
 if(active&&!seller){
 const draft=correctionDrafts.get(o.id)??(amount!=null?(amount/100).toFixed(2):'');
 const why=correctionReasonDrafts.get(o.id)||{reason:p.correction_reason||'',note:p.correction_note||''};
 body+='<form data-id="'+id+'" data-rev="'+rev+'" onsubmit="correctionSubmit(event,this)"><label for="corr-'+id+'">Jaunā pirkuma summa (€)</label><input id="corr-'+id+'" type="number" step="0.01" min="0.50" max="'+((p.amount_cents-1)/100).toFixed(2)+'" value="'+esc(draft)+'" placeholder="0.00" required oninput="correctionDrafts.set(this.form.dataset.id,this.value)" ><label for="corr-reason-'+id+'">Samazinājuma iemesls</label><select name="reason" id="corr-reason-'+id+'" required onchange="correctionRememberReason(this.form)"><option value="">Izvēlies iemeslu</option>'+Object.entries(correctionReasonLabels).map(([v,label])=>'<option value="'+v+'" '+(why.reason===v?'selected':'')+'>'+label+'</option>').join('')+'</select><label for="corr-note-'+id+'">Īss paskaidrojums (pēc izvēles, obligāts, ja cits iemesls)</label><textarea name="note" id="corr-note-'+id+'" maxlength="200" rows="2" '+(why.reason==='other'?'required':'')+' oninput="correctionRememberReason(this.form)" placeholder="Piemēram, mazāks saņemtais daudzums">'+esc(why.note)+'</textarea><small>Var samazināt tikai summu. Preces daudzums paliek nemainīgs. Apstiprini priekšlikumu un sagaidi pārdevēja piekrišanu.</small><button type="submit" class="wide" '+busy+'>Apstiprināt un nosūtīt pārdevējam</button></form>';
 if(['pending','approved','rejected'].includes(p.correction_status))body+=btn('withdraw','Atsaukt korekciju · atgriezties pie '+esc(cloudAdminMoney(p.amount_cents)),p.amount_cents);
 }
 const message=correctionMessages.get(o.id);if(message)body+='<small role="status">'+esc(message)+'</small>';
 if(seller)return '<div class="problem-summary"><b>Darījuma summas korekcija</b>'+body+'</div>';
 return '<details class="seller-history-fold" '+(correctionHelpOpen.has(o.id)?'open':'')+' ontoggle="this.open?correctionHelpOpen.add(this.dataset.id):correctionHelpOpen.delete(this.dataset.id)" data-id="'+id+'"><summary><span>Palīdzība</span><span>'+ (status?'•':'›')+'</span></summary><div class="problem-summary"><b>Koriģēt darījumu</b>'+body+'</div></details>';
}
function correctionSubmit(e,form){e.preventDefault();const input=form.querySelector('input'),raw=input.value; if(!/^\d+(?:\.\d{1,2})?$/.test(raw))return;const cents=Math.round(Number(raw)*100);correctionAction(form.dataset.id,'propose',cents,Number(form.dataset.rev),form.elements.reason.value,form.elements.note.value.trim())}
async function correctionAction(id,action,cents,rev,reason=null,note=null){
 const o=cloudOrderById(id),p=cloudPaymentTests.get(id),uid=cloudUser?.id,v=cloudPaymentTestVersion;
 if(!o||!correctionAvailable(o,p)||correctionBusy.has(id)||!Number.isSafeInteger(cents)||rev!==Number(p.correction_revision))return;
 if(['propose','withdraw'].includes(action)?o.buyer_id!==uid:o.seller_id!==uid)return;
 if(action==='propose'&&(cents<50||cents>=p.amount_cents||!Object.hasOwn(correctionReasonLabels,reason)||String(note||'').length>200||reason==='other'&&!note))return;
 if(!connectionWriteAllowed())return;correctionBusy.add(id);correctionMessages.set(id,'Saglabājam…');cloudPaintOrders();
 try{const {data,error}=await cloudClient.rpc('laukur_payment_correction_v2',{p_reservation:id,p_action:action,p_amount:cents,p_revision:rev,p_reason:reason,p_note:note});if(error)throw error;
 if(cloudUser?.id!==uid||v!==cloudPaymentTestVersion)return;
 cloudPaymentTests.set(id,{...p,...data});correctionDrafts.delete(id);correctionReasonDrafts.delete(id);correctionMessages.set(id,action==='propose'?'Priekšlikums nosūtīts pārdevējam.':action==='approve'?'Korekcija apstiprināta.':action==='reject'?'Korekcija noraidīta.':'Korekcija atsaukta.'); 
 }catch(e){if(cloudUser?.id===uid&&v===cloudPaymentTestVersion){connectionRequireSync(connectionTransportError(e));correctionMessages.set(id,'Neizdevās saglabāt. Darījuma statuss vai summa var būt mainījusies. Atjauno un mēģini vēlreiz.')}}
 finally{if(cloudUser?.id===uid&&v===cloudPaymentTestVersion){correctionBusy.delete(id);if(o.seller_id===uid)cloudSellerHistoryOpen=true;cloudPaintOrders();cloudLoadPaymentTests();cloudLoadProblemNotices()}}
}
function stripeAuthorizationControls(order,p){
 if(!stripeSandboxAllowed||!cloudUser||![order.buyer_id,order.seller_id].includes(cloudUser.id))return '';
 const st=stripeAuthorizationActions.get(order.id),busy=st?.busy?'disabled':'',id=esc(order.id);
 const settled=p?.status==='captured'&&p?.transfer_status==='transferred'||['cancelled','expired','refunded'].includes(p?.status);
 const msg=!settled&&st?.message&&!(p?.status==='authorized'&&!p.receipt_requested_at&&st.message.includes('Gaidām parakstītu'))?'<small role="status">'+esc(st.message)+'</small>':'';
 if(!p)return msg;
 if(settled)return msg;
 let h=msg;
 if(p.status==='captured'){
  if(order.buyer_id===cloudUser.id&&order.status==='received'&&p.transfer_status!=='review')h+='<button type="button" class="edit-repeat stripe-check-button" data-id="'+id+'" data-amount="'+paymentFinalAmount(p)+'" onclick="stripeFinishPayment(this.dataset.id,Number(this.dataset.amount))" '+busy+'>Atjaunot testa pārskaitījumu</button>';
  return h;
 }
 if(p.status==='authorized'&&order.status==='confirmed'&&order.buyer_id===cloudUser.id&&!p.release_requested_at&&!paymentCorrectionBlocked(p)){
  h+='<small>'+ (order.is_demo?'Izdomāts piedāvājums — saņemšana tiek imitēta bez GPS vai koda. ':'Apstiprini saņemšanu ar GPS vai pārdevēja kodu. ')+'Tiks iekasēti '+esc(cloudAdminMoney(paymentFinalAmount(p)))+' testa vidē.</small><button type="button" class="stripe-check-button" data-id="'+id+'" data-amount="'+paymentFinalAmount(p)+'" onclick="'+(p.receipt_requested_at||order.is_demo?'stripeFinishPayment(this.dataset.id,Number(this.dataset.amount))':'laukurReceiptOpen(this.dataset.id)')+'" '+busy+'>'+(p.receipt_requested_at?'Turpināt testa maksājuma pabeigšanu':'Atzīmēt saņemtu · tests')+'</button>';
 }
 if(paymentCorrectionBlocked(p)&&order.status==='confirmed')h+='<small>Maksājums bloķēts līdz korekcijas saskaņošanai vai atsaukšanai.</small>';
 if(p.receipt_requested_at)return h;
 if(!p.release_requested_at&&order.status==='pending'&&order.buyer_id===cloudUser.id&&['created','requires_action','failed'].includes(p.status))h+='<button type="button" class="edit-repeat stripe-check-button" data-id="'+id+'" data-amount="'+Number(p.amount_cents)+'" onclick="stripePaymentAction(this.dataset.id,\'prepare\',Number(this.dataset.amount))" '+busy+'>Turpināt testa autorizāciju</button>';
 h+='<button type="button" class="edit-repeat stripe-check-button" data-id="'+id+'" onclick="stripePaymentAction(this.dataset.id,\'release\',0)" '+busy+'>Atbrīvot testa summu</button>';
 return h;
}
// Check payment prerequisites once per reservation when Purchases is opened.
// This read-only check never authorizes or reserves the customer's funds.
function stripeSchedulePaymentChecks(){
 if(page!==2||!cloudUser||!cloudClient||!connectionReady()||!stripeSandboxAllowed||!cloudOrdersReady||cloudOrdersError||cloudOrdersBusy||!cloudPaymentTestReady||stripePaymentCheckRun)return;
 const uid=cloudUser.id,v=stripeSandboxVersion,run={};stripePaymentCheckRun=run;
 const still=()=>stripePaymentCheckRun===run&&cloudUser?.id===uid&&v===stripeSandboxVersion&&page===2&&stripeSandboxAllowed&&connectionReady();
 Promise.resolve().then(async()=>{
  while(still()){
   const order=cloudOrders.find(o=>o.buyer_id===uid&&o.status==='pending'&&!o.is_demo&&!cloudPaymentTests.has(o.id)&&!stripePaymentChecks.has(o.id)&&!stripeAuthorizationActions.get(o.id)?.busy);
   if(!order)break;
   await stripeCheckPayment(order.id);
  }
 }).finally(()=>{if(stripePaymentCheckRun===run)stripePaymentCheckRun=null});
}
function stripePaymentCheckHTML(order){
 if(!stripeSandboxAllowed||order.buyer_id!==cloudUser?.id||order.status!=='pending'||cloudPaymentTests.has(order.id))return '';
 const state=stripePaymentChecks.get(order.id);
 if(state?.unavailable)return '';
 if(order.is_demo){const amount=Number(order.quantity)*Number(order.price_cents),action=stripeAuthorizationActions.get(order.id);return '<div class="payment-test-status"><strong>Stripe testa maksājums</strong><small>Rezervācija apstiprinās automātiski pēc testa autorizācijas. Īsta nauda netiks iekasēta.</small><button type="button" class="stripe-check-button" data-id="'+esc(order.id)+'" data-amount="'+amount+'" onclick="stripePaymentAction(this.dataset.id,\'prepare\',Number(this.dataset.amount))" '+(action?.busy||amount<50?'disabled':'')+'>Rezervēt testa summu · '+esc(cloudAdminMoney(amount))+'</button>'+(amount<50?'<small>Minimālā testa maksājuma summa ir 0,50 €; atcel un izvēlies lielāku daudzumu.</small>':'')+(action?.message?'<small role="status">'+esc(action.message)+'</small>':'')+'</div>'}
 const description=state?.busy?'Pārbauda karti un pārdevēja kontu…':state?.ready?'✓ Gatavs testa autorizācijai · '+cloudAdminMoney(state.amountCents)+' · '+String(state.card.brand||'Karte').toUpperCase()+' •••• '+state.card.last4:state?.error||'Pārbauda karti un pārdevēja kontu…';
 const action=stripeAuthorizationActions.get(order.id),message=action?.message?'<small role="status">'+esc(action.message)+'</small>':'';
 const authorize=state?.ready?'<small>Apstiprinot, rezervēsi tikai Stripe testa summu; īsta nauda netiks iekasēta.</small><button type="button" class="stripe-check-button" data-id="'+esc(order.id)+'" data-amount="'+Number(state.amountCents)+'" onclick="stripePaymentAction(this.dataset.id,\'prepare\',Number(this.dataset.amount))" '+(action?.busy?'disabled':'')+'>Rezervēt testa summu · '+esc(cloudAdminMoney(state.amountCents))+'</button>':'';
 return '<div class="payment-test-status"><strong>Stripe testa maksājums</strong><small role="status">' +esc(description)+'</small>'+((state?.ready||state?.error)?'<button type="button" class="edit-repeat stripe-check-button" data-id="'+esc(order.id)+'" onclick="stripeCheckPayment(this.dataset.id)" '+(action?.busy?'disabled':'')+'>Pārbaudīt vēlreiz</button>':'')+authorize+message+'</div>';
}
async function stripeCheckPayment(id){
 const order=cloudOrderById(id);if(!cloudUser||!cloudClient||!connectionReady()||!stripeSandboxAllowed||order?.buyer_id!==cloudUser.id||order.status!=='pending'||order.is_demo||cloudPaymentTests.has(id)||stripePaymentChecks.get(id)?.busy||stripeAuthorizationActions.get(id)?.busy)return;
 const uid=cloudUser.id,v=stripeSandboxVersion,still=()=>cloudUser?.id===uid&&v===stripeSandboxVersion;
 stripePaymentChecks.set(id,{busy:true});cloudPaintOrders();
 try{
  const {data,error}=await cloudClient.functions.invoke('stripe-payment-check',{body:{action:'check',reservationId:id}});
  if(!still())return;
  if(error){let message='Stripe testa pārbaude neizdevās.';try{const result=await error.context?.json();if(typeof result?.error==='string')message=result.error}catch(e){}throw Error(message)}
  if(data?.ready!==true||data?.testMode!==true||data?.authorizationEnabled!==false||!Number.isSafeInteger(data.amountCents)||!data.card||!/^\d{4}$/.test(data.card.last4))throw Error('Nederīga testa pārbaudes atbilde.');
  stripePaymentChecks.set(id,{ready:true,amountCents:data.amountCents,card:data.card});
 }catch(e){if(still()){const message=String(e?.message||'Pārbaude neizdevās.').slice(0,250);if(message!=='Pārdevējs nepiedalās Stripe testa programmā.')diagnosticLog('payment','check',diagnosticCode(e));stripePaymentChecks.set(id,message==='Pārdevējs nepiedalās Stripe testa programmā.'?{unavailable:true}:{error:message})}}
 finally{if(still())cloudPaintOrders()}
}
function cloudPaymentTestHTML(order,showControls=true){
 const p=cloudPaymentTests.get(order.id);if(!p||p.test_mode!==true)return '';
 const labels={created:'Gaida testa autorizāciju',requires_action:'Nepieciešama testa apstiprināšana',processing:'Testa maksājums tiek apstrādāts',authorized:'Testa summa rezervēta',captured:'Testa maksājums pabeigts',cancelled:'Testa rezervācija atcelta',failed:'Testa maksājums neizdevās',expired:'Testa autorizācijas termiņš beidzies',refunded:'Testa summa atmaksāta'};
 const text=labels[p.status]||'Testa maksājums',amount=new Intl.NumberFormat('lv-LV',{style:'currency',currency:'EUR'}).format(Number(['captured','refunded'].includes(p.status)?paymentFinalAmount(p):p.amount_cents)/100);
 const expiry=p.status==='authorized'&&p.capture_before?'<small>Autorizācija derīga līdz '+esc(cloudAdminDate(p.capture_before))+'</small>':'';
 const transferLabels={not_started:'Gaida pārskaitījumu',pending:'Pārskaitījums tiek apstrādāts',transferred:'Pārskaitīts pārdevēja Stripe kontā',retry:'Pārskaitījums gaida atkārtotu mēģinājumu',review:'Pārskaitījumam nepieciešama administratora pārbaude'};
 const transfer=p.status==='captured'?'<small><strong>'+esc(transferLabels[p.transfer_status]||'Gaida pārskaitījumu')+(p.transfer_amount_cents?' · '+esc(cloudAdminMoney(p.transfer_amount_cents)):'')+'</strong></small>':'';
 return '<div class="payment-test-status"><strong>'+esc(text)+' · '+esc(amount)+'</strong><small>Stripe testa vide — īsta nauda netiek izmantota.</small>'+expiry+transfer+(showControls?stripeAuthorizationControls(order,p):'')+'</div>'
}
function cloudOrderById(id){return cloudOrders.find(o=>o.id===id)}
function cloudBookedProduct(o){
 const has=o.latitude!==null&&o.longitude!==null&&Number.isFinite(Number(o.latitude))&&Number.isFinite(Number(o.longitude));
 return {cloud:true,cloudId:o.product_id||'reservation:'+o.id,testOffer:o.is_demo===true,testId:o.product_id,sellerId:o.seller_id,seller:o.seller_name,icon:o.icon,name:o.product_name,place:o.area,unit:o.unit,price:Number(o.price_cents)/100,qty:Number(o.quantity),active:false,...(has?{lat:Number(o.latitude),lng:Number(o.longitude)}:{})};
}
function cloudTripReservation(s){
 if(!s)return null;
 const linked=s.reservationId?(cloudOrderById(s.reservationId)||s.reservation):null;
 if(linked&&['pending','confirmed'].includes(linked.status))return linked;
 const p=db.products[s.i];
 const active=cloudOrders.find(o=>o.product_id===p?.cloudId&&o.buyer_id===cloudUser?.id&&['pending','confirmed'].includes(o.status));
 return active||linked;
}
function cloudTripLocked(s){
 if(!s)return false;
 const o=cloudTripReservation(s);
 return o?['pending','confirmed'].includes(o.status):!!s.reservationId||!cloudOrdersReady||cloudOrdersError;
}
function cloudPruneTrip(){for(const [key,s] of cloudTrip){const o=cloudTripReservation(s);if(o?.status==='received')cloudTrip.delete(key);else if(o){s.reservationId=o.id;s.reservation=o;}}}
function routeTripEntries(){
 const key=page===1&&routeDirectPickupMatches()?routeDirectPickup?.productId:null;
 return key?[...cloudTrip.entries()].filter(([id])=>id===key):[...cloudTrip.entries()];
}
function routeTripItems(){return cloudTripItems(routeTripEntries().map(([,entry])=>entry))}
function cloudTripItems(entries=cloudTrip.values()){
 return [...entries].map(s=>{
 const o=cloudTripReservation(s);
 if(o&&!['pending','confirmed'].includes(o.status)||!o&&s.reservationId)return null;
 return {i:s.i,amount:o?Number(o.quantity):s.amount,booked:!!o,product:o?cloudBookedProduct(o):db.products[s.i]};
 }).filter(Boolean);
}
function cloudRefreshSelection(){
 paintPurchaseNavBadge(); if(page===1&&detail<0&&publicSeller===null)refreshRouteResults();else render();
}
function cloudDesired(i){const p=db.products[i];if(!p)return 0;return Math.max(1,Math.min(Math.floor(available(i)),cloudQty.get(p.cloudId)??cloudTrip.get(p.cloudId)?.amount??1))}
function cloudChangeQty(i,delta){
 if(cloudOrderAction)return;
 const p=db.products[i];if(!p||!offerVisible(i)||available(i)<1)return;
 const s=cloudTrip.get(p.cloudId);if(s&&cloudTripLocked(s))return;
 const n=Math.max(1,Math.min(Math.floor(available(i)),(s?.amount??cloudDesired(i))+delta));cloudQty.set(p.cloudId,n);
 const box=$('cloudQty'+i),total=$('cloudTotal'+i),minus=$('cloudMinus'+i),plus=$('cloudPlus'+i);if(box)box.textContent=n;if(total)total.textContent='€'+(n*p.price).toFixed(2);if(minus)minus.disabled=n<=1;if(plus)plus.disabled=n>=Math.floor(available(i));
 if(s&&!s.reservationId){s.amount=n;cloudRefreshSelection()}
}
function cloudFeedbackHTML(id=null){return cloudOrderMessage&&cloudOrderFeedbackId===id?'<p class="reservation-feedback'+(cloudOrderFeedbackError?' is-error':'')+'" role="status" aria-live="polite">'+esc(cloudOrderMessage)+'</p>':''}
function cloudRequestFeedback(message,error=false){cloudOrderMessage=message;cloudOrderFeedbackError=error;cloudRefreshSelection()}
function cloudControls(i,compact=false,routeSelectionOnly=false){
 const p=db.products[i];if(!p||myPublication(p))return '<p class="profile-note">Tavs piedāvājums.</p>';
 if(!cloudContextVisible(i)||available(i)<1)return '<p>Piedāvājums izvēlētajā laikā nav pieejams.</p>'+cloudFeedbackHTML(p.cloudId);
 const s=cloudTrip.get(p.cloudId),pendingOrder=cloudOrders.find(o=>o.product_id===p.cloudId&&o.buyer_id===cloudUser?.id&&o.status==='pending'),activeOrder=compact?(pendingOrder||cloudOrders.find(o=>o.product_id===p.cloudId&&o.buyer_id===cloudUser?.id&&o.status==='confirmed')):pendingOrder,pending=!!activeOrder,n=compact&&pending?Number(activeOrder.quantity):cloudDesired(i),price=compact&&pending?Number(activeOrder.price_cents)/100:p.price;
 const reserveFirst=compact&&!routeSelectionOnly&&!pending&&page===0&&nearbyPanel==='product'&&nearbySelectedIndexes.length===1&&nearbySelectedIndexes[0]===i&&precisePickup(p);
 const basket=compact?nearbyOfferActions({...p,i},reserveFirst):'';
 const bookedPoint=compact&&activeOrder?cloudBookedProduct(activeOrder):null;
 const bookedRoute=bookedPoint&&precisePickup(bookedPoint);
 const relatedRoute=bookedRoute&&s&&cloudTripReservation(s)?.id===activeOrder.id&&routeData;
 const direct=compact&&activeOrder?'<small class="profile-note">✓ '+esc(cloudStatusLabels[activeOrder.status])+'</small><button type="button" class="wide nearby-reserve-secondary" data-id="'+esc(activeOrder.id)+'" onclick="'+(bookedRoute?'cloudAddBooked(this.dataset.id)':'cloudOpenOrderNotice(this.dataset.id)')+'" '+(cloudOrderAction?'disabled':'')+'>'+(bookedRoute?(relatedRoute?'Atvērt maršrutu':'Izveidot maršrutu'):'Atvērt rezervāciju')+'</button>':'<button class="wide '+(pending?'reservation-sent':basket?(reserveFirst?'nearby-basket-primary':'nearby-reserve-secondary'):page===1?'route-step-secondary':'')+'" type="button" onclick="cloudReserveOne('+i+')" '+(cloudOrderAction||pending||s&&routeTripWaiting()?'disabled':'')+'>'+(pending?'✓ Pieprasījums nosūtīts':cloudOrderAction&&cloudOrderFeedbackId===p.cloudId?'Nosūta…':compact?'Rezervēt tikai šo':'Rezervēt tagad')+'</button>';
 const mark=precisePickup(p)?'<button class="wide '+(s?'route-added':'')+'" type="button" aria-pressed="'+!!s+'" onclick="cloudToggleTrip('+i+')" '+(cloudOrderAction||cloudTripLocked(s)?'disabled':'')+'>'+(cloudTripLocked(s)?'✓ Rezervēts maršrutam':s?(page===1?'✓ Pievienots · noņemt':'✓ Atzīmēts braucienam · noņemt'):(page===1?'＋ Pievienot':'＋ Atzīmēt braucienam'))+'</button>':'<small>Maršruta plānošanai pārdevējam jānorāda saņemšanas punkts.</small>';
 return '<div class="route-quantity-row"><label>Daudzums</label><div class="route-qty"><button type="button" id="cloudMinus'+i+'" onclick="cloudChangeQty('+i+',-1)" aria-label="Samazināt" '+(cloudOrderAction||pending||n<=1?'disabled':'')+'>−</button><output id="cloudQty'+i+'">'+n+'</output><button type="button" id="cloudPlus'+i+'" onclick="cloudChangeQty('+i+',1)" aria-label="Palielināt" '+(cloudOrderAction||pending||n>=Math.floor(available(i))?'disabled':'')+'>+</button></div></div><div class="route-total"><span>Kopā</span><strong id="cloudTotal'+i+'">€'+(n*price).toFixed(2)+'</strong></div>'+(compact?(page===0&&nearbyPanel==='product'?(routeSelectionOnly&&!activeOrder?'':direct)+basket:basket+(routeSelectionOnly&&!activeOrder?'':direct))+cloudFeedbackHTML(p.cloudId):(page===1?mark+(routeSelectionOnly?'':direct):direct+mark)+cloudFeedbackHTML(p.cloudId)+'<button type="button" class="wide contact-button" onclick="'+(page===1&&routeData?'askRouteOfferAvailability('+i+')':'cloudChatProduct('+i+')')+'">💬 '+(page===1&&routeData?esc(askTimeLabel(offerArrivalEstimate(p))):'Rakstīt pārdevējam')+'</button><p class="profile-note">Bez priekšapmaksas. Saņemšanas laiku apstiprina pārdevējs.</p>');
}
function cloudToggleTrip(i){
 if(!cloudUser){guestLoginPrompt('Pieraksties, lai plānotu maršrutu.');return}if(cloudOrderAction)return;
 const p=db.products[i];if(!p||!p.cloud)return;
 if(cloudTrip.has(p.cloudId)){if(cloudTripLocked(cloudTrip.get(p.cloudId)))return;cloudTrip.delete(p.cloudId);}
 else {if(!cloudContextVisible(i)||!precisePickup(p)||myPublication(p))return;const booked=cloudOrders.find(o=>o.product_id===p.cloudId&&o.buyer_id===cloudUser?.id&&['pending','confirmed'].includes(o.status));cloudTrip.set(p.cloudId,booked?{i,amount:Number(booked.quantity),reservationId:booked.id,reservation:booked}:{i,amount:cloudDesired(i)});}
 nearbyExpandedTripCards.delete(p.cloudId);nearbyExpandedOfferCards.delete(p.cloudId);cloudOrderMessage='';cloudOrderFeedbackId=null;cloudOrderFeedbackError=false;cloudRefreshSelection();
}
function cloudRemoveTrip(i){if(cloudOrderAction)return;const p=db.products[i],s=p?cloudTrip.get(p.cloudId):null;if(!s||cloudTripLocked(s))return;cloudTrip.delete(p.cloudId);nearbyExpandedTripCards.delete(p.cloudId);nearbyExpandedOfferCards.delete(p.cloudId);cloudRefreshSelection()}
function cloudPlanTrip(finalStep=false,sendDirect=false){
 if(!cloudUser){guestLoginPrompt('Pieraksties, lai plānotu maršrutu.');return}if(cloudOrderAction)return;
 const trips=cloudTripItems().filter(o=>precisePickup(o.product)&&(o.booked||offerVisible(o.i)&&o.amount<=available(o.i)));
 if(!trips.length){if(finalStep&&page===0){nearbyPanel='trip';cloudOrderFeedbackId=null;cloudRequestFeedback('Pārbaudi atzīmēto produktu pieejamību un daudzumu.',true)}return}
 const single=finalStep&&page===0?mapSinglePickup(trips):null;
 routeDirectPickup=single;
 if(single&&sendDirect)single.sendIntent=JSON.stringify([cloudUser.id,[...cloudTrip].map(([id,t])=>[id,t.amount,t.reservationId||null])]);
 if(single){single.immediate=true;cloudOrderMessage='';cloudOrderFeedbackId=null;cloudOrderFeedbackError=false;to=single.destination;stopDeparture=defaultDeparture();clearRoute();}
 else if(!to.trim()){const p=trips.at(-1).product;to=p.lat.toFixed(6)+', '+p.lng.toFixed(6);clearRoute()}
 if(finalStep&&(!stopDeparture||Date.parse(stopDeparture)<Date.now()-60000))stopDeparture=defaultDeparture();
 routeDirectStops=!!finalStep;
 go(1);
 if(routeReady()&&!routeData)calculateRoute();
 else if(routeData&&selectedStops().stops.length){
  if(finalStep&&routePicking())return;
  routeDirectStops=false;routeNavigateStep(finalStep?4:6);syncAutomaticStops();
 }
}
function cloudAddBooked(id){
 const saved=buyerTripForOrder(id);if(saved){buyerTripFocusMap(saved.id);return}
 const o=cloudOrderById(id);if(!o||o.buyer_id!==cloudUser?.id||!['pending','confirmed'].includes(o.status))return;
 const p=cloudBookedProduct(o);if(!precisePickup(p))return;
 let i=cloudMarketIndices.get(p.cloudId);
 if(i===undefined){i=db.products.length;cloudMarketIndices.set(p.cloudId,i);db.products.push(p)}
 cloudTrip.set(p.cloudId,{i,amount:Number(o.quantity),reservationId:o.id,reservation:o});cloudPlanTrip();
}
function cloudPlanReservationAction(o){
 if(!o||!['pending','confirmed'].includes(o.status))return '';
 const pay=cloudPaymentTests.get(o.id),canClose=!pay||['cancelled','expired','refunded'].includes(pay.status);
 if(cloudCanCancel(o)&&canClose&&!cloudPaymentTestLoading)return '<button type="button" class="plan-reservation-action" data-id="'+esc(o.id)+'" onclick="cloudOpenCancel(this.dataset.id)" '+(cloudOrderAction?'disabled':'')+'>Atcelt rezervāciju</button>';
 return '<button type="button" class="plan-reservation-action" data-id="'+esc(o.id)+'" onclick="cloudOpenOrderNotice(this.dataset.id)">Pārvaldīt rezervāciju ›</button>';
}
const cloudTripDetailsOpen=new Set();
function cloudToggleTripDetails(button){
 const key=button.dataset.tripKey;if(!cloudTrip.has(key))return;
 const details=$(button.getAttribute('aria-controls'));if(!details)return;
 const open=button.getAttribute('aria-expanded')!=='true';
 if(open)cloudTripDetailsOpen.add(key);else cloudTripDetailsOpen.delete(key);
 button.setAttribute('aria-expanded',String(open));details.hidden=!open;
 const arrow=button.querySelector('.basket-trip-arrow');if(arrow)arrow.textContent=open?'⌃':'⌄';
}
function cloudTripView(review=false,nearbyReview=false){
 if(!cloudTrip.size){cloudTripDetailsOpen.clear();return cloudFeedbackHTML()}
 for(const key of cloudTripDetailsOpen)if(!cloudTrip.has(key))cloudTripDetailsOpen.delete(key);
 let pending=[],total=0,allTotal=0;
 const rowEntries=[...cloudTrip.entries()].map(([key,s])=>{
  const o=cloudTripReservation(s),locked=cloudTripLocked(s),live=db.products[s.i];
  const p=o?{...cloudBookedProduct(o),...(live?.cloudId===o.product_id?{photoPath:live.photoPath,description:live.description}:{})}:live;if(!p)return '';
  const eligible=!o&&!locked&&cloudContextVisible(s.i)&&s.amount<=available(s.i)&&!myPublication(p);
  const editable=!o&&!locked&&live&&cloudContextVisible(s.i)&&available(s.i)>=1&&!myPublication(live)&&(!p.testOffer||stripeSandboxAllowed);
  const n=o?Number(o.quantity):s.amount,open=cloudTripDetailsOpen.has(key),detailsId='tripDetails'+s.i;
  allTotal+=n*Number(p.price);
  if(eligible){pending.push(s);total+=s.amount*p.price}
  const quantity=editable?'<div class="route-qty"><button type="button" aria-label="'+esc('Samazināt '+p.name+' daudzumu')+'" onclick="cloudChangeQty('+s.i+',-1)" '+(cloudOrderAction||n<=1?'disabled':'')+'>−</button><output aria-label="Daudzums">'+esc(n)+' '+esc(p.unit)+'</output><button type="button" aria-label="'+esc('Palielināt '+p.name+' daudzumu')+'" onclick="cloudChangeQty('+s.i+',1)" '+(cloudOrderAction||n>=Math.floor(available(s.i))?'disabled':'')+'>+</button></div>':'<span>'+esc(n)+' '+esc(p.unit)+'</span>';
  const content='<div class="basket-trip-head">'+offerProductVisual(p,'route')+'<button type="button" class="basket-trip-name" data-trip-key="'+esc(key)+'" aria-expanded="'+open+'" aria-controls="'+detailsId+'" onclick="cloudToggleTripDetails(this)"><span><b>'+esc(p.name)+'</b><small>'+esc(p.place||p.seller||'')+' · €'+Number(p.price).toFixed(2)+' / '+esc(p.unit)+'</small></span><span class="basket-trip-arrow" aria-hidden="true">'+(open?'⌃':'⌄')+'</span></button>'+(!locked?'<button type="button" class="basket-remove" aria-label="'+esc('Noņemt '+p.name+' no maršruta')+'" title="Noņemt no maršruta" onclick="cloudRemoveTrip('+s.i+')" '+(cloudOrderAction?'disabled':'')+'>×</button>':'')+'</div><div class="basket-trip-details" id="'+detailsId+'" '+(open?'':'hidden')+'><p>'+esc(p.seller||'')+' · '+esc(p.place||'')+'</p>'+(productDescriptionHTML(p,true)||'<small>Apraksts nav pievienots.</small>')+(p.testOffer?'<p class="test-offer-note">Izdomāts piedāvājums. Saņemšanas vieta ir ilustratīva.</p>':'')+'</div><div class="basket-trip-quantity">'+quantity+'<strong>€'+(n*Number(p.price)).toFixed(2)+'</strong></div>'+(o?'<small class="basket-trip-status">'+esc(cloudStatusLabels[o.status])+'</small>':!eligible?'<small class="basket-trip-status">Piedāvājums nav pieejams izvēlētajā laikā vai daudzumā.</small>':'')+(locked&&o?cloudPlanReservationAction(o):locked?'<small>Gaida rezervācijas statusu.</small>':'');
  return {product:{...p,i:s.i},html:'<div class="history-item basket-product-row basket-trip-row"><div class="basket-product-info">'+content+'</div></div>'}
 }).filter(Boolean);
 const rows=pickupGroups(rowEntries,x=>x.product).map(g=>g.entries.length>1?'<section class="pickup-group-section">'+pickupGroupHeader(g)+g.entries.map(x=>x.html).join('')+'</section>':g.entries[0].html).join('');
 const valid=cloudTripItems().filter(o=>o.booked||offerVisible(o.i)&&o.amount<=available(o.i)).length;
 return '<article class="stop-plan"><div class="reservation-section-title" style="margin-top:0"><h3>Maršrutam atzīmētie produkti</h3><span class="sell-count">'+cloudTrip.size+'</span></div>'+rows+(review&&rowEntries.length?'<div class="route-total"><span>Produktu kopsumma</span><strong>€'+allTotal.toFixed(2)+'</strong></div>':'')+(pending.length?((!review||pending.length!==rowEntries.length)?'<div class="route-total"><span>Rezervēšanai</span><strong>€'+total.toFixed(2)+'</strong></div>':'')+(nearbyReview||review&&page===1&&routeData?'':'<button type="button" class="wide" onclick="'+(page===1&&routeData?'routeNavigateStep(4)':'cloudPlanTrip(true,false)')+'" '+(cloudOrderAction?'disabled':'')+'> Pārskatīt braucienu</button>')+'<small>Maršruta izveidošana pati par sevi neko nerezervē.</small>':'')+(valid&&page!==1&&!nearbyReview?'<button class="wide basket-route-secondary" onclick="cloudPlanTrip()">🚗 Izveidot maršrutu</button>':valid&&!routeData?'<p>Norādi sākumpunktu un galamērķi augšā, lai aprēķinātu maršrutu.</p>':'')+cloudFeedbackHTML()+'</article>';
}
let cloudSingleReserveChoice=null;
function cloudSingleReserveIsCurrent(choice){
 return !!(choice&&cloudUser?.id===choice.uid&&cloudAuthGeneration===choice.epoch&&page===choice.page&&nearbyPanel===choice.panel&&db.products[choice.i]?.cloudId===choice.id);
}
function cloudCloseSingleReserve(){
 cloudSingleReserveChoice=null;const dlg=$('cloudSingleReserveDialog');if(dlg?.open)dlg.close();
}
function cloudOpenSingleReserve(i){
 if(!cloudUser){guestLoginPrompt('Lai nosūtītu rezervāciju, pieraksties savā KlauKur kontā.');return}
 if(cloudOrderAction)return;
 const p=db.products[i],dlg=$('cloudSingleReserveDialog');if(!p||!dlg)return;
 cloudSingleReserveChoice={i,id:p.cloudId,uid:cloudUser.id,epoch:cloudAuthGeneration,amount:cloudDesired(i),page,panel:nearbyPanel};
 dlg.innerHTML='<div class="cloud-cancel-form"><h3 id="cloudSingleReserveTitle" style="padding-right:34px">Kad plāno braukt?</h3><button type="button" class="welcome-close" aria-label="Aizvērt" onclick="cloudCloseSingleReserve()">×</button><div class="cloud-cancel-product"><b>'+esc(p.icon)+' '+esc(p.name)+'</b><small>'+esc(cloudSingleReserveChoice.amount)+' '+esc(p.unit)+' · €'+(cloudSingleReserveChoice.amount*p.price).toFixed(2)+'</small></div><button type="button" class="wide" onclick="cloudConfirmSingleReserve(false)">Braukšu tūlīt</button><button type="button" id="cloudSingleLaterButton" class="wide route-step-secondary" onclick="cloudShowSingleLater()">Braukšu vēlāk</button><form id="cloudSingleLaterForm" hidden onsubmit="event.preventDefault();cloudConfirmSingleReserve(true)"><label for="cloudSingleEta">Plānotais saņemšanas laiks</label><input id="cloudSingleEta" type="datetime-local" required min="'+esc(localDateTimeValue(Date.now()+60000))+'" max="'+esc(reservationMaxDeparture())+'" value="'+esc(localDateTimeValue(Date.now()+3600000))+'"><small>Ne vairāk kā 5 dienas uz priekšu.</small><button type="submit" class="wide" style="margin-top:8px">Apstiprināt rezervāciju</button></form><p id="cloudSingleReserveError" class="reservation-feedback is-error" role="alert" hidden></p></div>';
 if(!dlg.open)laukurShowModal(dlg);
}
function cloudShowSingleLater(){
 const form=$('cloudSingleLaterForm'),button=$('cloudSingleLaterButton');if(!form||!button)return;
 form.hidden=false;button.hidden=true;$('cloudSingleEta')?.focus();
}
function cloudSingleReserveError(message){
 const error=$('cloudSingleReserveError');if(error){error.textContent=message;error.hidden=false}
}
function singlePickupTimeValid(value,now=Date.now()){
 const t=Date.parse(value);return Number.isFinite(t)&&t>now&&reservationWithinLimit(t,now);
}
async function cloudConfirmSingleReserve(later){
 const choice=cloudSingleReserveChoice;if(cloudOrderAction)return;if(!connectionGuard()){cloudSingleReserveError(connectionBlockedText());return}
 if(!cloudSingleReserveIsCurrent(choice)){cloudCloseSingleReserve();return}
 const p=db.products[choice.i],value=later?$('cloudSingleEta')?.value:null;
 if(later&&!singlePickupTimeValid(value)){cloudSingleReserveError('Izvēlies saņemšanas laiku nākamo 5 dienu laikā.');return}
 const eta=later?new Date(value):null;
 if(eta&&(!expiryAllows(p,eta)||checkAvailabilityWindow(sellerSchedule(p).settings,eta,0)===false)){cloudSingleReserveError('Pārdevējs vai produkts izvēlētajā laikā nav pieejams. Izvēlies citu laiku.');return}
 if(!cloudContextVisible(choice.i)||choice.amount<1||choice.amount>available(choice.i)){cloudSingleReserveError('Pārbaudi produkta pieejamību un daudzumu.');return}
 cloudCloseSingleReserve();
 await cloudReserveOne(choice.i,{...choice,pickupEta:eta?.toISOString()||null});
}
async function cloudReserveOne(i,choice=null){
 if(!cloudUser){guestLoginPrompt('Lai nosūtītu rezervāciju, pieraksties savā KlauKur kontā.');return}
 if(cloudOrderAction)return;const p=db.products[i],id=p?.cloudId;if(!id)return;
 if(!precisePickup(p)){cloudRequestFeedback('Rezervācijai nepieciešama precīza saņemšanas vieta.',true);return}
 const existing=cloudOrders.find(o=>o.product_id===id&&o.buyer_id===cloudUser.id&&['pending','confirmed'].includes(o.status));
 if(existing){cloudOpenSingleReservedRoute(existing);return}
 if(!choice){cloudOpenSingleReserve(i);return}
 if(!cloudSingleReserveIsCurrent(choice))return;
 const point=productCoords(p),previousPage=page;
 if(!routeNavigationPoint(point)||!cloudContextVisible(i)||choice.amount<1||choice.amount>available(i))return;
 cloudTrip.set(id,{i,amount:choice.amount});cloudQty.set(id,choice.amount);
 buyerTripReplanIntent=null;routeDirectPickup={key:JSON.stringify([sellerKey(p),point]),productId:id,point,destination:point.map(v=>v.toFixed(6)).join(', '),seller:demoSellerDisplay(p),place:p.place||'',pickupEta:choice.pickupEta||null,immediate:!choice.pickupEta};
 routeDirectPickup.sendIntent=JSON.stringify([cloudUser.id,[...cloudTrip].map(([key,t])=>[key,t.amount,t.reservationId||null])]);
 to=routeDirectPickup.destination;stopDeparture=defaultDeparture();cloudOrderFeedbackId=null;cloudOrderMessage='';
 if(routeNavigationPoint(mapUserPoint)){from='Mana atrašanās vieta';routeStartGPS={label:from,point:[...mapUserPoint]}}
 else if(previousPage!==1){from='';routeStartGPS=null}
 clearRoute();routeDirectStops=true;
 if(previousPage===1){render();if(!from.trim())useMyLocation()}else go(1);
 if(routeReady()&&!routeData)calculateRoute();
}
function cloudOpenSingleReservedRoute(order){
 if(!order||order.buyer_id!==cloudUser?.id||!['pending','confirmed'].includes(order.status)||cloudOrderAction)return;
 const p=cloudBookedProduct(order),point=productCoords(p);if(!precisePickup(p)||!point)return;
 let index=cloudMarketIndices.get(p.cloudId);
 if(index===undefined){index=db.products.length;cloudMarketIndices.set(p.cloudId,index);db.products.push(p)}
 cloudTrip.set(p.cloudId,{i:index,amount:Number(order.quantity),reservationId:order.id,reservation:order});
 buyerTripReplanIntent=null;routeDirectPickup={key:JSON.stringify([sellerKey(p),point]),productId:p.cloudId,point,destination:point.map(v=>v.toFixed(6)).join(', '),seller:demoSellerDisplay(p),place:p.place||'',pickupEta:order.pickup_eta||null};
 to=routeDirectPickup.destination;stopDeparture=routeDirectPickup.pickupEta&&Number.isFinite(Date.parse(routeDirectPickup.pickupEta))?localDateTimeValue(routeDirectPickup.pickupEta):defaultDeparture();cloudOrderFeedbackId=null;
 // Prefer the location already obtained on the map; otherwise use the normal GPS/manual-start flow.
 if(routeNavigationPoint(mapUserPoint)){from='Mana atrašanās vieta';routeStartGPS={label:from,point:[...mapUserPoint]};}
 else{from='';routeStartGPS=null;}
 clearRoute();routeDirectStops=true;go(1);
 if(routeReady()&&!routeData)calculateRoute();
}
function cloudReserveTrip(){
 if(cloudOrderAction)return;
 if(page!==1||!routeData){cloudPlanTrip(true,false);return}
 const d=routeDashboard(),state=routeNavigationState(d);
 if(!state.calculated){cloudRequestFeedback('Vispirms aprēķini maršrutu ar visām pieturām.',true);return}
 if(!state.canSend){cloudRequestFeedback('Pārbaudi produktu pieejamību un rezervāciju statusu.',true);return}
 const entries=routeTripEntries().map(([,entry])=>entry);cloudOrderFeedbackId=null;
 if(!routeReservationWithinLimit(entries.filter(s=>!s.reservationId))){cloudRequestFeedback(reservationLimitMessage,true);return}
 return cloudSubmitRequests(entries.filter(s=>!s.reservationId&&!cloudTripLocked(s)&&cloudContextVisible(s.i)&&s.amount<=available(s.i)));
}
async function cloudSubmitRequests(items,feedbackId=null){
 if(!cloudUser){guestLoginPrompt('Lai nosūtītu rezervācijas, pieraksties savā KlauKur kontā.');return}if(!cloudClient||cloudOrderAction||!items.length)return;
 if(moderationMine?.suspended){cloudRequestFeedback('Jauni darījumi ir apturēti. Skati administrācijas paziņojumu.',true);return false}
 if(!connectionGuard()){cloudRequestFeedback(connectionBlockedText(),true);return false}
 cloudOrderFeedbackId=feedbackId;cloudOrderFeedbackError=false;
 if(!routeReservationWithinLimit(items)){cloudRequestFeedback(reservationLimitMessage,true);return}
 const user=cloudUser.id,epoch=cloudAuthGeneration;
 const selection=page===1&&routeData&&!routePicking()?selectedStops():null,plan=selection&&activeStopPlan(selection);
 if(!plan||plan.key!==selection.key||selection.excluded.length||plan.stops.length!==selection.stops.length){cloudRequestFeedback('Vispirms aprēķini maršrutu ar visām pieturām.',true);return}
 const payload=[],submitNow=Date.now();
 for(const s of items){
  const p=db.products[s.i];if(!p?.cloud||!cloudContextVisible(s.i)||myPublication(p)||!Number.isInteger(s.amount)||s.amount<1||s.amount>available(s.i)){cloudRequestFeedback('Pārbaudi pieejamo daudzumu.',true);return}
  if(cloudOrders.some(o=>o.product_id===p.cloudId&&o.buyer_id===user&&['pending','confirmed'].includes(o.status))){cloudRequestFeedback('Šim produktam jau ir aktīva rezervācija.',true);return}
  const stopIndex=selection.stops.findIndex(g=>g.items.some(item=>item.i===s.i)),now=submitNow;
  if(stopIndex<0||!Number.isFinite(plan.arrivals[stopIndex])){cloudRequestFeedback('Pietura nav iekļauta aprēķinātajā maršrutā.',true);return}
  const direct=plan.directPickup&&routeDirectPickupMatches(selection),arrival=direct&&routeDirectPickup.pickupEta?Date.parse(routeDirectPickup.pickupEta):direct&&routeDirectPickup.immediate?now+Math.max(60000,plan.arrivals[stopIndex]*1000):stopArrivalDate(plan.arrivals[stopIndex],stopIndex).getTime();
  if(!Number.isFinite(arrival)||arrival<=now||direct&&routeDirectPickup.pickupEta&&arrival<now+plan.duration*1000){cloudRequestFeedback('Ierašanās laiks vairs nav sasniedzams. Maini brauciena laiku un aprēķini maršrutu vēlreiz.',true);return}
  const eta=new Date(arrival);
  if(!reservationWithinLimit(eta,now)){cloudRequestFeedback(reservationLimitMessage,true);return}
  if(!expiryAllows(p,eta)||checkAvailabilityWindow(sellerSchedule(p).settings,eta,direct?0:stopWait)===false){cloudRequestFeedback('Pārdevējs vai produkts izvēlētajā laikā nav pieejams. Izvēlies citu laiku.',true);return}
  const etaString=eta.toISOString();
  const key=JSON.stringify([p.cloudId,s.amount,Math.round(p.price*100)]);if(!cloudPendingIds.has(key))cloudPendingIds.set(key,crypto.randomUUID());
  payload.push({id:cloudPendingIds.get(key),product_id:p.cloudId,quantity:s.amount,price_cents:Math.round(p.price*100),pickup_eta:etaString});
 }
 let snapshot;try{snapshot=buyerTripSnapshot(selection,plan,payload)}catch(e){cloudRequestFeedback(e.message||'Maršrutu nevar saglabāt.',true);return}
 const tripId=payload[0].id;
 connectionRememberRequests(payload);cloudOrderAction=true;cloudOrderMessage='Nosūtām…';cloudRefreshSelection();
 try{
  let tripSaved=true;let {data,error}=await cloudClient.rpc('laukur_submit_buyer_trip',{p_trip_id:tripId,p_plan:snapshot.plan,p_requests:payload,p_reservation_ids:snapshot.ids}).select(CLOUD_ORDER_COLS);
  if(error){const check=await cloudClient.from('reservations').select(CLOUD_ORDER_COLS).in('id',payload.map(x=>x.id));if(check.error||check.data?.length!==payload.length)throw error;data=check.data;const saved=await cloudClient.from('buyer_trips').select('id').eq('id',tripId).eq('buyer_id',user).maybeSingle();tripSaved=!!saved.data&&!saved.error}
  if(!Array.isArray(data)||data.length!==payload.length)throw Error('Nepilnīgs rezervāciju rezultāts.');
  if(cloudUser?.id!==user||cloudAuthGeneration!==epoch)return;
  connectionReconcileRequests(data);cloudOrdersEpoch++;cloudOrdersBusy=false;for(const o of data){cloudOrders=[o,...cloudOrders.filter(x=>x.id!==o.id)];const s=cloudTrip.get(o.product_id);if(s){s.reservationId=o.id;s.reservation=o}if(plan.directPickup&&routeDirectPickup&&o.pickup_eta)routeDirectPickup.pickupEta=o.pickup_eta;for(const [k,v] of cloudPendingIds)if(v===o.id)cloudPendingIds.delete(k);}
  if(tripSaved)buyerTripRemember(tripId,snapshot);buyerTripLoad(true);
  cloudOrderMessage=data.some(o=>o.is_demo)?'✓ Rezervācijas nosūtītas. Demo rezervācijas apstiprinās automātiski pēc testa maksājuma autorizācijas.':payload.length===1?'✓ Rezervācijas pieprasījums nosūtīts. Gaidi pārdevēja apstiprinājumu.':'✓ Rezervācijas pieprasījumi nosūtīti. Gaidi pārdevēju apstiprinājumu.';
  if(!tripSaved){diagnosticLog('reservation','submit','failed');cloudOrderMessage+=' Rezervācijas atrodamas sadaļā Pirkumi, bet brauciena saglabāšanu nevarēja apstiprināt.';}
  cloudLoadReservations();
  return true;
 }catch(e){if(cloudUser?.id===user&&cloudAuthGeneration===epoch){connectionRequireSync(connectionTransportError(e));diagnosticLog('reservation','submit',diagnosticCode(e));cloudOrderMessage=e?.message?.includes('reservation pickup exceeds 5 days')?reservationLimitMessage:e?.message?.includes('price changed')?'Cena ir mainījusies. Atjauno piedāvājumus.':e?.message?.includes('reservation already linked to trip')?'Rezervācija jau ir citā braucienā. Atver to sadaļā Pirkumi.':e?.code==='23505'?'Šim produktam jau ir neapstiprināts pieprasījums.':e?.message?.includes('seller unavailable')?'Pārdevējs izvēlētajā laikā nav aktīvs. Atjauno piedāvājumus.':e?.message?.includes('product unavailable')?'Produkts vai daudzums vairs nav pieejams izvēlētajā laikā.':'Neizdevās apstiprināt nosūtīšanu. Mēģini vēlreiz; tas pats pieprasījums netiks dublēts.';cloudOrderFeedbackError=true;cloudLoadMarket();cloudLoadReservations()}}
 finally{if(cloudUser?.id===user&&cloudAuthGeneration===epoch){cloudOrderAction=false;cloudRefreshSelection()}}
}


// Saved trips are private presentation records; reservation/payment records stay authoritative.
let buyerTrips=[],buyerTripsReady=false,buyerTripsLoading=false,buyerTripsError='',buyerTripsEpoch=0,buyerTripsLoadedAt=0,buyerTripMapId=null,buyerTripRouteId=null,buyerTripDeleteTarget=null;
const buyerTripExpanded=new Set(),buyerTripCollapsed=new Set(),buyerTripDeleting=new Set();
let buyerTripReplanDismissed=null,buyerTripReplanIntent=null;
function buyerTripReset(){
 buyerTripReplanDismissed=null;buyerTripReplanIntent=null;
 buyerReplacement?.controller?.abort();buyerReplacement=null;buyerReplacementDismissed.clear();buyerReplacementIds.clear();activeDriveReset();buyerTrips=[];buyerTripsReady=false;buyerTripsLoading=false;buyerTripsError='';buyerTripsEpoch++;buyerTripsLoadedAt=0;buyerTripMapId=null;buyerTripRouteId=null;buyerTripDeleteTarget=null;buyerTripExpanded.clear();buyerTripCollapsed.clear();buyerTripDeleting.clear();
 const dlg=$('buyerTripDeleteDialog');if(dlg?.open)dlg.close();
}
function buyerTripIds(t){return (t?.buyer_trip_reservations||[]).map(x=>x.reservation_id)}
function buyerTripById(id){return buyerTrips.find(t=>t.id===id)}
function buyerTripForOrder(id){return buyerTrips.find(t=>buyerTripIds(t).includes(id))}
function buyerTripOrders(t){const ids=new Set(buyerTripIds(t));return cloudOrders.filter(o=>o.buyer_id===cloudUser?.id&&ids.has(o.id))}
function buyerTripAllStopsCancelled(t){
 if(!t||!cloudOrdersReady||cloudOrdersError||!Array.isArray(t.plan?.stops)||!t.plan.stops.length)return false;
 const ids=buyerTripIds(t),orders=new Map(buyerTripOrders(t).map(o=>[o.id,o.status]));
 const cancelled=id=>['cancelled','rejected'].includes(orders.get(id));
 return ids.length>0&&ids.every(cancelled)&&t.plan.stops.every(s=>Array.isArray(s.reservation_ids)&&s.reservation_ids.length>0&&s.reservation_ids.every(cancelled));
}
function buyerTripReplanKey(t){return t.id+':'+(t.revision||0)}
function buyerTripReplanPrompt(t){
 if(!buyerTripAllStopsCancelled(t))return '';
 const dismissed=buyerTripReplanDismissed===buyerTripReplanKey(t);
 return '<div class="buyer-trip-replan"><small role="status">Pieturas ir atceltas</small>'+(dismissed?'':'<div class="buyer-trip-replan-question"><p>Vai meklēt jaunas pieturas, saglabājot brauciena galamērķi un plānotās preces?</p><div class="buyer-trip-replan-actions"><button type="button" onclick="buyerTripReplan()">Jā</button><button type="button" class="route-step-secondary" onclick="buyerTripReplanNo()">Nē</button></div></div>')+'</div>';
}
function buyerTripReplanNo(){const t=buyerTripById(buyerTripMapId);if(!buyerTripAllStopsCancelled(t))return;buyerTripReplanDismissed=buyerTripReplanKey(t);buyerReplacementRefresh()}
function buyerTripReplan(){
 const t=buyerTripById(buyerTripMapId),p=t?.plan;
 if(!buyerTripAllStopsCancelled(t)||buyerReplacement?.busy||!routeNavigationPoint(p.start)||!routeNavigationPoint(p.end))return;
 const ids=new Set(buyerTripIds(t));
 if([...cloudTrip.values()].some(s=>!ids.has(s.reservationId)||['pending','confirmed'].includes(cloudTripReservation(s)?.status))){laukurAlert('Tev jau ir cits maršruta plāns vai aktīvas preces. Pabeidz to, pirms pārplāno šo braucienu.');return}
 const names=[...new Map(buyerTripOrders(t).filter(o=>String(o.product_name||'').trim()).map(o=>[routeProductChoiceKey(o.product_name),o.product_name])).values()];
 buyerReplacementClear();
 if(activeDrive?.id===t.id)activeDriveReset();
 if(buyerTripRouteId)buyerTripLeaveRoute();
 for(const [key,s] of cloudTrip)if(ids.has(s.reservationId))cloudTrip.delete(key);
 clearRoute();routeDirectPickup=null;routeDirectStops=false;locationRequest++;locationPending=false;locationMessage='';found=false;
 from=String(p.from||'').trim()||p.start.join(', ');to=String(p.to||'').trim()||p.end.join(', ');routeStartGPS={label:from,point:[...p.start]};
 buyerTripReplanIntent={endLabel:to,end:[...p.end],names,filter:names.length>0};
 stopDeparture=defaultDeparture();query='';routeCategorySet.clear();routeCategoryProductFilters.clear();
 go(1);if(page===1)calculateRoute();
}
function buyerTripReplanMatches(p){return !buyerTripReplanIntent?.filter||buyerTripReplanIntent.names.some(n=>routeProductChoiceKey(n)===routeProductChoiceKey(p.name))}
function buyerTripReplanClearFilter(){if(!buyerTripReplanIntent)return;buyerTripReplanIntent.filter=false;refreshRouteResults()}
function buyerTripReplanNote(){
 const a=buyerTripReplanIntent;if(!a)return '';
 return '<div class="buyer-trip-replan-note"><small>Pārplānojam braucienu'+(a.names.length?' · Plānotās preces: '+esc(a.names.join(', ')):'')+'. Jaunas rezervācijas būs jāapstiprina atsevišķi.</small>'+(a.filter?'<button type="button" class="route-step-secondary" onclick="buyerTripReplanClearFilter()">Rādīt visas preces</button>':'')+'</div>';
}
function buyerTripActive(t){const orders=buyerTripOrders(t);return !orders.length||orders.some(o=>['pending','confirmed'].includes(o.status))||!orders.some(o=>o.status==='received')||buyerReplacementOrders(t).length>0}
function buyerTripLinkedActiveIds(){return new Set(buyerTrips.filter(buyerTripActive).flatMap(buyerTripIds))}
function buyerTripRefreshOrders(){paintPurchaseNavBadge();const el=$('cloudBuyerOrders');if(el&&cloudUser)el.innerHTML=cloudOrdersView(false)}
async function buyerTripLoad(force=false){
 if(!cloudUser||!cloudClient||navigator.onLine===false||buyerTripsLoading||(!force&&buyerTripsReady&&!buyerTripsError&&Date.now()-buyerTripsLoadedAt<30000))return;
 const uid=cloudUser.id,epoch=++buyerTripsEpoch;buyerTripsLoading=true;
 try{
  let rows=[];
  for(let off=0;;off+=20){
   const {data,error}=await cloudClient.from('buyer_trips').select('id,buyer_id,plan,revision,created_at,buyer_trip_reservations(reservation_id,replaces_reservation_id)').eq('buyer_id',uid).order('created_at',{ascending:false}).order('id').range(off,off+19);
   if(epoch!==buyerTripsEpoch||cloudUser?.id!==uid)return;if(error)throw error;
   rows.push(...(data||[]));if(!data||data.length<20)break;
  }
  buyerTrips=rows;buyerTripsReady=true;buyerTripsError='';buyerTripsLoadedAt=Date.now();if(activeDrive&&!buyerTripById(activeDrive.id))activeDriveReset();if(buyerTripMapId&&!buyerTripById(buyerTripMapId)){buyerTripMapId=null;if(page===2)render()}
 }catch(e){if(epoch===buyerTripsEpoch&&cloudUser?.id===uid)buyerTripsError='Braucienus neizdevās ielādēt. Pieskaries Pirkumi, lai mēģinātu vēlreiz.'}
 finally{if(epoch===buyerTripsEpoch&&cloudUser?.id===uid){buyerTripsLoading=false;buyerTripRefreshOrders();if(buyerTripMapId)activeDriveSyncStatuses()}}
}
function buyerTripSnapshot(selection,plan,payload){
 const newOrders=new Map(payload.map(o=>[o.product_id,o])),ids=[];
 const stops=plan.stops.map((stop,i)=>{
  const group=selection.stops[i],orders=group.items.map(item=>{
   const p=db.products[item.i],o=newOrders.get(p?.cloudId)||cloudTripReservation(cloudTrip.get(p?.cloudId));
   if(!o?.id)throw Error('Pieturai trūkst rezervācijas.');
   ids.push(o.id);return o;
  });
  return {point:stop.point,seller:stop.seller||group.seller,place:stop.place||group.place,eta:orders.find(o=>o.pickup_eta)?.pickup_eta||null,reservation_ids:orders.map(o=>o.id)};
 });
 if(!ids.length||new Set(ids).size!==ids.length||ids.length>100)throw Error('Pārbaudi brauciena pieturas.');
 const line=(plan.line||[]).filter(routeNavigationPoint),stride=Math.max(1,Math.ceil(line.length/10000));
 const points=line.filter((_,i)=>i%stride===0||i===line.length-1);
 if(points.length<2||!routeNavigationPoint(plan.start)||!routeNavigationPoint(plan.end))throw Error('Maršrutu nevar saglabāt.');
 const direct=!!plan.directPickup;
 return {ids,plan:{v:1,from:from||'Sākumpunkts',to:direct?(stops[0].place||stops[0].seller||to):to||'Galamērķis',start:plan.start,end:plan.end,line:points,distance:plan.distance,duration:plan.duration+(direct?0:stopWait*60*stops.length),departure:stopDeparture?new Date(stopDeparture).toISOString():null,direct,stops}};
}
function buyerTripRemember(id,snapshot){
 buyerTripsEpoch++;buyerTripsLoading=false;buyerTripsReady=true;
 const t={id,buyer_id:cloudUser.id,plan:snapshot.plan,revision:0,created_at:new Date().toISOString(),buyer_trip_reservations:snapshot.ids.map(reservation_id=>({reservation_id}))};
 buyerTrips=[t,...buyerTrips.filter(x=>x.id!==id)];buyerTripExpanded.add(id);buyerTripCollapsed.delete(id);buyerTripReplanIntent=null;buyerPurchaseGroupOpen.add('planned');buyerTripRouteId=id;
 if(page!==1)buyerTripLeaveRoute();
}
function buyerTripLeaveRoute(){
 if(!buyerTripRouteId)return;
 const t=buyerTripById(buyerTripRouteId),ids=new Set(buyerTripIds(t));
 for(const [key,entry] of cloudTrip){if(ids.has(entry.reservationId))cloudTrip.delete(key)}
 buyerTripRouteId=null;clearRoute();routeDirectPickup=null;routeDirectStops=false;from='';to='';routeStartGPS=null;
}
function buyerTripToggle(el){const id=el.dataset.tripId,t=buyerTripById(id),card=el.closest('.saved-trip-card'),parent=card?.parentElement,count=buyerTrips.filter(buyerTripActive).length;if(!el.isConnected||!t||!card||count<2)return;if(buyerTripExpanded.has(id)){buyerTripExpanded.delete(id);buyerTripCollapsed.add(id)}else{buyerTripExpanded.add(id);buyerTripCollapsed.delete(id)}card.outerHTML=buyerTripCard(t);[...(parent?.querySelectorAll('[data-trip-fold]')||[])].find(b=>b.dataset.tripId===id)?.focus({preventScroll:true})}
function buyerTripCancellationInfo(o){
 if(!o||!['cancelled','rejected'].includes(o.status))return null;
 const reason=String(o.cancellation_reason||'').trim();
 if(o.status==='rejected')return {icon:'seller',label:'Pārdevējs noraidīja rezervāciju',reason};
 if(o.cancelled_by==='seller')return {icon:'seller',label:'Atcēla pārdevējs',reason};
 if(o.cancelled_by==='buyer')return {icon:'buyer',label:'Atcēla pircējs',reason};
 if(o.cancelled_by==='system'){
  const r=reason.replace(/[.\s]+$/g,'').toLocaleLowerCase('lv');
  const deadlines={
   'pārdevējs noteiktajā termiņā neapstiprināja rezervāciju':'Apstiprināšanas laiks ir beidzies',
   'beidzies maksājuma autorizācijas termiņš':'Beidzies maksājuma autorizācijas termiņš',
   'beidzies plānotais saņemšanas termiņš':'Beidzies plānotais saņemšanas termiņš',
   'beidzies rezervācijas derīguma termiņš':'Beidzies rezervācijas derīguma termiņš'
  };
  if(Object.hasOwn(deadlines,r))return {icon:'clock',label:deadlines[r],reason:''};
  return {icon:'info',label:'Atcelta automātiski',reason};
 }
 return {icon:'info',label:'Rezervācija atcelta',reason};
}
function buyerTripCancellationIcon(kind){
 const paths={clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',seller:'<path d="M3 9l2-5h14l2 5M3 9v2a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0V9H3M5 14v6h14v-6M10 20v-4h4v4"/>',buyer:'<circle cx="12" cy="7" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>'};
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(paths[kind]||paths.info)+'</svg>';
}
function buyerTripCancellationShow(el){
 const o=cloudOrderById(el.dataset.id);if(!o||o.buyer_id!==cloudUser?.id)return;
 const info=buyerTripCancellationInfo(o);if(!info)return;
 laukurAlert(info.label+(info.reason?'. Iemesls: '+info.reason:''),{title:'Atcelšanas iemesls',anchor:panelMotionButtonRect(el)});
}
function buyerTripOrderSummary(o){
 if(['pending','confirmed'].includes(o.status))return cloudBuyerOrderCard(o);
 const info=buyerTripCancellationInfo(o),status=esc(cloudStatusLabels[o.status]||o.status);
 const meta=info?'<span class="saved-trip-closed-status"><small>'+status+'</small><button type="button" class="saved-trip-reason-icon" data-id="'+esc(o.id)+'" aria-label="'+esc(info.label)+'" title="'+esc(info.label)+'" onclick="buyerTripCancellationShow(this)">'+buyerTripCancellationIcon(info.icon)+'</button></span>':'<small>'+status+'</small>';
 return '<div class="saved-trip-finished"><span>'+esc(o.icon||'🧺')+' '+esc(o.product_name)+' · '+esc(o.quantity)+' '+esc(o.unit)+(o.transaction_number?'<small class="transaction-number-text">'+esc(o.transaction_number)+'</small>':'')+'</span>'+meta+'</div>';
}
function buyerTripCard(t){
 const count=buyerTrips.filter(buyerTripActive).length;
 const p=t.plan||{},stops=Array.isArray(p.stops)?p.stops:[],orders=buyerTripOrders(t),orderMap=new Map(orders.map(o=>[o.id,o])),active=orders.filter(o=>['pending','confirmed'].includes(o.status)),pending=orders.filter(o=>o.status==='pending').length;
 const total=orders.filter(o=>!['rejected','cancelled'].includes(o.status)).reduce((sum,o)=>sum+(cloudPaymentTests.has(o.id)?paymentFinalAmount(cloudPaymentTests.get(o.id)):Number(o.quantity)*Number(o.price_cents)),0);
 const date=p.departure&&Number.isFinite(Date.parse(p.departure))?pickupEtaLabel(p.departure):'';
 const status=buyerTripAllStopsCancelled(t)?'Pieturas ir atceltas':buyerReplacementOrders(t).length?'Noraidījums · pieejama aizvietotāja meklēšana':pending?'Gaida apstiprinājumu':active.length?'Apstiprināts':orders.length?'Nav aktīvu rezervāciju':'Pārbauda rezervācijas';
 const foldable=count>1,open=!foldable||buyerTripExpanded.has(t.id);
 const money='€'+(total/100).toFixed(2);
 const stopRows=stops.map((stop,i)=>{
  const rows=(Array.isArray(stop.reservation_ids)?stop.reservation_ids:[]).map(id=>orderMap.get(id)).filter(Boolean);
  return '<section class="saved-trip-stop"><div class="saved-trip-stop-head"><span class="trip-summary-number">'+(p.direct?'B':i+1)+'</span><div><b>'+esc(stop.seller||stop.place||'Pietura')+'</b><small>'+esc(stop.place||'')+'</small></div><small>'+esc(pickupEtaLabel(rows.find(o=>o.pickup_eta)?.pickup_eta||stop.eta))+'</small></div>'+rows.map(buyerTripOrderSummary).join('')+'</section>';
 }).join('');
 const shown=new Set(stops.flatMap(x=>Array.isArray(x.reservation_ids)?x.reservation_ids:[]));
 const remaining=orders.filter(o=>!shown.has(o.id)).map(buyerTripOrderSummary).join('');
 const title='<span class="saved-trip-heading-info"><b>'+esc(p.from||'Sākumpunkts')+' → '+esc(p.to||'Galamērķis')+'</b><small>'+esc(date?date+' · ':'')+'Pieturas · '+stops.length+'</small></span>';
 const head=foldable?'<button type="button" class="saved-trip-fold" data-trip-fold data-trip-id="'+esc(t.id)+'" aria-expanded="'+open+'" onclick="buyerTripToggle(this)">'+title+'<svg viewBox="0 0 16 16" aria-hidden="true" style="transform:rotate('+(open?180:0)+'deg)"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>':title;
 return '<article class="saved-trip-card'+(open?'':' saved-trip-collapsed')+'"><div class="saved-trip-heading">'+head+'<button type="button" class="saved-trip-delete" data-id="'+esc(t.id)+'" onclick="buyerTripOpenDelete(this.dataset.id)" aria-label="Dzēst braucienu" title="Dzēst braucienu">×</button></div><div class="saved-trip-status '+(pending?'trip-status-pulse':'')+'">'+esc(status)+'</div>'+(open?'<div class="trip-summary-metrics"><span><small>Attālums</small><b>'+esc(Number.isFinite(p.distance)?routeKm(p.distance/1000):'—')+'</b></span><span><small>Ilgums</small><b>'+esc(Number.isFinite(p.duration)?routeTime(p.duration):'—')+'</b></span><span><small>Pirkumi</small><b>'+money+'</b></span></div><div class="saved-trip-stops"><div class="trip-summary-stop trip-summary-endpoint"><span class="trip-summary-number">A</span><b>'+esc(p.from||'Sākumpunkts')+'</b></div>'+stopRows+remaining+(!p.direct?'<div class="trip-summary-stop trip-summary-endpoint"><span class="trip-summary-number">B</span><b>'+esc(p.to||'Galamērķis')+'</b></div>':'')+'</div><div class="saved-trip-actions"><button type="button" data-id="'+esc(t.id)+'" onclick="buyerTripFocusMap(this.dataset.id)">'+(!buyerTripAllStopsCancelled(t)&&buyerReplacementOrders(t).length?'Meklēt aizvietotāju':'Rādīt kartē')+'</button></div>':'')+'</article>';
}

/* Foreground, device-only journey tracking. Reservation status remains server-authoritative. */
let activeDrive=null,activeDriveWatch=null,activeDriveMarker=null,activeDriveProgressLayer=null,activeDriveReplacement=null;
const activeDriveColors={confirmed:'#287747',pending:'#B96F12',rejected:'#BC3939',received:'#747E80',unknown:'#747E80'};
const activeDriveLabels={confirmed:'Apstiprināts',pending:'Gaida apstiprinājumu',rejected:'Noraidīts / atcelts',received:'Saņemts',unknown:'Pārbauda statusu'};
function activeDriveState(o){return !o?'unknown':o.status==='confirmed'?'confirmed':o.status==='pending'?'pending':o.status==='received'?'received':['rejected','cancelled'].includes(o.status)?'rejected':'unknown'}
function activeDriveStopOrders(id,stop){const t=buyerTripById(id);if(!t)return [];const map=new Map(buyerTripOrders(t).map(o=>[o.id,o]));return (stop.reservation_ids||[]).map(r=>map.get(r)||null)}
function activeDriveStopVisual(id,stop){
 const states=activeDriveStopOrders(id,stop).map(activeDriveState),unique=[...new Set(states.length?states:['unknown'])];
 const colors=unique.map(k=>activeDriveColors[k]);const background=colors.length===1?colors[0]:'conic-gradient('+colors.map((c,i)=>c+' '+i*100/colors.length+'% '+(i+1)*100/colors.length+'%').join(',')+')';
 return {background,label:unique.map(k=>activeDriveLabels[k]).join(' · '),done:unique.length===1&&unique[0]==='received'};
}
function activeDriveStopPopup(route,index){
 const stop=route.stops[index];if(!stop)return '';
 const rows=activeDriveStopOrders(route.tripId,stop),visual=activeDriveStopVisual(route.tripId,stop);
 return '<h3>'+esc('Pietura '+(index+1)+' · '+(stop.seller||''))+'</h3><p>'+esc(stop.place||'')+'</p><small>'+esc(visual.label)+'</small>'+rows.filter(Boolean).map(o=>'<div class="drive-popup-product"><b>'+esc(o.icon||'🧺')+' '+esc(o.product_name)+' · '+esc(o.quantity)+' '+esc(o.unit)+'</b><small>'+esc(activeDriveLabels[activeDriveState(o)])+'</small>'+(buyerReplacementOrders(buyerTripById(route.tripId)).some(x=>x.id===o.id)?'<button type="button" onclick="buyerReplacementRetry()">Meklēt aizvietotāju</button>':'')+'</div>').join('');
}
function activeDriveClearLayers(){
 if(activeDriveMarker){activeDriveMarker.remove();activeDriveMarker=null}
 if(activeDriveProgressLayer){activeDriveProgressLayer.remove();activeDriveProgressLayer=null}
}
function activeDrivePause(){
 if(activeDriveWatch!==null){try{navigator.geolocation.clearWatch(activeDriveWatch)}catch{}activeDriveWatch=null}
 if(activeDrive){livePickupPauseTrip(activeDrive.id);activeDrive.controller?.abort();activeDrive.controller=null;activeDrive.off=0;activeDrive.point=null;activeDrive.projection=null;activeDrive.gpsMessage=activeDrive.gps?'GPS pauzēts':'GPS izslēgts'}
 activeDriveClearLayers();
}
function activeDriveReset(){
 activeDrivePause();if(activeDrive)livePickupStopTrip(activeDrive.id);activeDrive=null;activeDriveReplacement?.controller?.abort();activeDriveReplacement=null;
 for(const id of ['activeDriveInfoDialog','activeDriveReplacementDialog']){const d=$(id);if(d?.open)d.close()}
}
function activeDriveLegendHTML(){
 const pin=(background,label)=>'<span class="stop-map-pin saved-stop-pin" style="background:'+background+';flex-shrink:0;width:15px;height:15px;box-sizing:border-box;border-width:1px;font:700 9px/1 system-ui;box-shadow:0 1px 3px #0005" aria-hidden="true">'+label+'</span>';
 const row=(background,number,label)=>'<li style="display:flex;align-items:flex-start;gap:4px;min-width:0">'+pin(background,number)+'<span>'+esc(label)+'</span></li>';
 const mixed='conic-gradient('+activeDriveColors.confirmed+' 0% 50%,'+activeDriveColors.pending+' 50% 100%)';
 return '<div style="display:grid;gap:6px"><p><b>Pieturu apzīmējumi kartē</b></p><p>Cipari norāda pieturu secību. A – sākumpunkts, B – galamērķis (ja attēlots).</p><ul style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 8px;list-style:none;padding:0;margin:0;font-size:12px;line-height:1.3">'+
  row(activeDriveColors.confirmed,'1','Zaļš – '+activeDriveLabels.confirmed)+
  row(activeDriveColors.pending,'2','Oranžs – '+activeDriveLabels.pending)+
  row(activeDriveColors.rejected,'3','Sarkans – '+activeDriveLabels.rejected)+
  row(activeDriveColors.unknown,'4','Pelēks – '+activeDriveLabels.unknown)+
  row(activeDriveColors.received,'✓','Pelēks ar ķeksīti – viss saņemts')+
  row(mixed,'5','Vairākas krāsas – rezervācijām pieturā ir dažādi statusi')+
 '</ul></div>';
}
function activeDriveInfoIcon(id){
 return '<button type="button" class="active-drive-info-icon" data-id="'+esc(id)+'" onclick="activeDriveInfo(this.dataset.id)" aria-label="Brauciena informācija" title="Pieturu apzīmējumi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor" stroke="none"/></svg></button>';
}
function activeDriveLaunchHTML(id,canStart=true){
 const resume=activeDrive?.id===id;
 return '<div class="active-drive-launch"><button type="button" class="active-drive-start'+(canStart&&!resume?' is-waiting':'')+'" data-id="'+esc(id)+'" onclick="activeDriveStart(this.dataset.id)" '+(!canStart?'disabled':'')+'>'+(resume?'Turpināt braucienu':'<span class="active-drive-start-content">Dodamies ceļā<svg class="active-drive-start-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4.5 12h14.2M12.8 6.1l5.9 5.9-5.9 5.9"/></svg></span>')+'</button>'+activeDriveInfoIcon(id)+'</div>';
}
function activeDriveInfo(id){
 const t=buyerTripById(id);if(!t||!buyerTripMapRoute(t)||!cloudUser)return;
 const d=buyerTripDialog('activeDriveInfoDialog','Brauciena informācija'),orders=buyerTripOrders(t),waiting=orders.filter(o=>o.status==='pending').length;
 const canStart=activeDrive?.id!==id&&orders.some(o=>['pending','confirmed'].includes(o.status));
 d.innerHTML='<div class="cloud-cancel-form"><h3>Brauciena informācija</h3>'+(canStart&&activeDrive?'<p>Uzsākot šo braucienu, pašreizējais brauciena režīms tiks pārtraukts. Rezervācijas netiks atceltas.</p>':'')+(waiting?'<p>'+waiting+(waiting===1?' rezervācija':' rezervācijas')+' vēl gaida apstiprinājumu. Pirms saņemšanas pārbaudi statusu.</p>':'')+activeDriveLegendHTML()+'<p>Ar tavu atļauju apstiprinātie pārdevēji redz GPS un atlikušo ceļu līdz savai pieturai no 30 min pirms plānotās ierašanās, kamēr KlauKur ir atvērts. Kopīgošana beidzas pēc saņemšanas, atcelšanas, brauciena beigām vai ne vēlāk kā 30 min pēc plānotās ierašanās. To vari izslēgt jebkurā brīdī.</p>'+(canStart?'<button type="button" class="wide route-step-secondary" data-id="'+esc(id)+'" onclick="activeDriveStart(this.dataset.id,false)">Sākt bez GPS</button>':'')+'<button type="button" class="welcome-skip" onclick="this.closest(\'dialog\').close()">Aizvērt</button></div>';
 if(!d.open)laukurShowModal(d);
}
// Capture the compact launch surface before render replaces the map panel.
function activeDriveLaunchBounds(id){
 if(!panelMotionAllowed())return null;
 const button=document.querySelector('.active-drive-launch .active-drive-start');
 if(!button||button.dataset.id!==id)return null;
 const panel=button.closest('.active-drive-panel'),r=(panel||button).getBoundingClientRect();
 return {width:r.width+(panel?0:54),height:r.height+(panel?0:14)};
}
const activeDrivePanelMotions=new WeakMap();
function activeDriveCancelPanelMotion(panel){
 const previous=activeDrivePanelMotions.get(panel);
 if(previous){previous.cleanup();previous.motion.cancel()}
}
function activeDriveExpandPanel(from,fade=true){
 if(!from||!panelMotionAllowed())return;
 const panel=document.querySelector('.active-drive-panel');
 if(!panel||!panel.querySelector('.active-drive-panel-title')||typeof panel.animate!=='function')return;
 activeDriveCancelPanelMotion(panel);
 const target=panel.getBoundingClientRect();
 if(!target.width||!target.height)return;
 const startWidth=Math.max(1,from.width),startHeight=Math.max(1,from.height);
 if(Math.abs(target.width-startWidth)+Math.abs(target.height-startHeight)<2)return;
 const previousOverflow=panel.style.overflow;
 panel.dataset.driveTargetHeight=String(target.height);panel.style.overflow='hidden';
 let motion;
 const cleanup=()=>{
  if(motion&&activeDrivePanelMotions.get(panel)?.motion!==motion)return;
  activeDrivePanelMotions.delete(panel);panel.style.overflow=previousOverflow;delete panel.dataset.driveTargetHeight;
 };
 try{
  motion=panel.animate([
   {width:startWidth+'px',height:startHeight+'px'},
   {width:target.width+'px',height:target.height+'px'}
  ],{duration:420,easing:'cubic-bezier(.22,.75,.22,1)'});
  activeDrivePanelMotions.set(panel,{motion,cleanup});
  motion.onfinish=cleanup;motion.oncancel=cleanup;
  if(fade)for(const child of panel.children){
   child.animate([{opacity:0,translate:'0px 4px',offset:0},{opacity:0,translate:'0px 4px',offset:.2},{opacity:1,translate:'0px 0px',offset:1}],{duration:420,easing:'ease-out'});
  }
 }catch{cleanup()}
}
let activeDriveStarting=false;
async function activeDriveStart(id,gps=true){
 if(activeDriveStarting)return;
 let t=buyerTripById(id);const route=buyerTripMapRoute(t);
 if(!t||!route||!cloudUser||!buyerTripOrders(t).some(o=>['pending','confirmed'].includes(o.status)))return;
 if(activeDrive?.id===id){buyerTripFocusMap(id);return}
 const startBounds=activeDriveLaunchBounds(id),anchor=laukurPromptAnchor(),uid=cloudUser.id,epoch=cloudAuthGeneration,previousDrive=activeDrive;
 let sharePickup=false;
 if(gps){activeDriveStarting=true;try{sharePickup=await livePickupStartSharingPreference(anchor)}finally{activeDriveStarting=false}}
 if(cloudUser?.id!==uid||cloudAuthGeneration!==epoch||activeDrive!==previousDrive||!(t=buyerTripById(id))||!buyerTripMapRoute(t)||!buyerTripOrders(t).some(o=>['pending','confirmed'].includes(o.status)))return;
 activeDriveReset();
 activeDrive={id,uid:cloudUser.id,gps:!!gps,panelCollapsed:false,sharePickup,shareExcluded:new Set(),accuracy:null,line:t.plan.line,duration:Number(t.plan.duration)||0,distance:Number(t.plan.distance)||0,point:null,projection:null,heading:null,follow:!!gps,cameraMove:false,lastFix:0,off:0,lastRoute:0,controller:null,needsRoute:false,gpsMessage:gps?'Gaida GPS signālu…':'GPS izslēgts',routeMessage:'',signature:'',targetsKey:null};
 buyerTripFocusMap(id);activeDriveSyncStatuses();activeDriveResume();activeDriveExpandPanel(startBounds);
}
function activeDriveFinish(){
 if(!activeDrive)return;const id=activeDrive.id;
 activeDriveReset();if(buyerTripMapId===id)render();else if(page===0||page===2)render();
}
function activeDriveShortcut(){return activeDrive&&cloudUser?.id===activeDrive.uid?'<button type="button" class="active-drive-shortcut" onclick="activeDriveReturn()" aria-label="Atvērt aktīvo braucienu">🚗 <span>Aktīvs brauciens</span> ›</button>':''}
function activeDriveReturn(){if(activeDrive&&cloudUser?.id===activeDrive.uid)buyerTripFocusMap(activeDrive.id)}
function activeDrivePanelClick(event){
 // The surrounding surface is a toggle, but interactive controls keep their own actions.
 if(event.defaultPrevented||event.target?.closest?.('button,a,input,label,select,textarea,summary,[role="button"],[contenteditable]'))return;
 activeDrivePanelToggle();
}
function activeDrivePanelToggle(){
 const d=activeDrive,panel=document.querySelector('.active-drive-panel.is-active');
 if(!d||buyerTripMapId!==d.id||!panel)return;
 const title=panel.querySelector('.active-drive-title-toggle'),content=panel.querySelector('#activeDrivePanelContent');
 if(!title||!content)return;
 const from=panelMotionAllowed()?panel.getBoundingClientRect():null;
 activeDriveCancelPanelMotion(panel);
 d.panelCollapsed=!d.panelCollapsed;
 panel.classList.toggle('is-collapsed',d.panelCollapsed);
 title.setAttribute('aria-expanded',String(!d.panelCollapsed));
 content.hidden=d.panelCollapsed;
 activeDriveExpandPanel(from,false);
}
function activeDriveMapTools(id){
 const d=activeDrive;if(!d||d.id!==id)return '';
 const following=!!(d.follow&&d.gps&&d.point&&Date.now()-d.lastFix<25000);
 return '<div class="nearby-tools-bottom active-drive-map-tools">'+nearbyTool('locate','Atsākt GPS sekošanu','activeDriveLocate()','id="activeDriveFollow" aria-pressed="'+following+'" '+(!d.gps?'disabled':''))+'</div>';
}
function activeDrivePanel(t){
 const on=activeDrive?.id===t?.id,canStart=buyerTripOrders(t).some(o=>['pending','confirmed'].includes(o.status)),collapsed=on&&!!activeDrive.panelCollapsed;
 const replacement='<div id="buyerTripCancelledNotice">'+buyerTripReplanPrompt(t)+'</div><div id="buyerReplacementOffer" aria-live="polite"></div>';
 queueMicrotask(buyerReplacementRefresh);
 if(!on)return '<section class="saved-trip-map-panel active-drive-panel">'+activeDriveLaunchHTML(t.id,canStart)+replacement+'</section>';
 return '<section class="saved-trip-map-panel active-drive-panel is-active'+(collapsed?' is-collapsed':'')+'" onclick="activeDrivePanelClick(event)"><div class="active-drive-panel-title"><button type="button" class="active-drive-title-toggle" aria-expanded="'+(!collapsed)+'" aria-controls="activeDrivePanelContent" onclick="activeDrivePanelToggle()"><span>🚗 Aktīvs brauciens</span><svg class="active-drive-title-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg></button>'+activeDriveInfoIcon(t.id)+'</div><div id="activeDrivePanelContent" class="active-drive-panel-content" '+(collapsed?'hidden':'')+'><div id="activeDriveStatus" class="active-drive-status" role="status">'+esc(activeDriveStatusText())+'</div>'+activeDriveShareHTML()+'<div class="active-drive-actions"><button type="button" onclick="buyerTripOpenNavigation(buyerTripMapId)">Navigācija</button><button type="button" class="route-step-secondary" onclick="activeDriveFinish()">Beigt</button></div>'+replacement+'</div></section>';
}
function activeDriveStatusText(){
 const d=activeDrive;if(!d)return '';
 const orders=buyerTripOrders(buyerTripById(d.id)),n=k=>orders.filter(o=>activeDriveState(o)===k).length;
 const summary=[n('confirmed')?'✓ '+n('confirmed'):null,n('pending')?'Gaida '+n('pending'):null,n('rejected')?'Noraidīti '+n('rejected'):null,n('received')?'Saņemti '+n('received'):null].filter(Boolean).join(' · ');
 const fresh=d.point&&Date.now()-d.lastFix<25000,pr=d.projection;
 const eta=fresh&&pr&&pr.distance<=.18&&pr.total>0&&d.duration>0?'Atlikušais ceļš ≈ '+routeKm(Math.max(0,pr.total-pr.at))+' · '+routeTime(Math.max(0,d.duration*(1-pr.at/pr.total))):'';
 return [summary,d.gps&&d.point&&!fresh?'GPS signāls novecojis':d.gpsMessage,d.routeMessage,eta].filter(Boolean).join(' · ');
}
function activeDriveLocate(){
 const d=activeDrive;if(!d?.gps)return;
 d.follow=true;d.animateNextFocus=true;activeDriveResume();activeDriveCamera(true);activeDrivePaint();
 clearTimeout(d.locateCollapseTimer);
 d.locateCollapseTimer=setTimeout(()=>{
  d.locateCollapseTimer=null;
  if(activeDrive===d&&buyerTripMapId===d.id&&!d.panelCollapsed)activeDrivePanelToggle();
 },300);
}
function activeDriveManualCamera(){
 const d=activeDrive;if(!d||d.cameraMove||mapRequest?.route?.tripId!==d.id)return;
 d.follow=false;d.animateNextFocus=false;d.cameraFlight=null;activeDrivePaintFollow();
 // A deliberate map gesture frees the map area, without toggling an already collapsed panel open.
 if(!d.panelCollapsed)activeDrivePanelToggle();
}
function activeDrivePaintFollow(){
 const b=$('activeDriveFollow');if(!b)return;const d=activeDrive;
 const following=!!(d?.follow&&d?.gps&&d.point&&Date.now()-d.lastFix<25000);
 b.classList.toggle('is-following',following);b.setAttribute('aria-pressed',String(following));b.title=following?'GPS sekošana aktīva':'Atsākt GPS sekošanu';
}
function activeDriveCamera(force=false){
 const d=activeDrive;if(!d?.follow||!d.gps||!d.point||Date.now()-d.lastFix>=25000||!activeMap||mapRequest?.route?.tripId!==d.id)return;
 const map=activeMap,c=map.getCenter(),zoom=map.getZoom(),focus=force||d.animateNextFocus||zoom<15;
 if(!force&&d.cameraFlight&&Date.now()<d.cameraFlight.until)return;
 if(!focus&&zoom>=15&&livePickupDistance([c.lat,c.lng],d.point)<7)return;
 d.cameraMove=true;
 try{
  if(focus){
   d.animateNextFocus=false;
   map.stop();
   if(!mapMotionReduced()&&typeof map.flyTo==='function'){
    const flight={until:Date.now()+GPS_FOCUS_DURATION*1000+300};d.cameraFlight=flight;
    const done=()=>{if(d.cameraFlight===flight)d.cameraFlight=null};
    map.once('moveend',done);setTimeout(done,GPS_FOCUS_DURATION*1000+350);
   }else d.cameraFlight=null;
   mapGPSFocus(map,d.point,force?15:Math.max(15,zoom));
  }else map.setView(d.point,Math.max(15,zoom),{animate:false});
 }finally{d.cameraMove=false}
}
function activeDriveProjection(line,pt){
 if(!Array.isArray(line)||line.length<2||!routeNavigationPoint(pt))return null;
 let min=Infinity,at=0,total=0,index=0,nearest=line[0];const scale=111.32*Math.max(.01,Math.cos(pt[0]*Math.PI/180));
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],ax=(a[1]-pt[1])*scale,ay=(a[0]-pt[0])*111.32,bx=(b[1]-pt[1])*scale,by=(b[0]-pt[0])*111.32,dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy,len=Math.sqrt(d),f=d?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/d)):0,dist=Math.hypot(ax+f*dx,ay+f*dy);
  if(dist<min){min=dist;at=total+f*len;index=i;nearest=[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]}total+=len;
 }
 return {distance:min,at,total,index,nearest};
}
function activeDrivePaint(){
 const status=$('activeDriveStatus');if(status)status.textContent=activeDriveStatusText();activeDrivePaintFollow();
 const d=activeDrive;if(!d||!d.gps||!activeMap||mapRequest?.route?.tripId!==d.id||!d.point||Date.now()-d.lastFix>=25000){activeDriveClearLayers();return}
 const icon=L.divIcon({className:'active-drive-marker-wrap',html:'<div class="active-drive-marker"><i style="transform:rotate('+Math.round(d.heading??0)+'deg)">▲</i><span>🚗</span></div>',iconSize:[40,40],iconAnchor:[20,20]});
 if(activeDriveMarker){activeDriveMarker.setLatLng(d.point);activeDriveMarker.setIcon(icon)}
 else activeDriveMarker=L.marker(d.point,{icon,zIndexOffset:2000,interactive:false,keyboard:false}).addTo(activeMap);
 const pr=d.projection,points=pr&&pr.distance<=.18?[...d.line.slice(0,pr.index),pr.nearest]:[];
 if(points.length>=2){if(activeDriveProgressLayer)activeDriveProgressLayer.setLatLngs(points).bringToFront();else activeDriveProgressLayer=L.polyline(points,{color:mapIsDark()?'#687681':'#a3adb3',weight:6,opacity:.95,interactive:false}).addTo(activeMap)}
 else if(activeDriveProgressLayer){activeDriveProgressLayer.remove();activeDriveProgressLayer=null}
}
function activeDriveTargets(t){
 const rows=new Map(buyerTripOrders(t).map(o=>[o.id,o]));
 return (t?.plan?.stops||[]).filter(s=>routeNavigationPoint(s.point)&&s.reservation_ids?.some(id=>['pending','confirmed'].includes(rows.get(id)?.status))).map(s=>s.point);
}
// A direct pickup ends at its purchases, irrespective of how receipt was verified.
function activeDriveDirectCompleted(t){
 if(!t?.plan?.direct||!cloudOrdersReady||cloudOrdersError)return false;
 const ids=buyerTripIds(t),rows=new Map(buyerTripOrders(t).map(o=>[o.id,o.status]));
 return ids.length>0&&ids.every(id=>['received','rejected','cancelled'].includes(rows.get(id)))&&ids.some(id=>rows.get(id)==='received')&&!buyerReplacementOrders(t).length;
}
function activeDriveSyncStatuses(){
 const t=buyerTripById(buyerTripMapId),d=activeDrive;
 if(d){
  const own=buyerTripById(d.id);if(!own){activeDriveReset();return}
  if(activeDriveDirectCompleted(own)){activeDriveFinish();return}
  const targets=JSON.stringify(activeDriveTargets(own));if(d.targetsKey!==null&&d.targetsKey!==targets)d.needsRoute=true;d.targetsKey=targets;
 }
 if(t&&mapRequest?.route?.tripId===t.id){
  const route=buyerTripMapRoute(t),signature=JSON.stringify(buyerTripOrders(t).map(o=>[o.id,o.status]).sort());
  if(mapRequest.route.statusSignature!==signature||mapRequest.route.line!==route.line){
   route.statusSignature=signature;mapRequest.route=route;updateMapRoute();
  }
 }
 if(d)activeDrivePaint();buyerReplacementRefresh();
}
function activeDriveResume(){
 const d=activeDrive;if(!d||!d.gps||document.hidden||activeDriveWatch!==null||d.uid!==cloudUser?.id)return;
 if(!navigator.geolocation){diagnosticLog('gps','drive','unavailable');d.gpsMessage='GPS nav pieejams';activeDrivePaint();return}
 d.gpsMessage='Gaida GPS signālu…';
 try{activeDriveWatch=navigator.geolocation.watchPosition(pos=>{
  if(activeDrive!==d||document.hidden||d.uid!==cloudUser?.id)return;
  const point=[pos.coords.latitude,pos.coords.longitude];if(!routeNavigationPoint(point)||!Number.isFinite(pos.coords.accuracy)||pos.coords.accuracy>100||Date.now()-pos.timestamp>25000){d.gpsMessage='GPS signāls nav pietiekami precīzs';activeDrivePaint();return}
  if(Number.isFinite(pos.coords.heading)&&pos.coords.heading>=0&&pos.coords.heading<360)d.heading=pos.coords.heading;
  else if(d.point&&livePickupDistance(d.point,point)>12){const rad=Math.PI/180;d.heading=(Math.atan2((point[1]-d.point[1])*Math.cos(point[0]*rad),point[0]-d.point[0])/rad+360)%360}
  d.point=point;d.accuracy=pos.coords.accuracy;d.lastFix=Date.now();d.gpsMessage='GPS aktīvs';d.projection=activeDriveProjection(d.line,point);d.off=d.projection?.distance>.18?d.off+1:0;
  activeDriveCamera();activeDrivePaint();if(d.sharePickup)livePickupTick();if(buyerTripMapId===d.id&&(d.off>=2||d.needsRoute))activeDriveReroute(d);
 },err=>{if(activeDrive!==d)return;diagnosticLog('gps','drive',diagnosticGpsCode(err));if(err.code===1)activeDrivePause();else livePickupPauseTrip(d.id);d.gpsMessage=err.code===1?'GPS atļauja nav piešķirta':'GPS signāls nav pieejams';d.point=null;activeDrivePaint()},{enableHighAccuracy:true,maximumAge:5000,timeout:15000})}catch{d.gpsMessage='GPS nav pieejams';activeDrivePaint()}
}
async function activeDriveReroute(d){
 if(activeDrive!==d||d.controller||document.hidden||!d.point||Date.now()-d.lastFix>25000||Date.now()-d.lastRoute<90000)return;
 const t=buyerTripById(d.id),targets=activeDriveTargets(t);if(!t||!targets.length){d.needsRoute=false;d.routeMessage='Nav aktīvu pieturu';activeDrivePaint();return}
 const points=[d.point,...targets,...(!t.plan.direct?[t.plan.end]:[])].filter(routeNavigationPoint).filter((p,i,a)=>!i||livePickupDistance(a[i-1],p)>3);
 if(points.length<2||points.length>102)return;
 const targetSignature=JSON.stringify(targets),controller=new AbortController();d.controller=controller;d.lastRoute=Date.now();d.routeMessage='Pārrēķina atlikušo ceļu…';activeDrivePaint();
 const timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const coords=points.map(p=>p[1].toFixed(5)+','+p[0].toFixed(5)).join(';');
  const response=await fetch(routeEndpoint+coords+'?overview=full&geometries=geojson&steps=false&generate_hints=false',{signal:controller.signal});
  if(!response.ok)throw Error('route');const json=await response.json(),r=routeReadAlternatives(json,'active-drive')[0];
  if(activeDrive!==d||controller.signal.aborted||JSON.stringify(activeDriveTargets(buyerTripById(d.id)))!==targetSignature)return;
  d.line=r.line;d.duration=r.duration;d.distance=r.distance;d.projection=activeDriveProjection(d.line,d.point);d.off=0;d.needsRoute=false;d.routeMessage='Ceļš atjaunots';activeDriveSyncStatuses();
 }catch{if(activeDrive===d&&!document.hidden){diagnosticLog('route','reroute','failed');d.routeMessage='Ceļu neizdevās atjaunot; redzams iepriekšējais';activeDrivePaint()}}
 finally{clearTimeout(timeout);if(activeDrive===d&&d.controller===controller)d.controller=null}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)activeDrivePause();else activeDriveResume()});
window.addEventListener('pagehide',activeDrivePause);
async function activeDriveFindReplacement(id){
 const o=cloudOrderById(id),t=buyerTripForOrder(id);if(!o||o.buyer_id!==cloudUser?.id||!t||!['cancelled','rejected'].includes(o.status))return;
 activeDriveReplacement?.controller?.abort();const controller=new AbortController(),uid=cloudUser.id,search={id,controller,uid,rows:[]};activeDriveReplacement=search;
 const d=buyerTripDialog('activeDriveReplacementDialog','Atrast aizvietotāju');
 const still=()=>activeDriveReplacement===search&&cloudUser?.id===uid&&!controller.signal.aborted&&d.open;
 d.innerHTML='<div class="cloud-cancel-form"><h3>Atrast aizvietotāju</h3><p>'+esc(o.product_name)+' · '+esc(o.quantity)+' '+esc(o.unit)+'</p><div id="activeDriveReplacementResults" role="status">Meklē līdz 5 km no maršruta…</div><button type="button" class="wide route-step-secondary" onclick="this.closest(\'dialog\').close()">Aizvērt</button></div>';
 d.onclose=()=>{controller.abort();if(activeDriveReplacement===search)activeDriveReplacement=null};if(!d.open)laukurShowModal(d);
 try{
  const drive=activeDrive?.id===t.id?activeDrive:null,line=drive?.line||t.plan.line,rest=drive?.projection?.distance<=.18?line.slice(Math.max(0,drive.projection.index-1)):line;
  const boxes=marketBoundsOf(rest,5),raw=await marketRead({kind:'route',boxes,name:o.product_name,full:true,demo:testOffersEnabled},uid,controller.signal,still);if(!still())return;
  const eligible=raw.rows.filter(p=>p.seller_id!==uid&&p.seller_id!==o.seller_id&&p.unit===o.unit&&Number(p.quantity)>=Number(o.quantity));
  const result=await marketHydrate(eligible,uid,controller.signal,still);if(!still()||!result)return;
  const stops=activeDriveTargets(t),orderSellers=new Set(buyerTripOrders(t).filter(x=>['pending','confirmed'].includes(x.status)).map(x=>x.seller_id));
  search.rows=result.products.filter(p=>precisePickup(p)&&cloudScheduleNow(p)).map(p=>({...p,offset:activeDriveProjection(rest,productCoords(p))?.distance??Infinity,sameStop:orderSellers.has(p.sellerId)&&stops.some(st=>livePickupDistance(st,productCoords(p))<100)})).filter(p=>p.offset<=5).sort((a,b)=>Number(b.sameStop)-Number(a.sameStop)||a.offset-b.offset||a.price-b.price).slice(0,12);
  marketStore(result);cloudMarketReady=true;
  const host=$('activeDriveReplacementResults');if(host)host.innerHTML=search.rows.length?'<p>Izvēlies piedāvājumu. Jauna rezervācija un sākotnējais brauciens netiks mainīti automātiski.</p>'+search.rows.map((p,i)=>'<div class="drive-replacement-row"><div><b>'+esc(p.icon)+' '+esc(p.name)+' · '+esc(p.seller)+'</b><small>'+esc(p.place)+' · '+esc(routeKm(p.offset))+' no maršruta'+(p.sameStop?' · Jau plānota pietura':'')+'</small><small>'+esc(cloudAdminMoney(Math.round(p.price*100*Number(o.quantity))))+'</small></div><button type="button" onclick="activeDriveOpenReplacement('+i+')">Apskatīt</button></div>').join(''):'<p>Atbilstošu aktīvu piedāvājumu 5 km no atlikušā maršruta neatradām.</p>';
 }catch{if(still()&&$('activeDriveReplacementResults'))$('activeDriveReplacementResults').textContent='Piedāvājumus neizdevās ielādēt. Mēģini vēlreiz.'}
}

/* Buyer-approved replacement: only seller rejection, never an automatic charge. */
let buyerReplacement=null;
const buyerReplacementDismissed=new Set(),buyerReplacementIds=new Map();
function buyerReplacementOrders(t){
 const linked=new Set((t?.buyer_trip_reservations||[]).map(x=>x.replaces_reservation_id).filter(Boolean));
 return buyerTripOrders(t).filter(o=>(o.status==='rejected'||o.status==='cancelled'&&o.cancelled_by==='seller')&&!linked.has(o.id)&&!buyerReplacementDismissed.has(o.id));
}
function buyerReplacementClear(){
 if(buyerReplacement?.busy)return;
 buyerReplacement?.controller?.abort();buyerReplacement=null;
}
function buyerReplacementPaint(){
 const host=$('buyerReplacementOffer'),a=buyerReplacement;
 if(!host)return;
 if(!a||a.tripId!==buyerTripMapId||a.uid!==cloudUser?.id){host.innerHTML='';return}
 const p=a.product,o=a.order;
 let h='<div class="saved-trip-stop" style="margin-top:8px"><b>Aizvietot '+esc(o.product_name)+'?</b><small style="display:block">'+esc(o.quantity)+' '+esc(o.unit)+'</small>';
 if(p)h+='<div style="margin:6px 0">'+esc(p.icon)+' '+esc(p.seller)+' · '+esc(p.place)+' <strong>'+esc(cloudAdminMoney(Math.round(p.price*100)*Number(o.quantity)))+'</strong><small style="display:block">Aptuveni '+esc(p.offset.toFixed(1))+' km no maršruta. Jaunajai rezervācijai atsevišķa maksājuma autorizācija.</small></div>';
 if(a.message)h+='<small style="display:block" role="status">'+esc(a.message)+'</small>';
 h+='<div class="saved-trip-actions" style="margin-top:6px">'+(p?'<button type="button" onclick="buyerReplacementApprove()" '+(a.busy?'disabled':'')+'>Apstiprināt</button>':a.done?'<button type="button" onclick="buyerReplacementRetry()">Meklēt vēlreiz</button>':'')+'<button type="button" class="route-step-secondary" onclick="buyerReplacementDismiss()" '+(a.busy?'disabled':'')+'>Izlaist</button></div></div>';
 if(host.innerHTML!==h)host.innerHTML=h;
}
function buyerReplacementDismiss(){const a=buyerReplacement;if(!a||a.busy)return;buyerReplacementDismissed.add(a.order.id);buyerReplacementClear();buyerReplacementRefresh();buyerTripRefreshOrders()}
function buyerReplacementRetry(){buyerReplacementClear();buyerReplacementRefresh()}
function buyerReplacementContext(t){
 const d=activeDrive?.id===t.id?activeDrive:null,line=d?.line||t.plan.line;
 const fresh=d?.point&&Date.now()-d.lastFix<25000;
 const rest=fresh&&d.projection?.distance<=.18?line.slice(Math.max(0,d.projection.index-1)):line;
 return {d,line:rest,start:fresh?d.point:t.plan.start,departure:d?Date.now():Math.max(Date.now(),Date.parse(t.plan.departure)||0)};
}
async function buyerReplacementRefresh(){
 const host=$('buyerReplacementOffer'),t=buyerTripById(buyerTripMapId);
 if(!host||!t||!cloudUser||document.hidden){buyerReplacementClear();return}
 if(buyerReplacement?.busy){buyerReplacementPaint();return}
 const notice=$('buyerTripCancelledNotice'),prompt=buyerTripReplanPrompt(t);if(notice&&notice.innerHTML!==prompt)notice.innerHTML=prompt;
 if(buyerTripAllStopsCancelled(t)){buyerReplacementClear();host.innerHTML='';const start=document.querySelector('.active-drive-start');if(start){start.disabled=true;start.classList.remove('is-waiting')}return}
 const o=buyerReplacementOrders(t)[0],key=o&&[cloudUser.id,t.id,t.revision||0,o.id].join(':');
 if(!o){buyerReplacementClear();host.innerHTML='';return}
 if(buyerReplacement?.key===key){buyerReplacementPaint();return}
 buyerReplacementClear();
 const controller=new AbortController(),a={key,controller,uid:cloudUser.id,tripId:t.id,revision:t.revision||0,order:o,product:null,busy:false,done:false,message:'Meklē tuvāko piedāvājumu…'};
 buyerReplacement=a;buyerReplacementPaint();
 const still=()=>buyerReplacement===a&&!controller.signal.aborted&&cloudUser?.id===a.uid&&buyerTripMapId===a.tripId;
 try{
  const c=buyerReplacementContext(t),raw=await marketRead({kind:'route',boxes:marketBoundsOf(c.line,5),name:o.product_name,full:true,demo:o.is_demo===true},a.uid,controller.signal,still);
  if(!still())return;
  const taken=new Set(cloudOrders.filter(x=>x.buyer_id===a.uid&&['pending','confirmed'].includes(x.status)).map(x=>x.product_id));
  const eligible=raw.rows.filter(p=>p.seller_id!==a.uid&&p.seller_id!==o.seller_id&&p.unit===o.unit&&p.is_demo===o.is_demo&&Number(p.quantity)>=Number(o.quantity)&&!taken.has(p.id));
  const result=await marketHydrate(eligible,a.uid,controller.signal,still,true);if(!still()||!result)return;
  const orders=new Map(buyerTripOrders(t).map(x=>[x.id,x]));
  const rows=result.products.filter(precisePickup).map(p=>({...p,offset:activeDriveProjection(c.line,productCoords(p))?.distance??Infinity,sameStop:t.plan.stops.some(s=>s.point[0]===p.lat&&s.point[1]===p.lng&&s.reservation_ids.some(id=>orders.get(id)?.seller_id===p.sellerId&&['pending','confirmed'].includes(orders.get(id)?.status)))})).filter(p=>p.offset<=5&&expiryAllows(p,new Date(c.departure))&&checkAvailabilityWindow(sellerSchedule(p).settings,new Date(c.departure),0)!==false).sort((a,b)=>Number(b.sameStop)-Number(a.sameStop)||a.offset-b.offset||a.price-b.price);
  a.product=rows[0]||null;a.message=a.product?'':'Cits identisks piedāvājums 5 km attālumā nav atrasts.';a.done=true;
 }catch{if(still()){a.message='Piedāvājumus neizdevās pārbaudīt.';a.done=true}}
 finally{if(still())buyerReplacementPaint()}
}
async function buyerReplacementPlan(t,a,newId){
 const p=a.product,c=buyerReplacementContext(t),plan=t.plan,orders=new Map(buyerTripOrders(t).map(x=>[x.id,x]));
 const stops=plan.stops.map(x=>({...x,reservation_ids:[...x.reservation_ids]}));
 const active=s=>s.reservation_ids.some(id=>id===newId||['pending','confirmed'].includes(orders.get(id)?.status));
 const point=productCoords(p);
 let dest=stops.find(s=>active(s)&&s.point[0]===point[0]&&s.point[1]===point[1]&&s.reservation_ids.some(id=>orders.get(id)?.seller_id===p.sellerId));
 if(dest)dest.reservation_ids.push(newId);
 else{
  dest={point,seller:p.seller,place:p.place,eta:null,reservation_ids:[newId]};
  const at=activeDriveProjection(c.line,point)?.at??Infinity,index=stops.findIndex(s=>active(s)&&(activeDriveProjection(c.line,s.point)?.at??Infinity)>at);
  if(index<0)stops.push(dest);else stops.splice(index,0,dest);
 }
 const routeStops=stops.filter(active),direct=plan.direct&&routeStops.length===1,last=routeStops.at(-1),end=plan.direct?last.point:plan.end;
 const points=[c.start,...routeStops.map(s=>s.point)];if(!plan.direct)points.push(end);
 if(points.length>102||!points.every(routeNavigationPoint))throw Error('Maršrutu nevar aprēķināt.');
 const coords=points.map(p=>p[1].toFixed(6)+','+p[0].toFixed(6)).join(';');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 let json;try{const response=await fetch(routeEndpoint+coords+'?overview=full&geometries=geojson&steps=false&generate_hints=false',{signal:controller.signal});if(!response.ok)throw Error('Neizdevās aprēķināt maršrutu.');json=await response.json()}finally{clearTimeout(timer)}
 const r=routeReadAlternatives(json,'replacement')[0],legs=json.routes[0].legs,index=routeStops.indexOf(dest);
 if(!Array.isArray(legs)||legs.length!==points.length-1||!legs.every(l=>Number.isFinite(l.duration)))throw Error('Neizdevās aprēķināt ierašanās laiku.');
 const eta=new Date(Math.max(Date.now(),c.departure)+Math.max(60000,legs.slice(0,index+1).reduce((n,l)=>n+l.duration*1000,0)+index*600000));
 if(!reservationWithinLimit(eta)||!expiryAllows(p,eta)||checkAvailabilityWindow(sellerSchedule(p).settings,eta,direct?0:10)===false)throw Error('Produkts izvēlētajā laikā nav pieejams.');
 if(dest.reservation_ids.length===1)dest.eta=eta.toISOString();
 const stride=Math.max(1,Math.ceil(r.line.length/10000));
 return {eta:eta.toISOString(),plan:{...plan,start:c.start,end,line:r.line.filter((_,i)=>i%stride===0||i===r.line.length-1),distance:r.distance,duration:r.duration+(direct?0:routeStops.length*600),departure:new Date(c.departure).toISOString(),direct,to:plan.direct?(last.place||last.seller):plan.to,stops}};
}
async function buyerReplacementApprove(){
 const a=buyerReplacement,t=buyerTripById(a?.tripId);
 if(!a||!a.product||a.busy||!t||cloudUser?.id!==a.uid||!buyerReplacementOrders(t).some(o=>o.id===a.order.id))return;
 if(!connectionGuard()){a.message=connectionBlockedText();buyerReplacementPaint();return}
 a.busy=true;a.message='Aprēķina maršrutu un ierašanās laiku…';buyerReplacementPaint();
 const key=a.uid+':'+a.order.id+':'+a.product.cloudId;
 if(!buyerReplacementIds.has(key))buyerReplacementIds.set(key,crypto.randomUUID());
 const id=buyerReplacementIds.get(key);
 try{
  const built=await buyerReplacementPlan(t,a,id);
  if(cloudUser?.id!==a.uid||buyerTripMapId!==t.id)throw Error('Brauciens vairs nav atvērts.');
  if((buyerTripById(t.id)?.revision||0)!==a.revision)throw Error('Brauciens ir mainījies. Atjauno piedāvājumu.');
  if(!connectionReady())throw Error(connectionBlockedText());a.message='Nosūta rezervāciju…';buyerReplacementPaint();
  const {data,error}=await cloudClient.rpc('laukur_replace_buyer_trip_order',{p_trip_id:t.id,p_original_id:a.order.id,p_new_id:id,p_product_id:a.product.cloudId,p_expected_price:Math.round(a.product.price*100),p_pickup_eta:built.eta,p_revision:a.revision,p_plan:built.plan}).select(CLOUD_ORDER_COLS);
  if(error)throw error;
  if(cloudUser?.id!==a.uid)return;
  if(!data?.length)throw Error('Rezervācijas rezultāts nav saņemts.');
  cloudOrdersEpoch++;cloudOrdersBusy=false;cloudOrders=mergeReservationUpdates(cloudOrders,data);
  const local=buyerTripById(t.id);if(local&&(local.revision||0)===a.revision){local.plan=built.plan;local.revision=a.revision+1;local.buyer_trip_reservations=[...local.buyer_trip_reservations,{reservation_id:id,replaces_reservation_id:a.order.id}]}
  if(activeDrive?.id===t.id){const d=activeDrive;d.controller?.abort();d.line=built.plan.line;d.distance=built.plan.distance;d.duration=built.plan.duration;d.projection=d.point?activeDriveProjection(d.line,d.point):null;d.routeMessage='Aizvietotājs pievienots · gaida apstiprinājumu';d.targetsKey=null}
  buyerTripsEpoch++;buyerTripsLoading=false;a.busy=false;buyerReplacement=null;buyerReplacementIds.delete(key);
  buyerTripLoad(true);cloudPaintOrders();cloudLoadReservations();
 }catch(e){if(cloudUser?.id===a.uid){connectionRequireSync(connectionTransportError(e));a.message=e?.message?.includes('price changed')?'Cena ir mainījusies. Meklē piedāvājumu vēlreiz.':e?.message?.includes('trip changed')||e?.message?.includes('already sent')?'Brauciens mainīts. Atjauno to sadaļā Pirkumi.':e instanceof Error?e.message:'Nosūtīšanu nevarēja apstiprināt. Mēģini vēlreiz; rezervācija netiks dublēta.';buyerTripLoad(true);cloudLoadReservations()}}
 finally{a.busy=false;if(buyerReplacement===a)buyerReplacementPaint()}
}

function activeDriveOpenReplacement(index){
 const search=activeDriveReplacement,p=search?.rows[index],o=search&&cloudOrderById(search.id);if(!p||!o||search.uid!==cloudUser?.id)return;
 const i=cloudMarketIndices.get(p.cloudId);if(!Number.isInteger(i))return;
 $('activeDriveReplacementDialog')?.close();go(0);cloudQty.set(p.cloudId,Number(o.quantity));openProduct(i);
}

function buyerTripMapRoute(t){
 const p=t?.plan;if(!p||!Array.isArray(p.line)||p.line.length<2||!p.line.every(routeNavigationPoint)||!routeNavigationPoint(p.start)||!routeNavigationPoint(p.end)||!Array.isArray(p.stops))return null;
 const drive=activeDrive?.id===t.id?activeDrive:null;return {savedTrip:true,tripId:t.id,statusSignature:JSON.stringify(buyerTripOrders(t).map(o=>[o.id,o.status]).sort()),line:drive?.line||p.line,start:drive?.line?.[0]||p.start,end:drive?.line?.at(-1)||p.end,directPickup:!!p.direct,stops:p.stops.filter(x=>routeNavigationPoint(x.point))};
}
function buyerTripCloseMap(){buyerReplacementClear();buyerTripReplanDismissed=null;buyerTripMapId=null;render()}
function buyerTripFocusMap(id){
 const t=buyerTripById(id),route=buyerTripMapRoute(t);if(!route)return;
 buyerTripMapId=id;buyerTripReplanDismissed=null;if(page!==2)go(2);else render();
 requestAnimationFrame(()=>{if(page!==2||buyerTripMapId!==id||!activeMap)return;const d=activeDrive?.id===id?activeDrive:null;if(d?.follow&&d.point){activeDriveCamera(true);return}if(d)d.cameraMove=true;try{const panel=document.querySelector('.active-drive-panel'),top=Math.max(145,Math.ceil(Number(panel?.dataset.driveTargetHeight)||panel?.getBoundingClientRect().height||0)+24);activeMap.fitBounds(route.line,{paddingTopLeft:[24,top],paddingBottomRight:[24,65],maxZoom:15,animate:false})}finally{if(d)d.cameraMove=false}});
}
function buyerTripDialog(id,label){
 let d=$(id);if(!d){d=document.createElement('dialog');d.id=id;d.className='review-dialog cloud-cancel-dialog';d.setAttribute('aria-label',label);document.body.appendChild(d)}return d;
}
function buyerTripOpenDelete(id){
 const t=buyerTripById(id);if(!t||buyerTripDeleting.has(id))return;
 const active=buyerTripOrders(t).filter(o=>['pending','confirmed'].includes(o.status)),d=buyerTripDialog('buyerTripDeleteDialog','Dzēst braucienu');buyerTripDeleteTarget=id;
 d.innerHTML='<div class="cloud-cancel-form"><h3>Dzēst braucienu?</h3><p>'+ (active.length?'Šim braucienam ir '+active.length+' aktīvas rezervācijas. Dzēšot braucienu, tās paliks sadaļā Aktīvās rezervācijas. Lai atceltu pirkumus un atbrīvotu rezervēto summu, atcel katru rezervāciju atsevišķi.':'Brauciena plāns tiks dzēsts. Rezervāciju un maksājumu vēsture saglabāsies.')+'</p><p id="buyerTripDeleteError" role="status"></p><div class="cloud-cancel-actions"><button type="button" class="reservation-cancel" onclick="this.closest(\'dialog\').close()">Paturēt</button><button type="button" class="cloud-cancel-confirm" onclick="buyerTripDelete()">Dzēst'+(active.length?' tikai braucienu':'')+'</button></div></div>';if(!d.open)laukurShowModal(d);
}
async function buyerTripDelete(){
 const id=buyerTripDeleteTarget,t=buyerTripById(id),uid=cloudUser?.id,d=$('buyerTripDeleteDialog');if(!t||!uid||buyerTripDeleting.has(id))return;
 buyerTripDeleting.add(id);d?.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
  const {data,error}=await cloudClient.from('buyer_trips').delete().eq('id',id).eq('buyer_id',uid).select('id');if(error||data?.length!==1)throw Error('delete failed');
  if(cloudUser?.id!==uid)return;buyerTripsEpoch++;buyerTripsLoading=false;buyerTrips=buyerTrips.filter(x=>x.id!==id);buyerTripExpanded.delete(id);buyerTripCollapsed.delete(id);if(activeDrive?.id===id)activeDriveReset();
  if(buyerTripMapId===id){buyerTripMapId=null;render()}else buyerTripRefreshOrders();
  d?.close();buyerTripLoad(true);
 }catch(e){if(cloudUser?.id===uid&&$('buyerTripDeleteError'))$('buyerTripDeleteError').textContent='Neizdevās dzēst braucienu. Mēģini vēlreiz.'}
 finally{buyerTripDeleting.delete(id);d?.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
function buyerTripNavigationTargets(t,orders){
 const p=t?.plan;if(!p||!Array.isArray(p.stops))return [];
 const map=new Map(orders.map(o=>[o.id,o]));
 const targets=p.stops.map((x,i)=>({...x,number:i+1})).filter(x=>routeNavigationPoint(x.point)&&x.reservation_ids?.some(r=>['pending','confirmed'].includes(map.get(r)?.status))).map(x=>({point:x.point,label:'Pietura '+x.number+' · '+(x.place||x.seller||'')+(x.reservation_ids.some(r=>map.get(r)?.status==='pending')?' · Gaida apstiprinājumu':'')}));
 if(!p.direct&&routeNavigationPoint(p.end)&&!targets.some((x,i)=>i===targets.length-1&&x.point[0]===p.end[0]&&x.point[1]===p.end[1]))targets.push({point:p.end,label:'Galamērķis · '+(p.to||'')});
 return targets;
}
function buyerTripGoogleLinks(targets){
 const links=[];
 for(let i=0;i<targets.length;i+=4){
  const group=targets.slice(i,i+4),last=group[group.length-1],params=new URLSearchParams({api:'1',destination:last.point.join(','),travelmode:'driving',dir_action:'navigate'});
  // Start at Google's current device location for the first leg, not the saved departure point.
  if(i)params.set('origin',targets[i-1].point.join(','));
  if(group.length>1)params.set('waypoints',group.slice(0,-1).map(x=>x.point.join(',')).join('|'));
  links.push({label:last.label,url:'https://www.google.com/maps/dir/?'+params.toString()});
 }
 return links;
}
function buyerTripOpenNavigation(id){
 const t=buyerTripById(id);if(!t?.plan||!cloudOrdersReady||cloudOrdersError)return;
 const targets=buyerTripNavigationTargets(t,buyerTripOrders(t)),google=buyerTripGoogleLinks(targets),d=buyerTripDialog('buyerTripNavigationDialog','Navigācija');
 const waze=targets.map(x=>'<div class="saved-trip-nav"><b>'+esc(x.label)+'</b><a href="'+esc('https://www.waze.com/ul?'+new URLSearchParams({ll:x.point.join(','),navigate:'yes'}))+'" target="_blank" rel="noopener noreferrer">Waze</a></div>').join('');
 d.innerHTML='<div class="cloud-cancel-form"><h3>Navigācija</h3><p>Google Maps aprēķinās ceļu no tavas atrašanās vietas, saglabājot KlauKur pieturu secību. Pirms došanās pārbaudi rezervāciju apstiprinājumus.</p>'+(google.length?'<div class="saved-trip-google">'+google.map((x,i)=>'<a class="saved-trip-google-link" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+(google.length===1?'Atvērt maršrutu Google Maps':'Google Maps · '+(i+1)+'. posms līdz '+esc(x.label))+' ↗</a>').join('')+'</div>'+(google.length>1?'<small>Vairāk nekā trīs starppieturas: atver posmus secīgi, lai nepazaudētu pieturas.</small>':'')+'<details class="saved-trip-waze"><summary>Waze · pa pieturām</summary>'+waze+'</details>':'<p>Nav aktīvu pieturu.</p>')+'<button type="button" class="wide route-step-secondary" onclick="this.closest(\'dialog\').close()">Aizvērt</button></div>';if(!d.open)laukurShowModal(d);
}

let cloudSellerHistoryOpen=false;
function cloudOrderGroups(rows,seller){
 const groups=new Map();
 for(const o of rows){const key=JSON.stringify([seller?o.buyer_id:o.seller_id,o.area,o.latitude,o.longitude]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o)}
 if(!seller){return [...groups.values()].map(g=>'<article class="reservation-stop buyer-purchase-stop"><div class="buyer-purchase-stop-head"><div><h3><button type="button" class="cloud-order-seller-link" data-order-id="'+esc(g[0].id)+'" onclick="cloudOpenSellerFromOrder(this.dataset.orderId)">'+esc(g[0].seller_name)+' <span aria-hidden="true">›</span></button></h3><small>📍 '+esc(g[0].area)+'</small></div>'+cloudRatingHTML(g[0].seller_id,'seller',true)+'</div>'+g.map(o=>cloudOrderCard(o,false)).join('')+'</article>').join('');}
 return [...groups.values()].map(g=>'<div class="seller-order-group"><strong>'+esc(seller?g[0].buyer_name:g[0].seller_name)+'</strong>'+cloudRatingHTML(g[0].buyer_id,'buyer',true)+'<small class="seller-order-area">📍 '+esc(g[0].area)+'</small>'+g.map(o=>cloudOrderCard(o,seller)).join('')+'</div>').join('');
}
function cloudHistoryRows(seller){
 const user=cloudUser?.id,linked=buyerTripLinkedActiveIds();return cloudOrders.filter(o=>seller?o.seller_id===user&&o.status!=='pending'&&!sellerCorrectionPending(o):o.buyer_id===user&&!linked.has(o.id)&&!['pending','confirmed'].includes(o.status)).sort((a,b)=>Date.parse(b.updated_at||b.created_at)-Date.parse(a.updated_at||a.created_at));
}
function cloudHistoryToggle(el,seller){
 if(!el.isConnected)return;
 if(seller)cloudSellerHistoryOpen=el.open;else cloudBuyerHistoryOpen=el.open;
 const host=el.querySelector('[data-order-history]');if(!host)return;
 if(!el.open){host.replaceChildren();return}
 if(!host.childNodes.length)host.innerHTML=cloudOrderGroups(cloudHistoryRows(seller),seller)||'<p class="sell-empty">Vēsture vēl ir tukša.</p>';
}
function cloudHistoryFold(seller,history){
 const open=seller?cloudSellerHistoryOpen:cloudBuyerHistoryOpen;
 return '<details class="seller-history-fold" '+(open?'open':'')+' ontoggle="cloudHistoryToggle(this,'+seller+')"><summary><span>'+(seller?'Rezervāciju vēsture':'Pirkumu vēsture')+'</span><span class="sell-count">'+history.length+'</span></summary><div data-order-history>'+(open?(cloudOrderGroups(history,seller)||'<p class="sell-empty">Vēsture vēl ir tukša.</p>'):'')+'</div></details>';
}
function buyerPurchaseGroups(rows=cloudOrders.filter(o=>o.buyer_id===cloudUser?.id)){
 const planned=buyerTrips.filter(buyerTripActive),linked=new Set(planned.flatMap(buyerTripIds));
 const active=o=>['pending','confirmed'].includes(o.status);
 const recent=(a,b)=>Date.parse(b.updated_at||b.created_at)-Date.parse(a.updated_at||a.created_at);
 const ongoing=rows.filter(o=>active(o)&&!linked.has(o.id)).sort(recent);
 const terminal=rows.filter(o=>!active(o)).sort(recent);
 const unrated=cloudReviewReady?terminal.filter(o=>o.status==='received'&&!cloudReviewMine(o.id)):[];
 const ids=new Set(unrated.map(o=>o.id)),history=terminal.filter(o=>!ids.has(o.id));
 return {planned,ongoing,unrated,history};
}
function buyerPurchaseGroupContent(key){
 const g=buyerPurchaseGroups();
 if(key==='planned')return g.planned.map(t=>buyerTripCard(t)).join('')+buyerPurchaseTripHTML();
 return cloudOrderGroups(key==='active'?g.ongoing:key==='unrated'?g.unrated:g.history,false);
}
function buyerPurchaseGroupToggle(el){
 if(!el.isConnected)return;
 const key=el.dataset.purchaseGroup,host=el.querySelector('[data-purchase-group-body]');if(!host)return;
 if(el.open){buyerPurchaseGroupOpen.add(key);if(!host.childNodes.length)host.innerHTML=buyerPurchaseGroupContent(key)}
 else{buyerPurchaseGroupOpen.delete(key);host.replaceChildren()}
}
function buyerPurchaseFold(key,label,count,content){
 if(!count)return '';
 const open=buyerPurchaseGroupOpen.has(key);
 return '<details class="seller-history-fold buyer-purchase-group" data-purchase-group="'+key+'" '+(open?'open':'')+' ontoggle="buyerPurchaseGroupToggle(this)"><summary><span>'+esc(label)+'</span><span class="sell-count">'+count+'</span></summary><div data-purchase-group-body>'+(open?content():'')+'</div></details>';
}
function buyerPurchaseOpenOrder(o){
 if(!o)return;
 if(['pending','confirmed'].includes(o.status)){
  const trip=buyerTripForOrder(o.id);
  if(trip&&buyerTripActive(trip)){buyerPurchaseGroupOpen.add('planned');buyerTripExpanded.add(trip.id);buyerTripCollapsed.delete(trip.id)}
  else{buyerPurchaseGroupOpen.add('active');if(!buyerTripsReady)buyerPurchaseGroupOpen.add('planned')}
 }else if(o.status==='received'&&!cloudReviewMine(o.id)){
  buyerPurchaseGroupOpen.add('unrated');if(!cloudReviewReady)buyerPurchaseGroupOpen.add('history');
 }else buyerPurchaseGroupOpen.add('history');
}
function cloudOrdersView(seller){
 const user=cloudUser?.id;if(!user)return '';
 const rows=cloudOrders.filter(o=>seller?o.seller_id===user:o.buyer_id===user);
 let h='';
 if(cloudOrdersError)h+='<p role="status">Neizdevās atjaunot rezervācijas. Pieskaries “'+(seller?'Pārdot':'Pirkumi')+'”, lai mēģinātu vēlreiz.</p>';
 if(!cloudOrdersReady&&!rows.length)return h+'<p>Ielādē rezervācijas…</p>';
 if(seller){
  const pending=rows.filter(o=>o.status==='pending'||sellerCorrectionPending(o)),history=rows.filter(o=>o.status!=='pending'&&!sellerCorrectionPending(o)).sort((a,b)=>Date.parse(b.updated_at||b.created_at)-Date.parse(a.updated_at||a.created_at));
  h+='<div class="seller-list-heading"><strong>Gaida apstiprinājumu</strong><span class="sell-count">'+pending.length+'</span></div>'+(cloudOrderGroups(pending,true)||'<p class="sell-empty">Nav jaunu rezervācijas pieprasījumu.</p>');
  h+=cloudHistoryFold(true,history);
  return h;
 }
 stripeSchedulePaymentChecks();
 const groups=buyerPurchaseGroups(rows);
 if(buyerTripsError)h+='<p role="status">'+esc(buyerTripsError)+'</p>';
 else if(!buyerTripsReady)h+='<p class="sell-empty" role="status">Ielādē braucienus…</p>';
 if(!cloudReviewReady&&rows.some(o=>o.status==='received'))h+='<p class="sell-empty" role="status">'+(cloudReviewError?'Neizdevās ielādēt vērtējumus.':'Ielādē vērtējumus…')+'</p>';
 const draft=cloudTrip.size>0;
 h+=buyerPurchaseFold('planned','Plānotie braucieni',groups.planned.length+(draft?1:0),()=>groups.planned.map(t=>buyerTripCard(t)).join('')+buyerPurchaseTripHTML());
 h+=buyerPurchaseFold('active','Aktīvās rezervācijas',groups.ongoing.length,()=>cloudOrderGroups(groups.ongoing,false));
 h+=buyerPurchaseFold('unrated','Gaida vērtējumu',groups.unrated.length,()=>cloudOrderGroups(groups.unrated,false));
 h+=buyerPurchaseFold('history','Pirkumu vēsture',groups.history.length,()=>cloudOrderGroups(groups.history,false));
 if(!groups.planned.length&&!draft&&!groups.ongoing.length&&!groups.unrated.length&&!groups.history.length&&buyerTripsReady)h+='<p class="sell-empty">Pirkumu vēl nav.</p>';
 return h;
}

function cloudOrderProgress(status){
 const i=['pending','confirmed','received'].indexOf(status);if(i<0)return '';
 return '<div class="cloud-order-progress" aria-label="Darījuma posms: '+esc(cloudStatusLabels[status])+'">'+['Pieprasīts','Apstiprināts','Saņemts'].map((label,n)=>'<span class="'+(n<=i?'reached':'')+(n===i?' current':'')+'" '+(n===i?'aria-current="step"':'')+'><i aria-hidden="true">'+(n<i||n===2&&i===2?'✓':n+1)+'</i>'+label+'</span>').join('')+'</div>';
}

let laukurReceiptDialogEpoch=0,pickupWatch=null,pickupWatchTimer=null,pickupWatchId=null,pickupAudio=null;
/* Beta 0.34: one event identity for foreground bells and background notifications. */
const pushKinds={request:'Rezervācijas pieprasījumi',status:'Rezervāciju apstiprinājumi, atteikumi un atcelšana',message:'Jaunas ziņas',offers:'Jauni piedāvājumi no sekojumiem',reminder:'Saņemšanas atgādinājumi',arrival:'Pircējs tuvojas',completion:'Preces saņemšanas apstiprinājumi',review:'Jaunas atsauksmes'};
const pushDeviceKey='laukur-push-device-v1';
let pushDevice=null,pushRegistration=null,pushPublicKey=null,pushPreparing=null,pushBusy=false,pushMessage='',pushLoaded=true,pushEpoch=0,pushOpenKind=null,pushOpenCodeId=null,pushSyncNeeded=false;
function pushSupported(){return typeof Notification!=='undefined'&&typeof PushManager!=='undefined'&&!!navigator.serviceWorker&&typeof MessageChannel!=='undefined'}
function pushStored(){try{return JSON.parse(localStorage.getItem(pushDeviceKey)||'null')}catch{return null}}
function pushPrefs(){try{return JSON.parse(localStorage.getItem('laukur-push-prefs:'+cloudUser?.id)||'null')||{categories:Object.keys(pushKinds),backgroundSound:true}}catch{return {categories:Object.keys(pushKinds),backgroundSound:true}}}
function pushSavePrefs(p){try{localStorage.setItem('laukur-push-prefs:'+cloudUser?.id,JSON.stringify(p))}catch{}}
function pushRemember(d){pushDevice=d;try{if(d)localStorage.setItem(pushDeviceKey,JSON.stringify(d));else localStorage.removeItem(pushDeviceKey)}catch{}}
function pushWorker(type,extra={},reg=pushRegistration){return new Promise((resolve,reject)=>{const w=reg?.active||navigator.serviceWorker?.controller;if(!w){reject(Error('worker'));return}const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();reject(Error('worker timeout'))},3000);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();e.data?.ok?resolve(e.data.state):reject(Error('worker'))};w.postMessage({type,...extra},[ch.port2])})}
function pushState(){const p=pushPrefs();return {deviceId:pushDevice?.id,enabled:!!pushDevice,categories:p.categories,backgroundSound:p.backgroundSound,sound:{request:laukurReceiptPref('request','on')==='on',arrival:laukurReceiptPref('arrival','on')==='on'}}}
async function pushFunction(action,extra={}){const {data,error}=await cloudClient.functions.invoke('laukur-web-push',{body:{action,...extra}});if(error||!data)throw Error('server');return data}
async function pushPrepare(){if(!pushSupported()||!cloudUser)return false;if(pushPreparing)return pushPreparing;const uid=cloudUser.id,epoch=pushEpoch;
 pushPreparing=(async()=>{try{const reg=await navigator.serviceWorker.register('./laukur-push-sw.js',{scope:'./'});const ready=await navigator.serviceWorker.ready;if(epoch!==pushEpoch||uid!==cloudUser?.id)return false;pushRegistration=ready.scope===reg.scope?ready:reg;
 const old=pushStored();if(!old){const orphan=await pushRegistration.pushManager.getSubscription();if(orphan){await pushWorker('settings',{state:{enabled:false}});await orphan.unsubscribe()}}if(old&&old.owner!==uid){await pushWorker('settings',{state:{enabled:false}});await (await pushRegistration.pushManager.getSubscription())?.unsubscribe();if(epoch!==pushEpoch)return false;pushRemember(null)}
 if(old?.owner===uid&&Notification.permission==='granted'&&await pushRegistration.pushManager.getSubscription()){const {data:row,error}=await cloudClient.from('laukur_push_devices').select('id').eq('id',old.id).maybeSingle();
 if(epoch!==pushEpoch||uid!==cloudUser?.id)return false;
 if(!row&&!error){await pushWorker('settings',{state:{enabled:false}});await (await pushRegistration.pushManager.getSubscription())?.unsubscribe();pushRemember(null)}
 else{pushDevice=old;const state=await pushWorker('settings',{state:pushState()});pushImportRecent(state);pushSyncNeeded=true;pushSyncServer()}}
 else if(old?.owner===uid){await pushWorker('settings',{state:{enabled:false}});pushRemember(null);cloudClient.from('laukur_push_devices').delete().eq('id',old.id).then(()=>{})}
 const data=await pushFunction('config');if(epoch!==pushEpoch)return false;pushPublicKey=data.publicKey;return !!pushPublicKey
 }catch{if(epoch===pushEpoch)pushMessage='Fona paziņojumu sistēmu neizdevās sagatavot. Mēģini vēlreiz.';return false}finally{if(epoch===pushEpoch){pushLoaded=true;pushPreparing=null;pushPaint();if(pushDevice&&!document.hidden)cloudLoadProblemNotices()}}})();return pushPreparing}
function pushImportRecent(s){if(!cloudUser||!s||s.deviceId!==pushDevice?.id)return;for(const e of s.recent||[])if(e.background||e.local){const id='laukur-sound:'+cloudUser.id+':'+e.key;pickupSoundPending.delete(id);pickupSoundSeen.add(id);try{sessionStorage.setItem(id,'1')}catch{}}}
function pushAccountChanged(){pushEpoch++;pushPreparing=null;pushDevice=null;pushPublicKey=null;pushBusy=false;pushMessage='';pushSyncNeeded=false;pushLoaded=!pushStored();if(!cloudUser){if(pushSupported()){const old=pushStored();navigator.serviceWorker.getRegistration('./').then(async reg=>{if(!reg||cloudUser)return;await pushWorker('settings',{state:{enabled:false}},reg).catch(()=>{});await (await reg.pushManager.getSubscription())?.unsubscribe();if(!cloudUser&&old)pushRemember(null)}).catch(()=>{})}return}if(!pushSupported())pushLoaded=true;else if(pushStored()&&pushStored().owner!==cloudUser.id){navigator.serviceWorker.getRegistration('./').then(async reg=>{if(reg&&pushStored()?.owner!==cloudUser?.id)await pushWorker('settings',{state:{enabled:false}},reg)}).catch(()=>{})}}
function pushKey(s){const raw=atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4));return Uint8Array.from(raw,c=>c.charCodeAt(0))}
async function pushEnable(){if(pushBusy||!cloudUser||!pushSupported())return;if(Notification.permission==='denied'){pushMessage='Paziņojumi bloķēti ierīces vai pārlūka iestatījumos.';pushPaint();return}
 if(!pushRegistration||!pushPublicKey){pushMessage='Sagatavo paziņojumus. Pēc tam nospied Ieslēgt vēlreiz.';pushPaint();await pushPrepare();return}
 const uid=cloudUser.id,epoch=pushEpoch;pushBusy=true;pushMessage='';pushPaint();let sub=null,id=null;
 try{
  if(Notification.permission==='default'&&await Notification.requestPermission()!=='granted')throw Error('permission');
  sub=await pushRegistration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushKey(pushPublicKey)});
  if(epoch!==pushEpoch||uid!==cloudUser?.id){await sub.unsubscribe();return}
  const keys=sub.toJSON().keys,p=pushPrefs();id=crypto.randomUUID();
  const {error}=await cloudClient.from('laukur_push_devices').insert({id,endpoint:sub.endpoint,p256dh:keys.p256dh,auth_secret:keys.auth,categories:p.categories,enabled:true});
  if(error)throw error;if(epoch!==pushEpoch||uid!==cloudUser?.id){await sub.unsubscribe();return}
  pushRemember({id,owner:uid});await pushWorker('settings',{state:pushState()});pushLoaded=true;pushMessage='Fona paziņojumi ieslēgti šajā ierīcē.';
 }catch{if(epoch===pushEpoch){if(id){try{await cloudClient.from('laukur_push_devices').delete().eq('id',id)}catch{}}pushRemember(null);await pushWorker('settings',{state:{enabled:false}}).catch(()=>{});if(sub)await sub.unsubscribe().catch(()=>{});pushMessage='Neizdevās ieslēgt. Pārbaudi paziņojumu atļauju un interneta savienojumu.'}}
 finally{if(epoch===pushEpoch){pushBusy=false;pushPaint()}}
}
async function pushDisable(logout=false){const d=pushDevice||pushStored();if(!d||d.owner!==cloudUser?.id)return;const epoch=pushEpoch;pushBusy=true;pushRemember(null);pushPaint();let local=false,server=false;
 try{await pushWorker('settings',{state:{enabled:false}});local=true}catch{}
 try{const r=pushRegistration||await navigator.serviceWorker.getRegistration('./');const s=await r?.pushManager.getSubscription();if(s)await s.unsubscribe();local=true}catch{}
 try{const {error}=await cloudClient.from('laukur_push_devices').delete().eq('id',d.id);server=!error}catch{}
 if(epoch===pushEpoch){pushBusy=false;pushMessage=local||server?'Fona paziņojumi izslēgti šajā ierīcē.':'Neizdevās apstiprināt izslēgšanu. Mēģini vēlreiz.';if(!local&&!server)pushRemember(d);if(!logout)pushPaint()}
}
async function pushSyncServer(){if(!pushDevice||!cloudUser||pushDevice.owner!==cloudUser.id)return;const id=pushDevice.id,p=pushPrefs();try{const {error}=await cloudClient.from('laukur_push_devices').update({categories:p.categories}).eq('id',id);if(!error&&pushDevice?.id===id)pushSyncNeeded=false;else throw Error('sync')}catch{pushSyncNeeded=true;pushMessage='Iestatījumi saglabāti ierīcē; sinhronizēsim, kad būs savienojums.';pushPaint()}}
async function pushSettingsChanged(kind,checked){const p=pushPrefs();if(kind==='sound')p.backgroundSound=checked;else p.categories=Object.keys(pushKinds).filter(k=>k===kind?checked:p.categories.includes(k));pushSavePrefs(p);if(pushDevice){try{await pushWorker('settings',{state:pushState()})}catch{pushMessage='Neizdevās atjaunot ierīces iestatījumus.'}pushSyncNeeded=true;await pushSyncServer()}pushPaint()}
function pushSoundChanged(){if(pushDevice)pushWorker('settings',{state:pushState()}).catch(()=>{})}
function pushBellGate(key,kind){if(!pushDevice&&pushLoaded)return false;if(!pushLoaded)return true;if(document.hidden&&pushDevice)return true;try{if(localStorage.getItem('laukur-push-heard:'+cloudUser.id+':'+key)&&Date.now()-Number(localStorage.getItem('laukur-push-heard:'+cloudUser.id+':'+key))<120000)return true}catch{}return false}
function pushBellHeard(id){if(!pushDevice||!cloudUser)return;const prefix='laukur-sound:'+cloudUser.id+':';if(!id.startsWith(prefix))return;const key=id.slice(prefix.length);try{const k='laukur-push-heard:'+cloudUser.id+':'+key;localStorage.setItem(k,String(Date.now()));for(let i=localStorage.length-1;i>=0;i--){const a=localStorage.key(i);if(a?.startsWith('laukur-push-heard:')&&Date.now()-Number(localStorage.getItem(a))>7200000)localStorage.removeItem(a)}}catch{}pushWorker('heard',{deviceId:pushDevice.id,key}).catch(()=>{})}
async function pushResume(){if(!pushDevice)return;pushLoaded=false;try{pushImportRecent(await pushWorker('get'))}catch{}finally{pushLoaded=true;if(!document.hidden){cloudLoadProblemNotices();cloudQuickTick()}if(pushSyncNeeded)pushSyncServer()}}
async function pushTest(){if(!pushDevice||pushBusy)return;pushBusy=true;pushPaint();try{const d=await pushFunction('test',{deviceId:pushDevice.id});pushMessage=d.queued?'Testa paziņojums pievienots rindai. Pagaidi dažas sekundes.':'Testu var nosūtīt vienreiz minūtē.'}catch{pushMessage='Testa paziņojumu neizdevās pievienot rindai.'}finally{pushBusy=false;pushPaint()}}
function pushSettingsHTML(){const p=pushPrefs(),disabled=pushBusy?'disabled':'';
 if(!pushSupported())return '<p class="profile-note">Fona paziņojumi šajā pārlūkā nav pieejami. iPhone ierīcē pievieno KlauKur sākuma ekrānam un atver no tā.</p>';
 return '<h3>Fona paziņojumi</h3><p class="profile-note">Saņem arī tad, kad KlauKur nav priekšplānā. Ieslēdz ar ierīces atļauju.</p><button type="button" '+disabled+' onclick="'+(pushDevice?'pushDisable()':'pushEnable()')+'">'+(pushDevice?'Izslēgt fona paziņojumus':'Ieslēgt fona paziņojumus')+'</button>'+Object.entries(pushKinds).map(([k,label])=>'<div class="cloud-watch-row"><label><input type="checkbox" '+(p.categories.includes(k)?'checked':'')+' '+disabled+' onchange="pushSettingsChanged(\''+k+'\',this.checked)"> '+esc(label)+'</label></div>').join('')+'<div class="cloud-watch-row"><label><input type="checkbox" '+(p.backgroundSound!==false?'checked':'')+' '+disabled+' onchange="pushSettingsChanged(\'sound\',this.checked)"> Fona paziņojumu skaņa (ierīces signāls)</label></div>'+(pushDevice?'<button type="button" class="edit-repeat" '+disabled+' onclick="pushTest()">Nosūtīt testa paziņojumu</button>':'')+'<p class="profile-note" role="status">'+esc(pushMessage)+'</p><p class="profile-note">Atvērtā KlauKur darbojas zemāk izvēlētie zvaniņi. Fona skaņu nosaka arī ierīces iestatījumi. Paziņojumi neieslēdz GPS fonā.</p><h3>Zvaniņi atvērtā KlauKur</h3>'
}
function pushPaint(){const el=$('laukurPushSettings');if(el)el.innerHTML=pushSettingsHTML()}
function pushOpen(kind,codeId=pushOpenCodeId){if(!Object.hasOwn(pushKinds,kind))return;pushOpenKind=kind;pushOpenCodeId=kind==='arrival'&&pickupCodeValidId(codeId)?codeId:null;if(!cloudUser||!termsAccepted())return;pushOpenKind=null;if(pushOpenCodeId){const id=pushOpenCodeId;pushOpenCodeId=null;void pickupCodeOpenNotice(id);return;}if(kind==='message'){if(!$('inboxDialog')?.open||inboxView==='notices')openInbox('chats')}else if(kind==='request'||kind==='arrival'||kind==='completion')go(3,'requests');else if(kind==='status'||kind==='reminder')go(2);else if(!$('inboxDialog')?.open||inboxView!=='notices')openInbox('notices')}
if(pushSupported()){
 navigator.serviceWorker.addEventListener('message',e=>{const m=e.data||{};if(m.type==='laukur-push-open'){pushOpen(m.category,m.codeRequestId||null);return}if(m.type!=='laukur-push-delivered'||!pushDevice||m.deviceId!==pushDevice.id||!cloudUser)return;if(m.background)laukurReceiptMarkSound('laukur-sound:'+cloudUser.id+':'+m.key);if(document.hidden)return;if(m.category==='message')cloudChatLoad();else if(m.category==='offers')cloudLoadWatches();else if(m.category==='review')cloudLoadReviews();else cloudLoadReservations(false)});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)pushResume()});window.addEventListener('online',()=>{if(pushSyncNeeded)pushSyncServer()});
 try{const u=new URL(location.href),k=u.searchParams.get('push');if(k&&Object.hasOwn(pushKinds,k)){pushOpenKind=k;const codeId=u.searchParams.get('code_request_id');pushOpenCodeId=k==='arrival'&&pickupCodeValidId(codeId)?codeId:null;u.searchParams.delete('code_request_id');u.searchParams.delete('push');history.replaceState(null,'',u.href)}}catch{}
}

const pickupSoundSeen=new Set(),pickupArrivalSent=new Set(),pickupSoundPending=new Map();
function laukurReceiptPref(key, fallback){try{return localStorage.getItem('laukur-pickup:'+cloudUser?.id+':'+key)??fallback}catch(e){return fallback}}
function laukurReceiptSetPref(key,value){if(!cloudUser)return;try{localStorage.setItem('laukur-pickup:'+cloudUser.id+':'+key,value)}catch(e){}if(key==='request'||key==='arrival')pushSoundChanged()}
function laukurReceiptAudioStatus(){const host=$('pickupAudioStatus');if(host)host.textContent=pickupAudio?.state==='running'?'Skaņa aktivizēta.':'Skaņa vēl nav aktivizēta. Pieskaries ekrānam vai nospied Noklausīties.'}
function laukurReceiptAudioUnlock(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return Promise.resolve(false);if(!pickupAudio||pickupAudio.state==='closed')pickupAudio=new AC();const a=pickupAudio;return Promise.resolve(a.state==='running'?null:a.resume()).then(()=>{laukurReceiptAudioStatus();laukurReceiptFlushSounds();return a.state==='running'}).catch(()=>{laukurReceiptAudioStatus();return false})}catch(e){return Promise.resolve(false)}}
document.addEventListener('pointerdown',laukurReceiptAudioUnlock,{passive:true});
document.addEventListener('click',laukurReceiptAudioUnlock,{passive:true});
document.addEventListener('keydown',laukurReceiptAudioUnlock);
function laukurReceiptPlay(kind,preview=false){
 if(!preview&&laukurReceiptPref(kind,'on')==='off')return false;
 const a=pickupAudio;if(!a||a.state!=='running'){if(preview)laukurReceiptAudioUnlock().then(ok=>{if(ok)laukurReceiptPlay(kind,true)});return false}
 try{const t=a.currentTime,tone=laukurReceiptPref('tone','bell'),freq=tone==='soft'?660:tone==='strong'?1318.5:1046.5;
 const partials=tone==='strong'?[[freq,.24,1.2],[freq*2.01,.075,.54],[freq*3.02,.02,.255]]:[[freq,.12,.65],[freq*2.01,.035,.28]];
 const pulse=(time)=>{for(const [f,vol,duration] of partials){const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(vol,time+.008);g.gain.exponentialRampToValueAtTime(.0001,time+duration);o.connect(g);g.connect(a.destination);o.start(time);o.stop(time+duration+.01)}};
 const count=kind==='request'?6:3,interval=tone==='strong'?.54:.36;
 for(let i=0;i<count;i++)pulse(t+i*interval);return true;
 }catch(e){return false}
}
function laukurReceiptVibrationSupported(){return typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'}
function laukurReceiptVibrate(kind,preview=false){
 if(!laukurReceiptVibrationSupported()||(!preview&&laukurReceiptPref('vibration','off')!=='on'))return false;
 try{return navigator.vibrate(kind==='request'?[180,100,180]:220)}catch(e){return false}
}
function laukurReceiptMarkSound(id){pickupSoundPending.delete(id);pickupSoundSeen.add(id);try{sessionStorage.setItem(id,'1')}catch(e){}pushBellHeard(id)}
function laukurReceiptFlushSounds(){
 const now=Date.now();for(const [id,p] of pickupSoundPending){
  if(p.uid!==cloudUser?.id||!Number.isFinite(p.until)||p.until<=now||(p.kind==='request'&&cloudOrderById(id.slice(id.indexOf(':request:')+9))?.status!=='pending')){laukurReceiptMarkSound(id);continue}
  if(pushBellGate(id.slice(('laukur-sound:'+cloudUser.id+':').length),p.kind))continue;
  if(laukurReceiptPref(p.kind,'on')==='off'||laukurReceiptPlay(p.kind)){laukurReceiptMarkSound(id);continue}
 }
}
function laukurReceiptOnce(key,kind){
 if(!cloudUser||pushBellGate(key,kind))return;const id='laukur-sound:'+cloudUser.id+':'+key;if(pickupSoundSeen.has(id))return;
 try{if(sessionStorage.getItem(id))return}catch(e){}
 if(!pickupSoundPending.has(id)){laukurReceiptVibrate(kind);pickupSoundPending.set(id,{uid:cloudUser.id,kind,until:kind==='request'?Math.min(Date.now()+60000,Date.parse(cloudOrderById(key.slice(8))?.created_at||new Date().toISOString())+60000):Date.now()+120000})}
 laukurReceiptFlushSounds();
}
function laukurReceiptSoundSettingsHTML(){const on=k=>laukurReceiptPref(k,'on')==='on'?'checked':'',tone=laukurReceiptPref('tone','bell'),vibrationSupported=laukurReceiptVibrationSupported(),vibrationOn=laukurReceiptPref('vibration','off')==='on';
 return profileFoldStart('sounds','<span class="profile-fold-icon" aria-hidden="true">'+mapIcon('bell')+'</span><span class="profile-fold-label">Paziņojumi un skaņas</span>','profile-card pickup-sound-settings')+'<div id="laukurPushSettings">'+pushSettingsHTML()+'</div><div class="cloud-watch-row"><label><input type="checkbox" '+on('request')+' onchange="laukurReceiptSetPref(\'request\',this.checked?\'on\':\'off\')"> Jauns rezervācijas pieprasījums</label><button type="button" class="edit-repeat" onclick="laukurReceiptPlay(\'request\',true)">Noklausīties</button></div><div class="cloud-watch-row"><label><input type="checkbox" '+on('arrival')+' onchange="laukurReceiptSetPref(\'arrival\',this.checked?\'on\':\'off\')"> Pircējs tuvojas</label><button type="button" class="edit-repeat" onclick="laukurReceiptPlay(\'arrival\',true)">Noklausīties</button></div><label class="pickup-sound-tone">Skaņa <select onchange="laukurReceiptSetPref(\'tone\',this.value);laukurReceiptPlay(\'arrival\',true)"><option value="soft" '+(tone==='soft'?'selected':'')+'>Maigs zvaniņš</option><option value="bell" '+(tone==='bell'?'selected':'')+'>Klasisks zvaniņš</option><option value="strong" '+(tone==='strong'?'selected':'')+'>Stiprs zvaniņš</option></select></label><div class="cloud-watch-row"><label><input type="checkbox" '+(vibrationOn?'checked ':'')+(!vibrationSupported?'disabled ':'')+'onchange="laukurReceiptSetPref(\'vibration\',this.checked?\'on\':\'off\')"> Vibrācija</label><button type="button" class="edit-repeat" '+(!vibrationSupported?'disabled ':'')+'onclick="laukurReceiptVibrate(\'request\',true)">Izmēģināt</button></div>'+(!vibrationSupported?'<p class="profile-note">Šis pārlūks neatbalsta vibrāciju.</p>':'')+'<p class="profile-note">Skaļumu regulē ierīcē. Skaņas un vibrācija darbojas, kamēr KlauKur ir atvērts un ierīce un pārlūks to atļauj. Iestatījumi saglabājas šajā ierīcē.</p><p id="pickupAudioStatus" class="profile-note" role="status">'+(pickupAudio?.state==='running'?'Skaņa aktivizēta.':'Skaņa vēl nav aktivizēta. Pieskaries ekrānam vai nospied Noklausīties.')+'</p>'+profileFoldEnd();
}
function laukurReceiptDialog(){let dlg=$('pickupVerifyDialog');if(!dlg){dlg=document.createElement('dialog');dlg.id='pickupVerifyDialog';dlg.className='review-dialog cloud-cancel-dialog';dlg.setAttribute('aria-label','Saņemšanas apstiprinājums');document.body.appendChild(dlg);dlg.addEventListener('close',()=>laukurReceiptDialogEpoch++)}return dlg}
function laukurReceiptClose(){const d=$('pickupVerifyDialog');if(d?.open)d.close()}
async function laukurReceiptOpen(id,seller=false){
 const o=cloudOrderById(id),uid=cloudUser?.id;if(!o||!uid||o.status!=='confirmed'||(seller?o.seller_id:o.buyer_id)!==uid)return;
 const d=laukurReceiptDialog(),epoch=++laukurReceiptDialogEpoch,p=cloudPaymentTests.get(id);d.dataset.reservationId=id;d.dataset.seller=seller?'1':'0';
 d.innerHTML='<div class="cloud-cancel-form"><h3>'+(seller?'Saņemšanas kods':'Apstiprināt saņemšanu')+'</h3><div class="cloud-cancel-product"><b>'+esc(o.icon)+' '+esc(o.product_name)+'</b><small>'+esc(o.quantity)+' '+esc(o.unit)+'</small></div>'+(seller?'<p><b>'+esc(o.buyer_name||'Pircējs')+'</b> · '+esc(o.transaction_number||'')+'</p><p>Rādi kodu pircējam tikai tad, kad prece nodota. Kods derīgs 10 minūtes.</p><p id="pickupFeedback" role="status">Izveido kodu…</p>':'<p>Apstiprini tikai tad, kad prece ir saņemta.</p>'+(o.is_demo?'<p class="profile-note">Izmēģinājuma piedāvājums — izmanto testa kodu.</p><button type="button" class="edit-repeat" onclick="laukurReceiptDemoCode(\''+esc(id)+'\')">Parādīt testa kodu</button>':'<button type="button" onclick="laukurReceiptSubmit(\''+esc(id)+'\',false)">Apstiprināt ar GPS · 150 m</button>')+(o.is_demo?'':'<button type="button" class="edit-repeat" id="pickupCodeRequestButton" data-id="'+esc(id)+'" onclick="pickupRequestCode(this)">Palūgt kodu pārdevējam</button><small id="pickupCodeRequestFeedback" role="status"></small>')+'<label for="pickupCode">Vai ievadi pārdevēja 6 ciparu kodu</label><input id="pickupCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000"><button type="button" onclick="laukurReceiptSubmit(\''+esc(id)+'\',true)">Apstiprināt ar kodu</button><p id="pickupFeedback" role="status"></p>')+'<button type="button" class="reservation-cancel" onclick="laukurReceiptClose()">Aizvērt</button></div>';
 if(!d.open)laukurShowModal(d);
 if(seller){try{const {data,error}=await cloudClient.rpc('laukur_pickup_code',{p_reservation_id:id});if(epoch!==laukurReceiptDialogEpoch||cloudUser?.id!==uid)return;if(error||!data?.ok)throw Error(data?.message||'Kodu neizdevās izveidot.');const f=$('pickupFeedback');f.textContent=data.code;f.style.cssText='font-size:2rem;font-weight:800;letter-spacing:.18em;text-align:center';}catch(e){if(epoch===laukurReceiptDialogEpoch)$('pickupFeedback').textContent=e.message}}
}
async function laukurReceiptDemoCode(id){
 const o=cloudOrderById(id),uid=cloudUser?.id,epoch=laukurReceiptDialogEpoch;if(!o?.is_demo||o.buyer_id!==uid)return;
 try{const {data,error}=await cloudClient.rpc('laukur_pickup_code',{p_reservation_id:id});if(epoch!==laukurReceiptDialogEpoch||uid!==cloudUser?.id)return;if(error||!data?.ok)throw Error(data?.message||'Testa kods nav pieejams.');$('pickupCode').value=data.code;$('pickupFeedback').textContent='Testa kods aizpildīts. Pārbaudi un apstiprini.'}catch(e){if(epoch===laukurReceiptDialogEpoch)$('pickupFeedback').textContent=e.message}
}
function laukurReceiptPosition(){return new Promise((resolve,reject)=>{if(!navigator.geolocation){diagnosticLog('gps','receipt','unavailable');reject(Error('GPS nav pieejams. Izmanto kodu.'));return}navigator.geolocation.getCurrentPosition(resolve,error=>{diagnosticLog('gps','receipt',diagnosticGpsCode(error));reject(Error('Atrašanās vieta nav pieejama. Izmanto kodu.'))},{enableHighAccuracy:true,maximumAge:0,timeout:12000})})}
async function laukurReceiptSubmit(id,code){
 const o=cloudOrderById(id),uid=cloudUser?.id,epoch=laukurReceiptDialogEpoch,d=$('pickupVerifyDialog'),f=$('pickupFeedback');if(!o||o.buyer_id!==uid||o.status!=='confirmed'||!d?.open||d.dataset.busy==='1')return;
 if(!connectionGuard()){f.textContent=connectionBlockedText();return}
 const value=$('pickupCode')?.value.trim();if(code&&!/^[0-9]{6}$/.test(value)){f.textContent='Ievadi sešus ciparus.';return}
 d.dataset.busy='1';d.querySelectorAll('button:not(.reservation-cancel)').forEach(b=>b.disabled=true);f.textContent=code?'Pārbauda kodu…':'Pārbauda atrašanās vietu…';
 try{let args={p_reservation_id:id};if(code)args.p_code=value;else{const pos=await laukurReceiptPosition();args={...args,p_lat:pos.coords.latitude,p_lng:pos.coords.longitude,p_accuracy:pos.coords.accuracy}}
 if(epoch!==laukurReceiptDialogEpoch||uid!==cloudUser?.id)return;
 if(!connectionReady()){f.textContent=connectionBlockedText();return}
 const {data,error}=await cloudClient.rpc('laukur_pickup_verify',args);if(epoch!==laukurReceiptDialogEpoch||uid!==cloudUser?.id)return;if(error||!data?.ok)throw Error(data?.message||'Pārbaude neizdevās. Mēģini vēlreiz.');
 laukurReceiptClose();const p=cloudPaymentTests.get(id);if(p)await stripeFinishPayment(id,paymentFinalAmount(p));else await cloudChangeStatus(id,'received',null,null,true);
 }catch(e){if(epoch===laukurReceiptDialogEpoch){if(connectionTransportError(e))connectionRequireSync();f.textContent=e.message}}
 finally{delete d.dataset.busy;d.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
function laukurReceiptStopArrival(repaint=true){if(pickupWatch!==null)navigator.geolocation?.clearWatch(pickupWatch);clearTimeout(pickupWatchTimer);pickupWatch=null;pickupWatchId=null;if(repaint&&cloudUser)cloudPaintOrders()}
function laukurReceiptToggleArrival(id){
 if(pickupWatchId===id){laukurReceiptStopArrival();return}
 const o=cloudOrderById(id),uid=cloudUser?.id;if(!o||o.is_demo||o.status!=='confirmed'||o.buyer_id!==uid||!navigator.geolocation)return;
 laukurReceiptStopArrival(false);pickupWatchId=id;let busy=false;
 pickupWatch=navigator.geolocation.watchPosition(async pos=>{
 if(pickupWatchId!==id||uid!==cloudUser?.id||document.hidden||cloudOrderById(id)?.status!=='confirmed'){laukurReceiptStopArrival();return}
 if(busy||pos.coords.accuracy>75)return;
 const rad=Math.PI/180,d=12742000*Math.asin(Math.sqrt(Math.min(1,Math.sin((pos.coords.latitude-o.latitude)*rad/2)**2+Math.cos(o.latitude*rad)*Math.cos(pos.coords.latitude*rad)*Math.sin((pos.coords.longitude-o.longitude)*rad/2)**2)));if(!Number.isFinite(d)||d>300)return;
 busy=true;try{const {data,error}=await cloudClient.rpc('laukur_pickup_arrival',{p_reservation_id:id,p_lat:pos.coords.latitude,p_lng:pos.coords.longitude,p_accuracy:pos.coords.accuracy});if(!error&&data===true&&pickupWatchId===id&&cloudUser?.id===uid){pickupArrivalSent.add(id);laukurReceiptStopArrival(false);const b=$('arrival-'+id);if(b){b.textContent='Pārdevējam paziņots';b.disabled=true}}}finally{busy=false}
 },()=>laukurReceiptStopArrival(),{enableHighAccuracy:true,maximumAge:0,timeout:20000});
 pickupWatchTimer=setTimeout(()=>laukurReceiptStopArrival(),30*60000);cloudPaintOrders()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&pickupWatchId)laukurReceiptStopArrival(false)});
window.addEventListener('pagehide',()=>laukurReceiptStopArrival(false));



// Explicit, reservation-scoped, foreground-only live pickup sharing.
const livePickupTable='laukur_live_pickup_locations',livePickupConsent=new Map(),livePickupColors=new Map();
let livePickupRows=[],livePickupLayer=null,livePickupOwner='',livePickupBusy=false,livePickupPollBusy=false,livePickupGeneration=0,livePickupLastPoll=0,livePickupLastSend=0,livePickupMessage='';
const livePickupPalette=['#1376d2','#ad3ec4','#d26916','#168552','#ca435e','#007c91','#8157c5','#a17616'];
function livePickupNotExpired(o,now=Date.now()){const eta=Date.parse(o?.pickup_eta);return Number.isFinite(eta)&&now<=eta+1800000}
function livePickupWindow(o,now=Date.now()){const eta=Date.parse(o?.pickup_eta);return Number.isFinite(eta)&&now>=eta-1800000&&now<=eta+1800000}
function livePickupEligible(o){return !!(o&&o.buyer_id===cloudUser?.id&&o.status==='confirmed'&&!o.is_demo&&o.latitude!=null&&o.longitude!=null&&livePickupNotExpired(o))}
function livePickupPoint(p){return Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180}
function livePickupDistance(a,b){const r=Math.PI/180;return 12742000*Math.asin(Math.sqrt(Math.min(1,Math.sin((a[0]-b[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((a[1]-b[1])*r/2)**2)))}
function livePickupClip(line,point,target){
 if(!Array.isArray(line)||line.length<2||!livePickupPoint(point)||!livePickupPoint(target))return [];
 let a=-1,b=-1,ad=Infinity,bd=Infinity;
 for(let i=0;i<line.length;i++){if(!livePickupPoint(line[i]))continue;const d=livePickupDistance(point,line[i]),t=livePickupDistance(target,line[i]);if(d<ad){a=i;ad=d}if(t<bd){b=i;bd=t}}
 if(a<0||b<=a||ad>1500||bd>1500)return [];
 const part=line.slice(a,b+1).filter(livePickupPoint),stride=Math.max(1,Math.ceil(part.length/498)),sampled=part.filter((_,i)=>i%stride===0);
 if(sampled.at(-1)!==part.at(-1))sampled.push(part.at(-1));return sampled.map(p=>p.map(x=>Math.round(x*1e5)/1e5));
}
function livePickupTripOrders(d=activeDrive){return d&&d.uid===cloudUser?.id?buyerTripOrders(buyerTripById(d.id)):[]}
function livePickupTripIds(id){return [...livePickupConsent].filter(([,c])=>c.tripId===id).map(([key])=>key)}
function livePickupPauseTrip(id){
 const ids=livePickupTripIds(id);if(!ids.length)return;
 livePickupGeneration++;livePickupDelete(ids);livePickupPaintStatus();
}
function livePickupStopTrip(id){
 const ids=livePickupTripIds(id);if(activeDrive?.id===id)activeDrive.sharePickup=false;
 if(ids.length){for(const key of ids)livePickupConsent.delete(key);livePickupGeneration++;livePickupDelete(ids)}
 livePickupPaintStatus();
}
function livePickupSyncTrip(){
 const d=activeDrive;if(!d?.gps||!d.sharePickup||d.uid!==cloudUser?.id)return;
 const eligible=new Set(livePickupTripOrders(d).filter(o=>livePickupEligible(o)&&!d.shareExcluded.has(o.id)).map(o=>o.id));
 const removed=livePickupTripIds(d.id).filter(id=>!eligible.has(id));
 if(removed.length){for(const id of removed)livePickupConsent.delete(id);livePickupGeneration++;livePickupDelete(removed)}
 for(const id of eligible){
  const c=livePickupConsent.get(id);
  if(c?.tripId!==d.id)livePickupConsent.set(id,{tripId:d.id,line:[],previous:c?.previous||null});
 }
}
function activeDriveShareHTML(){
 const d=activeDrive;if(!d?.gps)return '';
 return '<label class="active-drive-share-control"><input type="checkbox" id="activeDriveShareToggle" '+(d.sharePickup?'checked':'')+' onchange="activeDriveToggleShare(this.checked)"><span><b>Kopīgot GPS un ceļu ar pārdevējiem</b><small>No 30 min pirms līdz 30 min pēc ierašanās laika, kamēr KlauKur ir atvērts.</small><small id="activeDriveShareStatus" role="status">'+esc(activeDriveShareStatus())+'</small></span></label>';
}
function activeDriveShareStatus(){
 const d=activeDrive;if(!d?.sharePickup)return '';
 const orders=livePickupTripOrders(d).filter(o=>livePickupEligible(o)&&!d.shareExcluded.has(o.id));
 if(!orders.length)return 'Nav apstiprinātu pieturu GPS kopīgošanai.';
 if(!orders.some(o=>livePickupWindow(o)))return 'Kopīgošana sāksies 30 min pirms ierašanās.';
 if(!d.point||Date.now()-d.lastFix>=25000)return 'Gaida GPS signālu.';
 return livePickupMessage||'Sāk GPS kopīgošanu…';
}
function activeDriveToggleShare(on){
 const d=activeDrive;if(!d?.gps||d.uid!==cloudUser?.id)return;
 livePickupSetDefaultSharing(on);
}
function livePickupShareHTML(o){
 if(!livePickupEligible(o))return '';
 const enabled=livePickupConsent.has(o.id);return '<button type="button" class="buyer-purchase-menu-action" data-live-share="'+esc(o.id)+'" onclick="livePickupToggleShare(this.dataset.liveShare)" aria-pressed="'+enabled+'">'+(enabled?'Pārtraukt GPS kopīgošanu':'Kopīgot GPS · 30 min pirms ierašanās')+'</button>';
}
function livePickupStatusText(){if(!livePickupConsent.size)return '';return [...livePickupConsent.keys()].some(id=>livePickupWindow(cloudOrderById(id)))?(livePickupMessage||'GPS kopīgošana ieslēgta'):'GPS ieslēgsies 30 min pirms ierašanās'}
function livePickupBanner(){return '<div class="live-pickup-banner" id="livePickupBanner" '+(livePickupConsent.size?'':'hidden')+'><span id="livePickupBannerText">'+esc(livePickupStatusText())+'</span><button type="button" onclick="livePickupStopAll()">Izslēgt</button></div>'}
function livePickupPaintStatus(){const host=$('livePickupBanner'),txt=$('livePickupBannerText');if(host)host.hidden=!livePickupConsent.size;if(txt)txt.textContent=livePickupStatusText();const toggle=$('activeDriveShareToggle'),status=$('activeDriveShareStatus');if(toggle)toggle.checked=!!activeDrive?.sharePickup;if(status)status.textContent=activeDriveShareStatus()}
async function livePickupDelete(ids){if(!ids.length||!cloudClient||!cloudUser)return;try{await cloudClient.from(livePickupTable).delete().in('reservation_id',ids)}catch(e){}}
function livePickupStopAll(repaint=true){if(activeDrive)activeDrive.sharePickup=false;const ids=[...livePickupConsent.keys()];livePickupConsent.clear();livePickupGeneration++;livePickupMessage='';livePickupDelete(ids);livePickupPaintStatus();if(repaint&&cloudUser){livePickupRememberSharing(false);cloudPaintOrders()}}
function livePickupReset(){if(activeDrive)activeDrive.sharePickup=false;livePickupConsent.clear();livePickupGeneration++;livePickupRows=[];livePickupColors.clear();livePickupOwner='';livePickupLastPoll=0;livePickupLastSend=0;livePickupMessage='';livePickupDraw();livePickupPaintStatus()}
async function livePickupToggleShare(id){
 if(livePickupConsent.has(id)){if(activeDrive?.sharePickup)activeDrive.shareExcluded.add(id);livePickupConsent.delete(id);livePickupGeneration++;livePickupDelete([id]);livePickupPaintStatus();cloudPaintOrders();return}
 const o=cloudOrderById(id);if(!livePickupEligible(o)||!navigator.geolocation)return;
 const uid=cloudUser?.id,epoch=cloudAuthGeneration;
 if(!await laukurConfirm('Kopīgot GPS atrašanās vietu un atlikušo maršrutu tikai ar '+o.seller_name+'? Kopīgošana sākas 30 minūtes pirms plānotās ierašanās un beidzas ne vēlāk kā 30 minūtes pēc tās, kamēr KlauKur ir atvērts. Vari to jebkurā brīdī izslēgt.',{title:'GPS kopīgošana',confirmLabel:'Kopīgot'}))return;
 if(cloudUser?.id!==uid||cloudAuthGeneration!==epoch||livePickupConsent.has(id)||!livePickupEligible(cloudOrderById(id))||cloudOrderById(id)?.seller_id!==o.seller_id)return;
 const line=displayedRoute()?.line,d=activeDrive;if(d?.sharePickup&&livePickupTripOrders(d).some(o=>o.id===id)){d.shareExcluded.delete(id);livePickupConsent.set(id,{tripId:d.id,line:[],previous:null})}else livePickupConsent.set(id,{line:Array.isArray(line)?line:[],previous:null});livePickupLastSend=0;livePickupMessage='';livePickupPaintStatus();cloudPaintOrders();livePickupTick();
}
function livePickupPosition(){return new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:true,maximumAge:0,timeout:12000}))}
async function livePickupTick(){
 if(!cloudUser||!cloudClient)return;const uid=cloudUser.id;
 livePickupSyncTrip();
 for(const id of [...livePickupConsent.keys()])if(!livePickupEligible(cloudOrderById(id))){livePickupConsent.delete(id);livePickupDelete([id])}
 livePickupPaintStatus();if(document.hidden||livePickupBusy||!livePickupConsent.size||Date.now()-livePickupLastSend<10000)return;
 const d=activeDrive,driveFix=!!(d?.gps&&d.point&&Date.now()-d.lastFix<25000&&Number.isFinite(d.accuracy)&&d.accuracy<=100);
 const ids=[...livePickupConsent.keys()].filter(id=>livePickupWindow(cloudOrderById(id))&&(!livePickupConsent.get(id)?.tripId||(driveFix&&livePickupConsent.get(id).tripId===d.id)));if(!ids.length)return;
 const generation=livePickupGeneration;livePickupBusy=true;livePickupLastSend=Date.now();
 try{
  const pos=driveFix?{coords:{latitude:d.point[0],longitude:d.point[1],accuracy:d.accuracy,heading:d.heading}}:await livePickupPosition(),point=[pos.coords.latitude,pos.coords.longitude];
  if(uid!==cloudUser?.id||generation!==livePickupGeneration||document.hidden||!livePickupPoint(point))return;
  if(pos.coords.accuracy>150){livePickupMessage='GPS signāls nav pietiekami precīzs';return}
  const batch=[];
  for(const id of ids){
   const o=cloudOrderById(id),consent=livePickupConsent.get(id);if(!consent||!livePickupEligible(o)||!livePickupWindow(o))continue;
   if(consent.tripId&&(activeDrive!==d||!d.sharePickup||consent.tripId!==d.id||!d.point))continue;
   const target=[Number(o.latitude),Number(o.longitude)],line=livePickupClip(consent.tripId?d.line:consent.line,point,target);
   let heading=Number.isFinite(pos.coords.heading)&&pos.coords.heading>=0&&pos.coords.heading<360?pos.coords.heading:null;
   if(heading===null&&consent.previous&&livePickupDistance(consent.previous,point)>12){const rad=Math.PI/180,dy=(point[0]-consent.previous[0])*rad,dx=(point[1]-consent.previous[1])*rad*Math.cos(point[0]*rad);heading=(Math.atan2(dx,dy)*180/Math.PI+360)%360}
   consent.previous=point;batch.push({reservation_id:id,latitude:point[0],longitude:point[1],heading,route_line:line});
   if(!pickupArrivalSent.has(id)&&pos.coords.accuracy<=75&&livePickupDistance(point,target)<=300)Promise.resolve(cloudClient.rpc('laukur_pickup_arrival',{p_reservation_id:id,p_lat:point[0],p_lng:point[1],p_accuracy:pos.coords.accuracy})).then(({data,error})=>{if(!error&&data===true&&cloudUser?.id===uid)pickupArrivalSent.add(id)}).catch(()=>{});
  }
  if(!batch.length)return;
  const {error}=await cloudClient.from(livePickupTable).upsert(batch,{onConflict:'reservation_id'});
  if(generation!==livePickupGeneration||document.hidden||uid!==cloudUser?.id){if(uid===cloudUser?.id)livePickupDelete(batch.filter(r=>{const c=livePickupConsent.get(r.reservation_id);return !c||document.hidden||!livePickupWindow(cloudOrderById(r.reservation_id))||(c.tripId&&(activeDrive?.id!==c.tripId||!activeDrive.sharePickup||!activeDrive.point))}).map(r=>r.reservation_id));return}
  livePickupMessage=error?'GPS kopīgošana neizdevās. Mēģina vēlreiz.':'GPS atrašanās vieta tiek kopīgota';
 }catch(e){if(uid===cloudUser?.id&&generation===livePickupGeneration)livePickupMessage='GPS nav pieejams. Atļauj atrašanās vietu.'}
 finally{livePickupBusy=false;livePickupPaintStatus()}
}
const livePickupPreferencesMemory=new Map();
function livePickupPrefKey(key){return 'laukur-live-pickup-'+key+':'+String(cloudUser?.id||'guest')}
function livePickupPrefRead(key,fallback){const k=livePickupPrefKey(key);try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){}return livePickupPreferencesMemory.get(k)??fallback}
function livePickupPrefWrite(key,value){const k=livePickupPrefKey(key);livePickupPreferencesMemory.set(k,String(value));try{localStorage.setItem(k,String(value))}catch(e){}}
// The account preference is not an authorization claim; existing reservation RLS and time windows remain unchanged.
const livePickupShareMeta='laukur_share_pickup_default',livePickupShareSaveStates=new Map();
function livePickupSharingChoice(){
 if(!cloudUser)return null;
 const pending=livePickupPrefRead('buyer-share-pending','');
 if(pending==='on'||pending==='off')return pending==='on';
 const stored=cloudUser.user_metadata?.[livePickupShareMeta];
 return typeof stored==='boolean'?stored:null;
}
function livePickupProfilePreferenceHTML(){
 if(!cloudUser)return '';
 const state=livePickupShareSaveStates.get(cloudUser.id);
 return '<label class="map-settings-toggle"><input type="checkbox" id="livePickupDefaultShare" '+(livePickupSharingChoice()!==false?'checked':'')+' onchange="livePickupSetDefaultSharing(this.checked)"><span>Kopīgot GPS un ceļu ar pārdevējiem<small>Automātiski aktīvā braucienā tikai apstiprinātajiem pārdevējiem, no 30 min pirms līdz 30 min pēc plānotās ierašanās, kamēr KlauKur ir atvērts.</small><small id="livePickupDefaultShareStatus" role="status">'+esc(state?.message||'')+'</small></span></label>'+'<button type="button" class="edit-repeat" id="livePickupDefaultShareRetry" onclick="livePickupRememberSharing(livePickupSharingChoice()!==false)" '+(state?.error&&!state.busy?'':'hidden')+'>Mēģināt saglabāt vēlreiz</button>';
}
function livePickupPaintDefaultSharing(){
 const control=$('livePickupDefaultShare'),status=$('livePickupDefaultShareStatus'),retry=$('livePickupDefaultShareRetry'),state=livePickupShareSaveStates.get(cloudUser?.id);
 if(control)control.checked=livePickupSharingChoice()!==false;
 if(status)status.textContent=state?.message||'';
 if(retry)retry.hidden=!(state?.error&&!state.busy);
}
async function livePickupRememberSharing(on){
 const uid=cloudUser?.id;if(!uid)return;
 // Keep an unsaved opt-out locally even if the network is unavailable.
 livePickupPrefWrite('buyer-share-pending',on?'on':'off');
 if(livePickupShareSaveStates.get(uid)?.busy){livePickupPaintDefaultSharing();return}
 const state={busy:true,message:'Saglabājam…'};livePickupShareSaveStates.set(uid,state);livePickupPaintDefaultSharing();
 try{
  while(cloudUser?.id===uid){
   const pending=livePickupPrefRead('buyer-share-pending','');
   if(pending!=='on'&&pending!=='off')break;
   if(!cloudClient)throw Error('offline');
   const value=pending==='on',{data,error}=await cloudClient.auth.updateUser({data:{[livePickupShareMeta]:value}});
   if(cloudUser?.id!==uid)return;
   if(error||data?.user?.id!==uid||data.user.user_metadata?.[livePickupShareMeta]!==value)throw error||Error('preference');
   cloudUser=data.user;
   if(livePickupPrefRead('buyer-share-pending','')===pending)livePickupPrefWrite('buyer-share-pending','');
  }
  state.message='';
 }catch(e){state.error=true;state.message='Izvēle saglabāta šajā ierīcē. Kontā neizdevās saglabāt — mēģini vēlreiz.'}
 finally{state.busy=false;if(cloudUser?.id===uid)livePickupPaintDefaultSharing()}
}
async function livePickupStartSharingPreference(anchor=null){
 const choice=livePickupSharingChoice();
 if(choice!==null)return choice;
 // A first-use confirmation distinguishes location permission from sharing with sellers.
 const uid=cloudUser?.id,epoch=cloudAuthGeneration;
 const on=await laukurConfirm('Brauciena laikā apstiprinātie pārdevēji var redzēt tavu GPS atrašanās vietu un atlikušo ceļu līdz savai pieturai no 30 min pirms plānotās ierašanās līdz 30 min pēc tās, kamēr KlauKur ir atvērts.\n\nKopīgot — kopīgot arī turpmāk. Bez kopīgošanas — doties ceļā bez kopīgošanas. Izvēli vari mainīt aktīvā braucienā vai profilā.',{anchor,title:'GPS kopīgošana braucienā',confirmLabel:'Kopīgot',cancelLabel:'Bez kopīgošanas'});
 if(cloudUser?.id!==uid||cloudAuthGeneration!==epoch)return false;
 livePickupRememberSharing(on);return on;
}
function livePickupSetDefaultSharing(on){
 if(!cloudUser)return;
 livePickupRememberSharing(!!on);
 const d=activeDrive;
 if(!on)livePickupStopAll(false);
 else if(d?.gps&&d.uid===cloudUser.id){d.sharePickup=true;d.shareExcluded.clear();livePickupLastSend=0;livePickupMessage='';livePickupSyncTrip();livePickupTick()}
 livePickupPaintStatus();cloudPaintOrders();
}
function livePickupViewVisible(view){return livePickupPrefRead(view+'-visible',livePickupPrefRead('visible','on'))!=='off'}
function livePickupSellerVisible(){return livePickupViewVisible('map')||livePickupViewVisible('queue')}
function livePickupSetVisibility(view,on){
 if(!['map','queue'].includes(view))return;livePickupPrefWrite(view+'-visible',on?'on':'off');livePickupLastPoll=0;
 if(!livePickupSellerVisible())livePickupRows=[];livePickupDraw();if(livePickupSellerVisible())livePickupPoll(true);
}
function livePickupSize(kind){const n=Number(livePickupPrefRead(kind+'-size','100'));return Number.isFinite(n)&&n>=80&&n<=150?n:100}
function livePickupSetSize(kind,value){
 if(!['car','text'].includes(kind))return;const n=Number(value);if(!Number.isFinite(n))return;
 livePickupPrefWrite(kind+'-size',Math.max(80,Math.min(150,Math.round(n/10)*10)));
 const label=$('livePickupSizeValue-'+kind);if(label)label.textContent=livePickupSize(kind)+'%';
 const preview=$('livePickupSizePreview');if(preview)preview.style.cssText=livePickupQueueStyle();
 if(kind==='car')livePickupDraw();else livePickupPaintQueue();
}
function livePickupSizeControl(kind,label){
 const size=livePickupSize(kind);return '<label class="map-settings-size" for="livePickupSize-'+kind+'"><span>'+label+' <b id="livePickupSizeValue-'+kind+'">'+size+'%</b></span><input id="livePickupSize-'+kind+'" type="range" min="80" max="150" step="10" value="'+size+'" oninput="livePickupSetSize(\''+kind+'\',this.value)"></label>';
}
function livePickupSellerSettings(){return cloudUser?'<div class="live-pickup-map-settings"><label class="map-settings-toggle"><input type="checkbox" '+(livePickupViewVisible('map')?'checked':'')+' onchange="livePickupSetVisibility(\'map\',this.checked)"><span>Rādīt pircēju auto kartē<small>Tikai pircēji, kas kopīgo GPS.</small></span></label><div class="live-pickup-queue-setting"><label class="map-settings-toggle"><input type="checkbox" '+(livePickupViewVisible('queue')?'checked':'')+' onchange="livePickupSetVisibility(\'queue\',this.checked)"><span>Rādīt pircēju ierašanās laikus</span></label>'+livePickupSizePreviewHTML()+'</div>'+livePickupSizeControl('car','Auto izmērs')+livePickupSizeControl('text','Teksta izmērs')+'</div>':''}
function livePickupSizePreviewHTML(){return '<div class="live-pickup-size-preview" id="livePickupSizePreview" aria-label="Auto un teksta izmēra paraugs" style="'+livePickupQueueStyle()+'"><div class="live-queue-row is-near" style="--live-car:#1376d2"><span class="live-queue-car">'+livePickupCarSVG()+'</span><span class="live-queue-label"><b>00:12:34</b></span></div></div>'}
function livePickupQueueStyle(){return '--live-queue-icon:'+Math.round(36*livePickupSize('car')/100)+'px;--live-queue-time:'+Math.round(13*livePickupSize('text')/100)+'px;--live-queue-detail:'+Math.round(10*livePickupSize('text')/100)+'px;--live-queue-max:'+Math.round(160*Math.max(livePickupSize('car'),livePickupSize('text'))/100)+'px'}
function livePickupSellerOrders(){return cloudUser?cloudOrders.filter(o=>o.seller_id===cloudUser.id&&o.status==='confirmed'&&Number.isFinite(Date.parse(o.pickup_eta))).sort((a,b)=>Date.parse(a.pickup_eta)-Date.parse(b.pickup_eta)):[]}
function livePickupColor(key){if(!livePickupColors.has(key))livePickupColors.set(key,livePickupPalette[livePickupColors.size%livePickupPalette.length]);return livePickupColors.get(key)}
function livePickupFresh(row){return row&&livePickupOwner===cloudUser?.id&&Date.now()-Date.parse(row.updated_at)<90000}
function livePickupCarSVG(){return '<svg viewBox="0 0 40 24" fill="none" aria-hidden="true"><path d="M2.5 13.2 5 10.5l4.8-.9 4.3-5.3h11.3l6.3 5.2 4.4 1.4 1.9 2.4v4.8h-4a5 5 0 0 0-9.6 0H15a5 5 0 0 0-9.6 0H2.5Z" fill="currentColor" stroke="var(--live-car-outline,#ffffff)" stroke-width="1.1" stroke-linejoin="round"/><path d="m11.9 9.6 3.3-4h5.1v4zm10 0v-4h3.1l4.9 4Z" fill="#ffffff" opacity=".8"/><path d="M22 11.6h2.7M34.3 12.5l2.2.7" stroke="#fff" stroke-width="1" stroke-linecap="round"/><circle cx="10.2" cy="18.2" r="3.6" fill="#29343b" stroke="#fff" stroke-width=".8"/><circle cx="29.2" cy="18.2" r="3.6" fill="#29343b" stroke="#fff" stroke-width=".8"/><circle cx="10.2" cy="18.2" r="1.25" fill="#dbe1e3"/><circle cx="29.2" cy="18.2" r="1.25" fill="#dbe1e3"/></svg>'}
// Both parties count down to the same stored pickup time, independently of GPS.
function pickupCountdownText(eta,now=Date.now()){
 const target=typeof eta==='number'?eta:Date.parse(eta);if(!Number.isFinite(target))return '';
 const delta=target-now,late=delta<0,seconds=late?Math.floor(-delta/1000):Math.ceil(delta/1000),days=Math.floor(seconds/86400),hours=Math.floor(seconds%86400/3600),minutes=Math.floor(seconds%3600/60),secs=seconds%60;
 return (late&&seconds>0?'+':'')+(days?days+' d ':'')+[hours,minutes,secs].map(n=>String(n).padStart(2,'0')).join(':');
}
function pickupCountdownHTML(eta){
 const target=Date.parse(eta);if(!Number.isFinite(target))return '';
 return '<span data-pickup-countdown="'+target+'" title="Laiks līdz saskaņotajai ierašanās reizei. + apzīmē kavējumu.">'+esc(pickupCountdownText(target))+'</span>';
}
function pickupOrderTimeHTML(o){
 if(!o.pickup_eta||!Number.isFinite(Date.parse(o.pickup_eta)))return '';
 if(o.status==='confirmed')return '<small>Laiks līdz ierašanās brīdim: '+pickupCountdownHTML(o.pickup_eta)+'</small>';
 return '<small>Plānotā ierašanās: '+esc(new Date(o.pickup_eta).toLocaleString('lv-LV',{timeZone:'Europe/Riga',dateStyle:'short',timeStyle:'short'}))+'</small>';
}
function pickupPaintCountdowns(){
 if(document.hidden)return;
 const now=Date.now();for(const el of document.querySelectorAll('[data-pickup-countdown]')){const text=pickupCountdownText(Number(el.dataset.pickupCountdown),now);if(el.textContent!==text)el.textContent=text}
}
function livePickupQueueHTML(){
 if(!livePickupViewVisible('queue'))return '';const seen=new Set(),rows=[],orders=livePickupSellerOrders();
 for(const o of orders){
  const key=o.buyer_id+'|'+Date.parse(o.pickup_eta);if(seen.has(key))continue;seen.add(key);
  const near=livePickupWindow(o),color=livePickupColor(o.buyer_id);
  rows.push('<div class="live-queue-row'+(near?' is-near':'')+'" style="--live-car:'+color+'"><span class="live-queue-car">'+livePickupCarSVG()+'</span><span class="live-queue-label"><b>'+pickupCountdownHTML(o.pickup_eta)+'</b><small>'+esc(o.buyer_name||'Pircējs')+'</small></span></div>');
 }
 return rows.join('');
}
function livePickupQueue(){const html=livePickupQueueHTML();return '<div class="live-pickup-queue" id="livePickupQueue" style="'+livePickupQueueStyle()+'" aria-label="Plānotā klientu ierašanās" '+(html?'':'hidden')+'>'+html+'</div>'}
function livePickupPaintQueue(){const host=$('livePickupQueue');if(!host)return;host.style.cssText=livePickupQueueStyle();const html=livePickupQueueHTML();if(host.innerHTML!==html)host.innerHTML=html;host.hidden=!html}
async function livePickupPoll(force=false){
 livePickupPaintQueue();if(!cloudUser||!cloudClient||document.hidden||page!==0||!livePickupSellerVisible()||livePickupPollBusy)return;
 const uid=cloudUser.id,now=Date.now();if(!force&&now-livePickupLastPoll<9500)return;
 const orders=livePickupSellerOrders().filter(o=>!o.is_demo&&livePickupWindow(o));livePickupLastPoll=now;
 if(!orders.length){livePickupRows=[];livePickupDraw();return}
 livePickupPollBusy=true;try{
 const {data,error}=await cloudClient.from(livePickupTable).select('reservation_id,latitude,longitude,heading,route_line,updated_at').in('reservation_id',orders.map(o=>o.id));
 if(uid!==cloudUser?.id||document.hidden||!livePickupSellerVisible())return;
 if(error){livePickupRows=[];return}livePickupOwner=uid;livePickupRows=(data||[]).filter(r=>orders.some(o=>o.id===r.reservation_id));
 }catch(e){livePickupRows=[]}finally{livePickupPollBusy=false;livePickupDraw()}
}
function livePickupDraw(){
 livePickupPaintQueue();if(!livePickupLayer||!activeMap)return;livePickupLayer.clearLayers();
 if(activeMapMode!==0||page!==0||!cloudUser||livePickupOwner!==cloudUser.id||!livePickupViewVisible('map')||document.hidden)return;
 const seen=new Set();for(const r of [...livePickupRows].sort((a,b)=>Date.parse(cloudOrderById(a.reservation_id)?.pickup_eta)-Date.parse(cloudOrderById(b.reservation_id)?.pickup_eta))){
 const o=cloudOrderById(r.reservation_id);if(!o||o.seller_id!==cloudUser.id||o.status!=='confirmed'||!livePickupWindow(o)||!livePickupFresh(r))continue;
 const point=[Number(r.latitude),Number(r.longitude)];if(!livePickupPoint(point)||seen.has(o.buyer_id))continue;seen.add(o.buyer_id);
 const color=livePickupColor(o.buyer_id),line=Array.isArray(r.route_line)?r.route_line.filter(livePickupPoint).slice(0,500):[];
 if(line.length>1){L.polyline(line,{color:'#fff',weight:8,opacity:.85,interactive:false}).addTo(livePickupLayer);L.polyline(line,{color,weight:5,opacity:.95,interactive:false}).addTo(livePickupLayer)}
 const heading=r.heading==null?null:Number(r.heading),arrow=Number.isFinite(heading)?'<span class="live-pickup-direction" style="transform:rotate('+heading+'deg)">▲</span>':'';
 const dimension=Math.round(36*livePickupSize('car')/100);
 const icon=L.divIcon({className:'live-pickup-car-icon',html:'<div class="live-pickup-car" style="--live-car:'+color+';--live-map-icon:'+dimension+'px">'+arrow+livePickupCarSVG()+'</div>',iconSize:[dimension,dimension],iconAnchor:[dimension/2,dimension/2]});
 const label=String(o.buyer_name||'Pircējs');L.marker(point,{icon,title:label,zIndexOffset:2000}).addTo(livePickupLayer).bindPopup('<b>'+esc(label)+'</b><br>'+esc(o.product_name)+(line.length>1?'<br>Atlikušais plānotais maršruts':'<br>GPS atrašanās vieta'));
 }
}
setInterval(()=>{livePickupTick();livePickupPoll()},12000);
setInterval(pickupPaintCountdowns,1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){livePickupGeneration++;livePickupDelete([...livePickupConsent.keys()]);livePickupRows=[];livePickupDraw()}else{livePickupLastSend=0;livePickupTick();livePickupPoll(true)}});
window.addEventListener('pagehide',()=>livePickupStopAll(false));

const buyerPurchaseDetailsOpen=new Set(),buyerPurchaseGroupOpen=new Set();
let buyerPurchaseTripOpen=false;
function buyerPurchaseReset(){buyerPurchaseDetailsOpen.clear();buyerPurchaseGroupOpen.clear();buyerPurchaseTripOpen=false}
function buyerPurchaseToggle(button){
 const id=button.dataset.id,details=$(button.getAttribute('aria-controls'));if(!details)return;
 const open=button.getAttribute('aria-expanded')!=='true';if(open)buyerPurchaseDetailsOpen.add(id);else buyerPurchaseDetailsOpen.delete(id);
 button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Aizvērt darījuma informāciju':'Vairāk darbību un informācijas');details.hidden=!open;
}
function buyerPaymentShort(p){
 if(!p)return '';
 return ({created:'Gaida autorizāciju',requires_action:'Jāapstiprina karte',processing:'Maksājums apstrādē',authorized:'Summa rezervēta',captured:'Samaksāts',cancelled:'Summa atbrīvota',failed:'Maksājums neizdevās',expired:'Autorizācija beigusies',refunded:'Atmaksāts'})[p.status]||'Testa maksājums';
}
function buyerPurchasePrimary(o,p){
 const id=esc(o.id),active=['confirmed','pending'].includes(o.status),st=stripeAuthorizationActions.get(o.id),busy=st?.busy?'disabled':'';
 const btn=(label,action,attrs='')=>'<button type="button" class="buyer-purchase-primary" data-id="'+id+'" '+attrs+' onclick="'+action+'" '+busy+'>'+label+'</button>';
 const msg=st?.message&&(active||p?.status==='captured'&&p.transfer_status!=='transferred')&&!(p?.status==='authorized'&&!p.receipt_requested_at&&st.message.includes('Gaidām parakstītu'))?'<small class="buyer-purchase-message" role="status">'+esc(st.message)+'</small>':'';
 let h='';
 if(stripeSandboxAllowed&&o.buyer_id===cloudUser?.id){
  if(!p&&o.status==='pending'&&cloudPaymentTestReady){
   const state=stripePaymentChecks.get(o.id),amount=Number(o.quantity)*Number(o.price_cents),prepare=(a)=>btn('Rezervēt testa summu · '+esc(cloudAdminMoney(a)),"stripePaymentAction(this.dataset.id,'prepare',Number(this.dataset.amount))",'data-amount="'+Number(a)+'" '+(a<50?'disabled':''));
   if(o.is_demo)h=amount<50?'<small class="buyer-purchase-message">Testa minimums ir 0,50 €.</small>':prepare(amount);
   else if(state?.ready)h=prepare(state.amountCents)+'<small class="buyer-purchase-message">'+esc(String(state.card?.brand||'Karte').toUpperCase()+' •••• '+(state.card?.last4||''))+'</small>';
   else if(state?.error)h='<small class="buyer-purchase-message" role="status">'+esc(state.error)+'</small>'+btn('Pārbaudīt vēlreiz','stripeCheckPayment(this.dataset.id)');
   else if(!state?.unavailable)h='<small class="buyer-purchase-message" role="status">Pārbauda testa maksājumu…</small>';
  }
  if(p?.status==='authorized'&&o.status==='confirmed'&&!p.release_requested_at&&!paymentCorrectionBlocked(p))h=btn(p.receipt_requested_at?'Turpināt testa maksājumu':'Atzīmēt saņemtu · tests',p.receipt_requested_at||o.is_demo?'stripeFinishPayment(this.dataset.id,Number(this.dataset.amount))':'laukurReceiptOpen(this.dataset.id)','data-amount="'+paymentFinalAmount(p)+'"');
  if(p&&o.status==='pending'&&!p.release_requested_at&&!p.receipt_requested_at&&['created','requires_action','failed'].includes(p.status))h=btn('Turpināt testa autorizāciju',"stripePaymentAction(this.dataset.id,'prepare',Number(this.dataset.amount))",'data-amount="'+Number(p.amount_cents)+'"');
  if(p?.status==='captured'&&o.status==='received'&&p.transfer_status!=='review'&&p.transfer_status!=='transferred')h=btn('Pabeigt testa darījumu','stripeFinishPayment(this.dataset.id,Number(this.dataset.amount))','data-amount="'+paymentFinalAmount(p)+'"');
 }
 if(!p&&o.status==='confirmed'&&cloudPaymentTestReady)h=btn('Atzīmēt saņemtu','laukurReceiptOpen(this.dataset.id)');
 if(active&&!cloudPaymentTestReady&&!p)h='<small class="buyer-purchase-message" role="status">Pārbauda maksājumu…</small>';
 if(p&&paymentCorrectionBlocked(p)&&o.status==='confirmed')h='<small class="buyer-purchase-message">Gaida korekcijas saskaņošanu. Atver papildu darbības.</small>';
 if(o.status==='received'&&!h)h=cloudReviewAction(o,false);
 return msg+h;
}
function cloudBuyerOrderCard(o){
 const id=esc(o.id),p=cloudPaymentTests.get(o.id),active=['pending','confirmed'].includes(o.status),open=buyerPurchaseDetailsOpen.has(o.id),canClose=!p||['cancelled','expired','refunded'].includes(p.status);
 const amount=p?paymentFinalAmount(p):Number(o.quantity)*Number(o.price_cents);
 const status=cloudStatusLabels[o.status]||o.status,kind=o.status==='pending'?'waiting':o.status==='confirmed'||o.status==='received'?'approved':'closed';
 const paymentStatus=buyerPaymentShort(p),correction=p&&correctionStatusText(p),report=cloudProblemReports.get(o.id);
 let h='<div class="reservation-product buyer-purchase-card" id="problem-order-'+id+'"><div class="buyer-purchase-top"><div class="buyer-purchase-name"><span class="buyer-purchase-icon" aria-hidden="true">'+esc(o.icon||'🧺')+'</span><div><b>'+esc(o.product_name)+'</b><small>'+esc(o.quantity)+' '+esc(o.unit)+(o.is_demo?' · Demo':'')+'</small></div></div><span class="reservation-status buyer-inline-status '+kind+(o.status==='pending'?' trip-status-pulse':'')+'">'+esc(status)+'</span><strong class="buyer-purchase-price">'+esc(cloudAdminMoney(amount))+'</strong></div><div class="buyer-purchase-status-row"><div class="buyer-purchase-statuses">'+(paymentStatus?'<span class="buyer-pay-state">'+esc(paymentStatus)+'</span>':'')+(o.status==='confirmed'&&Number.isFinite(Date.parse(o.pickup_eta))?'<span class="buyer-pay-state">Ierašanās: '+pickupCountdownHTML(o.pickup_eta)+'</span>':'')+(correction?'<span class="buyer-pay-state">'+esc(correction)+'</span>':'')+(report?'<span class="buyer-pay-state">Problēma: '+esc(cloudProblemLabels[report.status]||report.status)+'</span>':'')+'</div><button type="button" class="buyer-purchase-more" data-id="'+id+'" aria-controls="buyer-purchase-details-'+id+'" aria-expanded="'+open+'" aria-label="'+(open?'Aizvērt darījuma informāciju':'Vairāk darbību un informācijas')+'" title="Vairāk" onclick="buyerPurchaseToggle(this)"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button></div>';
 h+=transactionNumberHTML(o.transaction_number);
 const primary=buyerPurchasePrimary(o,p);
 if(primary)h+='<div class="buyer-purchase-next">'+primary+'</div>';
 h+='<div id="buyer-purchase-details-'+id+'" class="buyer-purchase-details" '+(open?'':'hidden')+'>';
 if(o.is_demo)h+='<p class="test-offer-note">Izdomāts piedāvājums. Saņemšanas vieta ir ilustratīva.</p>';
 h+=cloudCancellationDetails(o)+(o.status==='confirmed'?'':pickupOrderTimeHTML(o))+(p?cloudPaymentTestHTML(o,false):'');
 if(!p&&o.status==='pending'&&stripePaymentChecks.get(o.id)?.ready&&!o.is_demo)h+='<button type="button" class="buyer-purchase-menu-action" data-id="'+id+'" onclick="stripeCheckPayment(this.dataset.id)">Pārbaudīt karti vēlreiz</button>';
 h+='<div class="buyer-purchase-menu"><button type="button" class="buyer-purchase-menu-action" data-id="'+id+'" onclick="cloudChatReservation(this.dataset.id)">💬 Rakstīt pārdevējam</button>';
 if(o.status==='confirmed'&&!o.is_demo&&o.latitude!=null&&o.longitude!=null)h+='<button type="button" id="arrival-'+id+'" class="buyer-purchase-menu-action" data-id="'+id+'" onclick="laukurReceiptToggleArrival(this.dataset.id)" '+(pickupArrivalSent.has(o.id)?'disabled':'')+'>'+(pickupArrivalSent.has(o.id)?'Pārdevējam paziņots':pickupWatchId===o.id?'Pārtraukt tuvošanās paziņošanu':'Paziņot par tuvošanos · 300 m')+'</button>';
 h+=livePickupShareHTML(o);
 if(active&&canClose&&cloudPaymentTestReady)h+='<button type="button" class="buyer-purchase-menu-action purchase-cancel-action" data-id="'+id+'" onclick="cloudOpenCancel(this.dataset.id)">Atcelt rezervāciju</button>';
 if(p&&stripeSandboxAllowed&&!p.receipt_requested_at&&!['captured','cancelled','expired','refunded'].includes(p.status))h+='<button type="button" class="buyer-purchase-menu-action purchase-cancel-action" data-id="'+id+'" onclick="stripePaymentAction(this.dataset.id,\'release\',0)" '+(stripeAuthorizationActions.get(o.id)?.busy?'disabled':'')+'>Atbrīvot testa summu</button>';
 if(o.status==='received'&&o.buyer_id===cloudUser?.id){
  if(!cloudProblemReady)h+='<button type="button" class="buyer-purchase-menu-action" onclick="cloudLoadProblemReports()">Ielādēt problēmu pieteikumus</button>';
  else if(!report)h+='<button type="button" class="buyer-purchase-menu-action" data-id="'+id+'" onclick="cloudOpenProblem(this.dataset.id)">Ziņot par problēmu</button>';
 }
 h+='</div>'+correctionHelp(o,p,false)+cloudProblemSummary(o)+'</div></div>';
 return h;
}
function buyerPurchaseTripToggle(el){if(!el.isConnected)return;buyerPurchaseTripOpen=el.open;const host=el.querySelector('[data-purchase-trip]');if(!host)return;if(el.open){if(!host.childNodes.length)host.innerHTML=cloudTripView()}else host.replaceChildren()}
function buyerPurchaseTripHTML(){if(!cloudTrip.size){buyerPurchaseTripOpen=false;return ''}return '<details class="seller-history-fold buyer-purchase-trip" '+(buyerPurchaseTripOpen?'open':'')+' ontoggle="buyerPurchaseTripToggle(this)"><summary><span>Maršruta plāns</span><span class="sell-count">'+cloudTrip.size+'</span></summary><div data-purchase-trip>'+(buyerPurchaseTripOpen?cloudTripView():'')+'</div></details>'}

function cloudOrderCard(o,seller){
 if(!seller)return cloudBuyerOrderCard(o);
 const id=esc(o.id),p=cloudBookedProduct(o),isPending=o.status==='pending',isConfirmed=o.status==='confirmed',payment=cloudPaymentTests.get(o.id),pickupBeyondAuthorization=!!(payment?.capture_before&&o.pickup_eta&&Date.parse(o.pickup_eta)>=Date.parse(payment.capture_before)),approvalDeadline=cloudApprovalDeadline(o,payment),canApprove=cloudSellerCanApprove(o,payment),canClose=!payment||['cancelled','expired','refunded'].includes(payment.status),canReceive=!payment;
 let h='<div class="reservation-product"'+(seller?' id="seller-refund-order-'+id+'"':' id="problem-order-'+id+'"')+'><b>'+esc(o.icon)+' '+esc(o.product_name)+'</b>'+(o.is_demo?'<small class="test-offer-label">TESTA PIEDĀVĀJUMS</small><p class="test-offer-note">Izdomāts piedāvājums. Saņemšanas vieta ir ilustratīva.</p>':'') +transactionNumberHTML(o.transaction_number)+'<p>'+esc(o.quantity)+' '+esc(o.unit)+' · €'+(['captured','refunded'].includes(payment?.status)?paymentFinalAmount(payment)/100:Number(o.quantity)*o.price_cents/100).toFixed(2)+'</p><span class="reservation-status '+(isPending?'waiting':isConfirmed||o.status==='received'?'approved':'closed')+'">'+esc(cloudStatusLabels[o.status]||o.status)+'</span>'+cloudCancellationDetails(o)+cloudOrderProgress(o.status)+cloudPaymentTestHTML(o)+(!seller?stripePaymentCheckHTML(o):'')+(seller&&!isPending&&o.updated_at?'<small>Atjaunots: '+esc(new Date(o.updated_at).toLocaleString('lv-LV',{timeZone:'Europe/Riga',dateStyle:'short',timeStyle:'short'}))+'</small>':'')+pickupOrderTimeHTML(o)+'<div class="reservation-product-actions">';
 if(isPending&&seller){if(pickupBeyondAuthorization)h+='<small>Saņemšanas laiks pārsniedz maksājuma autorizācijas termiņu. Atceliet rezervāciju un izveidojiet jaunu ar agrāku saņemšanas laiku.</small>';if(canApprove)h+='<div class="approval-action"><button data-approval-confirm onclick="cloudChangeStatus(\''+id+'\',\'confirmed\')">Apstiprināt</button>'+approvalCountdownHTML(approvalDeadline)+'</div>';else if(approvalDeadline!==null)h+=approvalCountdownHTML(approvalDeadline);if(canClose)h+='<button onclick="cloudChangeStatus(\''+id+'\',\'rejected\')">Noraidīt</button>';}
 if(canClose&&(isConfirmed||isPending&&!seller))h+='<button class="reservation-cancel" type="button" data-id="'+id+'" onclick="cloudOpenCancel(this.dataset.id)">Atcelt rezervāciju</button>';
 if(canReceive&&isConfirmed&&!seller)h+='<button data-id="'+id+'" onclick="laukurReceiptOpen(this.dataset.id)">Atzīmēt saņemtu</button>';
 if(isConfirmed&&seller)h+='<button class="edit-repeat" data-id="'+id+'" onclick="laukurReceiptOpen(this.dataset.id,true)">Saņemšanas kods</button>';
 if(isConfirmed&&!seller&&!o.is_demo&&o.latitude!=null&&o.longitude!=null)h+='<button id="arrival-'+id+'" class="edit-repeat" data-id="'+id+'" onclick="laukurReceiptToggleArrival(this.dataset.id)" '+(pickupArrivalSent.has(o.id)?'disabled':'')+'>'+(pickupArrivalSent.has(o.id)?'Pārdevējam paziņots':pickupWatchId===o.id?'Pārtraukt tuvošanās paziņošanu':'Paziņot par tuvošanos · 300 m')+'</button>';
 if(!seller)h+=livePickupShareHTML(o);
 h+=cloudReviewAction(o,seller);
 h+='<button type="button" data-id="'+id+'" onclick="cloudChatReservation(this.dataset.id)">💬 '+(seller?'Rakstīt pircējam':'Rakstīt pārdevējam')+'</button>';
 if(!seller&&o.status==='received'&&o.buyer_id===cloudUser?.id){
  if(!cloudProblemReady)h+='<button type="button" class="problem-report-button" onclick="cloudLoadProblemReports()">Ielādēt problēmu pieteikumus</button>';
  else if(!cloudProblemReports.has(o.id))h+='<button type="button" class="problem-report-button" data-id="'+id+'" onclick="cloudOpenProblem(this.dataset.id)">Ziņot par problēmu</button>';
 }
 return h+'</div>'+correctionHelp(o,payment,seller)+(!seller&&o.buyer_id===cloudUser?.id?cloudProblemSummary(o):seller&&o.seller_id===cloudUser?.id?cloudSellerRefundDetail(o):'')+'</div>';
}
function cloudProblemSummary(o){
 const r=cloudProblemReports.get(o.id);if(!r)return '';
 return '<div class="problem-summary"><b>Problēmas pieteikums · '+esc(cloudProblemLabels[r.status]||r.status)+'</b><p>'+esc(r.description)+'</p>'+(r.resolution_note?'<p><b>KlauKur atbilde:</b> '+esc(r.resolution_note)+'</p>':'<p>Pieteikums iesniegts KlauKur administratoram. Atmaksa nav automātiska.</p>')+'</div>';
}
async function cloudLoadProblemReports(){
 if(!cloudUser||!cloudClient||cloudProblemLoading)return;
 const uid=cloudUser.id,v=cloudProblemVersion,still=()=>cloudUser?.id===uid&&v===cloudProblemVersion;cloudProblemLoading=true;
 try{
  let rows=[];
  for(let off=0;;off+=200){
   const {data,error}=await cloudClient.from('reservation_problem_reports').select('id,reservation_id,description,contact_attempted,status,resolution_note,created_at,updated_at,resolved_at').order('created_at',{ascending:false}).order('id').range(off,off+199);
   if(!still())return;if(error)throw error;rows.push(...(data||[]));if(!data||data.length<200)break;
  }
  const next=new Map(rows.map(r=>[r.reservation_id,r]));
  const changed=!cloudProblemReady||JSON.stringify([...next])!==JSON.stringify([...cloudProblemReports]);cloudProblemReady=true;cloudProblemReports=next;
  if(changed)cloudPaintOrders();
 }catch(e){if(still())console.warn('KlauKur: neizdevās ielādēt problēmu pieteikumus',e?.code||'')}
 finally{if(still())cloudProblemLoading=false}
}
function cloudOpenProblem(id){
 const o=cloudOrderById(id);if(!cloudUser||!o||o.buyer_id!==cloudUser.id||o.status!=='received'||cloudProblemReports.has(id)||cloudProblemSubmitting)return;
 cloudProblemTarget={id,user:cloudUser.id};const dlg=$('cloudProblemDialog');
 dlg.innerHTML='<form class="cloud-cancel-form" onsubmit="cloudSubmitProblem(event)"><h3>Ziņot par problēmu</h3><div class="cloud-cancel-product"><b>'+esc(o.icon)+' '+esc(o.product_name)+'</b><small>'+esc(o.seller_name||'Pārdevējs')+'</small></div>'+transactionNumberHTML(o.transaction_number)+'<p class="profile-note"><span aria-hidden="true" class="laukur-tip-mark">✦</span> Ja iespējams, vispirms pārrunā problēmu ar pārdevēju.</p><p>Pieteikumu izskatīs KlauKur administrators; tas nenozīmē automātisku atmaksu.</p><button type="button" class="reservation-cancel" data-id="'+esc(id)+'" onclick="cloudCloseProblem();cloudChatReservation(this.dataset.id)">Rakstīt pārdevējam</button><label for="cloudProblemDescription">Kas notika?</label><textarea id="cloudProblemDescription" required minlength="10" maxlength="1200" rows="4" placeholder="Apraksti problēmu"></textarea><label class="problem-contact"><input type="checkbox" id="cloudProblemContact">Jau mēģināju sazināties ar pārdevēju</label><p id="cloudProblemFeedback" role="status"></p><div class="cloud-cancel-actions"><button type="button" class="reservation-cancel" onclick="cloudCloseProblem()">Aizvērt</button><button type="submit" id="cloudProblemSend">Iesniegt pieteikumu</button></div></form>';
 if(!dlg.open)laukurShowModal(dlg);
}
function cloudCloseProblem(){cloudProblemTarget=null;const dlg=$('cloudProblemDialog');if(dlg?.open)dlg.close()}
async function cloudSubmitProblem(e){
 e.preventDefault();const target=cloudProblemTarget,desc=String($('cloudProblemDescription')?.value||'').trim(),o=target&&cloudOrderById(target.id);
 if(cloudProblemSubmitting||!target||target.user!==cloudUser?.id||!o||o.buyer_id!==target.user||o.status!=='received')return;
 const feedback=$('cloudProblemFeedback'),button=$('cloudProblemSend'),v=cloudProblemVersion,still=()=>cloudUser?.id===target.user&&v===cloudProblemVersion;
 if(desc.length<10||desc.length>1200){feedback.textContent='Apraksti problēmu vismaz 10 rakstzīmēs.';return}
 cloudProblemSubmitting=true;button.disabled=true;feedback.textContent='Nosūta…';
 try{
  const {error}=await cloudClient.from('reservation_problem_reports').insert({reservation_id:target.id,description:desc,contact_attempted:!!$('cloudProblemContact')?.checked});
  if(!still())return;if(error&&error.code!=='23505')throw error;
  cloudCloseProblem();cloudProblemVersion++;cloudProblemLoading=false;cloudProblemSubmitting=false;cloudProblemReady=false;cloudPaintOrders();await cloudLoadProblemReports();
 }catch(err){if(still())feedback.textContent='Neizdevās iesniegt pieteikumu. Mēģini vēlreiz.'}
 finally{if(still()){cloudProblemSubmitting=false;button.disabled=false}}
}
function cloudCancellationDetails(o){
 if(o.status!=='cancelled')return '';
 const who=o.cancelled_by==='seller'?'Atcēla pārdevējs':o.cancelled_by==='buyer'?'Atcēla pircējs':o.cancelled_by==='system'?'Atcelta automātiski':'Rezervācija atcelta';
 return '<small class="cloud-cancel-detail">'+esc(who)+'</small>'+(o.cancellation_reason?'<small class="cloud-cancel-detail">Iemesls: '+esc(o.cancellation_reason)+'</small>':'');
}
function cloudCanCancel(o){
 return !!cloudUser&&!!o&&((o.status==='confirmed'&&[o.buyer_id,o.seller_id].includes(cloudUser.id))||(o.status==='pending'&&o.buyer_id===cloudUser.id));
}
function cloudOpenCancel(id){
 const o=cloudOrderById(id);if(cloudOrderAction||!cloudCanCancel(o))return;
 cloudCancelTarget={id:o.id,status:o.status,user:cloudUser.id};const dlg=$('cloudCancelDialog');
 dlg.innerHTML='<form class="cloud-cancel-form" onsubmit="cloudSubmitCancel(event)"><h3 id="cloudCancelTitle">Atcelt rezervāciju?</h3><div class="cloud-cancel-product"><b>'+esc(o.icon)+' '+esc(o.product_name)+'</b><small>'+esc(o.quantity)+' '+esc(o.unit)+' · €'+(Number(o.quantity)*o.price_cents/100).toFixed(2)+'</small></div><p>'+(o.status==='confirmed'?'Rezervācija tiks atcelta, daudzums atgriezīsies produkta atlikumā un otra puse saņems paziņojumu.':'Pieprasījums tiks atcelts, un pārdevējs saņems paziņojumu.')+'</p><label for="cloudCancelReason">Atcelšanas iemesls (pēc izvēles)</label><textarea id="cloudCancelReason" maxlength="200" rows="3" placeholder="Piemēram, mainījās plāni"></textarea><div class="cloud-cancel-actions"><button type="button" class="reservation-cancel" onclick="cloudCloseCancel()">Paturēt rezervāciju</button><button type="submit" class="cloud-cancel-confirm">Atcelt rezervāciju</button></div></form>';
 if(!dlg.open)laukurShowModal(dlg);
}
function cloudCloseCancel(){cloudCancelTarget=null;const dlg=$('cloudCancelDialog');if(dlg?.open)dlg.close()}
function cloudSubmitCancel(e){
 e.preventDefault();const target=cloudCancelTarget,reason=String($('cloudCancelReason')?.value||'').trim().slice(0,200),o=target&&cloudOrderById(target.id);
 if(!target||target.user!==cloudUser?.id||!cloudCanCancel(o)||target.status!==o.status){cloudCloseCancel();laukurAlert('Rezervācijas statuss mainījies. Atjauno sarakstu.');cloudLoadReservations();return}
 cloudCloseCancel();cloudChangeStatus(target.id,'cancelled',reason,target.status);
}
async function cloudChangeStatus(id,status,reason=null,expectedStatus=null,pickupVerified=false){
 if(status==='received'&&!pickupVerified){laukurReceiptOpen(id);return}
 if(!cloudUser){guestLoginPrompt('Lai apstrādātu rezervāciju, pieraksties savā KlauKur kontā.');return}if(cloudOrderAction||!connectionWriteAllowed())return;
 const old=cloudOrderById(id);if(!old)return;
 if(status==='confirmed'&&!cloudSellerCanApprove(old)){cloudPaintOrders();return}
 if(status==='cancelled'){if(!cloudCanCancel(old)||expectedStatus!==old.status)return}
 const user=cloudUser.id,epoch=cloudAuthGeneration,anchor=laukurPromptAnchor();
 if(status!=='cancelled'&&!(status==='received'&&pickupVerified)&&!(status==='confirmed'&&old.status==='pending'&&old.seller_id===cloudUser.id)&&!await laukurConfirm(status==='received'?'Vai produkts tiešām ir saņemts? Rezervācija tiks saglabāta vēsturē.':'Mainīt rezervāciju uz “'+cloudStatusLabels[status]+'”?',{title:'Rezervācijas statuss',anchor}))return;
 if(cloudUser?.id!==user||cloudAuthGeneration!==epoch||cloudOrderAction||cloudOrderById(id)?.status!==old.status||!connectionWriteAllowed())return;
 cloudOrderAction=true;
 try{
  const payload=status==='cancelled'?{status,cancellation_reason:reason||null}:{status};
  const {data,error}=await cloudClient.from('reservations').update(payload).eq('id',id).eq('status',old.status).select(CLOUD_ORDER_COLS).maybeSingle();
  if(error)throw error;if(!data)throw Error('changed');
  if(cloudUser?.id!==user||cloudAuthGeneration!==epoch)return;
  cloudOrdersEpoch++;cloudOrdersBusy=false;cloudOrders=cloudOrders.map(o=>o.id===id?data:o);cloudPruneTrip();if(status==='received'){buyerPurchaseGroupOpen.add('unrated');if(!cloudReviewReady)buyerPurchaseGroupOpen.add('history')}cloudPaintOrders();if(page===0||page===1)cloudRefreshSelection();cloudLoadReservations();cloudLoadProducts();cloudLoadMarket();if(status==='received'&&data.buyer_id===user)cloudOpenReview(id);
 }catch(e){if(cloudUser?.id===user&&cloudAuthGeneration===epoch){connectionRequireSync(connectionTransportError(e));diagnosticLog('reservation','status',diagnosticCode(e));laukurAlert(e?.message?.includes('pickup exceeds payment authorization')?'Saņemšanas laiks pārsniedz maksājuma autorizācijas termiņu.':e?.message?.includes('product unavailable')?'Nepietiek pieejamā daudzuma vai produkts vairs nav aktīvs.':'Statusu neizdevās mainīt. Atjauno rezervācijas.',{anchor});cloudLoadReservations()}}
 finally{if(cloudUser?.id===user&&cloudAuthGeneration===epoch){cloudOrderAction=false;if(page===0||page===1)cloudRefreshSelection()}}
}
function cloudNoticeRows(){return cloudOrders.filter(o=>o.seller_id===cloudUser?.id&&(['pending','received'].includes(o.status)||o.status==='cancelled'&&o.cancelled_by!=='seller')||o.buyer_id===cloudUser?.id&&(['confirmed','rejected'].includes(o.status)||o.status==='cancelled'&&['seller','system'].includes(o.cancelled_by)))}
function cloudNoticeText(o){
 if(o.status==='cancelled'&&o.cancelled_by==='system')return 'Rezervācija atcelta automātiski';
 if(o.status==='cancelled')return (o.cancelled_by==='seller'?'Pārdevējs '+o.seller_name:'Pircējs '+o.buyer_name)+' atcēla rezervāciju';
 return o.seller_id===cloudUser.id?(o.status==='pending'?'Jauns pieprasījums no '+o.buyer_name:cloudStatusLabels[o.status]+' · '+o.buyer_name):cloudStatusLabels[o.status]+' · '+o.seller_name;
}
function cloudOpenOrderNotice(id){const o=cloudOrderById(id);if(!o||!cloudUser)return;const seller=o.seller_id===cloudUser.id;if(seller&&o.status!=='pending')cloudSellerHistoryOpen=true;if(!seller){buyerPurchaseDetailsOpen.add(id);buyerPurchaseOpenOrder(o)}closeInbox();go(seller?3:2,seller?'requests':'');if(!seller){cloudPaintOrders();requestAnimationFrame(()=>$('problem-order-'+id)?.scrollIntoView({block:'center',behavior:'smooth'}))}}
function cloudNoticeCount(){return cloudNoticeReadReady?cloudNoticeRows().filter(o=>!cloudSeenNotices.has(cloudNoticeKey(o))&&!inboxDismissed.has('reservation:'+cloudNoticeKey(o))).length:0}
function cloudProblemNoticeStorage(){return 'laukur-problem-notice-pending-v1:'+cloudUser?.id}
function resetCloudProblemNotices(){
 cloudProblemNoticeVersion++;cloudProblemNotices=[];cloudProblemNoticeLoading=false;cloudProblemNoticeSyncing=false;cloudProblemNoticeSeen.clear();cloudProblemNoticePending.clear();
 if(cloudUser)try{const ids=JSON.parse(localStorage.getItem(cloudProblemNoticeStorage())||'[]');if(Array.isArray(ids))for(const id of ids)if(typeof id==='string'&&/^[0-9a-f-]{36}$/i.test(id)){cloudProblemNoticeSeen.add(id);cloudProblemNoticePending.add(id)}}catch(e){}
}
function cloudProblemNoticeStore(){if(!cloudUser)return;try{const key=cloudProblemNoticeStorage();if(cloudProblemNoticePending.size)localStorage.setItem(key,JSON.stringify([...cloudProblemNoticePending]));else localStorage.removeItem(key)}catch(e){}}
function cloudProblemNoticeCount(){return cloudProblemNotices.filter(n=>!n.read_at&&!cloudProblemNoticeSeen.has(n.id)&&!inboxDismissed.has('problem:'+n.id)).length}
async function cloudSyncProblemNoticeReads(){
 if(!cloudUser||!cloudClient||cloudProblemNoticeSyncing||!cloudProblemNoticePending.size)return;
 const uid=cloudUser.id,v=cloudProblemNoticeVersion,still=()=>cloudUser?.id===uid&&v===cloudProblemNoticeVersion;cloudProblemNoticeSyncing=true;
 try{
  while(still()&&cloudProblemNoticePending.size){
   const ids=[...cloudProblemNoticePending].slice(0,100),now=new Date().toISOString();
   for(const table of ['problem_report_notices','seller_refund_notices','payment_correction_notices','pickup_arrival_notices','pickup_code_requests']){const {error}=await cloudClient.from(table).update({read_at:now}).in('id',ids).is('read_at',null);if(!still())return;if(error)throw error;}
   const set=new Set(ids);cloudProblemNotices=cloudProblemNotices.map(n=>set.has(n.id)?{...n,read_at:n.read_at||now}:n);
   for(const id of ids)cloudProblemNoticePending.delete(id);cloudProblemNoticeStore();
  }
 }catch(e){if(still())console.warn('KlauKur: problēmas paziņojuma lasīšanas statuss vēl nav sinhronizēts',e?.code||'')}
 finally{if(still())cloudProblemNoticeSyncing=false}
}
async function cloudLoadProblemNotices(){
 if(!cloudUser||!cloudClient||cloudProblemNoticeLoading)return;
 const uid=cloudUser.id,v=cloudProblemNoticeVersion,still=()=>cloudUser?.id===uid&&v===cloudProblemNoticeVersion;cloudProblemNoticeLoading=true;
 try{
  let rows=[];
  for(let off=0;;off+=200){
   const {data,error}=await cloudClient.from('problem_report_notices').select('id,report_id,reservation_id,status,status_changed,response_changed,created_at,read_at').order('created_at',{ascending:false}).order('id').range(off,off+199);
   if(!still())return;if(error)throw error;rows.push(...(data||[]));if(!data||data.length<200)break;
  }
  for(let off=0;;off+=200){const {data,error}=await cloudClient.from('seller_refund_notices').select('id,refund_id,reservation_id,kind,product_name,amount_cents,reversal_amount_cents,seller_reason,reversal_status,created_at,read_at').order('created_at',{ascending:false}).order('id').range(off,off+199);if(!still())return;if(error)throw error;rows.push(...(data||[]).map(n=>({...n,notice_source:'seller_refund'})));if(!data||data.length<200)break}
  for(let off=0;;off+=200){const {data,error}=await cloudClient.from('payment_correction_notices').select('id,reservation_id,kind,amount_cents,revision,created_at,read_at,reason,note').order('created_at',{ascending:false}).order('id').range(off,off+199);if(!still())return;if(error)throw error;rows.push(...(data||[]).map(n=>({...n,notice_source:'correction'})));if(!data||data.length<200)break}
  for(let off=0;;off+=200){const {data,error}=await cloudClient.from('pickup_arrival_notices').select('id,reservation_id,created_at,read_at').order('created_at',{ascending:false}).order('id').range(off,off+199);if(!still())return;if(error)throw error;for(const n of data||[]){rows.push({...n,notice_source:'arrival'});if(!n.read_at&&Date.now()-Date.parse(n.created_at)<120000)laukurReceiptOnce('arrival:'+n.id,'arrival')}if(!data||data.length<200)break}
  for(let off=0;;off+=200){const {data,error}=await cloudClient.from('pickup_code_requests').select('id,reservation_id,created_at,expires_at,read_at').order('created_at',{ascending:false}).order('id').range(off,off+199);if(!still())return;if(error)throw error;rows.push(...(data||[]).map(n=>({...n,notice_source:'pickup_code'})));if(!data||data.length<200)break}
  rows.sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||a.id.localeCompare(b.id));
  for(const n of rows)if(n.read_at){cloudProblemNoticeSeen.add(n.id);cloudProblemNoticePending.delete(n.id)}
  cloudProblemNoticeStore();
  const changed=JSON.stringify(rows)!==JSON.stringify(cloudProblemNotices);cloudProblemNotices=rows;
  if(changed)cloudPaintOrders();updateInboxBadges();pickupCodeOffer(rows);
 }catch(e){if(still())console.warn('KlauKur: problēmu paziņojumus neizdevās ielādēt',e?.code||'')}
 finally{if(still()){cloudProblemNoticeLoading=false;cloudSyncProblemNoticeReads()}}
}
function cloudSellerRefundText(n){
 return n.reversal_status==='reversed'?'Pārdevēja testa pārskaitījums '+cloudAdminMoney(n.reversal_amount_cents)+' atgriezts.':n.reversal_status==='retry'?'Pārdevēja testa pārskaitījuma '+cloudAdminMoney(n.reversal_amount_cents)+' atgriešana vēl jāpārbauda.':'Pārdevēja testa pārskaitījuma '+cloudAdminMoney(n.reversal_amount_cents)+' atgriešana tiek apstrādāta.';
}
function cloudSellerRefundDetail(o){
 const n=cloudProblemNotices.find(n=>n.notice_source==='seller_refund'&&n.reservation_id===o.id);if(!n)return '';
 return '<div class="problem-summary"><b>KlauKur lēmums: testa atmaksa pircējam · '+esc(cloudAdminMoney(n.amount_cents))+'</b><p><b>Pamatojums:</b> '+esc(n.seller_reason)+'</p><p>'+esc(cloudSellerRefundText(n))+'</p><small>Stripe testa vide. Ja nepiekrīti lēmumam, sazinies ar KlauKur administratoru.</small></div>';
}
function cloudProblemNoticeHTML(){
 const seller=cloudProblemNotices.filter(n=>n.notice_source==='seller_refund'),buyer=cloudProblemNotices.filter(n=>!n.notice_source);
 let html=seller.length?'<section class="cloud-watch-notice-section"><div class="cloud-watch-notice-heading"><h3>Atmaksu lēmumi</h3></div>'+seller.map(n=>'<button type="button" class="inbox-card notification-row" data-id="'+esc(n.reservation_id)+'" onclick="cloudOpenSellerRefundNotice(this.dataset.id)"><span class="inbox-avatar">⚠️</span><span><strong>KlauKur lēmums · '+esc(n.product_name)+'</strong><small>Pircējam atmaksāti '+esc(cloudAdminMoney(n.amount_cents))+' testa vidē.</small><small>Pamatojums: '+esc(n.seller_reason)+'</small><small>'+esc(cloudSellerRefundText(n))+'</small></span>'+noticeTime(n.created_at)+'</button>').join('')+'</section>':'';
 if(buyer.length)html+='<section class="cloud-watch-notice-section"><div class="cloud-watch-notice-heading"><h3>Problēmu pieteikumi</h3></div>'+buyer.map(n=>{
  const o=cloudOrderById(n.reservation_id),label=cloudProblemLabels[n.status]||n.status,description=n.status_changed?'Pieteikuma statuss: '+label:'Administrators atjaunoja atbildi.';
  return '<button type="button" class="inbox-card notification-row" data-id="'+esc(n.reservation_id)+'" onclick="cloudOpenProblemNotice(this.dataset.id)"><span class="inbox-avatar">💬</span><span><strong>'+esc(o?.product_name||'Problēmas pieteikums')+'</strong><small>'+esc(description)+(n.status_changed&&n.response_changed?' · Atjaunota atbilde':'')+'</small></span>'+noticeTime(n.created_at)+'</button>';
 }).join('')+'</section>';
 const corrections=cloudProblemNotices.filter(n=>n.notice_source==='correction');if(corrections.length)html+='<section class="cloud-watch-notice-section"><div class="cloud-watch-notice-heading"><h3>Darījumu korekcijas</h3></div>'+corrections.map(n=>'<button type="button" class="inbox-card notification-row" data-id="'+esc(n.reservation_id)+'" onclick="cloudOpenCorrectionNotice(this.dataset.id)"><span class="inbox-avatar">€</span><span><strong>'+esc(cloudOrderById(n.reservation_id)?.product_name||'Darījums')+'</strong><small>'+esc(({proposed:'Pircējs vēlas mainīt summu',approved:'Pārdevējs apstiprināja summu',rejected:'Pārdevējs noraidīja korekciju',withdrawn:'Pircējs atsauca korekciju'})[n.kind]||'Korekcija')+' · '+esc(cloudAdminMoney(n.amount_cents))+'</small>'+(n.reason?'<small>Iemesls: '+esc(correctionReasonText(n.reason,n.note))+'</small>':'')+'</span>'+noticeTime(n.created_at)+'</button>').join('')+'</section>';
 const arrivals=cloudProblemNotices.filter(n=>n.notice_source==='arrival');if(arrivals.length)html+='<section class="cloud-watch-notice-section"><div class="cloud-watch-notice-heading"><h3>Tuvošanās</h3></div>'+arrivals.map(n=>'<button type="button" class="inbox-card notification-row" data-id="'+esc(n.reservation_id)+'" onclick="cloudOpenOrderNotice(this.dataset.id)"><span class="inbox-avatar">🔔</span><span><strong>Pircējs tuvojas</strong><small>'+esc(cloudOrderById(n.reservation_id)?.buyer_name||'Pircējs')+' · aptuveni 300 m no saņemšanas vietas</small></span>'+noticeTime(n.created_at)+'</button>').join('')+'</section>';
 return html;
}
function cloudOpenCorrectionNotice(id){const o=cloudOrderById(id);if(!o||!cloudUser)return;const seller=o.seller_id===cloudUser.id;correctionHelpOpen.add(id);cloudOpenOrderNotice(id);requestAnimationFrame(()=>$( (seller?'seller-refund-order-':'problem-order-')+id)?.scrollIntoView({block:'center',behavior:'smooth'}))}
function cloudOpenSellerRefundNotice(id){
 if(!cloudUser)return;closeInbox();cloudSellerHistoryOpen=true;go(3,'requests');requestAnimationFrame(()=>{const card=$('seller-refund-order-'+id);if(card)card.scrollIntoView({block:'center',behavior:'smooth'})});
}
function cloudOpenProblemNotice(id){
 if(!cloudUser)return;closeInbox();const o=cloudOrderById(id);if(o)buyerPurchaseOpenOrder(o);else for(const key of ['planned','active','unrated','history'])buyerPurchaseGroupOpen.add(key);buyerPurchaseDetailsOpen.add(id);go(2);cloudPaintOrders();
 requestAnimationFrame(()=>{const card=$('problem-order-'+id);if(card)card.scrollIntoView({block:'center',behavior:'smooth'})});
}

function inboxRememberRead(key,value=null,authoritative=false){
 const time=value?Date.parse(value):Date.now();
 if(Number.isFinite(time)&&(authoritative||!inboxReadTimes.has(key)))inboxReadTimes.set(key,time);
}
function inboxReadTime(key,source=null,already=false){
 const parsed=source?Date.parse(source):NaN,local=inboxReadTimes.get(key);
 if(Number.isFinite(parsed))return Number.isFinite(local)?Math.min(local,parsed):parsed;
 if(Number.isFinite(local))return local;
 if(already){inboxRememberRead(key);return inboxReadTimes.get(key)}
 return null;
}
function inboxResetAccount(){
 closeInbox();inboxReadTimes.clear();inboxDismissed.clear();inboxGroupsOpen.clear();inboxNoticeGroups.clear();inboxModerationReading.clear();inboxReadFeedback='';inboxSwipeSuppress=false;
 inboxDismissReady=false;inboxDismissLoading=false;inboxDismissLoadedAt=0;inboxDismissError='';inboxDismissEpoch++;
 if($('inboxDialog'))$('inboxDialog').innerHTML='';
}
async function inboxLoadDismissed(force=false){
 if(!cloudUser||!cloudClient||inboxDismissLoading||(!force&&inboxDismissReady&&Date.now()-inboxDismissLoadedAt<30000))return;
 const uid=cloudUser.id,v=++inboxDismissEpoch,still=()=>cloudUser?.id===uid&&v===inboxDismissEpoch;inboxDismissLoading=true;
 try{
  const keys=[];for(let off=0;;off+=200){
   const {data,error}=await cloudClient.from('inbox_notice_dismissals').select('notice_key').eq('user_id',uid).order('notice_key').range(off,off+199);
   if(!still())return;if(error)throw error;
   for(const row of data||[])keys.push(row.notice_key);if(!data||data.length<200)break;
  }
  inboxDismissed.clear();for(const key of keys)inboxDismissed.add(key);inboxDismissReady=true;inboxDismissLoadedAt=Date.now();inboxDismissError='';
 }catch{if(still())inboxDismissError='Neizdevās ielādēt paziņojumu vēsturi. Mēģini vēlreiz.'}
 finally{if(still()){inboxDismissLoading=false;updateInboxBadges();if($('inboxDialog').open&&inboxView==='notices')inboxRenderNotices()}}
}
const INBOX_CATEGORIES=[['reservation','Rezervācijas'],['chat','Sarakste'],['watch','Jaunie piedāvājumi'],['arrival','Pircēju tuvošanās'],['pickup_code','Saņemšanas koda pieprasījumi'],['correction','Darījumu korekcijas'],['refund','Atmaksu lēmumi'],['problem','Problēmu pieteikumi'],['moderation','Administrācijas paziņojumi']];
function inboxNoticeRows(){
 const rows=[],put=(key,category,icon,title,body,ts,readAt,action,target,historical=false)=>{
  if(inboxDismissed.has(key))return;
  rows.push({key,category,icon,title,body,ts,readAt,action,target,historical});
 };
 const seen=new Set(),orderMap=new Map(cloudOrders.map(o=>[o.id,o]));
 for(const o of cloudNoticeRows()){
  const key='reservation:'+cloudNoticeKey(o);seen.add(key);
  put(key,'reservation',o.icon||'🧺',o.product_name,cloudNoticeText(o)+(o.status==='cancelled'&&o.cancellation_reason?' · Iemesls: '+o.cancellation_reason:''),o.status==='pending'?o.created_at:o.updated_at||o.created_at,inboxReadTime(key,null,cloudSeenNotices.has(cloudNoticeKey(o))),'order',o.id);
 }
 // Preserve already seen status notices even if a reservation moved on to another status.
 for(const read of cloudSeenNotices){
  const key='reservation:'+read;if(seen.has(key))continue;const [id,status]=read.split(':'),o=orderMap.get(id);
  if(!o||![o.seller_id,o.buyer_id].includes(cloudUser?.id)||!cloudStatusLabels[status])continue;
  const time=inboxReadTime(key,null,true);
  put(key,'reservation',o.icon||'🧺',o.product_name,(cloudStatusLabels[status]||status)+' · '+(o.seller_id===cloudUser.id?o.buyer_name:o.seller_name),status==='pending'?o.created_at:new Date(time).toISOString(),time,'order',id,status!=='pending');
 }
 const threads=new Map(cloudChatThreads.map(t=>[t.id,t]));
 for(const m of cloudChatMessages){const t=threads.get(m.thread_id);if(!t||m.sender_id===cloudUser?.id)continue;const key='chat:'+m.id;
  put(key,'chat','💬',cloudChatPeer(t),m.body.slice(0,140),m.created_at,inboxReadTime(key,m.read_at,cloudBellChatSeen.has(m.id)),'chat',t.id);
 }
 for(const n of cloudWatchNotices){
  const key='watch:'+n.id;
  put(key,'watch',n.icon||'🌱',n.product_name,n.seller_name+(n.area?' · '+n.area:'')+' · '+(n.match_seller&&n.match_product?'Iecienītais pārdevējs · sezonas produkts':n.match_seller?'Iecienītais pārdevējs':'Sezonas produkts'),n.delivered_at||n.created_at,inboxReadTime(key,n.read_at,cloudBellWatchSeen.has(n.id)),'watch',n.id);
 }
 for(const n of cloudProblemNotices){
  const key='problem:'+n.id,o=orderMap.get(n.reservation_id),read=inboxReadTime(key,n.read_at,cloudProblemNoticeSeen.has(n.id));
  if(n.notice_source==='seller_refund')put(key,'refund','⚠️','KlauKur lēmums · '+n.product_name,'Pircējam atmaksāti '+cloudAdminMoney(n.amount_cents)+' testa vidē. · Pamatojums: '+n.seller_reason+' · '+cloudSellerRefundText(n),n.created_at,read,'refund',n.reservation_id);
  else if(n.notice_source==='correction')put(key,'correction','€',o?.product_name||'Darījums',(({proposed:'Pircējs vēlas mainīt summu',approved:'Pārdevējs apstiprināja summu',rejected:'Pārdevējs noraidīja korekciju',withdrawn:'Pircējs atsauca korekciju'})[n.kind]||'Korekcija')+' · '+cloudAdminMoney(n.amount_cents)+(n.reason?' · Iemesls: '+correctionReasonText(n.reason,n.note):''),n.created_at,read,'correction',n.reservation_id);
  else if(n.notice_source==='pickup_code')put(key,'pickup_code','🔑','Pircējs lūdz saņemšanas kodu',(o?.buyer_name||'Pircējs')+' · '+(o?.product_name||'Darījums'),n.created_at,read,'pickup_code',n.id);
  else if(n.notice_source==='arrival')put(key,'arrival','🔔','Pircējs tuvojas',(o?.buyer_name||'Pircējs')+' · aptuveni 300 m no saņemšanas vietas',n.created_at,read,'order',n.reservation_id);
  else put(key,'problem','💬',o?.product_name||'Problēmas pieteikums',(n.status_changed?'Pieteikuma statuss: '+(cloudProblemLabels[n.status]||n.status):'Administrators atjaunoja atbildi.')+(n.status_changed&&n.response_changed?' · Atjaunota atbilde':''),n.created_at,read,'problem',n.reservation_id);
 }
 for(const n of moderationMine?.notices||[]){
  const key='moderation:'+n.id;
  put(key,'moderation','⚠️',(moderationLabels[n.action]||n.action)+(n.product_name?' · '+n.product_name:''),n.reason+(n.expires_at?' · līdz '+cloudAdminDate(n.expires_at):''),n.created_at,inboxReadTime(key,n.read_at),'moderation',n.id);
 }
 return rows.sort((a,b)=>(Date.parse(b.ts)||0)-(Date.parse(a.ts)||0)||a.key.localeCompare(b.key));
}
function inboxGroupRows(rows){
 const recent=rows.filter(n=>n.readAt===null),old=rows.filter(n=>n.readAt!==null);
 return new Map([['recent',recent],...INBOX_CATEGORIES.map(([k])=>[k,old.filter(n=>n.category===k)])]);
}
function inboxOpenNotice(action,id){
 const fn={order:cloudOpenOrderNotice,chat:cloudChatOpenThread,watch:cloudOpenWatchNotice,refund:cloudOpenSellerRefundNotice,correction:cloudOpenCorrectionNotice,problem:cloudOpenProblemNotice,pickup_code:pickupCodeOpenNotice}[action];
 if(fn&&cloudUser)fn(id);
}
// A bell acknowledgement does not change order, payment or chat message status.
async function inboxMarkNoticeRead(key){
 if(!cloudUser||!inboxDismissReady)return false;
 const n=inboxNoticeRows().find(r=>r.key===key);if(!n)return false;if(n.readAt!==null)return true;
 const split=key.indexOf(':'),type=key.slice(0,split),id=key.slice(split+1);
 if(type==='reservation'){
  const order=cloudNoticeRows().find(o=>cloudNoticeKey(o)===id);if(!order)return false;cloudMarkReservationNotices([order]);
 }else if(type==='chat'){
  cloudBellChatSeen.add(id);cloudBellChatPending.add(id);inboxRememberRead(key);cloudBellStore();cloudBellSync();
 }else if(type==='watch'){
  cloudBellWatchSeen.add(id);cloudBellWatchPending.add(id);inboxRememberRead(key);cloudBellStore();cloudBellSync();
 }else if(type==='problem'){
  cloudProblemNoticeSeen.add(id);cloudProblemNoticePending.add(id);inboxRememberRead(key);cloudProblemNoticeStore();cloudSyncProblemNoticeReads();
 }else if(type==='moderation'){
  if(inboxModerationReading.has(id)||!cloudClient)return false;
  const uid=cloudUser.id,v=moderationEpoch;inboxModerationReading.add(id);inboxReadFeedback='';inboxRenderNotices();
  try{
   const {error}=await cloudClient.rpc('laukur_moderation_read',{p_ids:[id]});
   if(cloudUser?.id!==uid||v!==moderationEpoch)return false;if(error)throw error;
   inboxRememberRead(key);const current=moderationMine?.notices?.find(x=>x.id===id);if(current)current.read_at=new Date().toISOString();
  }catch(e){if(cloudUser?.id===uid&&v===moderationEpoch)inboxReadFeedback='Neizdevās atzīmēt paziņojumu kā izlasītu. Mēģini vēlreiz.';return false}
  finally{if(cloudUser?.id===uid&&v===moderationEpoch){inboxModerationReading.delete(id);updateInboxBadges();inboxRenderNotices()}}
 }else return false;
 inboxReadFeedback='';updateInboxBadges();inboxRenderNotices();return true;
}
async function inboxNoticeActivate(key){
 const row=inboxNoticeRows().find(n=>n.key===key),uid=cloudUser?.id;if(!row||!uid)return;
 if(row.readAt===null&&!await inboxMarkNoticeRead(key))return;
 if(cloudUser?.id!==uid||row.action==='moderation')return;
 inboxOpenNotice(row.action,row.target);
}
function inboxRowHTML(n){
 const recent=n.readAt===null,busy=n.category==='moderation'&&inboxModerationReading.has(n.target),key=esc(n.key),staticCard=n.category==='moderation'&&!recent;
 return '<div class="inbox-notice-item'+(recent?' is-unread':'')+'"'+(recent?' data-swipe-key="'+key+'"':'')+'>'+(recent?'<div class="inbox-swipe-underlay" aria-hidden="true"><span>✓ Izlasīts</span><span>Izlasīts ✓</span></div>':'')+'<div class="inbox-notice-card">'+(staticCard?'<div class="inbox-card notification-row"':'<button type="button" class="inbox-card notification-row" data-notice-key="'+key+'" onclick="inboxNoticeActivate(this.dataset.noticeKey)"'+(busy?' disabled':''))+'><span class="inbox-avatar">'+esc(n.icon)+'</span><span><strong>'+esc(n.title)+'</strong><small>'+esc(n.body)+'</small>'+(n.historical?'<small>Datums: paziņojuma nolasīšanas laiks</small>':'')+'</span>'+noticeTime(n.ts)+(staticCard?'</div>':'</button>')+(recent?'<button type="button" class="inbox-archive-button" data-archive-key="'+key+'" aria-label="Atzīmēt kā izlasītu: '+esc(n.title)+'" title="Atzīmēt kā izlasītu" onclick="inboxMarkNoticeRead(this.dataset.archiveKey)"'+(busy?' disabled':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></button>':'')+'</div></div>';
}
function inboxGroupHTML(key,title,rows){
 const open=key==='recent'||inboxGroupsOpen.has(key);
 return '<section class="inbox-notice-group'+(key==='recent'?' inbox-recent':'')+'"><div class="inbox-group-heading">'+(key==='recent'?'<strong>'+esc(title)+'</strong>':'<button type="button" class="inbox-group-toggle" aria-expanded="'+open+'" data-notice-toggle="'+key+'" onclick="inboxToggleGroup(this.dataset.noticeToggle)"><strong>'+esc(title)+'</strong><span aria-hidden="true">'+(open?'⌃':'⌄')+'</span></button>')+'<span class="inbox-group-count">'+rows.length+'</span></div>'+(open?(rows.length?rows.map(inboxRowHTML).join(''):'<p class="inbox-empty">Nav jaunu paziņojumu.</p>'):'')+'</section>';
}
function inboxRenderNotices(){
 if(!cloudUser||!$('inboxDialog').open||inboxView!=='notices')return;
 // Do not replace a card under a finger during an asynchronous refresh.
 if(inboxSwipe?.row?.isConnected){inboxSwipe.refresh=true;return}
 if(!inboxDismissReady){paintNoticePanel(inboxDismissError?'<p class="inbox-notice-error" role="status">'+esc(inboxDismissError)+' <button type="button" onclick="inboxLoadDismissed(true)">Mēģināt vēlreiz</button></p>':'<p class="inbox-empty">Ielādē paziņojumus…</p>');return}
 const rows=inboxNoticeRows();inboxNoticeGroups=inboxGroupRows(rows);
 let html=(inboxNoticeGroups.get('recent')||[]).length?'<div class="inbox-notice-toolbar"><small>Velc sānis, lai atzīmētu kā izlasītu.</small></div>':'';
 if(inboxDismissError)html+='<p class="inbox-notice-error" role="status">'+esc(inboxDismissError)+' <button type="button" onclick="inboxLoadDismissed(true)">Mēģināt vēlreiz</button></p>';
 if(inboxReadFeedback)html+='<p class="inbox-notice-error" role="status">'+esc(inboxReadFeedback)+'</p>';
 html+=inboxGroupHTML('recent','Jaunākie',inboxNoticeGroups.get('recent')||[]);
 if(INBOX_CATEGORIES.some(([key])=>inboxNoticeGroups.get(key)?.length))html+='<h3 class="inbox-history-title">Vēsture</h3>';
 for(const [key,title] of INBOX_CATEGORIES){const group=inboxNoticeGroups.get(key)||[];if(group.length)html+=inboxGroupHTML(key,title,group)}
 if(!cloudOrdersReady||!cloudChatReady||!cloudWatchReady||!cloudNoticeReadReady||!cloudBellChatReady)html+='<p class="inbox-meta">Ielādē pārējos paziņojumus…</p>';
 paintNoticePanel(html);
}
setInterval(()=>{if($('inboxDialog').open&&inboxView==='notices'&&!document.hidden){inboxRenderNotices();inboxLoadDismissed()}},60000);
function inboxToggleGroup(key){if(inboxGroupsOpen.has(key))inboxGroupsOpen.delete(key);else inboxGroupsOpen.add(key);inboxRenderNotices()}
function inboxSwipeReset(repaint=false){
 const state=inboxSwipe;inboxSwipe=null;if(!state)return;
 state.row.classList.remove('is-swiping','is-armed','is-committing');state.row.style.removeProperty('--notice-slide');
 if(repaint&&state.refresh)inboxRenderNotices();
}
function inboxSwipeStart(e){
 if(!e.isPrimary||e.button!==0||inboxView!=='notices'||inboxSwipe?.committing)return;
 inboxSwipeSuppress=false;
 const row=e.target.closest('[data-swipe-key]');if(!row||!inboxDismissReady||row.querySelector('button:disabled'))return;
 const width=row.getBoundingClientRect().width;if(width<=0)return;
 inboxSwipeReset(false);inboxSwipe={row,key:row.dataset.swipeKey,id:e.pointerId,x:e.clientX,y:e.clientY,axis:'',width,refresh:false,committing:false};
}
function inboxSwipeMove(e){
 const s=inboxSwipe;if(!s||s.id!==e.pointerId||s.committing)return;const dx=e.clientX-s.x,dy=e.clientY-s.y,a=Math.abs(dx),b=Math.abs(dy);
 if(s.axis==='vertical')return;
 if(!s.axis){if(Math.max(a,b)<10)return;if(b>a){s.axis='vertical';return}if(a<1.4*b)return;s.axis='horizontal';s.row.classList.add('is-swiping');try{s.row.setPointerCapture(e.pointerId)}catch{}}
 if(e.cancelable)e.preventDefault();
 const limit=s.width,distance=Math.max(-limit,Math.min(limit,dx));s.row.style.setProperty('--notice-slide',distance+'px');s.row.classList.toggle('is-armed',a>=inboxSwipeThreshold(s.width));
}
function inboxSwipeThreshold(width){return width*.2}
function inboxSwipeEnd(e){
 const s=inboxSwipe;if(!s||s.id!==e.pointerId||s.committing)return;
 const horizontal=s.axis==='horizontal',dx=e.clientX-s.x,dy=e.clientY-s.y,commit=horizontal&&Math.abs(dx)>=inboxSwipeThreshold(s.width)&&Math.abs(dx)>Math.abs(dy)*1.25;
 if(s.axis){inboxSwipeSuppress=true;if(horizontal&&e.cancelable)e.preventDefault();setTimeout(()=>{inboxSwipeSuppress=false},450)}
 if(!commit){inboxSwipeReset(true);return}
 // Keep the row out of the way until the exit animation has played; the read
 // handler persists and groups it immediately, but the normal render waits.
 s.committing=true;s.row.classList.remove('is-swiping');s.row.classList.add('is-armed','is-committing');
 s.row.style.setProperty('--notice-slide',(Math.sign(dx)*(s.width+12))+'px');
 const uid=cloudUser?.id;void inboxMarkNoticeRead(s.key).then(ok=>{if(!ok&&cloudUser?.id===uid){inboxReadFeedback||='Neizdevās atzīmēt paziņojumu kā izlasītu. Mēģini vēlreiz.';inboxRenderNotices()}}).catch(()=>{if(cloudUser?.id===uid){inboxReadFeedback='Neizdevās atzīmēt paziņojumu kā izlasītu. Mēģini vēlreiz.';inboxRenderNotices()}});
 setTimeout(()=>{if(inboxSwipe!==s)return;inboxSwipeReset(false);inboxRenderNotices()},180);
}
function inboxSwipeCancel(e){
 const s=inboxSwipe;if(!s||s.id!==e.pointerId||s.committing)return;
 // Touch pointers start implicitly captured by the inner button. Moving
 // capture to the row emits lostpointercapture on that button, not the row.
 if(e.type==='lostpointercapture'&&e.target!==s.row)return;
 inboxSwipeReset(true);
}
const inboxSwipeHost=$('inboxDialog');
inboxSwipeHost.addEventListener('pointerdown',inboxSwipeStart);
window.addEventListener('pointermove',inboxSwipeMove,{passive:false});
window.addEventListener('pointerup',inboxSwipeEnd);
window.addEventListener('pointercancel',inboxSwipeCancel);
inboxSwipeHost.addEventListener('lostpointercapture',inboxSwipeCancel);
inboxSwipeHost.addEventListener('click',e=>{if(inboxSwipeSuppress&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();inboxSwipeSuppress=false}},true);
function cloudOpenNotices(refresh=false){
 const dlg=$('inboxDialog');if(!cloudUser||refresh&&(!dlg.open||inboxView!=='notices'))return;
 inboxView='notices';dlg.classList.add('notices-view');
 if(!refresh){inboxSwipeReset();inboxReadFeedback='';dlg.innerHTML='';inboxShow()}
 inboxRenderNotices();updateInboxBadges();inboxLoadDismissed();
 if(!refresh){cloudLoadReservations();cloudLoadProblemNotices();moderationLoad(true)}
}
const CLOUD_SCHEDULE_COLS='seller_id,mode,active_until,days,opens_at,closes_at,session_bound',CLOUD_OWN_SCHEDULE_COLS=CLOUD_SCHEDULE_COLS+',online_session';
function defaultCloudSchedule(){return {mode:'active',until:0,hours:2,days:[1,2,3,4,5],start:'14:00',end:'18:00'}}
let cloudOwnSchedule=defaultCloudSchedule(),cloudScheduleDraft=defaultCloudSchedule(),cloudOwnScheduleReady=false,cloudScheduleBusy=false,cloudScheduleLoading=false,cloudScheduleEpoch=0,cloudScheduleMessage='',cloudSellerDetailsOpen=false,cloudClockSignature='',cloudScheduleEditorOpen=false;
function cloudScheduleFromRow(row){
 if(!row)return defaultCloudSchedule();
 return {mode:row.mode==='timed'&&(row.session_bound||row.online_session)?'online':row.mode,presence:row.online_session||null,until:row.active_until?Date.parse(row.active_until):0,hours:2,days:(row.days||[1,2,3,4,5]).map(Number),start:String(row.opens_at||'14:00').slice(0,5),end:String(row.closes_at||'18:00').slice(0,5)};
}
let cloudPresenceLocal=null,cloudPresenceSending=false,cloudPresenceGeneration=0,cloudPresenceWasActive=null;
function resetCloudSchedule(){cloudPresenceLocal=null;cloudPresenceSending=false;cloudPresenceGeneration++;cloudPresenceWasActive=null;cloudScheduleEpoch++;cloudOwnSchedule=defaultCloudSchedule();cloudScheduleDraft=defaultCloudSchedule();cloudOwnScheduleReady=false;cloudScheduleBusy=false;cloudScheduleLoading=false;cloudScheduleMessage='';cloudSellerDetailsOpen=false;cloudClockSignature='';cloudScheduleEditorOpen=false}
function cloudScheduleNow(p){return availabilityAt(sellerSchedule(p).settings,new Date())===true}
function cloudContextVisible(i){
 const p=db.products[i];if(!offerVisible(i))return false;
 if(!p.cloud)return true;
 return page===1&&routeData?offerAvailableOnRoute(p,routeRenderContext?.selection,routeRenderContext?.plan):cloudScheduleNow(p);
}
function cloudOwnScheduleBadge(){
 if(!cloudOwnScheduleReady)return '<small>Pieejamību vēl ielādē…</small>';
 const active=availabilityAt(cloudOwnSchedule,new Date())===true;
 return '<span class="availability-badge '+(active?'is-active':'')+'">'+(active?'Aktīvs':'Neaktīvs')+'</span><small style="display:block;margin-top:8px">'+esc(scheduleDescription(cloudOwnSchedule))+'</small>';
}

function cloudQuickStatus(){
 if(!cloudOwnScheduleReady)return cloudScheduleLoading?'Ielādē pieejamību…':'Pieejamība nav ielādēta';
 const active=availabilityAt(cloudOwnSchedule,new Date())===true;
 if(cloudOwnSchedule.mode==='active')return '🟢 Aktīvs bez termiņa · pieskaries vēlreiz, lai ieslēgtu sesijas režīmu';
 if(cloudOwnSchedule.mode==='online')return active?'🟢 Aktīvs · kamēr KlauKur ir atvērts':'⚪ Neaktīvs · sesija beigusies';
 if(cloudOwnSchedule.mode==='inactive')return '⚪ Neaktīvs';
 if(cloudOwnSchedule.mode==='timed')return active?'🟢 '+scheduleDescription(cloudOwnSchedule):'⚪ Neaktīvs · laiks beidzies';
 return (active?'🟢 Aktīvs':'⚪ Neaktīvs')+' · '+scheduleDescription(cloudOwnSchedule);
}
function cloudScheduleToolbar(){
 const indefinitely=cloudOwnSchedule.mode==='active',online=cloudOwnSchedule.mode==='online'&&availabilityAt(cloudOwnSchedule,new Date())===true;
 const currentMode=cloudOwnSchedule.mode==='online'?(online?'active':'inactive'):cloudOwnSchedule.mode;
 const modes=[['active',indefinitely?'∞':'●',indefinitely?'Aktīvs bez termiņa':'Aktīvs',indefinitely?'Aktīvs bez termiņa. Pieskaries, lai būtu aktīvs tikai kamēr KlauKur atvērts.':online?'Aktīvs kamēr KlauKur atvērts. Pieskaries, lai aktivizētu bez termiņa.':'Aktivizēt bez termiņa'],['timed','◷','Uz laiku','Aktīvs uz izvēlēto ilgumu no aktivizēšanas brīža'],['schedule','▦','Grafiks','Aktīvs pēc nedēļas grafika'],['inactive','⏻','Neaktīvs','Neaktīvs']];
 let h='<div class="cloud-schedule-icons" role="group" aria-label="Pārdošanas pieejamība">'+modes.map(([mode,icon,label,desc])=>'<button type="button" class="cloud-mode-button '+mode+(cloudOwnScheduleReady&&currentMode===mode?' selected':'')+(cloudScheduleEditorOpen&&cloudScheduleDraft.mode===mode?' editing':'')+'" title="'+esc(desc)+'" aria-label="'+esc(desc)+'" aria-pressed="'+(cloudOwnScheduleReady&&currentMode===mode)+'" onclick="'+(mode==='active'?'cloudCycleActive()':'cloudSetScheduleMode(\''+mode+'\')')+'" '+(!cloudOwnScheduleReady||cloudScheduleBusy||cloudScheduleLoading?'disabled':'')+'><span aria-hidden="true" class="cloud-mode-icon">'+icon+'</span><span class="cloud-mode-label">'+label+'</span></button>').join('')+'</div><small id="cloudQuickScheduleStatus" class="cloud-mode-status">'+esc(cloudQuickStatus())+'</small>';
 if(!cloudOwnScheduleReady&&!cloudScheduleLoading)h+='<button type="button" class="edit-repeat" onclick="cloudLoadOwnSchedule()">Ielādēt vēlreiz</button>';
 if(cloudScheduleEditorOpen)h+=cloudSchedulePanel();
 if(cloudScheduleMessage)h+='<small id="cloudScheduleStatus" class="cloud-status" role="status">'+esc(cloudScheduleMessage)+'</small>';else h+='<small id="cloudScheduleStatus" class="cloud-status" role="status"></small>';
 return h;
}
function cloudSchedulePanel(){
 const a=cloudScheduleDraft;if(!cloudScheduleEditorOpen||!['timed','schedule'].includes(a.mode))return '';
 let h='<div class="cloud-schedule-editor">';
 if(a.mode==='timed')h+='<label for="cloudScheduleHours">Cik ilgi vēlies būt aktīvs? (stundās)</label><input id="cloudScheduleHours" type="number" min="0.5" max="168" step="0.5" value="'+esc(a.hours||2)+'" oninput="cloudScheduleDraft.hours=this.value" '+(cloudScheduleBusy?'disabled':'')+'><small>Laika atskaite sāksies pēc pogas “Aktivizēt” nospiešanas. Pēc tam piedāvājumi automātiski tiks paslēpti, kad laiks beigsies.</small>';
 if(a.mode==='schedule'){
  const names=['Sv','Pr','Ot','Tr','Ce','Pk','Se'],fullNames=['Svētdiena','Pirmdiena','Otrdiena','Trešdiena','Ceturtdiena','Piektdiena','Sestdiena'];
  h+='<label id="cloudScheduleDaysLabel">Aktīvās nedēļas dienas</label><div class="availability-days" role="group" aria-labelledby="cloudScheduleDaysLabel">'+[1,2,3,4,5,6,0].map(day=>'<label title="'+fullNames[day]+'"><input type="checkbox" '+(a.days.includes(day)?'checked':'')+' onchange="cloudScheduleDay('+day+',this.checked)" aria-label="'+fullNames[day]+'" '+(cloudScheduleBusy?'disabled':'')+'><span>'+names[day]+'</span></label>').join('')+'</div><small class="schedule-days-hint">Zaļš – aktīva diena, pelēks – neaktīva.</small><div class="stop-options"><div><label for="cloudScheduleStart">No</label><input type="time" id="cloudScheduleStart" value="'+esc(a.start)+'" oninput="cloudScheduleDraft.start=this.value" '+(cloudScheduleBusy?'disabled':'')+'></div><div><label for="cloudScheduleEnd">Līdz</label><input type="time" id="cloudScheduleEnd" value="'+esc(a.end)+'" oninput="cloudScheduleDraft.end=this.value" '+(cloudScheduleBusy?'disabled':'')+'></div></div><small>Latvijas laiks. Var norādīt laiku arī pāri pusnaktij.</small>';
 }
 return h+'<div class="cloud-schedule-editor-actions"><button type="button" class="route-step-secondary" onclick="cloudCancelSchedule()" '+(cloudScheduleBusy?'disabled':'')+'>Atcelt</button><button type="button" onclick="cloudSaveSchedule()" '+(cloudScheduleBusy?'disabled':'')+'>'+(cloudScheduleBusy?'Saglabājam…':a.mode==='timed'?'Aktivizēt':'Saglabāt grafiku')+'</button></div></div>';
}
function cloudPaintSchedule(){profilePaintAccountStatus();const panel=$('cloudScheduleQuick');if(panel)panel.innerHTML=cloudScheduleToolbar();const sell=$('cloudSellSchedule');if(sell)sell.innerHTML=sellAvailabilitySummary();cloudPaintProducts()}
function cloudCancelSchedule(){if(cloudScheduleBusy)return;cloudScheduleEditorOpen=false;cloudScheduleDraft={...cloudOwnSchedule,days:[...cloudOwnSchedule.days]};cloudScheduleMessage='';cloudPaintSchedule()}
function cloudPresenceStored(uid){
 if(cloudPresenceLocal?.uid===uid)return cloudPresenceLocal.session;
 try{return sessionStorage.getItem('laukur-online-session-'+uid)}catch(e){return null}
}
function cloudPresenceRemember(uid,session){
 cloudPresenceLocal=session?{uid,session}:null;
 try{if(session)sessionStorage.setItem('laukur-online-session-'+uid,session);else sessionStorage.removeItem('laukur-online-session-'+uid)}catch(e){}
}
function cloudApplyOwnSchedule(row){
 cloudOwnSchedule=cloudScheduleFromRow(row);
 for(const p of db.products)if(p.cloud&&p.sellerId===cloudUser?.id)p.schedule=cloudOwnSchedule;
 cloudPresenceWasActive=cloudOwnSchedule.mode==='online'?availabilityAt(cloudOwnSchedule,new Date())===true:null;
}
function cloudCycleActive(){
 if(!cloudUser||!cloudOwnScheduleReady||cloudScheduleBusy||cloudScheduleLoading)return;
 if(cloudScheduleEditorOpen||cloudOwnSchedule.mode!=='active'){cloudSetScheduleMode('active');return}
 cloudStartOnlinePresence();
}
async function cloudStartOnlinePresence(){
 if(!cloudUser||!cloudClient||!cloudOwnScheduleReady||cloudScheduleBusy||cloudScheduleLoading)return;
 const uid=cloudUser.id,epoch=++cloudScheduleEpoch,session=crypto.randomUUID();
 cloudScheduleBusy=true;cloudScheduleEditorOpen=false;cloudScheduleMessage='Saglabājam…';cloudPaintSchedule();
 try{
  const {data,error}=await cloudClient.rpc('laukur_seller_presence',{p_session:session,p_action:'start'});
  if(epoch!==cloudScheduleEpoch||cloudUser?.id!==uid)return;if(error||!data?.online_session)throw error||Error('presence');
  cloudPresenceRemember(uid,session);cloudApplyOwnSchedule(data);cloudScheduleDraft={...cloudOwnSchedule,days:[...cloudOwnSchedule.days]};cloudScheduleMessage='✓ Aktīvs, kamēr KlauKur ir atvērts.';
  cloudMarketEpoch++;cloudMarketLoading=false;cloudLoadMarket();
 }catch(e){if(epoch===cloudScheduleEpoch)cloudScheduleMessage='Neizdevās ieslēgt aktīvo sesiju. Mēģini vēlreiz.'}
 finally{if(epoch===cloudScheduleEpoch){cloudScheduleBusy=false;cloudPaintSchedule()}}
}
async function cloudPresenceHeartbeat(){
 if(!cloudUser||!cloudClient||document.hidden||cloudScheduleBusy||cloudScheduleLoading||cloudPresenceSending||cloudOwnSchedule.mode!=='online')return;
 const uid=cloudUser.id,session=cloudPresenceStored(uid),g=cloudPresenceGeneration,epoch=cloudScheduleEpoch;
 if(!session||session!==cloudOwnSchedule.presence)return;
 cloudPresenceSending=true;
 try{
  const {data,error}=await cloudClient.rpc('laukur_seller_presence',{p_session:session,p_action:'heartbeat'});
  if(g!==cloudPresenceGeneration||epoch!==cloudScheduleEpoch||cloudUser?.id!==uid)return;
  if(error)return;
  if(!data){cloudPresenceRemember(uid,null);cloudLoadOwnSchedule();return}
  cloudApplyOwnSchedule(data);if(!cloudScheduleEditorOpen)cloudScheduleDraft={...cloudOwnSchedule,days:[...cloudOwnSchedule.days]};
  syncCloudScheduleClock();
 }catch(e){}finally{if(g===cloudPresenceGeneration)cloudPresenceSending=false}
}
async function cloudStopOnlinePresence(){
 const uid=cloudUser?.id,session=uid&&cloudPresenceStored(uid);
 if(!uid||!session||cloudOwnSchedule.mode!=='online'||session!==cloudOwnSchedule.presence)return;
 cloudPresenceRemember(uid,null);
 try{await cloudClient.rpc('laukur_seller_presence',{p_session:session,p_action:'stop'})}catch(e){}
}
function cloudSetScheduleMode(mode){
 if(!['active','inactive','timed','schedule'].includes(mode)||!cloudOwnScheduleReady||cloudScheduleBusy||cloudScheduleLoading)return;
 cloudScheduleMessage='';cloudScheduleDraft={...cloudOwnSchedule,days:[...cloudOwnSchedule.days],mode};
 if(mode==='timed'||mode==='schedule'){cloudScheduleEditorOpen=true;cloudPaintSchedule();return}
 cloudScheduleEditorOpen=false;
 if(mode===cloudOwnSchedule.mode){cloudPaintSchedule();return}
 cloudSaveSchedule();
}

function cloudScheduleDay(day,checked){if(cloudScheduleBusy||!cloudScheduleEditorOpen||cloudScheduleDraft.mode!=='schedule'||!Number.isInteger(day)||day<0||day>6)return;if(checked&&!cloudScheduleDraft.days.includes(day))cloudScheduleDraft.days.push(day);else if(!checked)cloudScheduleDraft.days=cloudScheduleDraft.days.filter(n=>n!==day)}
function cloudScheduleStatus(text){cloudScheduleMessage=text;const el=$('cloudScheduleStatus');if(el)el.textContent=text}
async function cloudLoadOwnSchedule(){
 if(!cloudUser||!cloudClient||cloudScheduleLoading||cloudScheduleBusy)return;
 const uid=cloudUser.id,epoch=++cloudScheduleEpoch;cloudScheduleLoading=true;cloudScheduleMessage='';cloudPaintSchedule();
 try{
  const {data,error}=await cloudClient.from('seller_availability').select(CLOUD_OWN_SCHEDULE_COLS).eq('seller_id',uid).maybeSingle();
  if(epoch!==cloudScheduleEpoch||cloudUser?.id!==uid)return;if(error)throw error;
  cloudApplyOwnSchedule(data);cloudScheduleDraft={...cloudOwnSchedule,days:[...cloudOwnSchedule.days]};cloudOwnScheduleReady=true;cloudScheduleEditorOpen=false;cloudScheduleMessage='';
 }catch(e){if(epoch===cloudScheduleEpoch)cloudScheduleMessage='Neizdevās ielādēt pieejamību.'}
 finally{if(epoch===cloudScheduleEpoch){cloudScheduleLoading=false;cloudPaintSchedule();cloudPresenceHeartbeat()}}
}
async function cloudSaveSchedule(){
 if(!cloudUser||!cloudClient||!cloudOwnScheduleReady||cloudScheduleBusy)return;
 const a=cloudScheduleDraft,uid=cloudUser.id,epoch=++cloudScheduleEpoch;
 let until=null;
 if(a.mode==='timed'){
  const hours=Number(a.hours);if(!Number.isFinite(hours)||hours<0.5||hours>168){cloudScheduleStatus('Ievadi ilgumu no 0,5 līdz 168 stundām.');return}
  until=new Date(Date.now()+hours*3600000).toISOString();
 }
 if(a.mode==='schedule'&&(!a.days.length||!/^\d{2}:\d{2}$/.test(a.start)||!/^\d{2}:\d{2}$/.test(a.end)||a.start===a.end)){cloudScheduleStatus('Izvēlies vismaz vienu dienu un atšķirīgu sākuma un beigu laiku.');return}
 const body={seller_id:uid,mode:a.mode,active_until:until,online_session:null,days:a.days.length?a.days:[1,2,3,4,5],opens_at:a.start||'14:00',closes_at:a.end||'18:00'};
 cloudScheduleBusy=true;cloudScheduleMessage='Saglabājam…';cloudPaintSchedule();
 try{
  const {data,error}=await cloudClient.from('seller_availability').upsert(body,{onConflict:'seller_id'}).select(CLOUD_OWN_SCHEDULE_COLS).single();
  if(epoch!==cloudScheduleEpoch||cloudUser?.id!==uid)return;if(error)throw error;
  cloudPresenceRemember(uid,null);cloudApplyOwnSchedule(data);cloudScheduleDraft={...cloudOwnSchedule,days:[...cloudOwnSchedule.days],hours:a.hours};cloudScheduleEditorOpen=false;cloudScheduleMessage='✓ Pieejamība saglabāta.';
  for(const p of db.products)if(p.cloud&&p.sellerId===uid)p.schedule=cloudOwnSchedule;
  cloudMarketEpoch++;cloudMarketLoading=false;cloudLoadMarket();
 }catch(e){if(epoch===cloudScheduleEpoch)cloudScheduleMessage='Neizdevās saglabāt pieejamību. Mēģini vēlreiz.'}
 finally{if(epoch===cloudScheduleEpoch){cloudScheduleBusy=false;cloudPaintSchedule()}}
}
function syncCloudScheduleClock(){
 paintSellNavBadge(); const onlineNow=cloudOwnSchedule.mode==='online'?availabilityAt(cloudOwnSchedule,new Date())===true:null;
 if(onlineNow!==cloudPresenceWasActive){cloudPresenceWasActive=onlineNow;if(!cloudScheduleEditorOpen)cloudPaintSchedule()}
 const badge=$('cloudQuickScheduleStatus');if(badge)badge.textContent=cloudQuickStatus();profilePaintAccountStatus();
 const sell=$('cloudSellSchedule');if(sell)sell.innerHTML=sellAvailabilitySummary();
 const key=db.products.filter(p=>p.cloud&&p.active).map(p=>p.cloudId+':'+cloudScheduleNow(p)).join('|'),changed=key!==cloudClockSignature;cloudClockSignature=key;
 if(changed&&(page===0||page===1)){cloudPaintMarket()}if(page===3){salePointPaint();const sig=cloudProducts.map(p=>p.id+':'+cloudProductVisibility(p).label).join('|');if(sig!==cloudProductDisplaySignature){cloudProductDisplaySignature=sig;cloudPaintProducts()}}
}


let cloudChatThreads=[],cloudChatMessages=[],cloudChatReady=false,cloudChatLoading=false,cloudChatVersion=0,cloudChatTarget=null,cloudChatDraft='',cloudChatError='',cloudChatSending=false,cloudChatReading=false;
const CLOUD_THREAD_COLS='id,buyer_id,seller_id,buyer_name,seller_name,product_id,reservation_id,created_at',CLOUD_MSG_COLS='id,thread_id,sender_id,body,context,created_at,read_at';
function resetCloudChat(){resetCloudBell();cloudChatVersion++;cloudChatThreads=[];cloudChatMessages=[];cloudChatReady=false;cloudChatLoading=false;cloudChatTarget=null;cloudChatDraft='';cloudChatError='';cloudChatSending=false;cloudChatReading=false}
let cloudBellVersion=0,cloudBellChatReady=false,cloudBellLoading=false,cloudBellSyncing=false,cloudBellChatSeen=new Set(),cloudBellWatchSeen=new Set(),cloudBellChatPending=new Set(),cloudBellWatchPending=new Set();
function cloudBellStorageKey(){return 'laukur-bell-pending-v1:'+cloudUser.id}
function resetCloudBell(){
 cloudBellVersion++;cloudBellChatReady=false;cloudBellLoading=false;cloudBellSyncing=false;
 cloudBellChatSeen.clear();cloudBellWatchSeen.clear();cloudBellChatPending.clear();cloudBellWatchPending.clear();
 if(!cloudUser)return;
 try{const saved=JSON.parse(localStorage.getItem(cloudBellStorageKey())||'{}');
 for(const [keys,seen,pending] of [[saved.chat,cloudBellChatSeen,cloudBellChatPending],[saved.watch,cloudBellWatchSeen,cloudBellWatchPending]])if(Array.isArray(keys))for(const id of keys)if(typeof id==='string'&&/^[0-9a-f-]{36}$/.test(id)){seen.add(id);pending.add(id)}
 }catch(e){}
}
function cloudBellStore(){
 if(!cloudUser)return;
 try{const key=cloudBellStorageKey();if(cloudBellChatPending.size||cloudBellWatchPending.size)localStorage.setItem(key,JSON.stringify({chat:[...cloudBellChatPending],watch:[...cloudBellWatchPending]}));else localStorage.removeItem(key)}catch(e){}
}
function cloudChatNoticeUnread(){return cloudBellChatReady?cloudChatUnread().filter(m=>!cloudBellChatSeen.has(m.id)&&!inboxDismissed.has('chat:'+m.id)).length:0}
function cloudWatchNoticeUnread(n){return !n.read_at&&!cloudBellWatchSeen.has(n.id)}
async function cloudBellLoadChatReads(){
 if(!cloudUser||!cloudClient||cloudBellLoading)return;
 const uid=cloudUser.id,v=cloudBellVersion,still=()=>cloudUser?.id===uid&&v===cloudBellVersion;cloudBellLoading=true;
 try{
  const ids=[];for(let off=0;;off+=200){const {data,error}=await cloudClient.from('chat_notice_reads').select('message_id,read_at').order('message_id').range(off,off+199);if(!still())return;if(error)throw error;for(const row of data||[]){ids.push(row.message_id);inboxRememberRead('chat:'+row.message_id,row.read_at,true)}if(!data||data.length<200)break}
  for(const id of ids){cloudBellChatSeen.add(id);cloudBellChatPending.delete(id)}cloudBellStore();cloudBellChatReady=true;updateInboxBadges();if($('inboxDialog').open&&inboxView==='notices')cloudOpenNotices(true);
 }catch(e){console.warn('KlauKur: paziņojumu statuss nav ielādēts',e)}
 finally{if(still()){cloudBellLoading=false;cloudBellSync()}}
}
async function cloudBellSync(){
 if(!cloudUser||!cloudClient||cloudBellSyncing)return;
 const uid=cloudUser.id,v=cloudBellVersion,still=()=>cloudUser?.id===uid&&v===cloudBellVersion;cloudBellSyncing=true;
 try{
  if(cloudChatReady){
   const valid=new Set(cloudChatMessages.map(m=>m.id));for(const id of cloudBellChatPending)if(!valid.has(id))cloudBellChatPending.delete(id);
   try{while(still()&&cloudBellChatPending.size){const ids=[...cloudBellChatPending].slice(0,100);const {error}=await cloudClient.from('chat_notice_reads').upsert(ids.map(message_id=>({message_id})),{onConflict:'user_id,message_id',ignoreDuplicates:true,defaultToNull:false});if(!still())return;if(error)throw error;for(const id of ids)cloudBellChatPending.delete(id);cloudBellStore()}}catch(e){console.warn('KlauKur: ziņu paziņojumi vēl nav sinhronizēti',e)}
  }
  if(still()&&cloudWatchReady){
   const valid=new Set(cloudWatchNotices.map(n=>n.id));for(const id of cloudBellWatchPending)if(!valid.has(id))cloudBellWatchPending.delete(id);
   try{while(still()&&cloudBellWatchPending.size){const ids=[...cloudBellWatchPending].slice(0,100),now=new Date().toISOString();const {error}=await cloudClient.from('product_watch_notices').update({read_at:now}).in('id',ids).is('read_at',null);if(!still())return;if(error)throw error;for(const id of ids)cloudBellWatchPending.delete(id);cloudWatchNotices=cloudWatchNotices.map(n=>ids.includes(n.id)?{...n,read_at:n.read_at||now}:n);cloudBellStore()}}catch(e){console.warn('KlauKur: produktu paziņojumi vēl nav sinhronizēti',e)}
  }
  if(still()){cloudBellStore();updateInboxBadges()}
 }finally{if(still())cloudBellSyncing=false}
}
function cloudChatUnread(){return cloudChatMessages.filter(m=>m.sender_id!==cloudUser?.id&&!m.read_at)}
function cloudChatPeer(t){return (t.buyer_id===cloudUser?.id?t.seller_name:t.buyer_name)||'KlauKur lietotājs'}
function cloudChatPeerRole(t){return t.buyer_id===cloudUser?.id?'Pārdevējs':'Pircējs'}
function cloudChatThread(id){return cloudChatThreads.find(t=>t.id===id)}
function cloudChatCurrent(){const t=cloudChatTarget;if(!t)return null;return cloudChatThreads.find(x=>x.buyer_id===t.buyer_id&&x.seller_id===t.seller_id)||t}
function cloudChatRows(){return cloudChatThreads.map(t=>{const ms=cloudChatMessages.filter(m=>m.thread_id===t.id);return {t,last:ms.at(-1),unread:ms.filter(m=>m.sender_id!==cloudUser?.id&&!m.read_at).length}}).filter(x=>x.last).sort((a,b)=>Date.parse(b.last.created_at)-Date.parse(a.last.created_at))}
async function cloudChatLoad(){
 if(!cloudUser||!cloudClient||navigator.onLine===false||cloudChatLoading||cloudChatSending||cloudChatReading)return;
 const uid=cloudUser.id,v=++cloudChatVersion;cloudChatLoading=true;
 const still=()=>cloudUser?.id===uid&&v===cloudChatVersion;
 async function scan(table,cols){let all=[];for(let off=0;;off+=200){const {data,error}=await cloudClient.from(table).select(cols).order('created_at',{ascending:true}).order('id').range(off,off+199);if(!still())return null;if(error)throw error;all.push(...(data||[]));if(!data||data.length<200)return all}}
 try{
  const [threads,msgs]=await Promise.all([scan('chat_threads',CLOUD_THREAD_COLS),scan('chat_messages',CLOUD_MSG_COLS)]);
  if(!still()||!threads||!msgs)return;
  const changed=!cloudChatReady||JSON.stringify(threads)!==JSON.stringify(cloudChatThreads)||JSON.stringify(msgs)!==JSON.stringify(cloudChatMessages);
  const hadError=cloudChatError==='Neizdevās ielādēt saraksti. Mēģini vēlreiz.';
  cloudChatThreads=threads;cloudChatMessages=msgs;cloudChatReady=true;cloudBellLoadChatReads();cloudBellSync();if(hadError)cloudChatError='';
  updateInboxBadges();if($('inboxDialog').open){if((inboxView==='cloudChats'||inboxView==='cloudChat')&&(changed||hadError))cloudChatRender(true);else if(inboxView==='notices'&&changed)cloudOpenNotices(true)}
 }catch(e){if(still()){cloudChatError='Neizdevās ielādēt saraksti. Mēģini vēlreiz.';if($('inboxDialog').open&&['cloudChats','cloudChat'].includes(inboxView))cloudChatRender(true)}}
 finally{if(still()){cloudChatLoading=false;cloudChatMarkRead()}}
}
function cloudChatOpenDialog(){inboxSwipeReset();const dlg=$('inboxDialog');dlg.classList.remove('notices-view');inboxShow()}
function cloudOpenChats(){if(!cloudUser)return;cloudChatTarget=null;cloudChatDraft='';cloudChatError='';inboxView='cloudChats';cloudChatOpenDialog();cloudChatRender();cloudChatLoad()}
function cloudChatOpenThread(id){const t=cloudChatThread(id);if(!t||!cloudUser)return;cloudChatOpen(t,'','')}
function cloudChatOpen(t,context,draft){
 if(!cloudUser||!t||t.buyer_id===t.seller_id||![t.buyer_id,t.seller_id].includes(cloudUser.id))return;
 cloudChatTarget={...t,context:String(context||'').slice(0,200)};cloudChatDraft=String(draft||'').slice(0,2000);cloudChatError='';inboxView='cloudChat';cloudChatOpenDialog();cloudChatRender();cloudChatLoad();cloudChatMarkRead();
}
function cloudChatProduct(i,draft=''){
 const p=db.products[i];if(!cloudUser||!p?.cloud||p.sellerId===cloudUser.id)return;
 const existing=cloudChatThreads.find(t=>t.buyer_id===cloudUser.id&&t.seller_id===p.sellerId);
 const t=existing||{buyer_id:cloudUser.id,seller_id:p.sellerId,buyer_name:(cloudProfile?.display_name?.trim()||'Pircējs').slice(0,200),seller_name:String(p.seller||'Pārdevējs').slice(0,200),product_id:p.cloudId,reservation_id:null};
 cloudChatOpen(t,p.name,draft);
}
function cloudChatReservation(id){
 const o=cloudOrderById(id);if(!o||!cloudUser||![o.buyer_id,o.seller_id].includes(cloudUser.id))return;
 const t=cloudChatThreads.find(t=>t.buyer_id===o.buyer_id&&t.seller_id===o.seller_id)||{buyer_id:o.buyer_id,seller_id:o.seller_id,buyer_name:o.buyer_name||'Pircējs',seller_name:o.seller_name||'Pārdevējs',product_id:null,reservation_id:o.id};
 cloudChatOpen(t,o.product_name,'');
}
function cloudChatCloseOrBack(){cloudOpenChats()}
function cloudChatRender(preserve=false){
 const dlg=$('inboxDialog');if(!dlg.open||!cloudUser)return;
 const tabFocused=preserve&&document.activeElement?.dataset?.inboxView,old=$('cloudChatInput'),focused=preserve&&document.activeElement===old,sel=focused?[old.selectionStart,old.selectionEnd]:null;
 if(preserve&&old)cloudChatDraft=old.value;
 const t=cloudChatCurrent(),isChat=inboxView==='cloudChat'&&!!t;
 let body='',bottom='',title=isChat?cloudChatPeer(t):'Sarakste';
 const err=cloudChatError?'<p class="cloud-status" role="status">'+esc(cloudChatError)+'</p><button class="edit-repeat" onclick="cloudChatLoad()">Atjaunot</button>':'';
 if(!isChat){
  const rows=cloudChatRows();
  body=err+(rows.length?rows.map(({t,last,unread})=>'<button class="inbox-card '+(unread?'unread':'')+'" data-id="'+esc(t.id)+'" onclick="cloudChatOpenThread(this.dataset.id)"><span class="inbox-avatar">'+esc(cloudChatPeer(t).slice(0,1).toUpperCase())+'</span><span><strong>'+esc(cloudChatPeer(t))+'</strong><small>'+esc(cloudChatPeerRole(t))+(last.context?' · '+esc(last.context):'')+'</small><small>'+esc((last.sender_id===cloudUser.id?'Tu: ':'')+last.body.slice(0,140))+' · '+esc(timeLabel(last.created_at))+'</small></span>'+(unread?'<span class="sell-count">'+unread+'</span>':'')+'</button>').join(''):cloudChatReady?'<div class="inbox-empty">Vēl nav ziņu.<p>Atver produktu vai rezervāciju un izvēlies Rakstīt.</p><button onclick="closeInbox();go(0)">Atrast produktus</button></div>':'<p>Ielādē saraksti…</p>');
 }else {
  const ms=t.id?cloudChatMessages.filter(m=>m.thread_id===t.id):[],context=cloudChatTarget?.context||ms.at(-1)?.context||'';
  body=err+'<div class="chat-context"><strong>'+esc(context||'Sarakste')+'</strong><br><small>'+esc(cloudChatPeerRole(t))+'</small></div>'+(ms.length?ms.map(m=>'<div class="chat-row '+(m.sender_id===cloudUser.id?'mine':'')+'"><div class="chat-bubble">'+(m.context?'<small class="chat-product-context">'+esc(m.context)+'</small>':'')+esc(m.body)+'<small>'+esc(timeLabel(m.created_at))+(m.sender_id===cloudUser.id&&m.read_at?' · Izlasīts':'')+'</small></div></div>').join(''):'<p class="inbox-empty">'+(cloudChatReady?'Uzsāc saraksti.':'Ielādē ziņas…')+'</p>');
  const quick=t.seller_id===cloudUser.id?['Produkts ir sagatavots.','Lūdzu, paziņo, kad būsi klāt.','Varam vienoties par citu laiku.']:['Vai vēl ir pieejams?','Kur tieši jāiebrauc?','Būšu pēc 15 minūtēm.','Nedaudz kavēšos.'];
  bottom='<div class="chat-bottom"><div class="chat-quick">'+quick.map(q=>'<button type="button" data-quick="'+esc(q)+'" onclick="cloudChatFill(this.dataset.quick)" '+(cloudChatSending?'disabled':'')+'>'+esc(q)+'</button>').join('')+'</div><form class="chat-form" onsubmit="cloudChatSubmit(event)"><textarea id="cloudChatInput" onkeydown="chatEnterSend(event)" aria-label="Ziņas teksts" placeholder="Raksti ziņu…" rows="2" maxlength="2000" required '+(cloudChatSending?'disabled':'')+'>'+esc(cloudChatDraft)+'</textarea><button type="submit" '+(cloudChatSending?'disabled':'')+'>'+(cloudChatSending?'Sūtām…':'Sūtīt')+'</button></form></div>';
 }
 dlg.innerHTML='<div class="inbox-layout">'+(isChat?'<div class="inbox-top"><button type="button" onclick="cloudChatCloseOrBack()" aria-label="Atpakaļ uz sarakstēm">‹</button><strong>'+esc(title)+'</strong></div>':inboxTabsHTML('chats'))+'<div class="inbox-content" id="inboxContent">'+body+'</div>'+bottom+'</div>';
 if(tabFocused)$(tabFocused==='notices'?'inboxNoticesTab':'inboxChatsTab')?.focus({preventScroll:true});
 if(isChat){const content=$('inboxContent');if(content)content.scrollTop=content.scrollHeight;if(focused&&$('cloudChatInput')){$('cloudChatInput').focus();if(sel)$('cloudChatInput').setSelectionRange(...sel)}}
}
function cloudChatFill(value){if(cloudChatSending)return;const input=$('cloudChatInput');if(input){input.value=value;cloudChatDraft=value;input.focus()}}
async function cloudChatSubmit(e){
 e.preventDefault();if(!cloudUser||!cloudClient||cloudChatSending||!cloudChatTarget)return;
 const msg=String($('cloudChatInput')?.value||'').trim();if(!msg||msg.length>2000)return;
 const uid=cloudUser.id,auth=cloudAuthGeneration,target=cloudChatTarget;let t=cloudChatCurrent();
 const still=()=>cloudUser?.id===uid&&cloudAuthGeneration===auth;
 cloudChatDraft=msg;cloudChatSending=true;cloudChatError='';cloudChatVersion++;cloudChatLoading=false;cloudChatRender();
 try{
  if(!t.id){
   const lookup=()=>cloudClient.from('chat_threads').select(CLOUD_THREAD_COLS).eq('buyer_id',t.buyer_id).eq('seller_id',t.seller_id).maybeSingle();
   let {data,error}=await lookup();if(error)throw error;if(!still())return;
   if(!data){const result=await cloudClient.from('chat_threads').insert({buyer_id:t.buyer_id,seller_id:t.seller_id,product_id:t.product_id||null,reservation_id:t.reservation_id||null,buyer_name:t.buyer_name,seller_name:t.seller_name}).select(CLOUD_THREAD_COLS).single();
    if(result.error){const retry=await lookup();if(retry.error||!retry.data)throw result.error;data=retry.data}else data=result.data;
   }
   if(!still())return;t=data;cloudChatThreads=[...cloudChatThreads.filter(x=>x.id!==t.id),t];
  }
  const {data,error}=await cloudClient.from('chat_messages').insert({thread_id:t.id,body:msg,context:target.context||''}).select(CLOUD_MSG_COLS).single();if(error)throw error;if(!still())return;
  cloudChatMessages=[...cloudChatMessages.filter(x=>x.id!==data.id),data].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)||a.id.localeCompare(b.id));
  if(cloudChatTarget===target){cloudChatTarget={...t,context:target.context};cloudChatDraft=''}
 }catch(e){if(still()&&cloudChatTarget===target)cloudChatError='Ziņu neizdevās nosūtīt. Pārbaudi savienojumu un mēģini vēlreiz.'}
 finally{if(still()){cloudChatSending=false;updateInboxBadges();if($('inboxDialog').open&&['cloudChats','cloudChat'].includes(inboxView))cloudChatRender();cloudChatLoad()}}
}
async function cloudChatMarkRead(){
 if(!cloudUser||cloudChatReading||cloudChatSending||document.hidden||!$('inboxDialog').open||inboxView!=='cloudChat')return;
 const t=cloudChatCurrent();if(!t?.id)return;const ids=cloudChatUnread().filter(m=>m.thread_id===t.id).map(m=>m.id);if(!ids.length)return;
 const uid=cloudUser.id,auth=cloudAuthGeneration,still=()=>cloudUser?.id===uid&&cloudAuthGeneration===auth;cloudChatReading=true;
 try{const now=new Date().toISOString();for(let i=0;i<ids.length;i+=100){const part=ids.slice(i,i+100),{error}=await cloudClient.from('chat_messages').update({read_at:now}).in('id',part).is('read_at',null);if(error)throw error;if(!still())return;cloudChatMessages=cloudChatMessages.map(m=>part.includes(m.id)?{...m,read_at:now}:m)}updateInboxBadges()}
 catch(e){}finally{if(still())cloudChatReading=false}
}
function cloudChatNoticeHTML(){return cloudChatRows().filter(x=>x.unread).map(({t,unread})=>({t,unread,last:cloudChatMessages.filter(m=>m.thread_id===t.id&&m.sender_id!==cloudUser?.id&&!m.read_at).at(-1)})).filter(x=>x.last).map(({t,last,unread})=>'<button class="inbox-card notification-row" data-id="'+esc(t.id)+'" onclick="cloudChatOpenThread(this.dataset.id)"><span class="inbox-avatar">💬</span><span><strong>'+esc(cloudChatPeer(t))+' · '+unread+' jauna'+(unread===1?' ziņa':'s ziņas')+'</strong><small>'+esc(last.body.slice(0,140))+'</small></span>'+noticeTime(last.created_at)+'</button>').join('')}


const cloudReviewPromptQueue=new Set();
let cloudReviews=[],cloudRatingSummary=new Map(),cloudRatingKnown=new Set(),cloudReviewReady=false,cloudReviewLoading=false,cloudReviewVersion=0,cloudReviewError=false,cloudReviewTarget=null,cloudReviewRating=0,cloudReviewBusy=false,cloudMyReviewsOpen=false;
const CLOUD_REVIEW_COLS='id,reservation_id,reviewer_id,reviewee_id,reviewee_role,rating,comment,created_at';
function resetCloudReviews(){
 cloudReviewPromptQueue.clear();cloudReviewVersion++;cloudReviews=[];cloudRatingSummary.clear();cloudRatingKnown.clear();cloudReviewReady=false;cloudReviewLoading=false;cloudReviewError=false;cloudReviewTarget=null;cloudReviewRating=0;cloudReviewBusy=false;cloudMyReviewsOpen=false;
 const dlg=$('cloudReviewDialog');if(dlg?.open)dlg.close();
}
function cloudRatingText(uid,role,showEmpty=false){
 const r=cloudRatingSummary.get(uid+':'+role),count=Number(r?.review_count)||0,sum=Number(r?.rating_sum)||0;
 if(count>0)return '★ '+(sum/count).toFixed(1).replace('.',',')+' ('+count+')';
 if(!showEmpty)return '';
 return cloudRatingKnown.has(uid)?'Vēl nav vērtējumu':cloudReviewError?'Vērtējums nav pieejams':'Ielādē vērtējumu…';
}
function cloudRatingHTML(uid,role,showEmpty=false){
 if(!uid)return '';
 const txt=cloudRatingText(uid,role,showEmpty);
 return '<span class="cloud-rating-badge" data-rating-user="'+esc(uid)+'" data-rating-role="'+esc(role)+'" data-rating-empty="'+(showEmpty?'true':'false')+'" aria-label="'+esc(txt?role==='buyer'?'Pircēja vērtējums: '+txt:'Pārdevēja vērtējums: '+txt:'')+'">'+esc(txt)+'</span>';
}
function cloudReviewMine(id){return cloudReviews.find(r=>r.reservation_id===id&&r.reviewer_id===cloudUser?.id)}
function cloudReviewReceivedHTML(){
 const items=cloudReviews.filter(r=>r.reviewee_id===cloudUser?.id).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
 const roleLabel=r=>r.reviewee_role==='seller'?'Kā pārdevējam':'Kā pircējam';
 return '<h3>Mani vērtējumi</h3><div class="cloud-my-rating-grid"><div><small>Pircējs</small>'+cloudRatingHTML(cloudUser.id,'buyer',true)+'</div><div><small>Pārdevējs</small>'+cloudRatingHTML(cloudUser.id,'seller',true)+'</div></div>'+
 (cloudReviewError?'<p class="profile-note">Neizdevās atjaunot vērtējumus. <button type="button" class="edit-repeat" onclick="cloudLoadReviews()">Atjaunot</button></p>':'')+
 '<details class="seller-history-fold" '+(cloudMyReviewsOpen?'open':'')+' ontoggle="cloudMyReviewsOpen=this.open"><summary><span>Saņemtās atsauksmes</span><span class="sell-count">'+items.length+'</span></summary>'+
 (items.length?items.map(r=>'<div class="review-card"><small>'+esc(roleLabel(r))+' · '+esc(timeLabel(r.created_at))+'</small><p class="review-stars-display" aria-label="'+r.rating+' no 5">'+starText(Number(r.rating))+'</p>'+(r.comment?'<p class="cloud-review-comment">'+esc(r.comment)+'</p>':'')+'<small>✓ Pabeigta rezervācija</small></div>').join(''):cloudReviewReady?'<p class="sell-empty">Vēl nav saņemtu atsauksmju.</p>':'<p>Ielādē atsauksmes…</p>')+'</details>';
}
function cloudPaintRatings(reviewsChanged=false){
 document.querySelectorAll('[data-rating-user]').forEach(el=>{const txt=cloudRatingText(el.dataset.ratingUser,el.dataset.ratingRole,el.dataset.ratingEmpty==='true');el.textContent=txt;el.setAttribute('aria-label',txt?(el.dataset.ratingRole==='buyer'?'Pircēja vērtējums: ':'Pārdevēja vērtējums: ')+txt:'')});
 const mine=$('cloudMyRatings');if(mine&&cloudUser)mine.innerHTML=cloudReviewReceivedHTML();
 if(reviewsChanged)cloudPaintOrders();
}
async function cloudLoadReviews(){
 if(!cloudUser||!cloudClient||cloudReviewLoading||cloudReviewBusy)return;
 const uid=cloudUser.id,v=++cloudReviewVersion;cloudReviewLoading=true;
 const still=()=>cloudUser?.id===uid&&v===cloudReviewVersion;
 try{
  let reviews=[];
  for(let off=0;;off+=200){
   const {data,error}=await cloudClient.from('transaction_reviews').select(CLOUD_REVIEW_COLS).order('created_at',{ascending:false}).order('id').range(off,off+199);
   if(!still())return;if(error)throw error;reviews.push(...(data||[]));if(!data||data.length<200)break;
  }
  const ids=[...new Set([uid,...db.products.filter(p=>p.cloud&&p.active).map(p=>p.sellerId),...cloudOrders.flatMap(o=>[o.buyer_id,o.seller_id]),...cloudFollows.map(f=>f.seller_id),publicSeller?.kind==='cloud-seller'?publicSeller.sellerId:null].filter(Boolean))],summaries=[];
  for(let off=0;off<ids.length;off+=100){
   const {data,error}=await cloudClient.from('user_rating_summary').select('user_id,role,review_count,rating_sum').in('user_id',ids.slice(off,off+100));
   if(!still())return;if(error)throw error;summaries.push(...(data||[]));
  }
  if(!still())return;
  const changed=!cloudReviewReady||cloudReviewError||JSON.stringify(reviews)!==JSON.stringify(cloudReviews);
  cloudReviews=reviews;cloudRatingSummary=new Map(summaries.map(r=>[r.user_id+':'+r.role,r]));cloudRatingKnown=new Set(ids);cloudReviewReady=true;cloudReviewError=false;
  cloudPaintRatings(changed);
 }catch(e){if(still()){cloudReviewError=true;cloudPaintRatings(true)}}
 finally{if(still())cloudReviewLoading=false}
}
// Only new completions observed in the active account are prompted, never old history.
function cloudQueueCompletedReviews(previous,rows){
 const uid=cloudUser?.id;if(!uid)return;
 const before=new Map(previous.map(o=>[o.id,o.status]));
 for(const o of rows)if(o.status==='received'&&before.get(o.id)==='confirmed'&&[o.buyer_id,o.seller_id].includes(uid))cloudReviewPromptQueue.add(o.id);
}
function cloudReviewPromptTick(){
 if(!cloudUser||!cloudReviewPromptQueue.size||document.hidden||cloudOrdersBusy||cloudOrdersError||cloudOrderAction||!cloudReviewReady||cloudReviewLoading||cloudReviewError||cloudReviewBusy||!cloudPaymentTestReady||cloudPaymentTestLoading)return;
 for(const id of cloudReviewPromptQueue){
  const o=cloudOrderById(id);
  if(!cloudReviewAllowed(o)){cloudReviewPromptQueue.delete(id);continue}
  const payment=cloudPaymentTests.get(id);
  if(payment&&payment.status!=='captured')continue;
  const pickup=$('pickupVerifyDialog');
  if(pickup?.open&&pickup.dataset.seller==='1'&&pickup.dataset.reservationId===id)laukurReceiptClose();
  if(document.querySelector('dialog[open]'))return;
  cloudOpenReview(id);return;
 }
}
function cloudReviewAllowed(o){return !!cloudUser&&!!o&&o.status==='received'&&[o.buyer_id,o.seller_id].includes(cloudUser.id)&&!cloudReviewMine(o.id)}
function cloudReviewAction(o,seller){
 if(o.status!=='received')return '';
 const mine=cloudReviewMine(o.id);if(mine)return '<span class="cloud-review-done" aria-label="Tavs vērtējums '+mine.rating+' no 5">Novērtēts · '+starText(Number(mine.rating))+'</span>';
 if(!cloudReviewReady)return cloudReviewError?'<button type="button" class="edit-repeat" onclick="cloudLoadReviews()">Mēģināt vēlreiz</button>':'<small role="status">Ielādē vērtējumu…</small>';
 return '<button type="button" class="cloud-review-button" data-id="'+esc(o.id)+'" onclick="cloudOpenReview(this.dataset.id)">★ Novērtēt '+(seller?'pircēju':'pārdevēju')+'</button>';
}
function cloudOpenReview(id){
 const o=cloudOrderById(id);if(cloudReviewBusy||!cloudReviewAllowed(o))return;
 const asSeller=o.seller_id===cloudUser.id;
 cloudReviewTarget={id:o.id,user:cloudUser.id};cloudReviewRating=0;
 const dlg=$('cloudReviewDialog');
 dlg.innerHTML='<div class="review-top"><strong>Novērtēt '+(asSeller?'pircēju':'pārdevēju')+'</strong><button type="button" aria-label="Aizvērt" onclick="cloudCloseReview()">✕</button></div><form class="review-body" onsubmit="cloudSubmitReview(event)"><h2>'+esc(asSeller?o.buyer_name:o.seller_name)+'</h2><p class="review-context">'+esc(o.icon)+' '+esc(o.product_name)+' · Saņemts</p><div class="review-stars" role="group" aria-label="Vērtējums no 1 līdz 5">'+[1,2,3,4,5].map(n=>'<button type="button" data-cloud-star="'+n+'" aria-label="'+n+' no 5 zvaigznēm" aria-pressed="false" onclick="cloudSelectRating('+n+')">☆</button>').join('')+'</div><p class="review-label" id="cloudReviewLabel">Izvēlies vērtējumu</p><label for="cloudReviewComment">Komentārs (nav obligāts)</label><textarea id="cloudReviewComment" placeholder="Dalies pieredzē…" maxlength="500"></textarea><p class="profile-note">Vidējais vērtējums ir redzams KlauKur lietotājiem. Komentāru redz tikai darījuma dalībnieki.</p><button id="cloudReviewSubmit" class="wide" type="submit" disabled>Saglabāt atsauksmi</button><small id="cloudReviewStatus" class="cloud-status" role="status"></small></form>';
 if(!dlg.open)laukurShowModal(dlg);
 cloudReviewPromptQueue.delete(id);
}
function cloudCloseReview(){if(cloudReviewBusy)return;cloudReviewTarget=null;const dlg=$('cloudReviewDialog');if(dlg?.open)dlg.close()}
function cloudSelectRating(n){
 if(cloudReviewBusy||![1,2,3,4,5].includes(n))return;cloudReviewRating=n;
 document.querySelectorAll('#cloudReviewDialog [data-cloud-star]').forEach(b=>{const value=Number(b.dataset.cloudStar);b.classList.toggle('selected',value<=n);b.textContent=value<=n?'★':'☆';b.setAttribute('aria-pressed',String(value===n))});
 $('cloudReviewLabel').textContent=['','Ļoti slikti','Slikti','Apmierinoši','Labi','Izcili'][n];$('cloudReviewSubmit').disabled=false;
}
async function cloudSubmitReview(e){
 e.preventDefault();const target=cloudReviewTarget,o=target&&cloudOrderById(target.id);
 if(cloudReviewBusy||!target||target.user!==cloudUser?.id||!cloudReviewAllowed(o)||!Number.isInteger(cloudReviewRating)||cloudReviewRating<1||cloudReviewRating>5)return;
 const uid=cloudUser.id,auth=cloudAuthGeneration,btn=$('cloudReviewSubmit'),status=$('cloudReviewStatus'),comment=String($('cloudReviewComment')?.value||'').trim().slice(0,500);
 const still=()=>cloudUser?.id===uid&&cloudAuthGeneration===auth;
 cloudReviewBusy=true;cloudReviewVersion++;cloudReviewLoading=false;btn.disabled=true;status.textContent='Saglabājam…';
 try{
  let {data,error}=await cloudClient.from('transaction_reviews').insert({reservation_id:target.id,rating:cloudReviewRating,comment}).select(CLOUD_REVIEW_COLS).single();
  if(error){
   const check=await cloudClient.from('transaction_reviews').select(CLOUD_REVIEW_COLS).eq('reservation_id',target.id).eq('reviewer_id',uid).maybeSingle();
   if(check.error||!check.data)throw error;data=check.data;
  }
  if(!still())return;
  cloudReviews=[data,...cloudReviews.filter(r=>r.id!==data.id)];cloudReviewBusy=false;cloudCloseReview();cloudPaintRatings(true);
 }catch(err){if(still())status.textContent='Atsauksmi neizdevās saglabāt. Mēģini vēlreiz.'}
 finally{if(still()){cloudReviewBusy=false;btn.disabled=false;cloudLoadReviews()}}
}


let cloudFollows=[],cloudWatchKeywords=[],cloudWatchNotices=[],cloudWatchNames=new Map(),cloudWatchReady=false,cloudWatchLoading=false,cloudWatchVersion=0,cloudWatchBusy=false,cloudWatchReading=false,cloudWatchError='',cloudWatchMessage='',cloudFollowsOpen=false,cloudSeasonOpen=false;
const CLOUD_WATCH_NOTICE_COLS='id,product_id,seller_id,product_name,seller_name,icon,area,match_seller,match_product,created_at,delivered_at,read_at';
const SEASON_SUGGESTIONS=['Zemenes','Mellenes','Avenes','Gailenes','Baravikas','Āboli','Ķirši','Upenes','Kartupeļi','Medus'];
function resetCloudWatches(){
 cloudWatchVersion++;cloudFollows=[];cloudWatchKeywords=[];cloudWatchNotices=[];cloudWatchNames.clear();cloudWatchReady=false;cloudWatchLoading=false;cloudWatchBusy=false;cloudWatchReading=false;cloudWatchError='';cloudWatchMessage='';cloudFollowsOpen=false;cloudSeasonOpen=false;
}
function cloudWatchKeyword(value){return String(value||'').trim().normalize('NFC').toLocaleLowerCase('lv')}
function cloudFollowEntry(sid){return cloudFollows.find(f=>f.seller_id===sid)}
function cloudWatching(keyword){return cloudWatchKeywords.some(w=>w.keyword===cloudWatchKeyword(keyword))}
function cloudWatchUnread(){return cloudWatchNotices.filter(n=>cloudWatchNoticeUnread(n)&&!inboxDismissed.has('watch:'+n.id)).length}
function cloudFollowButton(sid){
 if(!sid||sid===cloudUser?.id)return '';
 const following=!!cloudFollowEntry(sid);
 return '<button type="button" class="favorite-button cloud-follow-button" data-watch-seller="'+esc(sid)+'" aria-pressed="'+following+'" onclick="cloudToggleFollow(this.dataset.watchSeller)" '+(!cloudWatchReady||cloudWatchBusy?'disabled':'')+'><span class="heart" aria-hidden="true">'+(following?'♥':'♡')+'</span>'+(following?'Sekoju':'Sekot')+'</button>';
}
function cloudProductWatchButton(name){
 const key=cloudWatchKeyword(name),active=cloudWatching(key);if(key.length<2||key.length>80)return '';
 return '<button type="button" class="wide cloud-product-watch-button" data-watch-keyword="'+esc(key)+'" aria-pressed="'+active+'" onclick="cloudToggleWatchKeyword(this.dataset.watchKeyword)" '+(!cloudWatchReady||cloudWatchBusy?'disabled':'')+'>'+(active?'✓ Paziņojumi par produktu ieslēgti':'🔔 Paziņot par jauniem šī produkta piedāvājumiem')+'</button>';
}
function cloudFollowName(sid){return cloudWatchNames.get(sid)||db.products.find(p=>p.cloud&&p.sellerId===sid)?.seller||'Pārdevējs'}
function cloudFollowProductIndex(sid){return db.products.findIndex((p,i)=>p.cloud&&p.sellerId===sid&&p.active&&offerVisible(i)&&cloudScheduleNow(p))}
function cloudOpenWatches(){
 if(!cloudUser){go(4);return}cloudSeasonOpen=true;go(4);const el=$('cloudSeasonWatches');if(el)el.scrollIntoView({block:'start',behavior:'smooth'});cloudLoadWatches();
}
function cloudRecentSellerRecommendations(){
 if(!cloudUser||!cloudOrdersReady||!cloudWatchReady)return [];
 const seen=new Set(cloudFollows.map(f=>f.seller_id));const result=[];
 for(const o of cloudOrders.filter(o=>o.buyer_id===cloudUser.id&&o.status==='received').sort((a,b)=>Date.parse(b.updated_at||b.created_at)-Date.parse(a.updated_at||a.created_at))){if(!o.seller_id||seen.has(o.seller_id)||o.seller_id===cloudUser.id)continue;seen.add(o.seller_id);result.push(o);if(result.length===3)break}
 return result;
}
function cloudRecentSellerHTML(){
 const recent=cloudRecentSellerRecommendations();if(!recent.length)return '';
 return '<div class="cloud-recent-sellers"><h4>Ieteikumi no taviem darījumiem</h4>'+recent.map(o=>'<div class="cloud-recent-seller-row"><button type="button" class="favorite-card-profile cloud-recent-seller-profile" data-order-id="'+esc(o.id)+'" onclick="cloudOpenSellerFromOrder(this.dataset.orderId)"><span class="favorite-avatar">'+esc(String(o.seller_name||'Pārdevējs').slice(0,1).toUpperCase())+'</span><span><strong>'+esc(o.seller_name||'Pārdevējs')+' ›</strong><small>Pēdējais darījums: '+esc(o.product_name)+'</small></span></button>'+cloudFollowButton(o.seller_id)+'</div>').join('')+'</div>';
}
function cloudWatchSettingsHTML(){
 const follows=cloudFollows.map(f=>{const name=cloudFollowName(f.seller_id),i=cloudFollowProductIndex(f.seller_id);
 return '<div class="favorite-card"><div class="favorite-card-top"><div class="favorite-card-profile"><span class="favorite-avatar">'+esc(name.slice(0,1).toUpperCase())+'</span><span><strong>'+esc(name)+'</strong><small>'+(i>=0?'Ir aktīvi piedāvājumi':marketCurrent?.scope.kind==='context'&&marketCurrent.scope.sellers.includes(f.seller_id)&&!marketTruncated?'Pašlaik nav aktīvu piedāvājumu':'Skatīt aktīvos piedāvājumus')+'</small></span></div><button type="button" class="favorite-card-remove" data-seller="'+esc(f.seller_id)+'" title="Pārtraukt sekot" aria-label="Pārtraukt sekot '+esc(name)+'" onclick="cloudToggleFollow(this.dataset.seller)" '+(cloudWatchBusy?'disabled':'')+'>♥</button></div><div class="favorite-notification-controls"><small>Jaunu produktu paziņojumi</small><button type="button" data-seller="'+esc(f.seller_id)+'" aria-pressed="'+f.alerts+'" onclick="cloudToggleFollowAlerts(this.dataset.seller)" '+(cloudWatchBusy?'disabled':'')+'>'+(f.alerts?'🔔 Ieslēgti':'Izslēgti')+'</button></div>'+'<button class="edit-repeat" type="button" data-seller="'+esc(f.seller_id)+'" onclick="cloudOpenFollowedSeller(this.dataset.seller)">Skatīt pārdevēju ›</button></div>';
 }).join('');
 const words=cloudWatchKeywords.map(w=>'<div class="cloud-watch-row"><span>'+esc(automaticProductIcon(w.keyword))+' '+esc(w.keyword.slice(0,1).toLocaleUpperCase('lv')+w.keyword.slice(1))+'</span><button type="button" class="edit-repeat" data-keyword="'+esc(w.keyword)+'" aria-label="Noņemt '+esc(w.keyword)+'" onclick="cloudToggleWatchKeyword(this.dataset.keyword)" '+(cloudWatchBusy?'disabled':'')+'>Noņemt</button></div>').join('');
 const suggestions=SEASON_SUGGESTIONS.map(name=>{const key=cloudWatchKeyword(name),active=cloudWatching(key);return '<button type="button" class="cloud-watch-chip '+(active?'selected':'')+'" data-keyword="'+esc(key)+'" aria-pressed="'+active+'" onclick="cloudToggleWatchKeyword(this.dataset.keyword)" '+(!cloudWatchReady||cloudWatchBusy?'disabled':'')+'>'+esc(automaticProductIcon(name))+' '+esc(name)+(active?' ✓':'')+'</button>'}).join('');
 return '<details class="favorite-section" '+(cloudFollowsOpen?'open':'')+' ontoggle="cloudFollowsOpen=this.open"><summary><span aria-hidden="true" class="cloud-watch-heart">♥</span><span>Iecienītākie pārdevēji</span><span class="sell-count">'+cloudFollows.length+'</span></summary>'+(follows||'<p class="sell-empty">'+(cloudWatchReady?'Atver pārdevēja profilu un izvēlies „Sekot”.':'Ielādē iecienītākos pārdevējus…')+'</p>')+cloudRecentSellerHTML()+'</details><details id="cloudSeasonWatches" class="favorite-section" '+(cloudSeasonOpen?'open':'')+' ontoggle="cloudSeasonOpen=this.open"><summary><span aria-hidden="true">🔔</span><span>Sezonas produktu paziņojumi</span><span class="sell-count">'+cloudWatchKeywords.length+'</span></summary><p class="profile-note">Saņem paziņojumu, kad izvēlētais produkts kļūst pieejams kartē Latvijā.</p><div class="cloud-watch-chips">'+suggestions+'</div><form class="cloud-watch-form" onsubmit="cloudAddWatchKeyword(event)"><label for="cloudWatchKeyword">Pievieno savu produktu</label><div><input id="cloudWatchKeyword" maxlength="80" placeholder="Piemēram, brūklenes" required '+(!cloudWatchReady||cloudWatchBusy?'disabled':'')+'><button type="submit" '+(!cloudWatchReady||cloudWatchBusy?'disabled':'')+'>Pievienot</button></div></form>'+(words?'<div class="cloud-watch-list"><small>Sekoju produktiem</small>'+words+'</div>':'<p class="sell-empty">Vēl nav izvēlētu produktu.</p>')+'</details>'+(cloudWatchError?'<p class="cloud-status" role="status">'+esc(cloudWatchError)+' <button type="button" class="edit-repeat" onclick="cloudLoadWatches()">Atjaunot</button></p>':'')+(cloudWatchMessage?'<p class="cloud-status" role="status">'+esc(cloudWatchMessage)+'</p>':'');
}
function cloudPaintWatches(settingsChanged=false){
 document.querySelectorAll('[data-watch-seller]').forEach(el=>{const active=!!cloudFollowEntry(el.dataset.watchSeller);el.setAttribute('aria-pressed',String(active));el.disabled=!cloudWatchReady||cloudWatchBusy;el.innerHTML='<span class="heart" aria-hidden="true">'+(active?'♥':'♡')+'</span>'+(active?'Sekoju':'Sekot')});
 document.querySelectorAll('[data-watch-keyword]').forEach(el=>{const active=cloudWatching(el.dataset.watchKeyword);el.setAttribute('aria-pressed',String(active));el.disabled=!cloudWatchReady||cloudWatchBusy;el.textContent=active?'✓ Paziņojumi par produktu ieslēgti':'🔔 Paziņot par jauniem šī produkta piedāvājumiem'});
 const card=$('cloudWatchSettings');
 if(settingsChanged&&card&&cloudUser){const input=$('cloudWatchKeyword'),draft=input?.value||'',focus=document.activeElement===input;card.innerHTML=cloudWatchSettingsHTML();const next=$('cloudWatchKeyword');if(next){next.value=draft;if(focus&&!next.disabled)next.focus()}}
 updateInboxBadges();
}
async function cloudLoadWatches(){
 if(!cloudUser||!cloudClient||navigator.onLine===false||cloudWatchLoading||cloudWatchBusy||cloudWatchReading)return;
 const uid=cloudUser.id,v=++cloudWatchVersion;cloudWatchLoading=true;const still=()=>cloudUser?.id===uid&&v===cloudWatchVersion;
 try{
  const {error:refreshError}=await cloudClient.rpc('refresh_my_product_watch_notices');if(refreshError)throw refreshError;if(!still())return;
  const [f,w]=await Promise.all([cloudClient.from('seller_follows').select('seller_id,alerts,created_at').order('created_at',{ascending:false}),cloudClient.from('product_watches').select('keyword,created_at').order('keyword')]);
  if(!still())return;if(f.error)throw f.error;if(w.error)throw w.error;
  const names=new Map(),ids=(f.data||[]).map(x=>x.seller_id);
  for(let off=0;off<ids.length;off+=100){const {data,error}=await cloudClient.from('seller_public_profiles').select('seller_id,display_name,farm').in('seller_id',ids.slice(off,off+100));if(!still())return;if(error)throw error;for(const x of data||[])names.set(x.seller_id,x.farm?.trim()||x.display_name?.trim()||'Pārdevējs')}
  let notices=[];for(let off=0;;off+=200){const {data,error}=await cloudClient.from('product_watch_notices').select(CLOUD_WATCH_NOTICE_COLS).not('delivered_at','is',null).order('delivered_at',{ascending:false}).order('id').range(off,off+199);if(!still())return;if(error)throw error;notices.push(...(data||[]));if(!data||data.length<200)break}
  const settingsChanged=!cloudWatchReady||!!cloudWatchError||JSON.stringify(f.data||[])!==JSON.stringify(cloudFollows)||JSON.stringify(w.data||[])!==JSON.stringify(cloudWatchKeywords)||JSON.stringify([...names])!==JSON.stringify([...cloudWatchNames]);
  const noticesChanged=JSON.stringify(notices)!==JSON.stringify(cloudWatchNotices);
  cloudFollows=f.data||[];if(page===4&&settingsChanged)cloudLoadMarket(false);cloudWatchKeywords=w.data||[];cloudWatchNames=names;cloudWatchNotices=notices;cloudWatchReady=true;cloudWatchError='';cloudBellSync();
  cloudPaintWatches(settingsChanged);if(noticesChanged&&$('inboxDialog').open&&inboxView==='notices')cloudOpenNotices(true);
 }catch(e){if(still()){cloudWatchError='Neizdevās ielādēt paziņojumu iestatījumus.';cloudPaintWatches(true)}}
 finally{if(still())cloudWatchLoading=false}
}
async function cloudWatchMutate(work){
 if(!cloudUser||!cloudClient||!cloudWatchReady||cloudWatchBusy)return false;
 const uid=cloudUser.id,auth=cloudAuthGeneration,anchor=laukurPromptAnchor();const still=()=>cloudUser?.id===uid&&auth===cloudAuthGeneration;
 cloudWatchBusy=true;cloudWatchVersion++;cloudWatchLoading=false;cloudWatchMessage='';cloudPaintWatches(true);
 try{const {error}=await work();if(error)throw error;if(!still())return false;cloudWatchMessage='✓ Saglabāts.';return true}
 catch(e){if(still()){cloudWatchMessage='Neizdevās saglabāt izmaiņas. Mēģini vēlreiz.';if(!$('cloudWatchSettings'))laukurAlert(cloudWatchMessage,{anchor})}return false}
 finally{if(still()){cloudWatchBusy=false;cloudWatchReady=false;cloudPaintWatches(true);await cloudLoadWatches()}}
}
function cloudToggleFollow(sid){
 if(!sid||sid===cloudUser?.id)return;
 const f=cloudFollowEntry(sid);
 cloudWatchMutate(()=>f?cloudClient.from('seller_follows').delete().eq('seller_id',sid):cloudClient.from('seller_follows').insert({seller_id:sid,alerts:true}));
}
function cloudToggleFollowAlerts(sid){const f=cloudFollowEntry(sid);if(!f)return;cloudWatchMutate(()=>cloudClient.from('seller_follows').update({alerts:!f.alerts}).eq('seller_id',sid))}
function cloudToggleWatchKeyword(value){const key=cloudWatchKeyword(value);if(key.length<2||key.length>80)return;cloudWatchMutate(()=>cloudWatching(key)?cloudClient.from('product_watches').delete().eq('keyword',key):cloudClient.from('product_watches').insert({keyword:key}))}
async function cloudAddWatchKeyword(e){
 e.preventDefault();const input=$('cloudWatchKeyword'),key=cloudWatchKeyword(input?.value),uid=cloudUser?.id;if(key.length<2||key.length>80){cloudWatchMessage='Ievadi vismaz 2 un ne vairāk kā 80 rakstzīmes.';cloudPaintWatches(true);return}
 if(cloudWatching(key)){cloudWatchMessage='Šim produktam jau seko.';cloudPaintWatches(true);return}
 const ok=await cloudWatchMutate(()=>cloudClient.from('product_watches').insert({keyword:key}));
 if(ok&&uid===cloudUser?.id&&$('cloudWatchKeyword'))$('cloudWatchKeyword').value='';
}
function cloudWatchNoticeHTML(){
 if(!cloudWatchNotices.length)return '';
 return '<section class="cloud-watch-notice-section"><div class="cloud-watch-notice-heading"><h3>Jaunie piedāvājumi</h3></div>'+cloudWatchNotices.map(n=>'<button type="button" class="inbox-card notification-row '+(cloudWatchNoticeUnread(n)?'unread':'')+'" data-id="'+esc(n.id)+'" onclick="cloudOpenWatchNotice(this.dataset.id)"><span class="inbox-avatar">'+esc(n.icon)+'</span><span><strong>'+esc(n.product_name)+'</strong><small>'+esc(n.seller_name)+(n.area?' · '+esc(n.area):'')+'</small><small>'+esc(n.match_seller&&n.match_product?'Iecienītais pārdevējs · sezonas produkts':n.match_seller?'Iecienītais pārdevējs':'Sezonas produkts')+'</small></span>'+noticeTime(n.delivered_at||n.created_at)+(cloudWatchNoticeUnread(n)?'<span class="inbox-dot" aria-label="Nelasīts paziņojums"></span>':'')+'</button>').join('')+'</section>';
}
async function cloudOpenWatchNotice(id){
 const n=cloudWatchNotices.find(x=>x.id===id);if(!n||!cloudUser)return;const uid=cloudUser.id,epoch=cloudAuthGeneration,anchor=laukurPromptAnchor();
 if(cloudWatchNoticeUnread(n)){cloudBellWatchSeen.add(id);cloudBellWatchPending.add(id);cloudBellStore();cloudBellSync();updateInboxBadges()}if(cloudUser?.id!==uid)return;
 closeInbox();try{await marketLoadProductIds([n.product_id])}catch(e){if(cloudUser?.id===uid&&cloudAuthGeneration===epoch)laukurAlert('Piedāvājumu neizdevās ielādēt. Mēģini vēlreiz.',{anchor});return}if(cloudUser?.id!==uid||cloudAuthGeneration!==epoch)return;
 go(0);const i=db.products.findIndex((p,j)=>p.cloud&&p.cloudId===n.product_id&&offerVisible(j)&&cloudScheduleNow(p));
 if(i>=0)openProduct(i);else laukurAlert('Šis piedāvājums pašlaik vairs nav pieejams. Kartē vari apskatīt citus produktus.',{anchor});
}

function syncMapNavHeight(){const nav=$('nav');if(!nav||!document.body.classList.contains('nearby-map-mode'))return;const height=nav.getBoundingClientRect().height;if(height<=0)return;const value=Math.ceil(height)+'px';if(document.body.style.getPropertyValue('--map-nav-height')===value)return;document.body.style.setProperty('--map-nav-height',value);if(activeMap)activeMap.invalidateSize({pan:false})}
let responsiveMapFrame=0;
function syncResponsiveMapSize(){
 if(responsiveMapFrame)return;
 responsiveMapFrame=requestAnimationFrame(()=>{
  responsiveMapFrame=0;if(!activeMap||!activeMapElement||!document.body.classList.contains('nearby-map-mode'))return;
  const w=activeMapElement.clientWidth,h=activeMapElement.clientHeight,size=activeMap.getSize();
  if(w>0&&h>0&&(w!==size.x||h!==size.y))activeMap.invalidateSize({pan:false,debounceMoveend:true});
 });
}
/* Beta 0.32 – bounded, privacy-limited diagnostics. Automatic events never send exception messages or URLs. */
const diagnosticCategories={map:'Karte',route:'Maršruti',gps:'GPS',payment:'Maksājumi',reservation:'Rezervācijas',system:'Sistēma'};
const diagnosticActions={tiles:'Kartes fons',market:'Piedāvājumu ielāde',world:'Valstu kartes kopsavilkums',route:'Maršruta aprēķins',stops:'Brauciens ar pieturām',reroute:'Atlikušā ceļa pārrēķins',locate:'GPS kartē',start:'GPS sākumpunktam',seller_location:'Pārdevēja GPS',drive:'Brauciena GPS',receipt:'GPS saņemšanas brīdī',payment_load:'Maksājumu ielāde',authorize:'Maksājuma autorizācija / atbrīvošana',capture:'Norēķina pabeigšana',check:'Maksājuma pārbaude',reservations:'Rezervāciju ielāde',submit:'Rezervācijas nosūtīšana',status:'Rezervācijas statusa maiņa',javascript:'JavaScript kļūda',promise:'Neapstrādāta darbība',resource:'Resursa ielāde',manual:'Lietotāja ziņojums'};
const diagnosticCodes={failed:'Darbība neizdevās',network:'Savienojuma kļūda',timeout:'Beidzies gaidīšanas laiks',denied:'Atļauja nav piešķirta',unavailable:'Nav pieejams',invalid:'Nederīga atbilde',conflict:'Datu konflikts',permission:'Piekļuve liegta',exception:'Sistēmas kļūda',reported:'Lietotāja ziņots'};
const diagnosticSections={nearby:'Apkārtnē',route:'Pa ceļam',purchases:'Pirkumi',sell:'Pārdot',profile:'Profils',admin:'Administrēšana',other:'Cita'};
const diagnosticStatuses={new:'Jauna',reviewing:'Izskatīšanā',resolved:'Novērsta'};
const diagnosticPerf={world:['map','world'],market:['map','market'],reservations:['reservation','reservations'],route:['route','route'],stops:['route','stops']};
let diagnosticOwner='',diagnosticQueue=[],diagnosticSeen=new Map(),diagnosticSending=false,diagnosticRetryAt=0,diagnosticGeneration=0,diagnosticAdminCategory='all';
function diagnosticReset(){diagnosticGeneration++;diagnosticOwner=cloudUser?.id||'';diagnosticQueue=[];diagnosticSeen.clear();diagnosticSending=false;diagnosticRetryAt=0;diagnosticAdminCategory='all';const d=$('diagnosticReportDialog');if(d?.open)d.close()}
function diagnosticContext(){
 const ua=String(navigator.userAgent||''),browser=/Edg|Edge/i.test(ua)?'Edge':/SamsungBrowser/i.test(ua)?'Samsung':/Firefox|FxiOS/i.test(ua)?'Firefox':/Chrome|CriOS|Chromium/i.test(ua)?'Chrome':/Safari/i.test(ua)?'Safari':'Other';
 const device=/iPad|Tablet/i.test(ua)||/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1||/Android/i.test(ua)&&!/Mobile/i.test(ua)?'tablet':/Mobile|iPhone|Android/i.test(ua)?'phone':ua?'desktop':'unknown';
 return {section:['nearby','route','purchases','sell','profile','admin'][page]||'other',browser,device};
}
function diagnosticCode(error){
 if(navigator.onLine===false)return 'network';
 if(error?.name==='AbortError'||error?.name==='TimeoutError')return 'timeout';
 if(error?.code==='42501')return 'permission';
 if(error?.code==='23505')return 'conflict';
 if(error instanceof TypeError)return 'exception';
 return 'failed';
}
function diagnosticGpsCode(error){return error?.code===1?'denied':error?.code===3?'timeout':'unavailable'}
function diagnosticPayload(category,action,code,description=''){
 return {category,action,code,source:action==='manual'?'manual':'automatic',...diagnosticContext(),description:action==='manual'?String(description).trim().slice(0,500):''};
}
function diagnosticLog(category,action,code='failed'){
 try{
  if(!cloudUser||!cloudClient||!Object.hasOwn(diagnosticCategories,category)||!Object.hasOwn(diagnosticActions,action)||!Object.hasOwn(diagnosticCodes,code)||action==='manual'||code==='reported')return;
  if(diagnosticOwner!==cloudUser.id)diagnosticReset();
  const data=diagnosticPayload(category,action,code),key=[category,action,code,data.section].join(':'),now=Date.now();
  if(diagnosticSeen.has(key)&&now-diagnosticSeen.get(key)<300000)return;
  diagnosticSeen.set(key,now);if(diagnosticSeen.size>100)diagnosticSeen.delete(diagnosticSeen.keys().next().value);
  if(diagnosticQueue.length>=30)diagnosticQueue.shift();diagnosticQueue.push(data);void diagnosticFlush();
 }catch(e){} // diagnostics cannot disrupt the transaction or recursively log itself
}
async function diagnosticFlush(){
 if(!cloudUser||!cloudClient||diagnosticOwner!==cloudUser.id||diagnosticSending||!diagnosticQueue.length||navigator.onLine===false||Date.now()<diagnosticRetryAt)return;
 const uid=cloudUser.id,gen=diagnosticGeneration,still=()=>cloudUser?.id===uid&&gen===diagnosticGeneration;
 diagnosticSending=true;
 try{
  while(still()&&diagnosticQueue.length){
   const item=diagnosticQueue[0],{error}=await cloudClient.from('laukur_system_errors').insert(item);
   if(!still())return;
   if(error){diagnosticRetryAt=Date.now()+60000;return}
   if(diagnosticQueue[0]===item)diagnosticQueue.shift();
  }
 }catch(e){if(still())diagnosticRetryAt=Date.now()+60000}
 finally{if(still())diagnosticSending=false}
}
function diagnosticReportEntryHTML(){return '<button type="button" class="guide-entry" onclick="diagnosticReportOpen()"><span>⚠ Ziņot par lietotnes kļūdu</span><span aria-hidden="true">›</span></button>'}
function diagnosticReportOpen(){
 if(!cloudUser){guestLoginPrompt('Pieraksties, lai ziņotu par lietotnes kļūdu.');return}
 if(document.querySelector('dialog[open]'))return;
 let dlg=$('diagnosticReportDialog');if(!dlg){dlg=document.createElement('dialog');dlg.id='diagnosticReportDialog';dlg.className='review-dialog cloud-cancel-dialog';dlg.setAttribute('aria-labelledby','diagnosticReportTitle');document.body.appendChild(dlg)}
 dlg.dataset.uid=cloudUser.id;
 dlg.innerHTML='<form class="cloud-cancel-form" onsubmit="diagnosticReportSubmit(event)"><h3 id="diagnosticReportTitle">Ziņot par lietotnes kļūdu</h3><label for="diagnosticReportCategory">Kļūdas veids</label><select id="diagnosticReportCategory">'+Object.entries(diagnosticCategories).map(([v,l])=>'<option value="'+v+'">'+esc(l)+'</option>').join('')+'</select><label for="diagnosticReportText">Kas notika?</label><textarea id="diagnosticReportText" required minlength="5" maxlength="500" rows="5" placeholder="Apraksti problēmu un darbības, ar kurām to var atkārtot."></textarea><p class="profile-note">Neievadi vārdus, adreses, koordinātas, kartes datus, paroles vai citus sensitīvus datus. Ziņojumu redz tikai KlauKur administratori; žurnāla ieraksti tiek dzēsti pēc 90 dienām.</p><p id="diagnosticReportStatus" role="status"></p><button id="diagnosticReportSubmit" type="submit" class="wide">Nosūtīt ziņojumu</button><button type="button" class="reservation-cancel" onclick="this.closest(\'dialog\').close()">Aizvērt</button></form>';
 laukurShowModal(dlg);
}
async function diagnosticReportSubmit(e){
 e.preventDefault();const dlg=$('diagnosticReportDialog'),uid=cloudUser?.id,btn=$('diagnosticReportSubmit'),status=$('diagnosticReportStatus'),category=$('diagnosticReportCategory')?.value,desc=String($('diagnosticReportText')?.value||'').trim();
 if(!uid||dlg?.dataset.uid!==uid||!cloudClient||btn?.disabled||!Object.hasOwn(diagnosticCategories,category)||desc.length<5||desc.length>500)return;
 btn.disabled=true;status.textContent='Nosūtām…';const gen=diagnosticGeneration,still=()=>cloudUser?.id===uid&&gen===diagnosticGeneration&&dlg.open&&$('diagnosticReportStatus')===status;
 try{
  const {error}=await cloudClient.from('laukur_system_errors').insert(diagnosticPayload(category,'manual','reported',desc));
  if(error)throw error;if(!still())return;
  status.textContent='Paldies! Ziņojums nosūtīts.';$('diagnosticReportText').value='';$('diagnosticReportText').disabled=true;$('diagnosticReportCategory').disabled=true;
 }catch(error){if(still()){status.textContent=error?.code==='P0001'?'Sasniegts ziņojumu limits. Mēģini vēlāk.':'Ziņojumu neizdevās nosūtīt. Pārbaudi internetu un mēģini vēlreiz.';btn.disabled=false}}
}
const diagnosticAdminCols='id,created_at,category,source,action,code,section,device,browser,description,status';
async function diagnosticAdminLoad(){
 let query=cloudClient.from('laukur_system_errors').select(diagnosticAdminCols,{count:'exact'});
 if(cloudAdminFilter!=='all')query=query.eq('status',cloudAdminFilter);
 if(diagnosticAdminCategory!=='all')query=query.eq('category',diagnosticAdminCategory);
 const term=cloudAdminSearch.replace(/[^\p{L}\p{N} _-]/gu,'').trim();
 if(term)query=query.or('description.ilike.*'+term+'*,action.ilike.*'+term+'*,code.ilike.*'+term+'*');
 const {data,error,count}=await query.order('created_at',{ascending:false}).order('id',{ascending:false}).range(cloudAdminOffset,cloudAdminOffset+29);
 return {data:{rows:data||[],total:count||0},error};
}
function diagnosticAdminCategoryChange(value){if(value!=='all'&&!Object.hasOwn(diagnosticCategories,value))return;diagnosticAdminCategory=value;cloudAdminOffset=0;cloudAdminSearch=String($('adminSearch')?.value||'').trim().slice(0,100);cloudAdminLoad()}
function diagnosticAdminOptions(){return '<article class="admin-search"><label for="diagnosticCategoryFilter">Kategorija</label><select id="diagnosticCategoryFilter" onchange="diagnosticAdminCategoryChange(this.value)"><option value="all">Visas kategorijas</option>'+Object.entries(diagnosticCategories).map(([k,v])=>'<option value="'+k+'" '+(diagnosticAdminCategory===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select><small>Reģistrētas kļūdas pierakstītiem lietotājiem; automātiskās kļūdas tiek ierobežotas, lai izvairītos no atkārtojumiem.</small></article>'}
function diagnosticAdminRow(r){
 const id=esc(r.id),status=diagnosticStatuses[r.status]||'Nezināma';
 return '<article class="admin-row"><div class="admin-row-top"><strong>'+esc(diagnosticCategories[r.category]||'Sistēma')+' · '+esc(diagnosticActions[r.action]||'Kļūda')+'</strong>'+cloudAdminPill(status,r.status==='resolved'?'good':r.status==='new'?'warn':'')+'</div><p>'+esc(diagnosticCodes[r.code]||'Kļūda')+' · '+(r.source==='manual'?'Lietotāja ziņojums':'Automātiska')+'</p>'+(r.description?'<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(r.description)+'</p>':'')+'<small>'+esc(cloudAdminDate(r.created_at))+' · '+esc(diagnosticSections[r.section]||'Cita')+' · '+esc(({phone:'Telefons',tablet:'Planšete',desktop:'Dators',unknown:'Nezināma ierīce'})[r.device]||'Nezināma ierīce')+' · '+esc(r.browser)+'</small><form class="admin-problem-form" data-id="'+id+'" onsubmit="diagnosticAdminStatus(event)"><label>Statuss<select name="status">'+Object.entries(diagnosticStatuses).map(([v,l])=>'<option value="'+v+'" '+(r.status===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label><button type="submit">Saglabāt</button><small role="status"></small></form></article>';
}
async function diagnosticAdminStatus(e){
 e.preventDefault();const form=e.currentTarget,uid=cloudUser?.id,id=form.dataset.id,value=form.elements.status.value,button=form.querySelector('button'),message=form.querySelector('[role="status"]');
 if(!uid||!cloudAdminAllowed||cloudAdminSection!=='errors'||!Object.hasOwn(diagnosticStatuses,value)||button.disabled)return;
 button.disabled=true;const v=cloudAdminVersion;
 try{const {data,error}=await cloudClient.from('laukur_system_errors').update({status:value}).eq('id',id).select('id,status').maybeSingle();if(error||!data)throw error||Error('not updated');if(cloudUser?.id===uid&&v===cloudAdminVersion&&cloudAdminSection==='errors')cloudAdminLoad(true)}
 catch(e){if(form.isConnected)message.textContent='Statusu neizdevās saglabāt.'}
 finally{if(form.isConnected)button.disabled=false}
}
window.addEventListener('error',e=>{diagnosticLog('system',e.error?'javascript':'resource','exception')},true);
window.addEventListener('unhandledrejection',()=>diagnosticLog('system','promise','exception'));
window.addEventListener('online',()=>{diagnosticRetryAt=0;diagnosticFlush()});

/* Beta 0.33: keep the web app lightweight; only read data again after a lost connection. */
let connectionEpoch=0,connectionNeedsSync=navigator.onLine===false,connectionMode=connectionNeedsSync?'offline':'ready',connectionRun=null,connectionRetryAt=0,connectionRestoredUntil=0,connectionOwner='',connectionPending=new Map();
const connectionUuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function connectionPendingKey(uid){return 'laukur-pending-requests-v1:'+uid}
function connectionPendingSave(){
 const uid=cloudUser?.id;if(!uid||connectionOwner!==uid)return;
 try{const key=connectionPendingKey(uid);if(connectionPending.size)sessionStorage.setItem(key,JSON.stringify([...connectionPending].slice(0,100)));else sessionStorage.removeItem(key)}catch(e){}
}
function connectionAccountReset(){
 connectionEpoch++;connectionRun=null;connectionRetryAt=0;connectionRestoredUntil=0;connectionPending.clear();connectionOwner=cloudUser?.id||'';
 if(connectionOwner)try{const rows=JSON.parse(sessionStorage.getItem(connectionPendingKey(connectionOwner))||'[]');if(Array.isArray(rows))for(const row of rows.slice(0,100)){
  if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||row[0].length>120||!connectionUuid.test(row[1]))continue;
  const key=JSON.parse(row[0]);if(!Array.isArray(key)||key.length!==3||!connectionUuid.test(key[0])||!Number.isSafeInteger(key[1])||!Number.isSafeInteger(key[2]))continue;
  connectionPending.set(row[0],row[1]);cloudPendingIds.set(row[0],row[1]);
 }}catch(e){}
 connectionNeedsSync=navigator.onLine===false||connectionPending.size>0;connectionMode=navigator.onLine===false?'offline':connectionNeedsSync?'checking':'ready';connectionPaint();
}
function connectionRememberRequests(payload){
 if(connectionOwner!==cloudUser?.id)connectionAccountReset();
 for(const o of payload){const key=JSON.stringify([o.product_id,o.quantity,o.price_cents]);connectionPending.set(key,o.id)}
 connectionPendingSave();
}
function connectionReconcileRequests(rows){
 if(!connectionPending.size||connectionOwner!==cloudUser?.id)return;
 const byId=new Map(rows.filter(o=>o.buyer_id===cloudUser?.id).map(o=>[o.id,o]));
 for(const [key,id] of connectionPending){const o=byId.get(id);if(!o)continue;
  const entry=cloudTrip.get(o.product_id);
  if(entry&&cloudPendingIds.get(key)===id&&Number(entry.amount)===Number(o.quantity)&&['pending','confirmed'].includes(o.status)){entry.reservationId=id;entry.reservation=o}
  connectionPending.delete(key);if(cloudPendingIds.get(key)===id)cloudPendingIds.delete(key);
 }
 connectionPendingSave();
}
function connectionTransportError(error){
 if(navigator.onLine===false)return true;
 const name=String(error?.name||''),message=String(error?.message||'');
 return ['AbortError','TimeoutError','FunctionsFetchError','FunctionsRelayError'].includes(name)||/failed to fetch|fetch failed|networkerror|network request failed|load failed|connection (lost|reset|refused)|timed? ?out|internet disconnected/i.test(message);
}
function connectionReady(){return navigator.onLine!==false&&!connectionNeedsSync}
function connectionMessage(){
 return connectionMode==='offline'?'Nav interneta. Redzamie dati var būt novecojuši.':connectionMode==='checking'?'Savienojums atjaunojas. Pārbaudām datus un darījumu statusus…':connectionMode==='weak'?'Savienojums nestabils. Pirms atkārto darbību, pārbaudīsim statusu.':connectionMode==='restored'?'Savienojums atjaunots.':'';
}
function connectionPaint(){
 const host=$('laukurConnectionStatus');if(!host)return;
 const msg=connectionNeedsSync&&navigator.onLine!==false&&cloudReady&&!cloudClient?'Savienojums atjaunots, bet konta sistēma nav ielādēta. Pārlādē lapu.':connectionMessage();host.hidden=!msg;host.dataset.state=connectionMode;
 const label=$('laukurConnectionText'),button=$('laukurConnectionRetry');if(label&&label.textContent!==msg)label.textContent=msg;
 if(button){button.hidden=connectionMode==='checking'||connectionMode==='restored';button.disabled=connectionMode==='offline'}
}
function connectionInstall(){
 if($('laukurConnectionStatus'))return;const header=document.querySelector('body>header');if(!header)return;
 const host=document.createElement('div');host.id='laukurConnectionStatus';host.hidden=true;host.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding:7px 10px;border:1px solid #ffffff50;border-radius:8px;font-size:12px;line-height:1.35;background:#0002;color:inherit';
 // An explicit hidden rule is needed when display:flex is set inline.
 const style=document.createElement('style');style.textContent='#laukurConnectionStatus[hidden],#laukurConnectionRetry[hidden]{display:none!important}#laukurConnectionStatus[data-state=offline],#laukurConnectionStatus[data-state=weak]{background:#693d16;color:#fff4df}#laukurConnectionRetry{flex-shrink:0;font:inherit;color:inherit;background:#ffffff20;border:1px solid #ffffff55;padding:5px 8px;border-radius:7px}';
 document.head.appendChild(style);host.innerHTML='<span id="laukurConnectionText" role="status" aria-live="polite"></span><button id="laukurConnectionRetry" type="button" onclick="connectionRetry()">Atjaunot</button>';header.appendChild(host);connectionPaint();
}
function connectionRequireSync(transport=true){
 // Invalidate any outstanding refresh and never automatically replay a write.
 connectionEpoch++;connectionRun=null;connectionNeedsSync=true;connectionRestoredUntil=0;
 connectionMode=navigator.onLine===false?'offline':transport?'weak':'checking';connectionRetryAt=Date.now()+1500;
 if(routeDirectPickup)routeDirectPickup.sendIntent=null;
 connectionPaint();
}
async function connectionRead(query){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{return await query.abortSignal(controller.signal)}finally{clearTimeout(timeout)}
}
function connectionReadFailure(error){
 if(connectionTransportError(error)&&!connectionNeedsSync)connectionRequireSync();
}
function connectionGuard(){
 if(connectionReady())return true;
 if(navigator.onLine===false&&connectionMode!=='offline')connectionRequireSync();
 connectionPaint();
 void connectionRefresh();
 return false;
}
function connectionBlockedText(){return navigator.onLine===false?'Nav interneta. Darbība nav nosūtīta.':'Vispirms pārbaudām iepriekšējo darbību statusu. Mēģini vēlreiz pēc datu atjaunošanas.'}
function connectionWriteAllowed(){if(connectionGuard())return true;laukurAlert(connectionBlockedText());return false}
function connectionWriteBusy(){
 return cloudOrderAction||[...stripeAuthorizationActions.values()].some(a=>a.busy)||correctionBusy.size>0||[...cloudAdminRefundActions.values()].some(a=>a.busy)||buyerReplacement?.busy||$('pickupVerifyDialog')?.dataset?.busy==='1';
}
async function connectionRefresh(){
 if(!connectionNeedsSync||connectionRun||navigator.onLine===false||!cloudReady||document.hidden||Date.now()<connectionRetryAt)return;
 if(!cloudClient){connectionMode='weak';connectionPaint();return}
 const uid=cloudUser?.id||'';
 if(uid&&(!termsAccepted()||cloudOrdersBusy||cloudPaymentTestLoading||connectionWriteBusy()))return;
 const gen=connectionEpoch,run={gen,uid};connectionRun=run;connectionMode='checking';connectionPaint();
 const still=()=>connectionRun===run&&connectionEpoch===gen&&(cloudUser?.id||'')===uid&&navigator.onLine!==false;
 try{
  if(uid){
   // Both fresh reads must succeed; start the payment read first because reservations may also request it.
   const [payments,orders]=await Promise.all([cloudLoadPaymentTests(),cloudLoadReservations(true)]);
   if(!still())return;if(payments!==true||orders!==true)throw Error('status refresh failed');
  }else{
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
   try{const {error}=await cloudClient.from('products').select('id').limit(1).abortSignal(controller.signal);if(error)throw error}finally{clearTimeout(timeout)}
   if(!still())return;
  }
  connectionNeedsSync=false;connectionMode='restored';connectionRestoredUntil=Date.now()+5000;connectionPaint();
  // Refresh only the visible catalog plus existing signed-in account data. Never replay reservations or payments.
  if(uid){buyerTripLoad(true);cloudChatLoad();cloudLoadWatches();cloudLoadReviews();cloudPresenceHeartbeat();if(page===3)cloudLoadProducts();if(page===5&&cloudAdminAllowed)cloudAdminLoad(true);cloudPaintOrders()}
  if(page===0||page===1)cloudLoadMarket(true);
  if(page===0||page===1)cloudRefreshSelection();
 }catch(e){if(still()){connectionMode='weak';connectionRetryAt=Date.now()+10000;connectionPaint()}}
 finally{if(connectionRun===run)connectionRun=null}
}
function connectionRetry(){if(navigator.onLine===false)return;connectionRetryAt=0;void connectionRefresh()}
function connectionTick(){
 if(navigator.onLine===false){if(connectionMode!=='offline')connectionRequireSync();return}
 if(connectionNeedsSync){void connectionRefresh();return}
 if(connectionMode==='restored'&&Date.now()>=connectionRestoredUntil){connectionMode='ready';connectionPaint()}
}
window.addEventListener('offline',()=>connectionRequireSync());
window.addEventListener('online',()=>{connectionRequireSync();connectionRetryAt=0;void connectionRefresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)connectionTick()});

/* Beta 0.36 manual moderation. All enforcement is server-side. */
const moderationLabels={warn:'Brīdinājums',suspend:'Jauni darījumi apturēti',resume:'Darījumu ierobežojums noņemts',hide:'Piedāvājums paslēpts',restore:'Piedāvājuma ierobežojums noņemts'};
const moderationSignals={buyer_cancel:'Pircēja atceltas rezervācijas',seller_cancel:'Pārdevēja atceltas rezervācijas',seller_reject:'Pārdevēja noraidītas rezervācijas',complaints:'Pieteikumi par pārdevēja darījumiem'};
let moderationMine=null,moderationLoading=false,moderationEpoch=0,moderationTarget=null,moderationTargetRequest=0;
function moderationReset(){moderationEpoch++;moderationTargetRequest++;moderationMine=null;moderationLoading=false;moderationTarget=null;$('moderationDialog')?.close()}
function moderationUnread(){return (moderationMine?.notices||[]).filter(n=>!n.read_at&&!inboxReadTimes.has('moderation:'+n.id)).length}
function moderationActiveHTML(){if(!moderationMine)return '';const h=moderationMine.hidden||[];return (moderationMine.suspended?'<article class="admin-row" role="status"><strong>Jauni darījumi ir apturēti.</strong><p>Esošās rezervācijas, sarakste un atbalsts paliek pieejami. Skati administratora paziņojumu.</p><button type="button" class="admin-secondary" onclick="openInbox(\'notices\')">Paziņojumi</button></article>':'')+h.map(p=>'<article class="admin-row"><strong>'+esc(p.product_name)+' · paslēpts</strong><p>'+esc(p.reason)+'</p></article>').join('')}
function moderationHost(){return '<div id="moderationStatus">'+moderationActiveHTML()+'</div>'}
function moderationNoticeHTML(){const ns=moderationMine?.notices||[];return ns.length?'<article class="admin-row"><strong>Administrācijas paziņojumi</strong>'+ns.map(n=>'<div class="admin-row" style="margin-top:8px"><strong>'+esc(moderationLabels[n.action]||n.action)+(n.product_name?' · '+esc(n.product_name):'')+'</strong><p>'+esc(n.reason)+'</p><small>'+esc(cloudAdminDate(n.created_at))+(n.expires_at?' · līdz '+esc(cloudAdminDate(n.expires_at)):'')+'</small></div>').join('')+'</article>':''}
async function moderationLoad(mark=false){
 if(!cloudUser||!cloudClient||!termsAccepted()||moderationLoading)return;
 const uid=cloudUser.id,v=moderationEpoch;moderationLoading=true;
 try{const {data,error}=await cloudClient.rpc('laukur_moderation_my');if(error||cloudUser?.id!==uid||v!==moderationEpoch)return;moderationMine=data;const el=$('moderationStatus');if(el)el.innerHTML=moderationActiveHTML();updateInboxBadges();if($('inboxDialog')?.open&&inboxView==='notices')inboxRenderNotices()}
 catch(e){}finally{if(v===moderationEpoch)moderationLoading=false}
}
function moderationButton(kind,id,text='Pārvaldīt'){return salePointUUID(id)?'<button type="button" class="admin-secondary" onclick="moderationOpen(\''+kind+'\',\''+id+'\')">'+esc(text)+'</button>':''}
function moderationDashboard(d){
 const list=(title,rows,fn)=>'<div class="admin-list-head"><strong>'+title+'</strong><small>'+rows.length+'</small></div>'+(rows.length?rows.map(fn).join(''):'<article class="admin-empty">Nav ierakstu.</article>');
 return '<p class="admin-note">Noteikumu asistents · pēdējās 30 dienas. Vismaz 3 gadījumi. Signāli nav pierādījumi; lēmumi ir tikai administratora atbildība. Netiek lietots ārējs AI vai automātiski sodi.</p><button type="button" class="admin-secondary" onclick="cloudAdminLoad(true)">Atjaunot</button>'+
 list('Aktīvie lietotāju ierobežojumi',d.active||[],r=>'<article class="admin-row"><strong>'+esc(r.name)+'</strong><p>'+esc(r.reason)+'</p><small>'+esc(r.expires_at?'Līdz '+cloudAdminDate(r.expires_at):'Bez termiņa')+'</small>'+moderationButton('user',r.user_id)+'</article>')+
 list('Paslēptie piedāvājumi',d.hidden||[],r=>'<article class="admin-row"><strong>'+esc(r.name)+'</strong><p>'+esc(r.reason)+'</p>'+moderationButton('product',r.product_id)+'</article>')+
 list('Darījumu signāli',d.signals||[],r=>'<article class="admin-row"><strong>'+esc(r.name)+'</strong><p>'+esc(moderationSignals[r.kind]||r.kind)+': '+esc(r.n)+(r.total?' no '+esc(r.total):'')+'</p>'+moderationButton('user',r.user_id,'Pārbaudīt lietotāju')+'</article>')+
 list('Atkārtotas sistēmas kļūdas',d.errors||[],r=>'<article class="admin-row"><strong>'+esc(r.category)+' · '+esc(r.action)+'</strong><p>'+esc(r.code)+' · '+esc(r.n)+' reizes</p></article>')+
 list('Pēdējās 100 administratora darbības',d.history||[],r=>'<article class="admin-row"><strong>'+esc(moderationLabels[r.action]||r.action)+' · '+esc(r.product_name||r.name)+'</strong><p>'+esc(r.reason)+'</p><small>'+esc(cloudAdminDate(r.created_at))+(r.expires_at?' · līdz '+esc(cloudAdminDate(r.expires_at)):'')+'</small>'+moderationButton(r.product_id?'product':'user',r.product_id||r.user_id)+'</article>');
}
function moderationDialog(){let d=$('moderationDialog');if(!d){d=document.createElement('dialog');d.id='moderationDialog';d.className='review-dialog cloud-cancel-dialog';d.setAttribute('aria-label','Administrēšana');document.body.appendChild(d)}return d}
function moderationClose(){moderationTargetRequest++;moderationTarget=null;moderationDialog().close()}
async function moderationOpen(kind,id){
 if(!cloudAdminAllowed||!cloudUser||!salePointUUID(id))return;const uid=cloudUser.id,req=++moderationTargetRequest,d=moderationDialog();moderationTarget=null;d.innerHTML='<h2>Moderēšana</h2><p>Ielādē datus…</p><button type="button" onclick="moderationClose()">Aizvērt</button>';if(!d.open)laukurShowModal(d);
 try{const {data,error}=await cloudClient.rpc('laukur_moderation_target',{p_kind:kind,p_id:id});if(req!==moderationTargetRequest||cloudUser?.id!==uid||!d.open)return;if(error)throw error;
 moderationTarget={kind,id,uid,req,busy:false,request:null,data};const actions=kind==='product'?(data.restriction?['restore']:['hide']):(data.protected?[]:(data.restriction?['warn','resume']:['warn','suspend']));
 d.innerHTML='<h2>'+esc(data.name)+'</h2><p>Neizpildītas rezervācijas: '+esc(data.open_reservations)+'. Tās netiks mainītas.</p>'+(data.restriction?'<p><strong>Aktīvs ierobežojums:</strong> '+esc(data.restriction.reason)+(data.restriction.expires_at?' · līdz '+esc(cloudAdminDate(data.restriction.expires_at)):'')+'</p>':'<p>Aktīvu moderēšanas ierobežojumu nav.</p>')+(actions.length?'<form onsubmit="moderationApply(event)"><label>Darbība<select id="moderationAction" onchange="moderationActionChange()">'+actions.map(a=>'<option value="'+a+'">'+esc(moderationLabels[a])+'</option>').join('')+'</select></label><div id="moderationDuration" hidden><label>Termiņš<select id="moderationDays"><option value="1">1 diena</option><option value="7">7 dienas</option><option value="30">30 dienas</option><option value="">Bez termiņa</option></select></label></div><label>Pamatojums (to redzēs lietotājs)<textarea id="moderationReason" required minlength="5" maxlength="500" rows="4"></textarea></label><button type="button" class="admin-secondary" onclick="moderationDraftReason()">Ievietot rediģējamu melnrakstu</button><label><input id="moderationConfirm" type="checkbox" required> Esmu pārbaudījis situāciju un apstiprinu darbību.</label><p id="moderationFeedback" role="status"></p><button type="submit" id="moderationSubmit">Apstiprināt darbību</button></form>':'<p>Administratora konts ir aizsargāts.</p>')+'<button type="button" class="admin-secondary" onclick="moderationClose()">Aizvērt</button>';moderationActionChange()
 }catch(e){if(req===moderationTargetRequest&&d.open)d.innerHTML='<p>Moderēšanas dati nav pieejami.</p><button type="button" onclick="moderationClose()">Aizvērt</button>'}
}
function moderationActionChange(){const el=$('moderationDuration');if(el)el.hidden=$('moderationAction')?.value!=='suspend';if($('moderationConfirm'))$('moderationConfirm').checked=false}
function moderationDraftReason(){const el=$('moderationReason');if(!el||el.value.trim())return;el.value=({warn:'Lūdzam pārskatīt KlauKur lietošanas noteikumus un precizēt situāciju: ',suspend:'Pēc administratora pārbaudes jauni darījumi tiek apturēti šāda iemesla dēļ: ',resume:'Pēc atkārtotas pārbaudes ierobežojums tiek noņemts. Pamatojums: ',hide:'Piedāvājums tiek paslēpts šāda iemesla dēļ: ',restore:'Piedāvājuma ierobežojums tiek noņemts pēc pārbaudes. Pamatojums: '})[$('moderationAction').value]||'';el.focus();el.setSelectionRange(el.value.length,el.value.length)}
async function moderationApply(e){
 e.preventDefault();const t=moderationTarget;if(!t||t.busy||!cloudAdminAllowed||cloudUser?.id!==t.uid||!$('moderationConfirm')?.checked)return;const action=$('moderationAction').value,reason=$('moderationReason').value.trim(),days=action==='suspend'&&$('moderationDays').value?Number($('moderationDays').value):null;
 if(reason.length<5||reason.length>500)return;const fingerprint=JSON.stringify([action,reason,days]);if(!t.request||t.request.fingerprint!==fingerprint)t.request={id:crypto.randomUUID(),fingerprint};
 t.busy=true;const b=$('moderationSubmit');b.disabled=true;$('moderationFeedback').textContent='Saglabā…';
 try{const {error}=await cloudClient.rpc('laukur_moderation_apply',{p_request:t.request.id,p_action:action,p_target:t.id,p_reason:reason,p_days:days});if(error)throw error;if(moderationTarget===t){moderationClose();await cloudAdminLoad(true)}}
 catch(err){if(moderationTarget===t){$('moderationFeedback').textContent='Neizdevās apstiprināt. Pārbaudi datus vai mēģini vēlreiz.';b.disabled=false;t.busy=false}}
}
function moderationComplaintDraft(id){
 if(!cloudAdminAllowed)return;const r=cloudAdminData?.rows?.find(x=>x.id===id);if(!r)return;
 const summary='Pieteikums: '+(r.product_name||'Darījums')+'\nDatums: '+cloudAdminDate(r.created_at)+'\nStatuss: '+(cloudProblemLabels[r.status]||r.status)+'\nSaziņas mēģinājums: '+(r.contact_attempted?'norādīts':'nav norādīts')+'\nPircēja sniegtais apraksts (nav pārbaudīts): '+String(r.description||'').slice(0,500);
 const d=moderationDialog();d.innerHTML='<h2>Pieteikuma palīgs</h2><p>Automātisks kopsavilkums un rediģējams atbildes melnraksts (noteikumu asistents, nevis ģeneratīvs AI). Nekas netiek nosūtīts.</p><label>Pieteikuma kopsavilkums<textarea rows="6" readonly>'+esc(summary)+'</textarea></label><label>Atbildes melnraksts<textarea id="moderationReply" rows="5">Paldies par pieteikumu. Situāciju izskatīsim, pamatojoties uz pieejamo darījuma informāciju. Ja būs nepieciešami precizējumi, sazināsimies ar jums. Lēmums vēl nav pieņemts.</textarea></label><button type="button" class="admin-secondary" onclick="moderationCopyReply()">Kopēt melnrakstu</button><p id="moderationCopyFeedback" role="status"></p><button type="button" onclick="moderationClose()">Aizvērt</button>';if(!d.open)laukurShowModal(d)
}
async function moderationCopyReply(){const el=$('moderationReply');if(!el)return;try{await navigator.clipboard.writeText(el.value);$('moderationCopyFeedback').textContent='Melnraksts nokopēts.'}catch{el.select();$('moderationCopyFeedback').textContent='Nokopē atlasīto tekstu manuāli.'}}

setInterval(()=>{if(!document.hidden)moderationLoad()},30000);
/* KlauKur beta testing: task catalog and private structured reports. */
const betaTestGroups={A:'Pirkumi un darījumi',B:'Maršruti, navigācija un GPS',C:'Pārdošanas punkti un produkti',D:'Paziņojumi, saziņa un skaņas',E:'Stabilitāte un saskarne'};
const betaTestResults={pass:'Viss izdevās',partial:'Izdevās ar grūtībām',fail:'Neizdevās',blocked:'Nav iespējams pārbaudīt'};
const betaTestReview={new:'Jauns',reviewing:'Izskatīšanā',resolved:'Izskatīts'};
const betaTestVersion='20261229-beta-task-completion';
let betaTestTasks=[],betaTestLatest=new Map(),betaTestGroupsOpen=new Set(),betaTestEpoch=0,betaTestContext=null,betaTestBusy=false,betaTestNotice='',betaTestLoaded=false,betaTestAdminTask='all';
function betaTestReset(){betaTestEpoch++;betaTestTasks=[];betaTestLatest.clear();betaTestGroupsOpen.clear();betaTestContext=null;betaTestBusy=false;betaTestNotice='';betaTestLoaded=false;betaTestAdminTask='all';const d=$('betaTestDialog');if(d?.open)d.close()}
function betaTestTask(id){return betaTestTasks.find(t=>t.id===id)}
function betaTestClass(r){return r==='pass'?'good':r==='fail'?'bad':r==='partial'?'warn':''}
function betaTestBadge(r){return '<span class="beta-test-status '+betaTestClass(r)+'">'+esc(betaTestResults[r]||'Nav pārbaudīts')+'</span>'}
function betaTestProgress(tasks,latest){const list=tasks.filter(t=>t.id!=='X01'),done=list.filter(t=>latest.has(t.id));return {total:list.length,done:done.length,passed:done.filter(t=>latest.get(t.id)?.result==='pass').length}}
function betaTestOpen(){
 if(!cloudUser){guestLoginPrompt('Pieraksties, lai apskatītu testēšanas uzdevumus un iesniegtu atskaiti.');return}
 if(!cloudClient||document.querySelector('dialog[open]'))return;
 let d=$('betaTestDialog');if(!d){d=document.createElement('dialog');d.id='betaTestDialog';d.className='review-dialog cloud-cancel-dialog beta-test-dialog';d.setAttribute('aria-labelledby','betaTestTitle');document.body.appendChild(d);d.addEventListener('close',()=>{betaTestEpoch++;betaTestBusy=false;betaTestContext=null})}
 betaTestContext=diagnosticContext();betaTestNotice='';betaTestLoaded=false;betaTestGroupsOpen.clear();d.dataset.uid=cloudUser.id;d.innerHTML='<div class="beta-test-shell"><div class="beta-test-heading"><h2 id="betaTestTitle">Testētāja uzdevumi</h2><button type="button" class="beta-test-close" aria-label="Aizvērt" onclick="this.closest(\'dialog\').close()">×</button></div><div id="betaTestContent" class="beta-test-content"><p role="status">Ielādē uzdevumus…</p></div></div>';laukurShowModal(d);void betaTestLoad();
}
async function betaTestLoad(){const d=$('betaTestDialog'),uid=cloudUser?.id,epoch=++betaTestEpoch;if(!uid||!d?.open||d.dataset.uid!==uid)return;try{const [tasks,latest]=await Promise.all([cloudClient.from('laukur_beta_tasks').select('id,group_code,title,description,position').eq('active',true).order('position'),cloudClient.rpc('laukur_beta_my_latest')]);if(epoch!==betaTestEpoch||!d.open||cloudUser?.id!==uid)return;if(tasks.error||latest.error)throw tasks.error||latest.error;betaTestTasks=tasks.data||[];betaTestLatest=new Map((latest.data||[]).map(r=>[r.task_id,r]));betaTestLoaded=true;betaTestList()}catch{if(epoch===betaTestEpoch&&d.open&&cloudUser?.id===uid){const body=$('betaTestContent');if(body)body.innerHTML='<p role="alert">Uzdevumus neizdevās ielādēt.</p><button type="button" class="wide" onclick="betaTestLoad()">Mēģināt vēlreiz</button>'}}}
function betaTestTaskComplete(id,latest=betaTestLatest){return id!=='X01'&&latest.has(id)}
function betaTestCompletionMark(done,total){return total>0&&done===total?'<span class="beta-test-complete-mark" role="img" aria-label="Pabeigts" title="Pabeigts">✓</span>':''}
function betaTestGroupChanged(el,key){if(el.open)betaTestGroupsOpen.add(key);else betaTestGroupsOpen.delete(key)}
function betaTestList(){const body=$('betaTestContent');if(!body||!betaTestLoaded)return;const p=betaTestProgress(betaTestTasks,betaTestLatest);body.innerHTML=(betaTestNotice?'<p class="cloud-status" role="status">'+esc(betaTestNotice)+'</p>':'')+'<div class="beta-test-progress"><strong>'+p.done+' / '+p.total+' atskaites iesniegtas</strong><progress max="'+Math.max(1,p.total)+'" value="'+p.done+'"></progress><small>'+p.passed+' veiksmīgi</small></div><button type="button" class="wide beta-test-other" onclick="betaTestForm(\'X01\')">＋ Ziņot par citu problēmu</button>'+Object.entries(betaTestGroups).map(([key,title])=>{const tasks=betaTestTasks.filter(t=>t.group_code===key&&t.id!=='X01');if(!tasks.length)return '';const done=tasks.filter(t=>betaTestLatest.has(t.id)).length;return '<details class="beta-test-group" '+(betaTestGroupsOpen.has(key)?'open':'')+' ontoggle="betaTestGroupChanged(this,\''+key+'\')"><summary><strong>'+esc(title)+'</strong><span class="beta-test-group-count">'+done+'/'+tasks.length+betaTestCompletionMark(done,tasks.length)+'</span></summary>'+tasks.map(t=>{const last=betaTestLatest.get(t.id);return '<button type="button" class="beta-test-task" onclick="betaTestForm(\''+esc(t.id)+'\')"><span><b>'+esc(t.id)+' · '+esc(t.title)+'</b>'+betaTestBadge(last?.result)+'</span><span aria-hidden="true">›</span></button>'}).join('')+'</details>'}).join('');body.scrollTop=0;}
function betaTestForm(id){const task=betaTestTask(id),body=$('betaTestContent');if(!task||!body||betaTestBusy)return;const last=betaTestLatest.get(id),other=id==='X01';if(betaTestTaskComplete(id)){body.innerHTML='<button type="button" class="edit-repeat beta-test-back" onclick="betaTestList()">‹ Uzdevumi</button><h3>'+esc(task.id+' · '+task.title)+'</h3><p class="beta-test-description">'+esc(task.description)+'</p><p class="beta-test-completed-text" role="status">'+betaTestCompletionMark(1,1)+' Atskaite iesniegta</p>'+betaTestBadge(last?.result)+'<p class="profile-note">'+esc(cloudAdminDate(last.created_at))+'</p>';body.scrollTop=0;return}body.innerHTML='<button type="button" class="edit-repeat beta-test-back" onclick="betaTestList()">‹ Uzdevumi</button><h3>'+esc(other?task.title:task.id+' · '+task.title)+'</h3><p class="beta-test-description">'+esc(task.description)+'</p>'+(last?'<p class="profile-note">Pēdējā atskaite: '+esc(betaTestResults[last.result])+' · '+esc(cloudAdminDate(last.created_at))+'</p>':'')+'<form class="cloud-cancel-form" data-task="'+esc(id)+'" onsubmit="betaTestSubmit(event)"><fieldset class="beta-test-fieldset"><legend>Rezultāts</legend>'+Object.entries(betaTestResults).map(([v,l])=>'<label class="beta-test-choice"><input type="radio" name="result" value="'+v+'" '+(other&&v==='fail'?'checked':'')+' required><span>'+esc(l)+'</span></label>').join('')+'</fieldset><label for="betaTestRating">Ērtuma novērtējums (neobligāti)</label><select id="betaTestRating" name="rating"><option value="">Nevērtēt</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'">'+n+(n===1?' – grūti':n===5?' – ļoti ērti':'')+'</option>').join('')+'</select><label for="betaTestNote">Komentārs, kļūda vai ieteikums</label><textarea id="betaTestNote" name="note" maxlength="1000" rows="4" placeholder="Ko darīji? Kas notika? Ko gaidīji?"></textarea><small class="profile-note">Atskaitei pievienos versiju, ierīces veidu, pārlūku un sadaļu. Neiekļauj adreses, koordinātas, paroles vai maksājumu datus.</small><p id="betaTestStatus" role="status"></p><button type="submit" class="wide" id="betaTestSend">Nosūtīt atskaiti</button></form>';body.scrollTop=0;}
function betaTestPayload(task,result,rating,note,context,id){if(!task||!Object.hasOwn(betaTestResults,result)||note.length>1000||(result!=='pass'||task.id==='X01')&&note.trim().length<3||rating!==null&&(!Number.isInteger(rating)||rating<1||rating>5))return null;return {id,task_id:task.id,result,rating,note:note.trim(),client_version:betaTestVersion,section:context.section,device:context.device,browser:context.browser}}
async function betaTestSubmit(e){e.preventDefault();const f=e.currentTarget,uid=cloudUser?.id,d=$('betaTestDialog'),button=$('betaTestSend'),status=$('betaTestStatus');if(!uid||d?.dataset.uid!==uid||!d.open||!status||betaTestBusy||!betaTestContext||!betaTestLoaded)return;if(betaTestTaskComplete(f.dataset.task)){betaTestForm(f.dataset.task);return}const result=f.elements.result.value,note=f.elements.note.value.trim(),rating=f.elements.rating.value?Number(f.elements.rating.value):null;if(!f.dataset.requestId)f.dataset.requestId=crypto.randomUUID();const payload=betaTestPayload(betaTestTask(f.dataset.task),result,rating,note,betaTestContext,f.dataset.requestId);if(!payload){status.textContent='Izvēlies rezultātu. Ja pārbaude neizdevās vai nav iespējama, pievieno īsu komentāru.';return}const epoch=betaTestEpoch,still=()=>cloudUser?.id===uid&&epoch===betaTestEpoch&&d.open&&$('betaTestStatus')===status;betaTestBusy=true;button.disabled=true;status.textContent='Nosūtām…';try{let {error}=await cloudClient.from('laukur_beta_reports').insert(payload),saved=null;if(error?.code==='23505'||error?.code==='P0001'){const q=await cloudClient.from('laukur_beta_reports').select('id,task_id,result,rating,created_at,client_version').eq('id',payload.id).eq('tester_id',uid).maybeSingle();if(!q.error&&q.data?.id===payload.id){error=null;saved=q.data}else if(payload.task_id!=='X01'){const existing=await cloudClient.from('laukur_beta_reports').select('id,task_id,result,rating,created_at,client_version').eq('tester_id',uid).eq('task_id',payload.task_id).order('created_at',{ascending:false}).limit(1).maybeSingle();if(!existing.error&&existing.data?.task_id===payload.task_id){error=null;saved=existing.data}}}if(error)throw error;if(!still())return;const report=saved||{task_id:payload.task_id,result:payload.result,rating:payload.rating,created_at:new Date().toISOString(),client_version:betaTestVersion};betaTestLatest.set(report.task_id,report);betaTestNotice=saved?'Atskaite jau bija saglabāta.':'Paldies! Pārbaudes atskaite nosūtīta.';betaTestBusy=false;betaTestList()}catch(error){if(still()){status.textContent=error?.code==='P0001'?'Mēģini vēlreiz pēc brīža.':'Atskaite netika apstiprināta. Pārbaudi internetu un mēģini vēlreiz.';button.disabled=false}}finally{if(still())betaTestBusy=false}}
async function betaTestAdminLoad(){let query=cloudClient.from('laukur_beta_reports').select('id,tester_id,task_id,result,rating,note,client_version,section,device,browser,created_at,review_status',{count:'exact'});if(cloudAdminFilter!=='all')query=query.eq('result',cloudAdminFilter);if(betaTestAdminTask!=='all')query=query.eq('task_id',betaTestAdminTask);const term=cloudAdminSearch.replace(/[^\p{L}\p{N} _-]/gu,'').trim();if(term)query=query.or('note.ilike.*'+term+'*,task_id.ilike.*'+term+'*');const [rows,tasks,summary]=await Promise.all([query.order('created_at',{ascending:false}).order('id',{ascending:false}).range(cloudAdminOffset,cloudAdminOffset+29),cloudClient.from('laukur_beta_tasks').select('id,title,position,active').order('position'),cloudClient.rpc('laukur_beta_summary')]);return {data:{rows:rows.data||[],total:rows.count||0,tasks:tasks.data||[],summary:summary.data||[]},error:rows.error||tasks.error||summary.error}}
function betaTestAdminTaskChange(id){if(id!=='all'&&!cloudAdminData?.tasks?.some(t=>t.id===id))return;betaTestAdminTask=id;cloudAdminOffset=0;cloudAdminLoad()}
function betaTestAdminOptions(data){const tasks=data?.tasks||[],map=new Map((data?.summary||[]).map(r=>[r.task_id,r])),required=tasks.filter(t=>t.active&&t.id!=='X01'),reported=required.filter(t=>Number(map.get(t.id)?.reports)>0),issues=(data?.summary||[]).reduce((n,r)=>n+Number(r.issues||0),0);return '<article class="admin-search"><strong>'+reported.length+' / '+required.length+' uzdevumiem ir atskaites</strong><small>Problēmu atskaites (arī atkārtotās): '+issues+'</small><label for="betaAdminTask">Uzdevums</label><select id="betaAdminTask" onchange="betaTestAdminTaskChange(this.value)"><option value="all">Visi uzdevumi</option>'+tasks.map(t=>'<option value="'+esc(t.id)+'" '+(betaTestAdminTask===t.id?'selected':'')+'>'+esc(t.id+' · '+t.title+' ('+Number(map.get(t.id)?.reports||0)+')')+'</option>').join('')+'</select></article>'}
function betaTestAdminRow(r){const task=cloudAdminData?.tasks?.find(t=>t.id===r.task_id),id=esc(r.id);return '<article class="admin-row"><div class="admin-row-top"><strong>'+esc(r.task_id+' · '+(task?.title||'Uzdevums'))+'</strong>'+betaTestBadge(r.result)+'</div><p>Ērtums: '+esc(r.rating==null?'Nav vērtēts':r.rating+'/5')+'</p>'+(r.note?'<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(r.note)+'</p>':'')+'<small>'+esc(cloudAdminDate(r.created_at))+' · '+esc(diagnosticSections[r.section]||r.section)+' · '+esc(({phone:'Telefons',tablet:'Planšete',desktop:'Dators',unknown:'Nezināma ierīce'})[r.device]||r.device)+' · '+esc(r.browser)+' · '+esc(r.client_version)+' · Testētājs '+esc(String(r.tester_id||'').slice(0,8))+'</small><form class="admin-problem-form" data-id="'+id+'" onsubmit="betaTestAdminStatus(event)"><label>Statuss<select name="status">'+Object.entries(betaTestReview).map(([v,l])=>'<option value="'+v+'" '+(r.review_status===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label><button type="submit">Saglabāt</button><small role="status"></small></form></article>'}
async function betaTestAdminStatus(e){e.preventDefault();const f=e.currentTarget,id=f.dataset.id,value=f.elements.status.value,button=f.querySelector('button'),msg=f.querySelector('[role=status]'),uid=cloudUser?.id,v=cloudAdminVersion;if(!uid||!cloudAdminAllowed||!salePointUUID(id)||!Object.hasOwn(betaTestReview,value)||button.disabled)return;button.disabled=true;try{const {data,error}=await cloudClient.from('laukur_beta_reports').update({review_status:value}).eq('id',id).select('id').maybeSingle();if(error||!data)throw error||Error('not updated');if(cloudUser?.id===uid&&v===cloudAdminVersion&&cloudAdminSection==='betaTests')cloudAdminLoad(true)}catch{if(cloudUser?.id===uid&&v===cloudAdminVersion){msg.textContent='Neizdevās saglabāt.';button.disabled=false}}}

document.addEventListener('click',panelMotionCapture,true);refreshDemoPublications();filterPreferenceRestore();applyLaukurTheme();if(location.hash==='#profile')page=4;render();syncMapNavHeight();if(typeof ResizeObserver!=='undefined'){const navSizeObserver=new ResizeObserver(syncMapNavHeight);navSizeObserver.observe($('nav'));const mapSizeObserver=new ResizeObserver(syncResponsiveMapSize);mapSizeObserver.observe($('main'))}window.addEventListener('resize',()=>{syncMapNavHeight();syncResponsiveMapSize();routeDockSchedule()});connectionInstall();cloudInit();setInterval(connectionTick,5000);setInterval(diagnosticFlush,30000);setInterval(applyLaukurTheme,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)applyLaukurTheme()});setInterval(()=>{cloudQuickTick();paintApprovalDeadlines();cloudReviewPromptTick()},250);setInterval(cloudQuickCheckNew,5000);setInterval(syncSellerAvailability,15000);setInterval(salePointHeartbeat,45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){salePointHeartbeat();if(page===3&&cloudUser)salePointLoad()}});setInterval(cloudPresenceHeartbeat,25000);setInterval(()=>{if(cloudUser&&!document.hidden)cloudLoadWatches()},15000);setInterval(()=>{if(cloudUser&&!document.hidden)cloudChatLoad()},10000);setInterval(()=>{if(cloudUser&&!document.hidden)cloudLoadReservations(false)},15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)cloudPresenceHeartbeat();if(!cloudUser&&cloudReady&&!document.hidden&&page===0)cloudLoadMarket();if(cloudUser&&!document.hidden){cloudLoadReservations();cloudChatLoad();cloudLoadWatches();if(page===0||page===1)cloudLoadMarket();if(page===3)cloudLoadProducts()}});setInterval(()=>{if(cloudReady&&(page===0||page===1)&&!document.hidden)cloudLoadMarket()},45000);

function transactionNumberHTML(number){
 if(!/^KK-\d{4}-\d{4}-\d{4}$/.test(number||''))return '';
 return '<div class="transaction-number"><small>Darījuma ID: <span class="transaction-number-text">'+esc(number)+'</span></small><button type="button" class="transaction-number-copy" data-number="'+esc(number)+'" onclick="transactionNumberCopy(this)" aria-label="Kopēt darījuma ID" title="Kopēt darījuma ID"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button><span class="transaction-number-feedback" role="status"></span></div>';
}
async function transactionNumberCopy(button){
 const number=button.dataset.number,feedback=button.parentElement.querySelector('[role=status]');if(!/^KK-\d{4}-\d{4}-\d{4}$/.test(number||'')||!feedback)return;
 try{await navigator.clipboard.writeText(number);feedback.textContent='Nokopēts';}
 catch(e){feedback.textContent='Iezīmē numuru un kopē';}
}

function pickupCodeValidId(id){return typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)}
async function pickupRequestCode(button){
 const id=button.dataset.id,o=cloudOrderById(id),uid=cloudUser?.id,epoch=laukurReceiptDialogEpoch;
 if(!uid||!o||o.is_demo||o.buyer_id!==uid||o.status!=='confirmed'||button.disabled)return;
 const feedback=$('pickupCodeRequestFeedback');button.disabled=true;if(feedback)feedback.textContent='Nosūta pieprasījumu…';
 const still=()=>uid===cloudUser?.id&&epoch===laukurReceiptDialogEpoch&&button.isConnected;
 try{
  const {data,error}=await cloudClient.rpc('laukur_request_pickup_code',{p_reservation_id:id});
  if(!still())return;if(error||!data?.ok)throw Error(data?.message||'Pieprasījumu neizdevās nosūtīt.');
  if(feedback)feedback.textContent=data.already_sent?'Pieprasījums jau nosūtīts. Palūdz pārdevējam apskatīt kodu.':'Pieprasījums nosūtīts. Pārdevējs parādīs kodu.';
  setTimeout(()=>{if(still())button.disabled=false},60000);
 }catch(e){if(still()){if(feedback)feedback.textContent=e.message;button.disabled=false}}
}
let pickupCodePolling=false;
async function pickupCodePoll(){
 const uid=cloudUser?.id,gen=cloudAuthGeneration;if(!uid||!cloudClient||pickupCodePolling||document.hidden||!termsAccepted())return;
 pickupCodePolling=true;try{
  const {data,error}=await cloudClient.from('pickup_code_requests').select('id,reservation_id,created_at,expires_at,read_at').is('read_at',null).gt('expires_at',new Date().toISOString()).order('created_at').limit(20);
  if(error||cloudUser?.id!==uid||gen!==cloudAuthGeneration)return;
  const rows=(data||[]).map(n=>({...n,notice_source:'pickup_code'}));
  const existing=new Set(cloudProblemNotices.map(n=>n.id));
  if(rows.some(n=>!existing.has(n.id))){cloudProblemNotices=[...cloudProblemNotices,...rows.filter(n=>!existing.has(n.id))];updateInboxBadges();inboxRenderNotices()}
  pickupCodeOffer(rows);
 }catch(e){}finally{pickupCodePolling=false}
}
function pickupCodeMarkOpened(n){
 cloudProblemNoticeSeen.add(n.id);cloudProblemNoticePending.add(n.id);inboxRememberRead('problem:'+n.id);cloudProblemNoticeStore();void cloudSyncProblemNoticeReads();updateInboxBadges();
}
function pickupCodeOffer(rows){
 if(!cloudUser||!termsAccepted()||document.hidden)return;
 const active=rows.filter(n=>n.notice_source==='pickup_code'&&!n.read_at&&!cloudProblemNoticeSeen.has(n.id)&&!inboxDismissed.has('problem:'+n.id)&&Date.parse(n.expires_at)>Date.now());
 for(const n of active)laukurReceiptOnce('pickup-code:'+n.id,'arrival');
 const existingDialog=document.querySelector('dialog[open]');if(existingDialog){if(existingDialog.id==='pickupVerifyDialog'&&existingDialog.dataset.seller==='1'){for(const n of active)if(n.reservation_id===existingDialog.dataset.reservationId)pickupCodeMarkOpened(n)}return}
 const n=active.find(n=>{const o=cloudOrderById(n.reservation_id);return o?.seller_id===cloudUser.id&&o.status==='confirmed'});
 if(!n)return;
 pickupCodeMarkOpened(n);void laukurReceiptOpen(n.reservation_id,true);
}
async function pickupCodeOpenNotice(id){
 if(!pickupCodeValidId(id)||!cloudUser||!termsAccepted())return;
 const uid=cloudUser.id,gen=cloudAuthGeneration,still=()=>cloudUser?.id===uid&&gen===cloudAuthGeneration;
 try{
  const {data:n,error}=await cloudClient.from('pickup_code_requests').select('id,reservation_id,created_at,expires_at,read_at').eq('id',id).maybeSingle();
  if(!still()||error||!n)return;
  let o=cloudOrderById(n.reservation_id);
  if(!o){const result=await cloudClient.from('reservations').select(CLOUD_ORDER_COLS).eq('id',n.reservation_id).maybeSingle();if(!still()||result.error||!result.data)return;o=result.data;cloudOrders=mergeReservationUpdates(cloudOrders,[o])}
  if(o.seller_id!==uid||o.status!=='confirmed'){laukurAlert('Šis darījums vairs negaida saņemšanu.');return}
  if($('inboxDialog')?.open)closeInbox();
  const open=document.querySelector('dialog[open]');if(open&&open.id!=='pickupVerifyDialog'){laukurAlert('Pēc atvērtā loga aizvēršanas kodu vari atvērt no paziņojumiem.');return}
  if(open&&open.dataset.reservationId!==o.id){laukurAlert('Šobrīd ir atvērts cits darījums. Aizver to un izvēlies koda pieprasījumu paziņojumos.');return}
  pickupCodeMarkOpened(n);if(!open)void laukurReceiptOpen(o.id,true);
 }catch(e){}
}
