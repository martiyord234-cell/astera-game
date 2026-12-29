// Procedural, periodic relief maps. Coordinate convention: increasing t is upward.
'use strict';
const fs=require('fs'),{createCanvas,ImageData}=require('@napi-rs/canvas');
const N=256,count=N*N,pi=Math.PI,TAU=2*pi;
const {floor,abs,sin,cos,sqrt,pow,exp,max,min}=Math;
const names=['Cedar','Granite','Flagstone','Steel','Silk','Ceramic','Water','Leather','Bark','Earth'];
function fract(x){return x-floor(x)}
function clamp(x){return min(1,max(x,0))}
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
let seed=902408;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const values=Float32Array.from({length:65536},()=>random()*2-1);
function noise(u,v,n,m=n){
 const x=u*n,y=v*m,a=floor(x),b=floor(y),r=smooth(x-a),s=smooth(y-b);
 const I=(i,j)=>values[((j%m+m)%m)*256+(i%n+n)%n];
 return (I(a,b)*(1-r)+I(a+1,b)*r)*(1-s)+(I(a,b+1)*(1-r)+I(a+1,b+1)*r)*s
}
function fbm(u,v,n,m=n,oct=5){
 let p=0,t=.544;
 for(let j=0;j<oct;j++){p+=noise(u,v,n,m)*t;n=Math.min(256,n*2);m=Math.min(256,m*2);t*=.51}
 return p
}
const comp=[];
fs.mkdirSync('maps',{recursive:true});
function save(name,bytes){
 const ca=createCanvas(N,N),ctx=ca.getContext('2d');
 let out=new Uint8ClampedArray(count*4);
 for(let i=0;i<N;i++)out.set(bytes.subarray((N-i-1)*N*4,(N-i)*N*4),4*i*N);
 ctx.putImageData(new ImageData(out,N,N),0,0);
 fs.writeFileSync('maps/'+name+'.png',ca.toBuffer('image/png'));
}
function make(k,scale,fn){
 let ht=new Float32Array(count),rough=new Float32Array(count),ao=new Float32Array(count);
 let packed=Buffer.alloc(count*4),norm=Buffer.alloc(count*4),rm=Buffer.alloc(count*4),am=Buffer.alloc(count*4);
 for(let i=0;i<count;i++){
    let u=(i%N+.5)/N,v=(floor(i/N)+.5)/N;
    let [h,r,a=1]=fn(u,v);ht[i]=h;rough[i]=r;ao[i]=a;
 }
 const at=(x,y)=>ht[(y&255)*N+(x&255)];
 for(let i=0;i<count;i++){
    let x=i%N,y=i>>8;
    let nx=(at(x-1,y)-at(x+1,y))*scale,ny=(at(x,y-1)-at(x,y+1))*scale;
    let l=Math.hypot(nx,ny,1);
    let occ=0;
    for(let d of [1,3,7,13]){
       let m=at(x+d,y)+at(x-d,y)+at(x,y+d)+at(x,y-d);
       occ+=max(0,m*.25-ht[i])*scale/(d+.7);
    }
    const enc=t=>Math.round(clamp(t)*255);
    let r=enc(nx/l*.5+.5),g=enc(ny/l*.5+.5),b=enc(.5/l+.5),a=enc(ao[i]*exp(-.74*occ)),j=enc(rough[i]);
    packed.set([r,g,j,a],i*4);norm.set([r,g,b,255],i*4);rm.set([j,j,j,255],i*4);am.set([a,a,a,255],i*4)
 }
 comp.push(packed);
 save(names[k]+'_Normal',norm);save(names[k]+'_Roughness',rm);save(names[k]+'_AO',am)
}
make(0,1.44,(u,v)=>{
 const curve=fbm(u,v,4,2)*.034+.009*noise(u,v,9,5);
 const grain=fbm(u+curve,v,45,3,4),pore=noise(u+curve,v,126,14);
 const ring=sin(TAU*(u+curve*.78)*22+grain*2);
 let line=pow(max(0,ring),8);
 return [.18*grain+.045*pore-.118*line+.09*noise(u,v,5),.51+.179*grain+.097*line,1-.085*line]
});
make(1,1.39,(u,v)=>{
 const a=fbm(u,v,5),b=fbm(u,v,27),g=noise(u,v,173);
 let hole=smooth((.14-abs(a-.115*b))/.133);
 return [a*.4+b*.38+g*.079-.083*hole,.71+.146*b+.14*hole+.104*g,1-.092*hole]
});
make(2,1.64,(u,v)=>{
 const a=fbm(u,v,5),b=fbm(u,v,25),g=noise(u,v,106);
 let y=v*6+.026*a+.009*b,x=u*4+.5*(floor(y)%2)+.014*noise(u,v,11)+.004*g;
 let p=abs(fract(x)-.5),q=abs(fract(y)-.5);
 let tile=values[(floor(y)+6)%6*31+(floor(x)+4)%4];
 let edge=.5-max(p,q)-max(0,min(p,q)-.368)*.47-.019*b;
 let flat=smooth((edge-.008)/.068);
 let h=.141*tile+.073*a+.13*b+.033*g;
 return [flat*(h+.566)-.49+.058*noise(u,v,4),.724+.085*b+.055*tile+.097*(1-flat),.537+.463*flat]
});
make(3,.642,(u,v)=>{
 let scratch=noise(u,v,198,9),n=fbm(u,v,8);
 let streak=.54*scratch+.46*noise(u,v,141,2);
 return [streak*.126+.045*n,.267+.082*n+.073*streak,1]
});
make(4,.326,(u,v)=>{
 let x=sin(TAU*u*62),y=sin(TAU*v*64),a=cos(TAU*u*31)*cos(TAU*v*32);
 return [.338*(x+y)+.35*a+.09*noise(u,v,128),.706+x*y*.073+.044*a,.946+.054*a]
});
make(5,1.32,(u,v)=>{
 let line=smooth((.068-abs(fract(v*5+.009*noise(u,v,10))-.5))/.058);
 let glaze=fbm(u,v,18),arc=cos(u*TAU*5);
 return [arc*.155-line*.42+.091*glaze,.35+.075*glaze+.086*line,.998-.243*line]
});
make(6,1.35,(u,v)=>{
 let a=fbm(u,v,4,7),r=sin(TAU*(v*14+.63*a)+2*sin(TAU*u*3+2*a));
 return [.34*a+.134*r+.13*fbm(u,v,9,23),.116+.065*abs(r)+a*.04,1]
});
make(7,1.332,(u,v)=>{
 let n=fbm(u,v,56),p=fbm(u,v,6,9),crack=pow(1-abs(n),7);
 return [.12*n+.133*p-.157*crack,.452+.138*crack+n*.134,.992-.074*crack]
});
make(8,1.47,(u,v)=>{
 let warp=fbm(u,v,5,4),n=fbm(u+.041*warp,v,26,4),crack=pow(max(0,1-abs(n+.06)*2.9),4);
 return [.4*n+.11*warp-.219*crack+.055*noise(u,v,130),.76+.14*crack,.977-.197*crack]
});
make(9,1.57,(u,v)=>{
 let a=fbm(u,v,5),b=fbm(u,v,28),dust=noise(u,v,158),peb=smooth((noise(u,v,78)-.42)*2.8);
 return [.34*a+.24*b+.07*dust+.178*peb,.864-.19*peb+.073*b,.946+.054*b]
});
fs.writeFileSync('maps.bin',Buffer.concat(comp))
