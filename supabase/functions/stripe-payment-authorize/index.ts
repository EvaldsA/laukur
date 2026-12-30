import Stripe from "npm:stripe@23.4.0";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

// Sandbox-only manual-capture authorization; no capture or transfers in this phase.
const ORIGIN = "https://evaldsa.github.io", PLATFORM = "acct_1UpdjmPWXIvF83DE";
const headers = {"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Cache-Control":"no-store","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
class SafeError extends Error{constructor(message:string,public status=400){super(message)}}
function must<T>(r:{data:T,error:unknown}):T{if(r.error)throw new SafeError("Datubāzes darbība neizdevās.",500);return r.data}
function amountInCents(quantity:unknown,price:unknown){
 const unit=Number(price), match=/^(\d{1,12})(?:\.(\d{1,8}))?$/.exec(String(quantity));
 if(!match||!Number.isSafeInteger(unit)||unit<=0)throw new SafeError("Nederīga rezervācijas summa.");
 const fraction=match[2]||"", denominator=10n**BigInt(fraction.length);
 const numerator=BigInt(match[1]+fraction)*BigInt(unit);
 if(numerator%denominator!==0n)throw new SafeError("Summa nav precīzi izsakāma centos.");
 const amount=numerator/denominator;
 if(amount<50n)throw new SafeError("Minimālā Stripe kartes maksājuma summa ir 0,50 €. Izvēlies lielāku daudzumu.");
 if(amount>99999999n)throw new SafeError("Testa maksājuma summa pārsniedz atļauto maksimumu.");
 return Number(amount);
}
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
  if(!["prepare","release"].includes(body?.action)||typeof body.reservationId!=="string"||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(body.reservationId))throw new SafeError("Nederīgs pieprasījums.");
  operation="reservation";
  const order=must(await db.from("reservations").select("id,buyer_id,seller_id,product_id,quantity,price_cents,status").eq("id",body.reservationId).maybeSingle());
  if(!order||order.buyer_id===order.seller_id||![order.buyer_id,order.seller_id].includes(user.id))throw new SafeError("Rezervācija nav pieejama.",404);
  if(body.action==="prepare"&&order.buyer_id!==user.id)throw new SafeError("Tikai pircējs drīkst autorizēt maksājumu.",403);
  const signingSecret=Deno.env.get("STRIPE_SANDBOX_WEBHOOK_SECRET")||"";
  const publishableKey=Deno.env.get("STRIPE_SANDBOX_PUBLISHABLE_KEY")||"";
  if(!signingSecret.startsWith("whsec_")||!/^pk_test_/.test(publishableKey))throw new SafeError("Testa autorizācija vēl nav aktivizēta: webhook nav konfigurēts.",503);
  if(body.action==="release"){
   const releaseResult=await db.rpc("laukur_stripe_sandbox_request_release",{p_reservation_id:order.id,p_actor_id:user.id});
   if(releaseResult.error)throw new SafeError("Testa summu nevar atbrīvot, kamēr maksājuma pabeigšana ir uzsākta.",409);
   const payment=Array.isArray(releaseResult.data)?releaseResult.data[0]:releaseResult.data;
   if(!payment)throw new SafeError("Testa maksājuma nav.",404);
   if(["cancelled","expired","refunded"].includes(payment.status))return reply({released:true,testMode:true});
   if(!payment.stripe_payment_intent_id){
    // No browser has received a client secret before the signed created event and stored intent ID.
    // Cancel an unstarted attempt atomically; any concurrent create remains unconfirmed.
    const abandoned=must(await db.from("reservation_payment_tests").update({status:"cancelled",released_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",payment.id).is("stripe_payment_intent_id",null).eq("last_stripe_event_created",0).select("id").maybeSingle());
    if(!abandoned)throw new SafeError("Maksājuma statuss mainījies. Mēģini vēlreiz.",409);
    return reply({released:true,testMode:true});
   }
   const key=Deno.env.get("STRIPE_SANDBOX_SECRET_KEY")||"";
   if(!/^(rk|sk)_test_/.test(key))throw new SafeError("Stripe Sandbox atslēga nav konfigurēta.",503);
   const stripe=new Stripe(key,{apiVersion:"2026-12-16.endive",maxNetworkRetries:2,httpClient:Stripe.createFetchHttpClient()});
   if((await stripe.accounts.retrieve()).id!==PLATFORM)throw new SafeError("Nepareizs Stripe Sandbox konts.",403);
   operation="release";
   const pi=await stripe.paymentIntents.retrieve(payment.stripe_payment_intent_id);
   if(pi.livemode||pi.capture_method!=="manual"||pi.metadata.laukur_payment_id!==payment.id||pi.metadata.laukur_reservation_id!==order.id||pi.amount!==payment.amount_cents||pi.currency!=="eur"||pi.transfer_group!=="laukur-test-"+order.id)throw new SafeError("Testa maksājuma piesaiste nav derīga.",409);
   if(pi.status==="succeeded")throw new SafeError("Maksājums jau iekasēts; nepieciešama atmaksa.",409);
   if(pi.status!=="canceled")await stripe.paymentIntents.cancel(pi.id,{}, {idempotencyKey:"laukur-test-release-"+payment.id});
   return reply({released:false,awaitingWebhook:true,testMode:true});
  }
  if(!must(await db.from("klaukur_beta_settings").select("sandbox_enabled").eq("id",true).single())?.sandbox_enabled&&!must(await db.from("reservation_payment_tests").select("id").eq("reservation_id",order.id).maybeSingle()))throw new SafeError("Jauni testa maksājumi ir apturēti.",403);
  if(order.status!=="pending")throw new SafeError("Pārbaude pieejama tikai rezervācijai, kas gaida apstiprinājumu.",409);
  const amount=amountInCents(order.quantity,order.price_cents);
  if(body.consent!==true||body.expectedAmountCents!==amount)throw new SafeError("Apstiprini precīzu testa maksājuma summu.",409);
  const product=must(await db.from("products").select("seller_id,quantity,price_cents,is_active,available_until").eq("id",order.product_id).maybeSingle());
  if(!product||product.seller_id!==order.seller_id||!product.is_active||Number(product.quantity)<Number(order.quantity)||Number(product.price_cents)!==Number(order.price_cents)||(product.available_until&&Date.parse(product.available_until)<=Date.now()))throw new SafeError("Produkts vai tā cena ir mainījusies. Izveido jaunu rezervāciju.",409);
  if(!must(await db.from("stripe_sandbox_testers").select("user_id").eq("user_id",order.seller_id).eq("buyer_only",false).maybeSingle()))throw new SafeError("Pārdevējs nepiedalās Stripe testa programmā.",409);
  const seller=must(await db.from("stripe_sandbox_sellers").select("stripe_account_id,test_mode").eq("user_id",order.seller_id).maybeSingle());
  if(!seller?.test_mode||!/^acct_[A-Za-z0-9]+$/.test(seller.stripe_account_id||""))throw new SafeError("Pārdevējam jāpabeidz Stripe testa reģistrācija.",409);
  const buyer=must(await db.from("stripe_sandbox_buyers").select("stripe_customer_id,default_payment_method_id,test_mode").eq("user_id",user.id).maybeSingle());
  if(!buyer?.test_mode||!/^cus_[A-Za-z0-9]+$/.test(buyer.stripe_customer_id||""))throw new SafeError("Profilā pievieno testa maksājumu karti.",409);
  const key=Deno.env.get("STRIPE_SANDBOX_SECRET_KEY")||"";
  if(!/^(rk|sk)_test_/.test(key))throw new SafeError("Stripe Sandbox atslēga nav konfigurēta.",503);
  const stripe=new Stripe(key,{apiVersion:"2026-12-16.endive",maxNetworkRetries:2,httpClient:Stripe.createFetchHttpClient()});
  operation="platform";const platform=await stripe.accounts.retrieve();
  if(platform.id!==PLATFORM)throw new SafeError("Pieslēgts nepareizais Stripe Sandbox konts.",403);
  operation="account";const account=await stripe.v2.core.accounts.retrieve(seller.stripe_account_id,{include:["configuration.recipient","defaults"]});
  if(account.id!==seller.stripe_account_id||account.dashboard!=="express"||account.defaults?.responsibilities?.fees_collector!=="application"||account.defaults?.responsibilities?.losses_collector!=="application"||account.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status!=="active")throw new SafeError("Pārdevēja Stripe testa konts vēl nav gatavs pārskaitījumiem.",409);
  operation="customer";const customer=await stripe.customers.retrieve(buyer.stripe_customer_id);
  if(customer.deleted||customer.livemode||customer.metadata.laukur_user_id!==user.id||customer.metadata.laukur_sandbox!=="true")throw new SafeError("Pircēja Stripe konta piesaiste nav derīga.",403);
  operation="card";const list=await stripe.paymentMethods.list({customer:buyer.stripe_customer_id,type:"card",limit:100});
  const cards=list.data.filter(pm=>pm.livemode===false&&pm.customer===buyer.stripe_customer_id&&pm.card);
  const card=cards.find(pm=>pm.id===buyer.default_payment_method_id)||cards[0];
  if(!card?.card)throw new SafeError("Profilā pievieno testa maksājumu karti.",409);
  const now=new Date();
  if(card.card.exp_year<now.getUTCFullYear()||(card.card.exp_year===now.getUTCFullYear()&&card.card.exp_month<now.getUTCMonth()+1))throw new SafeError("Testa kartei beidzies derīguma termiņš.",409);
  operation="recheck";const current=must(await db.from("reservations").select("status").eq("id",order.id).eq("buyer_id",user.id).maybeSingle());
  if(current?.status!=="pending")throw new SafeError("Rezervācijas statuss mainījies. Atjauno lapu.",409);
  operation="begin";
  const paymentResult=must(await db.rpc("laukur_stripe_sandbox_begin",{p_reservation_id:order.id,p_buyer_id:user.id}));
  const payment=Array.isArray(paymentResult)?paymentResult[0]:paymentResult;
  if(!payment||payment.amount_cents!==amount||payment.reservation_id!==order.id||payment.test_mode!==true)throw new SafeError("Testa maksājuma ieraksts nav derīgs.",409);
  if(payment.release_requested_at||["cancelled","expired","refunded","captured"].includes(payment.status))throw new SafeError("Šī testa maksājuma sesija ir slēgta. Izveido jaunu rezervāciju.",409);
  if(!payment.stripe_payment_intent_id&&Date.now()-Date.parse(payment.created_at)>23*60*60*1000)throw new SafeError("Nepieciešama administratora pārbaude.",409);
  operation="intent";
  const intent=payment.stripe_payment_intent_id?await stripe.paymentIntents.retrieve(payment.stripe_payment_intent_id):
    await stripe.paymentIntents.create({amount,currency:"eur",customer:buyer.stripe_customer_id,payment_method:card.id,capture_method:"manual",allowed_payment_method_types:["card"],transfer_group:"laukur-test-"+order.id,metadata:{laukur_sandbox:"true",laukur_payment_id:payment.id,laukur_reservation_id:order.id}},{idempotencyKey:"laukur-test-authorization-"+payment.id});
  if(intent.livemode||intent.customer!==buyer.stripe_customer_id||intent.amount!==amount||intent.currency!=="eur"||intent.capture_method!=="manual"||intent.metadata.laukur_payment_id!==payment.id||intent.metadata.laukur_reservation_id!==order.id||intent.transfer_group!=="laukur-test-"+order.id)throw new SafeError("Stripe testa maksājuma piesaiste nav derīga.",409);
  // Persist the ID only. Stripe's signed event is the authority for status.
  if(!payment.stripe_payment_intent_id)must(await db.from("reservation_payment_tests").update({stripe_payment_intent_id:intent.id}).eq("id",payment.id).is("stripe_payment_intent_id",null));
  operation="webhook_check";
  const verified=must(await db.from("reservation_payment_tests").select("stripe_payment_intent_id,last_stripe_event_created,status,release_requested_at").eq("id",payment.id).single());
  if(verified.release_requested_at||["cancelled","expired","refunded","captured"].includes(verified.status))throw new SafeError("Testa maksājuma sesija ir slēgta.",409);
  if(verified.stripe_payment_intent_id!==intent.id||!verified.last_stripe_event_created)return reply({testMode:true,awaitingWebhook:true});
  if(intent.status==="requires_capture"||intent.status==="succeeded"||intent.status==="processing")return reply({testMode:true,awaitingWebhook:true});
  if(intent.status==="canceled")throw new SafeError("Testa maksājums atcelts.",409);
  if(!intent.client_secret)throw new SafeError("Stripe testa maksājuma sesija nav pieejama.",502);
  return reply({testMode:true,clientSecret:intent.client_secret,publishableKey,amountCents:amount,paymentMethodId:card.id});
 }catch(e){
  if(e instanceof SafeError)return reply({error:e.message},e.status);
  const err=e as {type?:string,code?:string};
  console.error("stripe-payment-authorize failed",{operation,type:err?.type||"unknown",code:err?.code||"unknown"});
  return reply({error:err?.type==="StripePermissionError"?"Stripe Sandbox atslēgai trūkst Payment Intents lasīšanas vai rakstīšanas atļauju.":"Stripe testa pārbaude neizdevās. Mēģini vēlreiz."},502);
 }
});