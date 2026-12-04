// V12.2: authenticated community RPCs; backend owns every authorization decision.
'use strict';
async function nxOpenOwnership(id=server){
 const ctx=nxCommunityPanel('Server ownership',id);if(!ctx)return;const {root,valid}=ctx;
 root.append(el('p','muted','Transfer ownership using a private, 24-hour offer. The recipient must accept it in this screen. The previous owner becomes an ordinary member, retaining any separately assigned custom roles. This cannot be undone without a new transfer.'));
 const list=el('div','nx-community-list');const load=nxCommunityLoader(ctx,list,()=>rpc('nx_owner_offer_get',{p_server:id}),offer=>{
  if(offer){const outgoing=offer.sender===user.id;const card=nxCommunityCard(list,outgoing?'Outgoing offer':'Ownership offer for you',`${offer.sender_name} → ${offer.recipient_name} · Expires ${new Date(offer.expires_at).toLocaleString()}`);
   const act=async(p_action)=>{if(!valid())return;await rpc('nx_owner_offer_action',{p_server:id,p_offer:offer.offer_id,p_action});if(!valid())return;if(p_action==='accept'){await refresh(true);if(valid()){await nxOpenOwnership(id);dialogError('You are now the server owner.');}}else await load();};
   if(outgoing)nxCommunityButton(card,'Cancel offer','close',()=>act('cancel'));
   else {nxCommunityButton(card,'Accept ownership','people',()=>{if(confirm('Accept ownership and responsibility for this server?'))return act('accept');});nxCommunityButton(card,'Decline offer','close',()=>act('decline'));}
  }else list.append(el('p','muted','No active ownership offers for you.'));
  if(role()==='owner'){
   const eligible=people.filter(p=>p.user_id!==user.id&&['admin','member'].includes(p.role));
   if(!eligible.length){list.append(el('p','muted','Invite another member before transferring ownership.'));return;}
   const recipient=nxCommunitySelect(list,'New owner',[['','Choose a member'],...eligible.map(p=>[p.user_id,`${p.profiles?.username||'Member'} · ${p.role}`])]);
   const acknowledge=check(list,'I understand I will lose owner privileges when the offer is accepted.',false);
   action(list,offer?'Replace ownership offer':'Send ownership offer',async()=>{if(!valid())return;if(!recipient.value||!acknowledge.checked)throw Error('Choose a member and confirm the ownership change.');if(!confirm('Send this ownership offer? The recipient can accept it for 24 hours.'))return;await rpc('nx_owner_offer_create',{p_server:id,p_recipient:recipient.value});if(valid())await load();});
  }
 });nxCommunityButton(root,'Refresh','refresh',load);root.append(list);await load();
}
async function nxOpenCommunitySettings(id=server){
 if(!ownsCurrentServer(id))return;const ctx=nxCommunityPanel('Community automation',id);if(!ctx)return;const {root,valid}=ctx;
 root.append(el('p','muted','These tools run inside Nexus. No external bot or hosting subscription is required. Both are disabled by default.'));
 const data=await rpc('nx_community_settings_get',{p_server:id});if(!valid())return;
 const welcome=check(root,'Enable welcome screen',!!data.welcome_enabled),text=nxCommunityText(root,'Welcome message and community guidelines',1000);text.value=data.welcome_text||'';
 const xp=check(root,'Enable optional XP and leaderboards',!!data.xp_enabled);
 root.append(el('p','muted','Members choose whether to participate. Ten XP per eligible message, at most once per minute. No private or restricted channels, DMs, edits or historical messages. Disabling XP pauses scoring and hides the board; opted-in members can still remove their scores.'));
 action(root,'Save community settings',async()=>{if(!valid())return;await rpc('nx_community_settings_save',{p_server:id,p_welcome:welcome.checked,p_text:text.value,p_xp:xp.checked});if(valid())dialogError('Community settings saved.');});
}
async function nxOpenWelcome(id=server,{automatic=false}={}){
 if(!user||view!=='server'||server!==id||!role())return;
 const uid=user.id,token=epoch;const data=await rpc('nx_community_settings_get',{p_server:id});
 if(uid!==user?.id||token!==epoch||view!=='server'||server!==id||!role())return;
 if(automatic&&(!data.welcome_enabled||$('dialog').open||$('nxReleaseDialog')?.open||$('message')?.value||voice||voiceStarting||nxRecording||nxFileDraft))return;
 const ctx=nxCommunityPanel('Welcome to '+(selectedServer()?.name||'the server'),id);if(!ctx)return;
 if(data.welcome_enabled)ctx.root.append(el('p','nx-community-body',data.welcome_text));else ctx.root.append(el('p','muted','This community has not enabled a custom welcome message.'));
 nxCommunityButton(ctx.root,'Close','close',()=>{if(ctx.valid())$('dialog').close();});
}
async function nxOpenLeaderboard(id=server){
 const ctx=nxCommunityPanel('Community leaderboard',id);if(!ctx)return;const {root,valid}=ctx;
 root.append(el('p','muted','Participation is optional. Scores and usernames are visible to server members. Earn 10 XP per eligible unrestricted text message (10+ characters), at most once per minute. Every 100 XP earns one level. Opting out deletes your score.'));
 const list=el('div','nx-community-list');const load=nxCommunityLoader(ctx,list,()=>rpc('nx_xp_board',{p_server:id}),data=>{
  const joined=data.mine!==null&&data.mine!==undefined;
  if(!data.enabled)list.append(el('p','muted','XP is disabled in this community.'));
  if(joined){nxCommunityCard(list,`Your level ${Math.floor(Number(data.mine)/100)+1}`,`${data.mine} XP`);nxCommunityButton(list,'Opt out and delete my score','close',async()=>{if(!valid()||!confirm('Delete your XP in this server? Your score cannot be recovered.'))return;await rpc('nx_xp_opt',{p_server:id,p_enabled:false});if(valid())await load();});}
  else if(data.enabled)action(list,'Opt in to XP',async()=>{if(!valid())return;await rpc('nx_xp_opt',{p_server:id,p_enabled:true});if(valid())await load();});
  if(data.enabled){if(!data.leaders?.length)list.append(el('p','muted','No scores yet.'));for(const [i,p] of (data.leaders||[]).entries())nxCommunityCard(list,`#${i+1} ${p.username}`,`Level ${Math.floor(Number(p.xp)/100)+1} · ${p.xp} XP`);}
 });nxCommunityButton(root,'Refresh','refresh',load);root.append(list);await load();
}
