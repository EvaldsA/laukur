// Official Latvian State Address Register, CC BY 4.0.
// Search terms or rounded GPS coordinates are forwarded; never forward credentials.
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
    const fields = "KODS,STD,DD_N,DD_E";
    const normalize = (row: any) => {
      const id = String(row.KODS ?? ""), address = typeof row.STD === "string" ? row.STD.trim() : "";
      const lat = Number(row.DD_N), lng = Number(row.DD_E);
      return /^\d{1,15}$/.test(id) && address.length > 0 && address.length <= 200 &&
        lat >= 55.6 && lat <= 58.2 && lng >= 20.7 && lng <= 28.5 ? {id,address,lat,lng} : null;
    };
    const mode = body?.mode || "search";
    let url = new URL("https://data.gov.lv/dati/api/3/action/datastore_search");
    let params: Record<string,string> = {resource_id:resource,fields,limit:"16",include_total:"false",filters:JSON.stringify({STATUSS:"EKS"})};
    let gps: {lat:number,lng:number} | null = null;
    if (mode === "nearby") {
      if(typeof body.lat !== "number" || typeof body.lng !== "number" || !Number.isFinite(body.lat) || !Number.isFinite(body.lng) || body.lat < 55.6 || body.lat > 58.2 || body.lng < 20.7 || body.lng > 28.5) return json({locations:[],addresses:[]});
      const lat = Number(body.lat.toFixed(4)), lng = Number(body.lng.toFixed(4));
      gps = {lat,lng};
      url = new URL("https://data.gov.lv/dati/api/3/action/datastore_search_sql");
      const cos = Math.cos(lat*Math.PI/180);
      params = {sql:`SELECT "KODS","STD","DD_N","DD_E" FROM "${resource}" WHERE "STATUSS"='EKS' AND "DD_N" BETWEEN ${(lat-.0015).toFixed(6)} AND ${(lat+.0015).toFixed(6)} AND "DD_E" BETWEEN ${(lng-.0028).toFixed(6)} AND ${(lng+.0028).toFixed(6)} ORDER BY POWER("DD_N"-${lat},2)+POWER(("DD_E"-${lng})*${cos.toFixed(6)},2) LIMIT 16`};
    } else if (mode === "verify") {
      if(typeof body.id !== "string" || !/^\d{1,15}$/.test(body.id)) return json({error:"query"},400);
      params.filters=JSON.stringify({STATUSS:"EKS",KODS:Number(body.id)});
      params.limit="2";
    } else if (mode === "search") {
      if(typeof body?.query !== "string" || body.query.length > 200) return json({error:"query"},400);
      const query = body.query.normalize("NFC").trim();
      const tokens = query.match(/[\p{L}\p{N}]+/gu) || [];
      if(query.length < 3 || !tokens.length || tokens.length > 30) return json({addresses:[],locations:[]});
      const terms = tokens.map((token:string) => token+":*").join(" & ");
      Object.assign(params,{q:JSON.stringify({STD:terms}),plain:"false",language:"simple"});
    } else return json({error:"query"},400);
    // Shared per-user budget, enforced by the database across Edge instances.
    // Charge only validated requests, before contacting the external address register.
    const rateKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!rateKey) return json({error:"address_service_unavailable"},503);
    const rate = await fetch(Deno.env.get("SUPABASE_URL")+"/rest/v1/rpc/laukur_address_rate_allow", {
      method:"POST",
      headers:{apikey:rateKey,Authorization:"Bearer "+rateKey,"Content-Type":"application/json"},
      body:JSON.stringify({p_actor:user.id}),
      signal:AbortSignal.timeout(5000)
    });
    if (!rate.ok) return json({error:"address_service_unavailable"},503);
    const allowed = await rate.json();
    if (allowed === false) return new Response(JSON.stringify({error:"rate_limit"}), {
      status:429, headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store","Retry-After":"300"}
    });
    if (allowed !== true) return json({error:"address_service_unavailable"},503);
    url.search = new URLSearchParams(params).toString();
    const response = await fetch(url,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(9000)});
    if(!response.ok) return json({error:"address_service_unavailable"},503);
    const result = await response.json();
    if(result?.success !== true || !Array.isArray(result?.result?.records)) return json({error:"address_service_unavailable"},503);
    let locations = result.result.records.map(normalize).filter(Boolean);
    if(gps) {
      const {lat,lng}=gps;
      locations = locations.map((loc:any)=>({...loc,distance:Math.round(111320*Math.hypot(loc.lat-lat,(loc.lng-lng)*Math.cos(lat*Math.PI/180)))})).filter((loc:any)=>loc.distance<=150).sort((a:any,b:any)=>a.distance-b.distance);
    }
    if(mode === "verify") {
      const location=locations.find((loc:any)=>loc.id===body.id);
      if(!location) return json({error:"address_not_found"},404);
      const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      if(!key) return json({error:"verification_unavailable"},503);
      const saved=await fetch(Deno.env.get("SUPABASE_URL")+"/rest/v1/verified_pickup_addresses?on_conflict=seller_id,address_code",{
        method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates,return=minimal"},
        body:JSON.stringify({seller_id:user.id,address_code:location.id,address:location.address,latitude:location.lat,longitude:location.lng}),
        signal:AbortSignal.timeout(5000)
      });
      if(!saved.ok) return json({error:"verification_unavailable"},503);
      return json({location});
    }
    locations=locations.slice(0,12);
    const addresses=[...new Set<string>(locations.map((loc:any)=>loc.address))];
    return json({addresses,locations});
  } catch {
    return json({error:"address_service_unavailable"},503);
  }
});
