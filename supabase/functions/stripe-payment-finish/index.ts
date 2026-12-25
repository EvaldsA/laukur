import Stripe from "npm:stripe@23.4.0";
import {createClient} from "npm:@supabase/supabase-js@2.121.0";
import {finishSandboxTransfer} from "./transfer.ts";
const ORIGIN="https://evaldsa.github.io", PLATFORM="acct_1UpdjmPWXIvF83DE";
const headers={"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Cache-Control":"no-store","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
class SafeError extends Error{constructor(message:string,public status=400){super(message)}}
function must<T>(r:{data:T,error:unknown}):T{if(r.error)throw new SafeError("Datubāzes darbība neizdevās.",500);return r.data}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Metode nav atļauta."},405);
 if(req.headers.get("Origin")&&req.headers.get("Origin")!==ORIGIN)return reply({error:"Neatļauta izcelsme."},403);
 let operation="auth";
 try{
  const auth=req.headers.get("Authorization");
  const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!auth?.startsWith("Bearer "))throw new SafeError("Pieraksties Laukur profilā.",401);
  if(!url||!anon||!service)throw new SafeError("Servera konfigurācija nav pieejama.",503);
  const authClient=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error:authError}=await authClient.auth.getUser(auth.slice(7));
  if(authError||!user||!user.email_confirmed_at)throw new SafeError("Nepieciešams apstiprināts Laukur konts.",401);
  const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  if(!must(await db.from("stripe_sandbox_testers").select("user_id").eq("user_id",user.id).maybeSingle()))throw new SafeError("Stripe tests šim kontam nav pieejams.",403);
  const body=await req.json();
  if(body?.action!=="capture"||body.receiptConfirmed!==true||typeof body.reservationId!=="string"||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(body.reservationId))throw new SafeError("Apstiprini preces saņemšanu.");
  const order=must(await db.from("reservations").select("id,buyer_id,seller_id,status").eq("id",body.reservationId).eq("buyer_id",user.id).maybeSingle());
  if(!order||!["confirmed","received"].includes(order.status))throw new SafeError("Vispirms pārdevējam jāapstiprina rezervācija.",409);
  const payment=must(await db.from("reservation_payment_tests").select("*").eq("reservation_id",order.id).eq("test_mode",true).maybeSingle());
  if(!payment||!Number.isSafeInteger(body.expectedAmountCents)||!payment.stripe_payment_intent_id||payment.release_requested_at)throw new SafeError("Testa autorizācija nav pieejama.",409);
  const finalAmount=payment.capture_amount_cents??(payment.correction_status==="approved"?payment.correction_amount_cents:payment.amount_cents);
  if(["pending","rejected"].includes(payment.correction_status)||finalAmount!==body.expectedAmountCents)throw new SafeError("Korekcija nav apstiprināta vai summa mainījusies. Atjauno darījumu.",409);
  const key=Deno.env.get("STRIPE_SANDBOX_SECRET_KEY")||"",secret=Deno.env.get("STRIPE_SANDBOX_WEBHOOK_SECRET")||"";
  if(!/^(rk|sk)_test_/.test(key)||!secret.startsWith("whsec_"))throw new SafeError("Stripe Sandbox nav konfigurēts.",503);
  const stripe=new Stripe(key,{apiVersion:"2026-12-16.endive",maxNetworkRetries:2,httpClient:Stripe.createFetchHttpClient()});
  if((await stripe.accounts.retrieve()).id!==PLATFORM)throw new SafeError("Nepareizs Stripe Sandbox konts.",403);
  if(payment.status==="captured"&&payment.receipt_requested_at&&order.status==="received"){
   operation="transfer_retry";
   const transferred=await finishSandboxTransfer(stripe,db,payment.id);
   return reply({testMode:true,transferred});
  }
  if(payment.status!=="authorized"||order.status!=="confirmed")throw new SafeError("Testa maksājums vēl nav autorizēts.",409);
  const seller=must(await db.from("stripe_sandbox_sellers").select("stripe_account_id,test_mode").eq("user_id",order.seller_id).maybeSingle());
  if(!seller?.test_mode||!seller.stripe_account_id)throw new SafeError("Pārdevēja testa konts nav pieejams.",409);
  const account=await stripe.v2.core.accounts.retrieve(seller.stripe_account_id,{include:["configuration.recipient","defaults"]});
  if(account.dashboard!=="express"||account.defaults?.responsibilities?.fees_collector!=="application"||account.defaults?.responsibilities?.losses_collector!=="application"||account.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status!=="active")throw new SafeError("Pārdevēja Stripe konts nav gatavs pārskaitījumam.",409);
  const buyer=must(await db.from("stripe_sandbox_buyers").select("stripe_customer_id,test_mode").eq("user_id",user.id).maybeSingle());
  operation="intent";
  const pi=await stripe.paymentIntents.retrieve(payment.stripe_payment_intent_id,{expand:["latest_charge"]});
  if(!buyer?.test_mode||pi.livemode||pi.customer!==buyer.stripe_customer_id||pi.capture_method!=="manual"||pi.amount!==payment.amount_cents||pi.currency!=="eur"||pi.metadata.laukur_payment_id!==payment.id||pi.metadata.laukur_reservation_id!==order.id||pi.transfer_group!=="laukur-test-"+order.id)throw new SafeError("Testa maksājuma piesaiste nav derīga.",409);
  if(pi.status==="succeeded"&&payment.receipt_requested_at)return reply({testMode:true,awaitingWebhook:true});
  if(pi.status!=="requires_capture"||pi.amount_capturable!==payment.amount_cents||!payment.capture_before||Date.parse(payment.capture_before)<=Date.now())throw new SafeError("Testa autorizācija vairs nav pieejama.",409);
  operation="receipt_request";
  const result=await db.rpc("laukur_stripe_sandbox_request_capture_v2",{p_reservation_id:order.id,p_buyer_id:user.id,p_expected:finalAmount});
  if(result.error)throw new SafeError("Saņemšanu nevar apstiprināt. Pārbaudi rezervācijas un maksājuma statusu.",409);
  const claimed=Array.isArray(result.data)?result.data[0]:result.data;
  if(claimed?.id!==payment.id||claimed.transfer_destination_account_id!==seller.stripe_account_id||claimed.transfer_amount_cents!==finalAmount||(claimed.capture_amount_cents??claimed.amount_cents)!==finalAmount||!claimed.receipt_requested_at)throw new SafeError("Testa darījuma dati nav derīgi.",409);
  operation="capture";
  const captured=await stripe.paymentIntents.capture(pi.id,{amount_to_capture:finalAmount},{idempotencyKey:"laukur-test-capture-"+payment.id});
  if(captured.livemode||captured.id!==pi.id||captured.currency!=="eur"||captured.amount_received!==finalAmount)throw new SafeError("Stripe testa maksājuma atbilde nav derīga.",502);
  return reply({testMode:true,awaitingWebhook:true});
 }catch(e){
  if(e instanceof SafeError)return reply({error:e.message},e.status);
  const err=e as {type?:string,code?:string};
  console.error("stripe-payment-finish failed",{operation,type:err?.type||"unknown",code:err?.code||"unknown"});
  return reply({error:err?.type==="StripePermissionError"?"Stripe Sandbox atslēgai trūkst Payment Intents vai Transfers rakstīšanas atļauju.":"Stripe testa maksājumu nevarēja pabeigt. Atjauno statusu un mēģini vēlreiz."},502);
 }
});