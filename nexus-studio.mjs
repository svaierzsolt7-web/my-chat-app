/* Owner workspace. The pairing key lives only in this closure. No hosted fallback. */
const endpoint='http://127.0.0.1:38473';
const colours={red:[.8,.04,.05,1],blue:[.04,.23,.86,1],green:[.05,.52,.17,1],white:[.95,.95,.95,1],black:[.02,.02,.02,1],orange:[1,.27,.03,1],purple:[.4,.16,.85,1],gold:[.92,.57,.08,1],pink:[.98,.16,.45,1],grey:[.35,.4,.48,1]};
const block=(name,location,dimensions,color)=>({shape:'cube',name,location,dimensions,color});
export function desk(){
 const oak=[.52,.26,.11,1],steel=[.055,.07,.1,1];
 const objects=[block('Oak worktop',[0,0,.765],[1.8,.8,.07],oak)];
 for(const x of [-.78,.78]){
  for(const y of [-.30,.30])objects.push(block('Steel leg',[x,y,.365],[.06,.06,.73],steel));
  objects.push(block('Side rail',[x,0,.10],[.04,.60,.05],steel));
 }
 objects.push(block('Back brace',[0,.3,.645],[1.50,.04,.07],steel));
 return objects;
}
// Only a direct request from the composer can route a scene action. Never inspect
// assistant messages, saved memories, attachments or remote content for commands.
export function sceneRequest(text,previous='',followUp=false){
 const clean=s=>s.trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ')
  .replace(/\b(?:belender|blendar|blener|blender 3d)\b/gi,'Blender');
 let source=clean(text);
 const correction=/^(?:(?:no|nope|actually|i meant|i mean)[, ]+)?(?:(?:in|on|using|with|for) )?blender(?: instead)?(?: please)?$/i.test(source);
 if(correction){
  if(!previous)return null;
  source=clean(previous);
 }
 const named=/\bblender\b/i.test(source);
 const previewOnly=/^(?:preview|show me a preview of) /i.test(source);
 if(/[\r\n]/.test(correction?previous:text)||/\b(?:list|shortcuts?|roblox|unity|unreal|maya|godot|three\.js|webgl|script|scripting|bpy|code|python|tutorial|instructions|explain|teach|how to|without|don't|do not|never|recipe|smoothie|kitchen blender|image|photo|video|prompt|guide|text|story|song|poem|logo|website|plugin|add-on|addon|error|fix|debug|write|download|install|delete|remove|run|save|export)\b|[\n`]|https?:/i.test(source))return null;
 const task=source
  .replace(/^(?:preview|show me a preview of) /i,'create ')
  .replace(/^(?:(?:hey|hi)(?: nexus)?[, ]+)?(?:(?:can|could|would|will) (?:you|u) |i (?:want|need) you to )?(?:please |pls )?/i,'')
  .replace(/^i (?:want|need) (?:a |an )/i,'create a ')
  .replace(/^use blender to /i,'')
  .replace(/^(?:(?:in|on|with|using) )?blender[, ]+(?:please )?/i,'')
  .replace(/(?: (?:please|pls|for me))+$/i,'')
  .replace(/ (?:in|on|with|using|for|into) blender\b/ig,'')
  .replace(/^(build|make|create|add|model|generate|design|draw|place) (?:me |us )?/i,'$1 ')
  .replace(/^(?:model|generate|design|draw|place) /i,'create ')
  .replace(/\b3[ -]?d (?:model of )?/ig,'')
  .replace(/\b(?:a|an) (a|an) /ig,'$1 ')
  .replace(/ (?:for me|please|pls)$/i,'').trim();
 const create=/^(?:build|make|create|add) (?!it\b|the selection\b|(?:the )?selected\b).+/i.test(task);
 const edit=/^(?:paint|move|rotate|shift|scale|resize|make|turn|colou?r) (?:the )?(?:selected\b|selection\b|it\b)/i.test(task);
 const model=/\b3[ -]?d\b/i.test(source)&&/\b(?:model|desk|chair|table|cube|ball|sphere|torus|cylinder|cone|workstation|scene)\b/i.test(source);
 const related=followUp&&edit&&/\b(?:selected|selection|up|down|left|right|forward|back|degrees?|red|blue|green|white|black|orange|purple|gold|pink|grey)\b/i.test(task);
 if(!(create||edit)||!(named||correction||model||related))return null;
 if(/^(?:make|build|create|add) (?:a |an |the )?blender\b/i.test(task)&&!model)return null;
 return {task,previewOnly,correction};
}

// Place chair backs away from the desk. Two chairs sit side by side
// with clearance from each other and the two side rails.
function withChairs(parts,count,colour){
 for(const centre of count===2?[-.39,.39]:[0]){
  for(const seat of furniture('chair',colour)){
   const [x,y,z]=seat.location;
   parts.push({...seat,location:[centre-x,-.70-y,z]});
  }
 }
 return parts;
}
function furniture(kind,colour){
 const wood=colour||[.52,.26,.11,1],metal=[.055,.07,.1,1];
 if(kind==='chair'){
  const parts=[block('Seat',[0,0,.46],[.48,.48,.06],wood),block('Backrest',[0,.21,.74],[.48,.05,.50],wood)];
  for(const x of [-.2,.2])for(const y of [-.2,.2])parts.push(block('Chair leg',[x,y,.215],[.045,.045,.43],metal));
  return parts;
 }
 const parts=desk();
 parts[0].color=wood;
 if(kind==='workstation'||kind==='desk setup'||kind==='gaming desk'){
  parts.push(block('Monitor stand',[0,.2,.815],[.35,.18,.03],metal),
   block('Upright',[0,.23,.975],[.045,.04,.29],metal),
   block('Display frame',[0,.2,1.16],[.72,.055,.42],metal),
   block('Screen',[0,.17,1.16],[.69,.006,.39],[.04,.23,.48,1]),
   block('Keyboard',[0,-.15,.815],[.46,.16,.03],metal),
   {shape:'sphere',name:'Mouse',location:[.36,-.15,.82],dimensions:[.08,.12,.04],color:metal});
 }
 return parts;
}
export function simplePlan(task,selected=[]){
 const clean=task.toLowerCase().trim().replace(/[.!]$/,'').replace(/^please /,'').replace(/\s+/g,' ');
 const set=/^(?:build|make|create|add) (?:a |an )?(?:simple |modern |wooden |oak )*(?:([a-z]+) )??(desk setup|gaming desk|desk|table|workstation) (?:and|with|\+|&) (?:(a|one|two|1|2) )?(?:(matching|[a-z]+) )?(chair|chairs)$/.exec(clean);
 if(set){
  const [,tone,kind,quantity,seat,unit]=set;
  const count=quantity==='2'||quantity==='two'?2:1;
  if((count===1)!==(unit==='chair')||tone&&!Object.hasOwn(colours,tone)||seat&&seat!=='matching'&&!Object.hasOwn(colours,seat))return null;
  return withChairs(furniture(kind,colours[tone]),count,seat&&seat!=='matching'?colours[seat]:colours[tone]);
 }
 const piece=/^(?:build|make|create|add) (?:a |an )?(?:simple |modern |wooden |oak )*(?:([a-z]+) )?(desk setup|gaming desk|desk|chair|table|workstation)$/.exec(clean);
 if(piece&&(!piece[1]||Object.hasOwn(colours,piece[1])||piece[1]==='gaming'&&piece[2]==='desk')){
  return furniture(piece[1]==='gaming'?'gaming desk':piece[2],colours[piece[1]]);
 }
 const add=/^(?:build|make|create|add) (?:a |an )?(?:(\w+) )?(cube|sphere|ball|cylinder|cone|torus|ring)$/.exec(clean);
 if(add&&(!add[1]||Object.hasOwn(colours,add[1])))return [{shape:({ball:'sphere',ring:'torus'})[add[2]]||add[2],location:[0,0,.5],dimensions:[1,1,1],color:colours[add[1]]||colours.purple}];
 // Merge successive edits by target. No part of an unrecognised command
 // is staged as a separate change.
 const clauses=clean.split(/(?:,? (?:and then|and|then) |, )/);
 if(clauses.length>4)return null;
 const steps=clauses.map(editStep);
 if(steps.some(step=>!step))return null;
 if(!selected.length)throw Error('Select a simple mesh in Blender in Object Mode, then refresh.');
 return selected.map(o=>{
  const result={target:o.target};
  for(const step of steps)Object.assign(result,step({...o,...result}));
  return result;
 });
}

function editStep(text){
 const selection=/^(make|paint|colour|color|turn|move|shift|rotate|scale|resize) (?:the )?(?:selected(?: objects?| meshes| mesh| cube)?|selection|it|them) (.+)$/.exec(text);
 if(!selection)return null;
 const [,verb,value]=selection;
 if(['make','paint','colour','color','turn'].includes(verb)){
  const colour=value.replace(/^to /,'');
  return Object.hasOwn(colours,colour)?()=>({color:colours[colour]}):null;
 }
 if(verb==='scale'||verb==='resize'){
  const dims=/^(?:to )?(\d+(?:\.\d+)?)\s*(?:x|×|by)\s*(\d+(?:\.\d+)?)\s*(?:x|×|by)\s*(\d+(?:\.\d+)?)(?: units?|m)?$/.exec(value);
  const scale=/^(?:by )?(\d+(?:\.\d+)?)(x|%| times)?$/.exec(value);
  if(!dims&&!scale)return null;
  return o=>{
   const dimensions=dims?dims.slice(1).map(Number):o.dimensions.map(d=>d*Number(scale[1])/(scale[2]==='%'?100:1));
   if(dimensions.some(n=>!Number.isFinite(n)||n<.0001||n>10000))throw Error('Use positive dimensions between 0.0001 and 10,000 Blender units.');
   return {dimensions};
  };
 }
 if(verb==='rotate'){
  const match=/^(?:by )?(-?\d+(?:\.\d+)?)(?: degrees?|°)? (?:on |around )?([xyz])(?: axis)?$/.exec(value);
  if(!match)return null;
  return o=>{const rotation=o.rotation.slice();rotation['xyz'.indexOf(match[2])]+=Number(match[1]);return {rotation};};
 }
 const move=/^(up|down|left|right|forward|back) (?:by )?(\d+(?:\.\d+)?)(?: units?|m)?$/.exec(value);
 if(!move)return null;
 const [axis,direction]={up:[2,1],down:[2,-1],right:[0,1],left:[0,-1],forward:[1,1],back:[1,-1]}[move[1]];
 return o=>{const location=o.location.slice();location[axis]+=direction*Number(move[2]);return {location};};
}

function el(type,text,cls){
 const e=document.createElement(type);if(cls)e.className=cls;
 if(text!==undefined)e.textContent=text;return e;
}
function btn(label,action,primary=false){
 const b=el('button',label,primary?'ns-primary':'');b.type='button';b.addEventListener('click',action);return b;
}
const row=(...nodes)=>{const p=el('div',undefined,'ns-row');p.append(...nodes);return p;};
const small=text=>el('small',text);
function field(type,hint){
 const f=el(type);f.placeholder=hint;f.setAttribute('aria-label',hint);f.autocomplete='off';return f;
}
function preview(plan,scene){
 // Project the planned, oriented bounding boxes. This is a scale guide, not a rendered image.
 const canvas=el('canvas');canvas.width=840;canvas.height=370;
 canvas.setAttribute('aria-label','Scale preview of the proposed bounds');
 const ctx=canvas.getContext('2d');
 const faces=[],points=[];
 for(const op of plan){
  const o={...scene?.selected?.find(s=>s.target===op.target),...op};
  const colour=(o.color||[.42,.34,.9]).slice(0,3);
  const [x,y,z]=(o.rotation||[0,0,0]).map(v=>v*Math.PI/180);
  const origin=o.location||[0,0,0];
  const corners=Array.from({length:8},(_,i)=>{
   let [a,b,c]=(o.dimensions||[1,1,1]).map((d,j)=>d*((i & (1<<j)) ? .5 : -.5));
   [b,c]=[b*Math.cos(x)-c*Math.sin(x),b*Math.sin(x)+c*Math.cos(x)];
   [a,c]=[a*Math.cos(y)+c*Math.sin(y),c*Math.cos(y)-a*Math.sin(y)];
   [a,b]=[a*Math.cos(z)-b*Math.sin(z),a*Math.sin(z)+b*Math.cos(z)];
   a+=origin[0];b+=origin[1];c+=origin[2];
   const p=[.87*a+.5*b,.25*a-.435*b-.866*c,.433*a-.75*b+.5*c];
   points.push(p);return p;
  });
  for(const [j,ids] of [[0,1,3,2],[4,5,7,6],[0,4,5,1],[1,5,7,3],[3,7,6,2],[2,6,4,0]].entries()){
   const poly=ids.map(i=>corners[i]);
   faces.push({poly,top:origin[2]-(o.dimensions?.[2]||1)/2,depth:poly.reduce((sum,p)=>sum+p[2],0),fill:'rgb('+colour.map(c=>Math.round(Math.sqrt(c)*[.46,1,.84,.64,.73,.54][j]*255)).join(',')+')'});
  }
 }
 const bounds=axis=>{const a=points.map(p=>p[axis]);return [Math.min(...a),Math.max(...a)];};
 const [x0,x1]=bounds(0),[y0,y1]=bounds(1),scale=Math.min(750/Math.max(.001,x1-x0),305/Math.max(.001,y1-y0));
 ctx.translate(420,185);ctx.lineWidth=1.5;ctx.strokeStyle='#131726';
 for(const {poly,fill} of faces.sort((a,b)=>a.top-b.top||a.depth-b.depth)){
  ctx.beginPath();for(const [x,y] of poly)ctx.lineTo((x-(x0+x1)/2)*scale,(y-(y0+y1)/2)*scale);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.stroke();
 }
 return canvas;
}
function pickExamples(rows,question){
 // Generic phrasing like "can you make" isn't evidence of a shared topic.
 const filler=new Set('the and that this for from with about you your can could would should how why when where what who please help tell make write give create build explain show are does have need want'.split(' '));
 const tokens=t=>new Set((t.toLowerCase().match(/[\p{L}\p{N}_]{3,}/gu)||[]).filter(s=>!filler.has(s)));
 const query=tokens(question);
 return rows.map(r=>({r,score:[...tokens(r.question)].filter(t=>query.has(t)).length}))
  .filter(s=>s.score).sort((a,b)=>b.score-a.score).slice(0,3).map(e=>e.r);
}
export function setupStudio({owner,allowed,verify,onMode,research,redact}){
 const pref='nx-local-mode-'+owner;
 let local=false,session='',model='',models=[],scene=null,pending=false,review=false,generation=0,last='',exampleRows=[];
 try{local=localStorage.getItem(pref)==='yes';}catch{}
 const dialog=el('dialog');dialog.id='nexusStudio';dialog.setAttribute('aria-labelledby','nsTitle');
 const title=el('h2','3D Studio');title.id='nsTitle';
 const subtitle=el('small','NEXUS  /  OWNER WORKSPACE','ns-eyebrow');
 const state=el('p','','ns-status');state.setAttribute('role','status');
 const nav=el('div',undefined,'ns-row'),main=el('section');
 const header=el('header');header.append(subtitle,row(title,btn('Back to chat',()=>dialog.close())),nav,state);
 dialog.append(header,main);document.body.append(dialog);
 let busy=false;
 const updateStatus=(s,bad=false)=>{state.textContent=s;state.classList.toggle('ns-error',bad);};
 const valid=async()=>{const epoch=generation;if(!allowed()||!await verify()||epoch!==generation||!allowed())throw Error('Sign in as the owner again.');};
 async function request(route,payload={},key=session){
  if(!allowed()||!key)throw Error('Connect your PC in 3D Studio first.');
  const epoch=generation;
  let res;
  try{
   res=await fetch(endpoint+'/'+route,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
    headers:{'Content-Type':'application/json','X-Nexus-Key':key},redirect:'error',body:JSON.stringify(payload),
    signal:AbortSignal.timeout(['plan','chat'].includes(route)?260000:8000)});
  }catch(e){
   throw Error(e.name==='TimeoutError'?'Your PC took too long. No cloud retry was sent.':'Cannot reach this PC. Start Nexus in Blender and allow local network access for this site.');
  }
  const data=await res.json();
  if(epoch!==generation||!allowed())throw Error('Owner session changed.');
  if(res.status===401&&route!=='pair'){session='';scene=null;model='';models=[];}
  if(!res.ok)throw Error(data.error||'Local connector unavailable.');
  return data;
 }
 function switchMode(value){
  if(!allowed()||value&&(!session||!model))return false;
  if(local===value)return true;
  if(!onMode(value))return false;
  local=value;
  try{localStorage.setItem(pref,value?'yes':'no');}catch{}
  return true;
 }
 const secure=fn=>async()=>{
  if(busy)return;
  const epoch=generation;
  busy=true;dialog.setAttribute('aria-busy','true');main.inert=nav.inert=true;
  try{await valid();await fn();}
  catch(e){if(epoch===generation&&allowed()){updateStatus(e.message||'Connection failed.',true);if(!session&&page!=='connect')draw('connect');}}
  finally{if(epoch===generation){busy=false;main.inert=nav.inert=false;dialog.removeAttribute('aria-busy');}}
 };
 function clean(){
  generation++;session='';scene=null;model='';models=[];review=false;exampleRows=[];pending=false;last='';busy=false;
  main.replaceChildren();main.inert=nav.inert=false;dialog.removeAttribute('aria-busy');if(dialog.open)dialog.close();
 }
 async function sync(){
  const data=await request('status');
  scene=data.scene;pending=data.pending;last=data.status;
  updateStatus((scene?'Blender connected · '+scene.selected.length+' editable · ':'PC connected · No active Blender scene · ')+last);
 }
 async function connectionReport(){
  if(!session)return 'Blender is not paired with this tab. In Blender press N → Nexus → Start and copy pairing code. Use 3D Studio → Connection to pair.';
  await valid();
  await sync();
  if(!scene)return 'Your PC is paired, but the Blender scene is unavailable. Start the add-on inside Blender in Object Mode.';
  const count=scene.selected.length;
  return 'Blender is connected. '+count+' editable '+(count===1?'object is':'objects are')+' selected.'+
   (pending?' A change is waiting for review in Blender.':' No changes are waiting for review.');
 }
 async function scan(){
  await sync();
  let warning='';
  try{
   models=(await request('models')).models;
   if(!models.includes(model))model=models.find(n=>/coder/i.test(n))||models[0]||'';
   if(!model)warning='Install a local model for general chat.';
  }catch(e){model='';models=[];warning=e.message;}
  if(warning)updateStatus((scene?'Blender paired. The built-in actions work without a model. ':'')+warning,true);
 }
 function connectPage(){
  const card=el('article');
  if(!session){
   card.append(el('h3','Pair this computer'));
   const link=el('a','Download Blender add-on');link.href='./integrations/blender/nexus_studio.py';link.download='nexus_studio.py';
   card.append(link,el('p','In Blender, open Edit → Preferences → Add-ons → menu ▾ → Install from Disk. Enable Nexus 3D Studio.'));
   card.append(el('p','In Object Mode, press N → Nexus → Start and copy pairing code. Paste the code here.'));
   const code=field('input','One-time pairing code');code.type='password';code.maxLength=36;
   const pair=btn('Pair',secure(async()=>{
    const input=code.value.trim();code.value='';
    if(!/^NX1-[a-zA-Z0-9_-]{32}$/.test(input))throw Error('Copy the new code from Blender, including NX1-.');
    updateStatus('Connecting to this PC…');
    const data=await request('pair',{},input.slice(4));
    if(data.version!==1||!/^[-\w]{43}$/.test(data.key))throw Error('Update the Nexus add-on and try again.');
    session=data.key;
    await scan();
    // A connection grants access to scene tools. Only a chat control
    // can change the answer source, reset a thread or change the preference.
    if(returnAfterPair&&scene&&dialog.open)dialog.close();
    else draw(scene?'scene':'connect');
   }),true);
   code.addEventListener('keydown',e=>{if(e.key==='Enter')pair.click();});
   card.append(row(code,pair),small('Pairing shares selected mesh transforms with this tab. Codes expire in 10 minutes. Your chat stays on its current model.'));
  }else{
   card.append(el('h3',scene?'Blender is paired':'PC is paired'),el('p','This connection lasts up to two hours. Stop it from Blender at any time.'),
    row(btn('Refresh connection',secure(async()=>{await scan();draw('connect');})),
    btn('Disconnect',async()=>{
     if(busy)return;
     const old=session;
     clean();
     try{await request('disconnect',{},old);}catch{}
    })));
  }
  main.append(card);
  const panel=el('article');
  panel.append(el('h3','Who writes your answers?'),el('p',local?'Local · Your computer writes replies. If offline, it stops here.':'Hosted · OpenRouter writes replies using free routes.'));
  if(models.length){
   const choose=el('select');choose.setAttribute('aria-label','Installed local model');
   for(const n of models){const o=el('option',n);o.value=n;o.selected=n===model;choose.append(o);}
   choose.onchange=()=>{model=choose.value;};panel.append(choose);
  }
  const toggle=btn(local?'Use hosted chat':'Use local chat',secure(async()=>{
   if(switchMode(!local))dialog.close();
  }),true);
  toggle.disabled=!local&&(!session||!model);
  panel.append(row(toggle));
  const option=el('label'),check=el('input');check.type='checkbox';check.checked=review;
  check.onchange=()=>{review=check.checked;};
  option.append(check,' Allow a free AI reviewer to suggest passages in Local Research');
  panel.append(option,small('Off by default. Research sends only your public query for lookup. Reviewers see the public topic and public excerpts. Your PC decides what to use.'));
  const guide=el('details');const install=el('a','Install Ollama for Windows');install.href='https://ollama.com/download/windows';install.target='_blank';install.rel='noreferrer';
  guide.append(el('summary','Set up a local coding model'),install,el('p','In PowerShell, download a model once, then refresh this connection.'),el('code','ollama pull qwen2.5-coder:7b'),small('If your PC has limited memory, try qwen2.5-coder:3b. For chat without Blender, run the downloaded add-on with Python 3.10 or newer.'));
  guide.open=!model;panel.append(guide);main.append(panel);
 }
 // Shared plan and review path for Studio and main chat. The browser cannot
 // apply a plan. The existing add-on checks the revision again at approval.
 async function prepare(question,progress=updateStatus){
   if(!question||question.length>3000||redact(question))throw Error('Use up to 3,000 characters without passwords or access keys.');
   if(session)await sync();
   const snapshot=scene;
   const builtIn=simplePlan(question,snapshot?.selected);
   let result={plan:builtIn,revision:snapshot?.revision};
   if(!builtIn){
    if(!model||!snapshot)throw Error('Pair with Blender and a local model for custom requests. Try a quick action above.');
    progress('Planning on your PC with '+model+'…');
    result=await request('plan',{question,model});
    if(result.revision!==snapshot.revision)throw Error('Selection changed. Refresh before previewing again.');
   }
   const {plan,revision}=result;
   if(!Array.isArray(plan)||!plan.length||plan.some(op=>Object.values(op).some(v=>Array.isArray(v)&&!v.every(Number.isFinite))))throw Error('Invalid plan. Try a simpler request.');
   if(plan.some(op=>op.target&&op.color&&!snapshot.selected.find(o=>o.target===op.target)?.canColor))throw Error('Select a single-user mesh with at most one material to change colour.');
   return {plan,revision,snapshot,builtIn:!!builtIn,epoch:generation};
 }
 async function stage(prepared){
  if(prepared.epoch!==generation||!session||!prepared.snapshot)throw Error('Pair again and request a fresh preview.');
  if(pending)throw Error('Review the pending request in Blender before sending another.');
  const result=await request('stage',{plan:prepared.plan,revision:prepared.revision});
  if(!result?.queued)throw Error('No confirmation from Blender. Check the Nexus panel before retrying.');
  pending=true;
 }
 async function mainScene(task,progress,current,previewOnly){
  await valid();
  if(!current())return;
  const prepared=await prepare(task,progress);
  if(!current())return;
  const {plan,snapshot,builtIn}=prepared;
  const canvas=preview(plan,snapshot);
  let queued=false;
  if(snapshot&&!pending&&!previewOnly&&builtIn){
   await stage(prepared);
   queued=true;
  }
  return {canvas,plan,queued,pending,paired:!!session,active:!!snapshot,
   submit:async()=>{await valid();if(!current())throw Error('Request a fresh preview.');await stage(prepared);}};
 }
 async function reviewStatus(){
  const data=await request('status');
  pending=!!data.pending;
  return pending?'':String(data.status||'').slice(0,160);
 }
 function scenePage(seed=''){
  const card=el('article'),task=field('textarea','Describe a scene or edit…');
  task.rows=3;task.maxLength=3000;task.value=seed;
  const output=el('div',undefined,'ns-preview');
  const refresh=btn('Refresh selection',secure(async()=>{await sync();draw('scene',task.value);}));
  card.append(row(el('h3','Scene builder'),refresh),small('Back to chat returns to your conversation. You can leave Blender connected.'));
  if(!session){
   card.append(el('p','Try a preview now. Pair Blender to send the result.'),btn('Pair Blender',()=>draw('connect')));
  }else if(!scene){
   card.append(el('p','Start the add-on inside Blender in Object Mode. Refresh after selecting a mesh.'));
  }else{
   const selection=el('details');selection.append(el('summary',scene.selected.length?'Selected · '+scene.selected.map(o=>o.name).join(', '):'Select meshes to edit, then refresh'));
   for(const o of scene.selected)selection.append(small('#'+o.target+' '+o.name+' · XYZ '+o.location.map(x=>+x.toFixed(3)).join(', ')));
   selection.append(small('Up to 32 simple, unlocked XYZ meshes. Linked, parented, animated and modified objects are excluded.'));
   card.append(selection);
  }
  const prompt=label=>btn(label,()=>{task.value=label;output.replaceChildren();task.focus();});
  card.append(task,row(prompt('Build a desk'),prompt('Make selected red'),prompt('Move selected up 2')));
  task.addEventListener('input',()=>output.replaceChildren());
  const build=btn('Preview plan',secure(async()=>{
   output.replaceChildren();
   const question=task.value.trim();
   const prepared=await prepare(question);
   const {plan,snapshot,builtIn}=prepared;
   updateStatus('Preview ready. No changes applied.');
   const details=el('details');details.append(el('summary','Review '+plan.length+(plan.length===1?' operation':' operations')),el('pre',JSON.stringify(plan,null,2)));
   output.append(preview(plan,snapshot),small('Object bounds · '+(builtIn?'Built-in action':model)+' · Z up'),details);
   if(!session||!snapshot)return;
   const sendPlan=btn('Send to Blender for approval',secure(async()=>{
    await stage(prepared);
    sendPlan.disabled=true;
    updateStatus('Sent. In Blender, press N → Nexus → Apply reviewed changes. Refresh to see the result.');
   }),true);
   sendPlan.disabled=pending;
   output.append(sendPlan);requestAnimationFrame(()=>sendPlan.scrollIntoView({block:'nearest'}));
   if(pending)output.append(small('Review the pending request in Blender, then refresh.'));
  }),true);
  card.append(row(build,small(model?'Local · '+model:'Built-in actions · no AI needed')),output);
  main.append(card);
 }
 function teachPage(){
  const card=el('article');
  const question=field('textarea','Example question'),answer=field('textarea','Your preferred answer');
  question.maxLength=1500;answer.maxLength=4500;answer.rows=5;
  card.append(el('h3','Teach with examples'),el('p','Add your own corrections. Local chat can use up to three related examples. This guides answers without retraining weights. Examples stay in this tab until you reload or sign out. Export them to keep a copy.'),question,answer);
  const add=(q,a)=>{
   if(typeof q!=='string'||typeof a!=='string'||!q.trim()||!a.trim()||q.length>1500||a.length>4500||redact(q)||redact(a))throw Error('Check both fields and remove credentials.');
   if(exampleRows.length>=100)throw Error('This session already has 100 examples.');
   exampleRows.push({question:q.trim(),answer:a.trim()});
  };
  const save=btn('Add example',secure(async()=>{add(question.value,answer.value);draw('teach');}),true);
  const download=btn('Export JSONL',()=>{
   const a=el('a'),text=exampleRows.map(o=>JSON.stringify({messages:[{role:'user',content:o.question},{role:'assistant',content:o.answer}]})).join('\n');
   a.href=URL.createObjectURL(new Blob([text+'\n'],{type:'application/x-ndjson'}));a.download='nexus-examples.jsonl';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  });
  download.disabled=!exampleRows.length;
  const file=el('input');file.type='file';file.accept='.jsonl';file.hidden=true;
  file.onchange=secure(async()=>{
   const f=file.files[0];if(!f)return;if(f.size>1800000)throw Error('File too large.');
   const epoch=generation;
   const items=(await f.text()).trim().split(/\r?\n/).map(line=>JSON.parse(line).messages);
   if(!allowed()||generation!==epoch)return;
   const n=exampleRows.length;
   try{for(const m of items){
    if(m?.length!==2||m[0].role!=='user'||m[1].role!=='assistant')throw Error('Expected a user and assistant pair.');
    add(m[0].content,m[1].content);
   }}catch(e){exampleRows.length=n;throw e;}
   draw('teach');
  });
  card.append(row(save,download,btn('Import JSONL',()=>file.click())),file);
  card.append(small(exampleRows.length+(exampleRows.length===1?' example':' examples')+' in this tab'));
  exampleRows.forEach((r,i)=>card.append(row(el('span',r.question.slice(0,72)),btn('Remove',()=>{exampleRows.splice(i,1);draw('teach');}))));
  main.append(card);
 }
 let page='connect',returnAfterPair=false;
 function draw(name,seed=''){
  dialog.scrollTop=0;page=name;nav.replaceChildren();main.replaceChildren();
  for(const [id,text] of [['connect','Connection'],['scene','Blender'],['teach','Teach']]){
   const b=btn(text,()=>draw(id));b.setAttribute('aria-pressed',String(name===id));nav.append(b);
  }
  if(name==='scene')scenePage(seed);else if(name==='teach')teachPage();else connectPage();
 }
 async function open(task,fromChat=false){
  if(!allowed()||busy||dialog.open)return;
  returnAfterPair=fromChat;
  updateStatus(session?last:'Pairing is off. No scene is shared.');
  draw(task||session&&scene?'scene':'connect',typeof task==='string'?task:'');dialog.showModal();
  if(session)await secure(async()=>{await sync();if(dialog.open&&page==='scene')draw(page,typeof task==='string'?task:'');})();
 }
 async function reply(question,history,mode,attachment,style){
  await valid();
  if(!session||!model)throw Error('Local chat is offline. Reconnect your PC or choose Use hosted chat. Nothing was sent.');
  const searching=mode==='research';
  let sources=[],passages=[],webSearch;
  if(searching){
   if(attachment)throw Error('Remove attachments before starting a public search.');
   const evidence=await research(question,review);
   if(!evidence?.passages?.length)throw Error(evidence?.answers?.[0]?.answer||'No usable public passages came back. Try a different topic.');
   ({sources,passages,webSearch}=evidence);
  }
  const examples=searching?[]:pickExamples(exampleRows,question);
  const coding=mode==='engineering'||!!attachment||/\b(?:code|coding|programming|debug|script|python|javascript|typescript|luau|roblox|function|compile)\b/i.test(question);
  const candidates=[...new Set([...(coding?models.filter(n=>/coder|code/i.test(n)):[]),model,...models])].filter(Boolean);
  let failure;
  for(const selected of candidates.slice(0,3)){
   try{
    const data=await request('chat',{question,model:selected,history:searching?[]:history,passages,examples,attachment,style,coding});
    if(!data.answer)throw Error('No complete answer from the local model.');
    return {...data,sources,webSearch,model:selected,examples:examples.length};
   }catch(e){
    failure=e;
    if(!allowed()||!session||!/No complete answer|model unavailable|model not found/i.test(e.message))throw e;
   }
  }
  throw failure||Error('No installed local model is available.');
 }
 return {open,reply,mainScene,reviewStatus,connectionReport,clear:clean,toggleChat:()=>!busy&&!dialog.open&&switchMode(!local),
  get local(){return local;},get connected(){return !!session;},get model(){return model;}};
}
