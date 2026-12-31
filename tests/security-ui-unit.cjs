const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const script=fs.readFileSync(path.join(__dirname,'..','security-ui.js'),'utf8');
class El {
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.textContent='';this.parent=null;this.id='';this.className=''}
 append(...xs){for(const x of xs){x.parent=this;this.children.push(x)}}
 before(x){x.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this),0,x)}
 remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}}
 setAttribute(k,v){this[k]=v}
}
(async()=>{
 const body=new El('body'),main=new El('main'),anchor=new El('section');main.id='main';anchor.className='admin-overview-group';body.append(main);main.append(anchor);
 const all=(e)=>[e,...e.children.flatMap(all)];let observeCallback,rpcCalls=0,refreshInterval;
 const document={body,readyState:'complete',hidden:false,documentElement:{lang:'lv'},createElement:t=>new El(t),getElementById:id=>all(body).find(e=>e.id===id)||null,querySelector:s=>s==='#main .admin-overview-group'?anchor:null,querySelectorAll:()=>[],addEventListener(){}};
 const inputResponse={status:429,body:'preserved'};
 const context={window:{fetch:async()=>inputResponse},document,location:{href:'https://evaldsa.github.io/laukur/'},URL,console,Date,Reflect,queueMicrotask,MutationObserver:class{constructor(cb){observeCallback=cb}observe(){}},setTimeout:()=>1,clearTimeout(){},setInterval:cb=>{refreshInterval=cb},cloudUser:{id:'synthetic-admin'},cloudAdminAllowed:true,cloudAdminSection:'overview',cloudAdminLoading:false,cloudAdminVersion:1,page:5,cloudClient:{rpc:async name=>{assert.equal(name,'laukur_admin_abuse_monitor');rpcCalls++;return {data:{latest:{sampled_at:new Date().toISOString(),level:'alert',saturated:2},alert_windows_24h:1}}}}};
 vm.createContext(context);vm.runInContext(script,context);
 await new Promise(setImmediate);await new Promise(setImmediate);
 assert.equal(rpcCalls,1);assert(all(document.getElementById('klaukurAbuseMonitor')).some(e=>e.textContent==='Nepieciešama pārbaude'));
 assert.equal(await context.window.fetch('https://example.com/rest/v1/other'),inputResponse);assert(!all(body).some(e=>e.className==='klaukur-rate-notice'));
 assert.equal(await context.window.fetch('https://gpfcdvpzhcdqcrnmveno.supabase.co/rest/v1/test'),inputResponse);assert(all(body).some(e=>e.className==='klaukur-rate-notice'&&e.textContent.includes('Pārāk daudz')));
 await context.window.fetch('https://gpfcdvpzhcdqcrnmveno.supabase.co/functions/v1/test');assert.equal(all(body).filter(e=>e.className==='klaukur-rate-notice').length,1);
 context.cloudAdminAllowed=false;observeCallback();await new Promise(setImmediate);
 assert(!document.getElementById('klaukurAbuseMonitor'));assert.equal(rpcCalls,1);
 refreshInterval();await new Promise(setImmediate);assert.equal(rpcCalls,1);
 console.log('PASS: 429 response preserved; unrelated request ignored; feedback deduplicated; admin alert render; non-admin data cleared');
})().catch(err=>{console.error(err);process.exitCode=1});
