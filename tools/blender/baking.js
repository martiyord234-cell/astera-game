const assets=JSON.parse(fs.readFileSync('assets.json'));
decode(assets);world();time=3;mode='play';quality=2;S.weapon=3;
let cutlist=[];
for(let [id,c] of chapters.entries()){
 const take={...c,id,frames:[]};
 const steps=round(c.dur*24);
 for(let j=0;j<steps;j++){
    // Position samples are at 12 Hz plus camera cuts, eyelid changes and end frames.
    const t=j/24;
    let shot=shotFor(c,t);
    if(j%2&&j<steps-1&&shotFor(c,t-1/24)===shot&&shotFor(c,t+1/24)===shot)continue;
    let nodes={};sceneCapture=nodes;
    storyFrame(id,t,{},true);
    take.frames.push([j+1,shot,shotEye,shotFocus,shotFov,nodes,right,up]);
    for(let group of [solid,transparent])for(let o of group)o.n=0
 }
 cutlist.push(take)
}
fs.writeFileSync('timeline.json',JSON.stringify(cutlist,(k,v)=>typeof v==='number'?round(v*1e6)/1e6:v))
fs.writeFileSync('facades.json',JSON.stringify(buildings.filter(b=>b.design).map(({x,y,design})=>({x,y,levels:design.levels,pattern:design.pattern,parts:design.parts.map(p=>[p.id,...p.m])}))));

// Isolate the same movement used in a held combo. Sample more frequently than
// the dialogue shots to preserve the tip trajectory during the quick reversals.
sceneCapture=null;
const combo={fps:48,markers:[],frames:[]};
const startLead=.61,rate=.60;
let cue=0;
for(const c of cuts){
 combo.markers.push(1+round((startLead+(cue+c.duration*c.hit)/rate)*combo.fps));
 cue+=c.duration
}
P.x=0;P.y=-26.17;P.z=surface(P.x,P.y);P.a=-.22;
for(let j=0;j<4*combo.fps;j++){
 const t=j/combo.fps;
 time=3.35+t*rate;
 let u=(t-startLead)*rate;
 P.swing=0;P.chain=0;P.linked=P.follow=false;
 for(const [i,c] of cuts.entries()){
    if(u>=0&&u<c.duration){
       P.chain=i;P.swing=c.duration-u;P.linked=i>0;P.follow=i<cuts.length-1;break
    }
    u-=c.duration
 }
 const a=2.61-2.22*smooth(-.52,4.35,t);
 const r=4.35+.44*sin(PI*t/4);
 cueCamera([P.x+sin(a)*r,P.y+cos(a)*r,P.z+1.66],[P.x+.086,P.y+.28,P.z+1.43],.402);
 hero();
 const nodes={};
 for(const g of solid)for(let k=0;k<g.n;k++)
    nodes[g.name+k]=[g.name,...g.mem.subarray(20*k,20*k+16)];
 for(const g of [...solid,...transparent])g.n=0;
 combo.frames.push([j+1,shotEye,shotFocus,shotFov,nodes,right,up])
}
fs.writeFileSync('sword.json',JSON.stringify(combo))
