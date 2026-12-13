/* Offline transparent cinematic highlight renderer. Node-compatible, no runtime dependency. */
function nxRenderHighlights(theme) {
 const W=112,H=112,N=48;
 const themes={
  midnight_hare:{rgb:[189,156,255],secondary:[246,223,255],phase:.2},
  snow_bloom:{rgb:[96,205,255],secondary:[224,250,255],phase:.7},
  solar_crown:{rgb:[255,143,30],secondary:[255,238,173],phase:1.1},
  neon_phantom:{rgb:[99,67,255],secondary:[58,249,255],phase:1.8},
  ocean_bloom:{rgb:[44,209,224],secondary:[221,255,246],phase:2.3},
  royal_cathedral:{rgb:[174,105,255],secondary:[255,220,148],phase:2.9},
  outlaw_heat:{rgb:[255,55,62],secondary:[255,209,160],phase:3.5}
 };
 const cfg=themes[theme];if(!cfg)throw Error('Unknown theme');
 const ascii=s=>Array.from(s,c=>c.charCodeAt(0)),be=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255],short=n=>[(n>>>8)&255,n&255];
 const crcTable=Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0;});
 function crc(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
 function chunk(type,data){const a=ascii(type).concat(Array.from(data));return be(data.length).concat(a,be(crc(a)));}
 // zlib fixed Huffman; runs encoded as distance-1 backreferences.
 const lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],le=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
 function zip(data){
  const out=[0x78,0x01];let bits=0,n=0;
  const put=(v,k)=>{bits|=v<<n;n+=k;while(n>=8){out.push(bits&255);bits>>>=8;n-=8;}};
  const rev=(v,k)=>{let r=0;while(k--)r=(r<<1)|(v&1),v>>>=1;return r;};
  const sym=s=>{let v,k;if(s<144){v=s+48;k=8;}else if(s<256){v=s-144+400;k=9;}else if(s<280){v=s-256;k=7;}else{v=s-280+192;k=8;}put(rev(v,k),k);};
  put(1,1);put(1,2);
  for(let i=0;i<data.length;){let run=0;if(i&&data[i]===data[i-1])while(run<258&&i+run<data.length&&data[i+run]===data[i-1])run++;
   if(run>=3){let k=lb.length-1;while(lb[k]>run)k--;sym(257+k);if(le[k])put(run-lb[k],le[k]);put(0,5);i+=run;}
   else{sym(data[i]);i++;}
  }
  sym(256);if(n)out.push(bits&255);
  let a=1,b=0;for(const v of data){a=(a+v)%65521;b=(b+a)%65521;}out.push(...be((b<<16)|a));return out;
 }
 function pixels(t){
  const arr=new Float32Array(W*H*4),pi=Math.PI*2;
  function light(x,y,size,power,color,angle,star){
   const extent=Math.ceil(size*3.3),cs=Math.cos(angle),sn=Math.sin(angle);
   for(let yy=Math.max(0,Math.floor(y-extent));yy<Math.min(H,Math.ceil(y+extent));yy++)for(let xx=Math.max(0,Math.floor(x-extent));xx<Math.min(W,Math.ceil(x+extent));xx++){
    const dx=xx+.5-x,dy=yy+.5-y,r2=(dx*dx+dy*dy)/(size*size);
    const u=(dx*cs+dy*sn)/size,v=(-dx*sn+dy*cs)/size;
    const glow=Math.exp(-r2*1.35)*.24,core=Math.exp(-r2*10)*.9;
    const rays=star?(.32*Math.exp(-Math.abs(u)*1.8-v*v*48)+.26*Math.exp(-Math.abs(v)*2.5-u*u*48)):0;
    const a=Math.min(.98,power*(glow+core+rays));if(a<.006)continue;
    const i=(yy*W+xx)*4,old=arr[i+3],na=a+old*(1-a),wh=Math.min(1,core*1.25+rays*.5);
    for(let c=0;c<3;c++)arr[i+c]=( (color[c]*(1-wh)+255*wh)*a+arr[i+c]*old*(1-a))/na;
    arr[i+3]=na;
   }
  }
  for(let j=0;j<4;j++){
   const a=pi*(t*(j%2?-.5:1)+j/4)+cfg.phase;
   // Half-speed arcs use a symmetric pulse so the seam remains clean.
   const angle=j%2?pi*(-t+j/4)+cfg.phase:a;
   const pulse=Math.pow(.5+.5*Math.cos(pi*(t+j*.23)),3);
   const rr=43+2*Math.sin(angle*3+cfg.phase),x=56+Math.cos(angle)*rr,y=56+Math.sin(angle)*rr;
   light(x,y,3.0+j*.25,.28+.57*pulse,j%2?cfg.secondary:cfg.rgb,angle+.65,true);
  }
  for(let j=0;j<10;j++){
   const angle=pi*(t+j*.61803398875)+cfg.phase,rr=43+(j%3)*3+1.7*Math.sin(pi*(t*2+j*.17));
   const power=.12+.50*Math.pow(.5+.5*Math.sin(pi*(t*2+j*.31)),4);
   light(56+Math.cos(angle)*rr,56+Math.sin(angle)*rr,.75+(j%3)*.35,power,j%2?cfg.secondary:cfg.rgb,angle,false);
  }
  const out=new Uint8Array(H*(1+W*4));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=(y*W+x)*4,d=y*(1+W*4)+1+x*4;const alpha=Math.round(arr[a+3]*255);if(alpha<2)continue;out[d]=Math.round(arr[a]);out[d+1]=Math.round(arr[a+1]);out[d+2]=Math.round(arr[a+2]);out[d+3]=alpha;}
  return out;
 }
 const header=[137,80,78,71,13,10,26,10].concat(chunk('IHDR',be(W).concat(be(H),[8,6,0,0,0])));
 const end=chunk('IEND',[]),frames=[],still=header.concat(chunk('IDAT',zip(pixels(0))),end);
 let seq=0;
 for(let i=0;i<N;i++){
  frames.push(chunk('fcTL',be(seq++).concat(be(W),be(H),be(0),be(0),short(50),short(1000),[0,0])));
  const z=zip(pixels(i/N));frames.push(i===0?chunk('IDAT',z):chunk('fdAT',be(seq++).concat(z)));
 }
 const animated=header.concat(chunk('acTL',be(N).concat(be(0))),...frames,end);
 return {animated,still};
}
function nxAssetBase64(data){const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let s='';for(let i=0;i<data.length;i+=3){const a=data[i],b=data[i+1]||0,c=data[i+2]||0;s+=abc[a>>2]+abc[((a&3)<<4)|(b>>4)]+(i+1<data.length?abc[((b&15)<<2)|(c>>6)]:'=')+(i+2<data.length?abc[c&63]:'=');}return s;}

if(typeof module!=='undefined')module.exports={nxRenderHighlights,nxAssetBase64};
if(typeof require!=='undefined'&&require.main===module){const fs=require('node:fs'),path=require('node:path');const dir=path.join(__dirname,'../assets/decorations');for(const id of ['midnight_hare','snow_bloom','solar_crown','neon_phantom','ocean_bloom','royal_cathedral','outlaw_heat']){const r=nxRenderHighlights(id),name='cinematic-'+id.replaceAll('_','-');fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(r.animated));fs.writeFileSync(path.join(dir,name+'-still.png'),Buffer.from(r.still));}}
