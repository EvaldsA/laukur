'use strict';
const app=window.supabase?.createClient("https://gpfcdvpzhcdqcrnmveno.supabase.co","sb_publishable_Dm_q2_yjAm6GNc4-kG3Sfg_a3veDB1o",{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const $=id=>document.getElementById(id);
let uid=null, instance=null, busy=false, state=null, loader=null, version=0,refreshFailed=false,lastRefreshAt=0;
const statusLabels={not_started:'Stripe konts vēl nav izveidots.',creating:'Tiek veidots Stripe konts.',pending:'Stripe konts gaida pārbaudi.',restricted:'Nepieciešama papildu informācija.',inactive:'Stripe konts vēl nav aktīvs.',unsupported:'Pārskaitījumi šim kontam nav pieejami.',unrequested:'Pārskaitījumi vēl nav pieprasīti.',unknown:'Stripe konta statuss vēl nav zināms.',active:'Stripe testa konts ir gatavs pārskaitījumiem.'};
function errorMessage(message=''){ $('error').textContent=message; $('error').hidden=!message; }
function updateButtons(){ $('refresh').hidden=!refreshFailed||!uid;$('refresh').disabled=busy||!uid; $('start').disabled=busy||!state?.configured; $('dashboard').disabled=busy; $('start').hidden=!state?.configured||!uid; $('dashboard').hidden=!state?.ready||!uid; $('start').textContent=state?.transferStatus==='not_started'?'Sākt pārdevēja reģistrāciju':state?.ready?'Atvērt reģistrācijas informāciju':'Turpināt pārdevēja reģistrāciju'; }
function lock(next){busy=next;updateButtons()}
async function invoke(action,expectedUid=uid){
 if(!app||!expectedUid||expectedUid!==uid)throw new Error('Pieraksties KlauKur profilā.');
 const {data:{user},error:authError}=await app.auth.getUser();
 if(authError||user?.id!==expectedUid||expectedUid!==uid)throw new Error('KlauKur sesija mainījusies. Atver profilu no jauna.');
 const {data,error}=await app.functions.invoke('stripe-accounts',{body:{action}});
 if(expectedUid!==uid)throw new Error('KlauKur sesija mainījusies.');
 if(error){
  let message='Neizdevās savienoties ar Stripe testa serveri.';
  try{const body=await error.context?.json();if(typeof body?.error==='string')message=body.error.slice(0,200)}catch{}
  throw new Error(message);
 }
 if(!data||data.error)throw new Error('Stripe testa serveris neatbildēja pareizi.');
 return data;
}
async function readStatus(){
 const current=uid,v=version;
 const data=await invoke('status',current);
 if(v!==version||current!==uid)return;
 if(data.configured&&!/^pk_test_/.test(data.publishableKey||''))throw new Error('Stripe testa konfigurācija neatbilst.');
 state=data;
 $('status').textContent=!data.configured?'Stripe Sandbox atslēgas vēl nav konfigurētas.':data.ready?statusLabels.active:(statusLabels[data.transferStatus]||statusLabels.unknown);
 updateButtons();
}
async function refresh(){
 if(busy||!uid)return;
 const current=uid,v=version;lastRefreshAt=Date.now();refreshFailed=false;lock(true);errorMessage();$('status').setAttribute('aria-busy','true');
 try{await readStatus()}catch(e){if(uid===current&&version===v){refreshFailed=true;state=null;$('status').textContent='Stripe konta statusu nevarēja pārbaudīt.';errorMessage(e.message)}}finally{if(uid===current&&version===v){$('status').setAttribute('aria-busy','false');lock(false)}}
}
function refreshOnReturn(){if(uid&&!busy&&$('registration').hidden&&!document.hidden&&Date.now()-lastRefreshAt>=10000)refresh()}
window.addEventListener('focus',refreshOnReturn);window.addEventListener('pageshow',e=>{if(e.persisted){lastRefreshAt=0;refreshOnReturn()}});document.addEventListener('visibilitychange',refreshOnReturn);
setInterval(()=>{if(state?.configured&&!state.ready&&state.transferStatus!=='not_started')refreshOnReturn()},30000);
function waitForStripe(){
 if(window.StripeConnect?.init)return Promise.resolve(window.StripeConnect);
 if(loader)return loader;
 loader=new Promise((resolve,reject)=>{
  window.StripeConnect=window.StripeConnect||{};
  const script=document.createElement('script');
  let done=false;const finish=(error)=>{if(done)return;done=true;clearTimeout(timer);if(error){script.remove();loader=null;reject(error)}else resolve(window.StripeConnect)};
  const timer=setTimeout(()=>finish(new Error('Stripe forma netika ielādēta. Pārlādē lapu.')),20000);
  window.StripeConnect.onLoad=()=>finish();
  script.src='https://connect-js.stripe.com/v1.0/connect.js';script.async=true;script.onerror=()=>finish(new Error('Stripe formu neizdevās ielādēt.'));document.head.appendChild(script);
 });
 return loader;
}
async function begin(){
 if(busy||!uid||!state?.configured)return;
 lock(true);errorMessage();
 const current=uid,v=version;
 try{
  if(instance){$('registration').hidden=false;return}
  const connect=await waitForStripe();
  if(v!==version||uid!==current)return;
  instance=connect.init({publishableKey:state.publishableKey,locale:'lv-LV',appearance:{overlays:'dialog',variables:{colorPrimary:'#28613d',colorText:'#23432e',borderRadius:'12px',fontFamily:'system-ui, sans-serif'}},fetchClientSecret:async()=>{
   try{const data=await invoke('account_session',current);if(typeof data.client_secret!=='string'||!data.client_secret)throw new Error('Stripe testa sesija nav pieejama.');return data.client_secret}
   catch(e){if(uid===current)errorMessage(e.message);throw e}
  }});
  const onboarding=instance.create('account-onboarding');
  onboarding.setOnExit(()=>{if(uid===current){$('registration').hidden=true;$('onboarding').replaceChildren();$('banner').replaceChildren();instance=null;refresh()}});
  const banner=instance.create('notification-banner');
  for(const component of [onboarding,banner])component.setOnLoadError?.(()=>{if(uid===current)errorMessage('Stripe formu nevar ielādēt. Pārbaudi savienojumu un pārlādē lapu.')});
  $('banner').replaceChildren(banner);$('onboarding').replaceChildren(onboarding);$('registration').hidden=false;
 }catch(e){if(uid===current){instance=null;errorMessage(e.message)}}finally{lock(false)}
}
async function dashboard(){
 if(busy||!uid||!state?.ready)return;lock(true);errorMessage();
 try{const data=await invoke('dashboard');const url=new URL(data.url);if(url.protocol!=='https:'||!(url.hostname==='stripe.com'||url.hostname.endsWith('.stripe.com'))||url.username||url.password)throw new Error('Stripe saite nav derīga.');location.assign(url.href)}catch(e){errorMessage(e.message)}finally{lock(false)}
}
function clearSession(){
 version++;uid=null;state=null;busy=false;refreshFailed=false;lastRefreshAt=0;$('status').setAttribute('aria-busy','false');
 if(instance){try{instance.logout()}catch{}instance=null}
 $('banner').replaceChildren();$('onboarding').replaceChildren();$('registration').hidden=true;updateButtons();
 $('status').textContent='Pieraksties savā KlauKur kontā.';
}
$('start').addEventListener('click',begin);$('refresh').addEventListener('click',refresh);$('dashboard').addEventListener('click',dashboard);
async function boot(){
 if(!app){$('status').textContent='Konta sistēma nav pieejama.';updateButtons();return}
 const {data:{user},error}=await app.auth.getUser();
 if(error||!user){clearSession();return}
 const {data:terms,error:termsError}=await app.from('laukur_terms_acceptances').select('version').eq('user_id',user.id).eq('version','beta-0.1-2026-12-25').maybeSingle();if(termsError){clearSession();$('status').textContent='Neizdevās pārbaudīt lietošanas noteikumus. Atgriezies profilā un mēģini vēlreiz.';return}if(!terms){location.replace('./#profile');return}uid=user.id;
 app.auth.onAuthStateChange((_event,session)=>{if(session?.user?.id!==uid&&uid)setTimeout(clearSession,0)});
 const {data,error:permissionError}=await app.rpc('laukur_enroll_google_buyer_test');
 if(permissionError||data?.seller!==true){clearSession();$('status').textContent='Testa pārdevēja konts pieejams pēc e-pasta apstiprināšanas un beta noteikumu pieņemšanas.';return}
 await refresh();
}
boot().catch(()=>{clearSession();errorMessage('Neizdevās pārbaudīt KlauKur kontu.')});
