const buttons=()=>Array.from(document.querySelectorAll('#content button[data-do]'));
const same=t=>buttons().find(e=>e.textContent===t);
(async()=>{
 assert.equal(mode,'intro');tap('loadEntry');assert(paused);assert.equal(dialog,'saves');assert.equal(localStorage.getItem(saveKey),null);
 push(same('Назад'));assert(!paused);tap('loadEntry');
 let data=snapshot();data.S.xp=91;data.S.coins=181;data.S.met=true;data.S.kuro=1;data.track='charm';data.spot[0]=4.2;
 await importSaveFile(new Blob([JSON.stringify(data)]));assert.equal(dialog,'loadSlot');assert.equal(mode,'intro');assert.equal(localStorage.getItem(saveKey),null);
 push(same('Загрузить игру'));assert(!paused);assert.equal(mode,'play');assert.equal(P.x,4.2);assert.equal(level(),2);assert.equal(enRoute,charm);
 assert.equal(JSON.parse(localStorage.getItem(saveKey)).S.xp,91);assert($('intro').hidden);assert(!$('hud').hidden);
 console.log('PASS title import without replacing progress on cancel');
 openPanel('pause');push(same('Сохранения'));push(same('Сохранить'));closePanel();mode='intro';S.coins=100;tap('loadEntry');assert.equal(dialog,'saves');
 push(buttons().filter(el=>el.textContent==='Загрузить')[1]);push(same('Загрузить игру'));assert.equal(S.coins,181);assert.equal(mode,'play');
 console.log('PASS launch directly into manual save from the start screen');
 clearTimeout(toastTimer)
})().catch(err=>{console.error(err);process.exit(1)});
