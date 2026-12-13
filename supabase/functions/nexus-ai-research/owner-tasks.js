// Explicit owner-scoped personal tasks; no autonomous jobs, external model calls or execution.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const help="Nexus tasks · commands\nNexus tasks: list\nNexus tasks: add Buy groceries | due 2026-12-20\nNexus tasks: done <task ID>\nNexus tasks: reopen <task ID>\nNexus tasks: delete <task ID> confirm\nDue dates are optional. Tasks are records, not scheduled notifications.";
export function taskIntent(question){
 const m=/^nexus tasks(?:\s*:\s*(.*))?$/i.exec(question.trim());if(!m)return null;
 const s=(m[1]||"list").trim();if(/^list$/i.test(s))return {kind:"list"};if(/^help$/i.test(s))return {kind:"help"};
 const add=/^add\s+(.+)$/i.exec(s);if(add){const due=/^(.*?)\s+\|\s+due\s+(\d{4}-\d{2}-\d{2})$/i.exec(add[1]);const title=(due?due[1]:add[1]).trim(),date=due?.[2]||null;if(!title||title.length>240||/\s\|\s*due\b/i.test(title)||date&&!validDate(date))return {kind:"help"};return {kind:"add",title,date};}
 const change=/^(done|reopen|delete)\s+([0-9a-f-]+)(?:\s+(confirm))?$/i.exec(s);
 if(change&&uuid.test(change[2])){const kind=change[1].toLowerCase();if(kind==="delete"&&!change[3])return {kind:"confirm",id:change[2]};if(kind!=="delete"&&change[3])return {kind:"help"};return {kind,id:change[2]};}
 return {kind:"help"};
}

export function validDate(s){try{return /^\d{4}-\d{2}-\d{2}$/.test(s)&&Number(s.slice(0,4))>=2000&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;}catch{return false;}}

export function taskPrivate(s){return typeof s==="string"&&/\bnexus tasks\s*(?:[:·]|$)/i.test(s.trim());}

export async function runTasks(intent,{base,owner,authorization,anon,get=fetch,hasCredential=()=>false,signalFactory=()=>AbortSignal.timeout(4500)}){
 const out=(answer,code="ok")=>({answer:"Nexus tasks · "+answer,code});
 if(!uuid.test(owner))return out("Account could not be verified.","task_error");
 if(intent.kind==="help")return {answer:help,code:"ok"};
 if(intent.kind==="confirm")return out("Send Nexus tasks: delete "+intent.id+" confirm to delete this task. Nothing was deleted.");
 const endpoint=base+"/rest/v1/nx_ai_tasks", select="select=id,title,due_date,completed";
 let query=select+"&owner_id=eq."+owner,method="GET",body;
 const headers={apikey:anon,Authorization:authorization,"Content-Type":"application/json",Prefer:"return=representation"};
 if(intent.kind==="list")query+="&order=completed.asc,created_at.desc&limit=21";
 else if(intent.kind==="add"){if(typeof intent.title!=="string"||!intent.title.trim()||intent.title.length>240||hasCredential(intent.title)||intent.date&&!validDate(intent.date))return out("Use a non-sensitive title up to 240 characters and a valid date.","task_error");method="POST";query=select;body=JSON.stringify({owner_id:owner,title:intent.title,due_date:intent.date,completed:false});}
 else if(["done","reopen","delete"].includes(intent.kind)&&uuid.test(intent.id)){query+="&id=eq."+intent.id;method=intent.kind==="delete"?"DELETE":"PATCH";if(method==="PATCH")body=JSON.stringify({completed:intent.kind==="done"});}
 else return {answer:help,code:"ok"};
 try{
 const r=await get(endpoint+"?"+query,{method,headers,...(body?{body}:{}),signal:signalFactory(),redirect:"error"});
 if(!r.ok)return out("The task database did not confirm the operation.","task_error");
 const rows=await r.json();if(!Array.isArray(rows))return out("Unexpected database response. Nothing was confirmed.","task_error");
 if(intent.kind==="list"){if(!rows.length)return out("No tasks saved.");const lines=rows.slice(0,20).filter(x=>uuid.test(x?.id)&&typeof x.title==="string").map(x=>(x.completed?"Done":"Open")+" — "+x.title.slice(0,240)+(x.due_date&&validDate(x.due_date)?" · due "+x.due_date:"")+"\nID: "+x.id);if(!lines.length)return out("No valid task records were returned.","task_error");return out("your tasks\n\n"+lines.join("\n\n")+(rows.length>20?"\n\nShowing the first 20 tasks.":"")+"\n\nDue dates do not send notifications.");}
 if(rows.length!==1||!uuid.test(rows[0]?.id))return out("No single matching task was confirmed.","task_error");
 return out((intent.kind==="add"?"Saved":intent.kind==="done"?"Completed":intent.kind==="reopen"?"Reopened":"Deleted")+" task. ID: "+rows[0].id);
 }catch{return out("The task database could not be reached. The operation was not confirmed.","task_error");}
}
