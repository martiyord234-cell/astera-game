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
