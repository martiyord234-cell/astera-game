// Hanami • parametric shape grammar. Each lot gets its own random stream.
// A split or repeat creates local coordinates for its children. Only terminals
// survive into the renderer. The same derivation is exported into Blender.
const villageSeed=0x5ca7a;
function growHouse(lot,index,seed=villageSeed){
 let key=(Math.imul(Math.round(lot.x*100),73856093)^Math.imul(Math.round(lot.y*100),19349663)^seed)>>>0;
 const choose=n=>{key=(Math.imul(1664525,key)+1013904223)>>>0;return Math.floor(n*key/4294967296)};
 const parts=[],pattern=choose(3),name=['PaperBay','DiamondBay','JadeBay'];
 const levels=index===0||index===6?2:index===1?1:choose(4)%3;
 const emit=(id,m,range=80)=>parts.push({id,m,range});
 // LOT -> MARKET | HALL | PAVILION. Preserve the existing foundation and door.
 function Lot(m){
    let bays=1+2*choose(2);
    for(let i=0;i<bays;i++)emit('MarketBanner',child(m,(i-(bays-1)/2)*.665,-2.682,1.836,0,0,0,.81,.81,1.04),23);
    if(!levels){Crest(child(m,0,0,4.717),choose(2));return}
    const width=3.91+choose(3)*.214,depth=3.19+choose(2)*.433;
    Tier(child(m,0,0,3.911,0,0,0,1),levels,width,depth)
 }
 // TIER -> BODY + WALL*4 + POST*4 + ROOF + (smaller TIER | CREST).
 function Tier(m,n,w,d){
    const screened=choose(2),rail=choose(2);
    emit('BayCore',child(m,0,0,0,0,0,0,w,d,1));
    for(let j=0;j<4;j++){
       const L=j%2?d:w,D=j%2?w:d;
       const side=child(m,0,0,0,j*Math.PI/2),base=child(side,0,-D/2,0);
       Wall(base,L,3+choose(2)*2,rail||j===0,screened);
       emit('RedPost',child(base,-L/2,0,0),45);
       if(!(j%2))for(let s of [-1,1])emit('FestivalLight',child(base,s*(L/2+.24),-.454,1.483),31)
    }
    const scale=(w+1.623)/5.62;
    emit('ClayEaves',child(m,0,0,1.637,0,0,0,scale,(d+1.661)/4.98,1));
    if(n>1)Tier(child(m,0,0,2.273,0,0,0,.81),n-1,w,d);
    else Crest(child(m,0,0,2.788),choose(2))
 }
 // WALL -> split into symmetric window bays and repeat a matching railing.
 function Wall(m,w,count,balcony,screened){
    for(let i=0;i<count;i++){
       let mid=i===(count-1)/2;
       let bay=child(m,(i-(count-1)/2)*w/count,0,0,0,0,0,w/count,1,1);
       emit(name[mid?pattern:screened?0:(pattern+1)%3],bay,48);
       if(balcony)emit('Handrail',bay,34)
    }
 }
 function Crest(m,style){
    if(style)emit('WindFinial',m,58);
    else for(let s of [-1,1])emit('FishFinial',child(m,s*.723,0,0,s*.29),42)
 }
 Lot(lot.m);
 return {levels,pattern,parts}
}
function dressVillage(){
 buildings.filter(b=>b.name==='Inn').forEach((b,i)=>{
   b.design=growHouse(b,i);
   b.h=b.s*(b.design.levels===2?10.3:b.design.levels?8.3:6.25)
 })
}
function showHouse(lot,d2,cheap){
 let factor=cheap?.58:quality===1?.79:1;
 for(const {id,m,range} of lot.design.parts)
    if(d2<(range===80?80:range*factor)**2)draw(id,m)
}
