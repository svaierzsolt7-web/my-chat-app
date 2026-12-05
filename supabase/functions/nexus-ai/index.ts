// Paused until a self-hosted AI service is available. Historical implementation remains in Git.
const headers={'Access-Control-Allow-Origin':'https://svaierzsolt7-web.github.io','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
Deno.serve((req:Request)=>req.method==='OPTIONS'?new Response(null,{status:204,headers}):new Response(JSON.stringify({error:'Nexus AI is paused until self-hosting is available.'}),{status:410,headers}));
