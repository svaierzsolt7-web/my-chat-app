const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const assets = path.join(__dirname, '..', 'assets', 'decorations');
function readWebP(name) {
    const bytes = fs.readFileSync(path.join(assets, name));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
    const chunks = [];
    for (let offset = 12; offset + 8 <= bytes.length;) {
        const tag = bytes.toString('ascii', offset, offset + 4);
        const size = bytes.readUInt32LE(offset + 4);
        const end = offset + 8 + size;
        assert(end <= bytes.length);
        chunks.push([tag, bytes.subarray(offset + 8, end)]);
        offset = end + size % 2;
    }
    return {chunks, size: bytes.length};
}

for (const name of ['cycles-solar-crown', 'cycles-snow-bloom']) {
    const {chunks, size} = readWebP(name + '.webp');
    const header = chunks.find(([tag]) => tag === 'VP8X')[1];
    assert.equal(header.readUIntLE(4, 3) + 1, 336);
    assert.equal(header.readUIntLE(7, 3) + 1, 448);
    assert(header[0] & 0x10, 'alpha flag is set');
    assert.equal(chunks.find(([tag]) => tag === 'ANIM')[1].readUInt16LE(4), 1);
    const frames = chunks.filter(([tag]) => tag === 'ANMF');
    // libwebp combines consecutive fully transparent or identical frames.
    assert(frames.length >= 75);
    assert.equal(frames.reduce((sum, [, frame]) => sum + frame.readUIntLE(12, 3), 0), 8000);
    assert(size < 2_500_000);
    assert(!readWebP(name + '-still.webp').chunks.some(([tag]) => tag === 'ANIM'));
}

const compact = fs.readdirSync(assets).filter(name => name.endsWith('-compact.webp'));
assert.equal(compact.length, 12);
for (const name of compact) {
    const {chunks} = readWebP(name);
    const header = chunks.find(([tag]) => tag === 'VP8X')[1];
    assert(header.readUIntLE(4, 3) + 1 <= 80);
    assert(header.readUIntLE(7, 3) + 1 <= 80);
    assert.equal(chunks.find(([tag]) => tag === 'ANIM')[1].readUInt16LE(4), 0);
    assert(!readWebP(name.replace('.webp', '-still.webp')).chunks.some(([tag]) => tag === 'ANIM'));
}
console.log('Two eight-second Cycles WebPs and twelve compact loop/still pairs verified.');
