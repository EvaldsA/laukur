/* KlauKur administrator MFA and access gate. */
(function (root) {
  'use strict';
  async function adminMfaAccess(client,currentUserId,uid) {
    let member=false;
    const same=()=>!!uid&&currentUserId()===uid;
    const denied=()=>({member:same()&&member,allowed:false});
    try {
      if(!same())return denied();
      const membership=await client.rpc('laukur_admin_membership');
      if(!same()||membership.error||membership.data!==true)return denied();
      member=true;
      const aal=await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if(!same()||aal.error||aal.data?.currentLevel!=='aal2'||aal.data?.nextLevel!=='aal2')return denied();
      const access=await client.rpc('laukur_admin_access');
      return {member:same()&&member,allowed:same()&&!access.error&&access.data===true};
    } catch {return denied();}
  }
  function adminMfaService(client, currentUserId) {
    const unwrap = result => { if (result?.error) throw Error('mfa_request_failed'); return result?.data; };
    function same(uid) { if (!uid || currentUserId() !== uid) throw Error('session_changed'); }
    async function guard(uid) {
      same(uid);
      const user = unwrap(await client.auth.getUser())?.user;
      same(uid);
      if (user?.id !== uid) throw Error('session_changed');
      const allowed = unwrap(await client.rpc('laukur_admin_membership'));
      same(uid);
      if (allowed !== true) throw Error('admin_required');
    }
    async function read(uid) {
      await guard(uid);
      const all = unwrap(await client.auth.mfa.listFactors())?.all;
      same(uid);
      const aal = unwrap(await client.auth.mfa.getAuthenticatorAssuranceLevel());
      same(uid);
      if (!Array.isArray(all) || !aal || !['aal1','aal2'].includes(aal.currentLevel)) throw Error('mfa_unavailable');
      const factors = all.filter(f => f.factor_type === 'totp' && typeof f.id === 'string');
      return { verified: factors.filter(f => f.status === 'verified'), pending: factors.filter(f => f.status === 'unverified'), aal: aal.currentLevel, next: aal.nextLevel };
    }
    async function enroll(uid) {
      const state = await read(uid);
      if (state.pending.length) throw Error('pending_factor');
      if (state.verified.length && state.aal !== 'aal2') throw Error('challenge_required');
      same(uid);
      const data = unwrap(await client.auth.mfa.enroll({factorType:'totp', friendlyName: 'KlauKur ' + new Date().toISOString().slice(0,19), issuer:'KlauKur'}));
      same(uid);
      if (!data?.id || !/^data:image\/svg\+xml(?:;|,)/i.test(data.totp?.qr_code || '') || typeof data.totp?.secret !== 'string') throw Error('mfa_enroll_invalid');
      return { id:data.id, qr:data.totp.qr_code, secret:data.totp.secret };
    }
    async function verify(uid, id, code) {
      if (!/^\d{6}$/.test(code)) throw Error('invalid_code');
      const state = await read(uid);
      if (![...state.verified,...state.pending].some(f => f.id === id)) throw Error('unknown_factor');
      same(uid);
      unwrap(await client.auth.mfa.challengeAndVerify({factorId:id, code}));
      same(uid);
      const after = await read(uid);
      if (after.aal !== 'aal2' || after.next !== 'aal2' || !after.verified.some(f => f.id === id)) throw Error('mfa_not_confirmed');
      return after;
    }
    async function discard(uid,id) {
      const state = await read(uid);
      if (!state.pending.some(f => f.id === id)) throw Error('not_pending');
      if (state.verified.length && state.aal !== 'aal2') throw Error('challenge_required');
      same(uid);
      unwrap(await client.auth.mfa.unenroll({factorId:id}));
      same(uid);
      return read(uid);
    }
    return {read,enroll,verify,discard};
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {adminMfaService,adminMfaAccess};
  if (!root || !root.document) return;
  root.klaukurAdminMfaAccess=adminMfaAccess;
  let dialog = null, generation = 0;
  const el = (tag, text, attrs={}) => {
    const n = document.createElement(tag); if (text) n.textContent=text;
    for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
    return n;
  };
  function close() {
    generation++;
    const d=dialog;dialog=null;
    if(d){ if(d.open) d.close(); d.replaceChildren(); d.remove(); }
  }
  root.klaukurAdminMfaClose = close;
  root.klaukurAdminMfaOpen = async function (enterAdmin=false) {
    if (!cloudUser?.id || !cloudAdminMember || !cloudClient?.auth?.mfa) return;
    close(); const run=++generation, uid=cloudUser.id;
    const service=adminMfaService(cloudClient,()=>cloudUser?.id);
    const active=()=>generation===run&&dialog?.open&&cloudUser?.id===uid;
    const d=el('dialog','',{class:'review-dialog cloud-cancel-dialog','aria-labelledby':'klaukurMfaTitle'}); dialog=d;
    const panel=el('div','',{style:'padding:20px;display:grid;gap:12px'});
    const title=el('h2','Administratora drošība',{id:'klaukurMfaTitle'});
    const body=el('div','',{style:'display:grid;gap:12px'});
    const msg=el('p','',{role:'status','aria-live':'polite',style:'margin:0;overflow-wrap:anywhere'});
    let busy=false;
    const button=(label,fn)=>{const b=el('button',label,{type:'button'});b.addEventListener('click',()=>{if(!busy&&active())fn()});return b};
    const exit=el('button','Aizvērt',{type:'button'});exit.addEventListener('click',close);
    panel.append(title,body,msg,exit);d.append(panel);document.body.append(d);
    d.addEventListener('cancel',e=>{e.preventDefault();close()});d.addEventListener('close',()=>{if(dialog===d)close()});
    d.showModal();
    function working(flag){busy=flag;for(const b of body.querySelectorAll('button,input,select'))b.disabled=flag;}
    async function task(fn,onDone,onError){if(busy||!active())return;working(true);msg.textContent='Pārbaudām…';try{const result=await fn();if(active()){msg.textContent='';onDone(result)}}catch(e){if(active()){msg.textContent='Neizdevās pabeigt darbību. Pārbaudi savienojumu vai kodu un mēģini vēlreiz.';if(onError)onError(e);}}finally{if(active())working(false)}}
    function codeForm(id,onDone){
      const form=el('form','',{style:'display:grid;gap:8px'}), label=el('label','Sešciparu kods',{for:'klaukurMfaCode'}), input=el('input','',{id:'klaukurMfaCode',type:'text',inputmode:'numeric',autocomplete:'one-time-code',maxlength:'6',pattern:'[0-9]{6}',required:'',style:'width:100%;box-sizing:border-box;font-size:1.15rem;letter-spacing:.15em'}), submit=el('button','Pārbaudīt kodu',{type:'submit'});
      form.append(label,input,submit);form.addEventListener('submit',e=>{e.preventDefault();if(busy||!active())return;const code=input.value.trim();input.value='';task(()=>service.verify(uid,id,code),onDone)});return form;
    }
    function paint(state){
      body.replaceChildren();
      const verified=state.verified.length;
      body.append(el('p',verified ? (state.aal==='aal2'&&state.next==='aal2'?'Autentifikators ir piesaistīts, šī sesija ir apstiprināta (MFA).':'Autentifikators piesaistīts. Apstiprini šīs sesijas kodu.') : 'Piesaisti autentifikācijas lietotni, lai aizsargātu administratora kontu.'));
      body.append(el('p','Lai atvērtu administrēšanu, nepieciešama MFA pārbaude.'));
      if(enterAdmin&&verified&&state.aal==='aal2'&&state.next==='aal2') body.append(button('Atvērt administrēšanu',()=>{close();void cloudAdminOpen();}));
      if(verified && state.aal!=='aal2'){
        const select=el('select','',{'aria-label':'Autentifikators'});state.verified.forEach((f,i)=>select.append(el('option','Autentifikators '+(i+1),{value:f.id})));
        body.append(select,button('Ievadīt kodu',()=>{const id=select.value;body.replaceChildren(el('p','Atver autentifikācijas lietotni.'),codeForm(id,paint),button('Atpakaļ',refresh))}));return;
      }
      if(state.pending.length){
        body.append(el('p','Ir nepabeigta piesaiste. Ja QR kods vairs nav pieejams, atcel tikai nepabeigto piesaisti un sāc no jauna.'));
        state.pending.forEach((f,i)=>body.append(button('Atcelt nepabeigto piesaisti '+(i+1),()=>task(()=>service.discard(uid,f.id),paint))));return;
      }
      body.append(el('p','Pēc jauna autentifikatora apstiprināšanas citas ierīces var tikt izrakstītas. Rezerves autentifikatoru ieteicams glabāt atsevišķā drošā ierīcē.'));
      body.append(button(verified?'Pievienot rezerves autentifikatoru':'Piesaistīt autentifikatoru',()=>task(()=>service.enroll(uid),showEnroll,()=>body.append(button('Atjaunot statusu',refresh)))));
    }
    function showEnroll(data){
      body.replaceChildren(el('p','Noskenē QR kodu savā autentifikācijas lietotnē. Nevienam nesūti QR kodu, slepeno atslēgu vai sešciparu kodu.'));
      const qr=el('img','',{alt:'Autentifikatora piesaistes QR kods',width:'220',height:'220',style:'display:block;max-width:100%;height:auto;margin:auto;background:white;padding:8px;border-radius:8px;box-sizing:border-box'});qr.src=data.qr;
      const details=el('details');details.append(el('summary','Ievadīt atslēgu manuāli'),el('code',data.secret,{style:'overflow-wrap:anywhere;user-select:all'}));
      body.append(qr,details,codeForm(data.id,paint),button('Atjaunot statusu',refresh));
    }
    function refresh(){task(()=>service.read(uid),paint,()=>body.replaceChildren(button('Mēģināt vēlreiz',refresh)))}
    refresh();
  };
})(typeof window==='undefined'?null:window);
