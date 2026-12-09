const assert = require('node:assert/strict');
const fs = require('node:fs');
const {stripTypeScriptTypes} = require('node:module');
const path = require('node:path');

const root = path.join(__dirname, '..');
const edge = stripTypeScriptTypes(fs.readFileSync(path.join(root, 'supabase/functions/nexus-turn/index.ts'), 'utf8'));
const origin = 'https://svaierzsolt7-web.github.io';
const session = '00000000-0000-4000-8000-000000000001';
const env = new Map([
    ['SUPABASE_URL', 'https://supabase.test'],
    ['SUPABASE_ANON_KEY', 'fixture-publishable'],
    ['CLOUDFLARE_TURN_KEY_ID', 'fixture-id'],
    ['CLOUDFLARE_TURN_KEY_SECRET', 'fixture-secret'],
    ['NEXUS_TURN_ENABLED', 'true'],
]);
const tls = 'turns:turn.cloudflare.com:443?transport=tcp';
const tcp = 'turn:turn.cloudflare.com:3478?transport=tcp';
let handler, gate, calls = [];
new Function('Deno', 'fetch', edge)({
    serve: fn => { handler = fn; },
    env: {get: name => env.get(name)},
}, async (url, options) => {
    calls.push([url, options]);
    if (url.startsWith('https://supabase.test/')) return Response.json(gate.body, {status:gate.status});
    return Response.json({iceServers: {urls: [tls, tcp, 'turn:other.test:1234'], username:'temp', credential:'short-lived'}});
});

function request(body, extra = {}) {
    return new Request('https://supabase.test/functions/v1/nexus-turn', {
        method:'POST', body: JSON.stringify(body),
        headers:{origin, authorization:'Bearer fixture.token.for.voice.relay', ...extra},
    });
}

async function verifyEdge() {
    assert.equal((await handler(request({session}, {origin:'https://other.test'}))).status, 403);
    assert.equal((await handler(request({session}, {authorization:''}))).status, 401);
    assert.equal((await handler(request({session:'wrong'}))).status, 400);
    env.set('NEXUS_TURN_ENABLED', 'false');
    assert.equal((await handler(request({session}))).status, 503);
    assert.deepEqual(calls, []);
    env.set('NEXUS_TURN_ENABLED', 'true');

    gate = {status:403, body:{}};
    assert.equal((await handler(request({session}))).status, 403);
    assert.equal(calls.length, 1);
    assert.deepEqual(JSON.parse(calls[0][1].body), {p_session:session});
    gate = {status:200, body:false};
    assert.equal((await handler(request({session}))).status, 429);
    assert.equal(calls.length, 2);

    gate.body = true;
    const response = await handler(request({session}));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(calls[3][0], 'https://rtc.live.cloudflare.com/v1/turn/keys/fixture-id/credentials/generate');
    assert.equal(calls[3][1].headers.Authorization, 'Bearer fixture-secret');
    assert.deepEqual(await response.json(), {
        iceServers: [{urls:[tls, tcp], username:'temp', credential:'short-lived'}], ttl:3600,
    });
}

async function verifyIceOrdering() {
    const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
    const helpers = app.slice(app.indexOf('function nxIceMatches('), app.indexOf('async function voicePoll(v)'));
    const {nxApplyVoiceIce, nxAcceptVoiceSdp} = new Function(helpers + ';return {nxApplyVoiceIce,nxAcceptVoiceSdp};')();
    const accepted = [];
    const pc = {
        remoteDescription: null,
        async setRemoteDescription(description) { this.remoteDescription = description; },
        async addIceCandidate(candidate) { accepted.push(candidate.usernameFragment); },
    };
    const p = {pc, remoteRound:null, retiredRounds:new Set(), candidates:[], tagged:true};
    const first = session;
    const second = '00000000-0000-4000-8000-000000000002';
    const submit = (round, usernameFragment) => nxApplyVoiceIce(p, {round, candidate:{usernameFragment}});
    await submit(first, 'old');
    assert.deepEqual(accepted, []);
    await nxAcceptVoiceSdp(p, {sdp:'a=ice-ufrag:old\r\n'}, first);
    assert.deepEqual(accepted, ['old']);
    await submit(second, 'next');
    await nxAcceptVoiceSdp(p, {sdp:'a=ice-ufrag:next\r\n'}, second);
    await submit(first, 'old');
    await submit(second, 'old');
    assert.deepEqual(accepted, ['old', 'next']);
    assert.equal(p.candidates.length, 0);
}

Promise.all([verifyEdge(), verifyIceOrdering()]).then(() => {
    console.log('PASS: TURN credential auth, quota, transport filtering, and ICE generation ordering');
}).catch(error => {
    console.error(error);
    process.exitCode = 1;
});
