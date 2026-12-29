decode(JSON.parse(fs.readFileSync('assets.json')));
world();
let placed=[];
for(let o of objects){
 let n=o.name,d=dist(o,P);
 if(['Grove','Bloom'].includes(n)&&d>21&&Math.hypot(o.x,o.y+24)>16)n+='L';
 if(n==='Inn'&&d>58)n+='L';
 if(n==='SkyTemple'&&d>75)n+='L';
 placed.push([n,[...o.m]]);
}
for(let c of plants)placed.push([['Fruit','Shroom','Mint'][c.kind],[...M(c.x,c.y,c.z,c.id)]])
for(let c of chests)placed.push(['Chest',[...M(c.x,c.y,c.z)]])
for(let o of greens)if(!(abs(o.x)<1.76&&abs(o.y+22)<5.61)&&(dist(P,o)<23||Math.hypot(o.x,o.y+24)<14||rnd()<.017))placed.push([o.type,[...o.m]])
function listNow(){
 let items=[];
 for(let g of [...solid,...transparent]){
    for(let i=0;i<g.n;i++)items.push([g.name,[...g.mem.slice(i*20,i*20+16)]]);
    g.n=0
 }
 return items
}
mobs.at(-2).a=-1.98;mobs.at(-1).a=1.96;
for(let o of mobs)if(!o.type)placed.push(['Imp',[...M(o.x,o.y,o.z+.9,PI)]])
let p={...P};
P.x=2;P.y=-25;time=3;littleFriend();
placed.push(...listNow().filter(([n])=>n.startsWith('Kuro')));
P.x=-59;P.y=24;spirits();
placed.push(...listNow().filter(([n])=>n==='Tail'||n==='Kitsura'));
P.x=58;P.y=43;spirits();
placed.push(...listNow().filter(([n])=>n==='Raiken'||n==='Gauntlet'));
placed.push(['Imp',[...M(npc.x,npc.y,surface(npc.x,npc.y)+1.4,PI,0,0,.8)]])
Object.assign(P,p);
let land=[],tris=[],colors=[];
for(let a=-120;a<=120;a++)for(let b=-120;b<=120;b++){
  let h=fieldZ(a,b);land.push([a,b,h]);colors.push(terrain(a,b,h,roadDist(a,b)));
  let t=land.length-1;
  if(a>-120&&b>-120)tris.push([t-242,t-1,t,t-241])
}
let anim=[];S.weapon=3;;
for(let j=0;j<=143;j++){
    time=j/24;let t=max(0,time-1.6);P.a=.42*(1-smooth(0,.3,t));
    let u=clamp((t-1.38)/.56);P.run=smooth(0,.3,t)*(1-sin(PI*u)*.95)*(1-smooth(2.94,3.44,t));
    P.y=-49+clamp(t-.13,0,3.03)*3.648+2.25*u;P.z=surface(P.x,P.y);
    P.stride=t*9.56;P.rolling=u>0&&u<1?.56*(1-u):0;
    hero();let items=listNow().filter(([n])=>n!=='Disk'&&n!=='Spark');
    let cam=[-1.11+.42*sin(time*.95),P.y-4.21,P.z+2.28+.912*sin(PI*u)];
    anim.push({items,cam,target:[-.36,P.y+.32,P.z+1.19]});
}
fs.writeFileSync('map.json',JSON.stringify({placed,land,tris,colors,anim}))

P.x=-.17;P.y=-26.4;P.z=surface(P.x,P.y);P.run=P.rolling=P.swing=0;P.a=PI+.05;time=3;hero();
let demo=listNow().filter(([n])=>!['Spark','Disk'].includes(n));
fs.writeFileSync('front.json',JSON.stringify({demo,base:[P.x,P.y,P.z]}));
