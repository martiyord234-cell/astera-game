// Story playback has its own clock. Quests award items only in the live world.
// Neither revisiting a scene nor closing the game halfway through issues rewards.
let screening=null;
function historyBits(s){
 return (+!!s.met)|(s.cooked>0?2:0)|(s.kills>=3?4:0)|(s.boss[0]?24:0)|(s.boss[1]?96:0)|(s.done?128:0)|(s.kuro===3?256:0)
}
function knownScenes(){return (S.scenes||0)|historyBits(S)}
function memoryCount(){return chapters.filter((c,i)=>knownScenes()&(1<<i)).length}
function runStory(id,after='',replay=false){
 if(mode!=='play'||screening||P.hp<=0||!chapters[id])return false;
 const bit=1<<id;
 if(replay&&!(knownScenes()&bit))return false;
 if(!replay){
    if(S.scenes&bit)return false;
    S.scenes=(S.scenes||0)|bit;save()
 }
 clearInput();paused=true;dialog='';mode='story';lastT=0;
 screening={id,after,replay,t:0,freeze:false,next:0,line:null,draw:true};
 for(let k of ['hud','dialog','overlay','toast'])$(k).hidden=true;
 $('vignette').classList.remove('hit');
 $('movie').hidden=false;
 $('takeName').textContent=chapters[id].title;
 $('takeNum').textContent=id===8?'ИСТОРИЯ УГОЛЬКА':'ГЛАВА 0'+(id+1);
 $('subtitle').hidden=true;$('filmProgress').style.width='0%';
 $('holdScene').innerHTML=icon('pause');$('holdScene').setAttribute('aria-label','Пауза');
 $('resumeStory').hidden=true;
 return true
}
function holdStory(force){
 if(!screening)return;
 let st=screening,f=st.freeze=force??!st.freeze;
 $('holdScene').innerHTML=f?'▶':icon('pause');
 $('holdScene').setAttribute('aria-label',f?'Продолжить':'Пауза');
 $('resumeStory').hidden=!f;
 lastT=0;if(!f&&sound)unlock()
}
function finishStory(){
 if(!screening)return;
 let st=screening;
 screening=null;mode='play';paused=false;
 $('movie').hidden=true;$('overlay').hidden=$('hud').hidden=false;
 lastT=0;lastShadow=-10;clearInput();
 if(st.after){
    camera();scenery();hero();spirits();sealEffect();render();drawHUD();
    openPanel(st.after);
    if(st.replay)$('content').scrollTop=st.scroll||0
 }else{
    actions();
    let m=['Новое задание  ·  Тёплый очаг','','Три тени рассеяны','Кицура  ·  Приготовься к бою','Печать огня получена','Райкэн  ·  Приготовься к бою','Печать грома получена','','Уголёк нашёл свой бубенчик!  ·  48 XP и 45 монет'][st.id];
    if(m)toast(m)
 }
 if(!st.replay)save();
 if(sound&&score.paused&&!document.hidden)unlock()
}
function stepStory(dt){
 const st=screening;
 if(!st||document.hidden||st.freeze&&!st.draw)return;
 const book=chapters[st.id];
 if(!st.freeze)st.t+=clamp(dt,0,.15);
 if(st.t>=book.dur){finishStory();return}
 st.draw=false;
 while(st.next<book.cues.length&&st.t>=book.cues[st.next][0])sfx(book.cues[st.next++][1]);
 let line=lineFor(book,st.t);
 if(line!==st.line){
    st.line=line;$('subtitle').hidden=!line;
    if(line){
       $('who').textContent=line[2];$('words').textContent=line[3]
    }
 }
 $('filmProgress').style.width=(100*st.t/book.dur).toFixed(2)+'%';
 storyFrame(st.id,st.t)
}
function storyControls(){
 $('skipScene').onclick=finishStory;
 $('holdScene').onclick=()=>holdStory();
 $('resumeStory').onclick=()=>holdStory(false);
 addEventListener('resize',()=>{if(screening)screening.draw=true})
}
