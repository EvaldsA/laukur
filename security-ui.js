/* KlauKur user-visible rate-limit feedback and MFA-protected admin monitoring.
   No API response is modified, and no rejected write is retried. */
(() => {
  "use strict";
  const apiOrigin = "https://gpfcdvpzhcdqcrnmveno.supabase.co";
  const nativeFetch = window.fetch;
  let lastNotice = 0, noticeTimer = 0;
  let notice = null;
  const messages = {
    lv:"Pārāk daudz pieprasījumu. Uzgaidi dažas minūtes un mēģini vēlreiz.",
    en:"Too many requests. Wait a few minutes and try again.",
    ru:"Слишком много запросов. Подождите несколько минут и повторите попытку.",
    et:"Liiga palju päringuid. Oota mõni minut ja proovi uuesti.",
    lt:"Per daug užklausų. Palauk kelias minutes ir bandyk dar kartą."
  };
  function showRateLimit() {
    const now = Date.now();
    if (now - lastNotice < 15000 || !document.body) return;
    lastNotice = now;
    if (notice) notice.remove();
    clearTimeout(noticeTimer);
    notice = document.createElement("div");
    notice.className = "klaukur-rate-notice";
    notice.setAttribute("role","status");
    notice.setAttribute("aria-live","polite");
    notice.textContent = messages[document.documentElement.lang] || messages.lv;
    const dialogs = [...document.querySelectorAll("dialog[open]")];
    (dialogs.at(-1) || document.body).append(notice);
    noticeTimer = setTimeout(() => { if (notice) notice.remove(); notice = null; }, 7000);
  }
  function isKlaukurApi(input) {
    try {
      const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url, location.href);
      return url.origin === apiOrigin && /^\/(?:rest|auth|functions|storage)\/v1(?:\/|$)/.test(url.pathname);
    } catch { return false; }
  }
  if (typeof nativeFetch === "function") {
    window.fetch = async function (...args) {
      const response = await Reflect.apply(nativeFetch, window, args);
      if (response.status === 429 && isKlaukurApi(args[0])) {
        try { showRateLimit(); } catch { /* Notification must not change API behavior. */ }
      }
      return response;
    };
  }
  let owner = null, cached = null, loadedAt = 0, pending = false, failed = false, generation = 0;
  let observed = false, queued = false;
  function adminContext() {
    try {
      if (typeof cloudClient !== "undefined" && cloudClient && cloudUser && cloudAdminAllowed &&
          page === 5 && cloudAdminSection === "overview" && !cloudAdminLoading &&
          document.querySelector("#main .admin-overview-group")) {
        return {key:cloudUser.id + ":" + cloudAdminVersion, client:cloudClient};
      }
    } catch { /* App may still be starting. */ }
    return null;
  }
  function reset() { owner=null; cached=null; loadedAt=0; pending=false; failed=false; ++generation; }
  function text(tag, value, cls) {
    const el = document.createElement(tag); el.textContent = value; if (cls) el.className=cls; return el;
  }
  function paint() {
    const ctx = adminContext();
    const card = document.getElementById("klaukurAbuseMonitor");
    if (!ctx) { if (card) card.remove(); if (owner !== null) reset(); return; }
    if (owner !== ctx.key) { reset(); owner=ctx.key; }
    if (card) return;
    const anchor=document.querySelector("#main .admin-overview-group"); if(!anchor) return;
    const box=document.createElement("section"); box.id="klaukurAbuseMonitor"; box.className="admin-overview-group klaukur-abuse-monitor";
    box.append(text("h3","Servera aizsardzība"));
    const latest=cached?.latest;
    if (failed) box.append(text("p","Neizdevās ielādēt slodzes pārskatu. Nākamajā pārbaudē mēģināsim vēlreiz.","admin-note"));
    else if (!cached) box.append(text("p","Ielādē slodzes pārskatu…","admin-note"));
    else if (!latest) box.append(text("p","Gaida pirmo slodzes mērījumu.","admin-note"));
    else {
      const age = Date.now()-Date.parse(latest.sampled_at);
      const stale = !Number.isFinite(age) || age>15*60000;
      const labels={baseline:"Tiek iegūts sākuma mērījums",normal:"Nav slodzes signālu",watch:"Paaugstināta slodze — novēro",alert:"Nepieciešama pārbaude"};
      const label=stale ? "Mērījumi nav atjaunoti" : (labels[latest.level] || "Nezināms statuss");
      const status=text("p",label,"klaukur-abuse-status");
      status.dataset.level=stale?"watch":latest.level; box.append(status);
      const signalCount = Number(cached.alert_windows_24h || 0);
      box.append(text("p","Pārbaudes signāli pēdējās 24 h: "+signalCount,"admin-note"));
      if (Number(latest.saturated)>0) box.append(text("p","Sasniegtas darbību kvotas: "+Number(latest.saturated),"admin-note"));
      const time = new Date(latest.sampled_at);
      if (!Number.isNaN(time.getTime())) box.append(text("small","Pēdējā pārbaude: "+time.toLocaleString("lv-LV"),"admin-note"));
      box.append(text("p","Signāli ir slodzes novirzes, nevis pierādījums uzbrukumam.","admin-note"));
    }
    anchor.before(box);
  }
  async function refresh() {
    const ctx=adminContext(); if(!ctx) {paint();return;}
    if(owner!==ctx.key){reset();owner=ctx.key;}
    if (pending || Date.now()-loadedAt<120000 || document.hidden) {paint();return;}
    const v=generation; pending=true; paint();
    try {
      const {data,error}=await ctx.client.rpc("laukur_admin_abuse_monitor");
      if(v!==generation || adminContext()?.key!==ctx.key)return;
      if(error||!data)throw error||Error("monitor");
      cached=data;failed=false;
    } catch { if(v===generation){cached=null;failed=true;} }
    finally {
      if(v===generation){pending=false;loadedAt=Date.now();document.getElementById("klaukurAbuseMonitor")?.remove();paint();}
    }
  }
  function schedule(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;void refresh();});}
  function start() {
    if(observed)return;observed=true;
    const main=document.getElementById("main");
    if(main)new MutationObserver(schedule).observe(main,{childList:true,subtree:true});
    document.addEventListener("visibilitychange",schedule);
    setInterval(schedule,120000);schedule();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
