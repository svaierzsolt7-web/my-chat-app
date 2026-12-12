// Owner-only experimental research consultation; no paid fallback or stored model outputs.
const OWNER="37181b5b-9893-4fa1-b358-781e10359bda";
const headers={"Access-Control-Allow-Origin":"https://svaierzsolt7-web.github.io","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const authorization=req.headers.get("Authorization")||"";
 if(!authorization.startsWith("Bearer "))return reply({error:"Authentication required"},401);
 try{
  const url=Deno.env.get("SUPABASE_URL")||"", anon=Deno.env.get("SUPABASE_ANON_KEY")||"";
  const auth=await fetch(url+"/auth/v1/user",{headers:{apikey:anon,Authorization:authorization},signal:AbortSignal.timeout(8000)});
  if(!auth.ok)return reply({error:"Authentication required"},401);
  if((await auth.json()).id!==OWNER)return reply({error:"Owner-only pilot"},403);
  const raw=await req.text();
  if(raw.length>3500)return reply({error:"Request too long"},400);
  const input=JSON.parse(raw);
  const question=typeof input.question==="string"?input.question.trim():"";
  if(!question||question.length>1000)return reply({error:"Enter a question of 1–1000 characters"},400);
  const key=Deno.env.get("NEXUS_RESEARCH_OPENROUTER_KEY");
  if(!key)return reply({answers:[],notice:"AI consultation is not configured. Source research and saved sources remain available."});
  const configured=(Deno.env.get("NEXUS_RESEARCH_FREE_MODELS")||"openrouter/free").split(",").map(s=>s.trim());
  const models=[...new Set(configured.filter(s=>s==="openrouter/free"||/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.:-]+:free$/.test(s)))].slice(0,2);
  const answers=await Promise.all(models.map(async model=>{
   try{
    const res=await fetch("https://openrouter.ai/api/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model,max_tokens:400,provider:{data_collection:"deny",max_price:{prompt:0,completion:0}},messages:[{role:"system",content:"You are a research consultant. Give a concise, candid answer, distinguish evidence from inference, identify uncertainty and suggest primary sources by name. Never invent sources. Your answer is an unverified research lead, not established fact."},{role:"user",content:question}]}),signal:AbortSignal.timeout(25000)});
    if(!res.ok){
      const status=res.status;
      const detail=status===404?"No free model currently matches the privacy and account settings.":status===429?"Free usage limit or provider capacity reached.":status===401||status===403?"OpenRouter rejected the API key or account permissions.":status===402?"OpenRouter account cannot access the selected free route.":"Provider request failed.";
      return {model,error:detail+" ("+status+")"};
    }
    const data=await res.json();const answer=data.choices?.[0]?.message?.content;
    return typeof answer==="string"&&answer.trim()?{model:data.model||model,answer:answer.slice(0,6000)}:{model,error:"No answer returned"};
   }catch{return {model,error:"Free provider unavailable"};}
  }));
  return reply({answers,notice:"Consultation only: model responses are unverified, not stored and not used for training. Compare with original evidence."});
 }catch{return reply({error:"Research request failed"},400);}
});