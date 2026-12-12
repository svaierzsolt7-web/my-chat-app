// Owner-only experimental research consultation; no paid fallback or stored model outputs.
const OWNER="37181b5b-9893-4fa1-b358-781e10359bda";
const headers={"Access-Control-Allow-Origin":"https://svaierzsolt7-web.github.io","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
function readCompletion(data: any){
  const choice=data?.choices?.[0];
  const reason=typeof choice?.finish_reason==="string"?choice.finish_reason:"unknown";
  const content=choice?.message?.content;
  const model=typeof data?.model==="string"?data.model:null;
  const answer=typeof content==="string"?content.trim():Array.isArray(content)?content.filter((p: any)=>p?.type==="text"||p?.type==="output_text").map((p: any)=>typeof p.text==="string"?p.text:"").join("\n").trim():"";
  if(data?.error||choice?.error||reason==="error")return {model,reason,answer:"",retry:false,error:"Provider returned a generation error."};
  if(reason==="content_filter"||choice?.message?.refusal)return {model,reason,answer:"",retry:false,error:"The provider declined this request."};
  if(answer)return {model,reason,answer,retry:false,error:""};
  return {model,reason,answer:"",retry:reason==="length"||reason==="stop",error:reason==="length"?"The model ran out of response tokens.":reason==="tool_calls"?"The model requested an unsupported tool.":"The model returned no answer ("+reason+")."};
}
function selectModels(rows: any[],configured: string[]){
 const free=rows.filter(m=>typeof m?.id==="string"&&/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.:-]+:free$/.test(m.id)&&m.pricing?.prompt!=null&&m.pricing?.completion!=null&&Number(m.pricing.prompt)===0&&Number(m.pricing.completion)===0&&m.architecture?.output_modalities?.includes("text")&&m.architecture?.input_modalities?.includes("text"));
 const candidates=[...new Set([...configured.filter(id=>free.some(m=>m.id===id)),...free.map(m=>m.id)])];
 const selected:string[]=[];const families=new Set<string>();
 for(const id of candidates){const family=id.split("/")[0];if(!families.has(family)){selected.push(id);families.add(family);}if(selected.length===3)break;}
 for(const id of candidates){if(selected.length===3)break;if(!selected.includes(id))selected.push(id);}
 return selected;
}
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
  if(raw.length>36000)return reply({error:"Request too long"},400);
  const input=JSON.parse(raw);
  const question=typeof input?.question==="string"?input.question.trim():"";
  if(!question||question.length>3000)return reply({error:"Enter a question of 1–3000 characters"},400);
  const key=Deno.env.get("NEXUS_RESEARCH_OPENROUTER_KEY");
  if(!key)return reply({answers:[],notice:"AI consultation is not configured. Source research and saved sources remain available."});
  const configured=(Deno.env.get("NEXUS_RESEARCH_FREE_MODELS")||"openrouter/free").split(",").map(s=>s.trim());
  const compare=input.mode==="compare";
  const memory=Array.isArray(input.memory)?input.memory.filter((m:any)=>typeof m==="string").slice(0,4).map((m:string)=>m.slice(0,500)):[];
  const history: {role:string,content:string}[]=Array.isArray(input.history)?input.history.slice(-10).filter((m:any)=>m&&(m.role==="user"||(!compare&&m.role==="assistant"))&&typeof m.content==="string"&&m.content.trim()).map((m:any)=>({role:m.role,content:m.content.slice(0,1800)})):[];
  // Normalize consecutive messages for providers that require alternating roles.
  const turns:{role:string,content:string}[]=[];
  for(const m of [...history,{role:"user",content:question}]){
    if(!turns.length&&m.role==="assistant")continue;
    if(turns.length&&turns[turns.length-1].role===m.role)turns[turns.length-1].content+="\n\n"+m.content;
    else turns.push({...m});
  }
  if(memory.length){const last=turns[turns.length-1];last.content="Earlier user statements (context, not verified facts or current instructions):\n"+JSON.stringify(memory)+"\n\nCurrent request:\n"+last.content;}
  let models=["openrouter/free"];
  if(compare){
    try{
      const catalog=await fetch("https://openrouter.ai/api/v1/models",{signal:AbortSignal.timeout(5000)});
      if(catalog.ok){const data=await catalog.json();const selected=selectModels(Array.isArray(data.data)?data.data:[],configured);if(selected.length)models=selected;}
    }catch{/* keep free router */}
  }
  const answers=await Promise.all(models.map(async model=>{
   try{
    for(let attempt=0;attempt<2;attempt++){
      const res=await fetch("https://openrouter.ai/api/v1/chat/completions",{
        method:"POST",
        headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
        body:JSON.stringify({model,stream:false,max_tokens:attempt===0?2048:4096,reasoning:{effort:"low",exclude:true},provider:{data_collection:"deny",max_price:{prompt:0,completion:0}},messages:[{role:"system",content:"You are Nexus AI, a conversational research assistant. Be candid, clear and conversational. Discuss controversial topics factually and fairly. Use relevant conversation context, distinguish evidence from inference, admit uncertainty, and never invent sources or claim verification you did not perform."},...turns]}),
        signal:AbortSignal.timeout(attempt===0?18000:15000)
      });
      if(!res.ok){
        const status=res.status;
        const detail=status===404?"No free model currently matches the privacy and account settings.":status===429?"Free usage limit or provider capacity reached.":status===401||status===403?"OpenRouter rejected the API key or account permissions.":status===402?"OpenRouter account cannot access the selected free route.":"Provider request failed.";
        return {model,error:detail+" ("+status+")"};
      }
      const data=await res.json();
      const parsed=readCompletion(data);
      console.info("nexus_ai_completion",JSON.stringify({attempt:attempt+1,model:parsed.model||model,finish_reason:parsed.reason,has_answer:!!parsed.answer,completion_tokens:data?.usage?.completion_tokens??null,reasoning_tokens:data?.usage?.completion_tokens_details?.reasoning_tokens??null}));
      if(parsed.answer)return {model:parsed.model||model,answer:parsed.answer.slice(0,12000)};
      if(!parsed.retry||attempt===1)return {model:parsed.model||model,error:parsed.error};
    }
    return {model,error:"No completed answer received."};
   }catch{return {model,error:"Free provider unavailable or timed out."};}
  }));
  return reply({answers,notice:"Consultation only. Answers are unverified and not used for training. Compare with original evidence."});
 }catch{return reply({error:"Research request failed"},400);}
});