const buttons=()=>Array.from(document.querySelectorAll('#content button[data-do]'));
const contains=t=>buttons().find(e=>e.textContent.includes(t));
const same=t=>buttons().find(e=>e.textContent===t);
const menu=()=>{tap('settings');push(same('Сохранения'));assert.equal(dialog,'saves')};
async function testSaves(){
 tap('start');
 S.met=true;S.owned=[0,1,2,3];S.weapon=3;S.xp=383;S.coins=59;S.visited=[1,3];S.checkpoint=1;S.inventory=[5,4,0,1,3,2];S.opened=[0,2];
 S.kuro=1;enRoute=charm;P.hp=64;P.buff=37;P.shield=45;P.energy=71;P.skill=1.5;P.x=-59;P.y=21;P.z=surface(P.x,P.y);
 plants[1].back=17.64;mobs[0].hp=0;mobs[0].back=30;mobs.at(-2).hp=58;mobs.at(-2).phase=1;
 menu();push(same('Сохранить'));let a=slotRead(0);assert(a);assert.equal(a.S.coins,59);
 S.coins=81;push(same('Сохранить'));S.coins=116;push(same('Сохранить'));
 assert.deepEqual([0,1,2].map(i=>slotRead(i).S.coins),[59,81,116]);
 push(same('Заменить'));assert.equal(dialog,'swapSlot');push(same('Отмена'));assert.equal(slotRead(0).S.coins,59);
 S.coins=132;push(buttons().filter(b=>b.textContent==='Заменить')[1]);push(same('Перезаписать'));assert.equal(slotRead(1).S.coins,132);
 S.coins=548;S.xp=0;S.boss=[true,true];S.weapon=0;S.opened=[1];S.owned=[0];P.x=12;P.hp=31;P.shield=0;P.buff=0;S.kuro=3;enRoute=null;
 push(same('Загрузить'));push(same('Отмена'));assert.equal(S.coins,548);push(same('Загрузить'));push(same('Загрузить игру'));
 assert(!paused);assert.equal(S.coins,59);assert.equal(S.weapon,3);assert.equal(P.x,-59);assert.equal(P.hp,64);assert.equal(P.buff,37);assert.equal(P.shield,45);
 assert.equal(plantBack(),17.64);assert.equal(mobs.at(-2).hp,58);assert.equal(mobs.at(-2).phase,1);assert.equal(inBoss,mobs.at(-2));
 assert.equal(P.energy,71);assert.equal(P.skill,1.5);assert.equal(S.kuro,1);assert.equal(enRoute,charm);assert.equal(chests[0].open,true);assert.equal(chests[1].open,false);assert.equal(mobs[0].back,30);
 assert.equal(slotRead(2).S.coins,116);assert.equal(JSON.parse(localStorage.getItem(saveKey)).S.coins,59);
 console.log('PASS three manual slots, cancel/load/overwrite/autosave, cat, chests, mobs, boss phase, buffs');
 S.coins=776;S.kuro=2;enRoute=kuro;menu();
 const realURL=URL.createObjectURL;let captured;
 URL.createObjectURL=b=>{captured=b;return 'blob:test'};
 const realTimeout=global.setTimeout;global.setTimeout=(f,n)=>n===20000?1:realTimeout(f,n);
 push(same('Скачать файл'));assert(captured);URL.createObjectURL=realURL;global.setTimeout=realTimeout;
 let t=JSON.parse(await captured.text());assert.equal(t.format,'Astera');assert.equal(t.S.coins,776);
 S.coins=55;const prior=JSON.stringify(S);
 for(let bad of ['{}','{not valid json',JSON.stringify({...t,format:'Other'}),JSON.stringify({...t,spot:[104,44,0,9,92]}),JSON.stringify({...t,S:{...t.S,weapon:5}}),JSON.stringify({...t,S:{...t.S,inventory:[1,1,'<script>',1,1,1]}}),JSON.stringify({...t,version:99}),JSON.stringify({...t,foes:[null]})]){
    await importSaveFile(new Blob([bad]));assert.equal(dialog,'saves');assert.equal(JSON.stringify(S),prior);
 }
 await importSaveFile(new Blob([' '.repeat(141721)]));assert.equal(dialog,'saves');
 await importSaveFile(captured);assert.equal(dialog,'loadSlot');assert.equal(S.coins,55);push(same('Загрузить игру'));
 assert.equal(S.coins,776);assert.equal(enRoute,kuro);
 let old={S:t.S,spot:t.spot,taken:t.taken,q:1};delete old.S.weapon;delete old.S.owned;
 localStorage.setItem(saveKey,JSON.stringify(old));restore();loadGame();assert.equal(S.weapon,0);assert.equal(S.kuro,2);assert.equal(S.xp,383);
 console.log('PASS file round trip, bad files rejected before mutation, actual old format with no gear');
 const oldSet=localStorage.setItem,oldGet=localStorage.getItem;localStorage.getItem=localStorage.setItem=()=>{throw Error('disabled')};menu();assert(!canSave);
 push(same('Заменить'));push(same('Перезаписать'));assert(sessionSlots[0]);S.coins=12;push(same('Загрузить'));push(same('Загрузить игру'));assert.equal(S.coins,776);assert(!canSave);
 localStorage.setItem=oldSet;localStorage.getItem=oldGet;save();assert(canSave);
 console.log('PASS blocked storage → session progress and recovery');
 let echo=mobs.at(-1);S.done=true;S.boss=[true,true];P.x=58;P.y=38;echo.echo=true;echo.hp=423;echo.maxHp=1080;echo.phase=1;save();echo.hp=0;echo.echo=false;restore();loadGame();
 assert(echo.echo);assert.equal(echo.hp,423);assert.equal(echo.maxHp,1080);assert.equal(inBoss,echo);
 update(.011);camera();scenery();hero();spirits();sealEffect();render();drawHUD();
 console.log('PASS echo, render and HUD after loading');clearTimeout(toastTimer)
}
function plantBack(){return plants[1].back}
testSaves().catch(e=>{console.error(e);process.exit(1)});
