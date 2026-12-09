// Run in separate Chromium contexts with the existing polling shape and a loopback-only TCP relay.
async ({id, port}) => {
    const ctx = new AudioContext();
    await ctx.resume();
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = 0.15;
    tone.frequency.value = id === 'a' ? 440 : 660;
    const output = ctx.createMediaStreamDestination();
    tone.connect(gain).connect(output);
    tone.start();

    user = {id: 'fixture-' + id};
    nxRefreshCall = () => {};
    const v = voice = {
        id, peers: new Map(), stream: output.stream, audioCtx: ctx, iceServers: [],
        relayEnabled: false, preferOpus: false, muted: false, deafened: false,
    };
    window.relayFixture = v;
    window.relayFixtureVideo = color => {
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 180;
        const paint = canvas.getContext('2d');
        let frame = 0;
        setInterval(() => {
            paint.fillStyle = frame++ % 2 ? color : 'black';
            paint.fillRect(0, 0, 320, 180);
        }, 40);
        return canvas.captureStream(25).getVideoTracks()[0];
    };
    voiceIceConfig = async () => ({
        iceServers: [{urls: 'turn:127.0.0.1:' + port + '?transport=tcp', username: 'fixture', credential: 'fixture'}],
        relayEnabled: true,
        relayWarning: '',
    });
    rpc = async (name, args) => {
        if (!['nx_voice_signal', 'nx_voice_poll_media'].includes(name)) return;
        const response = await fetch('/relay-test/' + name, {
            method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(args)
        });
        return response.json();
    };
    v.timer = setInterval(() => voicePoll(v), 150);
}
