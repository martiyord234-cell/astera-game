console.log('booted',stats,'plants',plants.length,'chests',chests.length,'mobs',mobs.length);
assert.equal(mode,'intro');$('start').onclick();assert.equal(mode,'play');
let ms=0;
function run(t,render=false){
 for(let i=0;i<Math.ceil(t*60);i++){if(screening)$('skipScene').onclick();ms+=1000/60;if(render)animate(ms);else{time+=1/60;update(1/60)}}
}
function moveTo(o,delta=0){
  P.x=o.x;P.y=o.y+delta;P.z=surface(P.x,P.y);P.air=P.vz=0;run(.2)
}
function log(){console.log('state',P.x,P.y,P.z,P.hp,choice?.name,task().title,S.inventory)}
function panels(){
 for(let kind of ['map','journal','pause','bag','cook','talk','help','reset','ending']){
     openPanel(kind);assert.equal(dialog,kind);assert.ok($('content').innerHTML.length>26);
     if(kind==='map')fs.writeFileSync('game-map.png',ids.mapcanvas.toBuffer('image/png'));
     closePanel()
 }
}
run(.18,true);panels();fs.writeFileSync('minimap.png',ids.radar.toBuffer('image/png'));
let key=(code,down)=>events[down?'keydown':'keyup'][0]({code,preventDefault(){}});
key('KeyW',true);run(1.59);key('KeyW',false);log();assert.equal(choice.k,'talk');
interact();assert.equal(dialog,'talk');accept();$('skipScene').onclick();assert(S.met);assert.equal(quest(),1);
key('KeyW',true);run(.88);key('KeyW',false);log();
assert.equal(choice.k,'pick');interact();log();assert(afford(0));
key('KeyW',true);key('KeyA',true);run(.795);key('KeyW',false);key('KeyA',false);log();
if(choice?.k!=='cook')moveTo(camps[0],-1.6);
interact();assert.equal(dialog,'cook');cook(0);$('skipScene').onclick();assert.equal(S.inventory[3],1);assert.equal(quest(),2);closePanel();
P.hp=21;eat(3);assert.equal(P.hp,86);
moveTo(altars[0],-1.68);interact();log();assert.equal(S.visited.length,1);
for(let i=1;i<4;i++){moveTo(altars[i],-1.25);log();interact()}
assert.equal(S.visited.length,4);travel(0);run(.2,true);assert.equal(P.hp,maxHP());
for(let i=0;i<5;i++){moveTo(chests[i],-.74);log();interact()}
assert.equal(S.opened.length,5);assert(S.side);
for(let i=0;i<3;i++){let e=mobs[i];moveTo(e,-2.36);log();heldAtk=true;run(1.31);heldAtk=false;assert.equal(e.hp,0);run(.51)}
assert.equal(S.kills,3);log();
for(let b of [1,2]){
 let e=mobs.find(o=>o.type===b);moveTo(e,-4.76);
 log();run(.5,true);heldAtk=true;let c=0;
 while(e.hp>0&&P.hp>0&&c++<48){
    if(P.skill<=0)magic();
    if(e.t>0&&e.t<.26&&P.energy>=24){roll();c++}
    else if(P.rolling<=0){
       let a=atan2(e.x-P.x,e.y-P.y);joy.x=sin(a)*.8;joy.y=cos(a)*.8;
       if(dist(P,e)<2.2)joy.x=joy.y=0
    }
    run(.373)
 }
 console.log('battle',e.hp,P.hp,quest(),c);
 assert.equal(e.hp,0);assert(P.hp>0);
 heldAtk=false;joy.x=joy.y=0;run(.87)
}
assert.equal(quest(),5);moveTo(seal,-.41);interact();$('skipScene').onclick();assert.equal(dialog,'ending');assert(S.done);closePanel();run(.2,true);
moveTo({x:15,y:river(15)});assert(P.swim);travel(0);run(.2);let p0=P.y;roll();assert(P.rolling>0);run(.62,true);console.log('roll distance',P.y-p0);assert(P.y-p0>3);
jump();run(.3);assert(P.air>.7);run(.6);assert(P.air===0);
let t1=P.hp;P.ifr=0;hurt(null,999);assert.equal(dialog,'down');assert(P.hp===0);
travel(S.checkpoint,true);assert(P.hp>0);assert(!paused);
let p2=P.x;save();restore();P.x=-100;loadGame();assert(P.x===p2&&quest()===6)
console.log('saved, respawned, questline complete',S);clearTimeout(toastTimer);
