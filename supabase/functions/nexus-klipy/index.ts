// Optional provider search. Deploy only after quota migration and attribution review.
const origin='https://svaierzsolt7-web.github.io';
const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
const json=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
function nxKlipyMediaUrl(value: unknown){return typeof value==='string'&&value.length<=1000&&/^https:\/\/static[12]?\.klipy\.com\/[A-Za-z0-9_/-]+\.(gif|webp|jpg|png)$/i.test(value)?value:null;}
function nxKlipyItems(payload: any){const rows=payload?.data?.data;if(payload?.result!==true||!Array.isArray(rows))return null;return rows.slice(0,24).flatMap((x: any)=>{const file=x?.file;const url=nxKlipyMediaUrl(file?.hd?.gif?.url)||nxKlipyMediaUrl(file?.md?.gif?.url)||nxKlipyMediaUrl(file?.sm?.gif?.url)||nxKlipyMediaUrl(file?.gif?.url)||nxKlipyMediaUrl(file?.hd?.webp?.url);const preview=nxKlipyMediaUrl(file?.sm?.webp?.url)||nxKlipyMediaUrl(file?.sm?.gif?.url)||nxKlipyMediaUrl(file?.md?.gif?.url)||url;return url&&preview&&typeof x.slug==='string'&&/^[\w-]{1,180}$/.test(x.slug)?[{slug:x.slug,title:String(x.title||'GIF or sticker').slice(0,160),url,preview,attribution:typeof x.username==='string'?x.username.slice(0,100):''}]:[];});}
async function readBounded(response: Request|Response,max:number){const reader=response.body?.getReader();if(!reader)throw Error('Empty response');const decoder=new TextDecoder();let n=0,out='';try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>max){await reader.cancel();throw Error('Response too large');}out+=decoder.decode(value,{stream:true});}return out+decoder.decode();}finally{reader.releaseLock();}}
async function pseudo(uid:string,salt:string){const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(salt),{name:'HMAC',hash:'SHA-256'},false,['sign']);const bytes=new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(uid)));return Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');}
Deno.serve(async req=>{
 if(req.headers.get('origin')!==origin)return json({error:'Origin not allowed'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return json({error:'POST required'},405);
 const authorization=req.headers.get('authorization')||'';if(!/^Bearer [^\s]{20,4096}$/.test(authorization))return json({error:'Sign in first'},401);
 const appKey=Deno.env.get('KLIPY_APP_KEY'),salt=Deno.env.get('KLIPY_CUSTOMER_SALT'),base=Deno.env.get('SUPABASE_URL'),anon=Deno.env.get('SUPABASE_ANON_KEY');
 if(Deno.env.get('KLIPY_ENABLED')!=='true'||!appKey||!salt||salt.length<32||!base||!anon)return json({error:'Provider not configured'},503);
 let input;try{input=JSON.parse(await readBounded(req,2048));}catch{return json({error:'Invalid request'},400);}
 const kind=input?.kind,q=input?.q;if(!['gifs','stickers'].includes(kind)||typeof q!=='string'||q.length>100)return json({error:'Invalid search'},400);
 try{
 const gate=await fetch(base+'/rest/v1/rpc/nx_klipy_quota',{method:'POST',headers:{Authorization:authorization,apikey:anon,'Content-Type':'application/json'},body:'{}',redirect:'error',signal:AbortSignal.timeout(8000)});
 if(!gate.ok)return json({error:'Account or quota verification failed'},gate.status===401?401:gate.status===403?403:429);
 const uid=await gate.json();if(typeof uid!=='string'||!/^[a-f0-9-]{36}$/i.test(uid))return json({error:'Search quota reached'},429);
 const params=new URLSearchParams({page:'1',per_page:'16',customer_id:await pseudo(uid,salt),locale:'uk',content_filter:'high',format_filter:'gif,webp'});if(q.trim())params.set('q',q.trim());
 const url='https://api.klipy.com/api/v1/'+encodeURIComponent(appKey)+'/'+kind+'/'+(q.trim()?'search':'trending')+'?'+params;
 const response=await fetch(url,{headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(12000)});
 if(response.status===429)return json({error:'Provider rate limit'},429);if(!response.ok)return json({error:'Provider unavailable'},502);
 const items=nxKlipyItems(JSON.parse(await readBounded(response,524288)));return items?json({items}):json({error:'Unexpected provider response'},502);
 }catch{return json({error:'Media search unavailable'},502);}
});
