// Public, immutable runtime bytes only. No user input goes in these URLs.
// Runno WASI + CPython/QuickJS, Luau Web (Asyncify) and fzstd.
export const assets={
 // OCRAD.js by Kevin Kwok, based on GNU Ocrad. Loaded only for image input.
 // Source and licence https://github.com/antimatter15/ocrad.js
 "ocr":["https://cdn.jsdelivr.net/npm/ocrad.js@0.0.1/ocrad.js",1154934,
  "3ec7e65b6e11f68e1e68ee6eac4d7292441e6fcb1e802b928f5824e504d867fd"],
 "zstd": [
  "https://cdn.jsdelivr.net/npm/fzstd@0.1.1/esm/index.mjs",
  24407,
  "1a901fc5a58c349bbdb4f2aa1e688637ef56891ec58243a9f0cd863166b0d2a4"
 ],
 "wasi": [
  "https://cdn.jsdelivr.net/npm/@runno/wasi@0.10.3/dist/main.js",
  85058,
  "aeefc8c3977a3bdfe049deeb3bce6eabc85d4a7ed15ca33ea4ac26b1b4eebac0"
 ],
 "luau": [
  "https://raw.githubusercontent.com/xNasuni/luau-web/32fe49f100dae9326ba7f11d3a477b820d153f23/src/index.js",
  7258,
  "2e2c9b4d540d88a96ef7452c049ccdb4a2c47e976b56b95e0fb03409e70f8803"
 ],
 "fs": [
  "https://raw.githubusercontent.com/taybenlor/runno/af05728f02d907210d28587b4c32a306e79e312e/langs/python-3.11.3.tar.gz",
  4066590,
  "8c42694e45f2f1162114c70507c3da4c7cf983663e2b95660af521a9685d2a0c"
 ],
 "js": [
  "https://raw.githubusercontent.com/taybenlor/runno/af05728f02d907210d28587b4c32a306e79e312e/langs/wasmedge_quickjs.wasm",
  3974159,
  "85922baafd4385bc908d766989948df9ab28f8f0c8afd2ab6b35a4950570d0f6"
 ],
 "py": [
  "https://raw.githubusercontent.com/taybenlor/runno/af05728f02d907210d28587b4c32a306e79e312e/langs/python-3.11.3.wasm",
  20538911,
  "658cb6add2bbf8dfe84d67fb85430956d5a8b2b1d694d33432d654cdf048f813"
 ],
 "vm": [
  "https://raw.githubusercontent.com/xNasuni/luau-web/32fe49f100dae9326ba7f11d3a477b820d153f23/src/lib/Luau.Web.Asyncify.js",
  1309517,
  "996155e15e63e033f421a4b7ab220550070f55702bd30d0b56f537ebad00605e"
 ]
};

export async function asset(name,signal){
 const [url,length,hash]=assets[name];
 const res=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal});
 if(!res.ok)throw Error('Runtime download failed. Check your connection.');
 const bytes=await res.arrayBuffer();
 if(bytes.byteLength!==length||Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')!==hash)
  throw Error('The runtime failed verification. Nothing ran.');
 return bytes;
}

// Opaque origins cannot reliably import ES modules. Adapt only the exact
// distributions verified by asset() to a self-contained classic worker.
function bootstrap(parts){
 const take=k=>{const s=new TextDecoder().decode(parts[k]);delete parts[k];return s.replaceAll('import.meta.url','self.location.href');};
 let libs;
 if(parts.luau){
  // The pinned single-file distribution targets the Web build. Use its
  // browser loader in this dedicated worker. It needs no DOM or external file.
  const vm=take('vm').replace('export default Module;','')
   .replace('ENVIRONMENT_IS_WEB=!!globalThis.window','ENVIRONMENT_IS_WEB=true')
   .replace('ENVIRONMENT_IS_WORKER=!!globalThis.WorkerGlobalScope','ENVIRONMENT_IS_WORKER=false');
  const entry=take('luau');
  libs='const LuauState=(()=>{'+vm+'\nconst InternalLuauWasmModule=Module;\n'+entry.slice(entry.indexOf('var Luau ='),entry.lastIndexOf('export {'))+'\nreturn LuauState;})();';
 }else{
  const wasi=take('wasi'),name=wasi.match(/\b(\w+) as WASI\b/)?.[1];
  if(!name)throw Error('WASI runtime not recognised.');
  libs='const WASI=(()=>{'+wasi.slice(0,wasi.lastIndexOf('export {'))+'\nreturn '+name+';})();';
  if(parts.zstd)libs+='\nconst decodeZstd=(()=>{'+take('zstd').replace(/^export /gm,'')+'\nreturn decompress;})();';
 }
 return libs+'\n('+sandboxWorker.toString()+')()';
}
// This entire function runs in a disposable worker. Snippets are messages,
// never concatenated into the worker source.
function sandboxWorker(){
 const text=new TextDecoder();
 async function virtualFiles(bytes){
  const data=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const files=Object.create(null),now=new Date();
  function field(i,n){return text.decode(data.subarray(i,i+n)).split('\0')[0];}
  for(let i=0;i+512<=data.length;){
   const file=field(i,100);
   if(!file)break;
   const len=parseInt(field(i+124,12).trim(),8),prefix=field(i+345,155);
   if(!Number.isSafeInteger(len)||len<0||i+512+len>data.length)throw Error('Invalid Python library.');
   if(data[i+156]===48||!data[i+156]){
    const path='/'+(prefix?prefix+'/':'')+file.replace(/^(?:\.?\/)+/,'');
    files[path]={path,timestamps:{access:now,change:now,modification:now},mode:'binary',content:data.slice(i+512,i+512+len)};
   }
   i+=512+Math.ceil(len/512)*512;
  }
  return files;
 }
 // Convert only Zstandard chunks for the Python reader. Keep the original
 // header and LZ4 blocks. The input and output stay inside this worker.
 async function modelBytes(parts){
  const data=new DataView(parts.model),limit=24*1024*1024;
  const out=new Uint8Array(limit);let pos=32,at=32,count=0,total=0;
  out.set(new Uint8Array(parts.model,0,32));
  while(pos<data.byteLength){
   const packed=data.getUint32(pos+4,true),size=data.getUint32(pos+8,true);
   const bytes=packed||size;
   total+=size;
   if(total>limit||++count>15000||pos+16+bytes>data.byteLength)throw Error('Invalid or oversized Roblox model.');
   out.set(new Uint8Array(parts.model,pos,16),at);
   const body=new Uint8Array(parts.model,pos+16,bytes);
   if(packed>=4&&data.getUint32(pos+16,true)===0xfd2fb528){
    const raw=decodeZstd(body,new Uint8Array(size));
    if(raw.byteLength!==size)throw Error('Could not decode Roblox data.');
    out.fill(0,at+4,at+8);out.set(raw,at+16);at+=16+size;
   }else{out.set(body,at+16);at+=16+bytes;}
   pos+=16+bytes;
  }
  return out.subarray(0,at);
 }
 self.onmessage=async({data:{lang,code,parts}})=>{
  let output='',cut=false;
  const emit=value=>{
   const next=String(value);
   if(next.length+output.length>12000)cut=true;
   output+=next.slice(0,12000-output.length);
  };
  let exit=0;
  try{
   if(lang==='luau'){
    const log=(...values)=>emit(values.map(String).join('\t')+'\n');
    const vm=await LuauState.createAsync({print:log,warn:log});
    postMessage({ready:true});
    try{const values=await vm.loadstring(code,'Nexus',true)();if(values?.length)log(...values);}
    finally{vm.destroy();}
   }else{
    const py=lang==='python',file=py?'/main.py':'/main.js';
    const fs=py?await virtualFiles(parts.fs):Object.create(null);
    const now=new Date();
    fs[file]={path:file,mode:'string',content:code,timestamps:{access:now,modification:now,change:now}};
    if(parts.model)fs['/input.rbxm']={path:'/input.rbxm',mode:'binary',content:await modelBytes(parts),timestamps:fs[file].timestamps};
    const runtime=new WASI({fs,args:[py?'python':'quickjs',file],env:{},stdin:()=>null,stdout:emit,stderr:emit});
    const module=await WebAssembly.instantiate(py?parts.py:parts.js,runtime.getImportObject());
    postMessage({ready:true});
    exit=runtime.start(module).exitCode;
   }
  }catch(e){exit=1;emit('\n'+String(e?.message||e).slice(0,1024));}
  postMessage({exit,output:output+(cut?'\n[Output truncated]':'')});
 };
}
// The parent and frame have different origins. A private channel carries only
// one run. The blob worker inherits this frame's network-denying policy.
function isolatedFrame(){
 window.addEventListener('message',event=>{
  if(event.source!==parent||event.ports.length!==1)return;
  const port=event.ports[0];
  const url=URL.createObjectURL(new Blob([event.data.bootstrap],{type:'text/javascript'}));
  let worker,done=false,timer;
  function finish(data){
   if(done)return;
   done=true;clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(url);port.postMessage(data);
  }
  try{
   worker=new Worker(url);
   timer=setTimeout(()=>finish({error:'Interpreter startup timed out.'}),18000);
   worker.onmessage=({data})=>{
    if(data.ready){
     clearTimeout(timer);timer=setTimeout(()=>finish({error:'Execution stopped after 3 seconds.'}),3000);
    }else finish(data);
   };
   worker.onerror=e=>finish({error:'The browser could not start the isolated runtime. '+String(e.message||'').slice(0,120)});
   const {parts,code,lang}=event.data;
   worker.postMessage({parts,code,lang},Object.values(parts));
  }catch{finish({error:'This browser cannot start a sandbox.'});}
 },{once:true});
}
export async function inspectRoblox(file,signal){
 if(!file||file.size<32||file.size>8*1024*1024)throw Error('Choose a binary Roblox model or place up to 8 MB.');
 const data=await file.arrayBuffer();
 const magic=[60,114,111,98,108,111,120,33,137,255,13,10,26,10,0,0];
 if(!magic.every((v,i)=>new Uint8Array(data)[i]===v))throw Error('Expected a Roblox binary file, version 0.');
 const parser=await fetch(new URL('integrations/roblox/inspect_model.py?v=1',import.meta.url),{signal,credentials:'omit',redirect:'error'});
 if(!parser.ok)throw Error('The model inspector is unavailable.');
 return isolated('python',await parser.text(),signal,data);
}
export function execute(lang,code,signal){return isolated(lang,code,signal);}
async function isolated(lang,code,signal,model){
 if(!['python','javascript','luau'].includes(lang)||typeof code!=='string'||!code.trim()||code.length>24000)
  throw Error('Supply a Python, JavaScript or Luau snippet up to 24,000 characters.');
 const names=lang==='luau'?['luau','vm']:lang==='python'?['wasi','py','fs']:['wasi','js'];
 const deadline=AbortSignal.timeout(50000);
 const stop=signal?AbortSignal.any([signal,deadline]):deadline;
 const parts=Object.fromEntries(await Promise.all(names.map(async name=>[name,await asset(name,stop)])));
 if(model){parts.model=model;parts.zstd=await asset('zstd',stop);}
 const trusted=bootstrap(parts);
 stop.throwIfAborted();
 return launch(trusted,parts,code,lang,stop);
}
// No image bytes enter a script or URL. Only the pinned legacy OCR library
// needs generated functions. Keep that permission out of the code runtimes.
export async function inspectImage(image,signal){
 const stop=AbortSignal.any([signal,AbortSignal.timeout(25000)]);
 const {width,height,data}=image;
 if(!(data instanceof Uint8ClampedArray)||data.byteLength!==width*height*4||width*height>2400000)throw Error('Image too large.');
 const lib=new TextDecoder().decode(await asset('ocr',stop));
 stop.throwIfAborted();
 const trusted=lib+'\nself.onmessage = '+function({data:{parts,code}}){
  try{
   postMessage({ready:true});
   const output=OCRAD({width:code.width,height:code.height,data:new Uint8ClampedArray(parts.pixels)});
   postMessage({exit:0,output:String(output||'').slice(0,5000)});
  }catch{postMessage({error:'Could not read the text.'});}
 }.toString();
 return launch(trusted,{pixels:data.slice().buffer},{width,height},'ocr',stop,true);
}
function launch(trusted,parts,code,lang,stop,ocr=false){
 const frame=document.createElement('iframe'),{port1,port2}=new MessageChannel();
 frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';
 frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src \'none\'; worker-src blob:; script-src \'unsafe-inline\' \'wasm-unsafe-eval\' blob:; base-uri \'none\'; form-action \'none\'"><script>('+isolatedFrame.toString()+')()<\/script>';
 if(ocr)frame.srcdoc=frame.srcdoc.replace(" 'wasm-unsafe-eval' "," 'unsafe-eval' ");
 return new Promise((resolve,reject)=>{
  const end=data=>{
   stop.removeEventListener('abort',abort);port1.close();port2.close();frame.remove();
   if(data?.error)reject(Error(data.error));
   else if(!Number.isInteger(data?.exit)||typeof data.output!=='string')reject(Error('No execution result.'));
   else resolve({exit:data.exit,output:data.output.slice(0,12100)});
  };
  const abort=()=>end({error:'Run cancelled or timed out.'});
  stop.addEventListener('abort',abort,{once:true});
  port1.onmessage=event=>end(event.data);
  frame.onload=()=>{
   try{frame.contentWindow.postMessage({bootstrap:trusted,parts,code,lang},'*',[port2,...Object.values(parts)]);}
   catch{end({error:'Unable to initialise isolated worker.'});}
  };
  document.body.append(frame);
 });
}
