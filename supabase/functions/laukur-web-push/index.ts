import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import webpush from "npm:web-push@3.6.7";
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const cors={"Access-Control-Allow-Origin":"https://evaldsa.github.io","Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:cors});
const rpc=async(name:string,args:Record<string,unknown>={})=>{const {data,error}=await db.rpc(name,args);if(error)throw Error("database");return data};
const equal=async(a:string,b:string)=>{const [x,y]=await Promise.all([a,b].map(s=>crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))));return new Uint8Array(x).reduce((v,n,i)=>v|(n^new Uint8Array(y)[i]),0)===0};
const safeEndpoint=(s:string)=>{try {const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&!u.hash&&(u.hostname==="fcm.googleapis.com"||u.hostname==="updates.push.services.mozilla.com"||u.hostname.endsWith(".push.apple.com")||u.hostname.endsWith(".notify.windows.com"))}catch{return false}};
async function config(){let c=await rpc("laukur_push_worker_config");if(!c.publicKey){const k=webpush.generateVAPIDKeys();c=await rpc("laukur_push_worker_config",{p_public:k.publicKey,p_private:k.privateKey})}return c}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return reply({error:"method"},405);
 try{
  const body=await req.json();
  if(body.action==="dispatch"){
   const c0=await rpc("laukur_push_worker_config");
   const token=req.headers.get("x-laukur-worker")||"";
   if(!token||!c0.workerToken||!await equal(token,c0.workerToken))return reply({error:"unauthorized"},401);
   const c=c0.publicKey?c0:await config();
   const rows=await rpc("laukur_push_claim",{p_limit:10});
   let sent=0,failed=0;
   for(let i=0;i<rows.length;i+=5)await Promise.all(rows.slice(i,i+5).map(async (r:any)=>{
    let result="retry";
    try{
     if(!safeEndpoint(r.endpoint))result="gone";
     else {
      const details=webpush.generateRequestDetails({endpoint:r.endpoint,keys:{p256dh:r.p256dh,auth:r.auth_secret}},JSON.stringify({deviceId:r.device_id,key:r.event_key,category:r.category,variant:r.variant}),{TTL:["arrival","request","test"].includes(r.category)?60:300,urgency:["arrival","request"].includes(r.category)?"high":"normal",vapidDetails:{subject:"https://evaldsa.github.io/laukur/",publicKey:c.publicKey,privateKey:c.privateKey}});
      const headers=new Headers(details.headers);headers.delete("content-length");
      const res=await fetch(details.endpoint,{method:"POST",headers,body:details.body,redirect:"error",signal:AbortSignal.timeout(7000)});
      result=res.ok?"sent":[404,410].includes(res.status)?"gone":[400,413].includes(res.status)?"discard":"retry";
      await res.body?.cancel();
     }
    }catch{result="retry"}
    await rpc("laukur_push_result",{p_id:r.delivery_id,p_result:result});
    if(result==="sent")sent++;else failed++;
   }));
   return reply({ok:true,sent,failed});
  }
  const auth=req.headers.get("Authorization")||"";
  if(!auth.startsWith("Bearer "))return reply({error:"unauthorized"},401);
  const {data,error}=await db.auth.getUser(auth.slice(7));
  if(error||!data.user)return reply({error:"unauthorized"},401);
  if(body.action==="config")return reply({publicKey:(await config()).publicKey});
  if(body.action==="test"&&typeof body.deviceId==="string"&&/^[0-9a-f-]{36}$/i.test(body.deviceId))return reply({queued:await rpc("laukur_push_queue_test",{p_uid:data.user.id,p_device:body.deviceId})});
  return reply({error:"action"},400);
 }catch{return reply({error:"notification service unavailable"},503)}
});
