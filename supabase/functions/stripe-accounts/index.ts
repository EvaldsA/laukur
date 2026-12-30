import Stripe from "npm:stripe@23.4.0";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const API_VERSION = "2026-12-16.endive";
const EXPECTED_PLATFORM = "acct_1UpdjmPWXIvF83DE";
const WEB_URL = "https://evaldsa.github.io/laukur/";
const ORIGIN = "https://evaldsa.github.io";
const cors = { "Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin", "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const statuses = new Set(["active","pending","restricted","unsupported","inactive","unrequested","unknown","not_started","creating"]);

class SafeError extends Error { status: number; constructor(message: string, status = 400) { super(message); this.status = status; } }
function settings() {
  const key = Deno.env.get("STRIPE_SANDBOX_SECRET_KEY") || "";
  const publishableKey = Deno.env.get("STRIPE_SANDBOX_PUBLISHABLE_KEY") || "";
  const configured = /^(sk|rk)_test_/.test(key) && /^pk_test_/.test(publishableKey);
  return { key, publishableKey, configured };
}
function must<T>(r: { data: T; error: unknown }): T { if (r.error) throw new SafeError("Datubāzes darbība neizdevās.", 500); return r.data; }
function stripeClient(key: string) { return new Stripe(key, { apiVersion: API_VERSION, maxNetworkRetries: 2, httpClient: Stripe.createFetchHttpClient() }); }

async function getAccount(stripe: Stripe, accountId: string) {
  const account = await stripe.v2.core.accounts.retrieve(accountId, { include: ["configuration.recipient", "requirements", "defaults"] });
  if (account.id !== accountId || account.dashboard !== "express" || account.defaults?.responsibilities?.fees_collector !== "application" || account.defaults?.responsibilities?.losses_collector !== "application") throw new SafeError("Stripe konta konfigurācija neatbilst Laukur iestatījumiem.", 409);
  return account;
}
function transferStatus(account: Awaited<ReturnType<typeof getAccount>>): string {
  const v = account.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status;
  return v && statuses.has(v) ? v : "unknown";
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ error: "Metode nav atļauta." }, 405);
  const origin = req.headers.get("Origin");
  if (origin && origin !== ORIGIN) return json({ error: "Pieprasījuma izcelsme nav atļauta." }, 403);
  try {
    const auth = req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) throw new SafeError("Nepieciešama autorizācija.", 401);
    const url = Deno.env.get("SUPABASE_URL"), anon = Deno.env.get("SUPABASE_ANON_KEY"), service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anon || !service) throw new SafeError("Servera konfigurācija nav pieejama.", 503);
    const userClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: { user }, error: authError } = await userClient.auth.getUser(auth.slice(7));
    if (authError || !user) throw new SafeError("Nepieciešama autorizācija.", 401);
    const db = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
    const allowed = must(await db.from("stripe_sandbox_testers").select("user_id").eq("user_id", user.id).eq("buyer_only",false).maybeSingle());
    if (!allowed) throw new SafeError("Testa maksājumi šim kontam nav pieejami.", 403);
    const request = await req.json();
    if (!request || !["status","account_session","dashboard"].includes(request.action)) throw new SafeError("Neatļauta darbība.");
    if(request.action==="account_session"&&!must(await db.from("klaukur_beta_settings").select("sandbox_enabled").eq("id",true).single())?.sandbox_enabled)throw new SafeError("Jaunu testa kontu reģistrācija ir apturēta.",403);
    const config = settings();
    const initial = must(await db.from("stripe_sandbox_sellers").select("*").eq("user_id", user.id).maybeSingle());
    if (request.action === "status" && !config.configured) return json({ configured: false, transferStatus: initial?.transfer_status || "not_started", ready: false });
    if (!config.configured) throw new SafeError("Stripe Sandbox atslēgas vēl nav konfigurētas.", 503);
    const stripe = stripeClient(config.key);
    const platform = await stripe.accounts.retrieve();
    if (platform.id !== EXPECTED_PLATFORM) throw new SafeError("Pieslēgts nepareizais Stripe Sandbox konts.", 403);
    if (request.action === "status" && !initial?.stripe_account_id) return json({ configured: true, transferStatus: "not_started", ready: false, publishableKey: config.publishableKey });
    let row = initial;
    if (!row?.stripe_account_id) {
      if (request.action !== "account_session") throw new SafeError("Vispirms pabeidz pārdevēja reģistrāciju.");
      if (!user.email || !user.email_confirmed_at) throw new SafeError("Vispirms apstiprini e-pasta adresi.", 403);
      must(await db.from("stripe_sandbox_sellers").upsert({ user_id: user.id }, { onConflict: "user_id", ignoreDuplicates: true }));
      row = must(await db.from("stripe_sandbox_sellers").select("*").eq("user_id", user.id).single());
      if (!row.stripe_account_id) {
        if (!row.create_started_at) {
          must(await db.from("stripe_sandbox_sellers").update({ create_started_at: new Date().toISOString(), transfer_status: "creating" }).eq("user_id", user.id).is("create_started_at", null));
          row = must(await db.from("stripe_sandbox_sellers").select("*").eq("user_id", user.id).single());
        }
        if (!row.stripe_account_id) {
          if (!row.create_started_at || Date.now() - Date.parse(row.create_started_at) > 23 * 60 * 60 * 1000) throw new SafeError("Konta izveidei nepieciešama administratora pārbaude.", 409);
          const created = await stripe.v2.core.accounts.create({
            contact_email: user.email,
            dashboard: "express",
            identity: { country: "LV" },
            defaults: { responsibilities: { fees_collector: "application", losses_collector: "application" }, profile: { business_url: WEB_URL } },
            configuration: { recipient: { capabilities: { stripe_balance: { stripe_transfers: { requested: true } } } } },
            include: ["configuration.recipient", "defaults", "requirements"],
          }, { idempotencyKey: "laukur-test-account-" + row.create_request_id });
          if (!created.id.startsWith("acct_")) throw new SafeError("Stripe konta izveide nav apstiprināta.", 502);
          must(await db.from("stripe_sandbox_sellers").update({ stripe_account_id: created.id, transfer_status: "pending", updated_at: new Date().toISOString() }).eq("user_id", user.id).is("stripe_account_id", null));
          row = must(await db.from("stripe_sandbox_sellers").select("*").eq("user_id", user.id).single());
        }
      }
    }
    const accountId = row?.stripe_account_id;
    if (!accountId) throw new SafeError("Stripe konta izveide vēl nav pabeigta.", 409);
    const account = await getAccount(stripe, accountId);
    const status = transferStatus(account);
    must(await db.from("stripe_sandbox_sellers").update({ transfer_status: status, updated_at: new Date().toISOString() }).eq("user_id", user.id).eq("stripe_account_id", accountId));
    if (request.action === "status") return json({ configured: true, transferStatus: status, ready: status === "active", publishableKey: config.publishableKey });
    if (request.action === "dashboard") {
      const link = await stripe.v2.core.accountLinks.create({ account: accountId, use_case: { type: "account_dashboard", account_dashboard: { refresh_url: WEB_URL } } }, { idempotencyKey: "laukur-test-dashboard-" + crypto.randomUUID() });
      return json({ url: link.url });
    }
    const session = await stripe.accountSessions.create({ account: accountId, components: { account_onboarding: { enabled: true }, notification_banner: { enabled: true } } }, { idempotencyKey: "laukur-test-session-" + crypto.randomUUID() });
    if (!session.client_secret || session.livemode !== false) throw new SafeError("Stripe testa sesija nav pieejama.", 502);
    return json({ client_secret: session.client_secret });
  } catch (e) {
    if (e instanceof SafeError) return json({ error: e.message }, e.status);
    const err = e as { type?: string; code?: string };
    console.error("stripe-accounts operation failed", { type: err?.type || "unknown", code: err?.code || "unknown" });
    return json({ error: "Stripe Sandbox neizdevās. Pārbaudi atslēgu atļaujas un mēģini vēlreiz." }, 502);
  }
});