const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {nxRenderHighlights}=require('../scripts/render-cinematic-highlights.cjs');
const root=path.resolve(__dirname,'../assets/decorations');
for(const theme of ["midnight_hare","snow_bloom","solar_crown","neon_phantom","ocean_bloom","royal_cathedral","outlaw_heat"]){
 const file='cinematic-'+theme.replaceAll('_','-'),expected=nxRenderHighlights(theme);
 const png=fs.readFileSync(path.join(root,file+'.png')),still=fs.readFileSync(path.join(root,file+'-still.png'));
 assert.deepEqual(png,Buffer.from(expected.animated));assert.deepEqual(still,Buffer.from(expected.still));assert(png.length<130000);assert(still.length<5000);
 assert(fs.readFileSync(path.join(root,file+'-art.webp')).subarray(8,12).toString()==='WEBP');
 let offset=8,count=0,frames=0,seq=0;
 while(offset<png.length){const len=png.readUInt32BE(offset),kind=png.subarray(offset+4,offset+8).toString(),data=png.subarray(offset+8,offset+8+len);offset+=12+len;
  if(kind==='IHDR'){assert.equal(data.readUInt32BE(0),112);assert.equal(data.readUInt32BE(4),112);assert.equal(data[9],6);}
  if(kind==='acTL'){assert.equal(data.readUInt32BE(0),48);assert.equal(data.readUInt32BE(4),0);}
  if(kind==='fcTL'){assert.equal(data.readUInt32BE(0),seq++);assert.equal(data.readUInt16BE(20),50);frames++;}
  if(kind==='IDAT'||kind==='fdAT'){
   if(kind==='fdAT')assert.equal(data.readUInt32BE(0),seq++);
   const raw=zlib.inflateSync(kind==='IDAT'?data:data.subarray(4));assert.equal(raw.length,112*449);
   for(let y=34;y<78;y++)for(let x=34;x<78;x++)if((x-56)**2+(y-56)**2<400)assert.equal(raw[y*449+1+x*4+3],0);
   count++;
  }
 }
 assert.equal(frames,48);assert.equal(count,48);
}
console.log('Seven transparent APNG loops and matching stills verified.');
