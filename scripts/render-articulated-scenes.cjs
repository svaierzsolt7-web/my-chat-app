
/* Offline alpha-composited character/particle animations. No 3D engine on the website.
   Shaded articulated sprites, not path-traced meshes. */
function nxRenderScene(theme,wear=false){
 const W=wear?112:144,H=wear?112:192,N=wear?48:120,delay=wear?50:67;
 const cfg={
 midnight_hare:[0,[168,107,250],[241,218,255]],snow_bloom:[1,[80,180,247],[226,252,255]],
 solar_crown:[2,[255,86,12],[255,231,148]],neon_phantom:[3,[110,53,255],[61,247,255]],
 ocean_bloom:[4,[33,178,218],[211,255,245]],royal_cathedral:[5,[156,79,246],[255,220,128]],
 outlaw_heat:[6,[230,35,55],[255,195,161]]}[theme];
 if(!cfg)throw Error('Unknown theme');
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
  const db=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],de=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  const last=new Int32Array(65536).fill(-1),prev=new Int32Array(data.length).fill(-1);
  function hash(i){return ((data[i]*251+data[i+1])*251+data[i+2])&65535;}
  function insert(i){if(i+2>=data.length)return;const h=hash(i);prev[i]=last[h];last[h]=i;}
  put(1,1);put(1,2);
  for(let i=0;i<data.length;){
   let best=2,dist=0,p=i+2<data.length?last[hash(i)]:-1,max=Math.min(258,data.length-i);
   for(let tries=0;p>=0&&i-p<=32768&&tries<10;tries++,p=prev[p]){
    let len=0;if(data[p+best]!==data[i+best])continue;
    while(len<max&&data[p+len]===data[i+len])len++;
    if(len>best){best=len;dist=i-p;if(len===max)break;}
   }
   if(best>=3){let k=lb.length-1;while(lb[k]>best)k--;sym(257+k);if(le[k])put(best-lb[k],le[k]);let d=db.length-1;while(db[d]>dist)d--;put(rev(d,5),5);if(de[d])put(dist-db[d],de[d]);for(let j=0;j<best;j++)insert(i+j);i+=best;}
   else{sym(data[i]);insert(i++);}
  }
  sym(256);if(n)out.push(bits&255);
  let a=1,b=0;for(const v of data){a=(a+v)%65521;b=(b+a)%65521;}out.push(...be((b<<16)|a));return out;
 }
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),tau=2*Math.PI;
 const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 function pixels(t){
  const img=new Float32Array(W*H*4),[kind,col,lit]=cfg;
  function put(x,y,c,a){
   if(a<.004||x<0||y<0||x>=W||y>=H)return;
   if(wear&&Math.hypot(x-W/2,y-H/2)<W*.29)return;
   const i=(y*W+x)*4,prev=img[i+3],next=a+prev*(1-a);
   for(let k=0;k<3;k++)img[i+k]=(c[k]*a+img[i+k]*prev*(1-a))/next;
   img[i+3]=next;
  }
  function draw(cx,cy,r,angle,fn){
   const c=Math.cos(angle),s=Math.sin(angle),rad=Math.ceil(r*1.55);
   for(let y=Math.max(0,Math.floor(cy-rad));y<Math.min(H,Math.ceil(cy+rad));y++)
    for(let x=Math.max(0,Math.floor(cx-rad));x<Math.min(W,Math.ceil(cx+rad));x++){
     const dx=(x+.5-cx)/r,dy=(y+.5-cy)/r,u=dx*c+dy*s,v=-dx*s+dy*c;
     const p=fn(u,v);if(p)put(x,y,p[0],clamp(p[1]));
    }
  }
  const glow=(x,y,r,p,c=col)=>draw(x,y,r,0,(u,v)=>[c,p*Math.exp(-7*(u*u+v*v))]);
  function sprite(cx,cy,r,rot,phase,power){
   const flap=.28+.72*Math.abs(Math.cos(phase*(wear?5:5.1))); // independent wing articulation
   draw(cx,cy,r,rot,(u,v)=>{
    let d=0,shade=0,edge=0,a=0;
    if(kind===0){
     // Separate upper/lower wings deform around a fixed body.
     const x=Math.abs(u)/flap, y=v;
     const d1=1-((x-.48)**2/.19+(y+.34+x*.20)**2/.20);
     const d2=1-((x-.32)**2/.095+(y-.35+x*.12)**2/.13);
     d=Math.max(d1,d2);
     if(Math.abs(u)<.045&&Math.abs(v)<.56){d=1;shade=.78;}
     else {shade=clamp(.15+.54*d+.19*Math.cos(23*x+13*y)+.12*Math.sin(phase));}
     edge=clamp(1-Math.abs(d)*5);a=clamp(d*9);
    }else if(kind===1||kind===5){
     // Rotating crystal, six facet planes and moving specular edge.
     const spin=.34+.66*Math.abs(Math.cos(phase*(wear?2:1.9))),x=u/spin;
     d=1-Math.abs(x)*1.20-Math.abs(v)*.90;
     const f=Math.floor((Math.atan2(v,x)+Math.PI)/(Math.PI/3));
     shade=clamp(.25+.42*Math.sin(f*1.65+phase)+.22*(1-Math.abs(v)));
     edge=clamp(1-Math.abs(d)*7);a=clamp(d*10);
    }else if(kind===2){
     // Twisting plasma tongues, with a hot center and orange transparent rim.
     const x=u+.20*Math.sin(v*5+phase*2), y=v;
     d=1-(x*x/(.10+.17*clamp(y+.8))+(y+.05)**2/.94);
     shade=clamp(.42+.46*d+.20*Math.sin(10*x+6*y+phase));edge=clamp(1-Math.abs(d)*4);a=clamp(d*7)*(.55+.45*Math.sin(phase)**2);
    }else if(kind===3){
     // Angular energy shard, animated inner circuit and traveling light.
     const x=u+.35*v,d1=1-Math.abs(x)*2.4-Math.abs(v)*.87;
     d=d1;shade=clamp(.35+.42*Math.cos(v*18-phase*4)+.35*(1-Math.abs(x)*2));edge=clamp(1-Math.abs(d)*7);a=clamp(d*9);
    }else if(kind===4){
     const q=Math.hypot(u,v);d=1-q;const spec=Math.exp(-35*((u+.34)**2+(v+.37)**2));
     shade=clamp(.15+spec+(.5+.5*Math.sin(Math.atan2(v,u)*3+phase))*.25);
     edge=Math.exp(-((q-.86)**2)*90);a=clamp(d*12)*(.10+.72*edge+.68*spec);
    }else{
     // Metallic heart: two lobes, pointed base and sweeping specular highlight.
     const x=u*.95,y=-v*.95+.10, f=(x*x+y*y-.64)**3-x*x*y*y*y;
     d=-f;shade=clamp(.32+.44*Math.exp(-5*((x+.26)**2+(y-.30)**2))+.25*Math.cos(x*3+phase));
     edge=clamp(1-Math.abs(d)*12);a=clamp(d*22);
    }
    if(a<=0)return null;
    const color=blend(col,lit,clamp(shade*.85+edge*.20));
    return [color,a*power];
   });
  }
  // Each actor follows its own curved depth path, phase and rotation.
  const count=wear?3:6;
  for(let j=0;j<count;j++){
   const p=(t*(wear?1:1)+j/count)%1,theta=tau*(p+j*.137),pulse=Math.sin(Math.PI*p);
   const cx=wear?W/2+Math.cos(theta)*(W*.40):W*(.5+.35*Math.sin(theta+j*.7));
   const cy=wear?H/2+Math.sin(theta)*(H*.40):H*(.18+.66*p+.07*Math.sin(theta*2+j));
   const r=wear?6+2*(j%2):10+5*(j%3)+4*Math.sin(theta+.9);
   const opacity=wear?.58+.3*pulse:clamp(pulse*2.1)*(.73+.23*Math.sin(theta+j)**2);
   // Small curved trail segments, rendered into the frames instead of DOM.
   for(let k=4;k>0;k--){
    const a=theta-k*.10,tx=wear?W/2+Math.cos(a)*W*.40:W*(.5+.35*Math.sin(a+j*.7)),ty=wear?H/2+Math.sin(a)*H*.40:cy-k*2.6;
    glow(tx,ty,r*(.53+k*.10),opacity*.14*(1-k/5),col);
   }
   glow(cx,cy,r*1.45,opacity*.23,col);
   sprite(cx,cy,r,wear?Math.sin(theta)*.72:theta*.35+Math.sin(theta)*.42,tau*t+j*1.7,opacity);
  }
  for(let j=0;j<(wear?7:14);j++){
   const a=tau*(t+j*.618),rad=.34+(j%4)*.025;
   const x=wear?W*(.5+Math.cos(a)*rad):W*(.5+.46*Math.sin(a+j)),y=wear?H*(.5+Math.sin(a)*rad):H*(.5+.47*Math.cos(a*2+j*.2));
   const p=.1+.55*Math.pow(.5+.5*Math.sin(a*3+j),5);
   glow(x,y,1.5+j%3*.35,p,lit);
  }
  const out=new Uint8Array(H*(1+W*4));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,d=y*(1+W*4)+1+x*4,a=Math.round(img[i+3]*255);if(a<3)continue;out[d]=Math.min(255,Math.round(img[i]/4)*4);out[d+1]=Math.min(255,Math.round(img[i+1]/4)*4);out[d+2]=Math.min(255,Math.round(img[i+2]/4)*4);out[d+3]=Math.min(255,Math.round(a/4)*4);}
  return out;
 }
 const head=[137,80,78,71,13,10,26,10].concat(chunk('IHDR',be(W).concat(be(H),[8,6,0,0,0])));
 const end=chunk('IEND',[]),still=head.concat(chunk('IDAT',zip(pixels(0))),end),parts=[head,chunk('acTL',be(N).concat(be(wear?0:1)))];
 let seq=0;
 for(let i=0;i<N;i++){
  const t=i/N;parts.push(chunk('fcTL',be(seq++).concat(be(W),be(H),be(0),be(0),short(delay),short(1000),[0,0])));
  const z=zip(pixels(t));parts.push(i?chunk('fdAT',be(seq++).concat(z)):chunk('IDAT',z));
 }
 parts.push(end);return {animated:parts.flat(),still};
}
function nxAssetBase64(data){const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let s='';for(let i=0;i<data.length;i+=3){const a=data[i],b=data[i+1]||0,c=data[i+2]||0;s+=abc[a>>2]+abc[((a&3)<<4)|(b>>4)]+(i+1<data.length?abc[((b&15)<<2)|(c>>6)]:'=')+(i+2<data.length?abc[c&63]:'=');}return s;}


if(typeof module!=='undefined')module.exports={nxRenderScene,nxAssetBase64};
if(typeof require!=='undefined'&&require.main===module){const fs=require('node:fs'),path=require('node:path'),dir=path.join(__dirname,'../assets/decorations');for(const id of ['midnight_hare','snow_bloom','solar_crown','neon_phantom','ocean_bloom','royal_cathedral','outlaw_heat'])for(const wear of [true,false]){const r=nxRenderScene(id,wear),name=(wear?'articulated-':'reveal-')+id.replaceAll('_','-');fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(r.animated));if(wear)fs.writeFileSync(path.join(dir,name+'-still.png'),Buffer.from(r.still));}}
