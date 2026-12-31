const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','laukur.js'),'utf8');
const range=(a,b)=>{let i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)};
const orders=[{id:'one',buyer_id:'me',status:'confirmed'},{id:'two',buyer_id:'me',status:'pending'},{id:'done',buyer_id:'me',status:'received'}];
const amounts=[{reservation_id:'one',status:'authorized',test_mode:true,amount_cents:500},{reservation_id:'done',status:'captured',test_mode:true,amount_cents:300}];
const releases=[],queries=[];
const ctx=vm.createContext({cloudUser:{id:'me'},cloudOrders:orders.slice(),CLOUD_ORDER_COLS:'id,status',stripeSandboxAllowed:true,stripeAuthorizationActions:new Map(),connectionReady:()=>true,mergeReservationUpdates:(a,b)=>b, stripePaymentAction:async (...a)=>releases.push(a),cloudClient:{from(table){queries.push(table);return {select(){return this},eq(){return this},in(){return this},then(resolve){resolve({data:table==='buyer_trip_reservations'?orders.map(o=>({reservation_id:o.id})):table==='reservations'?orders:amounts.filter(p=>p.reservation_id!=='done'),error:null})}}}}});
vm.runInContext(range('async function buyerTripReleasePayments(','async function buyerTripDelete('),ctx);
(async()=>{
 await ctx.buyerTripReleasePayments('trip','me',()=>true);
 assert.equal(releases.length,1);assert.deepEqual(releases[0],['one','release',500]);
 amounts[0].receipt_requested_at='requested';await assert.rejects(()=>ctx.buyerTripReleasePayments('trip','me',()=>true),/apstrādāts/);assert.equal(releases.length,1);
 assert.match(src,/onclick="activeDriveRequestFinish\(\)">Beigt/);
 assert.match(src,/if\(activeDriveDirectCompleted\(own\)\)\{activeDriveFinish\(\);return\}/);
 assert.match(src,/await pickupDepartureStart\(id,uid\)/);
 assert.match(src,/laukur_cancel_buyer_trip/);assert.match(src,/release sandbox payment first/);
 // Execute the actual cancellation success/failure paths with a simulated navigation layer.
 const navigation=[],feedback={textContent:''},dialog={close:()=>navigation.push('close'),querySelectorAll:()=>[]};
 const t={id:'trip'},initial=()=>({buyerTripDeleteTarget:'trip',buyerTripById:()=>t,cloudUser:{id:'me'},cloudAuthGeneration:1,
  $:id=>id==='buyerTripDeleteDialog'?dialog:feedback,buyerTripDeleting:new Set(),cloudOrderAction:false,connectionWriteAllowed:()=>true,connectionReady:()=>true,
  buyerTripReleasePayments:async()=>{},pickupDepartureEpoch:0,pickupDepartureBusy:false,pickupDepartureLastPoll:0,pickupDepartureIds:new Set(['one']),
  buyerTripIds:()=>['one'],buyerTripRouteId:null,buyerTripLeaveRoute:()=>{},buyerTripsEpoch:0,buyerTripsLoading:false,buyerTrips:[t],buyerTripExpanded:new Set(),buyerTripCollapsed:new Set(),
  activeDrive:{id:'trip'},activeDriveReset:()=>{},buyerTripMapId:'trip',cloudOrdersEpoch:0,cloudOrdersBusy:false,cloudLoadReservations:async()=>{},goMapFromNav:()=>navigation.push('home'),
  render:()=>navigation.push('render'),buyerTripLoad:()=>{},cloudLoadProducts:()=>{},cloudLoadMarket:()=>{}});
 for(const error of [null,{message:'failed'}]){
  navigation.length=0;const state=vm.createContext({...initial(),cloudClient:{rpc:async()=>({error})}});
  vm.runInContext(range('async function buyerTripDelete(){','function buyerTripNavigationTargets'),state);
  await state.buyerTripDelete();
  assert.deepEqual(navigation,error?[]:['close','home']);
  assert.equal(state.buyerTrips.length,error?1:0);
 }
 console.log('PASS: release guards, explicit departure, return to home map only after successful cancellation');
})().catch(e=>{console.error(e);process.exitCode=1});
