// Official Latvian State Address Register, CC BY 4.0.
// Only the typed search terms are forwarded; never forward credentials.
const origin = "https://evaldsa.github.io";
const cors = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};
function json(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), {status, headers: {...cors, "Content-Type":"application/json", "Cache-Control":"no-store"}});
}
const resource = "a510737a-18ce-400f-ad4b-04fce5228272";
Deno.serve(async (req: Request) => {
  if(req.headers.get("origin") && req.headers.get("origin") !== origin) return json({error:"forbidden"},403);
  if(req.method === "OPTIONS") return new Response(null,{status:204,headers:cors});
  if(req.method !== "POST") return json({error:"method"},405);
  const authorization = req.headers.get("authorization");
  if(!authorization?.startsWith("Bearer ")) return json({error:"unauthorized"},401);
  try {
    const auth = await fetch(Deno.env.get("SUPABASE_URL")+"/auth/v1/user", {
      headers:{authorization, apikey:Deno.env.get("SUPABASE_ANON_KEY") || ""},
      signal:AbortSignal.timeout(5000)
    });
    if(!auth.ok) return json({error:"unauthorized"},401);
    const user = await auth.json();
    if(!user?.id) return json({error:"unauthorized"},401);
    const body = await req.json();
    if(typeof body?.query !== "string" || body.query.length > 200) return json({error:"query"},400);
    const query = body.query.normalize("NFC").trim();
    const tokens = query.match(/[\p{L}\p{N}]+/gu) || [];
    if(query.length < 3 || !tokens.length || tokens.length > 18) return json({addresses:[]});
    const terms = tokens.map((token:string) => token+":*").join(" & ");
    const url = new URL("https://data.gov.lv/dati/api/3/action/datastore_search");
    url.search = new URLSearchParams({
      resource_id:resource, q:JSON.stringify({STD:terms}), plain:"false", language:"simple",
      filters:JSON.stringify({STATUSS:"EKS"}), fields:"STD", limit:"16", include_total:"false"
    }).toString();
    const response = await fetch(url,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(9000)});
    if(!response.ok) return json({error:"address_service_unavailable"},503);
    const result = await response.json();
    if(result?.success !== true || !Array.isArray(result?.result?.records)) return json({error:"address_service_unavailable"},503);
    const addresses = [...new Set<string>(result.result.records.map((row:{STD?:unknown}) => row.STD).filter((value:unknown):value is string => typeof value === "string" && value.length > 0 && value.length <= 200))].slice(0,12);
    return json({addresses});
  } catch {
    return json({error:"address_service_unavailable"},503);
  }
});
