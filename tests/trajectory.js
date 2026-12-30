decode(JSON.parse(fs.readFileSync('assets.json')));world();time=3;mode='play';quality=2;
let poses=0;
for(let ratio of [0.435,0.462,0.6,0.737,1,1.17,1.33,1.77,2.1]) {
 aspect=ratio;
 let lowest=[100,0,0];
 for(const [id,c] of chapters.entries()){
   for(let j=0;j<c.dur*12;j++){
     let t=j/12; storyFrame(id,t,{},true);poses++;
     let height=eye[2]-surface(...eye);
     if(height<=.24)throw Error('ground collision '+ratio+' / '+id+' / '+t);
     if(height<lowest[0])lowest=[height.toFixed(3),id,t.toFixed(3)];
     if(!vp.every(Number.isFinite))throw Error('camera matrix');
     for(const g of Object.values(geometry))if(g.n){if(!g.mem.subarray(0,g.n*20).every(Number.isFinite))throw Error(g.name);g.n=0}
   }
 }
 console.log('aspect',aspect,'minimum camera height, chapter, time',...lowest)
}
console.log('Verified',poses,'poses');

// Exercise the underlying arm and sword kinematics for both taps and a held combo.
const check=require('node:assert/strict');
const distance3=(a,b)=>hypot(...minus3(a,b));
const close3=(a,b)=>check(distance3(a,b)<.00015,[a,b].join(' vs '));
const clearMeshes=()=>{for(const g of Object.values(geometry))g.n=0};
Object.assign(P,{x:0,y:0,a:0,z:0});
let samples=0;
for(let weapon=0;weapon<4;weapon++){
 S.weapon=weapon;
 for(const combo of [false,true])for(const [index,c] of cuts.entries()){
    P.chain=index;P.linked=combo&&index>0;P.follow=combo&&index<2;
    for(let i=0;i<=100;i++){
       let u=i/100;P.swing=c.duration*max(.00001,1-u);
       const {arm,palm,sword}=battlingRig(P,u,time);
       check(arm.every(Number.isFinite)&&palm.every(Number.isFinite)&&sword.every(Number.isFinite));
       close3(plus3(baseOf(arm),vecOf(arm,8),-.305),baseOf(palm));
       close3(plus3(baseOf(palm),vecOf(palm,8),-.301),plus3(baseOf(sword),vecOf(sword,8),-.128));
       if(i===100&&P.follow){
          const next={...P,chain:index+1,linked:true,follow:index===0};
          close3(edgeAt(sword,1),edgeAt(battlingRig(next,0,time).sword,1))
       }
       samples++
    }
    P.swing=c.duration*(1-c.hit);
    const weaponPose=battlingRig(P,c.hit,time).sword;
    // The wrist is offset from the middle of the chest. Centre the
    // cutting length on the target, including the curved Maple tip.
    for(const f of [.45,.55,.65,.75,.85,.95,1]){
       const [side,forward,height]=edgeAt(weaponPose,f);
       check(abs(side)<.16&&forward>1.3&&height>.8&&height<1.6,[weapon,index,f,side,forward,height].join(' '))
    }
    const point=edgeAt(weaponPose,1);
    hero();
    check(geometry.Wake.n>=36&&geometry.SilkLink.n===16&&geometry.SilkEnd.n===2);
    close3(baseOf(geometry.Wake.mem),point);
    for(const g of Object.values(geometry))if(g.n)check(g.mem.subarray(0,g.n*20).every(Number.isFinite),g.name);
    clearMeshes()
 }
}
function scarfPose(t,run,turnRate){
 time=t;P.swing=0;P.run=run;P.weft=turnRate;
 hero();
 const result=[0,1].map(s=>{
    const segments=Array.from({length:9},(_,i)=>i===8?geometry.SilkEnd.mem.slice(s*20,s*20+16):geometry.SilkLink.mem.slice((s*8+i)*20,(s*8+i)*20+16));
    for(let j=1;j<9;j++)close3(plus3(baseOf(segments[j-1]),vecOf(segments[j-1],4),-1),baseOf(segments[j]));
    return [baseOf(segments[0]),baseOf(segments[8])]
 });
 clearMeshes();return result
}
const breeze=scarfPose(4,0,0),later=scarfPose(4.5,0,0),running=scarfPose(4,1,0),turned=scarfPose(4,0,.91);
for(let s of [0,1]){
 close3(breeze[s][0],turned[s][0]);
 for(const alt of [later,running,turned])check(distance3(breeze[s][1],alt[s][1])>.04);
}
console.log('Verified',samples,'sword poses, four weapons, blade trails, linked combos, scarf attachment and movement');
