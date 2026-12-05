// The deployed Supabase slug is rapid-responder; its display name is nexus-discord-import.
const NX_DISCORD_IMPORT_ENDPOINT = 'rapid-responder';
function nxDiscordTemplateCode(raw) {
    const value=String(raw||'').trim();
    if (/^[A-Za-z0-9_-]{2,64}$/.test(value)) return value;
    let url; try { url=new URL(value); } catch { throw Error('Enter a valid Discord server template link or code.'); }
    if(url.protocol!=='https:'||url.username||url.password||url.port) throw Error('Use an official HTTPS Discord template link.');
    const match=url.hostname==='discord.new'?url.pathname.match(/^\/([A-Za-z0-9_-]{2,64})\/?$/):['discord.com','www.discord.com'].includes(url.hostname)?url.pathname.match(/^\/template\/([A-Za-z0-9_-]{2,64})\/?$/):null;
    if(!match) throw Error('Use a server template from Discord Server Settings, not a normal invite.');
    return match[1];
}
async function nxDiscordImportError(error) {
    const response=error?.context;
    const status=Number(response?.status)||0;
    let payload; try { payload=await response?.json(); } catch {}
    const detail=typeof payload?.error==='string'?payload.error.slice(0,300):typeof payload?.message==='string'?payload.message.slice(0,300):'';
    if(status===401) return 'HTTP 401: Authentication rejected. Sign out and back in. If it persists, check the Edge Function JWT configuration.';
    if(status===404) {
        if(/function.*not found/i.test(detail)) return 'HTTP 404: Supabase could not find rapid-responder. Check the deployed function slug.';
        if(/template/i.test(detail)) return 'HTTP 404: '+detail;
        return 'HTTP 404: Import endpoint or template not found. Check the template link and the deployed rapid-responder function.';
    }
    if(status===403) return 'HTTP 403: '+(detail||'Access denied. Check account permissions and function configuration.');
    if(status===429) return detail||'Preview limit reached. Try again later.';
    if(status===503) return detail||'Import service temporarily unavailable. Please try again later.';
    if(status) return 'HTTP '+status+': '+(detail||'Import service failed. Check the Supabase function logs.');
    return 'Cannot reach the import service (rapid-responder). Check internet, function deployment and CORS settings in Supabase.';
}

function nxValidateDiscordPreview(data) {
    if (typeof data?.error === 'string') throw Error(data.error.slice(0, 300));
    const plan = data?.plan;
    const within=(v,min,max)=>typeof v==='string'&&Array.from(v.trim()).length>=min&&Array.from(v).length<=max;
    const validChannels = Array.isArray(plan?.channels) && plan.channels.length<=100 && plan.channels.every(channel =>
        within(channel?.name,1,60) && within(channel?.category,1,60) && ['text','voice'].includes(channel.kind) && !['general','voice-lounge'].includes(channel.name.trim().toLowerCase())) &&
        new Set(plan.channels.map(c=>c.name.trim().toLowerCase())).size===plan.channels.length;
    const validRoles = Array.isArray(plan?.roles) && plan.roles.length<=50 && plan.roles.every(role =>
        within(role?.name,2,32) && typeof role.color==='string' && /^#[0-9a-f]{6}$/i.test(role.color)) &&
        new Set(plan.roles.map(r=>r.name.trim().toLowerCase())).size===plan.roles.length;
    if (typeof data?.attempt!=='string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.attempt) ||
        !within(plan?.name,2,60) || !within(plan?.description??'',0,300) || !validChannels || !validRoles ||
        (data.warnings != null && !Array.isArray(data.warnings)) ||
        (data.skipped != null && !Array.isArray(data.skipped))) {
        throw Error('The rapid-responder function responded, but it did not return a Discord import preview. Check that the deployed function contains the template importer.');
    }
}

// Template import UI. All writes are made atomically by the authenticated database RPC.
function nxOpenDiscordImport() {
    const d=modal('Import a Discord server');
    const account=user?.id, generation=epoch;
    const sameSession=()=>!!account&&user?.id===account&&epoch===generation;
    const active=()=>sameSession()&&$('dialog').open&&shell.isConnected&&d.contains(shell);
    const shell=el('section','nx-import-shell');d.append(shell);
    shell.append(el('p','settings-note','Bring over the structure of a Discord server you are authorized to use. Your original Discord server will not be changed.'));
    const steps=el('div','nx-import-steps');for(const [i,label] of ['Template','Review','Create'].entries()){const node=el('span',i===0?'active':'',`${i+1}. ${label}`);steps.append(node);}shell.append(steps);
    const label=el('label','','Discord template link or code');const input=el('input');input.id='nxDiscordTemplateInput';label.htmlFor=input.id;input.maxLength=300;input.placeholder='https://discord.new/…';input.autocomplete='off';input.spellcheck=false;shell.append(label,input);
    shell.append(el('p','settings-note','In Discord on desktop or browser, open Server Settings → Server Template. Generate or sync the template, then copy its link. Normal discord.gg invitations are not templates.'));
    const confirm=check(shell,'I have permission to use this server template.',false);
    const status=el('p','nx-import-status');status.setAttribute('role','status');shell.append(status);
    const review=el('section','nx-import-review');shell.append(review);
    const lookup=btn('Preview template',async()=>{
        if(!active()||!confirm.checked||!input.value.trim()||lookup.disabled)return;
        let code; try { code=nxDiscordTemplateCode(input.value); } catch(e) { dialogError(e); return; }
        lookup.disabled=true;input.disabled=true;confirm.disabled=true;back.disabled=true;review.replaceChildren();steps.children[0].classList.add('active');steps.children[1].classList.remove('active');steps.children[2].classList.remove('active');status.textContent='Retrieving the template…';dialogError('');
        try{
            const result=await db.functions.invoke(NX_DISCORD_IMPORT_ENDPOINT,{body:{template:code}});
            if(!active())return;
            if(result.error) throw Error(await nxDiscordImportError(result.error));
            if(!active())return;
            nxValidateDiscordPreview(result.data);
            nxRenderDiscordReview(review,result.data,active,sameSession,steps,locked=>{lookup.disabled=locked;input.disabled=locked;confirm.disabled=locked;back.disabled=locked;});
            status.textContent='Template loaded. Review the import below.';
            steps.children[0].classList.remove('active');steps.children[1].classList.add('active');
        }catch(e){if(active()){review.replaceChildren();status.textContent='';dialogError(e);}}
        finally{if(active()){input.disabled=false;confirm.disabled=false;back.disabled=false;enable();}}
    },'primary');nxIconButton(lookup,'search','Preview template');lookup.disabled=true;
    const enable=()=>{lookup.disabled=!confirm.checked||!input.value.trim();};
    const reset=()=>{review.replaceChildren();dialogError('');status.textContent='';steps.children[0].classList.add('active');steps.children[1].classList.remove('active');steps.children[2].classList.remove('active');enable();};
    input.addEventListener('input',reset);confirm.addEventListener('change',reset);
    shell.insertBefore(lookup,status);
    const back=btn('Back to create server',openCreate,'ghost');nxIconButton(back,'back','Back to create server');shell.append(back);
}
function nxRenderDiscordReview(parent,data,active,sameSession,steps,lockPreview){
    const plan=data.plan;
    const name=field(parent,'New Nexus server name',plan.name,60);
    const descLabel=el('label','','Server description');const desc=el('textarea');desc.id='nxImportDescription';descLabel.htmlFor=desc.id;desc.maxLength=300;desc.value=plan.description||'';parent.append(descLabel,desc);
    const counts=el('div','nx-import-counts');
    for(const [label,value] of [['Categories',data.categories||0],['Text',plan.channels.filter(c=>c.kind==='text').length],['Voice',plan.channels.filter(c=>c.kind==='voice').length],['Roles',plan.roles.length]]){const box=el('div','nx-import-count');box.append(el('strong','',String(value)),el('span','',label));counts.append(box);}parent.append(counts);
    if(data.updatedAt){const t=new Date(data.updatedAt);if(!Number.isNaN(+t))parent.append(el('p','settings-note','Template last updated: '+t.toLocaleString()));}
    const warn=el('section','nx-import-warning');warn.append(el('h3','','Private import — review required'),el('p','','This preview is valid for 15 minutes. You can safely retry the same import if the connection fails.'));
    for(const message of data.warnings||[])warn.append(el('p','',message));parent.append(warn);
    const csection=el('details','nx-import-details');csection.open=true;csection.append(el('summary','','Channels to import (in category order)'));
    const selectedChannels=[];let last=null;
    for(const ch of plan.channels){if(ch.category!==last){csection.append(el('h4','',ch.category));last=ch.category;}
        const row=el('label','nx-import-row'), tick=el('input');tick.type='checkbox';tick.checked=true;tick.setAttribute('aria-label','Import channel '+ch.name);
        const text=el('span','nx-import-row-name');text.append(el('strong','',ch.name),el('small','',`${ch.kind==='voice'?'Voice':'Text'} · Staff only${ch.source!==ch.name?' · Renamed from '+ch.source:''}${ch.hadOverwrites?' · Permission review':''}`));
        row.append(tick,nxUiIcon(ch.kind==='voice'?'headphones':'hash'),text);csection.append(row);selectedChannels.push({tick,ch});}
    if(!selectedChannels.length)csection.append(el('p','settings-note','No supported channels. Nexus will create its own empty default channels.'));
    const rsection=el('details','nx-import-details');rsection.append(el('summary','','Roles to import (cosmetic)'));const selectedRoles=[];
    for(const role of plan.roles){const row=el('label','nx-import-row'),tick=el('input');tick.type='checkbox';tick.checked=true;tick.setAttribute('aria-label','Import role '+role.name);const dot=el('span','nx-import-role-dot');if(/^#[0-9a-f]{6}$/i.test(role.color))dot.style.backgroundColor=role.color;const text=el('span','nx-import-row-name');text.append(el('strong','',role.name),el('small','',role.source!==role.name?'Renamed from '+role.source:'No administrative permissions'));row.append(tick,dot,text);rsection.append(row);selectedRoles.push({tick,role});}
    if(!selectedRoles.length)rsection.append(el('p','settings-note','No custom roles to import.'));
    const selections=[...selectedChannels,...selectedRoles];
    const selected=el('p','settings-note');selected.setAttribute('role','status');
    const updateSelection=()=>{const chosen=selectedChannels.filter(x=>x.tick.checked);selected.textContent=chosen.length+' of '+selectedChannels.length+' channels · '+new Set(chosen.map(x=>x.ch.category)).size+' populated categories · '+selectedRoles.filter(x=>x.tick.checked).length+' of '+selectedRoles.length+' roles selected. Nexus also creates two default rooms.';};
    const all=btn('Select all',()=>{if(!active()||all.disabled)return;for(const x of selections)x.tick.checked=true;updateSelection();},'ghost');
    const none=btn('Deselect all',()=>{if(!active()||none.disabled)return;for(const x of selections)x.tick.checked=false;updateSelection();},'ghost');
    for(const x of selections)x.tick.addEventListener('change',updateSelection);
    updateSelection();parent.append(selected,all,none,csection,rsection);
    if(data.skipped?.length){const skipped=el('details','nx-import-details');skipped.append(el('summary','',`Skipped items (${data.skipped.length})`));for(const message of data.skipped)skipped.append(el('p','settings-note',message));parent.append(skipped);}
    const agreement=check(parent,'I understand the permission differences. Create a new private server.',false);
    const state=el('p','nx-import-status');state.setAttribute('role','status');parent.append(state);
    const commit=btn('Import private server',async()=>{
        if(commit.disabled||!agreement.checked||!active())return;
        if(Array.from(name.value.trim()).length<2){dialogError('Enter a server name with at least two characters.');return;}
        all.disabled=true;none.disabled=true;lockPreview(true);commit.disabled=true;agreement.disabled=true;name.disabled=true;desc.disabled=true;for(const item of [...selectedChannels,...selectedRoles])item.tick.disabled=true;
        const payload={name:name.value.trim(),description:desc.value,channels:selectedChannels.filter(x=>x.tick.checked).map(({ch})=>({name:ch.name,category:ch.category,kind:ch.kind})),roles:selectedRoles.filter(x=>x.tick.checked).map(({role})=>({name:role.name,color:role.color}))};
        dialogError('');state.textContent='Creating your private server…';steps.children[1].classList.remove('active');steps.children[2].classList.add('active');
        let created=false;
        try{
            const id=await rpc('nx_import_commit',{p_attempt:data.attempt,p_plan:payload});created=true;
            if(!active()||!parent.isConnected)return;
            state.textContent='Private server created. Review its channel permissions before inviting members.';
            $('dialog').close();
            try{
                await refresh(true);
                if(sameSession()) await openServer(id);
            }catch{if(sameSession()) notice('Server imported successfully. Reopen Nexus to see it in your server list.');}
        }catch(e){if(active()&&parent.isConnected){state.textContent='';dialogError(e);steps.children[1].classList.add('active');steps.children[2].classList.remove('active');}}
        finally{if(!created&&active()&&parent.isConnected){lockPreview(false);all.disabled=false;none.disabled=false;agreement.disabled=false;name.disabled=false;desc.disabled=false;for(const item of [...selectedChannels,...selectedRoles])item.tick.disabled=false;commit.disabled=!agreement.checked;}}
    },'primary');nxIconButton(commit,'check','Import private server');commit.disabled=true;agreement.addEventListener('change',()=>{commit.disabled=!agreement.checked;});parent.append(commit);
}
