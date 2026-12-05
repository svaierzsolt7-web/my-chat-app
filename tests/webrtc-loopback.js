// Called from Playwright against the loaded application. Two local peers exchange actual RTP.
async (relayPort) => {
    const config = relayPort ? {
        iceTransportPolicy: 'relay',
        iceServers: [{urls: 'turn:127.0.0.1:' + relayPort + '?transport=tcp', username: 'fixture', credential: 'fixture'}]
    } : {iceServers: []};
    const sender = {pc: new RTCPeerConnection(config)};
    const receiver = {pc: new RTCPeerConnection(config)};
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    let count = 0;
    const timer = setInterval(() => {
        ctx.fillStyle = count++ % 2 ? 'red' : 'blue';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }, 40);
    const [screen] = canvas.captureStream(25).getVideoTracks();
    const video = document.createElement('video');
    video.muted = true;
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    async function exchangeDescription(source, target, description) {
        await source.setLocalDescription(description);
        const deadline = performance.now() + 5000;
        while (source.iceGatheringState !== 'complete' && performance.now() < deadline) await wait(30);
        await target.setRemoteDescription(source.localDescription);
    }

    try {
        nxVP.screenHint = 'detail';
        sender.pc.addTransceiver('video', {direction: 'sendrecv'}); // Camera slot
        const screenSlot = sender.pc.addTransceiver(screen, {direction: 'sendrecv'});
        receiver.pc.ontrack = event => {
            if (event.transceiver.mid === screenSlot.mid) {
                video.srcObject = new MediaStream([event.track]);
                video.play().catch(() => {});
            }
        };
        await exchangeDescription(sender.pc, receiver.pc, await sender.pc.createOffer());
        await exchangeDescription(receiver.pc, sender.pc, await receiver.pc.createAnswer());
        await nxTuneSender({screen, peers: new Map([['viewer', sender]])}, sender, screenSlot, 'screen');

        const deadline = performance.now() + 12000;
        let sending, receiving;
        do {
            await wait(250);
            nxReadMediaStats(sender, await sender.pc.getStats());
            nxReadMediaStats(receiver, await receiver.pc.getStats());
            sending = sender.mediaStats.find(row => row.startsWith('Sending screen '));
            receiving = receiver.mediaStats.find(row => row.startsWith('Receiving screen '));
        } while (!receiving?.includes('packet loss') && performance.now() < deadline);
        if (!sending || !receiving) {
            const streams = peer => ({
                state: peer.pc.connectionState, rows: peer.mediaStats,
                slots: nxVideoSlots(peer).map(tx => [tx.mid, tx.currentDirection])
            });
            throw Error('Screen RTP missing: ' + JSON.stringify([streams(sender), streams(receiver)]));
        }
        const params = screenSlot.sender.getParameters();
        return {sending, receiving, preference: params.degradationPreference, maxBitrate: params.encodings[0].maxBitrate};
    } finally {
        clearInterval(timer);
        screen.stop();
        video.srcObject = null;
        sender.pc.close();
        receiver.pc.close();
    }
}
