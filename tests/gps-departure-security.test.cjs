const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','laukur.js'),'utf8');
const ctx=vm.createContext({cloudUser:{id:'buyer'},livePickupOwner:'buyer',pickupDepartureStarted:o=>o.departed});
for(const name of ['livePickupNotExpired','livePickupEligible','livePickupFresh']){
 const i=src.indexOf('function '+name+'(');assert(i>=0);vm.runInContext(src.slice(i,src.indexOf('\n',i)),ctx);
}
const o={buyer_id:'buyer',status:'confirmed',is_demo:false,latitude:0,longitude:0,pickup_eta:new Date().toISOString(),departed:true};
assert.equal(ctx.livePickupEligible(o),true);
for(const patch of [{departed:false},{is_demo:true},{status:'cancelled'},{buyer_id:'other'},{pickup_eta:new Date(Date.now()-1900000).toISOString()}])assert.equal(ctx.livePickupEligible({...o,...patch}),false);
assert.equal(ctx.livePickupFresh({updated_at:new Date(Date.now()-44000).toISOString()}),true);
assert.equal(ctx.livePickupFresh({updated_at:new Date(Date.now()-46000).toISOString()}),false);
console.log('PASS: confirmed, departure, demo, ownership, expiry and 45-second freshness');
