// Issue a short-lived Cloudflare TURN credential for the current voice session.
const origin = 'https://svaierzsolt7-web.github.io';
const cors = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
  'Vary': 'Origin'
};
function json(value: unknown, status = 200) {
  return Response.json(value, {status, headers: cors});
}

const allowedRoutes = new Set([
  'turn:turn.cloudflare.com:3478?transport=udp',
  'turn:turn.cloudflare.com:3478?transport=tcp',
  'turn:turn.cloudflare.com:80?transport=tcp',
  'turns:turn.cloudflare.com:5349?transport=tcp',
  'turns:turn.cloudflare.com:443?transport=tcp',
]);
const ttl = 3600;

Deno.serve(async (request: Request) => {
  const requestOrigin = request.headers.get('origin');
  if (requestOrigin !== null && requestOrigin !== origin) return json({error:'Origin not allowed'}, 403);
  if (request.method === 'OPTIONS') return new Response(null, {status:204, headers:cors});
  if (request.method !== 'POST') return json({error:'POST required'}, 405);
  const authorization = request.headers.get('authorization') || '';
  if (!/^Bearer [\w.-]{20,4096}$/.test(authorization)) return json({error:'Sign in first'}, 401);
  const reader = request.body?.getReader();
  if (!reader) return json({error:'Voice session required'}, 400);
  let session;
  try {
    let input = '';
    let size = 0;
    const decoder = new TextDecoder();
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 512) { void reader.cancel(); return json({error:'Invalid request'}, 413); }
      input += decoder.decode(value, {stream:true});
    }
    session = JSON.parse(input + decoder.decode())?.session;
  } catch {
    return json({error:'Invalid voice session'}, 400);
  } finally {
    reader.releaseLock();
  }
  if (typeof session !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(session)) {
    return json({error:'Invalid voice session'}, 400);
  }

  const base = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const key = Deno.env.get('CLOUDFLARE_TURN_KEY_ID');
  const keySecret = Deno.env.get('CLOUDFLARE_TURN_KEY_SECRET');
  if (!base || !anon || !key || !keySecret || Deno.env.get('NEXUS_TURN_ENABLED') !== 'true') {
    return json({error:'TURN is not configured'}, 503);
  }

  try {
    const gate = await fetch(base + '/rest/v1/rpc/nx_voice_turn_authorize', {
      method:'POST', redirect:'error', signal:AbortSignal.timeout(2500),
      headers:{Authorization:authorization, apikey:anon, 'Content-Type':'application/json'},
      body:JSON.stringify({p_session:session}),
    });
    if (!gate.ok) {
      const status = gate.status === 401 ? 401 : gate.status === 403 ? 403 : 503;
      return json({error:'Voice session authorization failed'}, status);
    }
    if (await gate.json() !== true) return json({error:'TURN request limit reached'}, 429);

    const provider = await fetch(
      'https://rtc.live.cloudflare.com/v1/turn/keys/' + encodeURIComponent(key) + '/credentials/generate',
      {
        method:'POST', redirect:'error', signal:AbortSignal.timeout(2500),
        headers:{Authorization:'Bearer ' + keySecret, 'Content-Type':'application/json'},
        body:JSON.stringify({ttl}),
      },
    );
    if (!provider.ok) return json({error:'TURN provider unavailable'}, 502);
    const {iceServers} = await provider.json();
    const servers = (Array.isArray(iceServers) ? iceServers : [iceServers]).flatMap(server => {
      const urls = [server?.urls].flat().filter(url => allowedRoutes.has(url));
      return urls.length && typeof server.username === 'string' && server.username &&
        typeof server.credential === 'string' && server.credential
        ? [{urls, username:server.username, credential:server.credential}] : [];
    });
    if (!servers.length) return json({error:'TURN provider returned no supported transports'}, 502);
    return json({iceServers:servers, ttl});
  } catch {
    return json({error:'TURN service temporarily unavailable'}, 503);
  }
});
