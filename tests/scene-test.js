const keys=code=>events.keydown[0]({code,preventDefault(){}});
const allButtons=()=>Array.from(document.querySelectorAll('#content button[data-do]'));
const findAction=t=>allButtons().find(e=>e.textContent.includes(t));
const place=(o,dx=0,dy=-.64)=>{P.x=o.x+dx;P.y=o.y+dy;P.z=surface(P.x,P.y);P.air=P.vz=0;update(.012)};
const done=(id,watch=false)=>{
    assert.equal(screening?.id,id);assert.equal(mode,'story');assert.equal(paused,true);
    assert($('hud').hidden);assert(!$('movie').hidden);assert.equal($('takeName').textContent,chapters[id].title);
    let hp=P.hp,stamp=S.elapsed,clock=time,inv=S.inventory.slice(),prize=[S.coins,S.xp];
    for(let i=0;i<5;i++)stepStory(.12);
    assert.equal($('words').textContent,chapters[id].lines[0][3]);
    if(id===0&&!screening.replay){
       document.hidden=true;
       document.dispatchEvent(new document.defaultView.Event('visibilitychange'));
       assert(screening.freeze);assert(score.paused);let savedMid=validSave(JSON.parse(localStorage.getItem(saveKey)));assert(savedMid.S.scenes&1);
       document.hidden=false;document.dispatchEvent(new document.defaultView.Event('visibilitychange'));assert(screening.freeze);tap('resumeStory');assert(!screening.freeze);
    }
    update(.72);assert.equal(hp,P.hp);assert.equal(S.elapsed,stamp);assert.equal(time,clock);
    keys('Space');assert(screening.freeze);let t=screening.t;
    stepStory(.1);assert.equal(screening.t,t);tap('resumeStory');assert(!screening.freeze);
    tap('holdScene');assert(screening.freeze);keys('Space');assert(!screening.freeze);
    if(watch){
        for(let i=0;i<235&&screening;i++)stepStory(.132);
    }else if(id%2)keys('Escape');else tap('skipScene');
    assert(!screening);finishStory();assert.deepEqual(S.inventory,inv);assert.deepEqual([S.coins,S.xp],prize);
    assert.equal(time,clock);assert.equal(mode,'play');assert($('movie').hidden);assert(!$('hud').hidden)
};
tap('start');
tap('quests');push(findAction('Воспоминания'));assert.equal(dialog,'memories');assert(!findAction('Смотреть'));assert(!runStory(7,'',true));closePanel();
place(npc,-.36);interact();push(findAction('Я помогу'));done(0,true);
assert.equal(S.coins,8);assert(S.scenes&1);
place(npc);interact();accept();assert(!screening);assert.equal(S.coins,8);
place(camps[0],0,-1.34);openPanel('cook');S.inventory[2]=1;cook(1);done(1);assert.equal(S.dish,1);assert.equal(dialog,'cook');
S.inventory[0]=1;S.inventory[1]=1;cook(0);assert(!screening);assert.equal(S.dish,1);closePanel();
for(let e of mobs.filter(e=>!e.type).slice(0,3))hitEnemy(e,999);
done(2);assert.equal(S.kills,3);
for(let id of [3,5]){
 const foe=mobs.find(e=>e.type===(id===3?1:2));place(foe,.3,-6);
 const savedNow=JSON.parse(localStorage.getItem(saveKey));assert(validSave(savedNow).S.scenes&(1<<id));
 done(id);update(.016);assert.equal(inBoss,foe);assert(!screening);
 hitEnemy(foe,7777);done(id+1);assert(S.boss[foe.type-1]);assert.equal(foe.hp,0);
}
place(seal);interact();done(7,true);assert.equal(dialog,'ending');assert(S.done);closePanel();
place(kuro,-1,-.38);interact();push(findAction('Найти бубенчик'));
place(charm,.66,.19);interact();place(kuro,-.96,-.171);interact();push(findAction('Вернуть бубенчик'));done(8);
assert.equal(memoryCount(),9);assert.equal(S.scenes,511);
console.log('PASS 9 automatic triggers, pause, skip, two full scenes, two boss intros, correct dish, cat and ending');
save();let old=cloneState(saved);delete old.S.scenes;delete old.S.dish;
assert.equal(validSave(old).S.scenes,511);
let fresh=cloneState(old);fresh.S.done=false;fresh.S.boss=[false,false];fresh.S.kills=0;fresh.S.kuro=0;
assert.equal(validSave(fresh).S.scenes,3);fresh.S.scenes=1e7;fresh.S.dish='bad';assert.equal(validSave(fresh).S.scenes,3);assert.equal(validSave(fresh).S.dish,0);
const before=JSON.stringify(S),spot=[P.x,P.y,P.a,P.hp,yaw,pitch,zoom],foesBefore=JSON.stringify(mobs);
tap('quests');push(findAction('Воспоминания'));
for(let i=0;i<9;i++){
 let items=allButtons().filter(e=>e.textContent==='Смотреть');
 assert.equal(items.length,9);push(items[i]);
 done(i,true);assert.equal(dialog,'memories');assert.equal(before,JSON.stringify(S));assert.deepEqual([P.x,P.y,P.a,P.hp,yaw,pitch,zoom],spot);
 assert.equal(foesBefore,JSON.stringify(mobs));
}
console.log('PASS all nine replays finish, no change to position, XP, gold, inventory, enemy state or camera. Old-save migration passed');
for(let h of buildings.filter(b=>b.design)){
 let i=buildings.indexOf(h);
 assert.deepEqual(h.design,growHouse(h,i));
 assert(h.design.parts.every(p=>geometry[p.id]&&Array.from(p.m).every(Number.isFinite)));
 assert.equal(h.design.parts.filter(p=>p.id==='ClayEaves').length,h.design.levels);
}
assert.equal(buildings.filter(h=>h.design).length,13);
assert.equal(new Set(buildings.filter(h=>h.design).map(h=>h.design.levels)).size,3);
console.log('PASS shape grammar, 13 houses, 3 heights, matching terminals, deterministic splits');
clearTimeout(toastTimer);
