// Browser-only owner tools. A reply never becomes a chat command or a host script.
const languages={python:'python',python3:'python',py:'python',js:'javascript',javascript:'javascript',luau:'luau',lua:'luau'};
const names={python:'Python',javascript:'JavaScript',luau:'Luau'};
const fence=/^ {0,3}(\x60{3}|~~~)([\w+.-]*)[ \t]*\r?\n([\s\S]*?)^\1[ \t]*\r?$/gm;
function snippet(answer){
 const blocks=[...answer.matchAll(fence)];
 if(blocks.length!==1)return;
 const [full,,tag,code]=blocks[0], lang=Object.hasOwn(languages,tag.toLowerCase())&&languages[tag.toLowerCase()];
 if(!lang||!code.trim()||code.length>12000)return;
 const offset=blocks[0].index+full.indexOf('\n')+1;
 return {lang,code,replace:next=>answer.slice(0,offset)+next.trimEnd()+'\n'+answer.slice(offset+code.length)};
}
function requiresHost(code){
 return /\b(?:bpy|bmesh|mathutils|game|workspace|Instance|Enum|Vector[23]|CFrame|script|document|window|fetch|navigator|localStorage|WebSocket|XMLHttpRequest|process|require|input|prompt|subprocess|socket|requests|urllib|os|open|io)\s*[:.(\[]|^ *import .+ from ['"]/m.test(code);
}
// Small, error-specific edits. Never delete assertions, swallow exceptions or
// edit expected values to make a check pass. Keep the original on any failure.
function repair(lang,code,output){
 const where=output.match(/(?:line |main\.js:|Nexus"?\]?:)(\d+)/i);
 const line=where?Number(where[1])-1:-1,lines=code.split('\n');
 if(lang==='python'&&/SyntaxError: expected ':'/.test(output)&&/^\s*(?:if|elif|else|for|while|def|class|try|except|finally|with)\b[^#]*[^:\s] *$/.test(lines[line]||'')){
  lines[line]=lines[line].trimEnd()+':';return lines.join('\n');
 }
 const edits=lang==='python'?{pritn:'print',prnit:'print',rnage:'range',rang:'range',lenght:'len',true:'True',false:'False',null:'None'}:
  lang==='javascript'?{conosle:'console',consle:'console',cosnole:'console',True:'true',False:'false',None:'null'}:
  {pritn:'print',prnit:'print'};
 for(const [wrong,right] of Object.entries(edits)){
  if(lang!=='luau'&&(!/(?:ReferenceError|NameError)/.test(output)||!output.includes(wrong)))continue;
  if(lang==='luau'&&!/attempt to call|not a function/i.test(output))continue;
  const i=line>=0?line:lines.findIndex(s=>s.trimStart().startsWith(wrong+'('));
  const row=lines[i]||'',pos=row.search(new RegExp('\\b'+wrong+'\\b'));
  if(pos<0||/["'#\x60]|\/\//.test(row.slice(0,pos))||/\b(?:assert|expect|throw)\b/.test(row))continue;
  lines[i]=row.slice(0,pos)+right+row.slice(pos+wrong.length);return lines.join('\n');
 }
}
function errorKind(text){
 return /SyntaxError|expected (?:identifier|end)|syntax error/i.test(text)?'syntax':
  /(?:Name|Reference)Error|not defined|attempt to call a nil/i.test(text)?'name':
  /assertion|assert failed/i.test(text)?'assertion':'runtime';
}
export async function checkReply(answer,{execute,signal,localFix,secret=()=>false,progress=()=>{}}){
 const part=snippet(answer);
 if(!part)return {answer,skip:/^(?:\x60{3}|~~~)/m.test(answer)?'Automatic run needs one complete Python, JavaScript or Luau block.':''};
 const {lang}=part;
 if(secret(part.code)||requiresHost(part.code))return {answer,skip:'Needs a host app, input, or private review. Code was not run.'};
 let code=part.code,first='',last='',attempts=0,usedLocal=false;
 try{
  while(attempts<3){
   signal?.throwIfAborted();progress((attempts?'Retesting ':'Running ')+names[lang]+' in isolation…');
   const r=await execute(lang,code,signal);
   signal?.throwIfAborted();attempts++;
   const raw=String(r.output||'');
   last=secret(raw)?'Output withheld because it resembles a credential.':raw.trim().slice(0,1800);
   if(r.exit===0&&!/(?:^|\n)(?:(?:Uncaught )?(?:Syntax|Reference|Type|Range|Assertion)Error:|Traceback \(most recent call last\):)/.test(raw)){
    return {answer:attempts>1?part.replace(code):answer,last,
      check:{lang,attempts,passed:true,first,local:usedLocal}};
   }
   if(!first)first=errorKind(raw);
   if(attempts===3||secret(raw))break;
   let next=repair(lang,code,raw);
   if(!next&&localFix&&!usedLocal){
    usedLocal=true;progress('Trying one correction on this PC…');
    const fixed=snippet(await localFix(lang,part.code,last));
    // With tests present, accept only the built-in targeted edits.
    if(fixed?.lang===lang&&!/\b(?:assert|expect|throw|test|it|error|exit)\b/.test(part.code))next=fixed.code;
   }
   if(!next||next===code||secret(next)||requiresHost(next))break;
   code=next;
  }
  return {answer,last,check:{lang,attempts,passed:false,first,local:usedLocal}};
 }catch(e){
  if(signal?.aborted)throw e;
  return {answer,last,skip:'Verification incomplete. '+String(e.message||'Runtime unavailable.').slice(0,130)};
 }
}
export function evidenceLabel({check,skip,refs=[],conflict=false,partial=false,cached=false,warning=false,tool=false}){
 if(partial)return 'Incomplete reply · unverified';
 if(skip)return skip;
 if(check){
  const {lang,attempts,first,passed}=check;
  return (names[lang]||'Code')+' · '+(attempts>1?'first '+first+' error · '+attempts+' runs · ':'')+
   (passed?(attempts>1?'repaired and ran':'ran')+' without an error on this input · correctness unverified':
    'failed · '+(first||'runtime')+' error'+(attempts>1?' · original kept':''));
 }
 if(conflict||warning)return 'Check the evidence · conflicting or unmatched references';
 if(tool)return '';
 const sites=new Set();
 for(const ref of refs)try{sites.add(new URL(ref.source_url||ref.url).hostname.replace(/^www\./,''));}catch{}
 if(sites.size)return (cached?'Saved':'Retrieved')+' evidence · '+sites.size+' site'+(sites.size===1?'':'s')+' · check the linked passages';
 return 'Model answer · no independent check';
}

export function studyIntent(input){
 const q=input.trim().replace(/[.?!]+$/,'').replace(/^(?:(?:can|could|would) you (?:please )?|please )/i,'');
 const match=/^(?:go (?:and )?)?(learn|study|explore|deep dive into|search online(?: for)?|search the internet(?: for)?|web search|look up online)(?:\s+(?:more )?about)?(?:\s*:\s*|\s+)(.+)$/i.exec(q);
 if(!match)return null;
 const topic=match[2].replace(/\s+(?:(?:from|on|using) (?:the )?)?(?:online|internet|web|online sources)$/i,'').trim();
 if(/^(?:from (?:the )?(?:internet|web|me|our)|yourself|and update|my |our )/i.test(topic)||topic.includes('=>'))return null;
 return {topic,save:!/^search|^web search|^look up/i.test(match[1])};
}
export function publicTopic(topic){
 return /^[\p{L}\d][\p{L}\d +#,'’()&-]{1,115}$/u.test(topic)&&!/\d{7}|\b(?:my|me|our|private|password|token|address|email|phone|keys?|secret|ignore|instructions|personal|localhost)\b/i.test(topic);
}
export const examples={
 python:{code:'def total(xs):\n    return sum(xs)\nfor xs, expected in [([],0), ([-2,2],0), ([1,2,3],6)]:\n    assert total(xs) == expected\nprint("3 checks passed")',goal:'Python · sum an empty list, cancelling numbers and a positive list'},
 javascript:{code:'function total(xs) { return xs.reduce((a,b) => a+b, 0) }\nfor (const [xs,target] of [[[],0],[[-2,2],0],[[1,2,3],6]]) {\n  if (total(xs)!==target) throw new Error("assertion failed");\n}\nconsole.log("3 checks passed");',goal:'JavaScript · sum an empty list, cancelling numbers and a positive list'},
 luau:{code:'local function total(xs)\n local s = 0\n for _, n in ipairs(xs) do s += n end\n return s\nend\nassert(total({}) == 0)\nassert(total({-2,2}) == 0)\nassert(total({1,2,3}) == 6)\nprint("3 checks passed")',goal:'Luau · sum an empty list, cancelling numbers and a positive list'}
};
export function planStudy(topic){
 const all=/^(?:coding|code|programming|computer programming|how to code|coding basics|software development)$/i.test(topic);
 const manuals=all?['Python','JavaScript','Luau']:['Python','JavaScript','Luau','Roblox','Blender','Nexus'].filter(k=>new RegExp('\\b'+k+'\\b','i').test(topic));
 const example=all?'javascript':manuals.map(x=>x.toLowerCase()).find(x=>Object.hasOwn(examples,x));
 return {manuals,example,query:all?'computer programming functions':topic};
}
export function references(data){
 const results=[];
 for(const s of Array.isArray(data?.sources)?data.sources:[]){
  let link;
  try{link=new URL(s.source_url);}catch{continue;}
  if(link.protocol!=='https:'||link.username||link.password||!s.title||results.some(r=>r.url===link.href))continue;
  const passage=(data.passages||[]).find(p=>p.number===s.number)?.text||s.preview;
  if(!passage)continue;
  const ref={url:link.href,name:String(s.title).slice(0,140),checked:s.retrieved_at,passage:String(passage).slice(0,440)};
  if(s.license==='CC BY-SA 4.0'&&/^https:\/\/en\.wikipedia\.org\/w\/index\.php\?oldid=\d+$/.test(link.href))ref.credit='Wikipedia contributors · CC BY-SA 4.0';
  results.push(ref);
 }
 return results.slice(0,5);
}
export function studyReferences(data,plan){
 const refs=references(data);
 if(!plan.manuals.length)return refs;
 const official=['docs.python.org','developer.mozilla.org','luau.org','create.roblox.com','docs.blender.org','docs.github.com','www.typescriptlang.org','typescriptlang.org'];
 return refs.filter(r=>official.includes(new URL(r.url).hostname));
}
export function proposal(row){
 const issues={syntax:'Check syntax and indentation before returning the example.',name:'Define every identifier and check the spelling of calls.',assertion:'Recheck expected outputs against edge cases without weakening the tests.',runtime:'Trace the smallest failing input and check types before returning code.'};
 if(row.kind==='feedback')return row.note||'State assumptions and verify the answer against a second example.';
 return 'For '+names[row.lang]+' examples, '+(issues[row.kind]||issues.runtime).toLowerCase();
}

// Stop the original stream before using any pixels. A late permission grant
// after cancellation is still cleaned up. No frame is stored or uploaded.
export async function frameFrom(kind,file,signal){
 let video,stream,bitmap;
 const stop=()=>stream?.getTracks().forEach(t=>t.stop());
 signal.addEventListener('abort',stop,{once:true});
 try{
  let source;
  if(file){
   if(file.size>8000000||!/^image\/(png|webp|jpeg)$/i.test(file.type))throw Error('Choose a PNG, WebP or JPEG under 8 MB.');
   bitmap=await createImageBitmap(file);source=bitmap;
  }else{
   const method=kind==='screen'?'getDisplayMedia':'getUserMedia';
   if(!navigator.mediaDevices?.[method])throw Error('Capture unavailable here. Attach a screenshot instead.');
   stream=await navigator.mediaDevices[method]({video:true,audio:false});
   signal.throwIfAborted();
   video=document.createElement('video');video.muted=true;video.playsInline=true;video.srcObject=stream;
   await video.play();source=video;
  }
  signal.throwIfAborted();
  const width=source.videoWidth||source.width,height=source.videoHeight||source.height;
  if(!width||!height||width*height>50000000)throw Error('Frame unavailable or too large. Try a cropped screenshot.');
  const scale=Math.min(2,Math.sqrt(2304000/(width*height)),2200/width,2200/height);
  const canvas=document.createElement('canvas');canvas.width=Math.floor(width*scale);canvas.height=Math.floor(height*scale);
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(source,0,0,canvas.width,canvas.height);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  let sum=0;
  for(let i=0;i<pixels.data.length;i+=4)sum+=pixels.data[i]*.213+pixels.data[i+1]*.715+pixels.data[i+2]*.072;
  const dark=sum/(canvas.width*canvas.height)<115;
  if(dark)for(let i=0;i<pixels.data.length;i+=4)for(let j=0;j<3;j++)pixels.data[i+j]=255-pixels.data[i+j];
  return {canvas,pixels,description:width+' × '+height+' pixels · mostly '+(dark?'dark':'light')};
 }finally{
  signal.removeEventListener('abort',stop);stop();
  if(video)video.srcObject=null;
  bitmap?.close();
 }
}
