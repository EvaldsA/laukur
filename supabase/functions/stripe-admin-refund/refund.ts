import Stripe from "npm:stripe@23.4.0";
import type {SupabaseClient} from "npm:@supabase/supabase-js@2.121.0";
const PLATFORM="acct_1UpdjmPWXIvF83DE";
const idOf=(v:unknown)=>typeof v==="string"?v:(v&&typeof v==="object"&&"id" in v?String(v.id):"");
function must<T>(r:{data:T,error:unknown}):T{if(r.error)throw r.error;return r.data}
export async function assertRefundSandbox(stripe:Stripe){if((await stripe.accounts.retrieve()).id!==PLATFORM)throw Error("wrong_sandbox")}
export async function reconcileSandboxRefund(stripe:Stripe,db:SupabaseClient,refundId:string,create=false){
 const r=must(await db.from("stripe_sandbox_refunds").select("*").eq("id",refundId).single());
 const p=must(await db.from("reservation_payment_tests").select("*").eq("id",r.payment_id).eq("test_mode",true).single());
 if(!p||!["captured","refunded"].includes(p.status)||p.currency!=="eur"||(p.capture_amount_cents??p.amount_cents)!==r.amount_cents||p.transfer_amount_cents!==r.reversal_amount_cents||!p.stripe_payment_intent_id||!p.stripe_transfer_id||p.transfer_status!=="transferred")throw Error("payment_mapping");
 await assertRefundSandbox(stripe);
 const pi=await stripe.paymentIntents.retrieve(p.stripe_payment_intent_id,{expand:["latest_charge"]});
 const charge=typeof pi.latest_charge==="object"?pi.latest_charge:null;
 if(pi.livemode||pi.status!=="succeeded"||pi.capture_method!=="manual"||pi.amount!==p.amount_cents||pi.amount_received!==r.amount_cents||pi.currency!=="eur"||pi.metadata.laukur_sandbox!=="true"||pi.metadata.laukur_payment_id!==p.id||pi.metadata.laukur_reservation_id!==p.reservation_id||pi.transfer_group!=="laukur-test-"+p.reservation_id||!charge||charge.livemode||!charge.captured||charge.amount_captured!==r.amount_cents||!charge.paid||charge.disputed)throw Error("charge_mapping_or_dispute");
 const tr=await stripe.transfers.retrieve(p.stripe_transfer_id);
 if(tr.livemode||tr.amount!==r.reversal_amount_cents||tr.currency!=="eur"||idOf(tr.destination)!==p.transfer_destination_account_id||idOf(tr.source_transaction)!==charge.id||tr.transfer_group!==pi.transfer_group||tr.metadata?.laukur_payment_id!==p.id)throw Error("transfer_mapping");
 const list=await stripe.refunds.list({payment_intent:pi.id,limit:100});
 if(list.has_more)throw Error("refund_review_required");
 const own=list.data.filter(x=>x.metadata?.laukur_refund_id===r.id);
 if(own.length>1||list.data.some(x=>x.metadata?.laukur_refund_id!==r.id))throw Error("external_refund_review_required");
 let refund=own[0];
 if(!refund){
  if(r.stripe_refund_id||r.status!=="requested"||charge.amount_refunded!==0||charge.refunded||tr.amount_reversed!==0)throw Error("unexpected_refund_state");
  if(!create)return {status:"requested",reversalStatus:r.reversal_status};
  refund=await stripe.refunds.create({payment_intent:pi.id,amount:r.amount_cents,reason:"requested_by_customer",metadata:{laukur_sandbox:"true",laukur_refund_id:r.id,laukur_payment_id:p.id,laukur_reservation_id:p.reservation_id}},{idempotencyKey:"laukur-test-refund-"+r.id});
  if(refund.currency!=="eur"||refund.amount!==r.amount_cents||idOf(refund.payment_intent)!==pi.id||idOf(refund.charge)!==charge.id||refund.metadata?.laukur_refund_id!==r.id)throw Error("refund_response_mismatch");
  // A signed webhook or explicit server reconciliation confirms the final status.
  must(await db.rpc("laukur_stripe_sandbox_record_refund",{p_id:r.id,p_refund:refund.id,p_status:"pending"}));
  return {status:"pending",reversalStatus:"not_started"};
 }
 if(refund.currency!=="eur"||refund.amount!==r.amount_cents||idOf(refund.payment_intent)!==pi.id||idOf(refund.charge)!==charge.id||refund.metadata?.laukur_payment_id!==p.id||refund.metadata?.laukur_reservation_id!==p.reservation_id||refund.metadata?.laukur_sandbox!=="true"||(r.stripe_refund_id&&r.stripe_refund_id!==refund.id))throw Error("refund_mapping");
 const status=refund.status;
 if(!status||!["pending","requires_action","succeeded","failed","canceled"].includes(status))throw Error("unknown_refund_status");
 const saved=must(await db.rpc("laukur_stripe_sandbox_record_refund",{p_id:r.id,p_refund:refund.id,p_status:status}));
 if(!saved)throw Error("refund_state_conflict");
 if(status!=="succeeded")return {status,reversalStatus:r.reversal_status};
 // Reconcile exactly the previous separate transfer, not the original charge.
 // Retry uses the same key; if a prior request reached Stripe, discover the reversal instead of creating another.
 try{
  const reversals=await stripe.transfers.listReversals(tr.id,{limit:100});
  if(reversals.has_more)throw Error("reversal_review_required");
  const matches=reversals.data.filter(x=>x.metadata?.laukur_refund_id===r.id);
  if(matches.length>1||reversals.data.some(x=>x.metadata?.laukur_refund_id!==r.id))throw Error("external_reversal_review_required");
  let reversal=matches[0];
  if(!reversal){
   if(r.stripe_reversal_id||tr.amount_reversed!==0)throw Error("reversal_state_conflict");
   reversal=await stripe.transfers.createReversal(tr.id,{amount:r.reversal_amount_cents,metadata:{laukur_sandbox:"true",laukur_refund_id:r.id,laukur_payment_id:p.id}},{idempotencyKey:"laukur-test-reversal-"+r.id});
  }
  if(reversal.amount!==r.reversal_amount_cents||reversal.currency!=="eur"||idOf(reversal.transfer)!==tr.id||reversal.metadata?.laukur_refund_id!==r.id||(r.stripe_reversal_id&&r.stripe_reversal_id!==reversal.id))throw Error("reversal_mapping");
  must(await db.from("stripe_sandbox_refunds").update({stripe_reversal_id:reversal.id,reversal_status:"reversed",updated_at:new Date().toISOString()}).eq("id",r.id).is("stripe_reversal_id",null));
  return {status,reversalStatus:"reversed"};
 }catch(e){
  must(await db.from("stripe_sandbox_refunds").update({reversal_status:"retry",updated_at:new Date().toISOString()}).eq("id",r.id).is("stripe_reversal_id",null));
  console.warn("sandbox refund reversal needs review",{code:(e as {code?:string})?.code||"unknown"});
  return {status,reversalStatus:"retry"};
 }
}
export async function reconcileRefundForPayment(stripe:Stripe,db:SupabaseClient,intentId:string){
 const p=must(await db.from("reservation_payment_tests").select("id").eq("stripe_payment_intent_id",intentId).eq("test_mode",true).maybeSingle());
 if(!p)return;
 const r=must(await db.from("stripe_sandbox_refunds").select("id").eq("payment_id",p.id).maybeSingle());
 if(r)await reconcileSandboxRefund(stripe,db,r.id,false);
}
