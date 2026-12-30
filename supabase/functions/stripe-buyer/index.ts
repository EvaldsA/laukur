import Stripe from "npm:stripe@23.4.0";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
const ORIGIN="https://evaldsa.github.io", PLATFORM="acct_1UpdjmPWXIvF83DE";
const headers={"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Cache-Control":"no-store","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
class SafeError extends Error{status:number;constructor(message:string,status=400){super(message);this.status=status}}
function must<T>(r:{data:T,error:unknown}):T{if(r.error)throw new SafeError("Datubāzes darbība neizdevās.",500);return r.data}
function ownedCustomerId(value:unknown){return typeof value==="string"&&/^cus_[A-Za-z0-9]+$/.test(value)}
function pmId(value:unknown){return typeof value==="string"&&/^pm_[A-Za-z0-9]+$/.test(value)}
function uuid(value:unknown){return typeof value==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value)}
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Metode nav atļauta."},405);
 const origin=req.headers.get("Origin");if(origin&&origin!==ORIGIN)return reply({error:"Neatļauta izcelsme."},403);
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
  if(!body||!["list","setup","remove","default"].includes(body.action))throw new SafeError("Neatļauta darbība.");
  if(body.action==="setup"&&!must(await db.from("klaukur_beta_settings").select("sandbox_enabled").eq("id",true).single())?.sandbox_enabled)throw new SafeError("Jaunu testa karšu pievienošana ir apturēta.",403);
  if(body.action==="setup"&&(body.consent!==true||!uuid(body.requestId)))throw new SafeError("Nepieciešama piekrišana kartes saglabāšanai.");
  if(["remove","default"].includes(body.action)&&!pmId(body.paymentMethodId))throw new SafeError("Nederīgs maksājumu veids.");
  const key=Deno.env.get("STRIPE_SANDBOX_SECRET_KEY")||"",publishableKey=Deno.env.get("STRIPE_SANDBOX_PUBLISHABLE_KEY")||"";
  if(!/^(rk|sk)_test_/.test(key)||!/^pk_test_/.test(publishableKey))throw new SafeError("Stripe Sandbox atslēgas nav konfigurētas.",503);
  const stripe=new Stripe(key,{apiVersion:"2026-12-16.endive",maxNetworkRetries:2,httpClient:Stripe.createFetchHttpClient()});
  operation="platform";const platform=await stripe.accounts.retrieve();
  if(platform.id!==PLATFORM)throw new SafeError("Pieslēgts nepareizais Stripe Sandbox konts.",403);
  let row=must(await db.from("stripe_sandbox_buyers").select("*").eq("user_id",user.id).maybeSingle());
  if(!row?.stripe_customer_id&&body.action==="list")return reply({cards:[],publishableKey});
  if(!row?.stripe_customer_id){
   if(body.action!=="setup")throw new SafeError("Vispirms pievieno karti.");
   must(await db.from("stripe_sandbox_buyers").upsert({user_id:user.id},{onConflict:"user_id",ignoreDuplicates:true}));
   row=must(await db.from("stripe_sandbox_buyers").select("*").eq("user_id",user.id).single());
   if(!row.stripe_customer_id&&!row.create_started_at){
    must(await db.from("stripe_sandbox_buyers").update({create_started_at:new Date().toISOString()}).eq("user_id",user.id).is("create_started_at",null));
    row=must(await db.from("stripe_sandbox_buyers").select("*").eq("user_id",user.id).single());
   }
   if(!row.stripe_customer_id){
    if(!row.create_started_at||Date.now()-Date.parse(row.create_started_at)>23*60*60*1000)throw new SafeError("Konta izveidei nepieciešama administratora pārbaude.",409);
    operation="customer_create";
    const customer=await stripe.customers.create({metadata:{laukur_sandbox:"true",laukur_user_id:user.id}},{idempotencyKey:"laukur-test-customer-"+row.create_request_id});
    if(customer.livemode||!ownedCustomerId(customer.id))throw new SafeError("Stripe testa klientu neizdevās izveidot.",502);
    must(await db.from("stripe_sandbox_buyers").update({stripe_customer_id:customer.id,updated_at:new Date().toISOString()}).eq("user_id",user.id).is("stripe_customer_id",null));
    row=must(await db.from("stripe_sandbox_buyers").select("*").eq("user_id",user.id).single());
   }
  }
  const customerId=row?.stripe_customer_id;
  if(!ownedCustomerId(customerId))throw new SafeError("Stripe testa klients nav pieejams.",409);
  operation="customer_read";const customer=await stripe.customers.retrieve(customerId);
  if(customer.deleted||customer.livemode||customer.metadata.laukur_user_id!==user.id||customer.metadata.laukur_sandbox!=="true")throw new SafeError("Stripe klienta piesaiste nav derīga.",403);
  operation="list";const result=await stripe.paymentMethods.list({customer:customerId,type:"card",limit:100});
  const methods=result.data.filter(pm=>pm.livemode===false&&pm.customer===customerId&&pm.card&&pmId(pm.id));
  const preferred=methods.some(m=>m.id===row.default_payment_method_id)?row.default_payment_method_id:methods[0]?.id;
  if(body.action==="list")return reply({publishableKey,cards:methods.map(m=>({id:m.id,brand:m.card!.brand,last4:m.card!.last4,expMonth:m.card!.exp_month,expYear:m.card!.exp_year,isDefault:m.id===preferred}))});
  if(body.action==="setup"){
   if(methods.length>=10)throw new SafeError("Var saglabāt ne vairāk kā 10 testa kartes.");
   operation="setup";
   const intent=await stripe.setupIntents.create({customer:customerId,usage:"on_session",allowed_payment_method_types:["card"],metadata:{laukur_sandbox:"true",consent_version:"test_card_v1"}},{idempotencyKey:"laukur-test-setup-"+user.id+"-"+body.requestId});
   if(intent.livemode||!intent.client_secret||intent.customer!==customerId)throw new SafeError("Stripe testa sesija nav pieejama.",502);
   return reply({clientSecret:intent.client_secret,publishableKey});
  }
  const selected=methods.find(m=>m.id===body.paymentMethodId);
  if(!selected)throw new SafeError("Šī karte nav piesaistīta tavam kontam.",404);
  if(body.action==="default"){
   must(await db.from("stripe_sandbox_buyers").update({default_payment_method_id:selected.id,updated_at:new Date().toISOString()}).eq("user_id",user.id));
  }else{
   operation="remove";await stripe.paymentMethods.detach(selected.id,{}, {idempotencyKey:"laukur-test-detach-"+selected.id});
   must(await db.from("stripe_sandbox_buyers").update({default_payment_method_id:null,updated_at:new Date().toISOString()}).eq("user_id",user.id).eq("default_payment_method_id",selected.id));
  }
  return reply({ok:true});
 }catch(e){
  if(e instanceof SafeError)return reply({error:e.message},e.status);
  const err=e as {type?:string,code?:string,param?:string,requestId?:string};
  console.error("stripe-buyer operation failed",{operation,type:err?.type||"unknown",code:err?.code||"unknown",param:typeof err?.param==="string"&&/^[a-zA-Z0-9_\\[\\].-]{1,100}$/.test(err.param)?err.param:"unknown",requestId:typeof err?.requestId==="string"&&/^req_[A-Za-z0-9]+$/.test(err.requestId)?err.requestId:"unknown"});
  if(err?.type==="StripePermissionError")return reply({error:"Stripe atslēgai trūkst atļauju. Pārbaudi Customers, Setup Intents un Payment Methods."},502);
  return reply({error:"Stripe Sandbox darbība neizdevās. Mēģini vēlreiz."},502);
 }
});