const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {nxRenderScene}=require('../scripts/render-articulated-scenes.cjs');
const dir=path.join(__dirname,'../assets/decorations');
const themes=['midnight_hare','snow_bloom','solar_crown','neon_phantom','ocean_bloom','royal_cathedral','outlaw_heat'];
function check(bytes,w,h,n,plays,delay,wear){
 let at=8,frames=0,dataFrames=0,sequence=0,first,changed=0;
 while(at<bytes.length){
  const size=bytes.readUInt32BE(at),type=bytes.subarray(at+4,at+8).toString(),d=bytes.subarray(at+8,at+8+size);at+=size+12;
  if(type==='IHDR'){assert.equal(d.readUInt32BE(),w);assert.equal(d.readUInt32BE(4),h);assert.equal(d[9],6);}
  if(type==='acTL'){assert.equal(d.readUInt32BE(),n);assert.equal(d.readUInt32BE(4),plays);}
  if(type==='fcTL'){assert.equal(d.readUInt32BE(),sequence++);assert.equal(d.readUInt16BE(20),delay);frames++;}
  if(type==='IDAT'||type==='fdAT'){
   if(type==='fdAT')assert.equal(d.readUInt32BE(),sequence++);
   const raw=zlib.inflateSync(type==='IDAT'?d:d.subarray(4));assert.equal(raw.length,h*(w*4+1));
   let clear=0,solid=0;
   for(let y=0;y<h;y++){assert.equal(raw[y*(w*4+1)],0);for(let x=0;x<w;x++){const a=raw[y*(w*4+1)+1+x*4+3];if(!a)clear++;else solid++;if(wear&&Math.hypot(x-w/2,y-h/2)<w*.29)assert.equal(a,0);}}
   assert(clear>w*h*.35);assert(solid>0);if(!first)first=raw;else if(!first.equals(raw))changed++;dataFrames++;
  }
 }
 assert.equal(frames,n);assert.equal(dataFrames,n);assert(changed>n*.8);
}
for(const id of themes)for(const wear of [true,false]){
 const name=(wear?'articulated-':'reveal-')+id.replaceAll('_','-'),generated=nxRenderScene(id,wear),bytes=fs.readFileSync(path.join(dir,name+'.png'));
 assert.deepEqual(bytes,Buffer.from(generated.animated));assert(bytes.length<(wear?120000:1600000));
 check(bytes,wear?112:144,wear?112:192,wear?48:120,wear?0:1,wear?50:67,wear);
 if(wear)assert.deepEqual(fs.readFileSync(path.join(dir,name+'-still.png')),Buffer.from(generated.still));
}
console.log('All fourteen articulated APNGs: frame data, alpha, timing, motion and deterministic source verified.');
