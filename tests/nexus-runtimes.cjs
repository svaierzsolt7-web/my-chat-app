// Check pinned, public distribution files. This step reads bytes without executing them.
const crypto=require('node:crypto');
const urls={
  "py": "https://raw.githubusercontent.com/taybenlor/runno/af05728f02d907210d28587b4c32a306e79e312e/langs/python-3.11.3.wasm",
  "fs": "https://raw.githubusercontent.com/taybenlor/runno/af05728f02d907210d28587b4c32a306e79e312e/langs/python-3.11.3.tar.gz",
  "js": "https://raw.githubusercontent.com/taybenlor/runno/af05728f02d907210d28587b4c32a306e79e312e/langs/wasmedge_quickjs.wasm",
  "luau": "https://raw.githubusercontent.com/xNasuni/luau-web/32fe49f100dae9326ba7f11d3a477b820d153f23/src/index.js",
  "vm": "https://raw.githubusercontent.com/xNasuni/luau-web/32fe49f100dae9326ba7f11d3a477b820d153f23/src/lib/Luau.Web.Asyncify.js",
  "wasi": "https://cdn.jsdelivr.net/npm/@runno/wasi@0.10.3/dist/main.js",
  "esm": "https://cdn.jsdelivr.net/npm/@runno/wasi@0.10.3/+esm",
  "legacy": "https://cdn.jsdelivr.net/npm/@runno/wasi@0.9.0/dist/main.js",
  "zstd": "https://cdn.jsdelivr.net/npm/fzstd@0.1.1/esm/index.mjs"
};
Promise.all(Object.entries(urls).map(async([name,url])=>{
 const res=await fetch(url,{signal:AbortSignal.timeout(35000)});
 const b=Buffer.from(await res.arrayBuffer());
 console.log("RUNTIME",name,res.status,b.length,crypto.createHash('sha256').update(b).digest('hex'),res.headers.get('access-control-allow-origin'));
 if(['wasi','legacy','esm','vm'].includes(name)){
   const t=b.toString();
   console.log('MODULE',name,JSON.stringify([t.slice(0,95),t.slice(-130),t.match(/(?:from |import\()["'][^"']+["']/g)?.slice(0,5)]));
 }
})).catch(e=>{console.error(e.message);process.exitCode=1});
