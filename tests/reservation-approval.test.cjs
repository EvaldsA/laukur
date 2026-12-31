const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','laukur.js'),'utf8');
const now=Date.parse('2026-01-20T12:00:00Z'), iso=ms=>new Date(ms).toISOString();
const hour=3600000;
const ctx=vm.createContext({cloudApprovalPolicy:[iso(now-10*24*hour),24,2,5],cloudPaymentTests:new Map(),cloudUser:{id:'seller'},cloudApprovalNow:()=>now,connectionReady:()=>true});
vm.runInContext(source.slice(source.indexOf('function cloudApprovalDeadline('),source.indexOf('function approvalTimeText('))+
source.slice(source.indexOf('function cloudApprovalBlockMessage('),source.indexOf('function resetCloudQuick(')),ctx);
const order={id:'order',seller_id:'seller',status:'pending',created_at:iso(now-hour),pickup_eta:null};
const authorized={status:'authorized',capture_before:iso(now+2*hour)};
test('fresh unpaid or authorized approval remains enabled',()=>{assert.equal(ctx.cloudSellerCanApprove(order),true);assert.equal(ctx.cloudSellerCanApprove(order,authorized),true)});
test('release marker immediately blocks approval and has priority over expiry',()=>{const p={...authorized,release_requested_at:iso(now)};assert.equal(ctx.cloudSellerCanApprove(order,p),false);assert.match(ctx.cloudApprovalBlockMessage({...order,created_at:iso(now-24*hour)},p),/anulēšana/)});
test('exact deadline and pickup grace block approval',()=>{assert.equal(ctx.cloudSellerCanApprove({...order,created_at:iso(now-24*hour)}),false);assert.equal(ctx.cloudSellerCanApprove({...order,pickup_eta:iso(now-2*hour)}),false)});
test('expired, absent, invalid authorization and pickup too late block approval',()=>{for(const p of [{...authorized,capture_before:iso(now)},{status:'authorized'},{...authorized,status:'cancelled'}])assert.equal(ctx.cloudSellerCanApprove(order,p),false);assert.equal(ctx.cloudSellerCanApprove({...order,pickup_eta:authorized.capture_before},authorized),false)});
test('non-seller, demo, missing and completed orders remain blocked',()=>{for(const o of [null,{...order,seller_id:'other'},{...order,is_demo:true},{...order,status:'confirmed'}])assert.equal(ctx.cloudSellerCanApprove(o),false)});
test('legacy unpaid orders preserve existing policy activation cutoff',()=>assert.equal(ctx.cloudSellerCanApprove({...order,created_at:iso(now-11*24*hour)}),true));
test('server errors for simultaneous actions are specific and refresh is retained',()=>{for(const [msg,re] of [['reservation release in progress',/anulēšana/],['reservation approval expired',/termiņš ir beidzies/],['sandbox payment authorization required',/autorizācija/],['pickup exceeds payment authorization',/Saņemšanas laiks/],['product unavailable',/Nepietiek/],['changed',/jau ir mainījies/]])assert.match(ctx.cloudReservationStatusError({message:msg}),re);const change=source.slice(source.indexOf('async function cloudChangeStatus('),source.indexOf('function cloudNoticeRows('));assert.match(change,/laukurAlert\(cloudReservationStatusError\(e\),\{anchor\}\);cloudLoadReservations\(\)/);assert.match(change,/\.eq\('status',old\.status\)/)});
