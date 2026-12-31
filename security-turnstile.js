/* Turnstile preparation for Supabase email/password Auth.
   Activate ONLY with a real Cloudflare sitekey and matching server-side
   Supabase Auth CAPTCHA configuration. Empty key intentionally disables it.
   Never store the secret key in this file. Google OAuth is not covered. */
(() => {
  "use strict";
  const SITE_KEY = "";
  let loading = null, active = false;
  function failure(code) { return Object.assign(new Error(code),{code}); }
  function load() {
    if(window.turnstile?.render)return Promise.resolve(window.turnstile);
    if(loading)return loading;
    loading=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async=true;
      const timer=setTimeout(()=>{script.remove();reject(failure("captcha_failed"));},15000);
      script.onload=()=>{clearTimeout(timer);if(window.turnstile?.render)resolve(window.turnstile);else reject(failure("captcha_failed"));};
      script.onerror=()=>{clearTimeout(timer);script.remove();reject(failure("captcha_failed"));};
      document.head.append(script);
    }).catch(e=>{loading=null;throw e;});
    return loading;
  }
  window.klaukurTurnstileToken=async function(mode) {
    if(!SITE_KEY)return undefined;
    if(active)throw failure("captcha_failed");
    active=true;
    try {
      const cf=await load();
      return await new Promise((resolve,reject)=>{
        const dlg=document.createElement("dialog");dlg.className="klaukur-turnstile-dialog";dlg.setAttribute("aria-label","Drošības pārbaude");
        const title=document.createElement("h2");title.textContent="Drošības pārbaude";
        const text=document.createElement("p");text.textContent="Uzgaidi, kamēr tiek pārbaudīts pieprasījums.";
        const container=document.createElement("div");
        const cancel=document.createElement("button");cancel.type="button";cancel.textContent="Atcelt";
        dlg.append(title,text,container,cancel);document.body.append(dlg);
        let id=null, done=false, timer=null;
        const finish=(error,token)=>{
          if(done)return;done=true;clearTimeout(timer);
          if(id!==null)try{cf.remove(id);}catch{}
          dlg.close();dlg.remove();
          if(error)reject(error);else resolve(token);
        };
        cancel.onclick=()=>finish(failure("captcha_cancelled"));
        dlg.addEventListener("cancel",e=>{e.preventDefault();finish(failure("captcha_cancelled"));});
        try {
          dlg.showModal();
          timer=setTimeout(()=>finish(failure("captcha_failed")),120000);
          id=cf.render(container,{sitekey:SITE_KEY,action:mode==="signup"?"signup":mode==="reset"?"password_reset":"signin",
            appearance:"interaction-only",callback:token=>finish(null,token),"error-callback":()=>finish(failure("captcha_failed")),"expired-callback":()=>finish(failure("captcha_failed")),"timeout-callback":()=>finish(failure("captcha_failed"))});
          if(done&&id!==null)try{cf.remove(id);}catch{}
        } catch {finish(failure("captcha_failed"));}
      });
    } finally {active=false;}
  };
})();
