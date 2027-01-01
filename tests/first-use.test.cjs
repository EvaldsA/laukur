const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'..','laukur.js'),'utf8'),storage=new Map(),events=[],writes=[];let answer=true,modal=false,term=true,guide=false,fail=false,resolvePrompt;
const fakeUser=id=>({id,user_metadata:{}});
const ctx=vm.createContext({cloudUser:fakeUser('u1'),termsAccepted:()=>term,guideIsActive:()=>guide,cloudClient:{auth:{async updateUser({data}){writes.push(data);if(fail)return{error:Error('offline')};return{data:{user:{...ctx.cloudUser,user_metadata:{...ctx.cloudUser.user_metadata,...data}}}}}}},navigator:{onLine:true},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{hidden:false,querySelector:()=>modal?{}:null,querySelectorAll:()=>[],addEventListener:()=>{}},window:{addEventListener:()=>{}},$:()=>null,setTimeout:()=>1,clearTimeout:()=>{},page:0,detail:-1,publicSeller:null,activeDrive:null,cloudOrderAction:false,cloudRecovery:false,laukurPromptActive:null,laukurPromptCooling:false,laukurConfirm:async(...a)=>{events.push(a);return answer},salePoints:[],nearbyFlowActive:false,nearbyFlowPanels:['filters','offers'],nearbyPanel:'',render:()=>{},marketNearbyAction:()=>events.push('nearby'),go:(...args)=>events.push(args)});
const start=src.indexOf('/* Optional, account-scoped first-use help.'),end=src.indexOf('/* Optional first-run guide.',start);assert(start>=0&&end>start);vm.runInContext(src.slice(start,end),ctx);
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 assert.equal(ctx.firstUseTopicContent('nearby','filters'),'');
 modal=true;ctx.firstUseReady('u1');await ctx.firstUseOffer();assert.equal(events.length,0);
 modal=false;term=false;await ctx.firstUseOffer();assert.equal(events.length,0);
 term=true;answer=false;await ctx.firstUseOffer();await tick();assert.equal(ctx.firstUseValue('choice'),'off');await ctx.firstUseOffer();assert.equal(events.length,1);assert.equal(ctx.firstUseTopicContent('nearby','filters'),'');
 ctx.firstUseSet('choice','on');await tick();assert.match(ctx.firstUseTopicContent('nearby','filters'),/Vai vēlies apskatīt/);
 ctx.firstUseSet('nearby','started');await tick();assert.match(ctx.firstUseTopicContent('nearby','filters'),/Skatīt piedāvājumus/);assert.match(ctx.firstUseTopicContent('nearby','offers'),/Salīdzini/);
 ctx.firstUseSet('nearby','skipped');await tick();assert.equal(ctx.firstUseValue('nearby'),'skipped');assert.equal(ctx.firstUseTopicContent('nearby','offers'),'');
 ctx.firstUseReplay('nearby');await tick();assert.equal(ctx.firstUseValue('nearby'),'started');assert(events.includes('nearby'));
 ctx.firstUseSet('nearby','done');await tick();assert.equal(ctx.firstUseTopicContent('nearby','offers'),'');
 assert.match(ctx.firstUseTopicContent('point','points'),/Vai vēlies izveidot/);ctx.firstUseSet('point','started');await tick();assert.match(ctx.firstUsePointFormHTML(),/sameklē adresi/);ctx.firstUsePointCreated();await tick();assert.equal(ctx.firstUseValue('point'),'done');
 guide=true;assert.equal(ctx.firstUseTopicContent('point','points'),'');guide=false;
 fail=true;ctx.firstUseSet('choice','off');await tick();assert.equal(ctx.firstUseValue('choice'),'off');assert(storage.has('laukur-first-help-pending-v1:u1'));
 ctx.cloudUser=fakeUser('u2');ctx.firstUseReset();assert.equal(ctx.firstUseValue('choice'),null);assert.equal(ctx.firstUseTopicContent('nearby','filters'),'');
 ctx.firstUseReady('u2');answer=true;fail=false;await ctx.firstUseOffer();await tick();assert.equal(ctx.firstUseValue('choice'),'on');assert.equal(ctx.firstUseValue('nearby'),null);
 ctx.cloudUser=fakeUser('u1');assert.equal(ctx.firstUseValue('choice'),'off');await ctx.firstUseFlush();assert(!storage.has('laukur-first-help-pending-v1:u1'));
 // Do not save an answer after an account switch while the consent dialog is open.
 ctx.cloudUser=fakeUser('u3');ctx.firstUseReset();ctx.firstUseReady('u3');ctx.laukurConfirm=()=>new Promise(r=>resolvePrompt=r);const p=ctx.firstUseOffer();ctx.cloudUser=fakeUser('u4');ctx.firstUseReset();resolvePrompt(true);await p;assert.equal(ctx.firstUseValue('choice'),null);
 assert(writes.every(x=>Object.keys(x).every(k=>k.startsWith('laukur_first_help_v1_'))));
 assert.match(src,/firstUseTopicHTML\('nearby',nearbyPanel\)/);assert.match(src,/firstUseTopicHTML\('point','points'\)/);assert.match(src,/firstUsePointCreated\(\);salePointOpen/);assert.match(src,/walletWelcomeMaybe\(\).finally\(\(\)=>firstUseReady\(uid\)\)/);
 console.log('PASS: consent, modal/terms gates, skip vs complete, real context, replay, account isolation, failed sync recovery, stale consent answer');
})().catch(err=>{console.error(err);process.exit(1)});
