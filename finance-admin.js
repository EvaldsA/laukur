// Admin-only presentation; the RPC authorizes every request against the server-side admin list.
async function financeAdminLoad(){
 const [dashboard,checks,recovery]=await Promise.all([cloudClient.rpc('klaukur_admin_finance_dashboard',{p_period:cloudAdminFilter,p_offset:-1}),cloudClient.rpc('klaukur_admin_finance_reconciliation').then(x=>x,()=>({error:true})),cloudClient.rpc('klaukur_admin_recovery_dashboard').then(x=>x,()=>({error:true}))]);
 if(dashboard.error||!dashboard.data)return dashboard;
 return {...dashboard,data:{...dashboard.data,reconciliation:checks.error?null:checks.data,recovery:recovery.error?null:recovery.data}};
}
function financeRecoveryHTML(data){
 const r=data?.recovery;
 if(!r||r.sandbox!==true||!Array.isArray(r.rows))return '<article class="admin-row finance-section"><strong>Darījumu atjaunošanās</strong><small role="status">Rindas dati pašlaik nav pieejami.</small></article>';
 const n=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
 const total=n(r.total),review=n(r.review),overdue=n(r.overdue),due=n(r.due);
 const kinds={capture:'Iekasēšana',release:'Autorizācijas atbrīvošana',transfer:'Pārskaitījums',refund:'Atmaksa',reversal:'Pārskaitījuma atmaksa',intent_sync:'Autorizācijas pārbaude'};
 const states={waiting:'Gaida pārbaudi',leased:'Pārbauda',retry:'Atkārtota pārbaude',review:'Jāpārskata'};
 const codes={stripe_transient:'Stripe savienojuma kļūme',stripe_permission:'Stripe piekļuve nav pieejama',refund_pending:'Stripe apstrādā atmaksu',state_changed:'Darījuma statuss mainījies',capture_not_executed:'Iekasēšana vēl nav izpildīta',release_not_executed:'Atbrīvošana vēl nav izpildīta',transfer_not_executed:'Pārskaitījums vēl nav izpildīts',refund_not_executed:'Atmaksa vēl nav izpildīta',reversal_not_executed:'Reverss vēl nav izpildīts',conflicting_requests:'Pretrunīgi pieprasījumi'};
 const age=Date.parse(r.as_of)-Date.parse(r.last_run),healthy=r.scheduler_active===true&&r.last_status==='succeeded'&&Number.isFinite(age)&&age>=0&&age<180000;
 let h='<article class="admin-row finance-section"><div class="admin-row-top"><strong>Darījumu atjaunošanās</strong>'+cloudAdminPill(!healthy?'Pārbaudes statuss jāpārbauda':total?total+' neatrisināti':'Rinda tukša',!healthy||review||overdue?'warn':total?'warn':'good')+'</div><small>Automātiska Stripe statusa pārbaude ik pēc 30 sekundēm. Šeit ir tikai neatrisināti tehniski darbi.</small><div class="finance-counts"><span>Aktīvi <b>'+total+'</b></span><span>Jāpārskata <b>'+review+'</b></span><span>Vecāki par 1 h <b>'+overdue+'</b></span><span>Pārbaude pienākusi <b>'+due+'</b></span></div><small>Pēdējā pārbaude: '+esc(cloudAdminDate(r.last_run))+'</small>';
 if(total===0)h+='<small>Nav neatrisinātu tehnisko darījumu.</small>';
 else h+=r.rows.map(x=>'<div class="admin-status-line"><span>'+esc(kinds[x.kind]||'Tehniska pārbaude')+(x.transaction_number?'<small>Darījums: '+esc(x.transaction_number)+'</small>'+financeHistoryLink(x.transaction_number):'')+'<small>'+esc(codes[x.last_code]|| (x.last_code?'Nepieciešama statusa pārbaude':'Gaida pārbaudi'))+'</small><small>Atklāts: '+esc(cloudAdminDate(x.discovered_at))+' · Mēģinājumi: '+n(x.attempts)+'</small><small>'+esc(x.status==='leased'?'Pārbaudes termiņš: ':'Nākamā pārbaude: ')+esc(cloudAdminDate(x.next_check_at))+'</small></span>'+cloudAdminPill(x.review_only?'Jāpārskata':states[x.status]||'Nezināms',x.review_only||x.status==='review'?'bad':'warn')+'</div>').join('')+(total>r.rows.length?'<small>Redzami pirmie '+r.rows.length+' no '+total+' darbiem.</small>':'');
 return h+'<small>Stripe maksājumu atkārtošana vēl nav aktivizēta. Jau verificēti darbi automātiski pazūd no aktīvās rindas.</small></article>';
}
function financeReconciliationHTML(data){
 const r=data?.reconciliation;
 if(!r||r.sandbox!==true||!Array.isArray(r.categories)||!Array.isArray(r.rows))return '<article class="admin-row finance-section"><strong>Finanšu neatbilstības</strong><small role="status">Salīdzināšanas dati pašlaik nav pieejami.</small></article>';
 const n=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
 const labels={charge_conflict:'Maksājuma dati atšķiras',refund_conflict:'Atmaksas dati atšķiras',charge_missing_evidence:'Trūkst maksājuma Stripe datu',refund_missing_evidence:'Trūkst atmaksas Stripe datu',charge_not_confirmed:'Maksājums atkārtoti nav apstiprināts',refund_not_confirmed:'Atmaksa atkārtoti nav apstiprināta',charge_stale:'Maksājuma pārbaude novecojusi',refund_stale:'Atmaksas pārbaude novecojusi',internal_reconciliation:'Jāsalīdzina darījuma iekšējā uzskaite',payout_scan:'Pārdevēja izmaksu dati nepilnīgi',sync_stale:'Sinhronizācija kavējas',sync_errors:'Sinhronizācijā konstatētas kļūdas'};
 const count=n(r.alert_count),high=n(r.high_count),waiting=n(r.waiting),total=n(r.expected),verified=n(r.verified);
 let h='<article class="admin-row finance-section"><div class="admin-row-top"><strong>Finanšu neatbilstības</strong>'+cloudAdminPill(count?count+' brīdinājumi':waiting?'Gaida pārbaudi':'Nav brīdinājumu',high?'bad':count||waiting?'warn':'good')+'</div><small>Viss laiks · Stripe Sandbox, pārbaudes ik stundu, atkārtota pārbaude ik pēc 24 h.</small><div class="finance-counts"><span>Apstiprināti <b>'+verified+' / '+total+'</b></span><span>Gaida <b>'+waiting+'</b></span><span>Augsta prioritāte <b>'+high+'</b></span></div>';
 if(r.last_sync)h+='<small>Pēdējā pabeigtā sinhronizācija: '+esc(cloudAdminDate(r.last_sync))+'</small>';
 if(count)h+=r.categories.map(x=>'<div class="admin-status-line"><span>'+esc(labels[x.code]||'Nepārbaudīti dati')+'</span>'+cloudAdminPill(String(n(x.n)),x.severity==='high'?'bad':'warn')+'</div>').join('')+'<details class="seller-history-fold"><summary>Brīdinājumu saraksts</summary>'+r.rows.map(x=>'<div class="admin-status-line"><span>'+esc(labels[x.code]||'Nepārbaudīti dati')+(x.product_name?'<small>'+esc(x.product_name)+'</small>':'')+(x.reservation_id?'<small>Darījums: '+esc(x.transaction_number||x.reservation_id)+'</small>'+financeHistoryLink(x.transaction_number):'')+(x.event_at?'<small>'+esc(cloudAdminDate(x.event_at))+'</small>':'')+'</span>'+cloudAdminPill(x.severity==='high'?'Pārbaudīt':'Uzmanību',x.severity==='high'?'bad':'warn')+'</div>').join('')+(count>r.rows.length?'<small>Redzami pirmie '+r.rows.length+' no '+count+' brīdinājumiem.</small>':'')+'</details>';
 return h+'<small>Neatbilstības netiek labotas automātiski. Nepārbaudīts nav tas pats, kas nepareizs.</small></article>';
}
function financeAdminMoney(value){return value===null||value===undefined||!Number.isFinite(Number(value))?'Nav datu':cloudAdminMoney(value)}
function financeAdminPage(data){
 if(!data||data.sandbox!==true)return '<article class="admin-empty admin-error">Finanšu datu režīms nav apstiprināts.</article>';
 const t=data.summary||{},p=data.payouts||{},s=data.sync||{},r=data.rule;
 const metric=(label,value,note='',tone='')=>'<article class="admin-metric finance-metric '+tone+'"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong>'+(note?'<small>'+esc(note)+'</small>':'')+'</article>';
 const known=(val,missing)=>Number(missing)>0?'Nav pilnīgu datu':financeAdminMoney(val);
 const missing=(n,val)=>Number(n)>0?Number(n)+' bez datiem · zināmā summa '+financeAdminMoney(val):'';
 const amount=(label,note,val)=>'<div class="admin-status-line"><span>'+esc(label)+(note?'<small class="finance-detail">'+esc(note)+'</small>':'')+'</span><strong>'+esc(financeAdminMoney(val))+'</strong></div>';

 let h='<section class="finance-admin"><div class="finance-top"><span class="admin-pill warn">Sandbox · testa dati</span><button type="button" class="admin-secondary" onclick="cloudAdminLoad(true)">Atsvaidzināt</button></div><p class="admin-note">Darījumi atlasīti pēc iekasēšanas datuma (neiekasēti — pēc izveides). Atmaksas pieskaitītas attiecīgajiem darījumiem, nevis izmaksas datumam.</p>';
 h+=financeRecoveryHTML(data);
 h+=financeReconciliationHTML(data);
 h+='<div class="finance-period" aria-label="Darījumu periods">'+[['all','Viss laiks'],['month','Šomēnes'],['30d','30 dienas'],['7d','7 dienas']].map(([key,label])=>'<button type="button" aria-pressed="'+(cloudAdminFilter===key)+'" onclick="cloudAdminFilterChange(\''+key+'\')">'+label+'</button>').join('')+'</div>';
 h+='<div class="admin-metrics finance-grid">'+metric('Pircēji kopā samaksājuši',financeAdminMoney(t.captured_cents),(t.captured_count||0)+' maksājumi')+metric('Pircējiem atgriezts',known(t.known_refunded_cents,t.refund_unknown),missing(t.refund_unknown,t.known_refunded_cents))+metric('Realizēto pirkumu vērtība',known(t.known_net_customer_cents,t.refund_unknown),missing(t.refund_unknown,t.known_net_customer_cents))+metric('Pārdevējiem pārskaitīts uz Stripe',known(t.known_net_seller_cents,t.seller_unknown),missing(t.seller_unknown,t.known_net_seller_cents))+metric('KlauKur finanšu rezultāts',known(t.known_result_cents,t.result_unknown),missing(t.result_unknown,t.known_result_cents)||'Pirms citām izmaksām un nodokļiem',Number(t.result_unknown)>0?'':Number(t.known_result_cents)<0?'finance-negative':'finance-positive')+'</div>';
 h+='<article class="admin-row finance-section"><strong>Pakalpojumu izmaksas</strong>'+amount('KlauKur ieturētā summa',missing(t.retained_unknown,t.known_retained_cents),Number(t.retained_unknown)>0?null:t.known_retained_cents)+amount('Stripe izmaksas (KlauKur izdevumi)',missing(t.cost_unknown,t.known_cost_cents),Number(t.cost_unknown)>0?null:t.known_cost_cents)+'<small>Stripe izmaksas ir platformas izdevumi, nevis automātiski papildu maksa klientam.</small>'+ (r?'<div class="admin-status-line"><span>Plānotā likme<small class="finance-detail">Netiek ieturēta automātiski</small></span><strong>'+esc((Number(r.rate_bps)/100).toLocaleString('lv-LV')+'% + '+financeAdminMoney(r.fixed_cents))+'</strong></div>':'<p>Nav konfigurētas likmes.</p>')+amount('Plānotā komisija atlasītajiem darījumiem',missing(t.planned_unknown,t.planned_cents),Number(t.planned_unknown)>0?null:t.planned_cents)+'<p class="admin-note">Vēsturiskajiem testa darījumiem plānotā komisija netiek piešķirta atpakaļejoši.</p></article>';
 h+='<article class="admin-row finance-section"><div class="admin-row-top"><strong>Izmaksas pārdevējiem</strong>'+cloudAdminPill((p.complete_sellers||0)+'/'+(p.sellers||0)+' pārbaudīti',Number(p.complete_sellers)===Number(p.sellers)?'good':'warn')+'</div><small>Viss laiks · Stripe kontu izmaksas, nevis maksājumi uz Stripe atlikumu.</small>'+amount('Stripe atzīmēts kā izmaksāts','',Number(p.complete_sellers)===Number(p.sellers)?p.known_paid_cents:null)+amount('Gaida izmaksu','',Number(p.complete_sellers)===Number(p.sellers)?p.known_pending_cents:null)+amount('Neizdevās / atcelts','',Number(p.complete_sellers)===Number(p.sellers)?p.known_failed_cents:null)+'<small>Pēdējās pilnīgās pārbaudes aktualitāte: līdz 2 stundām. Bankas konta atlikumu neattēlojam.</small></article>';
 h+='<article class="admin-row finance-section"><div class="admin-row-top"><strong>Datu pārbaude</strong>'+cloudAdminPill(!s.finished_at?'Gaida':Number(s.errors)===0?'Bez kļūdām':'Ir kļūdas',s.finished_at&&Number(s.errors)===0?'good':'warn')+'</div><small>Pēdējā sinhronizācija: '+esc(cloudAdminDate(s.finished_at||s.created_at))+'</small><div class="finance-counts"><span>Mēģinājumi <b>'+esc(t.attempts||0)+'</b></span><span>Autorizēti <b>'+esc(t.authorized_count||0)+'</b></span><span>Atcelti <b>'+esc(t.cancelled_count||0)+'</b></span><span>Jāsalīdzina <b>'+esc(t.reconciliation_needed||0)+'</b></span></div></article>';
 return h+'<p class="admin-note">Rezultātā nav iekļauta Connect mēneša maksa, bankas izmaksu komisijas, PVN vai citi uzņēmuma izdevumi. Tas nav grāmatvedības peļņas pārskats.</p></section>';
}

const financeHistoryStatuses={captured:['Iekasēts','good'],refunded:['Atmaksāts','warn'],cancelled:['Atcelts','bad'],expired:['Beidzies termiņš','warn'],authorized:['Autorizēts','warn'],failed:['Neizdevās','bad'],processing:['Apstrādē','warn'],created:['Izveidots',''],requires_action:['Gaida darbību','warn'],no_payment:['Nav maksājuma','']};
function financeHistoryForm(){
 return '<section class="finance-section admin-row" id="financeHistory"><strong>Darījumu meklēšana</strong><form class="finance-history-form" onsubmit="financeHistorySubmit(event)" oninput="financeHistoryReset(this)"><label>Meklēšana<input name="search" type="search" maxlength="100" placeholder="Produkts vai darījuma ID"></label><div class="finance-history-dates"><label>No<input name="from" type="date"></label><label>Līdz<input name="to" type="date"></label></div><label>Statuss<select name="status"><option value="all">Visi statusi</option>'+Object.entries(financeHistoryStatuses).map(([v,[label]])=>'<option value="'+esc(v)+'">'+esc(label)+'</option>').join('')+'</select></label><small>Izvēlies periodu līdz 91 dienai vai ievadi pilnu darījuma ID.</small><button type="submit">Meklēt darījumus</button></form><div class="finance-history-results" aria-live="polite"></div></section>';
}
function financeHistoryReset(form){const area=form.closest('#financeHistory');if(!area)return;area._request=(area._request||0)+1;area._filter=null;area.querySelector('.finance-history-results').replaceChildren();form.querySelector('button').disabled=false}
function financeHistorySubmit(event){
 event.preventDefault();const f=event.currentTarget,area=f.closest('#financeHistory'),search=f.elements.search.value.trim(),from=f.elements.from.value,to=f.elements.to.value,status=f.elements.status.value;
 const exact=/^(KK[- ]?)?\d{4}[- ]?\d{4}[- ]?\d{4}$/i.test(search);
 if(!exact&&(!from||!to||to<from||(Date.parse(to)-Date.parse(from))/86400000>90)){area.querySelector('.finance-history-results').textContent='Izvēlies derīgu periodu līdz 91 dienai vai ievadi pilnu darījuma ID.';return}
 area._filter={p_from:from||null,p_to:to||null,p_status:status,p_search:search};financeHistoryFetch(area,0);
}
function financeHistoryPage(button,offset){const area=button.closest('#financeHistory');if(area?._filter)financeHistoryFetch(area,offset)}
async function financeHistoryFetch(area,offset){
 if(!area?._filter||!cloudUser||!cloudAdminAllowed||cloudAdminSection!=='transactions')return;
 const uid=cloudUser.id,request=area._request=(area._request||0)+1,result=area.querySelector('.finance-history-results'),button=area.querySelector('form button'),still=()=>area.isConnected&&area._request===request&&uid===cloudUser?.id&&cloudAdminAllowed&&cloudAdminSection==='transactions';
 button.disabled=true;result.textContent='Meklē…';
 try{
  const {data,error}=await cloudClient.rpc('klaukur_admin_finance_history',{...area._filter,p_offset:offset});
  if(!still())return;if(error||data?.sandbox!==true||!Array.isArray(data.rows))throw error||Error('invalid result');
  result.innerHTML=financeHistoryRowsHTML(data,offset);if(area._jump&&data.rows.length===1){const card=result.querySelector('details');if(card)card.open=true}area._jump=false;
 }catch(e){if(still())result.textContent='Neizdevās ielādēt darījumus. Mēģini vēlreiz.'}
 finally{if(still())button.disabled=false}
}
function financeHistoryRowsHTML(data,offset){
 const rows=data.rows||[],total=Number(data.total)||0;
 const amount=(label,note,val)=>'<div class="admin-status-line"><span>'+esc(label)+'</span><strong>'+esc(financeAdminMoney(val))+'</strong></div>';
 let h='<div class="admin-list-head"><strong>Atlasītie darījumi</strong><small>'+esc(total)+' ieraksti</small></div>';
 h+=rows.length?rows.map(row=>{const [label,tone]=financeHistoryStatuses[row.status]||['Nezināms','warn'];const refund=Number(row.refunded_cents)>0;return '<details class="admin-row finance-transaction" data-number="'+esc(row.transaction_number||'')+'" ontoggle="financeTransactionToggle(this)"><summary><div><strong>'+esc(row.product_name||'Darījums')+'</strong><small>'+esc(cloudAdminDate(row.event_at))+' · '+esc(label)+(row.is_demo?' · Demo':'')+'</small><small>'+esc(row.transaction_number||'')+'</small></div><div class="finance-transaction-end"><strong>'+esc(financeAdminMoney(row.captured_cents))+'</strong>'+cloudAdminPill(label,tone)+'</div></summary><div class="finance-transaction-body">'+transactionNumberHTML(row.transaction_number)+'<div class="admin-transaction-detail" aria-live="polite"></div><strong>Maksājuma dati</strong>'+amount('Rezervētā maksājuma summa','',row.payment_requested_cents)+amount('Atmaksāts','',row.refunded_cents)+amount('Pārdevējam uz Stripe','',row.net_seller_transfer_cents)+'<strong>Pakalpojumu izmaksas</strong>'+amount('KlauKur ieturētā summa','',row.actual_retained_before_costs_cents)+amount('Stripe izmaksas (KlauKur izdevumi)','',row.verified_payment_cost_cents)+amount('Rezultāts pēc izmaksām','',row.platform_after_payment_cost_cents)+(refund?'<small>Atmaksa iekļauta kopsavilkumā.</small>':'')+'</div></details>'}).join(''):'<p>Nav atrasti atbilstoši darījumi.</p>';
 if(total>30||offset>0)h+='<div class="admin-pagination"><button type="button" class="admin-secondary" onclick="financeHistoryPage(this,'+Math.max(0,offset-30)+')" '+(offset===0?'disabled':'')+'>‹ Iepriekš</button><small>'+esc(total?offset+1:0)+'–'+esc(Math.min(offset+rows.length,total))+' / '+esc(total)+'</small><button type="button" class="admin-secondary" onclick="financeHistoryPage(this,'+(offset+30)+')" '+(offset+30>=total?'disabled':'')+'>Tālāk ›</button></div>';
 return h;
}

function financeHistoryLink(number){
 if(!/^KK-\d{4}-\d{4}-\d{4}$/.test(number||''))return '';
 return '<button type="button" class="admin-secondary admin-transaction-link" data-number="'+esc(number)+'" onclick="financeHistoryJump(this.dataset.number)">Atvērt darījumu ›</button>';
}
function financeHistoryJump(number){
 if(!cloudUser||!cloudAdminAllowed||!/^KK-\d{4}-\d{4}-\d{4}$/.test(number||''))return;
 cloudAdminSwitch('transactions');
 const area=document.getElementById('financeHistory');if(!area)return;
 const f=area.querySelector('form');f.elements.search.value=number;
 area._filter={p_from:null,p_to:null,p_status:'all',p_search:number};area._jump=true;financeHistoryFetch(area,0);
 window.scrollTo({top:0,behavior:'auto'});
}
async function financeTransactionToggle(card){
 const slot=card.querySelector('.admin-transaction-detail');if(!slot)return;
 const seq=card._detailSeq=(card._detailSeq||0)+1;
 if(!card.open){slot.replaceChildren();return}
 const uid=cloudUser?.id,number=card.dataset.number;
 if(!uid||!cloudAdminAllowed||cloudAdminSection!=='transactions'||!/^KK-\d{4}-\d{4}-\d{4}$/.test(number||''))return;
 const still=()=>card.isConnected&&card.open&&card._detailSeq===seq&&cloudUser?.id===uid&&cloudAdminAllowed&&cloudAdminSection==='transactions';
 slot.textContent='Ielādē darījuma informāciju…';
 try{
  const {data,error}=await cloudClient.rpc('klaukur_admin_transaction_detail',{p_number:number});
  if(!still())return;if(error||data?.sandbox!==true||data.transaction_number!==number)throw Error('invalid detail');
  slot.innerHTML=financeTransactionDetailHTML(data);
 }catch(e){if(still())slot.textContent='Informāciju neizdevās ielādēt. Sakļauj un atver darījumu vēlreiz.'}
}
function financeTransactionDetailHTML(d){
 const p=d.payment||{},v=d.pickup||{},refund=d.refund,labels={pending:'Gaida apstiprinājumu',confirmed:'Apstiprināts',received:'Saņemts',cancelled:'Atcelts',rejected:'Noraidīts'};
 const methods={gps:'GPS pārbaude',code:'Koda pārbaude',demo_confirmation:'Demo apstiprinājums'};
 const statuses=financeHistoryStatuses;
 const line=(label,value)=>'<div class="admin-status-line"><span>'+esc(label)+'</span><strong>'+esc(value==null||value===''?'Nav datu':value)+'</strong></div>';
 const date=(label,value)=>line(label,value?cloudAdminDate(value):'Nav reģistrēts');
 const person=(role,name,id)=>'<div class="admin-transaction-person"><strong>'+esc(role)+'</strong><span>'+esc(name||'Nav datu')+'</span><small>Lietotāja ID: <span class="transaction-number-text">'+esc(id||'Nav datu')+'</span></small></div>';
 let h='<strong>Darījuma dalībnieki</strong>'+person('Pircējs',d.buyer_name,d.buyer_id)+person('Pārdevējs',d.seller_name,d.seller_id);
 h+='<strong>Rezervācija un saņemšanas vieta</strong>'+line('Produkts',d.product_name)+line('Daudzums',String(d.quantity??'')+' '+(d.unit||''))+line('Vienības cena',financeAdminMoney(d.unit_price_cents))+line('Rezervācijas vērtība',financeAdminMoney(d.reserved_cents))+line('Vieta',d.area);
 if(d.latitude!=null&&d.longitude!=null&&Number.isFinite(Number(d.latitude))&&Number.isFinite(Number(d.longitude)))h+=line('Rezervācijas punkta koordinātes',Number(d.latitude).toFixed(5)+', '+Number(d.longitude).toFixed(5));
 h+='<small>Rezervācijā saglabātā vieta, nevis lietotāja pašreizējā GPS atrašanās vieta.</small>';
 h+='<strong>Darījuma norise</strong>'+line('Rezervācijas statuss',labels[d.status]||d.status)+date('Izveidota',d.created_at)+date('Pēdējās izmaiņas',d.updated_at)+date('Plānotā saņemšana',d.pickup_eta)+line('Saņemšanas pārbaude',v.verified_at?(methods[v.method]||'Pārbaude reģistrēta'):'Nav reģistrēta')+(v.verified_at?date('Pārbaudes laiks',v.verified_at):'')+date('Saņemšanas apstiprinājuma pieprasījums',p.receipt_requested_at)+line('Preces saņemšanas statuss',d.status==='received'?'Atzīmēta kā saņemta':'Nav atzīmēta kā saņemta')+line('Maksājuma statuss',d.payment?(statuses[p.status]?.[0]||p.status):'Nav testa maksājuma')+date('Autorizēts',p.authorized_at)+date('Iekasēts',p.captured_at)+date('Atbrīvota rezervētā summa',p.released_at)+date('Pārskaitīts uz Stripe',p.transferred_at)+date('Stripe maksājuma atkārtota pārbaude',p.stripe_checked_at)+line('Pārbaudes rezultāts',({verified:'Apstiprināts',conflict:'Neatbilstība',pending:'Gaida pārbaudi',missing:'Trūkst datu'})[p.stripe_check_result]||'Nav apstiprināts');
 if(d.cancelled_by||d.cancellation_reason)h+=line('Atcēla',d.cancelled_by===d.buyer_id||d.cancelled_by==='buyer'?'Pircējs':d.cancelled_by===d.seller_id||d.cancelled_by==='seller'?'Pārdevējs':d.cancelled_by?'Sistēma / cits':'Nav datu')+line('Atcelšanas iemesls',d.cancellation_reason);
 if(d.corrections?.length)h+='<strong>Cenas korekcijas (pēdējās 20)</strong>'+d.corrections.map(x=>line(({proposed:'Ierosināta',approved:'Apstiprināta',rejected:'Noraidīta',withdrawn:'Atsaukta',superseded:'Aizstāta'})[x.kind]||x.kind,financeAdminMoney(x.amount_cents)+' · '+cloudAdminDate(x.created_at))).join('');
 if(refund)h+='<strong>Atmaksa</strong>'+line('Statuss',({requested:'Pieprasīta',pending:'Apstrādē',succeeded:'Veikta',failed:'Neizdevās',canceled:'Atcelta',requires_action:'Gaida darbību'})[refund.status]||refund.status)+line('Summa',financeAdminMoney(refund.amount_cents))+date('Pieprasīta',refund.created_at)+date('Pēdējās izmaiņas',refund.updated_at);
 if(d.reports?.length)h+='<strong>Problēmu pieteikumi</strong>'+d.reports.map(x=>line(({open:'Jauns',reviewing:'Izskata',resolved:'Atrisināts',closed:'Slēgts'})[x.status]||x.status,cloudAdminDate(x.created_at)+' · '+(x.participant_match?'Iesniedzējs sakrīt ar rezervācijas pircēju':'Iesniedzējs nesakrīt — pārbaudīt'))).join('');
 if(p.captured_at&&d.status!=='received')h+='<p class="admin-transaction-warning">Jāpārbauda: maksājums iekasēts, bet prece nav atzīmēta kā saņemta.</p>';
 h+='<small>Saņemšanas pārbaude un statusi palīdz izvērtēt situāciju, bet nepierāda preces fizisku nodošanu. Precīzs pārdevēja apstiprinājuma laiks nav atsevišķi uzkrāts.</small>';
 return h;
}


