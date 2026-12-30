const names=['Алое яблоко','Рыжик','Лунный цветок','Лесное рагу','Яблочный чай','Лунный суп'];
const effects=['+15 здоровья','Для готовки','Для готовки','+65 здоровья','+30 здоровья и +35% урона на 45 с','+45 здоровья и защита 40% на 55 с'];
const recipes=[[1,1,0],[1,0,1],[0,1,1]];
const titles=['Огонёк у ворот','Тёплый очаг','Тени за мостом','Семь огней','Голос грома','Песнь ветра','Свободный путь'];
const bossName=['','Кицура','Райкэн'],bossTitle=['','Дух семи огней','Хранитель грома'];
let S={met:false,scenes:0,dish:0,cooked:0,kills:0,boss:[false,false],done:false,coins:0,xp:0,inventory:[1,0,0,0,0,0],visited:[],opened:[],checkpoint:-1,elapsed:0,side:false,forest:false,owned:[0],weapon:0},saveKey='astera.progress.v2',saved=null,canSave=true;
const level=()=>min(15,1+floor(S.xp/90)),maxHP=()=>100+(level()-1)*8;
let held={},joy={x:0,y:0,id:null},rotating=null,heldAtk=false,walk=false,rollA=0,lastHit=-5,queuedStrike=false,stagger=0,enRoute=null,aimAt=null,choice=null,saveAt=0,picked=null,tipTime=0;
// Damage values are the three hits in an uninterrupted attack chain before buffs.
const blades=[
 {name:'Первый луч',mesh:'Dawnglass',rank:'Дорожный меч',cost:0,dmg:[15,17,26],magic:44,shade:'#b8e4ff',trail:[.62,.89,1],perk:'Лёгкий клинок Каэля. Удерживай удар, чтобы выполнить серию из трёх атак.'},
 {name:'Алый клён',mesh:'Maple',rank:'Редкий',cost:45,dmg:[20,23,36],magic:52,shade:'#ff9877',trail:[1,.34,.17],perk:'Третий удар обжигает цель и наносит ещё 12 ед. урона.'},
 {name:'Лунный прилив',mesh:'Tide',rank:'Эпический',cost:125,dmg:[27,30,47],magic:71,shade:'#78fff2',trail:[.24,1,.97],perk:'При попадании третьим ударом восстанавливает 9 ед. здоровья.'},
 {name:'Звезда рассвета',mesh:'Dawnstar',rank:'Легендарный',cost:260,dmg:[37,42,66],magic:91,shade:'#ffe290',trail:[1,.71,.99],perk:'Третий удар вызывает вспышку. Все враги в радиусе 5 м получают ещё 27 ед. урона.'}
];
const blade=()=>blades[S.weapon]||blades[0],coeff=()=>1+.064*(level()-1),adjust=dmg=>round(dmg*coeff()*(P.buff>0?1.35:1));
let browse=0,receipt=null;
function smith(){
 if(mode!=='play'||P.hp<=0)return;
 browse=blades.findIndex((b,i)=>!S.owned.includes(i));
 if(browse<0)browse=S.weapon;
 receipt=null;openPanel('forge')
}
function purchase(i){
 if(dialog!=='forge'||P.hp<=0||!Number.isInteger(i)||!blades[i]||S.weapon===i||browse!==i)return false;
 const b=blades[i],fresh=!S.owned.includes(i);
 if(fresh){
    if(S.coins<b.cost)return false;
    S.coins-=b.cost;S.owned.push(i)
 }
 S.weapon=i;P.swing=0;lastHit=-5;queuedStrike=false;stagger=0;P.chain=0;
 save();flash(P.x,P.y,P.z+.47,b.trail,28,2.1);sfx(fresh?'level':'item');
 receipt=fresh?'Куплен и экипирован':'Экипирован';openPanel('forge');return true
}
function rewards(xp,gold){
 const el=$('gain'),still=el.until>S.elapsed;
 el.xp=(still?el.xp:0)+xp;el.coins=(still?el.coins:0)+gold;
 el.innerHTML='<span>+'+el.xp+' XP</span> '+icon('coin')+' +'+el.coins;
 el.hidden=false;el.until=S.elapsed+2.42;
}
function challenge(i){
 if(dialog!=='echo'||!S.boss[i-1]||P.hp<=0||!S.done)return;
 let e=mobs.find(o=>o.type===i);if(!e)return;
 resetEnemy(e);e.echo=true;e.maxHp=e.hp=[0,710,1080][i];inBoss=e;
 P.hp=maxHP();P.skill=0;P.ifr=1.5;P.a=yaw=atan2(P.x-e.x,e.y-P.y);pitch=.21;
 closePanel();toast('Эхо · '+bossName[i]);sfx('warn')
}

const kuro={x:2.762,y:-23.78},charm={x:-2.48,y:-26.55};
function catStage(){return S.kuro||0}
function trackCat(){
 if(catStage()===3)return;
 if(!catStage())S.kuro=1;
 enRoute=catStage()===1?charm:kuro;
 closePanel();save()
}
function helpCat(){
 if(dialog!=='kuro'||dist(P,kuro)>2.38)return;
 if(catStage()===2){
    S.kuro=3;enRoute=null;earn(48,45);save();sfx('level');
    flash(kuro.x,kuro.y,surface(kuro.x,kuro.y),[1,.76,.14],25,1.42);
    if(!runStory(8))closePanel()
 }else if(catStage()===3){
    closePanel();flash(kuro.x,kuro.y,surface(kuro.x,kuro.y)+.4,[1,.371,.4],12,.66);
    toast('Уголёк мурлычет',1320);sfx('item')
 }else trackCat()
}
function littleFriend(){
 const x=kuro.x,y=kuro.y,z=surface(x,y),t=time,j=dist(P,kuro),phase=catStage();
 if(j<26){
    const ang=2.15+.18*sin(t*.71);
    const look=j<6?clamp(atan2(sin(atan2(x-P.x,P.y-y)-ang),cos(atan2(x-P.x,P.y-y)-ang)),-1.01,1.01):.291*sin(t*1.1);
    let b=M(x,y,z,ang,0,0,1.17);
    draw('Kuro',b);
    draw('KuroHead',child(b,0,.052,.439+.009*sin(t*2.9),look,.082*sin(t*2)+.152*clamp(1.13-j*.174),.071*sin(t*1.34)));
    draw('KuroTail',child(b,-.091,-.087,.11,.44*sin(t*2.26),-.04,.13*sin(t*2.18)));
    if(!canShadow)draw('Disk',M(x,y,z+.035,0,0,0,.288,.191,.02),[.106,.084,.173,.27]);
    if(phase===3)draw('LuckyCharm',child(b,0,.19,.276,0,0,0,.451));
    if((!phase||phase===2)&&j<17)twinkle(x,y,z+1.01,.108,t);
 }
 if(phase===1&&dist(P,charm)<26){
    const z=surface(charm.x,charm.y);
    draw('LuckyCharm',M(charm.x,charm.y,z+.479+.056*sin(3*t),t*.72,0,0,1.27));
    draw('Ring',M(charm.x,charm.y,z+.037,0,0,0,.314),[1,.71,.24,.81]);twinkle(charm.x,charm.y,z+.963,.121,2)
 }
}

function quest(){
 if(!S.met)return 0;
 if(S.cooked<1)return 1;
 if(S.kills<3)return 2;
 if(!S.boss[0])return 3;
 if(!S.boss[1])return 4;
 return S.done?6:5
}
function nearest(arr,test=()=>true){
 let d=1e5,a=null;for(let v of arr)if(test(v)&&dist(P,v)<d){d=dist(P,v);a=v}
 return a
}
function afford(i){return recipes[i].every((v,k)=>S.inventory[k]>=v)}
function task(){
 let q=quest(),t,desc;
 switch(q){
    case 0:t=npc;desc='Поговори с Лумой';break;
    case 1:{
      if(recipes.some((r,i)=>afford(i))){t=nearest(camps);desc='Приготовь блюдо на костре'}
      else{t=nearest(plants,p=>!S.inventory[p.kind]&&p.back<=0&&p.y>=P.y-1.6&&dist(P,p)<16)||nearest(plants,p=>!S.inventory[p.kind]&&p.back<=0);desc=t?'Собери · '+names[t.kind].toLowerCase():'Дождись новых растений'}
      break
    }
    case 2:t=nearest(mobs,e=>!e.type&&e.hp>0&&e.y0>=9&&e.x0<=3)||nearest(mobs,e=>!e.type&&e.hp>0);desc='Победи теней  '+S.kills+' / 3';break;
    case 3:case 4:t=bossHomes[q-3];desc=q===3?'Одолей Кицуру в роще':'Одолей Райкэна на перевале';break;
    case 5:t=seal;desc='Пробуди колокол храма';break;
    case 6:t=nearest(chests,o=>!o.open)||nearest(altars,a=>!S.visited.includes(altars.indexOf(a)));desc=t?(chests.includes(t)?'Сундуки  '+S.opened.length+' / '+chests.length:'Открой маяки'):'Все тайны раскрыты';break
 }
 if(enRoute){t=enRoute;desc=t===charm?'Найди бубенчик':t===kuro?(catStage()===2?'Верни бубенчик':'Найди Уголька'):'Твоя метка'}
 if(t===charm||t===kuro)return {q,title:'Звон в траве',desc,t}
 return {q,title:titles[q],desc,t}
}
// Portable saves plus three explicit checkpoints. Keep the original autosave key.
const initialHero={...P};
const slotKey=i=>'astera.slot.v1.'+i;
const cloneState=value=>JSON.parse(JSON.stringify(value));
let nextData=null,slotNum=0,transientSlots=[null,null,null],sessionSlots=[false,false,false];
function snapshot(){
 const c=mode==='photo'&&photoState?photoState:{yaw,pitch,zoom};
 const track=enRoute===charm?'charm':enRoute===kuro?'cat':enRoute?[enRoute.x,enRoute.y]:null;
 const foes=mobs.map(e=>[e.hp,e.back,e.x,e.y,e.a,e.phase||0,!!e.echo,e.atk||0]);
 return {format:'Astera',version:3,stamp:Date.now(),S:cloneState(S),spot:[P.x,P.y,P.a,c.yaw,P.hp],
   hero:[P.energy,P.buff,P.shield,P.skill,c.pitch,c.zoom,P.rollCd],walk,track,foes,
   taken:plants.map(p=>max(0,p.back)),q:quality}
}
function validSave(d){
 if(!d||typeof d!=='object'||d.format!==undefined&&d.format!=='Astera'||d.version!==undefined&&![2,3].includes(d.version))return null;
 const s=d.S,num=(x,l=0,h=1e9)=>Number.isFinite(x)&&x>=l&&x<=h,
       int=(x,l,h)=>Number.isSafeInteger(x)&&num(x,l,h),arr=(a,n)=>Array.isArray(a)&&a.length===n,
       ids=(a,n)=>Array.isArray(a)&&a.length<=n&&a.every(i=>int(i,0,n-1))&&new Set(a).size===a.length,
       pos=(x,y)=>num(x,-107,107)&&num(y,-107,107)&&hypot(x,y)<107;
 if(!s||!arr(s.inventory,6)||!s.inventory.every(v=>int(v))||!arr(s.boss,2)||!s.boss.every(v=>typeof v==='boolean')||
    !['met','done'].every(k=>typeof s[k]==='boolean')||!['cooked','kills','coins','xp'].every(k=>int(s[k]))||
    !num(s.elapsed)||!ids(s.opened,chests.length||16)||!ids(s.visited,altars.length)||
    !int(s.checkpoint,-1,altars.length-1)||!int(s.kuro??0,0,3)||!arr(d.spot,5)||!pos(d.spot[0],d.spot[1])||
    !num(d.spot[2],-1e7,1e7)||!num(d.spot[3],-1e7,1e7)||!num(d.spot[4],.01,212)||
    !Array.isArray(d.taken)||d.taken.length>1024||!d.taken.every(v=>num(v,-1,60)))return null;
 let owned=s.owned??[0],weapon=s.weapon??0;
 if(!ids(owned,4)||!owned.includes(0)||!owned.includes(weapon))return null;
 let hero=d.hero??[100,0,0,0,.157,4.24,0];
 if(!arr(hero,7)||!hero.every((v,i)=>num(v,i===4?-.31:i===5?1:0,[100,46,56,6,1.2,10,1][i])))return null;
 let track=d.track===undefined?(s.kuro===1?'charm':s.kuro===2?'cat':null):d.track;
 if(track!==null&&track!=='cat'&&track!=='charm'&&(!arr(track,2)||!pos(track[0],track[1])))return null;
 if(d.foes!==undefined&&(!Array.isArray(d.foes)||d.foes.length>128||!d.foes.every(v=>arr(v,8)&&num(v[0],0,1100)&&num(v[1],-1,65)&&pos(v[2],v[3])&&num(v[4],-1e7,1e7)&&int(v[5],0,1)&&typeof v[6]==='boolean'&&int(v[7]))))return null;
 // Only import defined game fields, never strings or markup supplied by the file.
 let clean={scenes:int(s.scenes,0,511)?s.scenes:historyBits(s),dish:int(s.dish,0,2)?s.dish:0,inventory:s.inventory,boss:s.boss,opened:s.opened,visited:s.visited,kuro:s.kuro||0,owned,weapon,side:!!s.side,forest:!!s.forest};
 for(let k of ['cooked','kills','coins','xp','elapsed','met','checkpoint','done'])clean[k]=s[k];
 return cloneState({S:clean,spot:d.spot,taken:d.taken,q:int(d.q,0,2)?d.q:quality,hero,walk:d.walk===true,track,foes:d.foes,stamp:num(d.stamp,0,8.64e15)?d.stamp:0,format:'Astera',version:3})
}
function save(){
 if(mode==='intro'||P.hp<=0)return;
 const data=snapshot();saved=data;saveAt=S.elapsed;
 try{localStorage.setItem(saveKey,JSON.stringify(data));canSave=true}
 catch(e){canSave=false}
}
function restore(){
 try{saved=validSave(JSON.parse(localStorage.getItem(saveKey)));canSave=true}catch(e){saved=null;canSave=false}
}
function loadGame(){
 if(!saved)return;
 S=cloneState(saved.S);
 const marker=saved.track;
 enRoute=marker==='charm'?charm:marker==='cat'?kuro:Array.isArray(marker)?{x:marker[0],y:marker[1]}:null;
 Object.assign(P,initialHero);
 [P.x,P.y,P.a,yaw,P.hp]=saved.spot;P.z=surface(P.x,P.y);P.swim=P.z<.09;
 P.hp=min(P.hp,maxHP());P.ifr=1;
 [P.energy,P.buff,P.shield,P.skill,pitch,zoom,P.rollCd]=saved.hero;
 walk=saved.walk;$('walk').classList.toggle('active',walk);
 plants.forEach((v,i)=>v.back=max(0,saved.taken[i]||0));
 chests.forEach(v=>v.open=S.opened.includes(v.id));
 inBoss=null;ghosts=[];fx=[];targets=[];shake=0;lastHit=-5;queuedStrike=false;stagger=0;receipt=null;choice=null;aimAt=null;
 mobs.forEach((e,i)=>{
    const row=saved.foes?.[i],b=e.type;
    e.echo=!!(b&&S.done&&S.boss[b-1]&&row?.[6]&&row[0]>0);
    e.maxHp=e.echo?[0,710,1080][b]:[38,316,490][b];resetEnemy(e);
    e.a=PI;e.move='';e.dur=0;
    if(b&&S.boss[b-1]&&!e.echo){e.hp=0;return}
    if(!row)return;
    if(!b&&row[0]===0&&row[1]>0){e.hp=0;e.back=row[1];return}
    if(row[0]>0&&hypot(row[2]-e.x0,row[3]-e.y0)<22){
       e.hp=min(e.maxHp,row[0]);e.x=row[2];e.y=row[3];e.z=surface(e.x,e.y);e.a=row[4];e.phase=row[5];e.atk=row[7];
       if(b&&hypot(P.x-e.x0,P.y-e.y0)<17.8)inBoss=e
    }
 });
 saveAt=S.elapsed;lastShadow=-10;splash=-1;tipTime=0;
 $('gain').hidden=true;$('gain').until=0;
 actions()
}
function slotRead(i){
 if(sessionSlots[i])return transientSlots[i];
 try{return validSave(JSON.parse(localStorage.getItem(slotKey(i))))||transientSlots[i]}
 catch(e){return transientSlots[i]}
}
function slotWrite(i){
 const d=snapshot();transientSlots[i]=d;
 try{localStorage.setItem(slotKey(i),JSON.stringify(d));sessionSlots[i]=false}
 catch(e){sessionSlots[i]=true}
 openPanel('saves');sfx('item');
 toast(sessionSlots[i]?'Слот доступен до выхода. Скачай файл.':'Слот '+(i+1)+' сохранён')
}
function progressLabel(d){
 let s=d.S;
 return 'Ур. '+min(15,1+floor(s.xp/90))+' · '+s.xp+' XP · '+s.coins+' мон. · '+blades[s.weapon].name
}
function progressTime(d){
 let when=d.stamp?new Date(d.stamp).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'})+' · ':'';
 return when+floor(d.S.elapsed/60)+' мин '+floor(d.S.elapsed%60)+' с'
}
function previewSave(d){
 nextData=validSave(d);
 if(!nextData){toast('Файл повреждён или создан в другой игре. Прогресс не изменён.',3400);return}
 openPanel('loadSlot')
}
function resumeSlot(){
 if(!nextData)return;
 saved=nextData;nextData=null;
 if(mode==='intro'){closePanel();startGame()}else{loadGame();closePanel()}
 sfx('item');toast(canSave?'Сохранение загружено':'Загружено. Скачай файл перед выходом.')
}
function exportSave(){
 try{
   const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='Astera-Lv'+level()+'-'+Date.now()+'.json';
   document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)
 }catch(e){toast('Не удалось скачать. Открой игру в браузере.')}
}
async function importSaveFile(file){
 if(!file||!paused||dialog!=='saves')return;
 if(file.size>131072)return toast('Выбери файл сохранения Астеры (.json)');
 try{
   const data=JSON.parse(await file.text());
   if(dialog==='saves'&&paused)previewSave(data)
 }catch(e){toast('Файл не читается. Прогресс не изменён.')}
}
function importSave(){
 const picker=document.createElement('input');picker.type='file';picker.accept='.json,application/json,text/plain';
 picker.hidden=true;document.body.appendChild(picker);
 picker.onchange=()=>{const file=picker.files?.[0];picker.remove();if(file)importSaveFile(file)};
 picker.oncancel=()=>picker.remove();
 picker.click()
}
function flash(x,y,z,color,n=12,r=0){
 if(r>0)fx.push({name:'Ring',x,y,z,life:.47,t:0,r,col:color});
 for(let i=0;i<n;i++){
   let a=rand(0,TAU),v=rand(.627,4.52);
   fx.push({name:'Spark',x,y,z:z+.25,dx:v*cos(a),dy:v*sin(a),dz:rand(1,4.5),life:rand(.3,.83),t:0,col:color})
 }
}
function earn(xp,coins){
 let was=level(),before=S.coins;S.xp+=xp;S.coins+=coins;
 rewards(xp,coins);
 if(blades.some((b,i)=>!S.owned.includes(i)&&before<b.cost&&S.coins>=b.cost))$('forge').classList.add('new');
 if(level()>was){P.hp=maxHP();flash(P.x,P.y,P.z,[1,.87,.374],32,2.4);floating(P.x,P.y,P.z+2.55,'Уровень '+level(),'#ffed9c');sfx('level')}
}
function hurt(e,dmg){
 if(P.ifr>0||P.hp<=0)return;
 let v=round(dmg*(P.shield>0?.6:1));P.hp=max(0,P.hp-v);P.ifr=.742;P.blink=.346;shake=.083;
 sfx('hit');floating(P.x,P.y,P.z+1.79,'−'+v,'#ffb08d');
 if(!P.hp){openPanel('down')}
}
function resetEnemy(e){
 e.x=e.x0;e.y=e.y0;e.z=surface(e.x,e.y);e.hp=e.maxHp;e.cd=1.28;e.phase=e.t=e.atk=e.flash=0;e.zones=[];e.back=0;
}
function hitEnemy(e,dmg,skill=false){
 let d=adjust(dmg);
 e.hp=max(0,e.hp-d);e.flash=.134;
 shake=skill?.082:.045;
 floating(e.x+rand(-.4,.4),e.y,e.z+(e.type?3.11:1.75),String(d),skill?'#96ffff':'#fff2bd');
 flash(e.x,e.y,e.z+(e.type?1.5:.634),skill?[.272,.957,1]:[1,.789,.322],9);
 if(e.hp<=0){
    e.zones=[];e.t=0;
    flash(e.x,e.y,e.z,[1,.681,.314],e.type?67:19,e.type?5.8:1.8);
    if(!e.type){
      S.kills++;e.back=58;
      earn(22,10);if(S.kills===3)toast('Три тени рассеяны · Путь к роще открыт');
    }else{
      S.boss[e.type-1]=true;inBoss=null;
      if(e.echo){e.echo=false;earn(160,85);P.hp=maxHP();toast('Эхо побеждено  ·  85 монет');sfx('level');save();return}
      earn(135,64);P.hp=maxHP();S.inventory[e.type+2]++;
      toast(bossName[e.type]+' повержен'+(e.type===1?'а':'')+'  ·  Получена печать');sfx('level');
    }
    if(e.type)runStory(e.type===1?4:6);
    else if(S.kills===3)runStory(2);
    save()
 }
}
function attack(linked=false){
 if(paused||P.rolling>0||P.swim||mode!=='play')return;
 if(P.swing>0){
    if(P.swing<.165)queuedStrike=true;
    return
 }
 queuedStrike=false;
 let target=nearest(mobs,e=>e.hp>0&&dist(P,e)<(e.type?4.7:3.27));
 if(target)P.a=atan2(P.x-target.x,target.y-P.y);
 P.chain=time-lastHit<.93?(P.chain+1)%3:0;
 P.linked=linked===true&&P.chain!==0;P.follow=false;
 P.swing=cuts[P.chain].duration;lastHit=time;
}
function impact(){
 let landed=false;
 for(let e of mobs){
    let d=dist(e,P);
    if(e.hp<=0||d>(e.type?3.95:2.81)||abs(P.z-e.z)>2.24)continue;
    if((e.x-P.x)*-sin(P.a)+(e.y-P.y)*cos(P.a)>-d*.111){
       landed=true;
       hitEnemy(e,blade().dmg[P.chain]+(P.chain===2&&S.weapon===1?12:0));
       if(P.chain===2&&S.weapon===1)flash(e.x,e.y,e.z+.49,blade().trail,20,1.15)
    }
 }
 if(landed){
    stagger=P.chain===2?.059:.031;
    sfx(P.chain===2?'slam':'hit')
 }
 if(landed&&P.chain===2){
    if(S.weapon===2){
       const old=P.hp;P.hp=min(maxHP(),P.hp+9);flash(P.x,P.y,P.z,blade().trail,16,1.42);
       if(P.hp>old)floating(P.x,P.y,P.z+2.11,'+'+(P.hp-old),'#81ffbe')
    }
    if(S.weapon===3){
       flash(P.x,P.y,P.z,[1,.82,.39],24,5.1);sfx('power');
       for(let other of mobs)if(other.hp>0&&dist(P,other)<5&&abs(other.z-P.z)<3)hitEnemy(other,27,true)
    }
 }
}
function magic(){
 if(paused||P.skill>0||P.rolling>0||mode!=='play')return;
 P.skill=5.8;P.ifr=.41;P.cool=.52;sfx('power');
 flash(P.x,P.y,P.z,[.186,.991,1],39,7.2);
 for(let e of mobs)if(e.hp>0&&dist(e,P)<7.3)hitEnemy(e,blade().magic,true)
}
function moveVector(){
 let x=joy.x+(held.KeyD||held.ArrowRight?1:0)-(held.KeyA||held.ArrowLeft?1:0),
 y=joy.y+(held.KeyW||held.ArrowUp?1:0)-(held.KeyS||held.ArrowDown?1:0);
 let l=hypot(x,y);
 return {l:min(1,l),a:l>.071?yaw-atan2(x,y):P.a}
}
function roll(){
 if(paused||P.rollCd>0||P.air>.07||P.swim||mode!=='play'||P.energy<24)return;
 P.energy-=24;P.rolling=.56;P.rollCd=.764;P.ifr=.493;P.swing=0;queuedStrike=false;stagger=0;rollA=moveVector().a;P.a=rollA;sfx('wind')
}
function jump(){
 if(paused||P.air>0||P.vz>0||P.rolling>0||P.swim||mode!=='play')return;
 P.vz=6.9;sfx('wind')
}
function stepPlayer(dt){
 const prevFacing=P.a;
 let v=moveVector(),m=v.l,ang=v.a;
 let speed=m*(P.swim?3.14:walk||held.ShiftLeft||held.ShiftRight?2.16:5.82);
 if(P.swing>0)speed*=.47;
 if(P.rolling>0){
    ang=rollA;speed=4.26+5.33*sin(PI*P.rolling/.56)
 }else if(m>.071&&P.swing<.12)P.a=turn(P.a,ang,dt*15);
 P.run=mix(P.run,clamp(speed/4.55)*(P.rolling>0?.11:1),clamp(dt*12));
 P.stride+=dt*(2.5+1.856*min(5.83,speed));
 let dx=-sin(ang)*speed*dt,dy=cos(ang)*speed*dt;
 let x=P.x+dx,y=P.y+dy;
 if(hypot(x,y)>104){let k=104/hypot(x,y);x*=k;y*=k}
 for(let k=0;k<2;k++)for(let o of collide){
    if(abs(o.x-x)>o.r+.303||abs(o.y-y)>o.r+.303||P.z+P.air>o.z+o.h+.04)continue;
    let d=hypot(x-o.x,y-o.y),t=o.r+.266;
    if(d<t&&d>.001){x=o.x+(x-o.x)*t/d;y=o.y+(y-o.y)*t/d}
 }
 for(let e of mobs)if(e.hp>0&&abs(e.x-x)<2){
    let d=hypot(x-e.x,y-e.y),r=e.type?1.26:.604;
    if(d<r&&d>.001&&P.rolling<=0){x=e.x+(x-e.x)*r/d;y=e.y+(y-e.y)*r/d}
 }
 P.x=x;P.y=y;let h=surface(x,y);
 if(h<P.z-.153&&P.air===0)P.air=P.z-h;
 P.z=h;
 P.vz-=17.81*dt;P.air=max(0,P.air+P.vz*dt);
 if(P.air<=0)P.vz=0;
 P.swim=h<.09&&P.air<=0;
 if(P.swim&&frame%13===0)flash(x,y,P.z,[.69,.98,1],0,.956);
 if(P.rolling<=0)P.energy=min(100,P.energy+dt*21);
 const turnRate=atan2(sin(P.a-prevFacing),cos(P.a-prevFacing))/max(.0001,dt);
 P.weft=mix(P.weft,clamp(turnRate*.157,-1,1),1-Math.exp(-dt*7.9));
 if(P.swim){P.swing=0;queuedStrike=false}
 if(P.swing>0){
    const c=cuts[P.chain],strikeAt=c.duration*(1-c.hit),whooshAt=strikeAt+.083;
    // A held or buffered continuation commits only in the last third of a cut.
    if(P.chain!==2&&P.swing>c.duration*.334&&P.swing-dt<=c.duration*.334&&(queuedStrike||heldAtk||held.KeyJ)){
       P.follow=true;queuedStrike=true
    }
    if(P.swing>whooshAt&&P.swing-dt<=whooshAt)sfx('swing');
    if(P.swing>strikeAt&&P.swing-dt<=strikeAt)impact()
 }
 for(let k of ['rolling','swing','rollCd','skill','cool','blink','ifr','buff','shield'])P[k]=max(0,P[k]-dt);
 if(!P.swing){
    const chain=queuedStrike&&P.follow;
    P.follow=P.linked=false;
    if(queuedStrike||heldAtk||held.KeyJ)attack(chain)
 }
}
function strike(e){
 const b=e.type,phase=e.phase;
 let a=e.a;
 e.atk++;
 let at={x:P.x,y:P.y},on={x:e.x,y:e.y};
 const circle=(o,r)=>({x:o.x,y:o.y,r});
 let zones=[];
 if(!b){zones.push(circle(at,1.56));e.move='Прыжок'}
 if(b===1){
    if(e.atk%2){
       zones.push(circle(at,phase?3.41:2.56));e.move='Лисий огонь';
       if(phase)for(let s of [-1,1])zones.push({x:P.x+cos(a)*s*4,y:P.y+sin(a)*s*4,r:2.43})
    }else{zones.push(circle(on,phase?5.966:5.092));e.move='Вихрь хвостов'}
 }
 if(b===2){
    if(e.atk%3===0){
        zones.push(circle(on,phase?6.92:5.73));e.move='Громовой удар'
    }else if(e.atk%3===1){
        for(let i=0;i<5;i++)zones.push({x:e.x-2.161*i*sin(a),y:e.y+2.161*i*cos(a),r:phase?2.72:2.15});
        e.move='Раскол земли'
    }else{
        zones.push(circle(at,phase?3.33:2.53));e.move='Зов молний';
        for(let i=0;i<(phase?6:4);i++){let t=i*TAU/(phase?6:4);zones.push({x:at.x+5.35*sin(t),y:at.y+5.35*cos(t),r:1.72})}
    }
 }
 e.zones=zones;e.t=e.dur=(b?(phase?.828:1.061):.837)+(zones[0].r>4?.18:0);
 if(b)sfx('warn')
}
function foes(dt){
 inBoss=null;
 for(let e of mobs){
    if(e.hp<=0){
       if(!e.type&&e.back>0){e.back-=dt;if(e.back<=0)resetEnemy(e)}
       continue
    }
    let b=e.type,d=dist(P,e),l=hypot(P.x-e.x0,P.y-e.y0);
    e.flash=max(0,e.flash-dt);
    if(l>(b?17.8:13.21)||abs(P.z-e.z)>5.2){
       if(e.echo){e.echo=false;e.hp=0;e.zones=[];continue}
       if(e.hp!==e.maxHp||e.t>0||e.x!==e.x0||e.y!==e.y0)resetEnemy(e);continue
    }
    if(b&&!e.echo&&!(S.scenes&(1<<(b===1?3:5)))&&runStory(b===1?3:5))return;
    if(b)inBoss=e;
    if(b&&e.hp<=e.maxHp*.5&&!e.phase){
       e.phase=1;toast(bossName[b]+'  ·  Вторая фаза');flash(e.x,e.y,e.z,[1,.24,.062],21,4.4)
    }
    e.cd-=dt;
    if(e.t>0){
       e.t-=dt;
       if(e.t<=0){
          let contact=false;
          for(let area of e.zones){
             if(dist(area,P)<area.r+.098)contact=true;
             flash(area.x,area.y,surface(area.x,area.y),b===2?[.882,.37,1]:[1,.37,.09],b?12:5,area.r)
          }
          if(contact){
             if(P.rolling>0&&P.ifr>0){
                P.skill=max(0,P.skill-1.6);floating(P.x,P.y,P.z+2.1,'Уклонение','#a0faff')
             }else if(P.air<1.01||b===2)hurt(e,(b?b===1?17:20:7)+(e.phase?4:0))
          }
          if(b)sfx('slam');e.zones=[];e.cd=b?e.phase?.798:1.192:1.625;
       }
       continue
    }
    if(!b&&d>8.6)continue;
    e.a=turn(e.a,atan2(e.x-P.x,P.y-e.y),dt*8.15);
    if(d>(b?2.84:1.181)){
       let sp=(b?1.59:2.063)*dt*(e.phase?1.36:1);
       let x=e.x+sp*(P.x-e.x)/d,y=e.y+sp*(P.y-e.y)/d;
       if(!b||hypot(x-e.x0,y-e.y0)<9.42){
          e.x=x;e.y=y;e.z=surface(x,y)
       }
    }
    if(e.cd<=0&&d<(b?10.57:1.966))strike(e)
 }
}
function actions(){
 let actions=[];
 const add=(o,name,k,r,priority=0)=>{let d=dist(P,o);if(d<=r)actions.push({o,name,k,d:d+priority})};
 if(catStage()===1)add(charm,'Поднять бубенчик','charm',2.08,-5);
 add(kuro,catStage()===2?'Вернуть бубенчик':catStage()===3?'Погладить кота':'Уголёк','kuro',2.21,catStage()===3?.28:-1.6);
 add(forgePoint,'Кузница','forge',2.92,-.6);
 if(S.done)for(let [idx,o] of bossHomes.entries())if(!mobs.find(m=>m.type===idx+1).hp)add(o,'Вызвать эхо','echo',5.51,-5);
 add(npc,'Поговорить с Лумой','talk',3.31,S.met?0:-6);
 if(quest()===5)add(seal,'Пробудить колокол','end',3.4,-5);
 for(let c of camps)add(c,'Готовить','cook',2.93,quest()===1&&recipes.some((r,i)=>afford(i))?-3:.31);
 for(let p of plants)if(p.back<=0)add(p,names[p.kind],'pick',2.191,-.34);
 for(let a of altars)add(a,'Маяк ветра','altar',2.66,.08);
 for(let c of chests)if(!c.open)add(c,'Открыть сундук','loot',2.53,-1.23);
 choice=actions.sort((a,b)=>a.d-b.d)[0]||null;
}
function interact(){
 if(mode!=='play'||paused)return;
 actions();
 if(!choice)return;
 let {o,k}=choice;
 sfx('item');
 if(k==='kuro'){openPanel('kuro');return}
 if(k==='charm'){
   S.kuro=2;enRoute=kuro;toast('Отнеси бубенчик Угольку');save();actions();return
 }
 if(k==='forge'){smith();return}
 if(k==='echo'){openPanel('echo');return}
 if(k==='talk'){openPanel('talk');return}
 if(k==='end'){S.done=true;earn(199,99);sfx('level');if(!runStory(7,'ending'))openPanel('ending');save();return}
 if(k==='cook'){openPanel('cook');return}
 if(k==='pick'){
   S.inventory[o.kind]++;o.back=43;
   flash(o.x,o.y,o.z,[.77,1,.329],6);
   toast(names[o.kind]+'  +1')
 }
 if(k==='loot'){
   S.opened.push(o.id);o.open=true;earn(31,35);
   S.inventory[3+o.id%3]++;toast('Сундук  ·  35 монет и '+names[3+o.id%3].toLowerCase());
   flash(o.x,o.y,o.z,[1,.751,.12],22,1.8);
   if(S.opened.length>=5&&!S.side){S.side=true;S.inventory[3]+=3;earn(90,80);toast('Кладоискатель  ·  3 порции рагу и 80 монет')}
 }
 if(k==='altar'){
   let i=altars.indexOf(o);
   if(!S.visited.includes(i)){
      S.visited.push(i);earn(28,16);
      if(S.visited.length===4){S.forest=true;earn(105,100);toast('Все маяки горят  ·  100 монет')}
      else toast('Открыт маяк  ·  '+o.name)
   }else toast('Здоровье восстановлено');
   S.checkpoint=i;P.hp=maxHP();P.energy=100;
   flash(P.x,P.y,P.z,[.33,1,1],21,2.6)
 }
 actions();save()
}
function cook(i){
 if(screening||!afford(i)||!camps.some(c=>dist(c,P)<3.05))return;
 recipes[i].forEach((v,k)=>S.inventory[k]-=v);
 S.inventory[i+3]++;S.cooked++;earn(12,2);sfx('item');
 if(S.cooked===1){S.dish=i;if(runStory(1,'cook'))return}
 save();toast('Готово  ·  '+names[i+3]);openPanel('cook')
}
function eat(i){
 if(S.inventory[i]<=0||i===1||i===2)return;
 let v=[15,0,0,65,30,45][i];
 if(P.hp===maxHP()&&(i===0||i===3)){toast('Здоровье уже полное');return}
 S.inventory[i]--;P.hp=min(maxHP(),P.hp+v);
 if(i===4)P.buff=45;if(i===5)P.shield=55;
 sfx('item');flash(P.x,P.y,P.z,[.22,1,.651],12,1.8);
 toast(names[i]+'  ·  '+effects[i]);save();
 if(paused)openPanel('bag')
}
function travel(i,respawn=false){
 let a=i<0?home:altars[i];
 if(!respawn&&(inBoss||!S.visited.includes(i))){toast('Маяк недоступен');return}
 P.x=a.x+(i>=0?1.51:0);P.y=a.y;P.z=surface(P.x,P.y);
 queuedStrike=false;stagger=0;lastHit=-5;P.weft=0;P.hp=maxHP();P.energy=100;P.air=P.swing=P.rolling=P.vz=P.blink=P.skill=0;P.ifr=2;
 P.a=yaw=0;pitch=.21;S.checkpoint=i;inBoss=null;enRoute=null;
 for(let e of mobs)if(e.hp>0){if(e.echo){e.echo=false;e.hp=0;e.zones=[]}else resetEnemy(e)}
 closePanel();flash(P.x,P.y,P.z,[.31,1,1],43,4);save()
}
function update(dt){
 if(screening)return;
 // A brief shared hold on impact. The combat clock and the hero pause together.
 if(stagger>0){stagger=max(0,stagger-dt);return}
 S.elapsed+=dt;
 for(let p of plants)if(p.back>0)p.back-=dt;
 if(held.KeyQ)yaw+=dt*2.35*lookSensitivity;if(held.KeyE)yaw-=dt*2.35*lookSensitivity;
 stepPlayer(dt);if(screening)return;foes(dt);if(screening)return;actions();
 if(enRoute&&enRoute!==kuro&&enRoute!==charm&&dist(P,enRoute)<3){enRoute=null;toast('Ты у цели')}
 if(S.elapsed-saveAt>5.05)save();
 for(let e of fx)e.t+=dt;
 if(fx.length)fx=fx.filter(e=>e.t<e.life);
 shake=max(0,shake-.461*dt)
}
