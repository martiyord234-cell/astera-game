assert.equal(mode,'intro');$('start').onclick();assert.equal(mode,'play');
const down=(id,p,x,y)=>$(id).onpointerdown({currentTarget:$(id),clientX:x,clientY:y,pointerType:'touch',pointerId:p,preventDefault(){}});
const move=(p,x,y)=>events.pointermove[0]({pointerId:p,clientX:x,clientY:y});
const lift=p=>events.pointerup[0]({pointerId:p,pointerType:'touch'});
function sim(t){
 for(let f=0;f<t*60;f++){time+=1/60;update(1/60);assert(!Number.isNaN(P.z));assert(P.hp>0)}
}
function goto(x,y){
  let frames=0,d=0;
  down('stick',1,50,5);
  while((d=hypot(P.x-x,P.y-y))>.23&&frames++<420){
    let a=atan2(x-P.x,y-P.y)+yaw;
    move(1,50+40*sin(a),50-40*cos(a));sim(1/60)
  }
  lift(1);return d
}
down('stick',1,50,0);sim(1.59);lift(1);assert.equal(choice.k,'talk');
down('interact',3,300,75);assert.equal(dialog,'talk');accept();$('skipScene').onclick();
assert(goto(0,-34.42)<.3);assert.equal(choice.k,'pick');
down('interact',3,300,75);assert(afford(0));
assert(goto(-3.2,-30.97)<.3);assert.equal(choice.k,'cook');
down('interact',3,300,75);assert(dialog==='cook');cook(0);$('skipScene').onclick();closePanel();
assert(quest()===2);
console.log('First two quests and touch inputs passed')
for(let [x,y] of [[0,-26],[0,-9],[0,9]]){
 let diff=goto(x,y);console.log('road',x,y,P.x.toFixed(2),P.y.toFixed(2),P.hp);assert(diff<.3)
}
down("attack",7,904,400);down("magic",8,795,400);
assert(P.skill>0);sim(.4);lift(8);goto(-3.9,12.41);sim(2.4);lift(7);
console.log("Mobs at bridge defeated",S.kills)
assert(S.kills>=2);assert(!heldAtk);
down('scene',3,461,130);move(3,583,130);move(3,610,236);lift(3);assert(yaw<-.3&&pitch>.2);
down("roll",4,901,350);sim(.231);assert(P.rolling>0&&P.energy===76);sim(1);assert(P.rolling===0);
let heal=P.hp;S.inventory[0]=1;P.hp=64;eat(0);assert(P.hp===79);
S.inventory[4]=1;eat(4);assert(P.buff===45);S.inventory[5]=1;eat(5);assert(P.shield===55);
openPanel('map');assert(paused);closePanel();save();console.log('Camera, roll, food and save passed.');
clearTimeout(toastTimer)
