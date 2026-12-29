import Stripe from 'npm:stripe@23.4.0';
import {createClient} from 'npm:@supabase/supabase-js@2.121.0';
import {chargeEvidence,refundEvidence,payoutEvidence} from './validate.mjs';
// Dedicated read-only reconciliation: no Stripe write API calls, no unauthenticated job access.
const PLATFORM='acct_1UpdjmPWXIvF83DE';
const reply=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
Deno.serve(async(req)=>{
 if(req.method!=='POST')return reply(405,{error:'method'});
 let token;
 try { const raw=await req.text(); if(raw.length>256)return reply(400,{error:'invalid'}); token=JSON.parse(raw).token; if(typeof token!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token))return reply(403,{error:'denied'}); } catch{return reply(400,{error:'invalid'});}
 const url=Deno.env.get('SUPABASE_URL'),service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 const key=Deno.env.get('STRIPE_FINANCE_READ_KEY')||Deno.env.get('STRIPE_SANDBOX_SECRET_KEY')||'';
 const payoutKey=Deno.env.get('STRIPE_FINANCE_PAYOUT_READ_KEY')||'';
 if(!url||!service||!/^(rk|sk)_test_/.test(key))return reply(503,{error:'sandbox_configuration'});
 const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:jobs,error}=await db.rpc('klaukur_finance_claim',{p_token:token});
 if(error)return reply(503,{error:'claim_failed'});
 if(!jobs)return reply(403,{error:'denied'});
 const stripe=new Stripe(key,{apiVersion:'2026-12-16.endive',timeout:8000,maxNetworkRetries:0});
 const counts={charges:0,refunds:0,payouts:0,errors:0};
 const rpc=async(name,args)=>{const r=await db.rpc(name,args);if(r.error||r.data!==true)throw Error('accounting_write_failed');};
 const deadline=Date.now()+95000;
 const checkTime=()=>{if(Date.now()>deadline)throw Error('time_budget');};
 try {
  if((await stripe.accounts.retrieve()).id!==PLATFORM)throw Error('wrong_sandbox');
  for(const p of jobs.charges){try{checkTime();const pi=await stripe.paymentIntents.retrieve(p.stripe_payment_intent_id,{expand:['latest_charge.balance_transaction']});await rpc('klaukur_finance_record_charge',chargeEvidence(p,pi));counts.charges++;}catch{counts.errors++;}}
  for(const r of jobs.refunds){try{checkTime();const f=await stripe.refunds.retrieve(r.stripe_refund_id,{expand:['balance_transaction']});await rpc('klaukur_finance_record_refund',refundEvidence(r,f));counts.refunds++;}catch{counts.errors++;}}
  let payoutStripe;
  if(payoutKey){try{if(!/^rk_test_/.test(payoutKey))throw Error('payout_key_not_restricted_test');payoutStripe=new Stripe(payoutKey,{apiVersion:'2026-12-16.endive',timeout:8000,maxNetworkRetries:0});if((await payoutStripe.accounts.retrieve()).id!==PLATFORM)throw Error('wrong_payout_sandbox');}catch{payoutStripe=undefined;counts.errors++;console.warn('finance_payout_key_unavailable');}}
  if(payoutStripe)for(const s of jobs.sellers){let complete=false;try{
   if(!/^acct_[A-Za-z0-9]+$/.test(s.stripe_account_id))throw Error('invalid_recipient');
   let cursor;
   for(let page=0;page<5;page++){
    checkTime();const list=await payoutStripe.payouts.list({limit:100,...(cursor?{starting_after:cursor}:{})},{stripeAccount:s.stripe_account_id});
    for(const p of list.data){checkTime();if(p.currency!=='eur')throw Error('unsupported_currency');await rpc('klaukur_finance_record_payout',payoutEvidence(s,p));counts.payouts++;}
    if(!list.has_more){complete=true;break;}cursor=list.data.at(-1)?.id;if(!cursor)throw Error('invalid_cursor');
   }
   if(!complete)counts.errors++;
  }catch(e){const code=e?.type==='StripePermissionError'||e?.statusCode===403?'stripe_permission':e?.type==='StripeAuthenticationError'||e?.statusCode===401?'stripe_authentication':e?.type==='StripeInvalidRequestError'?'stripe_request':e?.message==='unsupported_currency'?'unsupported_currency':e?.message==='unverified_payout'?'unverified_payout':e?.message==='accounting_write_failed'?'accounting_write_failed':e?.message==='time_budget'?'time_budget':'other';console.warn('finance_payout_scan_failed',code);counts.errors++;}
  try{await rpc('klaukur_finance_payout_scan',{p_seller:s.user_id,p_account:s.stripe_account_id,p_complete:complete});}catch{counts.errors++;}}
 }catch{counts.errors++;}
 try{await rpc('klaukur_finance_finish',{p_token:token,p_charges:counts.charges,p_refunds:counts.refunds,p_payouts:counts.payouts,p_errors:counts.errors});}catch{return reply(503,{error:'finish_failed'});}
 return reply(200,{ok:counts.errors===0,...counts});
});
