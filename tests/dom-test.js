const keys=(code)=>events.keydown[0]({code,preventDefault(){}});
const renderUI=()=>{camera();scenery();hero();spirits();sealEffect();render();drawHUD()};
const go=(x,y)=>{P.x=x;P.y=y;P.z=surface(x,y);P.air=P.vz=0;update(.013);renderUI()};
const buttons=()=>Array.from(document.querySelectorAll('#content button[data-do]'));
const contains=t=>buttons().find(e=>e.textContent.includes(t));
const selectSword=i=>push(document.querySelectorAll('.pickBlade')[i]);
function ok(t){console.log('PASS',t)}
assert.equal(mode,'intro');tap('start');assert.equal(mode,'play');
renderUI();assert.equal(music.volume,.48);assert.equal(music.paused,false);
tap('vol');assert(music.paused);tap('vol');assert(!music.paused);
tap('settings');assert.equal(dialog,'pause');$('mix0').oninput({target:{value:'27'}});assert.equal(score.volume,.27);
$('mix1').oninput({target:{value:'52'}});assert.equal(effectsVolume,.52);
closePanel();bgm=.11;readMix();assert.equal(bgm,.27);ok('music · 2 sliders, pause and restore');
keys('KeyT');assert.equal(dialog,'forge');assert.equal(browse,1);
assert(contains('Не хватает 45').hasAttribute('disabled'));assert(!purchase(1));assert.equal(S.coins,0);
for(let i=0;i<4;i++){selectSword(i);assert.equal(browse,i);assert($('content').querySelector('.cabinet img').src.length>10000)}
keys('KeyT');assert(!paused);ok('T · every weapon asset, selected tabs, cost gate');
go(2.12,-39.76);assert.equal(choice.k,'talk');interact();push(contains('Я помогу'));$('skipScene').onclick();assert.equal(S.coins,8);
go(0,-34.35);interact();assert(afford(0));go(-3.15,-30.88);assert.equal(choice.k,'cook');interact();push(contains('Готовить'));$('skipScene').onclick();assert.equal(S.coins,10);closePanel();
go(chests[0].x,chests[0].y-.5);assert.equal(choice.k,'loot');interact();renderUI();assert.equal(S.coins,45);
assert.equal(S.xp,61);assert.equal($('xpValue').textContent,'61 / 90 XP');assert.equal($('cash').textContent,'45');
go(2.11,-20.97);assert.equal(choice.k,'forge');interact();assert.equal(dialog,'forge');assert.equal(browse,1);push(contains('Купить за 45'));assert.equal(S.weapon,1);assert.equal(S.coins,0);assert.equal(S.owned.length,2);
assert(!purchase(1));assert.equal(S.coins,0);assert($('content').textContent.includes('Куплен и экипирован'));push(contains('К игре'));assert(!paused);ok('Luma + stew + first chest = 45 gold · forge in village · auto-equip');
go(1,-26);
let backup=JSON.parse(localStorage.getItem(saveKey));
S.coins=111;S.owned=[];S.weapon=0;restore();loadGame();assert.equal(S.coins,0);assert.deepEqual(S.owned,[0,1]);assert.equal(S.weapon,1);
let copy=JSON.parse(JSON.stringify(backup));delete copy.S.owned;delete copy.S.weapon;localStorage.setItem(saveKey,JSON.stringify(copy));restore();loadGame();assert.equal(S.weapon,0);assert.deepEqual(S.owned,[0]);assert.equal(S.xp,61);
localStorage.setItem(saveKey,JSON.stringify(backup));restore();loadGame();ok('old save & purchased weapons persist');
earn(29,125);assert.equal(level(),2);assert.equal(maxHP(),108);assert.equal(P.hp,108);tap('forge');assert.equal(browse,2);push(contains('Купить за 125'));assert.equal(S.coins,0);assert.equal(S.weapon,2);
selectSword(1);push(contains('Взять в руку'));assert.equal(S.weapon,1);selectSword(2);push(contains('Взять в руку'));assert.equal(S.weapon,2);assert.equal(S.coins,0);closePanel();
let foe=mobs[0];go(foe.x,foe.y-1.6);P.a=0;P.hp=64;P.chain=2;foe.hp=1000;impact();assert.equal(P.hp,73);assert.equal(foe.hp,1000-adjust(47));ok('rare / epic exchange, level up, heal');
earn(95,260);tap('bag');push(contains('Кузница'));assert.equal(browse,3);push(contains('Купить за 260'));closePanel();assert.equal(S.weapon,3);assert.equal(S.coins,0);assert.equal(level(),3);
const other=mobs[1];other.x=P.x;other.y=P.y-3.1;other.z=P.z;other.hp=1000;foe.hp=1000;P.chain=2;impact();assert.equal(foe.hp,1000-adjust(66)-adjust(27));assert.equal(other.hp,1000-adjust(27));assert.equal(S.owned.length,4);
S.weapon=1;foe.hp=1000;impact();assert.equal(foe.hp,1000-adjust(48));
S.weapon=3;renderUI();P.hp=maxHP();save();S.weapon=0;restore();loadGame();assert.equal(S.weapon,3);assert.equal(S.owned.length,4);ok('ember hit · legendary AOE, reload after collecting all blades');
keys('KeyP');assert.equal(mode,'photo');let oldY=yaw;assert($('hud').hidden);tap('photoTurn');photoRender();tap('photoIn');tap('photoOut');tap('photoHide');assert($('cameraBar').hidden);keys('Escape');assert.equal(mode,'play');assert.equal(yaw,oldY);tap('settings');push(contains('Фоторежим'));assert.equal(mode,'photo');tap('photoBack');assert.equal(mode,'play');ok('photo from menu and hotkey, restore camera');
S.done=true;S.boss=[true,true];S.kills=3;
for(let i=1;i<=2;i++){
 let home=bossHomes[i-1],boss=mobs.find(m=>m.type===i);boss.hp=0;
 go(home.x,home.y-2.2);assert.equal(choice.k,'echo');interact();assert.equal(dialog,'echo');
 push(contains('Вызвать эхо'));assert.equal(inBoss,boss);assert(boss.hp>500);assert(boss.echo);const old=S.coins;
 P.a=0;P.skill=0;magic();let n=0;heldAtk=true;
 while(P.hp&&boss.hp>0&&n++<900)update(1/60);
 heldAtk=false;
 assert(boss.hp===0);assert(P.hp>0);assert.equal(S.coins,old+85);assert(S.boss[i-1]);assert.equal(quest(),6);
 ok('echo '+bossName[i]+' defeated and rewards granted')
}
earn(2340,100);assert.equal(level(),15);assert.equal(maxHP(),212);
assert.equal(S.coins,270);renderUI();assert.equal($('xpValue').textContent,'MAX · '+S.xp+' XP');
ok('max level and HUD');clearTimeout(toastTimer);
