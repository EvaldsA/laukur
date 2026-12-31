const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../laukur.js','utf8');
const get=name=>src.match(new RegExp('(?:async )?function '+name+'\\([^\\n]*\\n?'))?.[0];
const ctx=vm.createContext({Date,Math,Number,String,cloudUser:{id:'s'},cloudAuthGeneration:1,termsAccepted:()=>true,salePointAutoEnabled:()=>true,document:{hidden:false},connectionReady:()=>true,salePointsReady:true,salePointsError:false,cloudOwnScheduleReady:true,cloudOwnSchedule:{mode:'active'},availabilityAt:()=>true,salePointGpsBusy:false,salePointBusy:false,salePointAutoScanning:false,salePointAutoLast:0,salePointGpsToast:()=>{},salePointLoad:async()=>{},salePointPosition:async()=>({p_lat:56,p_lng:24,p_accuracy:10}),salePointGps:async(...a)=>calls.push(a)});
const calls=[];for(const n of ['livePickupDistance','salePointAutoCandidate','salePointAutoScan']){const f=get(n);assert(f);vm.runInContext(f,ctx)}
const pos={p_lat:56,p_lng:24,p_accuracy:10},points=[{id:'far',latitude:56.01,longitude:24},{id:'near',latitude:56.0005,longitude:24},{id:'nearest',latitude:56.0001,longitude:24}];ctx.salePoints=points;
assert.equal(ctx.salePointAutoCandidate(points,pos).id,'nearest');
assert.equal(ctx.salePointAutoCandidate(points,{...pos,p_accuracy:101}),null);
assert.equal(ctx.salePointAutoCandidate([points[0]],pos),null);
assert.equal(ctx.salePointAutoCandidate([{...points[0],selected:true,presence_until:new Date(Date.now()+60000).toISOString()},points[1]],pos),null);
(async()=>{await ctx.salePointAutoScan();assert.equal(calls.length,1);assert.equal(calls[0][0],'nearest');assert.equal(calls[0][2],true);
await ctx.salePointAutoScan();assert.equal(calls.length,1);
ctx.salePointAutoLast=0;ctx.document.hidden=true;await ctx.salePointAutoScan();assert.equal(calls.length,1);
ctx.document.hidden=false;ctx.availabilityAt=()=>false;await ctx.salePointAutoScan();assert.equal(calls.length,1);
ctx.availabilityAt=()=>true;ctx.salePointAutoEnabled=()=>false;await ctx.salePointAutoScan();assert.equal(calls.length,1);
console.log('PASS: closest within 150m, GPS accuracy, existing active point, 15-minute throttle, hidden/inactive/opt-out guards')})().catch(e=>{console.error(e);process.exit(1)});
