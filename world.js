let lookSensitivity=1;
let yaw=0,pitch=.157,zoom=4.24,shake=0;
const P={x:0,y:-49,z:0,a:.49,hp:100,energy:100,air:0,vz:0,run:0,stride:0,rolling:0,swing:0,linked:false,follow:false,weft:0,skill:0,blink:0,chain:0,ifr:0,rollCd:0,cool:0,buff:0,shield:0,swim:false};
const home={x:0,y:-49},road=[[0,-91],[-8,-71],[0,-49],[1.3,-37],[-.8,-28],[0,-12],[0,9],[4,16],[3,29],[0,45],[3,64],[-10,89]];
const bossHomes=[{x:-59,y:24,z:4.7},{x:58,y:43,z:9.1}],paths=[road,[[0,11],[-12,14],[-22,19],[-39,15],[-59,24],[-68,42],[-41,61],[0,45]],[[3,29],[17,33],[33,29],[49,40],[58,43],[73,27],[70,10]], [[-1,-21],[-15,-24],[-30,-33],[-49,-27],[-50,-10],[-52,13],[-59,24]],[[0,-13],[21,-16],[48,-25],[61,-9],[59,10],[58,43]]];
const camps=[{x:-3.2,y:-29.6},{x:-39,y:17},{x:39,y:26},{x:5,y:49},{x:55,y:-29}],altars=[{x:-3.4,y:-21.3,name:'Деревня Ханами'},{x:-39,y:11.2,name:'Лисья роща'},{x:34,y:33,name:'Громовой перевал'},{x:-3,y:62,name:'Озеро звёзд'}];
const forgePoint={x:4.29,y:-20.98},npc={x:2.16,y:-39.2},seal={x:4,y:19.2};
const river=x=>6*sin(x*.057)*smooth(4,27,abs(x)),shore=(x,y)=>hypot(x,y)+4*sin(.159*x+.07*y)+3*cos(y*.24)+4*cos(y*.091+x*.046);
function fieldZ(x,y){
 let h=2.92+1.49*sin(.078*x+.043*y)*cos(y*.15)+.79*sin(.21*x+.034*y)*cos(.254*y)+.381*sin(.296*x-.249*y);
 h+=6.6*smooth(-27,-51,y)*(1-smooth(5,34,abs(x)))+5.4*smooth(22,51,x)*smooth(4,33,y)+3.6*smooth(29,60,y);
 h=mix(h,3.38,(1-smooth(9,15,abs(x)))*(1-smooth(6,14,abs(y+22))));
 h=mix(h,3.47,(1-smooth(10,18,abs(x-6)))*(1-smooth(5,12,abs(y-17))));
 h=mix(h,9.52,(1-smooth(2,8,abs(x)))*(1-smooth(1.7,5,abs(y+49))));
 for(let a of bossHomes)h=mix(h,a.z,1-smooth(12.8,20,hypot(x-a.x,y-a.y)));
 let r=abs(y-river(x)),w=6.9+3.1*smooth(4,23,abs(x))*sin(.078*x+1.4);
 h=mix(h,-1.7,1-smooth(w-3.8,w+3.61,r));
 if(abs(x)<9&&abs(y)<14)h=mix(h,mix(-1.36,2.38,smooth(4.5,8,abs(y))), (1-smooth(3,8,abs(x)))*(1-smooth(8,13,abs(y))));
 h=mix(h,-1.45,1-smooth(.6,1.3,hypot((x-18)/10.5,(y-69)/6.7)));
 h-=9.5*smooth(85,104,shore(x,y));
 return h
}
function surface(x,y){
 let h=fieldZ(x,y);
 if(abs(x)<=1.712&&abs(y+22)<5.61)h+=.044;
 if(abs(x)<2.57&&abs(y)<8.7)h=max(h,2.38+.86*(1-(y/8)**2));
 for(let b of bossHomes)if(hypot(x-b.x,y-b.y)<10.55)h=b.z+.106;
 return max(h,.065);
}
function roadDist(x,y){
 let d=3000;
 for(let p of paths)for(let k=1;k<p.length;k++){
    let [a,b]=p[k-1],u=p[k][0]-a,v=p[k][1]-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v));
    d=min(d,(x-a-u*t)**2+(y-b-v*t)**2)
 }return sqrt(d)
}
function terrain(x,y,h,d){
 let v=sin(.453*x+.214*y)*.09+.224*cos(.113*y-.06*x)+.174*sin(.346*x-.16*y)+.099*cos(.865*y+.58*x)+.114*sin(1.97*x+1.26*y);
 let pink=1-smooth(6,34,hypot(x+56,y-21)),violet=1-smooth(6,28,hypot(x-56,y-42));
 let r=.478+v*.204+pink*.23+violet*.035,g=.715+.122*v-pink*.109-violet*.21,b=.266-.075*v+pink*.029+violet*.19;
 let f=1-smooth(1.22,2.39,d+.27*sin(y*1.6)+v*.65);
 let s=max(1-smooth(.53,1.97,h+v*.34),f);
 return [mix(r,.87+v*.086,s),mix(g,.761+v*.101,s),mix(b,.511+v*.141,s)]
}
function makeTerrain(){
 const N=48,step=.94;
 for(let a=-3;a<3;a++)for(let b=-3;b<3;b++){
    let data=[],indices=[],n=N+1;
    for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
      let x=(a*N+i)*step,y=(b*N+j)*step,h=fieldZ(x,y),norm=unit([fieldZ(x-.32,y)-fieldZ(x+.32,y),fieldZ(x,y-.32)-fieldZ(x,y+.32),.64]);
      let c=terrain(x,y,h,roadDist(x,y));
      data.push(x,y,h,...norm,...c,0,1,9);let t=j*n+i;
      if(j*i)indices.push(t-n-1,t-n,t,t-n-1,t,t-1)
    }
    let g=mesh('Tile'+a+','+b,new Float32Array(data),new Uint16Array(indices),3);
    tiles.push({g,x:(a+.5)*N*step,y:(b+.5)*N*step})
 }
 mesh('Water',new Float32Array([-1,-1,1,-1,1,1,-1,1].reduce((r,x,i,a)=>i%2?r:r.concat(x*330,a[i+1]*330,0,0,0,1,1,1,1,0,1,6),[])),new Uint16Array([0,1,2,2,3,0]),4,false,false)
}
const grassCells=new Map(),tiles=[],objects=[],collide=[],plants=[],chests=[],greens=[],buildings=[],leaves=[],wisps=[],mobs=[];
function prop(name,x,y,z=fieldZ(x,y),a=0,s=1,t=s,u=s,r=0,h=1,color=white){
  let o={name,x,y,z,a,s,t,u,m:M(x,y,z,a,0,0,s,t,u),r,h,color};
  objects.push(o);if(r)collide.push(o);return o
}
function tree(x,y,s,bloom){
 let z=fieldZ(x,y);
 if(z<.67)return;
 prop(bloom?'Bloom':'Grove',x,y,z,rand(0,TAU),s,s,s,.321*s,4.2*s)
}
function plant(x,y,j){let p={x,y,z:surface(x,y),kind:j,id:plants.length,back:0};plants.push(p)}
function world(){
 makeTerrain();
 P.z=surface(P.x,P.y);
 prop('Bell',seal.x,seal.y,fieldZ(seal.x,seal.y));
 for(let d of [-1,1])collide.push({x:seal.x+d*1.35,y:seal.y,z:surface(seal.x,seal.y),r:.17,h:3.34});
 for(let [x,y,a,s] of [[-8.3,-24,-1.32,1.13],[8.8,-23,1.54,1.22],[-7.6,-14,-2.16,1.07],[9.4,-14,2,1.07],[16.4,-21,.64,1],[-18,-20,-.35,1],[-9.2,15,-.91,1.15],[-12,24,-.3,1.23],[9,27,.56,1.12],[-45,-32,1,1.19],[46,-19,.3,1.1],[12,53,.13,1.19],[-26,59,-.34,1.22]]){
   buildings.push(prop('Inn',x,y,fieldZ(x,y)-.17,a,s,s,s,3.34*s,5*s))
 }
 dressVillage();
 for(let [x,y,a,s] of [[12.41,15.88,-.127,1.32],[-42,38,-.27,1.06],[41,55,.52,1.19],[-13,72,.25,1.16]]){
   buildings.push(prop('SkyTemple',x,y,surface(x,y)-.163,a,s,s,s,4.38*s,15*s))
 }
 for(let [x,y,a,s] of [[1,-36,0,1],[0,8.74,0,1.17],[-31,16,1.38,1.04],[31,29,1.97,1.1],[0,47,-.23,1],[1,-74,.36,.91]]){
    let h=fieldZ(x,y);prop('Gate',x,y,h,a,s);
    for(let i of [-1,1])collide.push({x:x+2.83*i*s*cos(a),y:y+2.83*i*s*sin(a),r:.34*s,h:6,z:h})
 }
 prop('Bridge',0,0,2.38);
 for(let i of [-1,1])for(let y=-7.8;y<=8;y+=.52)collide.push({x:i*2.39,y,z:surface(0,y),r:.119,h:1.04});
 for(let [x,y] of [[0,-45],[1,-35],[0,-18],[0,-10],[0,10],[4,23],[2,34],[1,46],[-11,14],[-22,19],[-41,15],[24,31],[39,32]]){
    for(let i of [1,-1]){let a=x+(abs(x)<8?i*2.58:0),b=y+(abs(x)<8?0:i*2.72);
    prop('Lamp',a,b,surface(a,b),0,.838,.838,.838,.2,1.6)}
 }
 for(let a of altars){a.z=surface(a.x,a.y);prop('Beacon',a.x,a.y,a.z,0,1,1,1,.65,2.2)}
 for(let a of camps){a.z=surface(a.x,a.y);prop('Pot',a.x,a.y,a.z,0,1,1,1,.55,1.61)}
 for(let [i,b] of bossHomes.entries()){
    prop('Arena',b.x,b.y,b.z+.053,.1,11.3,11.3,1);
    for(let j=0;j<8;j++){
       let a=j*PI/4+PI/8,x=b.x+cos(a)*11.41,y=b.y+sin(a)*11.41;
       prop('Spire',x,y,b.z,a,1,1,rand(.65,1.26),.61,4)
    }
 }
 for(let [x,y] of [[5,-32],[-12,-35],[-13,11],[23,19],[15,45],[-49,34],[53,25],[62,-25],[-48,-20],[10,-64],[-15,82],[-75,44],[-52,67],[73,12],[23,-69],[-31,-58]])chests.push({x,y,z:surface(x,y),id:chests.length});
 for(let [x,y,k] of [[-1.6,-42,0],[2.5,-44,1],[.06,-34,1],[-2.15,-32.4,0],[2.17,-32,2],[4,-30,1],[-5.34,-27.5,0],[.4,-27,2],[-1.28,-19,0],[1.92,-16,1],[-2,-38,0],[-1.88,-51,2]])plant(x,y,k);
 for(let p of camps)for(let i=0;i<3;i++){let a=TAU*i/3;plant(p.x+cos(a)*2.1,p.y+sin(a)*2.1,i)}
 for(let i=0;i<380;i++){
   let x=rand(-88,88),y=rand(-85,85);
   if(fieldZ(x,y)>1.21&&roadDist(x,y)<7.77&&collide.every(o=>hypot(x-o.x,y-o.y)>o.r+1)&&plants.every(o=>hypot(x-o.x,y-o.y)>3))plant(x,y,i%3)
 }
 for(let [x,y,s,b] of [[-5.7,-47.4,1.194,1],[6.3,-43,1.166,1],[-7.9,-36,1.24,0],[10,-35,1.33,1],[-4.6,-29.68,.78,1],[6.9,-28.61,.841,1],[-11,-18,1.19,1],[5.16,-11,1.188,1],[-6,-8,1,0],[-7,10,1.06,1],[18.5,9.77,1.155,1],[19,23,1.54,0],[-4,28,1.248,1],[4,-54,1.234,0],[-6,-56,1.31,1]]){
    tree(x,y,s,b)
 }
 for(let i=0;i<810;i++){
   let x=rand(-98,98),y=rand(-96,96),s=rand(.63,1.54);
   if(shore(x,y)>94||roadDist(x,y)<4||abs(x)<14&&y>-53&&y<27||bossHomes.some(b=>hypot(x-b.x,y-b.y)<13.4)||collide.some(o=>hypot(x-o.x,y-o.y)<o.r+s*2.65))continue;
   if(i%5===1)prop('Bluff',x,y,fieldZ(x,y)-.21,rand(0,TAU),s*1.53,s*1.73,s*1.42,s*1.435,s*1.38);
   else tree(x,y,s,rnd()<(x<-30?.68:.34))
 }
 for(let j=0;j<98;j++){
    let a=rand(0,TAU),r=rand(109,172),x=r*cos(a),y=r*sin(a),w=rand(8,27),h=rand(10,38),v=rand(.76,1.01);
    prop(j%5==1?'Bluff':'Cliff',x,y,-5,a,w,w*.88,h,0,h,[v,1,1.16,1]);
    if(j%3==0)prop('Cliff',x+8,y+7,-7,a+2,w*.68,w*.59,h*1.07)
 }
 for(let j=0;j<42;j++){
    let a=rand(0,TAU),r=rand(75,106),x=r*cos(a),y=r*sin(a),w=rand(3,11),h=rand(3,17);
    if(bossHomes.every(o=>hypot(x-o.x,y-o.y)>13+w))prop(j%2?'Bluff':'Cliff',x,y,-2,a,w,w*.88,h,w*.804,h*.88)
 }
 for(let j=0;j<14;j++){
    let a=rand(0,TAU),x=cos(a)*rand(54,99),y=sin(a)*rand(56,96),w=rand(1.32,4),h=rand(25,51);
    prop('Cliff',x,y,h,a,w,w,-2.41*w);prop('Bluff',x,y,h,a,w*1.12,w*1.01,w*.463);
    if(j%3===0)prop('Gate',x,y,h+.375*w,a,.55);
    else prop('BloomL',x,y,h+.29*w,a,.63)
 }
 for(let j=0;j<940;j++){
   let x=rand(-87,87),y=rand(-89,89),z=fieldZ(x,y),d=roadDist(x,y);
   if(z<.38||d<1.891||bossHomes.some(b=>hypot(x-b.x,y-b.y)<11.88))continue;
   let r=rand(.24,1.03);
   prop(pick(['Cliff','Bluff','Bush','Bush']),x,y,z-.063,rand(0,TAU),r*1.22,r,r*.79)
 }
 for(let j=0;j<52000;j++){
   let x=j<7300?rand(-16,16):rand(-97,97),y=j<7300?rand(-59,-26):rand(-95,95),z=fieldZ(x,y);
   if(z<.67||roadDist(x,y)<rand(.97,2.157)||bossHomes.some(b=>hypot(x-b.x,y-b.y)<11.42))continue;
   let s=rand(.56,1.421);
   let cell=floor(x/9)*64+floor(y/9);if(!grassCells.has(cell))grassCells.set(cell,[]);grassCells.get(cell).push(greens.length);
   greens.push({x,y,m:M(x,y,z-.039,rand(0,TAU),0,0,s),type:rnd()<.086?(rnd()>.5?'Daisy':'Iris'):'Grass'})
 }
 for(let p of [...plants,...chests]){
   function isOpen(x,y){
     return shore(x,y)<91&&fieldZ(x,y)>.8&&!collide.some(o=>hypot(x-o.x,y-o.y)<o.r+.623)&&!bossHomes.some(o=>hypot(x-o.x,y-o.y)<12.63)&&!objects.some(o=>['Cliff','Bluff','Bush'].includes(o.name)&&abs(o.z-surface(x,y))<2.1&&hypot(x-o.x,y-o.y)<o.s+.39)
   }
   if(!isOpen(p.x,p.y))for(let i=1;i<500;i++){
      let a=i*2.39,x=p.x+cos(a)*i*.052,y=p.y+sin(a)*i*.052;
      if(isOpen(x,y)&&[...plants,...chests].every(o=>o===p||hypot(o.x-x,o.y-y)>.97)){
        p.x=x;p.y=y;p.z=surface(x,y);break
      }
   }
 }
 for(let j=0;j<191;j++)leaves.push([rand(-14,14),rand(-13,15),rand(0,10),rand(.048,.184),rand(0,TAU)]);
 for(let j=0;j<19;j++)wisps.push([rand(0,TAU),rand(18,65),rand(19,31),rand(.59,1.231)]);
 for(let [x,y] of [[-3.92,12],[-6.3,14],[-15,14],[-22,18],[-28,17],[-35,17],[16,33],[21,30],[27,29],[37,32],[44,36],[44,39],[-13,-23],[-22,-29],[-32,-32],[-52,-23],[-59,-12],[17,-16],[35,-24],[53,-20],[61,12],[-1,39],[3,55],[-23,62],[-33,61],[4,-71],[-8,-74]])makeEnemy(x,y,0);
 for(let i=0;i<2;i++)makeEnemy(bossHomes[i].x,bossHomes[i].y,i+1);
 // A covered weapon stand on the eastern side of Hanami square.
 const f=forgePoint;
 f.z=surface(f.x,f.y);
 prop('Forge',f.x,f.y,f.z,-1.47,1,1,1,1.39,3.8);
 for(let sign of [-1,1])collide.push({x:f.x-.684,y:f.y+sign*1.374,z:f.z,r:.57,h:2.55});
 for(let [x,y,a,s] of [[-2.37,-46,1.57,.96],[3.48,-47,1.52,1.11],[-3.4,-23.9,1.43,.93],[-3.7,-17.35,1.36,.91],[-3.63,-15.58,1.54,.91],[4.02,-19.2,1.371,.92],[3.19,-10.48,1.38,.83],[-4.61,14.01,2.52,1.02],[8.712,11.02,.16,1.03],[10.78,11.34,.16,1.02]]){
    prop('Fence',x,y,fieldZ(x,y),a,s,s,s,0,.94);
    for(let i of [-.79,-.26,.26,.79])collide.push({x:x+s*i*cos(a),y:y+s*i*sin(a),z:fieldZ(x,y),r:.197,h:.769*s});
 }
 for(let j=0;j<485;j++){
    let y=rand(-54,-8.7),d=rand(-3.2,3.2),x=1.16*sin((y+49)*.281)+d;
    if(abs(y+23)>7&&rnd()<.63)continue;
    const z=fieldZ(x,y),elev=abs(fieldZ(x,y+.27)-fieldZ(x,y-.27));
    if(elev>.18)continue;
    let a=rand(0,TAU),s=rand(.271,.88),name=abs(d)>1.43||j%7?'Floret':'Pebble';
    if(abs(x)<1.72&&abs(y+22)<5.61)continue;
    let o=prop(name,x,y,z+.023,a,s,s,s);
    let u=atan2((fieldZ(x+.34*cos(a),y+.34*sin(a))-fieldZ(x-.34*cos(a),y-.34*sin(a))),.68),v=atan2((fieldZ(x-.34*sin(a),y+.34*cos(a))-fieldZ(x+.34*sin(a),y-.34*cos(a))),.68);
    o.m=M(x,y,z+.023,a,v,-u,s)
 }
 for(let j=0;j<354;j++){
    let x=rand(-79,82),sign=j%2?1:-1,y=river(x)+sign*rand(1.65,10);
    if(abs(x)>3.2&&fieldZ(x,y)>.01&&fieldZ(x,y)<.689)prop('Reed',x,y,fieldZ(x,y)-.049,rand(0,TAU),rand(.8,2.2));
 }
 // Hand-built objects sit over the terrain. Preserve the island seed and original collectible IDs.
 prop('Paving',0,-22,3.38);
 for(let [x,y,a,s] of [[-3.54,-18.96,-.41,1.08],[4.67,-25.72,-.83,1.04],[3.91,-37,-.65,.91],[-4.5,12,.51,1.04],[5.42,25,.61,1.05]]){
    prop('Cart',x,y,surface(x,y)-.022,a,s,s,s,.684*s,2.77*s)
 }
 for(let [x,y,s] of [[-2.87,-24.94,.76],[-3.14,-23.36,.584],[3.49,-24.63,.69],[2.43,-19.05,.74],[-2.15,-17.46,.72],[2.74,-45.63,.81],[-2.34,-44.45,.64],[-2.73,10.94,.8],[2.35,11.31,.8],[3.33,-36.92,.71],[-2.13,-35.77,.86],[-4.19,-27.25,.78],[4,24,.93]]){
    prop('Azalea',x,y,surface(x,y)-.03,1.46*x,s,s,s,.338*s,s)
 }
 for(let p of plants)if(abs(p.x)<1.76&&abs(p.y+22)<5.61){p.x=p.x<0?-1.988:1.951;p.z=surface(p.x,p.y)}
 bakeFootprints()

}
const blocked=new Set();
function camera(){
 blocked.clear();
 let intro=mode==='intro',x=P.x,y=P.y,z=P.z,camYaw=yaw,camPitch=pitch,d=zoom;
 let targetZ=z+1.115,sideShift=.14;
 if(intro){
    camYaw=-.146+.035*sin(time*.096);camPitch=.012+.008*cos(time*.276);
    d=aspect<.94?4.7:4.65;sideShift=aspect<.94?-.281:-1.959;targetZ=z+(aspect<.94?1.158:1.307)
 }else{
    if(inBoss&&mode!=='photo'){d=max(d,6.35);targetZ+=.52;camPitch=max(camPitch,.185)}
    targetZ+=P.air*.74;
    if(mode==='photo'){targetZ+=.299*(1-smooth(1.4,3.6,d));sideShift=0}
 }
 
 let tx=x+sideShift*cos(camYaw),ty=y+sideShift*sin(camYaw);
 if(!intro){
    // Ease upward on ridges, keeping the viewing ray above the hillside.
    let a=sin(camYaw),b=-cos(camYaw),minAngle=camPitch;
    for(let j=.6;j<=d+.08;j+=.28){
       const level=fieldZ(tx+a*j,ty+b*j);
       minAngle=max(minAngle,atan2(level+.5-targetZ,j));
       let rise=level-z;
       if(rise>.185){
          let l=clamp(j/d,.035,1),offset=targetZ-z;
          minAngle=max(minAngle,atan2(rise+.261-(1-l)*.414-offset*l,j)+.058)
       }
    }
    camPitch=clamp(minAngle,-.29,1.19)
 }
 let back=[sin(camYaw)*cos(camPitch),-cos(camYaw)*cos(camPitch),sin(camPitch)];
 if(!intro){
    for(let o of objects){
       if(abs(o.x-tx)>d+max(8,o.s)||abs(o.y-ty)>d+max(8,o.s)||o.name==='Bridge'||o.name==='Arena')continue;
       let tower=o.name==='SkyTemple',inn=o.name==='Inn',trees=o.name==='Bloom'||o.name==='Grove';
       let rad=tower?o.s*4.45:inn?o.s*3.66:trees?.58*o.s:o.name==='Gate'?o.s*4.11:o.name==='Bell'?.91:o.name==='Cliff'||o.name==='Bluff'?o.s*1.12:o.r;
       if(!rad||o.z>targetZ+6)continue;
       let hgt=trees?o.s*6.6:o.name==='Gate'?o.s*6.236:o.h;
       let u=clamp(((o.x-tx)*back[0]+(o.y-ty)*back[1])/(back[0]**2+back[1]**2),0,d);
       let sep=hypot(tx+u*back[0]-o.x,ty+u*back[1]-o.y);
       if(o.name==='Gate'){
          let near=false;
          for(let s of [-1,1]){
             let px=o.x+2.83*s*o.s*cos(o.a),py=o.y+2.83*s*o.s*sin(o.a);
             let f=clamp(((px-tx)*back[0]+(py-ty)*back[1])/(back[0]**2+back[1]**2),0,d);
             if(f>.08&&hypot(tx+f*back[0]-px,ty+f*back[1]-py)<.735*o.s)near=true
          }
          if(near||sep<rad&&u>0&&targetZ+u*back[2]>o.z+o.s*2.83)blocked.add(o);
          continue
       }
       if((u>.01||sep<rad*.825)&&sep<rad+.24&&targetZ+u*back[2]<o.z+hgt+.3){
          if(tower||inn||trees||o.name==='Bell'||o.name==='Pot'||o.s>1.3||o.h>1.9)blocked.add(o)
       }
    }
 }
 front=back.map(n=>-n);right=[cos(camYaw),sin(camYaw),0];up=cross(right,front);
 eye=[tx+d*back[0]+shake*sin(time*183),ty+d*back[1],targetZ+d*back[2]+shake*sin(time*251)];
 fov=Math.tan((intro?.423:.491)+(aspect<1?.102:0)+P.rolling*.058);
 vp=mul([1/(aspect*fov),0,0,0,0,1/fov,0,0,0,0,-1.00044,-1,0,0,-.13999,0],view(eye,front))
}
const playerObject=P;
function scenery(P=playerObject,chapter=-1){
 let id=M(),cheap=quality===0||perfTier===0;
 let slope=fov*aspect;
 function visible(x,y,z,r){
    let ax=x-eye[0],ay=y-eye[1],az=z-eye[2],q=front[0]*ax+front[1]*ay+front[2]*az;
    return q+r>.01&&abs(ax*right[0]+ay*right[1])<q*slope+r*(1+slope)&&abs(ax*up[0]+ay*up[1]+az*up[2])<q*fov+r*1.42
 }
 draw('Water',id);
 for(let o of tiles)if(hypot(o.x,o.y)<137&&(visible(o.x,o.y,3,37)||hypot(P.x-o.x,P.y-o.y)<49))draw(o.g.name,id)
 for(let o of objects){
    if(blocked.has(o)||chapter===7&&o.name==='Bell')continue;
    if(chapter===8&&o.name==='Azalea'&&o.y<-24.5&&o.x>0)continue;
    let n=o.name,d2=(o.x-P.x)**2+(o.y-P.y)**2;
    let tree=n==='Bloom'||n==='Grove';
    if(tree&&d2>(cheap?46:68)**2||n==='Bush'&&d2>32**2||n==='Gate'&&d2>77**2||n==='Lamp'&&d2>57**2||n==='Inn'&&d2>73**2||n==='SkyTemple'&&d2>103**2)continue;
    if(d2>(n==="Paving"?32:n==="Inn"||n==="SkyTemple"?23:tree?16:10)**2&&!visible(o.x,o.y,o.z,tree?6.6*o.s:max(o.u,o.s,abs(o.u),o.h,n=='Bridge'?10:n==='Gate'?6.5*o.s:3.1)))continue;
    if(tree&&d2>(cheap?7:quality==1?11:17)**2)n+='L';
    if(tree&&hypot(eye[0]-o.x,eye[1]-o.y)<3.35*o.s&&eye[2]>o.z+o.s*1.88&&eye[2]<o.z+8*o.s)continue;
    if(n==='Inn'&&d2>(cheap?11:quality===1?17:33)**2)n+='L';
    if((n==='Pebble'||n==='Floret')&&(d2>(cheap?8:quality===1?11:16)**2||cheap&&n==='Pebble'))continue;
    if((n==='Reed'||n==='Fence'||n==='Forge')&&d2>32**2)continue;
    if((n==='Cart'||n==='Azalea')&&d2>(cheap?10:quality===1?17:24)**2)continue;
    if(n==='Bell'&&d2>52**2)continue;
    if(n==='SkyTemple'&&d2>(cheap?17:quality===1?31:51)**2&&!(mode==='intro'&&o.x===12.41))n+='L';
    if(tree&&!cheap&&n.endsWith('L')&&d2<(quality===1?16:27)**2)draw(o.name+'Canopy',o.m);
    draw(n,o.m,o.color);
    if(o.design)showHouse(o,d2,cheap);
 }
 if(dist(P,forgePoint)<29&&![...blocked].some(o=>o.name==='Forge')){
    const f=forgePoint,xx=f.x-.697,yy=f.y-1.511;
    for(let i=0;i<7;i++){
        const a=i*TAU/7;
        draw('Fire',M(xx+.194*cos(a),yy+.164*sin(a),f.z+.951,a,0,0,.156,.133,.28+.113*sin(9*time+2.2*i)));
        let v=(i/7+time*.53)%1;
        draw('Spark',M(xx+.179*sin(time+a),yy+.184*cos(2*v+a),f.z+1.01+v*1.071,0,0,0,.044,.061,.095),[1,.51,.19,1-v])
    }
 }
 let r=cheap?9:quality==1?12:18;
 for(let gx=floor((P.x-r)/9);gx<=floor((P.x+r)/9);gx++)for(let gy=floor((P.y-r)/9);gy<=floor((P.y+r)/9);gy++)for(let i of grassCells.get(gx*64+gy)||[]){
    if(cheap&&i%3!==0||mobile&&i%4===0)continue;
    let o=greens[i];if(chapter>=0&&hypot(o.x-P.x,o.y-P.y)<(chapter===8?1.91:1.04))continue;if(abs(o.x)<1.73&&abs(o.y+22)<5.61)continue;
    if((!mobile||i%3!==2)&&abs(o.x-P.x)<r&&(P.y-o.y)**2+(P.x-o.x)**2<r*r&&visible(o.x,o.y,o.m[14],.82)&&(o.type=='Grass'||i%2===0))draw(o.type,o.m)
 }
 if(chapter<0)for(let p of plants)if(p.back<=0&&dist(P,p)<26){
    draw(['Fruit','Shroom','Mint'][p.kind],M(p.x,p.y,p.z,p.id));
    if(dist(P,p)<11)twinkle(p.x,p.y,p.z+.932+.08*sin(2*time+p.id),.109,p.id)
 }
 if(chapter<0)for(let p of chests)if(!p.open&&dist(P,p)<42){draw('Chest',M(p.x,p.y,p.z));twinkle(p.x,p.y,p.z+1.1,.168)}
 for(let c of camps)if(dist(P,c)<39&&![...blocked].some(o=>o.name==='Pot'&&o.x===c.x)){
    for(let i=0;i<7;i++){
      const a=i*TAU/7;
      draw("Fire",M(c.x+.291*cos(a),c.y+.291*sin(a),c.z+.083,a,0,0,.261,.27,.54+.195*sin(11*time+i*3)))
    }
    for(let i=0;i<7;i++){let t=(time*.717+i/7)%1;draw('Spark',M(c.x+.29*sin(5*i+2*t),c.y+.214*cos(i+5*t),c.z+.2+t*1.654,0,0,0,.068*(1-t),.047,.113),[1,.648,.151,1-t])}
 }
 if(chapter<0)for(let p of altars)if(dist(P,p)<35&&![...blocked].some(o=>o.name==='Beacon'&&o.x===p.x)){
    draw('Ring',M(p.x,p.y,p.z+1.72,time,1.19,.08,.712),[.3,.936,1,.68]);
 }
 for(let [i,j,k,r,a] of leaves){
    let h=10-((k+time*.964)%10),x=P.x+((i+14+time*.74)%28)-14+sin(a+time*.739)*.89,y=P.y+j+sin(a+time)*.4,z=P.z+h-1;
    draw('Petal',M(x,y,z,time+a,sin(2.1*time+a),time*2+a,r),[1,.921,1,.96])
 }
 for(let [a,r,h,s] of wisps){
    let ang=a+time/r*3.1;draw("Bird",M(r*cos(ang),r*sin(ang),h+sin(ang*11),ang,0,.197,.845,.567,s*(sin(time*4+a)*1.6+.5)))
 }
}
function twinkle(x,y,z,k,a=0){
 let f=k*(.706+.32*sin(4*time+a));
 draw('Spark',M(x,y,z,0,0,0,f*.66,f*.66,f*2.3),[1,.972,.642,1]);
 draw('Spark',M(x,y,z,time+a,0,PI/2,f*.66,f*.66,f*2),[1,1,.841,1])
}
