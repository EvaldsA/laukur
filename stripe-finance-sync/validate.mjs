const idOf = x => typeof x === 'string' ? x : x?.id;
const integer = x => Number.isSafeInteger(x);
const txn = (b,source,amount) => b && typeof b==='object' && b.object==='balance_transaction' && /^txn_[A-Za-z0-9]+$/.test(b.id) && b.currency==='eur' && idOf(b.source)===source && b.amount===amount && integer(b.fee) && integer(b.net) && b.net===b.amount-b.fee;
export function chargeEvidence(p,pi){
  const c=pi?.latest_charge,b=c?.balance_transaction;
  if(pi?.livemode!==false || pi.id!==p.stripe_payment_intent_id || pi.status!=='succeeded' || pi.capture_method!=='manual' || pi.currency!=='eur' || pi.amount_received!==p.capture_cents || pi.metadata?.laukur_payment_id!==p.id || pi.metadata?.laukur_reservation_id!==p.reservation_id || pi.metadata?.laukur_sandbox!=='true' || pi.transfer_group!=='laukur-test-'+p.reservation_id || c?.livemode!==false || idOf(c.payment_intent)!==pi.id || !c.paid || !c.captured || c.amount_captured!==p.capture_cents || !txn(b,c.id,p.capture_cents) || b.fee<0 || b.reporting_category!=='charge') throw Error('unverified_charge');
  return {p_id:p.id,p_intent:pi.id,p_amount:p.capture_cents,p_txn:b.id,p_fee:b.fee};
}
export function refundEvidence(r,f){
  const b=f?.balance_transaction;
  if(!f || (f.livemode!==undefined && f.livemode!==false) || f.id!==r.stripe_refund_id || f.status!=='succeeded' || f.currency!=='eur' || f.amount!==r.amount_cents || idOf(f.payment_intent)!==r.stripe_payment_intent_id || !txn(b,f.id,-r.amount_cents) || !['refund','partial_capture_reversal','charge_refund'].includes(b.reporting_category)) throw Error('unverified_refund');
  return {p_id:r.id,p_refund:f.id,p_amount:r.amount_cents,p_txn:b.id,p_fee:b.fee};
}
export function payoutEvidence(s,p){
  if(p?.livemode!==false || p.object!=='payout' || !/^po_[A-Za-z0-9]+$/.test(p.id) || p.currency!=='eur' || !integer(p.amount) || p.amount<=0 || !['pending','in_transit','paid','failed','canceled'].includes(p.status) || !integer(p.created) || !integer(p.arrival_date) || !['bank_account','card'].includes(p.type)) throw Error('unverified_payout');
  return {p_seller:s.user_id,p_account:s.stripe_account_id,p_ref:p.id,p_amount:p.amount,p_status:p.status,p_created:new Date(p.created*1000).toISOString(),p_arrival:new Date(p.arrival_date*1000).toISOString()};
}
