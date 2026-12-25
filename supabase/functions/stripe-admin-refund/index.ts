import Stripe from "npm:stripe@23.4.0";
import {createClient} from "npm:@supabase/supabase-js@2.121.0";
import {assertRefundSandbox,reconcileSandboxRefund} from "./refund.ts";
const ORIGIN="https://evaldsa.github.io";
const headers={"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Cache-Control":"no-store","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
class SafeError extends Error{constructor(message:string,public status=400){super(message)}}
function must<T>(r:{data:T,error:unknown}):T{if(r.error)throw r.error;return r.data}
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
  const authClient=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:auth}}});
  const {data:{user},error:authError}=await authClient.auth.getUser(auth.slice(7));
  if(authError||!user||!user.email_confirmed_at||must(await authClient.rpc("laukur_admin_access"))!==true)throw new SafeError("Nepieciešama administratora piekļuve.",403);
  const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  if(!must(await db.from("stripe_sandbox_testers").select("user_id").eq("user_id",user.id).maybeSingle()))throw new SafeError("Stripe tests šim kontam nav pieejams.",403);
  const b=await req.json();
  if(!["approve","refresh","notify"].includes(b?.action)||typeof b.reportId!=="string"||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(b.reportId)||!Number.isSafeInteger(b.expectedAmountCents)||b.expectedAmountCents<=0)throw new SafeError("Nederīgi atmaksas dati.");
  if(b.action==="approve"&&b.confirmed!==true)throw new SafeError("Apstiprini pilnu testa atmaksu.");
  const reason=typeof b.sellerReason==="string"?b.sellerReason.trim():null;
  if(reason!==null&&(reason.length<10||reason.length>1000))throw new SafeError("Norādi pamatojumu pārdevējam (10–1000 rakstzīmes).");
  if(b.action==="notify"){
   if(!reason)throw new SafeError("Norādi pamatojumu pārdevējam.");
   const saved=await db.rpc("laukur_stripe_sandbox_claim_refund_with_reason",{p_report:b.reportId,p_admin:user.id,p_expected:b.expectedAmountCents,p_reason:reason,p_existing_only:true});
   if(saved.error)throw new SafeError("Pamatojumu nevar saglabāt. Pārbaudi esošo testa atmaksu.",409);
   return reply({testMode:true,notified:true});
  }
  const key=Deno.env.get("STRIPE_SANDBOX_SECRET_KEY")||"",secret=Deno.env.get("STRIPE_SANDBOX_WEBHOOK_SECRET")||"";
  if(!/^(rk|sk)_test_/.test(key)||!secret.startsWith("whsec_"))throw new SafeError("Stripe Sandbox nav konfigurēts.",503);
  const stripe=new Stripe(key,{apiVersion:"2026-12-16.endive",maxNetworkRetries:2,httpClient:Stripe.createFetchHttpClient()});
  operation="sandbox";
  await assertRefundSandbox(stripe);
  let r;
  operation="claim";
  if(b.action==="approve"){
   const claim=await db.rpc("laukur_stripe_sandbox_claim_refund_with_reason",{p_report:b.reportId,p_admin:user.id,p_expected:b.expectedAmountCents,p_reason:reason,p_existing_only:false});
   if(claim.error)throw new SafeError("Atmaksa nav pieejama. Vajadzīgs pamatojums pārdevējam, aktīvs pieteikums un pabeigts testa pārskaitījums.",409);
   r=Array.isArray(claim.data)?claim.data[0]:claim.data;
  }else r=must(await db.from("stripe_sandbox_refunds").select("*").eq("report_id",b.reportId).maybeSingle());
  if(!r||r.amount_cents!==b.expectedAmountCents)throw new SafeError("Atmaksas summa vai pieteikums neatbilst.",409);
  operation="reconcile";
  const result=await reconcileSandboxRefund(stripe,db,r.id,b.action==="approve");
  return reply({testMode:true,...result});
 }catch(e){
  if(e instanceof SafeError)return reply({error:e.message},e.status);
  const err=e as {type?:string,code?:string};
  console.error("stripe-admin-refund failed",{operation,type:err?.type||"unknown",code:err?.code||"unknown"});
  return reply({error:err?.type==="StripePermissionError"?"Stripe Sandbox atslēgai trūkst Refunds vai Transfers atļauju.":"Atmaksu nevarēja pabeigt. Atjauno statusu; pirms atkārtota mēģinājuma pārbaudi Stripe testa darījumu."},502);
 }
});