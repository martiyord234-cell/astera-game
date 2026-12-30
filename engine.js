'use strict';
const $=id=>document.getElementById(id), canvas=$('scene'),ctx=canvas.getContext("webgl2",{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
if(!ctx){$('loading').innerHTML='Для игры нужен WebGL 2.<br>Открой скачанный файл в Chrome с аппаратным ускорением.';throw Error("WebGL2 required")}
const G=ctx,{PI,sin,cos,sqrt,round,hypot,min,max,atan2,abs,floor}=Math,TAU=PI*2,clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*clamp(t);
let seed=93604;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rand=(l=0,h=1)=>mix(l,h,rnd()),pick=ls=>ls[floor(rnd()*ls.length)],dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{let l=hypot(...a);return a.map(t=>t/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// right-handed world, Z up. Compose transforms in local coordinates.
function mul(a,b){
  const m=new Float32Array(16);
  for(let i=0;i<16;i+=4){
    let x=b[i],y=b[i+1],z=b[i+2],w=b[i+3];
    for(let j=0;j<4;j++)m[i+j]=x*a[j]+y*a[4+j]+z*a[8+j]+w*a[12+j];
  }return m
}
function M(x=0,y=0,z=0,a=0,b=0,c=0,s=1,t=s,u=s){
  const L=cos(a),K=sin(a),A=cos(b),B=sin(b),p=cos(c),q=sin(c);
  return new Float32Array([(L*p-K*B*q)*s,(K*p+L*B*q)*s,-A*q*s,0,-K*A*t,L*A*t,B*t,0,(L*q+K*B*p)*u,(K*q-L*B*p)*u,A*p*u,0,x,y,z,1])
}
function child(parent,...args){return mul(parent,M(...args))}
function view(eye,front){
 const w=front.map(t=>-t),a=unit(cross([0,0,1],w)),b=cross(w,a);
 return [a[0],b[0],w[0],0,a[1],b[1],w[1],0,a[2],b[2],w[2],0,-dot(a,eye),-dot(b,eye),-dot(w,eye),1]
}
let W=0,H=0,aspect=1,dpr=1,mobile=matchMedia('(pointer:coarse)').matches,quality=mobile?1:2, perfTier=2;
let vp,eye,front,right,up,lvp,fov,time=0,frame=0,paused=false,mode='intro',lastT=0,realT=0;
function project(x,y,z){
 const m=vp,w=x*m[3]+y*m[7]+z*m[11]+m[15];
 return [(1+(x*m[0]+y*m[4]+z*m[8]+m[12])/w)*W*.5,(1-(x*m[1]+y*m[5]+z*m[9]+m[13])/w)*H*.5,w]
}
function resize(){
 W=innerWidth;H=innerHeight;aspect=W/H;
 let px=[360000,810000,1960000][quality]*[.6,.8,1][perfTier];
 dpr=min(window.devicePixelRatio||1.5,sqrt(px/(W*H)),quality===0?1:1.75);
 canvas.width=round(W*dpr);canvas.height=round(H*dpr)
}
resize();addEventListener('resize',resize);
function program(v,f) {
 const p=G.createProgram();
 for(const [kind,src] of [[G.VERTEX_SHADER,v],[G.FRAGMENT_SHADER,f]]){
    const sh=G.createShader(kind);G.shaderSource(sh,'#version 300 es\nprecision highp float;precision highp int;\n'+src);G.compileShader(sh);
    if(!G.getShaderParameter(sh,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(sh));
    G.attachShader(p,sh)
 }G.linkProgram(p);if(!G.getProgramParameter(p,G.LINK_STATUS))throw Error(G.getProgramInfoLog(p));
 return new Proxy({p},{get(o,k){return o[k]??(o[k]=G.getUniformLocation(p,k))}})
}
const noiseGL=`
uniform highp sampler2D noiseMap;
float ns(vec2 x){return texture(noiseMap,x).r;}
float hash21(vec2 p) {vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float field(vec2 st) {
 vec2 ip=floor(st);vec2 f=fract(st); f=f*f*(3.-2.*f);
 return mix(mix(hash21(ip),hash21(ip+vec2(1,0)),f.x),mix(hash21(ip+vec2(0,1)),hash21(ip+vec2(1)),f.x),f.y);
}
const vec3 sun=normalize(vec3(-.485,-.207,.85));
`;
const skyVertex=`out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(uv,1.,1.);
}`;
const sky=program(skyVertex,`in vec2 uv;out vec4 frag;
uniform vec3 front,side,up;uniform float tm;
`+noiseGL+`
float cumulus(vec2 p){return ns(p)*.54+ns(p*2.15)*.27+ns(p*4.83)*.125+ns(p*9.63)*.065;}
void main(){
 vec3 d=normalize(front+side*uv.x+up*uv.y);
 float h=max(.0,d.z);
 vec3 c=mix(vec3(.93,.941,.831),vec3(.201,.702,.972),smoothstep(-.062,.236,h));
 c=mix(c,vec3(.066,.318,.727),smoothstep(.10,.71,h));
 vec3 sd=sun;
 float alignment=clamp(dot(sd,d),0.,1.);
 c+=vec3(.38,.24,.13)*pow(alignment,8.);
 vec2 q=d.xy/(h+.095)*.104+vec2(.127+.00084*tm,.096);
 float n=cumulus(q);float sh=cumulus(q*1.04+vec2(.004,.004));
 vec3 cc=mix(vec3(.666,.813,.993),vec3(1.,.992,.936),clamp((sh-n)*7.+.79,0.,1.));
 float density=smoothstep(.519,.552,n+.055*(1.-h));
 cc+=vec3(.12,.038,.02)*smoothstep(.57,.74,sh);
 c=mix(c,vec3(.934,.956,.964),.06*ns(q*.43));
 c=mix(c,cc,clamp(density+.31*smoothstep(.47,.523,n),0.,1.)*smoothstep(.0,.13,h));
 c+=vec3(1.,.758,.39)*(.41*pow(alignment,46.)+.78*pow(alignment,560.)+.72*smoothstep(.99864,.99884,alignment));
 float flare=dot(d,normalize(vec3(-.246,.91,.373)));
 float r=acos(clamp(flare,-1.,1.));
 c+=vec3(.5,.91,1.)*.59*(1.-smoothstep(.0007,.0024,abs(r-.092)));
 c+=vec3(.47,.62,.7)*.21*(1.-smoothstep(.0001,.001,abs(r-.102)));
 frag=vec4(c,1);
}`);
const vs=`
layout(location=0) in vec3 vert;
layout(location=1) in vec3 nor;
layout(location=2) in vec4 color;
layout(location=3) in mat4 model;
layout(location=7) in vec4 tint;
uniform mat4 vp,light;uniform float tm;uniform int kind;
layout(location=8) in vec2 material;
out float openness;flat out int matId;out vec3 VLocal,localNormal;out vec3 pos,N;out vec4 col,shadow;
void main(){
 vec3 w=(model*vec4(vert,1.)).xyz;
 if(kind==1||kind==2||kind==6){
   float wind=sin(w.x*1.43+w.y*.826+tm*2.18)+sin(w.y*2.812+tm*3.)*.52;
   float t=(kind==1?max(0.,vert.z)*.286:kind==6?max(0.,vert.z-1.6)*.012:max(.0,-vert.y-.14)*.145);
   w+=vec3(t*wind,.167*t*wind,.29*t*wind);
 }
 pos=w;openness=material.x;matId=int(material.y+.5);VLocal=vert;localNormal=nor;
 mat3 m=mat3(model);
 vec3 mlen=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
 N=normalize(m*(nor/max(mlen,vec3(.000001))));
 col=vec4(color.rgb*tint.rgb,color.a);
 if(kind==1){
   float grad=smoothstep(.0,.323,vert.z);
   col.rgb*=mix(vec3(.53,.69,.79),vec3(1.018,1.027,.963),grad);
 }
 if(kind==7&&vert.z>.03&&color.b>.66&&color.g>.65)col.rgb*=mix(vec3(.89,.92,.99),vec3(.994),smoothstep(.0,.21,vert.z));
 if(tint.a>1.) col.rgb=mix(col.rgb,vec3(1.,.912,.729),tint.a-1.);
 shadow=light*vec4(w,1.);shadow.w=min(tint.a,1.);
 gl_Position=vp*vec4(w,1.);
}`;
const lit=program(vs,`in vec3 pos,N,VLocal,localNormal;
in vec4 col,shadow;
in float openness;
flat in int matId;
out vec4 frag;
uniform vec3 eye,sole1,sole2;
uniform mat4 farLight;
uniform float tm;
uniform int kind;
uniform highp sampler2DShadow depthmap;
uniform highp sampler2DShadow farDepth;
uniform highp sampler2DArray surfaces;
uniform highp sampler2D footMap;
uniform float shadowOn;
`+noiseGL+`
float footAO(vec3 fp){
 vec3 d=(fp-pos)*vec3(5.9,5.9,7.);
 return 1.-.485*exp(-dot(d,d));
}
float pcf(highp sampler2DShadow dp,vec3 st,float df,float bias){
 vec3 p=st*.5+.5;
 p.z-=bias*(.32+.89*(1.-df));
 vec2 stepv=1./vec2(textureSize(dp,0));
 if(shadowOn<2.5){
    vec2 h=stepv*.63;
    return .25*(texture(dp,p+vec3(h,0))+texture(dp,p-vec3(h,0))+texture(dp,p+vec3(h.x,-h.y,0))+texture(dp,p+vec3(-h.x,h.y,0)));
 }
 float acc=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float wt=float((i==0?2:1)*(j==0?2:1));
    acc+=wt*texture(dp,p+vec3(vec2(float(i),float(j))*stepv*1.164,0.));
 }
 return acc*.0625;
}
float getShadow(vec3 st,float df){
 if(shadowOn<.5)return 1.;
 float e=max(max(abs(st.x),abs(st.y)),abs(st.z));
 float s=e>=1.?1.:pcf(depthmap,st,df,shadowOn<1.5?.00014:.000078);
 if(e<.79)return s;
 float farS=1.;
 if(shadowOn>1.5){
    vec3 other=(farLight*vec4(pos,1.)).xyz;
    float edge=max(max(abs(other.x),abs(other.y)),abs(other.z));
    if(edge<1.)farS=mix(pcf(farDepth,other,df,.00024),1.,smoothstep(.82,.996,edge));
 }
 return mix(s,farS,smoothstep(.79,.996,e));
}
// Cotangent frame from object-anchored UVs. Rebuild a unit normal after filtering.
vec3 relief(vec3 n,vec2 coord,vec2 xy){
 vec3 dx=dFdx(pos),dy=dFdy(pos);
 vec2 a=dFdx(coord),b=dFdy(coord);
 vec3 s=cross(dy,n),t=cross(n,dx);
 vec3 T=s*a.x+t*b.x,B=s*a.y+t*b.y;
 float f=inversesqrt(max(max(dot(T,T),dot(B,B)),1.e-16));
 return normalize(n*sqrt(max(.025,1.-dot(xy,xy)))+(T*xy.x+B*xy.y)*f);
}
vec2 mappedUV(int m,vec3 p,vec3 n){
 vec3 h=abs(n);
 vec2 uv=h.z>=max(h.x,h.y)?p.xy:h.x>h.y?p.yz:p.xz;
 float scale=m==0?.714:m==1?1.06:m==2?4.1:m==3?1.71:m==4?2.36:m==5?.479:m==6?.182:m==7?2.38:m==8?.51:.68;
 return uv*scale;
}
float fBm(vec2 p){
 mat2 r=mat2(.806,-.592,.592,.806);
 return ns(p)*.558+ns(r*p*2.13)*.28+ns(r*r*p*4.62)*.162;
}
void main(){
 if(kind==9){
    float dd=dot(VLocal.xz,VLocal.xz);
    float falloff=max(0.,exp(-dd*4.8)-.009);
    frag=vec4(col.rgb,shadow.w*falloff);return;
 }
 vec3 v=eye-pos;float l=length(v);v/=max(l,.0001);
 vec3 n=normalize(N+vec3(0.,0.,.000001));
 if(kind==1)n=vec3(0.,0.,1.);
 vec3 g=n;
 int m=matId;
 // The flat face normal selects the UV plane. Adjacent triangles stay locked in object space.
 vec3 plane=cross(dFdx(VLocal),dFdy(VLocal));
 vec2 uv=mappedUV(m,VLocal,plane);
 float fine=1.-smoothstep(14.,shadowOn<1.5?22.:42.,l);
 vec4 texel=vec4(.5,.5,.75,1.);
 if(m<10&&fine>0.){
    texel=texture(surfaces,vec3(uv,float(m)));
    if(m==6)texel=mix(texture(surfaces,vec3(uv+tm*vec2(.011,-.019),6.)),texture(surfaces,vec3(uv*1.714+tm*vec2(-.017,.009),6.)),.43);
    vec2 nxy=(texel.rg*2.-1.)*fine;
    float power=m==1?.86:m==4?.55:m==3?.7:m==6?.84:m==5?.52:.94;
    n=relief(n,uv,nxy*power);
 }
 float occ=clamp(openness*mix(1.,texel.a,fine),.16,1.);
 float rough=clamp(mix(.71,texel.b,fine),.115,.975);
 if(kind==3||kind==1||kind==4||kind==0&&m==1&&abs(pos.y+22.)<6.&&abs(pos.x)<2.){
    occ*=texture(footMap,(pos.xy*5.+512.)/1024.).r;
 }
 if((kind==3||kind==0||kind==1)&&l<16.){
    vec3 fo=pos-sole1;
    if(dot(fo,fo)<2.1)occ*=footAO(sole1)*footAO(sole2);
    vec3 cat=pos-vec3(2.762,-23.78,3.38);
    if(dot(cat,cat)<.93)occ*=1.-.41*exp(-11.*dot(cat,cat));
 }
 float dp=dot(n,sun);
 float lit=clamp(dp,0.,1.);
 float sh=getShadow(shadow.xyz,clamp(dot(g,sun),0.,1.));
 float nw=ns(pos.xy*.012+pos.z*.005);
 float d=lit*.53+smoothstep(-.072,.22,dp)*.47;
 if(kind==6)d=mix(d,.77,.24);
 vec3 c=col.rgb;
 float fleck=ns((pos.xy+pos.z*vec2(.29,.51))*.129);
 float cshadow=smoothstep(.32,.68,ns(pos.xy*.0038+vec2(tm*.00058,0.)));
 if(m<10&&m!=6&&fine>0.){
    float patina=shadowOn<1.5?ns(uv*.284):fBm(uv*vec2(.328,.257)+.041*ns(uv*.106));
    float detail=m==0?.31:m==1?.399:m==9?.24:m==8?.27:m==7?.126:.081;
    c*=1.+fine*(detail*(patina-.48)+.17*(rough-.59));
    if(m==0||m==8)c*=.891+.21*texel.a+.108*(texel.b-.738);
    if(m==1)c+=vec3(.065,.055,.039)*(field(uv*79.)-.5)*fine;
 }
 if(kind==6){
    vec2 sb=pos.xy+pos.z*vec2(.43,1.362);
    float gi=ns(sb*.539);
    float sprig=ns(sb*1.309+.141);
    float p=smoothstep(.41,.59,gi*.51+sprig*.29+fleck*.2);
    c*=mix(vec3(.84,.80,.918),vec3(1.079,1.091,1.062),p);
    c+=vec3(.048,.038,.023)*smoothstep(.62,.67,gi);
    d=.85*d+.15*p;
 }
 if(kind==1){
    c=mix(c*vec3(.87,.981,1.033),c*vec3(1.074,1.028,.813),nw);
    c*=.927+fleck*.168;
 }
 if(kind==3){
    float grain=ns(pos.xy*.12)*.28+ns(pos.xy*.038)*.31+nw*.41;
    c+=vec3(.22,.216,.13)*(grain-.45);
    c+=vec3(.076,.056,.042)*(ns(pos.xy*.68)-.5);
    float soil=field(pos.xy*8.46);
    c+=vec3(.039,.034,.023)*(soil-.5);
 }
 float rim=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);
 float skyFactor=clamp(g.z*.5+.5,0.,1.);
 vec3 shade=mix(vec3(.463,.477,.652),vec3(.665,.735,.876),skyFactor);
 float lightness=d*sh;
 vec3 rgb=c*(shade*occ+(vec3(1.11,1.065,.975)-shade)*lightness*mix(.48,1.,occ));
 if(kind==1||kind==3||kind==6||kind==0){
    rgb*=mix(vec3(.925,.95,1.),vec3(1.055,1.032,.994),cshadow);
 }
 rgb+=vec3(.022,.031,.053)*(1.-sh*d)*occ;
 rgb+=vec3(.137,.162,.204)*rim*max(.0,n.z+.16)*sh;
 if(kind==4){
    float a=ns(pos.xy*vec2(.043,.112)+tm*.0095);
    float b=ns(pos.xy*vec2(.033,.129)-tm*.0084);
    float ww=a+b;
    float wave=sin(pos.y*12.7+6.*ww+tm*2.7+sin(pos.x*3.1+tm));
    float foam=smoothstep(.93,.985,wave)*smoothstep(.54,.631,nw*.42+.58*a);
    float glint=smoothstep(1.39,1.52,ww);
    rgb=mix(vec3(.01,.584,.727),vec3(.161,.899,.833),smoothstep(.15,1.68,ww));
    rgb=mix(rgb,vec3(.73,.91,1.),rim*.76)*(.631+.369*sh)+glint*.56;
    rgb+=foam*.32+smoothstep(.73,.788,fleck)*.22;
    rgb=mix(rgb,vec3(.279,.727,.862),.13*(wave+.9));
 }else if(kind==5){
    rgb=col.rgb;
 }else if(kind==7){
    float leaf=smoothstep(.33,.51,dp);
    vec3 part=mix(vec3(.748,.761,.947),vec3(1.029,1.021,.975),mix(lightness,sh*leaf,.35));
    rgb=mix(rgb,c*part*mix(.27,1.,occ),.59);
    rgb+=(vec3(.107,.114,.137)*rim+.017)*occ;
    float edge=1.-smoothstep(.0,.21,abs(dot(n,v)));
    rgb*=1.-edge*.139;
    if(c.r>.76 && c.g>.51 && c.b<.61){
       float spec=pow(max(0.,dot(normalize(v+sun),n)),16.);
       rgb+=vec3(.38,.244,.117)*spec;
    }
 }else if(kind==10){
    float band=mix(.705,1.025,smoothstep(.15,.24,dp)*sh);
    vec3 anime=c*vec3(band,band,band+.047)*mix(.44,1.,occ);
    rgb=mix(rgb,anime,.46)+vec3(.113,.143,.179)*rim*occ;
    rgb*=.86+.14*smoothstep(.005,.235,abs(dot(n,v)));
 }else if(kind==8){
    float spec=pow(max(0.,abs(dot(normalize(v+sun),n))),14.);
    float streak=smoothstep(.923,1.,sin(pos.z*13.+pos.x*2.33+tm*3.11));
    rgb+=vec3(.55,.53,.42)*spec+vec3(.088,.09,.13)*streak+vec3(.118,.115,.18)*rim+.034;
 }
 if(m<10 && fine>.0 && kind!=5){
    vec3 h=normalize(sun+v);
    float nh=max(dot(n,h),.0),nv=clamp(dot(n,v),.001,1.);
    float a=rough*rough,a2=a*a;
    float t=nh*nh*(a2-1.)+1.;
    float D=a2/(3.141593*t*t+.0001);
    float k=(1.+rough)*(1.+rough)*.125;
    float Gv=nv/(nv*(1.-k)+k);
    float Gl=lit/(lit*(1.-k)+k);
    float metal=m==3?.78:.0;
    vec3 f0=mix(vec3(.038),c*c,metal);
    vec3 F=f0+(1.-f0)*pow(1.-clamp(dot(h,v),.0,1.),5.);
    vec3 spec=(D*Gv*Gl*F)/max(.04,4.*nv);
    vec3 refl=reflect(-v,n);
    float fres=pow(1.-nv,4.);
    vec3 env=mix(vec3(.341,.23,.175),vec3(.46,.766,1.0),smoothstep(-.3,.5,refl.z));
    float gloss=pow(1.-rough,2.);
    rgb+=fine*(min(vec3(.91,.855,.804),spec*1.061)*sh+
                env*(.096+fres*.33+metal*.268)*gloss*occ);
    if(m==3)rgb+=gloss*vec3(.198,.166,.11)*smoothstep(.41,.72,refl.z)*occ;
 }
 rgb=mix(rgb,c*1.109,col.a);
 if(kind!=5 && l<44.){
    vec3 gleam=pos-vec3(3.592,-22.49,4.52);
    rgb+=vec3(.343,.118,.026)*max(0.,1.-length(gleam)*.57);
 }
 float fog=1.-exp(-.013*max(0.,l-7.)*max(.56,1.-pos.z*.005));
 vec3 mist=mix(vec3(.602,.792,.998),vec3(.916,.956,1.),smoothstep(42.,205.,l));
 rgb=mix(rgb,mist,fog);
 rgb=rgb*vec3(1.,.992,1.)+.012*vec3(.56,.69,.95);
 float sunbeam=pow(max(.0,dot(-v,sun)),13.);
 rgb+=vec3(1.,.682,.393)*.119*sunbeam*smoothstep(3.,27.,l);
 rgb=min(rgb,vec3(.84))+.16*(1.-exp(-max(rgb-.84,vec3(0.))*6.25));
 frag=vec4(rgb,shadow.w);
}`);
const shadowShader=program(vs,`void main(){}`);
const noiseTex=G.createTexture();G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,noiseTex);
{
 let sz=256,arr=new Uint8Array(sz*sz);
 for(let n of [8,16,32,64,128,256]){
    const f=Array.from({length:n*n},rnd),c=(x,y)=>f[x%n+(y%n)*n];
    for(let j=0;j<sz;j++)for(let i=0;i<sz;i++){
       let x=i*n/sz,y=j*n/sz,u=floor(x),v=floor(y),a=smooth(0,1,x-u),b=smooth(0,1,y-v);
       arr[i+sz*j]+=mix(mix(c(u,v),c(u+1,v),a),mix(c(u,v+1),c(u+1,v+1),a),b)*[0,0,0,117,65,35,20,11,7][Math.log2(n)]
    }
 }G.texImage2D(G.TEXTURE_2D,0,G.R8,sz,sz,0,G.RED,G.UNSIGNED_BYTE,arr);G.generateMipmap(G.TEXTURE_2D)
}
const resolution=mobile?1024:2048;
function atlas(unit,n){
 const tex=G.createTexture(),fbo=G.createFramebuffer();
 G.activeTexture(unit);G.bindTexture(G.TEXTURE_2D,tex);
 G.texImage2D(G.TEXTURE_2D,0,G.DEPTH_COMPONENT24,n,n,0,G.DEPTH_COMPONENT,G.UNSIGNED_INT,null);
 for(let [k,v] of [[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE],[G.TEXTURE_COMPARE_FUNC,G.LEQUAL],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE]])G.texParameteri(G.TEXTURE_2D,k,v);
 G.bindFramebuffer(G.FRAMEBUFFER,fbo);G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,tex,0);
 G.drawBuffers([G.NONE]);G.readBuffer(G.NONE);const ok=G.checkFramebufferStatus(G.FRAMEBUFFER)===G.FRAMEBUFFER_COMPLETE;
 G.bindFramebuffer(G.FRAMEBUFFER,null);
 return {n,fbo,ok}
}
const nearMap=atlas(G.TEXTURE1,resolution),farMap=atlas(G.TEXTURE3,mobile?768:1536);
let farVP;
const canShadow=nearMap.ok;
function lightFrustum(r,lead,map){
 const anchor=storyAnchor||P;
 const look=[anchor.x+front[0]*lead,anchor.y+front[1]*lead,anchor.z+1.6];
 const basis=view(look,sun.map(x=>-x)),step=2*r/map.n;
 basis[12]=round(basis[12]/step)*step;basis[13]=round(basis[13]/step)*step;
 return mul([1/r,0,0,0,0,1/r,0,0,0,0,-1/70,0,0,0,0,1],basis)
}
const geometry={},solid=[],transparent=[],white=[1,1,1,1];
function mesh(name,data,idx,kind,alpha=false,shadow=true){
 let g={name,kind,n:0,cap:64,vao:G.createVertexArray(),instances:G.createBuffer(),shadow,amount:idx.length,type:idx instanceof Uint16Array?G.UNSIGNED_SHORT:G.UNSIGNED_INT};
 g.mem=new Float32Array(g.cap*20);
 geometry[name]=g;(alpha?transparent:solid).push(g);
 G.bindVertexArray(g.vao);
 function attrib(i,n,stride,of){G.enableVertexAttribArray(i);G.vertexAttribPointer(i,n,G.FLOAT,false,stride,of)}
 G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ARRAY_BUFFER,data,G.STATIC_DRAW);
 attrib(0,3,48,0);attrib(1,3,48,12);attrib(2,4,48,24);attrib(8,2,48,40);
 G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ELEMENT_ARRAY_BUFFER,idx,G.STATIC_DRAW);
 G.bindBuffer(G.ARRAY_BUFFER,g.instances);
 for(let j=0;j<5;j++){attrib(3+j,4,80,j*16);G.vertexAttribDivisor(3+j,1)}
 G.bindVertexArray(null);return g
}
const base64toBytes=s=>{let src=atob(s),ar=new Uint8Array(src.length);for(let i=0;i<ar.length;i++)ar[i]=src.charCodeAt(i);return ar};
// Bake a soft occlusion field at the foot of the scenery. One lookup for all ground fragments.
let groundMap;
function bakeFootprints(){
 const size=1024,arr=new Uint8Array(size*size).fill(255),px=5;
 for(let o of collide){
   let r=o.r;if(!r||o.z<0||o.z>fieldZ(o.x,o.y)+1||r>7)continue;
   let t=o.name==='Grove'||o.name==='Bloom',R=t?1.84:r+.41+min(r*.46,1.43),x=512+o.x*px,y=512+o.y*px;
   for(let j=max(0,floor(y-R*px));j<min(size,y+R*px);j++)for(let i=max(0,floor(x-R*px));i<min(size,x+R*px);i++){
      let d=hypot(i+.5-x,j+.5-y)/px;if(d>=R)continue;
      let v=(1-smooth(r*.62,R,d))*(t?.29:.232);
      let k=j*size+i;arr[k]=max(106,round(arr[k]*(1-v)))
   }
 }
 groundMap=arr;G.activeTexture(G.TEXTURE4);G.bindTexture(G.TEXTURE_2D,G.createTexture());
 G.texImage2D(G.TEXTURE_2D,0,G.R8,size,size,0,G.RED,G.UNSIGNED_BYTE,arr);G.generateMipmap(G.TEXTURE_2D)
}
const inlineMaps='__SURF__';
if(!inlineMaps.startsWith('_')){
 const packed=base64toBytes(inlineMaps);
 G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D_ARRAY,G.createTexture());
 G.texImage3D(G.TEXTURE_2D_ARRAY,0,G.RGBA8,256,256,10,0,G.RGBA,G.UNSIGNED_BYTE,packed);
 G.texParameteri(G.TEXTURE_2D_ARRAY,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);
 G.texParameteri(G.TEXTURE_2D_ARRAY,G.TEXTURE_MAG_FILTER,G.LINEAR);
 G.generateMipmap(G.TEXTURE_2D_ARRAY);
}

function decode(source){
 for(let [name,[f,a,i,details,palette]] of Object.entries(source)){
    const buf=base64toBytes(a),v=new DataView(buf.buffer),extra=base64toBytes(details);
    // Packed HTML uses a mesh-local palette. Source models store literal RGBA.
    const colors=palette?base64toBytes(palette):buf,stride=palette?9:13;
    const data=new Float32Array(buf.length/stride*12);
    for(let k=0,t=0,z=0;k<buf.length;k+=stride,z+=2){
        for(let l=0;l<3;l++)data[t++]=v.getInt16(k+2*l,true)*f;
        for(let l=0;l<3;l++)data[t++]=v.getInt8(k+6+l)/127;
        const p=palette?5*extra[z+1]:k+9;
        for(let l=0;l<4;l++)data[t++]=colors[p+l]/255;
        data[t++]=extra[z]/255;
        data[t++]=palette?colors[p+4]:extra[z+1];
    }
    let kind=name==="SoftGlow"?9:/^(LumaFace|LumaCoat|Wing|Corona|Kuro|Kitsura|Tail|Gauntlet|Raiken|Imp|Silk)/.test(name)?10:['Grass','Daisy','Iris','Reed'].includes(name)?1:name==='Coat'?2:['Disk','Spark','Ring','Sphere','Slash','Wake','Fire','Petal'].includes(name)?5:/^Bloom|^Grove/.test(name)?6:/Head|Arm|Jacket|Glove|Boot|Thigh/.test(name)?7:/Dawn|Tide|Maple/.test(name)?8:name==='Grass'?1:0;
    mesh(name,data,new Uint16Array(base64toBytes(i).buffer),kind,kind===5||kind===9,kind!==9&&kind!==5&&name!=='Floret'&&name!=='Pebble')
 }
}
function draw(name,m,tint=white){
 const g=geometry[name];if(g.n===g.cap){g.cap*=2;let d=new Float32Array(g.cap*20);d.set(g.mem);g.mem=d}
 g.mem.set(m,g.n*20);g.mem.set(tint,g.n++*20+16)
}
const sun=unit([-.485,-.207,.85]);
let stats=0,lastShadow=-10;
function render(){
 for(let group of [solid,transparent])for(let o of group)if(o.n){
   G.bindBuffer(G.ARRAY_BUFFER,o.instances);G.bufferData(G.ARRAY_BUFFER,o.mem.subarray(0,o.n*20),G.DYNAMIC_DRAW)
 }
 function pass(pr,groups,depth){
    G.useProgram(pr.p);
    G.uniformMatrix4fv(pr.vp,false,depth===2?farVP:depth?lvp:vp);
    G.uniformMatrix4fv(pr.light,false,lvp);
    G.uniform1f(pr.tm,time);G.uniform3fv(pr.eye,eye);
    if(!depth){G.uniform3fv(pr.sole1,feet,0,3);G.uniform3fv(pr.sole2,feet,3,3)}
    G.uniform1i(pr.noiseMap,0);G.uniform1i(pr.depthmap,1);G.uniformMatrix4fv(pr.farLight,false,farVP);G.uniform1i(pr.surfaces,2);G.uniform1i(pr.farDepth,3);G.uniform1i(pr.footMap,4);
    G.uniform1f(pr.shadowOn,canShadow?(detailed?quality+1:1):0);
    for(let g of groups){
       if(!g.n||depth&&(!g.shadow||g.kind===1&&(depth===2||quality!==2||perfTier===0)))continue;
       G.bindVertexArray(g.vao);G.uniform1i(pr.kind,g.kind);
       G.drawElementsInstanced(G.TRIANGLES,g.amount,g.type,0,g.n);
       if(!depth)stats+=g.amount*g.n/3
    }
 }
 stats=0;G.enable(G.DEPTH_TEST);G.depthMask(true);G.depthFunc(G.LEQUAL);
 const detailed=quality>0&&perfTier>0&&farMap.ok;
 if(!lvp||canShadow&&(quality===2||time-lastShadow>=(quality?.029:.056)||mode==='photo'||storyAnchor||lastShadow<0)){
    lvp=lightFrustum(detailed?8.6:15,detailed?1.3:3.75,nearMap);
    farVP=lightFrustum(35,9,farMap);
    if(canShadow){
      G.enable(G.POLYGON_OFFSET_FILL);G.polygonOffset(.92,1.0);
      for(let layer of detailed?[farMap,nearMap]:[nearMap]){
         G.bindFramebuffer(G.FRAMEBUFFER,layer.fbo);G.viewport(0,0,layer.n,layer.n);
         G.clear(G.DEPTH_BUFFER_BIT);pass(shadowShader,solid,layer===nearMap?1:2)
      }
      G.disable(G.POLYGON_OFFSET_FILL);G.bindFramebuffer(G.FRAMEBUFFER,null)
    }
    lastShadow=time
 }
 G.clear(G.DEPTH_BUFFER_BIT);G.viewport(0,0,canvas.width,canvas.height);
 pass(lit,solid,false);
 G.depthMask(false);G.bindVertexArray(null);G.useProgram(sky.p);
 G.uniform3fv(sky.front,front);G.uniform3fv(sky.side,right.map(k=>k*fov*aspect));G.uniform3fv(sky.up,up.map(k=>k*fov));G.uniform1f(sky.tm,time);G.uniform1i(sky.noiseMap,0);
 G.drawArrays(G.TRIANGLES,0,3);
 G.enable(G.BLEND);G.blendFunc(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA);
 pass(lit,transparent,false);G.disable(G.BLEND);G.depthMask(true);
 G.bindVertexArray(null);
 for(let group of [solid,transparent])for(let o of group)o.n=0
}
