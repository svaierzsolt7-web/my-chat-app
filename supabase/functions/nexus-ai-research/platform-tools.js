// Free Nexus platform modules as read-only, deterministic commands.
// Uses the caller's JWT and existing database RPCs. No model call, no writes,
// and no access to other users' private messages or records.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text=(v,n)=>typeof v==="string"?v.replace(/\s+/g," ").trim().slice(0,n):"";
const count=(v,n)=>Number.isFinite(Number(v))?Math.max(0,Math.min(n,Math.trunc(Number(v)))):0;
const FILTERS=["all","roadmap","open","planned","in_progress","testing","completed","declined","hidden","withdrawn"];
const STATUS={open:"Open",planned:"Planned",in_progress:"In development",testing:"Testing",completed:"Completed",declined:"Declined",hidden:"Hidden by moderation",withdrawn:"Withdrawn"};
const CATEGORY={feature:"Feature request",bug:"Bug report",accessibility:"Accessibility",design:"UI / UX",other:"Other"};
const DEV_STATUS={submitted:"Submitted",approved:"Approved",declined:"Declined",withdrawn:"Withdrawn"};
const DEV_PERMISSIONS={read_channel:"read channel messages",send_message:"send messages",manage_messages:"manage messages",manage_roles:"manage roles",read_members:"read member information"};
const HELP="Nexus modules · free read-only commands\n\nNexus feedback: list [keyword]\nNexus feedback: top [keyword]\nNexus feedback: roadmap [keyword]\nNexus dev: queue\nNexus dev: mine\nNexus community: snapshot\nNexus ai: usage\n\nThese commands use your signed-in account and existing permissions. They make no AI model request, write nothing, and never read other users' private messages.";

export function platformIntent(question){
 const s=String(question||"").trim();
 if(/^nexus\s+modules\s*:\s*(?:help|list)?[.!?]*$/i.test(s))return {kind:"help"};
 const feedback=/^nexus\s+feedback\s*:\s*(list|top|roadmap)(?:\s+(.{1,100}))?[.!?]*$/i.exec(s);
 if(feedback){const what=feedback[1].toLowerCase();return {kind:"feedback",filter:what==="roadmap"?"roadmap":"all",sort:what==="list"?"new":"votes",query:text(feedback[2],100)};}
 const dev=/^nexus\s+dev\s*:\s*(queue|mine)[.!?]*$/i.exec(s);
 if(dev)return {kind:"dev",queue:dev[1].toLowerCase()==="queue"};
 if(/^nexus\s+community\s*:\s*(?:snapshot|summary)[.!?]*$/i.test(s))return {kind:"community"};
 if(/^nexus\s+ai\s*:\s*usage[.!?]*$/i.test(s))return {kind:"usage"};
 return null;
}

async function rpc(name,params,ctx){
 try{
  const r=await ctx.get(ctx.base+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:ctx.anon,Authorization:ctx.authorization,"Content-Type":"application/json"},body:JSON.stringify(params),redirect:"error",signal:ctx.signalFactory()});
  if(!r.ok)return {ok:false,status:r.status};
  const data=await r.json();
  return {ok:true,data};
 }catch{return {ok:false,status:0};}
}

function failed(what,status){
 return {answer:"Nexus modules · The "+what+" service refused the request"+(status?" (HTTP "+status+")":" or could not be reached")+". Nothing was changed.",code:"platform_error",tools:[]};
}

function feedbackAnswer(data,intent){
 if(!data||typeof data!=="object"||!Array.isArray(data.items))return null;
 const rows=[];
 for(const item of data.items){
  if(rows.length>=10)break;
  if(!item||typeof item.id!=="string"||!UUID.test(item.id))continue;
  const status=typeof item.status==="string"&&Object.hasOwn(STATUS,item.status)?item.status:"";
  const title=text(item.title,160);
  if(!status||!title)continue;
  const yes=count(item.yes_count,100000),no=count(item.no_count,100000),net=yes-no;
  const detail=text(item.detail,240),decision=text(item.decision,240),author=text(item.author_name,60)||"Member";
  const date=typeof item.created_at==="string"&&/^\d{4}-\d{2}-\d{2}/.test(item.created_at)?item.created_at.slice(0,10):"";
  rows.push((rows.length+1)+". ["+STATUS[status]+"] "+title+" — "+(CATEGORY[item.category]||"Other")+" · "+(net>=0?"+":"")+net+" votes ("+yes+" yes / "+no+" no)"+(author?" · by "+author:"")+(date?" · "+date:"")+"\n   ID: "+item.id+(detail?"\n   Detail: "+detail:"")+(decision?"\n   Decision: "+decision:""));
 }
 const label=intent.filter==="roadmap"?"development roadmap":intent.sort==="votes"?"all suggestions, highest net votes":"all suggestions, newest first";
 const total=Array.isArray(data.items)?data.items.length:0;
 const head="Nexus feedback · "+label+(intent.query?" · search: "+intent.query:"")+"\n"+(rows.length?"Showing "+rows.length+(total>rows.length?" of "+total+" returned":"")+" suggestions.":"No matching suggestions were returned.");
 const tail=rows.length?"\n\nFree read-only command. Votes guide priorities; they do not guarantee implementation.":"";
 return {answer:head+(rows.length?"\n\n"+rows.join("\n\n"):"")+tail,code:"ok",tools:["Nexus feedback"]};
}

function devAnswer(data,intent){
 if(!data||typeof data!=="object"||!Array.isArray(data.items))return null;
 const rows=[];
 for(const item of data.items){
  if(rows.length>=12)break;
  if(!item||typeof item.id!=="string"||!UUID.test(item.id))continue;
  const title=text(item.title,160),summary=text(item.summary,240);
  const status=typeof item.status==="string"&&Object.hasOwn(DEV_STATUS,item.status)?item.status:"submitted";
  if(!title)continue;
  const permissions=Array.isArray(item.permissions)?[...new Set(item.permissions.filter(p=>typeof p==="string"&&Object.hasOwn(DEV_PERMISSIONS,p)))].slice(0,8).join(", "):"";
  const author=text(item.author_name,60),date=typeof item.created_at==="string"&&/^\d{4}-\d{2}-\d{2}/.test(item.created_at)?item.created_at.slice(0,10):"",decision=text(item.decision,240);
  rows.push((rows.length+1)+". "+title+" — "+DEV_STATUS[status]+" · "+(item.mode==="visual"?"Visual rule":"Source code")+(author?" · by "+author:"")+(date?" · "+date:"")+"\n   ID: "+item.id+(summary?"\n   Summary: "+summary:"")+(permissions?"\n   Requested permissions: "+permissions:"")+(decision?"\n   Decision: "+decision:""));
 }
 const label=intent.queue?"review queue":"your submissions";
 const head="Nexus Developer Studio · "+label+"\n"+(rows.length?"Showing "+rows.length+" submission"+(rows.length===1?"":"s")+".":(intent.queue?"No submissions are waiting for review.":"No submissions found for your account."));
 const tail="\n\nSubmitted source is not executed or shown here. Approval does not install, run or publish a bot.";
 return {answer:head+(rows.length?"\n\n"+rows.join("\n\n"):"")+tail,code:"ok",tools:["Nexus Developer Studio"]};
}

function communityAnswer(data){
 if(!data||typeof data!=="object")return null;
 const xp=Array.isArray(data.xp)?data.xp:[],rsvps=Array.isArray(data.eventRSVPs)?data.eventRSVPs:[],messages=Array.isArray(data.ownTicketMessages)?data.ownTicketMessages:[];
 const events=rsvps.filter(e=>e&&typeof e.title==="string"&&typeof e.starts_at==="string"&&/^\d{4}-\d{2}-\d{2}/.test(e.starts_at)).slice(0,10).map(e=>"• "+text(e.title,120)+" — starts "+e.starts_at.slice(0,16).replace("T"," ")+" UTC"+(e.cancelled?" (cancelled)":""));
 const notes=messages.filter(m=>m&&typeof m.body==="string").slice(0,5).map(m=>"• "+text(m.body,160)+(typeof m.created_at==="string"&&/^\d{4}-\d{2}-\d{2}/.test(m.created_at)?" ("+m.created_at.slice(0,10)+")":""));
 const awards=xp.slice(0,200).filter(r=>UUID.test(r?.server_id)&&Number.isSafeInteger(r?.xp)&&r.xp>=0);
 const total=awards.reduce((sum,r)=>sum+r.xp,0);
 const points=Number.isSafeInteger(total)?String(total):"unavailable";
 const parts=["Nexus community snapshot · your own records only","XP records: "+awards.length,"XP across returned records: "+points,"Event RSVPs: "+rsvps.length+(events.length?"\n"+events.join("\n"):""),"Support messages you wrote: "+messages.length+(notes.length?"\n"+notes.join("\n"):"")];
 return {answer:parts.join("\n")+"\n\nFree read-only command. No message was sent and nothing was changed.",code:"ok",tools:["Nexus community snapshot"]};
}

function usageAnswer(rows,unlimited=false){
 if(!Array.isArray(rows))return null;
 const today=new Date().toISOString().slice(0,10),clean=rows.filter(r=>r&&/^\d{4}-\d{2}-\d{2}$/.test(r.usage_day||"")).map(r=>({day:r.usage_day,attempts:count(r.attempts,unlimited?1000000:45)})).sort((a,b)=>b.day<a.day?-1:1).slice(0,7);
 const used=clean.find(r=>r.day===today)?.attempts||0;
 const lines=clean.map(r=>"• "+r.day+" · "+r.attempts+(unlimited&&r.attempts===45?"+":"")+" reservation"+(r.attempts===1?"":"s"));
 const summary=unlimited?"Nexus AI usage\n"+used+(used===45?"+":"")+" requests today (UTC). No daily limit for the owner account.":"Nexus AI usage\n"+used+" / 45 requests reserved today (UTC). "+(45-used)+" left in the local daily allowance.";
 return {answer:summary+"\n\n"+(unlimited?"The legacy counter records up to 45 attempts a day. Local replies are separate.":"The allowance counts attempted requests, including failed ones.")+" Paid model spending is disabled; only free routes are used. Provider limits may apply first."+(lines.length?"\n\nRecent days:\n"+lines.join("\n"):""),code:"ok",tools:["Nexus AI usage"]};
}

export async function runPlatform(intent,ctx){
 if(intent.kind==="help")return {answer:HELP,code:"ok",tools:["Nexus modules"]};
 if(intent.kind==="feedback"){
  if(!FILTERS.includes(intent.filter))return {answer:HELP,code:"ok",tools:[]};
  const r=await rpc("nx_feedback_list",{p_filter:intent.filter,p_sort:intent.sort,p_query:intent.query||"",p_offset:0},ctx);
  if(!r.ok)return failed("feedback",r.status);
  const out=feedbackAnswer(r.data,intent);
  return out||failed("feedback",0);
 }
 if(intent.kind==="dev"){
  const r=await rpc("nx_dev_list",{p_queue:intent.queue===true,p_offset:0},ctx);
  if(!r.ok)return failed("developer studio",r.status);
  const out=devAnswer(r.data,intent);
  return out||failed("developer studio",0);
 }
 if(intent.kind==="community"){
  const r=await rpc("nx_my_community_snapshot",{},ctx);
  if(!r.ok)return failed("community snapshot",r.status);
  const out=communityAnswer(r.data);
  return out||failed("community snapshot",0);
 }
 if(intent.kind==="usage"){
  try{
   const r=await ctx.get(ctx.base+"/rest/v1/nx_ai_daily_usage?select=usage_day,attempts&order=usage_day.desc&limit=7",{headers:{apikey:ctx.anon,Authorization:ctx.authorization},redirect:"error",signal:ctx.signalFactory()});
   if(!r.ok)return failed("AI usage",r.status);
   const out=usageAnswer(await r.json(),ctx.unlimited===true);
   return out||failed("AI usage",0);
  }catch{return failed("AI usage",0);}
 }
 return {answer:HELP,code:"ok",tools:[]};
}
