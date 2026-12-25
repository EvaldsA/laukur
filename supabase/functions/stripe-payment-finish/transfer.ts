import Stripe from "npm:stripe@23.4.0";
import type {SupabaseClient} from "npm:@supabase/supabase-js@2.121.0";

// Test only. The DB has already recorded a signed capture and buyer receipt.
// Source-transaction transfer associates the exact captured charge with the seller.
export async function finishSandboxTransfer(stripe:Stripe,db:SupabaseClient,paymentId:string){
 const first=await db.from("reservation_payment_tests").select("*").eq("id",paymentId).eq("test_mode",true).maybeSingle();
 if(first.error)throw first.error;
 const existing=first.data;
 if(!existing||existing.status!=="captured"||!existing.receipt_requested_at)return false;
 if(existing.stripe_transfer_id)return true;
 const orderResult=await db.from("reservations").select("id,seller_id,status").eq("id",existing.reservation_id).single();
 if(orderResult.error)throw orderResult.error;
 const order=orderResult.data;
 if(order.status!=="received")throw Error("receipt_missing");
 const sellerResult=await db.from("stripe_sandbox_sellers").select("stripe_account_id,test_mode").eq("user_id",order.seller_id).maybeSingle();
 if(sellerResult.error)throw sellerResult.error;
 const seller=sellerResult.data;
 if(!seller?.test_mode||seller.stripe_account_id!==existing.transfer_destination_account_id)throw Error("seller_mapping");
 if((await stripe.accounts.retrieve()).id!=="acct_1UpdjmPWXIvF83DE")throw Error("wrong_sandbox");
 const account=await stripe.v2.core.accounts.retrieve(seller.stripe_account_id,{include:["configuration.recipient","defaults"]});
 if(account.dashboard!=="express"||account.defaults?.responsibilities?.fees_collector!=="application"||account.defaults?.responsibilities?.losses_collector!=="application"||account.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status!=="active")throw Error("seller_not_ready");
 const pi=await stripe.paymentIntents.retrieve(existing.stripe_payment_intent_id,{expand:["latest_charge"]});
 const charge=typeof pi.latest_charge==="object"?pi.latest_charge:null;
 if(pi.livemode||pi.status!=="succeeded"||pi.capture_method!=="manual"||pi.currency!=="eur"||pi.amount!==existing.amount_cents||pi.amount_received!==(existing.capture_amount_cents??existing.amount_cents)||pi.metadata.laukur_payment_id!==existing.id||pi.metadata.laukur_reservation_id!==order.id||pi.transfer_group!=="laukur-test-"+order.id||!charge||charge.livemode||!charge.captured||charge.amount_captured!==(existing.capture_amount_cents??existing.amount_cents)||!charge.paid||charge.disputed||charge.refunded||charge.amount_refunded!==0)throw Error("capture_mismatch_or_reversal");
 const claim=await db.rpc("laukur_stripe_sandbox_begin_transfer",{p_payment_id:existing.id});
 if(claim.error)throw claim.error;
 const payment=Array.isArray(claim.data)?claim.data[0]:claim.data;
 if(!payment)throw Error("missing_transfer_claim");
 if(payment.stripe_transfer_id)return true;
 if(payment.transfer_amount_cents!==(existing.capture_amount_cents??existing.amount_cents)||payment.transfer_destination_account_id!==seller.stripe_account_id)throw Error("transfer_snapshot_mismatch");
 try{
  const tr=await stripe.transfers.create({amount:payment.transfer_amount_cents,currency:"eur",destination:payment.transfer_destination_account_id,source_transaction:charge.id,transfer_group:pi.transfer_group!,metadata:{laukur_sandbox:"true",laukur_payment_id:payment.id,laukur_reservation_id:order.id}},{idempotencyKey:"laukur-test-transfer-"+payment.id});
  if(tr.livemode||tr.amount!==payment.transfer_amount_cents||tr.currency!=="eur"||tr.destination!==payment.transfer_destination_account_id||tr.transfer_group!==pi.transfer_group||tr.source_transaction!==charge.id)throw Error("transfer_response_mismatch");
  const saved=await db.from("reservation_payment_tests").update({stripe_transfer_id:tr.id,transfer_status:"transferred",transferred_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",payment.id).is("stripe_transfer_id",null);
  if(saved.error)throw saved.error;
  return true;
 }catch(e){
  await db.from("reservation_payment_tests").update({transfer_status:"retry",updated_at:new Date().toISOString()}).eq("id",payment.id).is("stripe_transfer_id",null);
  throw e;
 }
}