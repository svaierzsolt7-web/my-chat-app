import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const headers={"Access-Control-Allow-Origin":"https://svaierzsolt7-web.github.io","Access-Control-Allow-Headers":"authorization,apikey,content-type,x-client-info","Access-Control-Allow-Methods":"POST,OPTIONS","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
const labels:Record<string,string>={support_reply:"Support has replied to your ticket",report_reviewed:"Your safety report has been reviewed",case_revoked:"A moderation decision has been reversed",appeal_upheld:"Your appeal has been reviewed",platform_suspend:"Your account access has changed",platform_ban:"Your account access has changed",platform_restore:"Your account access has been restored",warning:"An account warning has been issued",violation:"An account action has been recorded"};
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{headers});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const url=Deno.env.get("SUPABASE_URL")!,secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!;
 const token=req.headers.get("Authorization")?.replace(/^Bearer /i,"");if(!token)return reply({error:"Unauthorized"},401);
 const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error}=await auth.auth.getUser(token);
 if(error||user?.id!=="37181b5b-9893-4fa1-b358-781e10359bda")return reply({error:"Forbidden"},403);
 const api=Deno.env.get("RESEND_API_KEY"),from=Deno.env.get("NEXUS_NOTICE_FROM");
 if(!api||!from)return reply({configured:false,sent:0});
 const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:jobs,error:claimError}=await admin.rpc("nx_email_claim");if(claimError)return reply({error:"Queue unavailable"},500);
 let sent=0,failed=0;
 for(const job of jobs||[]){
  let result="retry";
  try{
   const {data,error}=await admin.auth.admin.getUserById(job.user_id);
   if(error)throw new Error("Account lookup failed");
   if(!data.user?.email||!data.user.email_confirmed_at)result="skipped";
   else{
    const title=labels[job.action]||"A Nexus Trust & Safety update is available";
    const text=title+".\n\nSign in to Nexus to view the full decision, reason, support response and review options.\nhttps://svaierzsolt7-web.github.io/my-chat-app/\n\nNexus will never ask for your password or verification code.\nReference: "+job.id;
    const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+api,"Content-Type":"application/json","Idempotency-Key":"nexus-notice-"+job.id},body:JSON.stringify({from,to:[data.user.email],subject:"Nexus | "+title,text}),signal:AbortSignal.timeout(10000)});
    if(response.ok){result="sent";sent++;}else failed++;
   }
  }catch{failed++;}
  await admin.rpc("nx_email_finish",{p_case:job.id,p_lease:job.lease,p_result:result});
 }
 return reply({configured:true,sent,failed});
});