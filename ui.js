const swordImages=['__W0__','__W1__','__W2__','__W3__'];
const pathsSVG={
 cat:'M4 13L3 4L9 8Q12 7 15 8L21 4L20 13Q21 20 12 21Q3 20 4 13ZM8 12H8.3M16 12H16.3M10 15L12 17L14 15M6 16L1 15M18 16L23 15',

 cam:'M3 7H7L9 4H15L17 7H21Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18V9Q2 7 3 7ZM12 9A4 4 0 1 1 11.99 9M18.5 10H19',
 plus:'M4 12H20M12 4V20',
 minus:'M4 12H20',
 rotate:'M4 7H10M4 7V2M4 7A9 9 0 1 1 4 17 M11 7L15 12 11 17Z',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM12 8A4 4 0 1 1 11.99 8 M2 2L22 22',

 star:'M12 1C13.6 8.3 14.7 10.1 22.8 12 14.8 13.4 13.7 15.8 12 23 10.4 15.8 9.3 13.9 1.2 12 8.6 10.1 10.4 8.6 12 1Z M12 8 14 12 12 16 10 12Z',
 quest:'M12 1 21 12 12 23 3 12Z M12 6 16 12 12 18 8 12Z',
 sound:'M3 9H7L12 5V19L7 15H3Z M15 8Q19 12 15 16M18 5Q25 12 18 19',
 mute:'M3 9H7L12 5V19L7 15H3Z M16 9 22 15 M16 15 22 9',
 full:'M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15',
 help:'M12 3A9 9 0 1 0 12.001 3 M9 9A3 3 0 1 1 14 11Q12 12 12 14M12 17V17.1',
 close:'M5 5L19 19M5 19 19 5',
 map:'M3 6 9 3 15 6 21 3V18L15 21 9 18 3 21Z M9 3V18M15 6V21',
 bag:'M4 20V10Q4 6 9 6H15Q20 6 20 10V20Q20 21 18 21H6Q4 21 4 20ZM9 6Q9 1 12 2Q15 1 15 6M4 11Q12 15 20 11M11 12V15H13V12M8 18H16',
 book:'M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21M6 9 9 10 M15 10 19 9M6 13 9 14M15 14 19 13',
 pause:'M7 5H10V19H7ZM14 5H17V19H14Z',
 blade:'M8 14 17 3 22 2 21 7 10 16ZM5 11 13 19M4 18 7 15 9 17 6 20M2 18 6 22M10 14 18 6',
 jump:'M12 3V17M6 9 12 3 18 9M3 14 12 22 21 14',
 roll:'M21 11A9 9 0 1 0 18.5 18M21 5V11H15M8 12Q8 8 12 8Q16 8 16 12Q16 16 12 16H11M7 12 11 11 14 14',
 magic:'M12 2Q15 7 14 9Q18 7 22 9Q16 12 15 14Q20 15 19 21Q15 17 12 17Q7 18 5 22Q4 16 9 14Q3 14 1 9Q7 11 10 8ZM12 9 14 12 12 15 10 12ZM2 17 5 16M19 3 17 5',
 walk:'M14 3A1.9 1.9 0 1 0 14.001 3M5 12 8 9 12 8 15 12 19 12M12 8 10 14 15 16 17 22M10 14 8 19 5 21',
 hand:'M5 11V8A1.5 1.5 0 0 1 8 8V13 5A1.5 1.5 0 0 1 11 5V12 3A1.5 1.5 0 0 1 14 3V12 5A1.5 1.5 0 0 1 17 5V15L20 12Q23 11 22 14L18 20Q16 23 10 22Q6 21 4 17L2 13Q1 10 5 11Z',
 pin:'M12 22Q3 13 4 9A8 8 0 0 1 20 9Q21 13 12 22ZM12 6A3 3 0 1 0 12.01 6Z',
 fruit:'M12 8C15 4 22 7 20 14S16 23 12 20C8 23 5 20 4 14S8 5 12 8ZM12 7Q10 1 6 2Q6 6 12 7ZM12 7 15 2',
 mushroom:'M3 13Q1 10 5 6Q12 -1 19 6Q23 10 21 13Q16 15 3 13ZM9 14 8 20Q12 23 16 20L15 14M8 9H8.2M12 6H12.2M17 10H17.2',
 mint:'M12 21V10Q7 12 9 5L12 2 15 5Q17 12 12 10ZM12 20Q11 14 4 13Q4 19 12 20ZM12 17Q15 11 21 12Q19 17 12 17Z',
 pot:'M2 11H22M4 11Q5 21 12 21Q19 21 20 11M9 7 8 5 9 2M14 8 16 5 15 2M3 15H6M18 15H21',
 tea:'M4 9H17V14Q16 19 11 19Q4 19 4 14ZM17 10Q23 9 21 13Q20 16 17 15M2 22H21M9 6 7 4 9 2M13 6 15 4 13 2',
 soup:'M2 10H22Q20 20 12 20Q4 20 2 10ZM8 22H16M8 14Q11 18 15 15M14 10 21 2M6 6Q3 4 7 2M10 7Q8 4 11 3',
 coin:'M12 2A10 10 0 1 0 12.001 2ZM12 6 17 12 12 18 7 12Z',
 fire:'M12 2Q18 8 16 11L20 8Q23 17 16 21Q9 24 5 18Q2 12 7 8Q7 12 10 12Q8 6 12 2ZM12 14Q7 20 12 22Q17 20 12 14Z',
 gem:'M12 2 18 10 12 18 6 10Z M12 2V18M4 16 12 22 20 16',
 skull:'M6 16C-1 14 3 3 12 3C21 3 25 14 18 16V20H6ZM9 17V20M15 17V20M7 10 10 12 8 13ZM17 10 14 12 16 13Z',
 chest:'M3 10V7Q3 4 6 4H18Q21 4 21 7V20H3ZM3 10H21M10 10V14H14V10M7 4V20M17 4V20',
 bird:'M2 14Q7 12 10 14C8 10 9 3 13 2Q14 8 17 11L21 10 23 12 20 13Q17 19 8 19L2 22 6 17Z'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+pathsSVG[k]+'"/></svg>'}
const itemIcons=['fruit','mushroom','mint','pot','tea','soup'],itemColors=['#ff9281','#ffc27e','#91ffe4','#ffcb7b','#f4bd97','#8edfff'];
const score=$('score'),outCanvas=$('overlay'),C=outCanvas.getContext('2d'),radar=$('radar').getContext('2d');
let sound=true,audioCtx,soundReady=false,toastTimer,dialog='',splash=0,contactId=null;
let photoState=null,photoDirty=false,photoAt=0;
function startPhoto(){
 if(mode!=='play'||P.hp<=0)return;
 if(paused)closePanel();clearInput();photoState={yaw,pitch,zoom,shake};mode='photo';
 $('hud').hidden=true;$('overlay').hidden=true;$('cameraBar').hidden=false;$('photoTip').hidden=false;$('toast').hidden=true;
 $('vignette').classList.remove('hit');
 photoAt=performance.now();shake=0;photoDirty=true
}
function exitPhoto(){
 if(mode!=='photo')return;
 ({yaw,pitch,zoom,shake}=photoState);photoState=null;mode='play';
 $('cameraBar').hidden=true;$('photoTip').hidden=true;$('hud').hidden=false;$('overlay').hidden=false;
 clearInput();lastShadow=-10;lastT=0
}
function photoRender(){
 lastShadow=-10;camera();scenery();hero();spirits();sealEffect();render();photoDirty=false
}
function snapShot(){
 if(mode!=='photo')return;
 try{
    let w=canvas.width,h=canvas.height;
    const factor=Math.min(3,Math.max(1,Math.sqrt((mobile?1880000:3200000)/(w*h))));
    try{
       canvas.width=round(w*factor);canvas.height=round(h*factor);photoRender();
       let link=document.createElement('a');link.download='Astera-'+Date.now()+'.png';link.href=canvas.toDataURL('image/png');link.click();
    } finally {canvas.width=w;canvas.height=h;photoRender()}
    sfx('item')
 }catch(e){toast('Для фото можно скрыть кнопки и сделать снимок экрана.')}
}
function photoControls(){
 for(let [key,asset,fn] of [
   ['photoBack','close',exitPhoto],['photoOut','minus',()=>{zoom=min(10,zoom+.61)}],['snap','cam',snapShot],
   ['photoIn','plus',()=>{zoom=max(1.05,zoom-.61)}],['photoTurn','rotate',()=>{yaw=P.a+PI;pitch=.025;zoom=3.36}],
   ['photoHide','eye',()=>{$('cameraBar').hidden=true;$('photoTip').hidden=true}]
 ]){
    $(key).innerHTML=icon(asset);
    $(key).onclick=()=>{fn();photoDirty=true}
 }
}
let bgm=.48,effectsVolume=.66;
function readLook(){
 try{
    const v=Number(localStorage.getItem('astera.camera.sensitivity.v1'));
    if(Number.isFinite(v)&&v>=.25&&v<=2.5)lookSensitivity=v
 }catch(e){}
}
function changeLook(percent){
 if(!Number.isFinite(+percent))return;
 lookSensitivity=clamp(Math.round(+percent)/100,.25,2.5);
 const n=round(100*lookSensitivity);
 $('sensitivity').value=String(n);
 $('sensitivityLevel').textContent=n+'%';
 $('sensitivity').setAttribute('aria-valuetext',n+'%');
 try{localStorage.setItem('astera.camera.sensitivity.v1',String(lookSensitivity))}catch(e){}
}
function readMix(){
 try{
   const data=JSON.parse(localStorage.getItem('astera.mix.v1'));
   if(Array.isArray(data)&&data.length===3&&data.slice(0,2).every(t=>isFinite(t)&&typeof t==='number')){
      bgm=clamp(data[0]);effectsVolume=clamp(data[1]);sound=!!data[2]
   }
 }catch(e){}
}
function saveMix(){
 try{localStorage.setItem('astera.mix.v1',JSON.stringify([bgm,effectsVolume,sound]))}catch(e){}
}
function syncSound(){
 for(let id of ['speak','vol'])$(id).innerHTML=icon(sound?'sound':'mute');
 score.volume=bgm;
}

function unlock(){
 if(!sound)return;
 try{
    if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
    soundReady=true
 }catch(e){}
 score.volume=bgm;
 if(score.paused)score.play().catch(()=>{})
}
function toggleSound(){
 sound=!sound;
 if(sound)unlock();else score.pause();
 syncSound();saveMix()
}
function sfx(k){
 if(!audioCtx||!sound||!soundReady||effectsVolume<=0)return;
 let tones={bell:[238,226,2.52,.213],chime:[1694,1673,.73,.079],swing:[450,83,.145,.045],wind:[285,74,.24,.046],item:[884,1336,.16,.053],hit:[146,37,.127,.126],level:[395,1170,.376,.064],power:[221,1108,.42,.074],warn:[184,270,.318,.074],slam:[109,32,.286,.179]};
 let [a,b,t,r]=tones[k]||tones.item,c=audioCtx,osc=c.createOscillator(),gain=c.createGain(),now=c.currentTime;
 osc.type=['swing','hit','wind','slam'].includes(k)?'triangle':'sine';
 osc.frequency.setValueAtTime(a,now);osc.frequency.exponentialRampToValueAtTime(b,now+t);
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(r*effectsVolume,now+.017);gain.gain.exponentialRampToValueAtTime(.0001,now+t);
 osc.connect(gain);gain.connect(c.destination);osc.start(now);osc.stop(now+t+.01);
 osc.onended=()=>{osc.disconnect();gain.disconnect()}
}
function toast(text,ms=2480){
 clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=text;
 toastTimer=setTimeout(()=>$('toast').hidden=true,ms)
}
async function full(){
 try{
   if(document.fullscreenElement){await document.exitFullscreen();return}
   await document.documentElement.requestFullscreen();
   if(mobile&&screen.orientation?.lock)await screen.orientation.lock('landscape').catch(()=>{})
 }catch(e){toast('Для широкого экрана поверни телефон набок')}
}
function clearInput(){
 held={};heldAtk=false;queuedStrike=false;rotating=null;contactId=null;joy={x:0,y:0,id:null};
 $('knob').style.transform='none'
}
function startGame(){
 if(mode!=='intro')return;
 if(saved)loadGame();
 else{P.a=0;pitch=.154}
 mode='play';$('intro').hidden=true;$('hud').hidden=false;
 unlock();sfx('item');save();lastT=0;
 tipTime=S.elapsed<2?6.7:0;
 if(!canSave)toast('Для сохранения открой «Пауза» → «Сохранения» и скачай файл.');else if(!S.met&&!S.kuro)toast('На площади у кузницы тебя ждёт чёрный кот.',3060)
}
function bindUI(){
 storyControls();
 const extra=(id,k,title)=>'<button class="round" title="'+title+'" aria-label="'+title+'" id="'+id+'">'+icon(k)+'</button>';
 $('top').innerHTML=extra('speak','sound','Звук')+extra('fs','full','На весь экран');
 $('tools').innerHTML=extra('quests','book','Задания')+extra('bag','bag','Рюкзак')+extra('vol','sound','Звук')+extra('settings','pause','Пауза');
 $('speak').onclick=$('vol').onclick=toggleSound;$('fs').onclick=full;
 $('start').insertAdjacentHTML('beforeend',icon('star'));
 const entry=$('loadEntry');
 entry.insertAdjacentHTML('afterbegin',icon('book'));entry.onclick=()=>openPanel('saves');
 $('help').insertAdjacentHTML('afterbegin',icon('help'));
 $('area').insertAdjacentHTML('afterbegin',icon('pin'));
 $('mini').querySelector('span').innerHTML=icon('map');$('close').innerHTML=icon('close');
 $('quest').insertAdjacentHTML('afterbegin',icon('quest'));
 if(saved)$('startText').textContent='Продолжить';
 for(let [id,k,key] of [['roll','roll','Shift'],['jump','jump','Пробел'],['attack','blade','J'],['magic','magic','K'],['walk','walk','C']]){
   $(id).innerHTML=icon(k)+'<b></b><kbd>'+key+'</kbd>';$(id).setAttribute('aria-label',$(id).title)
 }
 $('roll').querySelector('kbd').textContent='L';
 $('start').onclick=startGame;
 $('forge').onclick=smith;
 $('handMark').innerHTML=icon('blade')+'Кузница';$('cashIcon').innerHTML=icon('coin');
 photoControls();readLook();readMix();syncSound();
 $('walk').onclick=()=>{walk=!walk;$('walk').classList.toggle('active',walk);toast(walk?'Шаг':'Бег',860)};
 for(let [id,k] of [['help','help'],['quests','journal'],['mini','map'],['bag','bag'],['settings','pause'],['quest','journal']])$(id).onclick=()=>openPanel(k);
 $('close').onclick=closePanel;
 $('dialog').onclick=e=>{if(e.target===$('dialog')&&dialog!=='down')closePanel()};
 $('attack').onpointerdown=e=>{
    e.preventDefault();$('attack').setPointerCapture(e.pointerId);contactId=e.pointerId;heldAtk=true;attack()
 };
 for(let [id,fn] of [['magic',magic],['roll',roll],['jump',jump],['interact',interact]])$(id).onpointerdown=e=>{e.preventDefault();fn()};
 canvas.onpointerdown=e=>{
    if(mode==='photo'){
       if(rotating)return;
       rotating={id:e.pointerId,x:e.clientX,y:e.clientY,start:time,delta:0};canvas.setPointerCapture(e.pointerId);return
    }
    if(mode!=='play'||paused)return;
    if(e.button===2){attack();return}
    if(e.pointerType==='touch'&&e.clientX<W*.33&&e.clientY>H*.51&&joy.id===null){joystickStart(e,true);return}
    rotating={id:e.pointerId,x:e.clientX,y:e.clientY,start:time,delta:0};canvas.setPointerCapture(e.pointerId)
 };
 function joystickStart(e,atTouch=false){
    if(joy.id!==null)return;
    let r=$('stick').getBoundingClientRect();
    joy={id:e.pointerId,x:0,y:0,cx:atTouch?e.clientX:r.x+r.width*.5,cy:atTouch?e.clientY:r.y+r.height*.5,r:r.width*.37};
    e.currentTarget.setPointerCapture(e.pointerId);moveJoy(e)
 }
 function moveJoy(e){
    let x=e.clientX-joy.cx,y=e.clientY-joy.cy,d=max(joy.r,hypot(x,y));
    joy.x=x/d;joy.y=-y/d;
    $('knob').style.transform='translate('+joy.x*joy.r+'px,'+(-joy.y*joy.r)+'px)'
 }
 $('stick').onpointerdown=e=>joystickStart(e);
 addEventListener('pointermove',e=>{
    if(e.pointerId===joy.id)moveJoy(e);
    if(!rotating||rotating.id!==e.pointerId||paused)return;
    let x=e.clientX-rotating.x,y=e.clientY-rotating.y;
    rotating.delta+=abs(x)+abs(y);
    yaw-=x*3.86*lookSensitivity/max(485,min(W,966));pitch=clamp(pitch+y*2.15*lookSensitivity/max(416,H),-.288,1.116);
    rotating.x=e.clientX;rotating.y=e.clientY;if(mode==="photo")photoDirty=true
 });
 for(let evt of ['pointerup','pointercancel','lostpointercapture'])addEventListener(evt,e=>{
   if(rotating&&rotating.id===e.pointerId){
      if(evt==='pointerup'&&mode==='photo'&&rotating.delta<6)$('cameraBar').hidden=false;
      if(evt==='pointerup'&&mode==='play'&&e.pointerType==='mouse'&&rotating.delta<6&&time-rotating.start<.326)attack();
      rotating=null
   }
   if(e.pointerId===joy.id){joy={x:0,y:0,id:null};$('knob').style.transform='none'}
   if(e.pointerId===contactId){heldAtk=false;contactId=null}
 });
 canvas.onwheel=e=>{if(paused)return;zoom=clamp(zoom+.0034*e.deltaY,mode==='photo'?1.05:2.38,10);photoDirty=true};
 addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',clearInput);
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){if(screening)holdStory(true);if(mode==='photo')exitPhoto();save();clearInput();score.pause();if(mode==='play'&&!paused)openPanel('pause')}
   else if(sound&&mode==='play')unlock()
 });
 addEventListener('pagehide',save);
 addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    let k=e.code;if(e.target?.type==="range"&&k!=="Escape")return;
    if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();
    if(e.repeat)return;
    if(screening){if(k==='Escape')finishStory();else if(k==='Space')holdStory();return}
    if(mode==='photo'){
       if(k==='Escape'||k==='KeyP')exitPhoto();else if(k==='Space')snapShot();
       else if(k==='KeyR')$('photoTurn').click();return
    }
    if(k==='Escape'){if(paused)closePanel();else if(mode==='play')openPanel('pause');return}
    if(paused){if(k==='KeyF'&&dialog==='talk')accept();else if(k==='KeyB'&&dialog==='bag'||k==='KeyM'&&dialog==='map'||k==='KeyV'&&dialog==='journal'||k==='KeyT'&&dialog==='forge')closePanel();return}
    if(mode==='intro'){if(e.code==='Enter'||e.code==='Space')startGame();return}
    held[k]=true;
    const fn={KeyT:smith,KeyP:startPhoto,KeyJ:attack,KeyK:magic,KeyL:roll,Space:jump,KeyF:interact,KeyC:()=>$('walk').click(),KeyB:()=>openPanel('bag'),KeyM:()=>openPanel('map'),KeyV:()=>openPanel('journal'),KeyH:()=>openPanel('help'),KeyR:()=>yaw=P.a};
    if(fn[k])fn[k]()
 });
 addEventListener('keyup',e=>held[e.code]=false)
}
function accept(){
 if(!S.met){S.met=true;enRoute=null;earn(18,8);sfx('item');if(runStory(0))return}
 closePanel()
}
function closePanel(){
 if(screening)return;
 if(dialog==='down'&&P.hp<=0)return;
 paused=false;dialog='';$('dialog').hidden=true;lastT=0;clearInput();
 if(mode==='play'){save();if(sound&&score.paused)unlock()}
}
function openPanel(k){
 if(screening)return;
 const content=$('content'),first=!paused,last=content.scrollTop;
 paused=true;clearInput();
 $('dialog').hidden=false;$('close').hidden=k==='down';
 $('paper').classList.toggle('map',k==='map');$('paper').classList.toggle('smith',k==='forge');
 let html='',title='',sig='',q=quest(),act=[];
 const add=(label,fn,cls='tile',dis=false)=>{let id=act.push(fn)-1;return '<button class="'+cls+'" data-do="'+id+'" '+(dis?'disabled':'')+'>'+label+'</button>'};
 const button=(label,fn,dis=false)=>add(label,fn,'gold',dis);
 const flex=(...items)=>'<div class="flex">'+items.join('')+'</div>';
 const row=(ic,head,body,btn='',color='#ffde90')=>'<div class="row"><span class="slot" style="color:'+color+'">'+icon(ic)+'</span><div><h3>'+head+'</h3><small>'+body+'</small></div>'+btn+'</div>';
 const stock=()=>'<div class="stock">'+names.slice(0,3).map((n,i)=>'<span style="color:'+itemColors[i]+'">'+icon(itemIcons[i])+S.inventory[i]+'</span>').join('')+'<span>'+icon('coin')+S.coins+'</span></div>';
 if(k==='kuro'){
    title='Уголёк';sig='cat';let s=catStage();
    const line=['Под лапой кота лежит красная ленточка. Он трогает пустое колечко ошейника, а потом смотрит на тропу к костру.','Из травы у тропы доносится тихий звон. Отойди от кузницы в сторону костра и найди бубенчик с красным бантом.','Уголёк узнал звон и подбежал к твоим ногам. На пороге кузницы тебя ждёт награда.','Почувствовав знакомые шаги, Уголёк прищурился и поднял хвост. На ошейнике звякнул бубенчик.'][s];
    html='<div class="tag">ЗВОН В ТРАВЕ</div><p class="quote">'+line+'</p>'+(s===3?'':'<p>Награда кузнеца — 48 XP и 45 монет.</p>')+
    flex(add('Позже',closePanel),button(['Найти бубенчик','Показать путь','Вернуть бубенчик','Погладить'][s],helpCat))
 }
 if(k==='forge'){
    sig='blade';title='Кузница';
    const b=blades[browse],owned=S.owned.includes(browse),equipped=S.weapon===browse;
    const hand=icon('blade'),gallery=blades.map((w,i)=>{
        const state=i===S.weapon?'В руке':S.owned.includes(i)?'В сумке':icon('coin')+w.cost;
        return add('<span>'+w.name+'</span><small>'+state+'</small>',()=>{browse=i;receipt=null;sfx('item');openPanel('forge')},'pickBlade'+(i===browse?' on':'')).replace('data-do=','style="--t:'+w.shade+'" data-do=')
    }).join('');
    let label=equipped?(receipt||'В руке'):owned?'Взять в руку':S.coins<b.cost?'Не хватает '+(b.cost-S.coins):'Купить за '+b.cost;
    let buy=equipped?'<div class="ok">'+icon('star')+label+'</div>':button((owned?hand:icon('coin'))+label,()=>purchase(browse),!owned&&S.coins<b.cost);
    const line=(ic,n,v)=>'<div class="statsword"><span>'+icon(ic)+n+'</span><b>'+v+'</b></div>';
    const progression=level()>=15?'Макс. уровень':S.xp%90+' / 90 XP';
    html='<div class="choicebar">'+gallery+'</div><div class="smithmain" style="--t:'+b.shade+'">'+
       '<div class="cabinet">'+icon('star').repeat(3)+'<img alt="'+b.name+'" src="'+swordImages[browse]+'"></div>'+
       '<div class="steelinfo"><div class="rank">'+b.rank+' &nbsp; · &nbsp; Ур. '+level()+' &nbsp; · &nbsp; '+progression+'</div><h3>'+b.name+'</h3>'+
       line('blade','Серия ударов',b.dmg.map(adjust).join(' → '))+line('magic','Волна ветра',adjust(b.magic))+
       '<p>'+b.perk.replace('12 ед.',adjust(12)+' ед.').replace('27 ед.',adjust(27)+' ед.')+'</p><div class="checkout">'+buy+add('К игре',closePanel,'tile')+'</div></div></div>'+
       '<p class="note">'+(P.buff>0?'Урон уже учитывает яблочный чай. ':'')+'Монеты дают за задания, сундуки и победы. Купленные мечи можно менять бесплатно.</p>'
 }
 if(k==='echo'){
    const idx=bossHomes.indexOf(nearest(bossHomes))+1;
    title='Эхо · '+bossName[idx];sig='skull';
    html='<p class="quote">Колокол откликнулся. На арене снова появилась тень хранителя.</p><p>У эха больше здоровья. За победу ты получишь 160 XP и 85 монет. Если покинешь арену, бой закончится.</p>'+flex(add('Позже',closePanel),button('Вызвать эхо',()=>challenge(idx)))
 }

 if(k==='help'){
   title='Как играть';sig='help';
   html='<p>Веди Каэля к золотой метке. Если цель за спиной, стрелка у края экрана укажет направление. Нажми на мини-карту, чтобы проложить свой путь.</p>'+
   row('walk','Движение','Слева джойстик. Слегка отклони его для ходьбы или нажми на человечка. Для поворота камеры проведи пальцем справа. Чувствительность меняется в меню паузы. В воде Каэль переходит на плавание.')+
   row('blade','Меч и магия','Удерживай меч для серии из трёх ударов. Голубая звезда выпускает волну ветра. Чтобы попасть, подойди к врагу на несколько шагов.')+
   row('roll','Кувырок','Уходи из красного круга, пока он заполняется. Кувырок даёт короткую неуязвимость. Уклонение от удара ускоряет заряд магии.')+
   row('coin','Опыт и кузница','За задания, победы и сундуки ты получаешь XP и монеты. Каждые 90 XP дают новый уровень, +8 здоровья и ещё 6,4% базового урона. Максимальный уровень — 15. Открой кузницу кнопкой с монетами и выбери меч. Помоги чёрному коту у кузницы, чтобы получить 45 монет на «Алый клён».')+
   row('cam','Сюжетные сцены','В заданиях открой «Воспоминания», чтобы пересмотреть сцены. Пробел ставит сцену на паузу, Esc пропускает её. На телефоне нажимай кнопки вверху справа.')+
   row('book','Сохранения','На паузе открой «Сохранения». Три слота позволят вернуться к выбранному моменту. Скачай файл, чтобы продолжить в другом браузере. Если бой прервался, враг начнёт следующий удар после короткой паузы.')+
   row('cam','Фото','Открой фоторежим на паузе. Поворачивай камеру пальцем. Нажми на фотоаппарат, чтобы сохранить PNG, или на перечёркнутый глаз, чтобы скрыть кнопки. Коснись экрана для возврата кнопок.')+
   row('pot','Еда и отдых','Собирай сияющие растения. У костра смешай два ингредиента. Еду можно съесть в рюкзаке даже во время боя. Маяки лечат и открывают телепортацию.')+
   '<p style="margin-top:14px"><strong>Клавиатура</strong><br>WASD — движение, мышь с зажатой кнопкой или Q/E — камера, R — вид со спины. C — смена шага, пробел — прыжок, L — кувырок. Удерживай J для серии ударов. K — магия, F — действие, B — рюкзак, M — карта, V — задания, T — кузница, P — фото, Esc — пауза.</p>'+
   flex(button('Понятно',closePanel))
 }
 if(k==='talk'){
    title='Лума';sig='bird';
    let line=[
      'Я Лума, хранительница колокола Ханами. Пока он молчит, над мостом сгущаются тени. Поможешь мне вернуть его голос?',
      'Первый костёр у дороги, прямо за воротами. Яблоко и рыжик — всё, что нужно для рагу. Гляди под ноги, запасы поблёскивают в траве.',
      'За мостом завелись тени. Магия ветра достанет сразу нескольких. Срази троих, пока они не загнали тебя в угол!',
      'У Кицуры семь хвостов. Когда они вспыхнут, приготовься кувыркнуться. Её роща к закату от моста.',
      'Райкэн стерёжет перевал. Берегись цепочки молний. Уходи вбок, когда перед ним вспыхнут круги.',
      'Обе печати у тебя. Коснись золотого света у храма — я хочу снова услышать колокол!',
      'Теперь каждый порыв ветра звучит по-новому. Загляни на дальний берег. Там ещё остались тропы, по которым мы не ходили.'
    ][q];
    html='<div class="tag">ДУХ ОСТРОВА</div><p class="quote">'+line+'</p>'+(q===0?'<p>Для рагу нужны яблоко и рыжик. Одно яблоко уже в рюкзаке. Гриб найдёшь на тропе за воротами.</p>':'')+flex(button(q===0?'Я помогу':'До встречи',accept))
 }
 if(k==='ending'){
    title='Песнь ветра';sig='star';
    html='<div class="tag">ИСТОРИЯ ЗАВЕРШЕНА</div><p class="quote">Колокол звучит. Ветер подхватывает его песню, и лепестки вновь летят к морю.</p>'+row('star','Хранитель Ханами','Оба духа свободны. Вернись в центр любой арены, чтобы бросить вызов эху хранителя и получить 160 XP и 85 монет.')+
    '<p>Найдено сундуков — '+S.opened.length+' из '+chests.length+'. Открыто маяков — '+S.visited.length+' из 4.</p>'+flex(button('Продолжить путь',closePanel))
 }
 if(k==='down'){
   title='У последнего огня';sig='fire';
   html='<p class="quote">Тебя одолели. Лума сохранила все твои припасы и награды.</p><p>Перед следующим боем выпей лунный суп. Он уменьшает входящий урон на 40%.</p>'+flex(button('Возродиться',()=>travel(S.checkpoint,true)))
 }
 if(k==='bag'||k==='cook'){
    let cooking=k==='cook';
    title=cooking?'Походная кухня':'Рюкзак';sig=cooking?'pot':'bag';
    html=stock();
    if(cooking){
       html+='<p style="margin-top:12px">Выбери рецепт. Готовая еда попадёт в рюкзак.</p>';
       recipes.forEach((v,i)=>{
          const need=v.map((n,j)=>n?'<span style="color:'+(S.inventory[j]?'#adf5cc':'#ffb0ac')+'">'+names[j]+'</span>':'').filter(Boolean).join(' + ');
          html+=row(itemIcons[i+3],names[i+3],need+'<br>'+effects[i+3],add('Готовить',()=>cook(i),'tile',!afford(i)),itemColors[i+3])
       });
       html+=flex(add('Рюкзак',()=>openPanel('bag')),button('В путь',closePanel))
    }else{
       html+='<p style="margin:12px 0 0"><strong>Каэль · Ур. '+level()+'</strong> &nbsp; '+P.hp+' / '+maxHP()+' здоровья</p>';
       html+=row('blade',blade().name,blade().rank+' · '+S.xp+' XP',add('Кузница',smith),blade().shade);
       for(let i of [3,4,5,0,1,2])html+=row(itemIcons[i],names[i]+' × '+S.inventory[i],effects[i],i===1||i===2?'':add(i===4?'Выпить':'Съесть',()=>eat(i),'tile',S.inventory[i]===0),itemColors[i]);
       html+=flex(add(icon('coin')+'Купить рагу · 30',()=>{if(S.coins>=30){S.coins-=30;S.inventory[3]++;openPanel('bag');save();sfx('item')}},'tile',S.coins<30),button('Готово',closePanel))
    }
 }
 if(k==='memories'){
    title='Воспоминания';sig='cam';
    const bits=knownScenes();
    html='<p>Открыто '+memoryCount()+' из 9. Сцены можно пересматривать в любое время.</p>';
    let hints=['Помоги Луме у ворот','Приготовь первое блюдо','Победи трёх теней','Войди в Лисью рощу','Победи Кицуру','Доберись до Громового перевала','Победи Райкэна','Разбуди колокол','Верни бубенчик Угольку'];
    for(let [i,c] of chapters.entries()){
       let show=!!(bits&(1<<i));
       html+=row(show?c.icon:'quest',show?c.title:i===8?'История Уголька':'Глава 0'+(i+1),show?c.place+' · '+Math.ceil(c.dur)+' с':hints[i],
         show?add('Смотреть',()=>{let sy=content.scrollTop;if(runStory(i,'memories',true))screening.scroll=sy}):'',show?'#ffe9a7':'#96aec2')
    }
    html+=flex(button('К заданиям',()=>openPanel('journal')),add('К игре',closePanel))
 }
 if(k==='journal'){
    title='Задания';sig='book';
    let current=task();
    html='<p><strong>Каэль · Уровень '+level()+'</strong> &nbsp; '+S.xp+' опыта · '+S.coins+' монет</p>';
    html+=flex(add(icon('cam')+'Воспоминания  ·  '+memoryCount()+' / 9',()=>openPanel('memories')));
    let goals=['Поговори с Лумой у красных ворот.','Собери два разных ингредиента и приготовь блюдо на любом костре.','Победи трёх теней. Ищи их за мостом и вдоль дорог.','Добудь печать огня в Лисьей роще на западе.','Верни печать грома на восточном перевале.','Пробуди колокол у храма за мостом.'];
    for(let i=0;i<6;i++)html+=row(['bird','pot','blade','skull','skull','star'][i],titles[i],goals[i],i<q||i===3&&S.boss[0]||i===4&&S.boss[1]?'<small>Готово</small>':i===q?'<small class="todo">Сейчас</small>':'',i<=q?'#ffe9a7':'#9db3c7');
    if(S.done)html+=row('skull','Эхо хранителей','Вызови эхо в центре арены. За каждую победу ты получишь 160 XP и 85 монет.',add('На карте',()=>{enRoute=nearest(bossHomes);openPanel('map')}));
    html+='<p class="tag" style="margin-top:14px">ИССЛЕДОВАНИЕ</p>';
    html+=row('cat','Звон в траве','Помоги чёрному коту у кузницы. Награда — 48 XP и 45 монет.',catStage()===3?'Готово':add('К цели',()=>{enRoute=catStage()===1?charm:kuro;closePanel()}));
    html+=row('chest','Кладоискатель','Найди 5 сундуков. Награда — 80 монет и 3 рагу.',min(5,S.opened.length)+' / 5');
    html+=row('gem','Свет острова','Зажги 4 маяка. Награда — 100 монет.',S.visited.length+' / 4');
    html+=flex(add('Карта',()=>openPanel('map')),button(enRoute?'Вернуть цель сюжета':'В путь',()=>{enRoute=null;closePanel()}))
 }
 if(k==='pause'){
    title='Пауза';sig='pause';save();
    html='<p class="tag">'+(canSave?'ПРОГРЕСС СОХРАНЁН В БРАУЗЕРЕ':'ДЛЯ СОХРАНЕНИЯ СКАЧАЙ ФАЙЛ')+'</p>'+
    '<div class="lookPanel"><div><label for="sensitivity">Чувствительность камеры</label><output id="sensitivityLevel" for="sensitivity">'+round(lookSensitivity*100)+'%</output></div>'+
    '<div><input id="sensitivity" type="range" min="25" max="250" step="5" aria-label="Чувствительность камеры" value="'+round(lookSensitivity*100)+'"><button class="lookReset" id="resetLook" title="Вернуть 100%" aria-label="Вернуть чувствительность 100%">Сбросить</button></div></div>'+
    [['Музыка',bgm],['Эффекты',effectsVolume]].map(([label,gain],i)=>'<label class="soundrow">'+label+'<input id="mix'+i+'" type="range" min="0" max="100" step="1" value="'+round(gain*100)+'" aria-label="'+label+'"><output id="out'+i+'">'+round(gain*100)+'%</output></label>').join('')+
    flex(add(icon(sound?'sound':'mute')+(sound?'Выключить звук':'Включить звук'),()=>{toggleSound();openPanel('pause')}),add(icon('cam')+'Фоторежим',startPhoto))+
    '<p style="margin:15px 0 -7px">Качество графики</p>'+flex(...['Лёгкое','Среднее','Высокое'].map((name,i)=>add(name,()=>{quality=i;perfTier=2;resize();lastShadow=-10;save();openPanel('pause')},'tile '+(i===quality?'sel':''))))+
    flex(add(icon('book')+'Сохранения',()=>openPanel('saves'),'tile sel'),add(icon('full')+'На весь экран',full),add(icon('help')+'Управление',()=>openPanel('help')))+
    flex(add('Начать заново',()=>openPanel('reset')),button('Продолжить',closePanel))
 }
 if(k==='saves'){
    title='Сохранения';sig='book';
    if(mode==='intro'){
       html='<p class="tag">ВЫБЕРИ ТОЧКУ ВОЗВРАТА</p>';
       let list=[saved,slotRead(0),slotRead(1),slotRead(2)];
       list.forEach((d,i)=>{
          if(d)html+='<div class="manual"><div><h3>'+(i?'Слот '+i:'Автосохранение')+'</h3><small>'+progressLabel(d)+'</small><small>'+progressTime(d)+'</small></div>'+add('Загрузить',()=>previewSave(d))+'</div>'
       });
       if(!list.some(Boolean))html+='<p>В этом браузере пока нет сохранений. Можно открыть файл .json из другой копии игры.</p>';
       html+=flex(add('Назад',closePanel),button('Загрузить из файла',importSave))
    }else{
    html='<p class="tag">'+(canSave?'АВТОСОХРАНЕНИЕ ВКЛЮЧЕНО':'ПАМЯТЬ БРАУЗЕРА НЕДОСТУПНА')+'</p>'+
      '<h3>'+progressLabel(snapshot())+'</h3><small>'+(canSave?'Игра записывает прогресс каждые 5 секунд. Ручные слоты остаются до перезаписи.':'Слоты доступны, пока открыта игра. Перед выходом скачай файл.')+'</small>';
    for(let i=0;i<3;i++){
       let d=slotRead(i);
       html+='<div class="manual"><div><h3>Слот '+(i+1)+(d?'':' · Свободно')+'</h3>'+
          (d?'<small>'+progressLabel(d)+'</small><small>'+progressTime(d)+(sessionSlots[i]?' · до выхода':'')+'</small>':'')+
          '</div><div class="slotActions">'+(d?add('Загрузить',()=>previewSave(d)):'')+
          add(d?'Заменить':'Сохранить',()=>{if(d){slotNum=i;openPanel('swapSlot')}else slotWrite(i)},'tile'+(d?'':' sel'))+'</div></div>'
    }
    html+='<p class="vaultTip">Скачай текущий прогресс в файл .json. На другом устройстве выбери «Загрузить из файла».</p>'+
      flex(add('Скачать файл',exportSave),add('Загрузить из файла',importSave),button('К паузе',()=>openPanel('pause')))
 }
 }
 if(k==='loadSlot'){
    title='Загрузить игру?';sig='book';
    html='<p class="tag">'+progressTime(nextData)+'</p><h3>'+progressLabel(nextData)+'</h3>'+
      '<p>Эта точка заменит текущий прогресс в автосохранении. Все три ручных слота сохранятся.</p>'+
      flex(add('Отмена',()=>{nextData=null;openPanel('saves')}),button('Загрузить игру',resumeSlot))
 }
 if(k==='swapSlot'){
    title='Заменить слот '+(slotNum+1)+'?';sig='book';
    html='<p>Прежняя запись в этом слоте будет заменена текущей.</p><h3>'+progressLabel(snapshot())+'</h3>'+
      flex(add('Отмена',()=>openPanel('saves')),button('Перезаписать',()=>slotWrite(slotNum)))
 }
 if(k==='reset'){
    title='Новая игра';sig='quest';
    html='<p>Начать историю заново? Автосохранение будет сброшено. Ручные слоты останутся.</p>'+flex(add('Начать заново',()=>{mode='intro';try{localStorage.removeItem(saveKey)}catch(e){} location.reload()}),button('Отмена',()=>openPanel('pause')))
 }
 if(k==='map'){
    title='Остров Ханами';sig='map';
    html='<div class="mapbody"><canvas id="mapcanvas" width="760" height="760"></canvas><div><h3>'+task().title+'</h3><p>'+task().desc+'</p><small>Нажми на карту, чтобы поставить метку. Открытые маяки переносят тебя по острову.</small><div class="legend">'+
      [['quest','Цель','#ffde81'],['fire','Костёр','#ffa363'],['skull','Босс','#ff8895'],['chest','Сундук','#ffe1b9'],['blade','Кузница','#ffdf96']].map(([i,n,c])=>'<span style="color:'+c+'">'+icon(i)+n+'</span>').join('')+'</div>'+
      altars.map((a,i)=>add(icon('gem')+a.name+'<b>'+(S.visited.includes(i)?'Перейти':'Закрыт')+'</b>',()=>travel(i),'goto',!S.visited.includes(i)||!!inBoss)).join('')+
      flex(enRoute?add('Снять метку',()=>{enRoute=null;openPanel('map')}):'',button('К игре',closePanel))+'</div></div>'
 }
 $('tit').textContent=title;
 if(k==='forge'){$('tit').innerHTML='Кузница <span class="silver">'+icon('coin')+S.coins+'</span>';$('forge').classList.remove('new')}
 $('insignia').innerHTML=icon(sig);content.innerHTML=html;
 content.querySelectorAll('button[data-do]').forEach(o=>o.onclick=act[+o.dataset.do]);
 content.scrollTop=(!first&&dialog===k)?last:0;dialog=k;
 if(k==='pause'){
    $('sensitivity').oninput=e=>changeLook(e.target.value);
    $('resetLook').onclick=()=>changeLook(100);
    for(let i=0;i<2;i++)$('mix'+i).oninput=e=>{
       const v=clamp(+e.target.value/100);
       if(i)effectsVolume=v;else bgm=v;
       $('out'+i).textContent=round(v*100)+'%';syncSound();saveMix();if(sound&&score.paused)unlock()
    };
    $('mix1').onchange=()=>sfx('item')
 }
 if(k==='map'){
    let can=$('mapcanvas');
    mapDraw(can.getContext('2d'),false);
    can.onclick=e=>{
       const b=can.getBoundingClientRect(),x=((e.clientX-b.left)/b.width-.5)*212,y=(.5-(e.clientY-b.top)/b.height)*212;
       if(hypot(x,y)>104)return toast('Выбери место на острове');
       enRoute={x,y};openPanel('map');sfx('item')
    }
 }
}
const parchment=document.createElement('canvas');
function bakeMap(){
 let size=parchment.width=parchment.height=690;
 let c=parchment.getContext('2d'),u=size/212;
 c.fillStyle='#20657a';c.fillRect(0,0,size,size);
 c.translate(size/2,size/2);c.scale(u,-u);
 for(let j=-106;j<106;j+=.65)for(let i=-106;i<106;i+=.65){
   let z=fieldZ(i,j);
   c.fillStyle=z<-.8?'#20647b':z<0?'#4298a2':z<.71?'#eadaad':z<1.6?'#bdd583':z<3.6?'#87b977':z<5.4?'#6da678':z<7.6?'#548982':'#497789';
   if(hypot(i+59,j-24)<17)c.fillStyle='#be8186';
   if(hypot(i-58,j-43)<17)c.fillStyle='#8986ac';
   c.fillRect(i,j,.84,.84)
 }
 function disc(x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
 for(let o of objects){
    if(['Bloom','Grove'].includes(o.name))disc(o.x,o.y,1.58*o.s,o.name==='Bloom'?'#eb9da2':'#4b8960');
    if(o.name==='Cliff'&&abs(o.u)>2.57&&o.z<9&&Math.hypot(o.x,o.y)<105)disc(o.x,o.y,o.s*.67,'#55727e')
 }
 c.lineCap='round';c.lineJoin='round';
 for(let p of paths){
    c.strokeStyle='#ffdb90';c.lineWidth=1.55;c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.stroke()
 }
 c.fillStyle='#d26146';c.fillRect(-2.2,-8,4.4,16);
 for(let o of buildings){
    c.save();c.translate(o.x,o.y);c.rotate(o.a);c.fillStyle='#f9d595';c.fillRect(-2.86,-2.16,5.72,4.32);c.fillStyle='#93423c';c.fillRect(-2.42,-1.62,4.84,3.24);c.restore()
 }
 for(let a of bossHomes){disc(a.x,a.y,11.3,'#e1c29c');disc(a.x,a.y,9.78,'#806974');disc(a.x,a.y,8.34,'#c9aa96')}
 c.strokeStyle='#d7e5d42b';c.lineWidth=.21;
 for(let i=-100;i<=100;i+=20){c.beginPath();c.moveTo(i,-106);c.lineTo(i,106);c.moveTo(-106,i);c.lineTo(106,i);c.stroke()}
}
const icons2={};
function glyph(c,k,x,y,size,stroke,bg='#182946ee'){
 c.save();c.translate(x,y);
 if(bg){c.fillStyle=bg;c.beginPath();c.arc(0,0,size*.608,0,TAU);c.fill()}
 c.scale(size/24,size/24);c.translate(-12,-12);c.strokeStyle=stroke;c.lineWidth=2.19;c.lineCap='round';c.lineJoin='round';
 if(!icons2[k])icons2[k]=new Path2D(pathsSVG[k]);
 c.stroke(icons2[k]);c.restore()
}
function mapDraw(c,mini=true){
 let sz=c.canvas.width,u=sz/(mini?47:212),cx=mini?P.x:0,cy=mini?P.y:0;
 c.clearRect(0,0,sz,sz);c.fillStyle='#20647b';c.fillRect(0,0,sz,sz);
 let getX=o=>sz/2+(o.x-cx)*u,getY=o=>sz/2-(o.y-cy)*u;
 c.drawImage(parchment,sz/2-(106+cx)*u,sz/2-(106-cy)*u,212*u,212*u);
 function marker(o,k,color,s=mini?25:22){
    if(!mini||dist(o,P)<26)glyph(c,k,getX(o),getY(o),s,color)
 }
 if(!mini){
   for(let [x,y,t] of [[-60,42,'Лисья роща'],[54,62,'Перевал'],[-32,-40,'Ханами'],[20,79,'Озеро звёзд'],[28,-76,'Ветровые холмы']]){
      c.font='700 25px Story, Georgia, serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#1f314aaa';c.lineJoin='round';c.fillStyle='#fff5cf';
      c.strokeText(t,getX({x}),getY({y}));c.fillText(t,getX({x}),getY({y}))
   }
   c.fillStyle='#fff5cf';c.fillText('С',sz-41,34);glyph(c,'star',sz-41,64,33,'#fff5cf',null)
 }
 for(let o of chests)if(!o.open&&(mini||dist(o,P)<21||S.done))marker(o,'chest','#ffdb95',mini?21:19);
 for(let [j,a] of altars.entries())marker(a,'gem',S.visited.includes(j)?'#63fff4':'#c6cfd1',mini?26:28);
 if(catStage()===1)marker(charm,'star','#ffdd8f',21);
 if(catStage()!==3)marker(kuro,'cat','#ffe6fd',mini?21:17);
 marker(forgePoint,'blade','#ffdf96',mini?27:23);
 if(S.done&&!inBoss)for(let boss of bossHomes)marker(boss,'skull','#d99aff',27);
 for(let o of camps)marker(o,'fire','#ffb76f');
 for(let o of mobs)if(o.hp>0){
    if(o.type)marker(o,'skull','#ff9196',mini?31:34);
    else if(mini&&dist(o,P)<25){c.beginPath();c.arc(getX(o),getY(o),5.87,0,TAU);c.fillStyle='#c13447';c.fill();c.strokeStyle='#ffeebe';c.lineWidth=1.1;c.stroke()}
 }
 let t=task().t;
 if(t){
    if(mini&&dist(t,P)>20.42){
      let f=20.42/dist(t,P);t={x:P.x+(t.x-P.x)*f,y:P.y+(t.y-P.y)*f}
    }
    marker(t,'quest','#ffe05a',mini?32:30)
 }
 c.save();c.translate(getX(P),getY(P));c.rotate(-yaw);
 c.beginPath();c.moveTo(0,-22);c.lineTo(14,15);c.lineTo(0,9);c.lineTo(-14,15);c.closePath();c.lineWidth=4;c.strokeStyle='#125166';c.stroke();c.fillStyle='#e7ffff';c.fill();c.restore()
}
function floating(x,y,z,t,c){ghosts.push({x,y,z,t,c,at:time})}
function drawHUD(){
 let {t,q,title,desc}=task(),isBoss=!!inBoss;
 if(outCanvas.width!==round(W*min(devicePixelRatio,2))||outCanvas.height!==round(H*min(devicePixelRatio,2))){
    outCanvas.width=round(W*min(devicePixelRatio,2));outCanvas.height=round(H*min(devicePixelRatio,2))
 }
 C.setTransform(outCanvas.width/W,0,0,outCanvas.height/H,0,0);C.clearRect(0,0,W,H);
 const tiny=H<510||W<570;
 let pt=tiny?12:15;
 function label(x,y,t,col='#fff7d9',size=pt){
    C.font='700 '+size+'px Folio, Arial';C.textAlign='center';C.lineJoin='round';C.lineWidth=3.1;C.strokeStyle='#12172bcf';C.strokeText(t,x,y);C.fillStyle=col;C.fillText(t,x,y)
 }
 if(time-splash>.128||frame<=2){mapDraw(radar);splash=time}
 const set=(el,text)=>{if(el.textContent!==text)el.textContent=text};
 $('boss').hidden=!isBoss;$('quest').hidden=isBoss;
 if(isBoss){
    const e=inBoss;
    set($('boss').querySelector('strong'),(e.echo?'Эхо · ':'')+bossName[e.type]+(e.phase?'  Ⅱ':''));
    $('boss').querySelector('.bar div').style.width=e.hp/e.maxHp*100+'%';
    set($('boss').querySelector('small'),e.t>0?e.move+'  ·  Кувырок!':bossTitle[e.type])
 }
 set($('quest').querySelector('strong'),title);
 let qdesc=desc+(t?'  ·  '+round(dist(P,t))+' м':'');
 set($('quest').querySelector('small'),qdesc);
 if(t&&!inBoss){
    let d=dist(P,t);
    let [x,y,b]=project(t.x,t.y,surface(t.x,t.y)+(t===npc?2.54:t===seal?2.74:2.08),);
    if(b>0&&x>31&&x<W-31&&y>65&&y<H*.84){
       y+=sin(3*time)*3;
       C.save();C.shadowColor='#ffad09';C.shadowBlur=12;
       glyph(C,'quest',x,y,tiny?23:29,'#ffe58f','#714616aa');
       C.restore();
       if(d>=3.01)label(x,y-(tiny?19:24),round(d)+' м');
    }else if(d>2.42){
       let a=atan2((t.x-P.x)*right[0]+(t.y-P.y)*right[1],(t.x-P.x)*front[0]+(t.y-P.y)*front[1]);
       let x=W/2+sin(a)*W*.411,y=H/2-cos(a)*H*.279;
       C.save();C.translate(x,y);C.rotate(a);C.fillStyle='#ffdf86';C.strokeStyle='#392324a3';C.lineWidth=2;
       C.beginPath();C.moveTo(0,-15);C.lineTo(12,9);C.lineTo(0,4);C.lineTo(-12,9);C.closePath();C.stroke();C.fill();C.restore();
       label(x,y+27,round(d)+' м')
    }
 }
 for(let e of mobs)if(!e.type&&e.hp>0&&dist(e,P)<11){
   let [x,y,z]=project(e.x,e.y,e.z+1.822);
   if(z<0)continue;
   C.fillStyle='#201f36c9';C.fillRect(x-23,y,46,5.5);C.fillStyle='#ff7672';C.fillRect(x-22,y+1,44*e.hp/e.maxHp,3.5)
 }
 if(dist(npc,P)<7.96){
    let [x,y,b]=project(npc.x,npc.y,surface(npc.x,npc.y)+2.171);
    if(b>0)label(x,y,'Лума','#d7ffff')
 }
 for(let f of ghosts){
    let [x,y,b]=project(f.x,f.y,f.z),age=time-f.at;if(b<0)continue;
    C.globalAlpha=clamp(1.37-age*1.381);label(x,y-48*age,f.t,f.c,pt*1.46);C.globalAlpha=1
 }
 ghosts=ghosts.filter(g=>time-g.at<1);
 if(dist(P,kuro)<6&&!inBoss&&t!==kuro){
    const [x,y,z]=project(kuro.x,kuro.y,surface(kuro.x,kuro.y)+1.331);if(z>0)label(x,y,'Уголёк','#ffe7bf')
 }
 if(dist(P,forgePoint)<9&&!inBoss){
    const [x,y,z]=project(forgePoint.x,forgePoint.y,surface(forgePoint.x,forgePoint.y)+3.95);
    if(z>0)label(x,y,'Кузница','#ffebac')
 }
 if(S.done&&!inBoss)for(let b of bossHomes)if(dist(P,b)<16){
    let [x,y,z]=project(b.x,b.y,b.z+2.34);
    if(z>0)label(x,y,'Эхо хранителя','#f4e3ff')
 }
 if(S.elapsed>=($('gain').until||0))$('gain').hidden=true;
 set($('cash'),String(S.coins));set($('xpValue'),level()===15?'MAX · '+S.xp+' XP':S.xp%90+' / 90 XP');
 $('xpBar').style.width=(level()===15?100:(S.xp%90)/.9)+'%';
 set($('hp'),P.hp+' / '+maxHP());
 set($('buff'),'Ур. '+level()+'   Каэль'+(P.buff>0?'  ⚔ '+Math.ceil(P.buff):'')+(P.shield>0?'  ◇ '+Math.ceil(P.shield):''));
 $('health').style.width=P.hp/maxHP()*100+'%';$('energy').firstElementChild.style.width=P.energy+'%';
 for(let [k,left] of [['roll',P.rollCd],['magic',P.skill]]){
    $(k).classList.toggle('wait',left>0);set($(k).querySelector('b'),left>0?(left<1?left.toFixed(1):String(Math.ceil(left))):'')
 }
 $('interact').hidden=!choice;
 if(choice&&$('interact').dataset.k!==choice.name){
    $('interact').dataset.k=choice.name;
    $('interact').innerHTML=icon({kuro:'cat',charm:'star',forge:'blade',echo:'skull',cook:'pot',talk:'bird',loot:'chest',altar:'gem',end:'star',pick:itemIcons[choice.o.kind]}[choice.k])+'<span>'+choice.name+'</span><kbd>F</kbd>'
 }
 $('vignette').classList.toggle('hit',P.blink>.095);
 let hint=tipTime>0&&!choice&&q===0?(mobile?'Слева движение · Справа обзор':'WASD — движение · Тяни мышью для обзора'):'';
 if(P.swim)hint='Плыви к берегу';
 if(P.hp<maxHP()*.28)hint=mobile?'Открой рюкзак и съешь что-нибудь':'B — открыть рюкзак и поесть';
 $('hint').hidden=!hint;if(hint)set($('hint'),hint)
}
function sealEffect(){
 if(S.done)for(let i=0;i<bossHomes.length;i++){
    let b=bossHomes[i],e=mobs.find(m=>m.type===i+1);
    if(e.hp>0||dist(P,b)>29)continue;
    for(let k=0;k<2;k++)draw('Ring',M(b.x,b.y,b.z+.21+.11*k,time*.48,0,0,1.4+k*.45),[.86,.68,1,.75]);
    twinkle(b.x,b.y,b.z+1.48,.42,time)
 }
 if(quest()!==5&&quest()!==6)return;
 let z=surface(seal.x,seal.y);
 for(let i=0;i<5;i++){
    let f=(time*.451+i*.2)%1;
    draw('Ring',M(seal.x,seal.y,z+f*3.1,0,0,0,1.09-.53*f),[1,.828,.344,1-f])
 }
 twinkle(seal.x,seal.y,z+1.661,.61,time);
}
let poor=0;
function animate(ms){
 let actual=lastT>0?(ms-lastT)*.001:.016;lastT=ms;
 if(screening){stepStory(actual);requestAnimationFrame(animate);return}
 if(mode==='photo'){
    if(photoDirty&&!document.hidden)photoRender();
    if(ms-photoAt>3800)$('photoTip').hidden=true;
    requestAnimationFrame(animate);return
 }
 if(!paused&&!document.hidden){
    let dt=clamp(actual,.001,.08334);
    if(actual>.049&&quality>0)poor+=1;else poor=max(0,poor-.73);
    if(poor>48&&perfTier>0){perfTier--;poor=0;resize()}
    let n=Math.ceil(dt/.019);
    for(let i=0;i<n&&!paused;i++){
       time+=dt/n;
       if(mode==='play')update(dt/n)
    }
    if(screening){stepStory(0);requestAnimationFrame(animate);return}
    tipTime=max(0,tipTime-dt);
    camera();scenery();hero();spirits();sealEffect();render();
    if(mode==='play')drawHUD();
    frame++
 }
 requestAnimationFrame(animate)
}
addEventListener('resize',()=>{photoDirty=true});
function boot(a){
 restore();
 if(saved&&[0,1,2].includes(saved.q)){quality=saved.q;resize()}
 bindUI();decode(a);world();bakeMap();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();save();toast('Графика перезапускается…',9000)});
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 camera();scenery();hero();spirits();render();
 $('loading').hidden=true;
 requestAnimationFrame(animate)
}
