import Stripe from "npm:stripe@23.4.0";
import {createClient} from "npm:@supabase/supabase-js@2.121.0";

// Only the database scheduler can obtain a single-use, short-lived token.
// No order identifiers or externally supplied amounts are accepted.
const PLATFORM="acct_1UpdjmPWXIvF83DE";
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({error:"method"},405);
 let token:unknown;
 try{token=(await req.json())?.token}catch{return reply({error:"invalid request"},400)}
 if(typeof token!=="string"||! /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(token))return reply({error:"unauthorized"},401);
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),key=Deno.env.get("STRIPE_SANDBOX_SECRET_KEY")||"",secret=Deno.env.get("STRIPE_SANDBOX_WEBHOOK_SECRET")||"";
 if(!url||!service||! /^(rk|sk)_test_/.test(key)||!secret.startsWith("whsec_"))return reply({error:"sandbox not configured"},503);
 const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const claim=await db.rpc("laukur_expiry_jobs",{p_token:token});
 if(claim.error)return reply({error:"claim failed"},503);
 if(!Array.isArray(claim.data))return reply({error:"unauthorized"},401);
 if(!claim.data.length)return reply({processed:0});
 const stripe=new Stripe(key,{apiVersion:"2026-12-16.endive",maxNetworkRetries:2,httpClient:Stripe.createFetchHttpClient()});
 let processed=0,failed=0;
 try{
  if((await stripe.accounts.retrieve()).id!==PLATFORM)return reply({error:"wrong sandbox"},403);
  for(const p of claim.data){
   try{
    // Recheck stored state just before acting; only release requests are processed.
    const current=await db.from("reservation_payment_tests").select("id,reservation_id,stripe_payment_intent_id,amount_cents,status,receipt_requested_at,release_requested_at,test_mode").eq("id",p.id).maybeSingle();
    if(current.error)throw current.error;
    const c=current.data;
    if(!c||!c.test_mode||c.receipt_requested_at||!c.release_requested_at||!["created","requires_action","processing","authorized","failed"].includes(c.status)||c.reservation_id!==p.reservation_id||c.stripe_payment_intent_id!==p.stripe_payment_intent_id||c.amount_cents!==p.amount_cents)continue;
    const pi=await stripe.paymentIntents.retrieve(c.stripe_payment_intent_id);
    if(pi.livemode||pi.capture_method!=="manual"||pi.metadata.laukur_sandbox!=="true"||pi.metadata.laukur_payment_id!==c.id||pi.metadata.laukur_reservation_id!==c.reservation_id||pi.amount!==c.amount_cents||pi.currency!=="eur"||pi.transfer_group!=="laukur-test-"+c.reservation_id)throw Error("payment_mapping");
    if(pi.status==="succeeded")throw Error("already_captured");
    if(pi.status!=="canceled")await stripe.paymentIntents.cancel(pi.id,{}, {idempotencyKey:"laukur-test-release-"+c.id});
    // The existing signed webhook updates the payment row. Only a later
    // database tick may cancel the reservation and restore inventory.
    processed++;
   }catch(e){failed++;console.warn("reservation expiry release retry",{code:(e as {code?:string})?.code||"unknown"})}
  }
 }catch(e){console.error("expiry worker unavailable",{code:(e as {code?:string})?.code||"unknown"});return reply({error:"sandbox unavailable"},503)}
 return reply({processed,failed},failed?503:200);
});