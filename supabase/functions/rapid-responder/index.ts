// Nexus — read-only Discord template lookup. Deploy as nexus-discord-import.
// No bot token, service-role key or Discord account credentials are needed.
const ORIGIN = 'https://svaierzsolt7-web.github.io';
const MAX_BODY = 512 * 1024;
const cors = {'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
const json = (value, status=200) => new Response(JSON.stringify(value),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
const reservedRoles = new Set(['owner','admin','administrator','member','ceo','founder','nexus ceo','nexus founder','nexus staff','nexus moderator','platform admin','platform owner','@everyone','@here']);
const chars = (s, n) => Array.from(s).slice(0,n).join('');
const clean = (s,n) => typeof s==='string' ? chars(s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim(),n).trim() : '';
function codeFrom(input) {
  if(typeof input!=='string'||input.length>300) throw Error('Enter a Discord server template link or code.');
    let s=input.trim();
      if(!/^[A-Za-z0-9_-]{2,64}$/.test(s)) {
          let url; try { url=new URL(s); } catch { throw Error('Invalid template link.'); }
              const host=url.hostname.toLowerCase();
                  if(url.protocol!=='https:'||url.username||url.password||url.port) throw Error('Use an official HTTPS Discord template link.');
                      const match=host==='discord.new'?url.pathname.match(/^\/([A-Za-z0-9_-]{2,64})\/?$/):['discord.com','www.discord.com'].includes(host)?url.pathname.match(/^\/template\/([A-Za-z0-9_-]{2,64})\/?$/):null;
                          if(!match) throw Error('Use a Discord server template, not a server invitation.');
                              s=match[1];
                                }
                                  return s;
                                  }
                                  function uniqueName(raw,max,used,fallback) {
                                    let base=clean(raw,max)||fallback, name=base, i=2;
                                      while(used.has(name.toLowerCase())) { const suffix='-'+i++;name=chars(base,max-suffix.length).trim()+suffix; }
                                        used.add(name.toLowerCase());return name;
                                        }
                                        function normalizeTemplate(t) {
                                          const g=t?.serialized_source_guild;
                                            if(!g||typeof g!=='object'||!Array.isArray(g.channels)||!Array.isArray(g.roles)||g.channels.length>500||g.roles.length>300) throw Error('Template structure is invalid or exceeds the import limit.');
                                              let name=clean(g.name,60);if(Array.from(name).length<2)name='Imported server';
                                                const plan={name,description:clean(g.description,300),roles:[],channels:[]};
                                                  const skipped=[], warnings=[];
                                                    const roleNames=new Set(reservedRoles), chanNames=new Set(['general','voice-lounge']), cats=new Map(), catNames=new Set(['archived','imported text','imported voice','text channels','voice channels']);
                                                      const byPos=(a,b)=>(Number.isFinite(a?.position)?a.position:0)-(Number.isFinite(b?.position)?b.position:0);
                                                        const roles=[...g.roles].sort(byPos), channels=[...g.channels].sort(byPos);
                                                          for(const r of roles){
                                                              if(!r||typeof r!=='object')continue;
                                                                  const raw=clean(r.name,32);
                                                                      if(raw.toLowerCase()==='@everyone'||r.managed===true||String(r.id)==='0'){skipped.push(`Role: ${raw||'default role'} (default or managed)`);continue;}
                                                                          if(plan.roles.length>=50){skipped.push(`Role: ${raw||'unnamed'} (50-role limit)`);continue;}
                                                                              const rn=uniqueName(reservedRoles.has(raw.toLowerCase())||Array.from(raw).length<2?'Imported '+raw:raw,32,roleNames,'Imported role');
                                                                                  const color=Number.isInteger(r.color)&&r.color>=0&&r.color<=16777215?'#'+r.color.toString(16).padStart(6,'0'):'#a5aab8';
                                                                                      plan.roles.push({name:rn,color,source:raw||'Unnamed role'});
                                                                                        }
                                                                                          for(const c of channels){if(c?.type===4){const cn=uniqueName(c.name,60,catNames,'Imported category');cats.set(String(c.id),{name:cn,position:Number.isFinite(c.position)?c.position:0,order:cats.size,nsfw:c.nsfw===true,used:false});}}
                                                                                            let topics=0, overwrites=0;
                                                                                              // Group by category order, then by channel position. The database uses category strings.
                                                                                                channels.sort((a,b)=>(cats.get(String(a?.parent_id))?.order??-1)-(cats.get(String(b?.parent_id))?.order??-1)||byPos(a,b));
                                                                                                  for(const c of channels){
                                                                                                      if(!c||typeof c!=='object'||c.type===4)continue;
                                                                                                          const raw=clean(c.name,60)||'unnamed';
                                                                                                              if(c.type!==0&&c.type!==2){skipped.push(`Channel: ${raw} (unsupported type ${Number.isInteger(c.type)?c.type:'unknown'})`);continue;}
                                                                                                                  if(c.nsfw===true||cats.get(String(c.parent_id))?.nsfw){skipped.push(`Channel: ${raw} (age restriction not supported)`);continue;}
                                                                                                                      if(plan.channels.length>=100){skipped.push(`Channel: ${raw} (100-channel limit)`);continue;}
                                                                                                                          const kind=c.type===2?'voice':'text', cat=cats.get(String(c.parent_id)); if(cat)cat.used=true;
                                                                                                                              const cn=uniqueName(['general','voice-lounge'].includes(raw.toLowerCase())?'imported-'+raw:raw,60,chanNames,'imported-channel');
                                                                                                                                  const hadOverwrites=Array.isArray(c.permission_overwrites)&&c.permission_overwrites.length>0;
                                                                                                                                      if(hadOverwrites)overwrites++;
                                                                                                                                          if(typeof c.topic==='string'&&c.topic.trim())topics++;
                                                                                                                                              plan.channels.push({name:cn,source:raw,kind,category:cat?.name||(kind==='voice'?'Imported voice':'Imported text'),hadOverwrites});
                                                                                                                                                }
                                                                                                                                                  for(const cat of cats.values())if(!cat.used)skipped.push(`Category: ${cat.name} (empty or no supported channels)`);
                                                                                                                                                    warnings.push('All imported channels are restricted to Nexus owners and built-in administrators until reviewed. No Discord permission grants or role assignments are copied.');
                                                                                                                                                      warnings.push('Nexus creates its own empty general and voice-lounge channels. Imported channels with those names are renamed. The server remains private.');
                                                                                                                                                        warnings.push('Role hierarchy, server settings, channel topics, permission bitmasks, members, messages, bots and webhooks are not transferred.');
                                                                                                                                                          if(topics)warnings.push(`${topics} imported channel(s) have topics that Nexus cannot store yet.`);
                                                                                                                                                            if(overwrites)warnings.push(`${overwrites} imported channel(s) have explicit permission overwrites; these are not reproduced.`);
                                                                                                                                                              if(t.is_dirty===true)warnings.push('Discord reports that the template is out of sync. Ask its owner to sync it if you need the latest structure.');
                                                                                                                                                                return {plan,warnings,skipped,updatedAt:typeof t.updated_at==='string'?clean(t.updated_at,40):null,categories:[...new Set(plan.channels.map(c=>c.category))].length};
                                                                                                                                                                }
                                                                                                                                                                async function limitedText(response,limit){
                                                                                                                                                                  if(!response.body)throw Error('Empty response.');const r=response.body.getReader();let size=0;const chunks=[];try{while(true){const {done,value}=await r.read();if(done)break;size+=value.byteLength;if(size>limit){await r.cancel();throw Error('Response exceeds size limit.');}chunks.push(value);}}finally{r.releaseLock();}
                                                                                                                                                                    const buf=new Uint8Array(size);let offset=0;for(const c of chunks){buf.set(c,offset);offset+=c.byteLength;}return new TextDecoder().decode(buf);
                                                                                                                                                                    }
                                                                                                                                                                    async function handle(req,env,fetcher=fetch){
                                                                                                                                                                      if(req.headers.get('origin')!==ORIGIN) return json({error:'Origin not allowed.'},403);
                                                                                                                                                                        if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
                                                                                                                                                                          if(req.method!=='POST')return json({error:'POST required.'},405);
                                                                                                                                                                            const authorization=req.headers.get('authorization')||'';
                                                                                                                                                                              if(!/^Bearer [^\s]{20,4096}$/.test(authorization))return json({error:'Sign in to Nexus first.'},401);
                                                                                                                                                                                const base=env('SUPABASE_URL'), key=env('SUPABASE_ANON_KEY');
                                                                                                                                                                                  if(!base||!key)return json({error:'Import service configuration is missing.'},503);
                                                                                                                                                                                    let code;try{const body=JSON.parse(await limitedText(req,2048));code=codeFrom(body?.template);}catch(e){return json({error:e instanceof SyntaxError?'Invalid request.':e.message},400);}
                                                                                                                                                                                      const headers={Authorization:authorization,apikey:key,'Content-Type':'application/json'};
                                                                                                                                                                                        try{
                                                                                                                                                                                            // PostgREST validates the user JWT; the RPC checks account status and quota.
                                                                                                                                                                                                const gate=await fetcher(`${base}/rest/v1/rpc/nx_import_begin`,{method:'POST',headers,body:'{}',redirect:'error',signal:AbortSignal.timeout(8000)});
                                                                                                                                                                                                    if(!gate.ok){if(gate.status===401||gate.status===403)return json({error:'Sign in with an active Nexus account and complete any MFA challenge.'},403);let detail='';try{const j=JSON.parse(await limitedText(gate,8192));detail=String(j.message||'');}catch{}if(/preview limit reached/i.test(detail))return json({error:'Preview limit reached. Try again later.'},429);return json({error:'Import database unavailable. Please contact Nexus support.'},503);}
                                                                                                                                                                                                        const attempt=await gate.json();if(typeof attempt!=='string'||!(/^[0-9a-f-]{36}$/i.test(attempt)))throw Error('Invalid preview ticket.');
                                                                                                                                                                                                            const response=await fetcher(`https://discord.com/api/v10/guilds/templates/${encodeURIComponent(code)}`,{method:'GET',headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(12000)});
                                                                                                                                                                                                                if(response.status===404)return json({error:'Discord template not found. Check the link and ask its owner to recreate it if needed.'},404);
                                                                                                                                                                                                                    if(response.status===429)return json({error:'Discord rate limit reached. Try again later.'},429);
                                                                                                                                                                                                                        if(!response.ok)return json({error:'Discord could not return this template.'},502);
                                                                                                                                                                                                                            const snapshot=JSON.parse(await limitedText(response,MAX_BODY));
                                                                                                                                                                                                                                const normalized=normalizeTemplate(snapshot);
                                                                                                                                                                                                                                    return json({attempt,...normalized});
                                                                                                                                                                                                                                      }catch{return json({error:'Template lookup failed or the template exceeds supported limits. Please try again.'},502);}
                                                                                                                                                                                                                                      }
                                                                                                                                                                                                                                      if(typeof Deno!=='undefined')Deno.serve(req=>handle(req,key=>Deno.env.get(key)));
                                                                                                                                                                                                                                      export {codeFrom,normalizeTemplate,handle};
                                                                                                                                                                                                                                      