'use strict';
// Version-owned release media. No account data, screen capture, network or remote media.
// Historical previews are illustrated summaries of recorded notes, not captured footage.
const NX_RELEASE_MEDIA_ICONS={
 memory:'M17 24h36v26H17z M23 17h24v7 M24 34h22 M24 41h16 M56 34l9 9m-9-9a10 10 0 1 0-14 14',
 message:'M13 15h54v36H39L25 64V51H13z M24 29h32 M24 39h24',
 call:'M13 17h40v40H13z M53 31l15-10v32L53 43z M22 38h6l4-8 5 15 4-7h5',
 profile:'M12 12h56v56H12z M12 27h56 M40 34a10 10 0 1 0 0 20a10 10 0 1 0 0-20 M23 65q17-23 34 0',
 art:'M13 13h54v54H13z M13 56l19-19 11 11 10-14 14 22 M49 28a6 6 0 1 0 0-12a6 6 0 1 0 0 12',
 settings:'M12 23h56 M12 40h56 M12 57h56 M24 17v12 M54 34v12 M37 51v12',
 account:'M40 10l24 10v20q0 18-24 29Q16 58 16 40V20z M29 39l8 8 15-18',
 inbox:'M11 16h58v48H11z M11 41h18l5 8h12l5-8h18 M23 28h34',
 community:'M40 17v18 M18 35h44 M18 35v13 M62 35v13 M10 48h16v16H10z M54 48h16v16H54z M31 9h18v16H31z',
 creator:'M18 13h44v54H18z M29 28l-8 9 8 9 M51 28l8 9-8 9 M43 24l-6 28',
 safety:'M40 9l25 10v23q0 17-25 29Q15 59 15 42V19z M40 26v18 M40 53v2',
 search:'M29 12a19 19 0 1 0 0 38a19 19 0 1 0 0-38 M44 46l20 20',
 layout:'M10 13h60v54H10z M25 13v54 M25 30h45 M44 30v37',
 audio:'M11 36h10l7-14 8 35 9-46 9 39 6-14h9',
 history:'M15 20h50v46H15z M15 31h50 M26 11v16 M54 11v16 M25 42h10 M43 42h10 M25 54h10 M43 54h10',
 archive:'M12 14h56v15H12z M17 29h46v38H17z M32 41h16',
 mobile:'M23 8h34v64H23z M23 19h34 M23 61h34 M36 66h8',
 migration:'M10 20h23v40H10z M47 20h23v40H47z M32 40h16 M42 34l6 6-6 6',
};
function nxReleaseMediaSpec(row){
 const [version,title,notes]=row;
 const archive=notes.some(n=>/Detailed feature notes were not retained/i.test(n));
 const t=title.toLowerCase(), rules=[
  ['memory',/ai discussion|conversation recall|related earlier/],['migration',/migration|template transfer|bring your community over|move your server layout/],
  ['history',/update history|what.?s new|never miss an update|see what/],['account',/sign.in|verification|account recovery|password|verify your account|email countdown/],
  ['safety',/guardian|enforcement|moderation|trust & safety|community safety|ceo/],['audio',/dictation|sound|audio/],
  ['call',/call|voice|sharper view|video quality/],['inbox',/notification|inbox|mentions|official message/],
  ['creator',/creator|developer studio|nexus lab/],['art',/cinematic|illustrated|animated|cosmetic|effect|collection|nameplate/],
  ['profile',/profile|identity|badges|membership/],['settings',/setting|control|options|colours|appearance/],
  ['mobile',/mobile|take nexus|onboarding|setup/],['community',/community|communities|server|channel|group/],
  ['message',/chat|conversation|message|express yourself/],['search',/discovery|find/],['layout',/layout|interface|look|workspace|nexus experience/]
 ];
 const kind=archive?'archive':(rules.find(([,p])=>p.test(t))?.[0]||'layout');
 let hash=2166136261;for(const c of version+'|'+title)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 const accent=archive?'#949BA4':'#5865F2',dark='#2B2D31';
 return {version,title,notes,kind,archive,accent,dark,hash};
}
function nxReleaseMediaWrap(text,max=48,limit=3){
 const out=[];let line='';
 for(const word of String(text).split(/\s+/)){
  if(line&&(line+' '+word).length>max){out.push(line);line=word;}else line+=(line?' ':'')+word;
 }
 if(line)out.push(line);
 if(out.length>limit){out.length=limit;out[limit-1]=out[limit-1].replace(/[.,;:]$/,'')+'…';}
 return out;
}
function nxReleasePoster(spec){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const {version,title,notes,kind,archive,accent,dark,hash}=spec;
 const tl=nxReleaseMediaWrap(title,30,2), detail=nxReleaseMediaWrap(notes[0]||'Release history',51,3);
 const label=archive?'HISTORICAL RECORD':'ILLUSTRATED RELEASE';
 const left=hash%2===0;
 const ix=left?45:500,tx=left?250:40;
 const path=NX_RELEASE_MEDIA_ICONS[kind];
 const lines=(arr,x,y,size,gap,fill,weight)=>arr.map((s,i)=>'<text x="'+x+'" y="'+(y+i*gap)+'" fill="'+fill+'" font-size="'+size+'" font-weight="'+weight+'">'+esc(s)+'</text>').join('');
 const pattern=Array.from({length:8},(_,i)=>'<circle cx="'+((hash+i*113)%720)+'" cy="'+((hash+i*59)%390)+'" r="'+(4+i*3)+'" fill="'+accent+'" opacity=".08"/>').join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="720" height="400" viewBox="0 0 720 400"><rect width="720" height="400" rx="18" fill="'+dark+'"/>'+pattern+'<g font-family="system-ui,sans-serif"><text x="40" y="45" fill="'+accent+'" font-size="16" font-weight="700">'+label+'</text><text x="680" y="45" text-anchor="end" fill="#fff" font-size="18" font-weight="700">V'+esc(version)+'</text><rect x="'+ix+'" y="83" width="180" height="180" rx="'+(hash%3===0?90:24)+'" fill="#383A40"/><g transform="translate('+(ix+20)+' 103) scale(1.75)" fill="none" stroke="'+accent+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></g>'+lines(tl,tx,118,25,31,'#fff',700)+lines(detail,tx,185,15,23,'#DBDEE1',400)+'<rect x="40" y="315" width="640" height="48" rx="12" fill="#fff" opacity=".08"/><circle cx="65" cy="339" r="9" fill="'+accent+'"/><text x="86" y="345" font-size="16" fill="#fff">'+(archive?'Details not retained · archive illustration':'Release highlight · illustration')+'</text></g></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
// WebM with independently encoded VP8 keyframes. All content is drawn from public
// release notes; the resulting real video is generated only when the user requests it.
function nxReleaseJoin(parts){const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let offset=0;for(const p of parts){out.set(p,offset);offset+=p.length;}return out;}
function nxReleaseUInt(n){let a=[];do{a.unshift(n%256);n=Math.floor(n/256);}while(n);return Uint8Array.from(a);}
function nxReleaseVint(n){for(let len=1;len<=4;len++){if(n<Math.pow(2,7*len)-1){const out=new Uint8Array(len);for(let i=len-1;i>=0;i--){out[i]=n%256;n=Math.floor(n/256);}out[0]|=1<<(8-len);return out;}}throw Error('Preview too large');}
function nxReleaseElt(id,payload){return nxReleaseJoin([Uint8Array.from(id.match(/../g).map(x=>parseInt(x,16))),nxReleaseVint(payload.length),payload]);}
function nxReleaseWebm(frames,width,height,step){
 const e=nxReleaseElt,u=(id,n)=>e(id,nxReleaseUInt(n)),s=(id,t)=>e(id,new TextEncoder().encode(t)),m=(id,...p)=>e(id,nxReleaseJoin(p));
 const duration=new Uint8Array(8);new DataView(duration.buffer).setFloat64(0,frames.length*step);
 const head=m('1a45dfa3',u('4286',1),u('42f7',1),u('42f2',4),u('42f3',8),s('4282','webm'),u('4287',2),u('4285',2));
 const info=m('1549a966',u('2ad7b1',1000000),s('4d80','Nexus release media'),s('5741','Nexus release media'),e('4489',duration));
 const tracks=m('1654ae6b',m('ae',u('d7',1),u('73c5',1),u('83',1),u('23e383',step*1000000),s('86','V_VP8'),m('e0',u('b0',width),u('ba',height))));
 const clusters=[];for(let i=0;i<frames.length;){const start=i*step,blocks=[u('e7',start)];do{const time=i*step-start,header=Uint8Array.of(129,(time>>8)&255,time&255,128);blocks.push(e('a3',nxReleaseJoin([header,frames[i++]])));}while(i<frames.length&&i*step-start<4000);clusters.push(m('1f43b675',...blocks));}
 return new Blob([head,m('18538067',info,tracks,...clusters)],{type:'video/webm'});
}
function nxReleaseVp8(canvas){
 const url=canvas.toDataURL('image/webp',.8);
 if(!url.startsWith('data:image/webp;base64,'))throw Error('WebP encoder unavailable');
 const bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
 const view=new DataView(bytes.buffer);for(let i=12;i+8<=bytes.length;){const kind=String.fromCharCode(...bytes.slice(i,i+4)),size=view.getUint32(i+4,true);if(i+8+size>bytes.length)break;if(kind==='VP8 ')return bytes.slice(i+8,i+8+size);i+=8+size+(size%2);}
 throw Error('VP8 frame unavailable');
}
function nxReleaseDraw(ctx,spec,frame,total,stepFrames){
 const w=ctx.canvas.width,h=ctx.canvas.height,scale=w/720;
 ctx.save();ctx.scale(scale,h/400);
 ctx.fillStyle=spec.dark;ctx.fillRect(0,0,720,400);
 ctx.fillStyle=spec.accent;ctx.font='bold 15px system-ui';ctx.fillText(spec.archive?'HISTORICAL RECORD':'WHAT’S NEW IN NEXUS',36,37);
 ctx.textAlign='right';ctx.fillStyle='#fff';ctx.fillText('V'+spec.version,684,37);ctx.textAlign='left';
 ctx.font='bold 29px system-ui';nxReleaseMediaWrap(spec.title,40,2).forEach((l,i)=>ctx.fillText(l,36,85+i*34,648));
 const notes=spec.notes.slice(0,3),index=Math.min(notes.length-1,Math.floor(frame/stepFrames));
 const p=(frame%stepFrames)/stepFrames;
 ctx.fillStyle='rgba(255,255,255,.07)';ctx.fillRect(36,144,648,173);
 ctx.save();ctx.translate(53,174);ctx.scale(1.25,1.25);ctx.strokeStyle=spec.accent;ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(new Path2D(NX_RELEASE_MEDIA_ICONS[spec.kind]));ctx.restore();
 ctx.font='bold 15px system-ui';ctx.fillStyle=spec.accent;ctx.fillText(spec.archive?'ARCHIVE NOTE':'HIGHLIGHT '+(index+1)+' / '+notes.length,170,170);
 ctx.font='21px system-ui';ctx.fillStyle='#fff';
 nxReleaseMediaWrap(notes[index]||'Release history',42,5).forEach((l,i)=>ctx.fillText(l,170,201+i*23,496));
 ctx.fillStyle='rgba(255,255,255,.13)';ctx.fillRect(36,350,648,8);
 ctx.fillStyle=spec.accent;ctx.fillRect(36,350,648*(frame+1)/total,8);
 ctx.font='14px system-ui';ctx.fillStyle='#dce4f5';ctx.fillText('Illustration, not historical screen footage',36,382);
 ctx.restore();
}
async function nxReleaseRecordCanvas(spec,active){
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=356;
 const ctx=canvas.getContext('2d');if(!ctx||!canvas.captureStream||typeof MediaRecorder==='undefined')throw Error('Native preview encoding unavailable');
 const player=document.createElement('video');
 const mime=['video/mp4','video/webm;codecs=vp8','video/webm'].find(type=>MediaRecorder.isTypeSupported(type)&&player.canPlayType(type));
 if(!mime)throw Error('Compatible native preview encoder unavailable');
 const stream=canvas.captureStream(8);let recorder,timer;const chunks=[];
 const stepFrames=40,total=Math.max(1,Math.min(spec.notes.length,3))*stepFrames;
 try{
  recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:450000});
  return await new Promise((resolve,reject)=>{
   let frame=0,cancelled=false,settled=false;
   const finish=(error,blob)=>{if(settled)return;settled=true;clearInterval(timer);if(error)reject(error);else resolve(blob);};
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   recorder.onerror=()=>finish(Error('Native encoder failed'));
   recorder.onstop=()=>cancelled?finish(Error('Preview closed')):chunks.length?finish(null,new Blob(chunks,{type:recorder.mimeType||mime})):finish(Error('No video data'));
   nxReleaseDraw(ctx,spec,0,total,stepFrames);recorder.start();
   timer=setInterval(()=>{
    if(!active()){cancelled=true;clearInterval(timer);if(recorder.state!=='inactive')recorder.stop();return;}
    if(frame>=total){clearInterval(timer);if(recorder.state!=='inactive')recorder.stop();return;}
    nxReleaseDraw(ctx,spec,frame++,total,stepFrames);
   },125);
  });
 }finally{clearInterval(timer);if(recorder&&recorder.state!=='inactive')recorder.stop();stream.getTracks().forEach(t=>t.stop());}
}
async function nxReleaseVideoBlob(spec,active=()=>true){
 try{
  if(!document.createElement('video').canPlayType('video/webm; codecs="vp8"'))throw Error('WebM unavailable');
  return await nxReleaseEncodeWebm(spec,active);
 }catch(e){if(!active())throw e;return nxReleaseRecordCanvas(spec,active);}
}
async function nxReleaseEncodeWebm(spec,active){
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=356;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
 const step=500,stepFrames=12,total=Math.max(1,Math.min(spec.notes.length,3))*stepFrames;
 const frames=[];for(let i=0;i<total;i++){
  if(!active())throw Error('Preview closed');
  nxReleaseDraw(ctx,spec,i,total,stepFrames);frames.push(nxReleaseVp8(canvas));
  if(i%4===3)await new Promise(resolve=>setTimeout(resolve,0));
 }
 return nxReleaseWebm(frames,canvas.width,canvas.height,step);
}
const nxReleaseMediaDisposers=new Set();
function nxReleaseDisposeMedia(){for(const dispose of nxReleaseMediaDisposers)dispose();nxReleaseMediaDisposers.clear();}
function nxReleaseVersionMedia(row,current=false){
 const spec=nxReleaseMediaSpec(row),card=el('section','nx-release-version-media');card.dataset.releaseVersion=spec.version;
 const title=el('h4','nx-release-version-title','V'+spec.version+' · '+spec.title);
 const poster=nxReleasePoster(spec),img=el('img','nx-release-thumbnail');img.src=poster;img.alt=spec.title+' — '+(spec.archive?'archive illustration':'release illustration');img.width=720;img.height=400;img.loading=current?'eager':'lazy';img.decoding='async';
 const note=el('small','muted',spec.archive?'Historical record · feature details not retained.':'Release illustration');
 card.append(title,img,note);return card;
}
// One video for the current update batch, never one per historical version.
function nxReleaseOverviewSpec(rows){
 const [version]=rows[0];const notes=rows.length===1?rows[0][2].slice(0,3):rows.slice(0,3).map(r=>r[1]+': '+r[2][0]);
 return {...nxReleaseMediaSpec([version,'What’s new in Nexus',notes]),kind:'history'};
}
function nxReleaseOverviewMedia(rows){
 const spec=nxReleaseOverviewSpec(rows),card=el('section','nx-release-overview');
 const title=el('h4','nx-release-version-title','Watch what’s new');
 const poster=nxReleasePoster(spec),img=el('img','nx-release-thumbnail');img.src=poster;img.alt='Illustrated overview of the latest Nexus updates';img.width=720;img.height=400;img.loading='eager';
 const note=el('small','muted','One illustrated video summarising the latest changes. No historical footage.');
 const video=el('video','nx-release-video nx-release-generated-video');video.controls=true;video.playsInline=true;video.preload='none';video.poster=poster;video.hidden=true;video.setAttribute('aria-label','What’s new in Nexus video');
 const status=el('p','muted nx-release-media-status');status.setAttribute('role','status');status.hidden=true;
 let url='',alive=true,building=false;
 const dispose=()=>{alive=false;video.pause();video.removeAttribute('src');if(url)URL.revokeObjectURL(url);url='';};
 nxReleaseMediaDisposers.add(dispose);
 const play=btn('Watch overview',async()=>{
  if(!alive||building)return;
  if(url){video.hidden=false;img.hidden=true;video.play().catch(()=>{});return;}
  building=true;play.disabled=true;status.hidden=false;status.textContent='Preparing the update overview…';
  try{
   const blob=await nxReleaseVideoBlob(spec,()=>alive&&card.isConnected);
   if(!alive||!card.isConnected)return;
   url=URL.createObjectURL(blob);video.src=url;video.hidden=false;img.hidden=true;status.textContent='Illustrated video ready. Use the player controls to watch or replay.';
   video.play().catch(()=>{});
  }catch(e){if(alive&&card.isConnected)status.textContent='This browser does not support the available video encoders. The update images and notes are still available.';}
  finally{building=false;if(alive)play.disabled=false;}
 },'ghost');
 video.addEventListener('error',()=>{if(alive){video.hidden=true;img.hidden=false;status.hidden=false;status.textContent='This browser could not play the generated video.';}});
 card.append(title,img,video,play,note,status);
 return card;
}
