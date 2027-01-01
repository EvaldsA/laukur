const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../laukur.js'),'utf8'),storage=new Map(),events=[],prefs={};
let helpAnswer=false,deviceAnswer=false,notifyPermission='granted',gpsOK=true,gpsCallback=null,permissionResolve=null,holdPermission=false,holdGPS=false;
const fakeUser=id=>({id,user_metadata:{}});
const ctx=vm.createContext({cloudUser:fakeUser('u1'),cloudAuthGeneration:1,termsAccepted:()=>true,guideIsActive:()=>false,cloudClient:null,esc:String,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},navigator:{onLine:true,geolocation:{getCurrentPosition(ok,fail){events.push('gps-permission');gpsCallback=()=>gpsOK?ok({coords:{latitude:56,longitude:24}}):fail(Error('denied'));if(!holdGPS)gpsCallback()}}},Notification:{permission:'default',requestPermission(){events.push('notify-permission');return holdPermission?new Promise(r=>permissionResolve=r):Promise.resolve(notifyPermission)}},document:{hidden:false,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:()=>{}},window:{addEventListener:()=>{}},$:()=>null,setTimeout:()=>1,clearTimeout:()=>{},page:0,detail:-1,publicSeller:null,activeDrive:null,activeDriveStarting:false,cloudOrderAction:false,cloudRecovery:false,laukurPromptActive:null,laukurPromptCooling:false,
laukurConfirm:async(text,options)=>{events.push(options.title);const result=options.title==='Iepazīsim KlauKur kopā?'?helpAnswer:deviceAnswer;if(result)options.onConfirm?.();return result},
pushSupported:()=>true,pushSavePrefs:p=>{prefs.push=p},pushKinds:{request:'a',message:'b'},laukurReceiptSetPref:(k,v)=>prefs[k]=v,laukurReceiptVibrationSupported:()=>true,pushPaint:()=>{},pushDevice:null,pushRegistration:null,pushPublicKey:null,pushSyncNeeded:false,pushPrepare:async()=>{ctx.pushRegistration={};ctx.pushPublicKey='key'},pushEnable:async()=>{ctx.pushDevice={id:'device'}},pushWorker:async()=>{},pushState:()=>({}),pushSyncServer:async()=>{ctx.pushSyncNeeded=false},
salePointAutoRemember:on=>{prefs.auto=on},livePickupPrefWrite:(k,v)=>{prefs[k]=v},livePickupRememberSharing:async on=>{prefs.buyer=on},salePointPaint:()=>{},livePickupPaintDefaultSharing:()=>{},livePickupLastPoll:0,livePickupDraw:()=>{},livePickupPoll:()=>{},mapLocating:false,mapUserPoint:null,locateOnMap:()=>events.push('map-location'),salePointAutoScan:async()=>events.push('scan'),reciprocalPickupTick:()=>events.push('reciprocal'),laukurAlert:async(m)=>events.push(m)});
const start=src.indexOf('/* Optional, account-scoped first-use help.'),end=src.indexOf('/* Optional first-run guide.',start);vm.runInContext(src.slice(start,end),ctx);
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 ctx.firstUseReady('u1');await ctx.firstUseOffer();assert.equal(ctx.firstUseValue('choice'),'off');await ctx.firstUseOffer();assert.equal(ctx.firstUseDeviceChoice('u1'),'off');assert.deepEqual(events,['Iepazīsim KlauKur kopā?','Ieslēgt paziņojumus un GPS?']);assert.deepEqual(prefs,{});
 await ctx.firstUseOffer();assert.equal(events.length,2);
 // A different user may accept help and then separately enable everything.
 ctx.cloudUser=fakeUser('u2');ctx.cloudAuthGeneration++;ctx.firstUseReset();ctx.firstUseReady('u2');helpAnswer=true;deviceAnswer=true;events.length=0;holdPermission=true;
 await ctx.firstUseOffer();assert.equal(ctx.firstUseValue('choice'),'on');const activation=ctx.firstUseOffer();await tick();
 assert.deepEqual(events,['Iepazīsim KlauKur kopā?','Ieslēgt paziņojumus un GPS?','notify-permission']);assert.equal(prefs.auto,undefined);
 permissionResolve('granted');await activation;holdPermission=false;
 assert.equal(ctx.firstUseDeviceChoice('u2'),'on');assert.deepEqual([...prefs.push.categories],['request','message']);assert.equal(prefs.backgroundSound,undefined);assert.equal(prefs.push.backgroundSound,true);
 for(const key of ['request','arrival','vibration','seller-share','map-visible','queue-visible'])assert.equal(prefs[key],'on');
 assert.equal(prefs.auto,true);assert.equal(prefs.buyer,true);assert(events.includes('gps-permission')&&events.includes('scan')&&events.includes('reciprocal'));assert(ctx.pushDevice);
 // Denied GPS does not silently enable sharing; denied notifications still permit local sounds.
 ctx.cloudUser=fakeUser('u3');ctx.cloudAuthGeneration++;ctx.firstUseReset();ctx.firstUseReady('u3');ctx.pushDevice=null;notifyPermission='denied';gpsOK=false;for(const k of Object.keys(prefs))delete prefs[k];events.length=0;
 await ctx.firstUseOffer();await ctx.firstUseOffer();assert.equal(prefs.auto,undefined);assert.equal(prefs.buyer,undefined);assert.equal(prefs['seller-share'],undefined);assert.equal(prefs.request,'on');assert(events.some(e=>typeof e==='string'&&e.includes('GPS kopīgošanas iestatījumi netika mainīti')));
 // Account switch while native permission is pending never applies GPS or push to the next account.
 ctx.cloudUser=fakeUser('u4');ctx.cloudAuthGeneration++;ctx.firstUseReset();ctx.firstUseReady('u4');holdPermission=true;gpsOK=true;await ctx.firstUseOffer();const stale=ctx.firstUseOffer();await tick();
 ctx.cloudUser=fakeUser('u5');ctx.cloudAuthGeneration++;ctx.firstUseReset();for(const k of Object.keys(prefs))delete prefs[k];permissionResolve('granted');await stale;assert.deepEqual(prefs,{});assert.equal(ctx.firstUseDeviceChoice('u5'),null);
 // A late GPS fix must not enable sharing for a different account.
 ctx.cloudUser=fakeUser('u6');ctx.cloudAuthGeneration++;ctx.firstUseReset();ctx.firstUseReady('u6');holdPermission=false;holdGPS=true;notifyPermission='denied';await ctx.firstUseOffer();const staleGPS=ctx.firstUseOffer();await tick();
 ctx.cloudUser=fakeUser('u7');ctx.cloudAuthGeneration++;ctx.firstUseReset();for(const k of Object.keys(prefs))delete prefs[k];gpsCallback();await staleGPS;assert.deepEqual(prefs,{});assert.equal(ctx.firstUseDeviceChoice('u7'),null);
 assert.match(src,/req\.accepted=accepted===true&&laukurPromptCurrent\(req\);if\(req\.accepted&&typeof req\.onConfirm==='function'\)/);
 console.log('PASS: independent follow-up after yes/no, no changes on decline, explicit browser permission, all allowed settings, denied GPS, account-switch safety');
})().catch(err=>{console.error(err);process.exitCode=1});
