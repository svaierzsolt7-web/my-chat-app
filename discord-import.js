// The deployed Supabase slug is rapid-responder; its display name is nexus-discord-import.
const NX_DISCORD_IMPORT_ENDPOINT = 'rapid-responder';
const NX_MIGRATION_STEPS=[
 ['channels','Review channel categories and access restrictions'],
 ['roles','Recreate role permissions and test member access'],
 ['branding','Restore server branding, rules and welcome information'],
 ['apps','Reconfigure approved bots and integrations'],
 ['history','Move only authorised content manually, if needed'],
 ['test','Test messaging, voice and member access'],
 ['invite','Invite members to create their own Nexus accounts']
];
function nxMigrationRecords(uid){
 const rows=nxReadLocal('migration-receipts',uid,[]);
 return Array.isArray(rows)?rows.filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string'&&Number.isFinite(x.at)).slice(0,20):[];
}
function nxMigrationSave(uid,receipt){
 const rows=nxMigrationRecords(uid);
 nxWriteLocal('migration-receipts',uid,[receipt,...rows.filter(x=>x.id!==receipt.id)].slice(0,20));
}
function nxMigrationReviewText(plan,channels,roles,skipped){
 const lines=['Nexus migration review — '+plan.name,'Selected channels: '+channels.length,'Selected roles: '+roles.length,'','Channels:'];
 for(const c of channels)lines.push('- '+c.category+' / '+c.name+' ('+c.kind+')'+(c.hadOverwrites?' — review source permission overrides':''));
 lines.push('','Roles (cosmetic only):');for(const role of roles)lines.push('- '+role.name+' '+role.color);
 if(skipped.length)lines.push('','Skipped by template preview:',...skipped.map(x=>'- '+x));
 lines.push('','Not transferred: member accounts, message history, attachments, bots, custom emojis, and original permissions.','Review all access before inviting members.');
 return lines.join('\n');
}
function nxMigrationMatch(item,query,kind='all'){
 const q=String(query||'').trim().toLowerCase();
 return (kind==='all'||(kind==='review'?item.hadOverwrites===true:item.kind===kind))&&(!q||[item.name,item.source,item.category].some(v=>String(v||'').toLowerCase().includes(q)));
}
function nxOpenMigrationChecklist(){
 if(view!=='server'||!manager()||!user?.id)return;
 const sid=server,uid=user.id,token=epoch,d=modal('Community migration checklist'),root=el('section','nx-import-shell');
 d.append(root);const valid=()=>root.isConnected&&$('dialog').open&&user?.id===uid&&epoch===token&&view==='server'&&server===sid&&manager();
 const saved=nxMigrationRecords(uid).find(x=>x.id===sid);
 const receipt=saved||{id:sid,name:selectedServer()?.name||'Server',at:Date.now(),done:[]};
 let done=new Set(Array.isArray(receipt.done)?receipt.done.filter(x=>NX_MIGRATION_STEPS.some(([key])=>key===x)):[]);
 root.append(el('p','muted','Finish the transfer at your own pace. This checklist is saved only on this device, for this account and server. It does not alter permissions or verify completion automatically.'));
 if(saved&&Number.isInteger(saved.channels))root.append(el('p','muted','Imported structure: '+saved.channels+' selected channels and '+saved.roles+' selected roles, plus Nexus default rooms.'));
 const progress=el('p','nx-import-status');progress.setAttribute('role','status');root.append(progress);
 const rows=el('div','nx-migration-checklist');root.append(rows);
 const paint=()=>{progress.textContent=done.size+' of '+NX_MIGRATION_STEPS.length+' steps marked complete';};
 for(const [key,label] of NX_MIGRATION_STEPS){
  const tick=check(rows,label,done.has(key));
  tick.addEventListener('change',()=>guarded(()=>{
   if(!valid())return;
   const next=new Set(done);if(tick.checked)next.add(key);else next.delete(key);
   try{nxMigrationSave(uid,{...receipt,done:[...next]});done=next;paint();}
   catch(e){tick.checked=done.has(key);throw e;}
  },dialogError));
 }
 paint();
 action(root,'Review channel settings',()=>{if(valid())nxUiServerHub();});
 if(role()==='owner')action(root,'Review roles',()=>{if(valid()&&role()==='owner')openCustomRoles(sid);});
 action(root,'Create an expiring invitation',()=>{if(valid()&&confirm('Have you reviewed who can access each channel?'))nxOpenLimitedInvites(sid);});
 action(root,'Copy migration checklist',async()=>{
  if(!valid())return;
  await navigator.clipboard.writeText('Nexus migration — '+receipt.name+'\n'+NX_MIGRATION_STEPS.map(([k,label])=>(done.has(k)?'[x] ':'[ ] ')+label).join('\n'));
  if(valid())dialogError('Checklist copied.');
 });
}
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
    if(status===401) return 'Your session could not be verified. Sign out and sign back in before retrying.';
    if(status===404) {
        if(/function.*not found/i.test(detail)) return 'Server imports are temporarily unavailable. Please try again later.';
        return 'Template not found. Check the link or generate a new one in Discord.';
    }
    if(status===403) return detail||'Your account does not have access to import this template.';
    if(status===429) return detail||'Preview limit reached. Try again later.';
    if(status===503) return detail||'Import service temporarily unavailable. Please try again later.';
    if(status) return 'Could not load the template. Please try again later.';
    return 'Could not reach the import service. Check your connection and try again.';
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
        (data.warnings != null && (!Array.isArray(data.warnings)||!data.warnings.every(x=>typeof x==='string'))) ||
        (data.skipped != null && (!Array.isArray(data.skipped)||!data.skipped.every(x=>typeof x==='string')))) {
        throw Error('Nexus did not receive a valid template preview. Try again or use a new template link.');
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
    input.addEventListener('keydown',event=>{
        if(event.key==='Enter'&&!event.isComposing){event.preventDefault();lookup.click();}
    });
    shell.insertBefore(lookup,status);
    const back=btn('Back to create server',openCreate,'ghost');nxIconButton(back,'back','Back to create server');shell.append(back);
}
function nxRenderDiscordReview(parent,data,active,sameSession,steps,lockPreview){
    const plan=data.plan,previewAt=Date.now();
    const name=field(parent,'New Nexus server name',plan.name,60);
    const descLabel=el('label','','Server description');const desc=el('textarea');desc.id='nxImportDescription';descLabel.htmlFor=desc.id;desc.maxLength=300;desc.value=plan.description||'';parent.append(descLabel,desc);
    const counts=el('div','nx-import-counts');
    for(const [label,value] of [['Categories',data.categories||0],['Text',plan.channels.filter(c=>c.kind==='text').length],['Voice',plan.channels.filter(c=>c.kind==='voice').length],['Roles',plan.roles.length]]){const box=el('div','nx-import-count');box.append(el('strong','',String(value)),el('span','',label));counts.append(box);}parent.append(counts);
    if(data.updatedAt){const t=new Date(data.updatedAt);if(!Number.isNaN(+t))parent.append(el('p','settings-note','Template last updated: '+t.toLocaleString()));}
    const warn=el('section','nx-import-warning');warn.append(el('h3','','Private import — review required'),el('p','','This preview is valid for 15 minutes. You can safely retry the same import if the connection fails.'));
    for(const message of data.warnings||[])warn.append(el('p','',message));
    warn.append(el('p','','Member accounts, existing messages, attachments, bots and custom emojis are not imported. Roles are cosmetic; review channel and role permissions before inviting members.'));
    parent.append(warn);
    const search=el('input');search.type='search';search.placeholder='Find a channel, category or role';search.setAttribute('aria-label','Search imported structure');
    const type=el('select');type.setAttribute('aria-label','Filter channels');for(const [id,label] of [['all','All channels'],['text','Text channels'],['voice','Voice channels'],['review','Permission review']]){const o=el('option','',label);o.value=id;type.append(o);}
    const controls=el('div','nx-migration-filters');controls.append(search,type);parent.append(controls);
    const groups=[];
    const csection=el('details','nx-import-details');csection.open=true;csection.append(el('summary','','Channels to import (in category order)'));
    const selectedChannels=[];let last=null;
    for(const ch of plan.channels){if(ch.category!==last){
        const header=el('div','nx-migration-category');header.append(el('h4','',ch.category));
        const category=ch.category,select=btn('Toggle visible channels',()=>{if(!active()||select.disabled)return;const rows=selectedChannels.filter(x=>x.ch.category===category&&!x.row.hidden);const value=rows.some(x=>!x.tick.checked);for(const x of rows)x.tick.checked=value;updateSelection();},'ghost');
        header.append(select);csection.append(header);groups.push([category,header]);last=category;}
        const row=el('label','nx-import-row'), tick=el('input');tick.type='checkbox';tick.checked=true;tick.setAttribute('aria-label','Import channel '+ch.name);
        const text=el('span','nx-import-row-name');text.append(el('strong','',ch.name),el('small','',`${ch.kind==='voice'?'Voice':'Text'} · Staff only${ch.source!==ch.name?' · Renamed from '+ch.source:''}${ch.hadOverwrites?' · Permission review':''}`));
        row.append(tick,nxUiIcon(ch.kind==='voice'?'headphones':'hash'),text);csection.append(row);selectedChannels.push({tick,ch,row});}
    if(!selectedChannels.length)csection.append(el('p','settings-note','No supported channels. Nexus will create its own empty default channels.'));
    const rsection=el('details','nx-import-details');rsection.append(el('summary','','Roles to import (cosmetic)'));const selectedRoles=[];
    for(const role of plan.roles){const row=el('label','nx-import-row'),tick=el('input');tick.type='checkbox';tick.checked=true;tick.setAttribute('aria-label','Import role '+role.name);const dot=el('span','nx-import-role-dot');if(/^#[0-9a-f]{6}$/i.test(role.color))dot.style.backgroundColor=role.color;const text=el('span','nx-import-row-name');text.append(el('strong','',role.name),el('small','',role.source!==role.name?'Renamed from '+role.source:'No administrative permissions'));row.append(tick,dot,text);rsection.append(row);selectedRoles.push({tick,role,row});}
    if(!selectedRoles.length)rsection.append(el('p','settings-note','No custom roles to import.'));
    const selections=[...selectedChannels,...selectedRoles];
    const selected=el('p','settings-note');selected.setAttribute('role','status');
    const updateSelection=()=>{const chosen=selectedChannels.filter(x=>x.tick.checked);selected.textContent=chosen.length+' of '+selectedChannels.length+' channels · '+new Set(chosen.map(x=>x.ch.category)).size+' populated categories · '+selectedRoles.filter(x=>x.tick.checked).length+' of '+selectedRoles.length+' roles selected. '+chosen.filter(x=>x.ch.hadOverwrites).length+' selected channels have source permission overrides. Nexus also creates two default rooms.';};
    function filter(){
        for(const x of selectedChannels)x.row.hidden=!nxMigrationMatch(x.ch,search.value,type.value);
        for(const x of selectedRoles)x.row.hidden=!nxMigrationMatch(x.role,search.value);
        for(const [category,header] of groups)header.hidden=!selectedChannels.some(x=>x.ch.category===category&&!x.row.hidden);
    }
    search.oninput=type.onchange=filter;
    const all=btn('Select all',()=>{if(!active()||all.disabled)return;for(const x of selections)x.tick.checked=true;updateSelection();},'ghost');
    const none=btn('Deselect all',()=>{if(!active()||none.disabled)return;for(const x of selections)x.tick.checked=false;updateSelection();},'ghost');
    for(const x of selections)x.tick.addEventListener('change',updateSelection);
    updateSelection();parent.append(selected,all,none,csection,rsection);
    const copy=btn('Copy migration review',()=>guarded(async()=>{
      if(!active())return;
      await navigator.clipboard.writeText(nxMigrationReviewText({...plan,name:name.value.trim()},selectedChannels.filter(x=>x.tick.checked).map(x=>x.ch),selectedRoles.filter(x=>x.tick.checked).map(x=>x.role),data.skipped||[]));
      if(active())dialogError('Migration review copied.');
    },dialogError),'ghost');parent.append(copy);
    if(data.skipped?.length){const skipped=el('details','nx-import-details');skipped.append(el('summary','',`Skipped items (${data.skipped.length})`));for(const message of data.skipped)skipped.append(el('p','settings-note',message));parent.append(skipped);}
    const agreement=check(parent,'I understand the permission differences. Create a new private server.',false);
    const state=el('p','nx-import-status');state.setAttribute('role','status');parent.append(state);
    const commit=btn('Import private server',async()=>{
        if(commit.disabled||!agreement.checked||!active())return;
        if(Array.from(name.value.trim()).length<2){dialogError('Enter a server name with at least two characters.');return;}
        if(Date.now()-previewAt>15*60*1000&&!confirm('This preview may have expired. Retry the original import attempt? If it is expired, generate a new preview.'))return;
        all.disabled=true;none.disabled=true;for(const [,h] of groups)h.querySelector('button').disabled=true;search.disabled=type.disabled=copy.disabled=true;lockPreview(true);commit.disabled=true;agreement.disabled=true;name.disabled=true;desc.disabled=true;for(const item of [...selectedChannels,...selectedRoles])item.tick.disabled=true;
        const payload={name:name.value.trim(),description:desc.value,channels:selectedChannels.filter(x=>x.tick.checked).map(({ch})=>({name:ch.name,category:ch.category,kind:ch.kind})),roles:selectedRoles.filter(x=>x.tick.checked).map(({role})=>({name:role.name,color:role.color}))};
        dialogError('');state.textContent='Creating your private server…';steps.children[1].classList.remove('active');steps.children[2].classList.add('active');
        let created=false;
        try{
            const id=await rpc('nx_import_commit',{p_attempt:data.attempt,p_plan:payload});created=true;
            if(sameSession()){try{const previous=nxMigrationRecords(user.id).find(x=>x.id===id);nxMigrationSave(user.id,{id,name:payload.name,at:previous?.at||Date.now(),channels:payload.channels.length,roles:payload.roles.length,done:previous?.done||[]});}catch{}}
            if(!active()||!parent.isConnected)return;
            state.textContent='Private server created. Review its channel permissions before inviting members.';
            $('dialog').close();
            try{
                await refresh(true);
                if(sameSession()){await openServer(id);if(sameSession()&&view==='server'&&server===id&&!$('dialog').open)nxOpenMigrationChecklist();}
            }catch{if(sameSession()) notice('Server imported successfully. Reopen Nexus to see it in your server list.');}
        }catch(e){if(active()&&parent.isConnected){state.textContent='';dialogError(e);steps.children[1].classList.add('active');steps.children[2].classList.remove('active');}}
        finally{if(!created&&active()&&parent.isConnected){lockPreview(false);all.disabled=false;none.disabled=false;for(const [,h] of groups)h.querySelector('button').disabled=false;search.disabled=type.disabled=copy.disabled=false;agreement.disabled=false;name.disabled=false;desc.disabled=false;for(const item of [...selectedChannels,...selectedRoles])item.tick.disabled=false;commit.disabled=!agreement.checked;}}
    },'primary');nxIconButton(commit,'check','Import private server');commit.disabled=true;agreement.addEventListener('change',()=>{commit.disabled=!agreement.checked;});parent.append(commit);
}
