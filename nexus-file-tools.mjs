// Browser-only tools. No network calls, script evaluation or HTML rendering.
export function parseCsv(text) {
 const rows=[];
 let row=[],field='',quoted=false,closed=false;
 const finishField=()=>{row.push(field);field='';closed=false;};
 const finishRow=()=>{
  if(row.length||field||closed){finishField();rows.push(row);}
  row=[];
 };
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){
   if(c!=='"')field+=c;
   else if(text[i+1]==='"'){field+='"';i++;}
   else {quoted=false;closed=true;}
  }else if(c===',')finishField();
  else if(c==='\r'||c==='\n'){
   if(c==='\r'&&text[i+1]==='\n')i++;
   finishRow();
  }else if(!field&&!closed&&c==='"')quoted=true;
  else if(closed||c==='"')throw Error('Unexpected quote or text after a quoted field. Check the CSV.');
  else field+=c;
 }
 if(quoted)throw Error('A quoted field is missing its closing quote.');
 finishRow();
 if(rows.length<2)throw Error('Include a header and at least one data row.');
 const [headers,...values]=rows;
 if(headers.length>100||values.length>5000)throw Error('Use up to 100 columns and 5,000 rows for a chart.');
 if(values.some(row=>row.length!==headers.length))throw Error('The rows have different numbers of fields. Check commas and quotes.');
 return {headers,values};
}

const number=new Intl.NumberFormat('en-GB',{maximumSignificantDigits:10});
export function summariseCsv(text) {
 const {headers,values}=parseCsv(text.replace(/^\uFEFF/,''));
 const stats=[];
 for(const [i,name] of headers.entries()){
  const cells=values.map(row=>row[i].trim());
  const present=cells.filter(Boolean);
  if(!present.length||!present.every(cell=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(cell)))continue;
  const series=present.map(Number);
  const sum=series.reduce((s,v)=>s+v,0);
  if(!Number.isFinite(sum))throw Error('A value is too large for this chart.');
  stats.push({i,label:name.trim()||'Column '+(i+1),sum,mean:sum/series.length,
   min:Math.min(...series),max:Math.max(...series),missing:cells.length-series.length});
 }
 const intro=values.length+' data rows · '+headers.length+' columns · '+stats.length+' numeric';
 const lines=stats.map(s=>s.label+' — total '+number.format(s.sum)+', average '+number.format(s.mean)+
   ', range '+number.format(s.min)+' to '+number.format(s.max)+', '+s.missing+' blank');
 const summary=[intro,...lines].join('\n');
 return {summary,stats,values};
}

function csvChart({stats,values}){
 const wrap=document.createElement('section');
 wrap.className='nxa-card';
 const pick=document.createElement('select');
 pick.setAttribute('aria-label','Chart column');
 pick.style.cssText='color:inherit;background:#222530;max-width:100%;padding:7px';
 for(const s of stats)pick.add(new Option(s.label,String(s.i)));
 const rows=document.createElement('div');
 const label=document.createElement('small');
 label.textContent='First '+Math.min(values.length,20)+' rows · averages exclude blanks';
 const draw=()=>{
  rows.replaceChildren();
  const col=Number(pick.value);
  const data=values.slice(0,20);
  const max=Math.max(...data.map(r=>Math.abs(Number(r[col]))))||1;
  for(const [index,row] of data.entries()){
   const line=document.createElement('div');
   line.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) 45% minmax(0,1fr);gap:6px;align-items:center;margin:5px 0';
   const name=document.createElement('span'),value=document.createElement('span');
   name.textContent=col!==0&&row[0]?row[0].slice(0,48):'Row '+(index+1);
   const track=document.createElement('span'),bar=document.createElement('span');
   const n=Number(row[col]),pct=Math.abs(n)/max*50;
   track.style.cssText='height:12px;background:linear-gradient(to right,#252834 49.5%,#a6aabd 49.5% 50.5%,#252834 50.5%);border-radius:3px';
   bar.style.cssText='display:block;height:100%;border-radius:3px;background:'+(n<0?'#ffad85':'#a595ff');
   bar.style.width=pct+'%';bar.style.marginLeft=(n<0?50-pct:50)+'%';
   value.textContent=row[col].trim()?number.format(n):'blank';
   track.append(bar);line.append(name,track,value);rows.append(line);
  }
 };
 pick.onchange=draw;draw();wrap.append(pick,label,rows);
 return wrap;
}

// Insert whitespace only. Never round long integer literals or collapse duplicate keys.
export function formatJson(text){
 try{JSON.parse(text);}catch{throw Error('Invalid JSON. Check the brackets, commas and quotes.');}
 const tokens=text.match(/"(?:[^"\\]|\\.)*"|[^\s]/g);
 let depth=0,out='',prev='';
 const indent=()=>{if(depth>64)throw Error('Use a JSON file with at most 64 levels.');return '\n'+'  '.repeat(depth);};
 for(const t of tokens){
  if(t==='}'||t===']'){
   depth--;
   if(prev!=='{'&&prev!=='[')out+=indent();
  }else if(prev==='{'||prev==='['||prev===',')out+=indent();
  out+=t===':'?': ':t;prev=t;
  if(t==='{'||t==='[')depth++;
  if(out.length>1000000)throw Error('The formatted file is too large.');
 }
 return out+'\n';
}

export function fileReply(question,file,turns){
 const q=question.trim().toLowerCase().replace(/^(?:(?:can|could) you )?(?:please )?/,'').replace(/[?.!]+$/,'');
 if(file){
  if(/^(?:analyse|analyze|summari[sz]e|chart|graph|plot|visuali[sz]e|make a chart (?:of|from)) (?:(?:this|the|my|attached) )*(?:csv|file|data)(?: file)?$/.test(q)&&/\.csv$/i.test(file.name)){
   const report=summariseCsv(file.text);
   return {answer:report.summary+(report.stats.length?'':'\nNo numeric columns found.'),chart:report.stats.length?csvChart(report):null,
    downloads:[['Nexus-summary.txt',report.summary]]};
  }
  if(/^(?:format|pretty[ -]?print|indent) (?:(?:this|the|my|attached) )*(?:json|file)(?: file)?$/.test(q)&&/\.json$/i.test(file.name)){
   const pretty=formatJson(file.text);
   return {answer:'Valid JSON. The download preserves the original values.',downloads:[['Nexus-formatted.json',pretty]]};
  }
  return null;
 }
 if(/^(?:download|save|export) (?:this |the |my )?(?:chat|conversation)(?: as (?:markdown|md))?$/.test(q)){
  if(!turns.length)throw Error('There are no messages in the current chat scope to export.');
  return {answer:'Export of the current chat scope. Temporary tool previews and file attachments are excluded.',
   downloads:[['Nexus-chat.md',turns.map(t=>'## '+(t.role==='user'?'You':'Nexus')+'\n\n'+t.content).join('\n\n')+'\n']]};
 }
 const reply=turns.findLast(t=>t.role==='assistant');
 if(/^(?:download|save|export) (?:the |that |your |this )?(?:last )?(?:reply|answer|response)(?: as (?:markdown|md|text|txt))?$/.test(q)){
  if(!reply)throw Error('There is no reply in this chat to export.');
  return {answer:'Saved reply ready to download.',downloads:[['Nexus-answer.'+(/(?:text|txt)$/.test(q)?'txt':'md'),reply.content]]};
 }
 if(/^(?:download|save|export) (?:the |that |your |this )?(?:last )?code(?: blocks?)?$/.test(q)){
  const extensions=new Map(Object.entries({javascript:'js',js:'js',python:'py',py:'py',typescript:'ts',ts:'ts',json:'json',lua:'lua',luau:'luau',sql:'sql',css:'css',cpp:'cpp',java:'java',rust:'rs',go:'go'}));
  const blocks=[...(reply?.content||'').matchAll(/^ {0,3}(```|~~~)([\w+-]*)[^\n]*\n([\s\S]*?)^ {0,3}\1[ \t]*\r?$/gm)];
  if(!blocks.length)throw Error('The last reply has no complete fenced code block.');
  return {answer:'Review the source before running it. Nexus has not executed this code.',
   downloads:blocks.map((m,i)=>['Nexus-code-'+(i+1)+'.'+(extensions.get(m[2].toLowerCase())||'txt'),m[3]])};
 }
 return null;
}
