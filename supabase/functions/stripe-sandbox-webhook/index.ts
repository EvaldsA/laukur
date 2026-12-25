import Stripe from "npm:stripe@23.4.0";
import {createClient} from "npm:@supabase/supabase-js@2.121.0";
import {finishSandboxTransfer} from "./transfer.ts";
import {reconcileRefundForPayment} from "./refund.ts";
const VERSION="2026-12-16.endive";
const PLATFORM="acct_1UpdjmPWXIvF83DE";
const PI_EVENTS=new Set(["payment_intent.created","payment_intent.requires_action","payment_intent.processing","payment_intent.payment_failed","payment_intent.amount_capturable_updated","payment_intent.canceled","payment_intent.succeeded"]);
const REFUND_EVENTS=new Set(["refund.created","refund.updated","refund.failed"]);
const REVIEW_EVENTS=new Set(["charge.dispute.created","charge.refunded","payout.failed"]);
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
const uuid=(v:unknown)=>typeof v==="string"&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
Deno.serve(async(req)=>{
 if(req.method!=="POST")return json({error:"method"},405);
 const secret=Deno.env.get("STRIPE_SANDBOX_WEBHOOK_SECRET")||"",key=Deno.env.get("STRIPE_SANDBOX_SECRET_KEY")||"";
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),signature=req.headers.get("stripe-signature");
 if(!secret.startsWith("whsec_")||!/^(sk|rk)_test_/.test(key)||!url||!service)return json({error:"sandbox webhook not configured"},503);
 if(!signature)return json({error:"missing signature"},400);
 const stripe=new Stripe(key,{apiVersion:VERSION,maxNetworkRetries:2,httpClient:Stripe.createFetchHttpClient()});
 let event:Stripe.Event;
 try{event=await stripe.webhooks.constructEventAsync(await req.text(),signature,secret,undefined,Stripe.createSubtleCryptoProvider())}
 catch{return json({error:"invalid signature"},400)}
 if(event.livemode!==false||(event.account&&event.account!==PLATFORM))return json({error:"wrong sandbox"},400);
 if(event.api_version!==VERSION)return json({error:"unexpected API version"},400);
 if(!PI_EVENTS.has(event.type)&&!REVIEW_EVENTS.has(event.type)&&!REFUND_EVENTS.has(event.type))return json({received:true,ignored:true});
 try{
  const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const obj=event.data.object as {id:string};
  if(REFUND_EVENTS.has(event.type)||event.type==="charge.refunded"){
   const eventObject=event.data.object as {payment_intent?:string|{id:string}|null};
   const pi=typeof eventObject.payment_intent==="string"?eventObject.payment_intent:eventObject.payment_intent?.id;
   if(pi)await reconcileRefundForPayment(stripe,db,pi);
   if(REFUND_EVENTS.has(event.type))return json({received:true});
  }
  let paymentId:string|null=null,reservationId:string|null=null,amount:number|null=null,currency:string|null=null,status:string|null=null,deadline:string|null=null,received:number|null=null;
  if(PI_EVENTS.has(event.type)){
   const pi=event.data.object as Stripe.PaymentIntent;
   if(pi.metadata?.laukur_sandbox!=="true"||!uuid(pi.metadata?.laukur_payment_id)||!uuid(pi.metadata?.laukur_reservation_id))return json({received:true,ignored:true});
   if(pi.livemode!==false||pi.capture_method!=="manual"||pi.transfer_group!=="laukur-test-"+pi.metadata.laukur_reservation_id||pi.currency!=="eur"||!Number.isSafeInteger(pi.amount))return json({error:"unexpected payment configuration"},400);
   paymentId=pi.metadata.laukur_payment_id;reservationId=pi.metadata.laukur_reservation_id;amount=pi.amount;currency=pi.currency;
   const states:Record<string,string>={requires_payment_method:event.type==="payment_intent.payment_failed"?"failed":"created",requires_confirmation:"created",requires_action:"requires_action",processing:"processing",requires_capture:"authorized",canceled:"cancelled",succeeded:"captured"};
   status=states[pi.status]||null;
   if(status==="authorized"){
    if(pi.amount_capturable!==pi.amount)return json({error:"unexpected capturable amount"},409);
    const latest=await stripe.paymentIntents.retrieve(pi.id,{expand:["latest_charge"]});
    if(latest.livemode||latest.id!==pi.id||latest.amount!==pi.amount||latest.currency!==pi.currency||latest.transfer_group!==pi.transfer_group)return json({error:"payment mismatch"},409);
    // A later cancellation/capture is handled by its own signed event.
    if(latest.status!=="requires_capture")return json({received:true,ignored:true});
    const charge=typeof latest.latest_charge==="object"?latest.latest_charge:null;
    const before=charge?.payment_method_details?.card?.capture_before;
    if(!before||!Number.isFinite(before))return json({error:"authorization expiry unavailable"},503);
    deadline=new Date(before*1000).toISOString();
   }
   if(status==="captured"){if(!Number.isSafeInteger(pi.amount_received)||pi.amount_received<50||pi.amount_received>pi.amount)return json({error:"unexpected captured amount"},409);received=pi.amount_received;}
  }
  const {error}=await db.rpc("laukur_stripe_sandbox_event_v2",{p_event_id:event.id,p_event_type:event.type,p_object_id:obj.id,p_event_created:event.created,p_payment_id:paymentId,p_reservation_id:reservationId,p_amount_cents:amount,p_currency:currency,p_status:status,p_capture_before:deadline,p_received_cents:received});
  if(error)throw error;
  // A retry of the signed succeeded event also retries the idempotent transfer.
  if(event.type==="payment_intent.succeeded"&&paymentId&&status==="captured")await finishSandboxTransfer(stripe,db,paymentId);
  return json({received:true});
 }catch(e){console.error("stripe sandbox webhook processing failed",{eventType:event.type,code:(e as {code?:string})?.code||"unknown"});return json({error:"webhook processing failed"},503)}
});