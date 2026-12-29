// The same shot times and poses drive the real-time cutscenes and the editable Blender actions.
const chapters=[
 {title:'Два голоса',icon:'bird',place:'У красных ворот',dur:13.6,shots:[0,3.8,7.45,10.36],
  lines:[[.4,3.72,'Лума','Слышишь? Ветер есть, а колокол молчит.'],[3.98,7.38,'Лума','В ту ночь я спрятала его голос в двух печатях.'],[7.62,10.28,'Каэль','Ты сама это сделала? Зачем?'],[10.57,13.42,'Лума','Сначала согреемся у костра. Я всё расскажу.']],
  cues:[[.65,'wind'],[4.72,'item'],[5.5,'power'],[10.62,'wind']]},
 {title:'Искра в ладонях',icon:'pot',place:'У костра',dur:10.4,shots:[0,3.12,6.85],
  lines:[[.27,3.03,'Каэль','Осторожно, горячее!'],[3.25,6.72,'Лума','Я ударила в колокол, и из тумана выползли тени.'],[7.02,10.26,'Лума','Трое ещё у моста. Дальше я идти боюсь.']],cues:[[.34,'wind'],[2.26,'item'],[7.36,'warn']]},
 {title:'След на ветру',icon:'bird',place:'Мост Ханами',dur:8.6,shots:[0,2.77,5.51],
  lines:[[.24,2.64,'Каэль','Смотри, от теней остались искры.'],[2.93,5.4,'Лума','Они летят в рощу Кицуры!'],[5.7,8.48,'Лума','Я отдала ей печать огня.']],cues:[[.64,'wind'],[2.66,'level'],[5.63,'item']]},
 {title:'Семь огней',icon:'fire',place:'Лисья роща',dur:9.55,shots:[0,3.06,6.51],
  lines:[[.25,2.97,'Кицура','За печатью пришёл, мечник?'],[3.24,6.4,'Каэль','За голосом, которого боится моя подруга.'],[6.74,9.44,'Кицура','Тогда пройди сквозь мои семь огней!']],cues:[[.46,'wind'],[1.82,'warn'],[7.44,'power'],[8.75,'slam']]},
 {title:'Уголь на ладони',icon:'fire',place:'Лисья роща',dur:8.8,shots:[0,3.25,6.1],
  lines:[[.28,3.15,'Кицура','Тени явились раньше первого удара.'],[3.44,6.01,'Кицура','Колокол предупреждал об опасности.'],[6.18,8.62,'Каэль','Лума должна узнать правду.']],cues:[[.54,'wind'],[3.44,'item'],[6.77,'level']]},
 {title:'Вызов грома',icon:'magic',place:'Громовой перевал',dur:9.05,shots:[0,3.08,5.94],
  lines:[[.2,3.01,'Райкэн','Кто посмеет разбудить бурю?'],[3.23,5.82,'Лума','Я. На этот раз я не убегу.'],[6.13,8.94,'Райкэн','Тогда слушай, куда ударит гром!']],cues:[[.48,'warn'],[2.13,'slam'],[6.7,'power'],[7.87,'slam']]},
 {title:'После бури',icon:'magic',place:'Громовой перевал',dur:8.8,shots:[0,3.25,6.1],
  lines:[[.26,3.17,'Райкэн','Ты осталась, хотя было страшно.'],[3.46,6.02,'Райкэн','Печать грома снова твоя, Лума.'],[6.27,8.65,'Лума','Каэль, пойдём. Я готова.']],cues:[[.27,'wind'],[3.57,'power'],[6.67,'level']]},
 {title:'Песнь ветра',icon:'star',place:'Храм Ханами',dur:15.6,shots:[0,3.74,6.87,10.93],
  lines:[[.34,3.6,'Лума','А если я опять услышу тени?'],[3.91,6.76,'Каэль','Я тоже их услышу. Мы встретим их вместе.'],[7.2,9.4,'Лума','Тогда звони!'],[11.24,15.25,'Лума','Слышишь? Теперь весь остров поёт.']],cues:[[.53,'wind'],[4.11,'item'],[7.21,'power'],[9.57,'bell'],[11.93,'chime']]},
 {title:'Звон в траве',icon:'cat',place:'У кузницы',dur:9.7,shots:[0,3.1,6.42],
  lines:[[.26,3.01,'Каэль','Уголёк, я нашёл твой бубенчик!'],[3.35,6.27,'Уголёк','Мр-р-р…'],[6.57,9.51,'Каэль','Так вот кто будил кузнеца до рассвета.']],cues:[[1.65,'chime'],[3.24,'item'],[4.7,'chime'],[7.27,'chime']]}
];
const honey=[1,.72,.24],iceLight=[.26,.94,1],rose=[1,.36,.19],thunder=[.74,.53,1];
const lineFor=(chapter,t)=>chapter.lines.find(([a,b])=>t>=a&&t<b);
const shotFor=(chapter,t)=>chapter.shots.reduce((j,v,i)=>t>=v?i:j,0);
const placeAt=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z];
const vecMix=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
const pointOn=(m,...p)=>Array.from(child(m,...p).subarray(12,15));
let storyAnchor=null,storyClock=0,sceneCapture=null,shotFocus,shotEye,shotFov;
function placePart(id,n,m,color=white){
 if(sceneCapture)sceneCapture[id]=[n,...m,...color];
 draw(n,m,color);return m
}
function wingSpirit(p,a,t,sc=1,tilt=0,emote=0,spin=0){
 const body=M(...p,a,.085*sin(t*3.1)+tilt,.137*sin(t*2.7)+spin,sc);
 placePart('coatL','LumaCoat',body);
 const face=child(body,0,0,.013*cos(4.2*t)+.014*emote,.139*sin(t*2.38),-.074*cos(t*5.31)+emote*.11,.128*sin(t*2.44));
 placePart('faceL','LumaFace',face);
 for(let i of [-1,1])placePart('wing'+i,'Wing',child(body,.131*i,-.063,-.071,0,.59*cos(t*11.74),-.32*i*sin(t*10.22),i,1,1));
 placePart('crown','Corona',child(face,0,0,.52+.027*cos(3.13*t),t,0,.146));
}
function cueCamera(from,target,tanHalf,wide=1,tilt=0){
 const port=clamp((1.26-aspect)/.84);
 // In portrait, dolly back without widening the lens enough to warp the actors' features.
 let away=from.map((q,i)=>q-target[i]);
 let f=1+port*(wide-1)*.92;
 eye=target.map((q,i)=>q+away[i]*f);
 // A tablet can interpolate between paths on opposite sides of the hill.
 if(port>0)eye[2]=max(eye[2],surface(eye[0],eye[1])+.57);
 front=unit(target.map((q,i)=>q-eye[i]));
 right=unit(cross(front,[0,0,1]));up=cross(right,front);
 if(tilt){
    const R=right;right=R.map((v,i)=>v*cos(tilt)+up[i]*sin(tilt));up=cross(right,front)
 }
 fov=tanHalf*(1+.165*port);
 let w=front.map(x=>-x),v=[right[0],up[0],w[0],0,right[1],up[1],w[1],0,right[2],up[2],w[2],0,-dot(right,eye),-dot(up,eye),-dot(w,eye),1];
 vp=mul([1/(aspect*fov),0,0,0,0,1/fov,0,0,0,0,-1.00044,-1,0,0,-.13999,0],v);
 shotEye=eye;shotFocus=target;shotFov=fov;
}
function gleam(p,r,c,alpha=.64){
 if(r<.002||alpha<.004)return;
 let m=new Float32Array([right[0]*r,right[1]*r,right[2]*r,0,front[0],front[1],front[2],0,up[0]*r,up[1]*r,up[2]*r,0,...p,1]);
 draw('SoftGlow',m,[...c,alpha])
}
function flecks(p,r,c,t,n=23,sz=.075){
 for(let j=0;j<n;j++){
    const u=((j*.618033+t*.517)%1+1)%1;
    let a=j*2.42+t*2.1,d=r*(.22+.69*sin(PI*u))*(.82+.19*cos(j*2.2)),k=sz*sin(PI*u);
    draw('Spark',M(...placeAt(p,d*sin(a),d*cos(a),r*(2.45*u-.86)),a,0,.46*sin(2*a),k,k*.73,k*2.27),[...c,sin(u*PI)])
 }
}
function arcTrail(p,q,u,col,kind=1,amount=20){
 for(let j=0;j<amount;j++){
    let f=u-j*.019;
    if(f<0||f>1)continue;
    let pt=placeAt(vecMix(p,q,f),.19*sin(f*PI*2),0,kind*sin(PI*f)),k=(1-j/amount)*.13;
    draw('Spark',M(...pt,f*6,0,.73,k,k,k*1.41),[...col,1-j/amount]);
    if(j===0)gleam(pt,.48,col,.76)
 }
}
function burst(p,r,c,u){
 if(u<=0||u>=1)return;
 let k=r*(1-(1-u)**3);
 draw('Ring',M(...p,0,0,0,k,k,k),[...c,(1-u)**1.4]);
 for(let j=0;j<24;j++){
    let a=TAU*j/24,s=.12*(1-u),b=(j%3)*.14;
    draw('Spark',M(...placeAt(p,k*.92*cos(a),k*.92*sin(a),u*b*6),a,0,1.3,s,s,s*4),[...c,1-u])
 }
}
function showSeal(id,p,t,sc=1,theta=PI){
 if(sc<.006)return;
 let c=id?thunder:rose;
 placePart('seal'+id,id?'StormSeal':'EmberSeal',M(...p,theta+.37*sin(t*2.71),.17*sin(t*2),t*.96,sc));
 gleam(placeAt(p,0,-.103*sc,0),.48*sc,c,.72);
 flecks(p,.279*sc,c,t,15,.041*sc)
}
function actorKael(p,a,t,pose={}){
 const {turn=0,nod=0,lean=0,wave=0,cup=0,drawBlade=0,reach=0,run=0,step=t*7,bend=0,look=0,leanSide=0,speak=false,rest=false,bladeDown=0}=pose;
 const root=M(...placeAt(p,0,0,.965+.025*run*abs(sin(step))-.274*bend),a);
 const b=child(root,0,0,.009*sin(t*2.1),turn,-.034-lean-.344*bend,leanSide+.014*cos(2*t));
 placePart('kaelBase','Jacket',b);
 const h=child(b,0,0,.676,look+.036*sin(t*2.24),nod+lean*.52+.145*bend+.036*cos(2.42*t),.025*cos(1.93*t),.918);
 placePart('kaelFace','HeadStory',h);
 let shut=rest||((t+.57)%3.27<.124)||((t+.71)%7.22<.104);
 placePart('eyes','EyeOpen',child(h,0,0,0,0,0,0,shut?.0001:1));
 placePart('lashes','EyeRest',child(h,0,0,0,0,0,0,shut?1:.0001));
 let talk=speak?(.27+.67*abs(sin(14.5*t)*cos(3*t))):0;
 placePart('smile','Smile',child(h,0,.16,-.126,0,0,0,.98-.21*talk,1,.377+1.92*talk));
 placePart('kaelSkirt','Coat',child(b,0,0,0,0,-.216*run-.238*bend+.051*sin(3*t),0,1,1,1-.28*bend));
 placePart('kaelScarf','Ribbon',child(b,0,0,.02*run,.14*sin(2.48*t),-.21*run+.085*sin(t*3.97),.06*cos(t*4)));
 let hand=[];
 for(let s of [-1,1]){
    let stride=run*s*.467*sin(step);
    const leg=placePart('leg'+s,'Thigh',child(root,s*.103,0,0,0,.032+stride+.793*bend,-s*(.041+.102*bend)));
    let boot=placePart('boot'+s,'Boot',child(leg,0,0,-.448,0,-.07-.809*max(0,sin(step-.88)*s)*run-1.54*bend));
    feet.set(pointOn(boot,0,.066,-.49),s<0?0:3);
    let raised=s>0?drawBlade:wave;
    let adv=s>0?cup*.84+reach*.67:cup*.77+reach;
    let op=s>0?bladeDown:0;
    let upper=placePart('arm'+s,'Arm'+s,child(b,s*.215,0,.36,-s*.13*adv,-.182-stride*.714+raised*1.58+adv*.72+op*.19+.043*sin(t*3.26),-s*(.144+.411*raised+.046*adv+.273*op)));
    const glove=placePart('glove'+s,'Glove',child(upper,0,0,-.305,-s*.16*cup,.419+1.049*adv+.761*raised+.248*op,.51*s*cup));
    hand[s]=pointOn(glove,.014,0,-.311);
    if(s===1&&(drawBlade||bladeDown)){
       placePart('kaelSword',blade().mesh,child(glove,.012,.008,-.301,.1,-2.163+.353*drawBlade,.562-.564*drawBlade))
    }
 }
 if(!drawBlade&&!bladeDown)placePart('kaelSword',blade().mesh,child(b,.221,-.205,.371,0,PI,-.592,.788));
 return {hand:hand[-1],other:hand[1],face:pointOn(h,0,.151,-.049),chest:pointOn(b,0,.155,.224)}
}
function cueBoss(i,p,t,f,sc,lean,wind){
 let center=M(...p,PI+.147*sin(t*1.83),lean,wind*.052*sin(t*3.7),sc);
 const color=f>0?[1,1,1,1+f]:white;
 placePart('warden',i?'Raiken':'Kitsura',center,color);
 if(!i){
    for(let j=-3;j<=3;j++)placePart('plume'+j,'Tail',child(center,j*.106,-.67,-.416,0,.151+.185*sin(time*1.21+j),j*(.192+.413*wind)+.131*sin(t*2.3+j)),color)
 }else{
    for(let j of [-1,1])placePart('gauntlet'+j,'Gauntlet',child(center,j*(1.843+.318*sin(t*2.52)),.531+.317*wind,-1.016+.246*cos(2.76*t+j)+wind*1.468,time*.622,wind*.362,j*.24*wind),color)
 }
}
function lightning(p,q,t,color){
 let last=p;
 for(let j=1;j<=9;j++){
    let u=j/9,k=sin(u*PI)*.404;
    let v=placeAt(vecMix(p,q,u),sin(j*3.89+floor(t*19))*k,sin(j*2.16+t)*k,0);
    let dir=v.map((a,i)=>a-last[i]),len=hypot(...dir),d=unit(dir),a=unit(cross(d,[0,1,0])),b=cross(d,a),mid=vecMix(last,v,.5);
    for(let [w,c] of [[.11,[...color,.74]],[.035,[1,1,1,.98]]]){
       draw('Spark',new Float32Array([...a.map(n=>n*w),0,...b.map(n=>n*w),0,...d.map(n=>n*1.31*len),0,...mid,1]),c)
    }
    gleam(v,.41,color,.56);last=v
 }
}
const sceneBases=[[1,-39.2],[-3.2,-29.6],[0,9.34],[-59,24],[-59,24],[58,43],[58,43],[4,19.2],[2.762,-23.78]];
function stage(id,t,extras={}){
 const book=chapters[id],shot=shotFor(book,t),line=lineFor(book,t),a=book.shots[shot],b=book.shots[shot+1]||book.dur;
 const local=(t-a)/(b-a),pan=local*.48+smooth(0,1,local)*.52,wide=clamp((1.12-aspect)/.67);
 const base=sceneBases[id].slice();base.push(surface(...base));
 const pt=(...v)=>placeAt(base,...v);
 const on=(x,y)=>[x+base[0],y+base[1],surface(base[0]+x,base[1]+y)];
 // Narrow views have their own camera paths. Widening the lens here keeps the
 // camera on the path (clear of the hill, bridge rail and gate lanterns).
 const cam=(e1,e2,c1,c2,s,w=1.58,roll=0)=>{
    let e=vecMix(e1,e2,pan),c=vecMix(c1,c2,pan);
    const reframe=(eyeA,eyeB,lookA,lookB,angle)=>{
       e=vecMix(e,vecMix(eyeA,eyeB,pan),wide);
       c=vecMix(c,vecMix(lookA,lookB,pan),wide);
       s=mix(s,angle,wide);w=mix(w,1,wide)
    };
    if(wide>0){
       if(id===0&&shot===0)reframe([-.47,-4.86,2.62],[-.04,-4.08,2.059],[.076,0,1.21],[-.054,0,1.18],.59);
       if(id===0&&shot===3)reframe([.36,-4.066,2.08],[1.14,-4.61,2.54],[-.02,.04,1.18],[.16,.52,1.27],.612);
       if(id===1&&shot===0)reframe([.939,-3.591,2.633],[.772,-3.24,2.345],[.37,0,1.097],[.368,.04,1.21],.61);
       if(id===1&&shot===1)reframe([.329,-3.81,1.896],[.449,-3.321,1.534],[.34,.04,1.196],[.379,.07,1.384],.621);
       if(id===2&&shot===0)reframe([.89,-4.752,2.339],[.046,-3.973,1.897],[.114,.012,1.25],[.016,.031,1.318],.631);
       if(id===2&&shot===2)reframe([1.13,-4.212,1.892],[1.47,-5.385,3.126],[-.056,.447,1.191],[-.961,.86,1.61],.575);
       if((id===3||id===5)&&shot===2)reframe([1.49,-4.86,2.86],[-.338,-4.83,2.529],c1,c2,.702);
       if((id===4||id===6)&&shot===0)reframe([1.32,-3.19,2.036],[-.192,-3.041,2.321],c1,c2,.826);
       if((id===4||id===6)&&shot===1)reframe([5.42,-.942,2.636],[4.71,-.464,2.359],[.281,-1.7,1.581],[.18,-2.842,1.47],.76);
       if((id===4||id===6)&&shot===2)reframe([.057,-.016,1.896],[.163,-.293,1.649],[.06,-3.59,1.377],[.04,-3.53,1.387],.633);
       if(id===7&&shot===3)reframe([.667,-6.49,1.744],[-1.88,-8.367,4.14],[.001,.03,1.527],[.03,.102,2.17],.61);
    }
    cueCamera(pt(...e),pt(...c),s,w,roll)
 };
 const progress=(a,b)=>smooth(a,b,t),talk=line?.[2]==='Каэль',lTalk=line?.[2]==='Лума'?1:0;
 const arc=(f,g,r,v)=>f+(g-f)*smooth(0,r,v);
 storyClock=t;storyAnchor={x:base[0],y:base[1],z:base[2]};
 blocked.clear();feet.fill(-130);
 if(id===0){
    const jump=sin(PI*progress(.12,1.71)),invite=progress(7.43,8.35)-progress(9.86,10.92);
    let hp=on(-.715,.197),lp=pt(.884-.313*progress(0,2.1),-.021,1.514+.119*sin(3*t)+.467*jump);
    if(shot===0)cam([-.96,-5,2.23],[.165,-3.04,1.672],[.04,0,1.21],[.051,0,1.282],.361,2.08);
    if(shot===1)cam([-.723,-2.323,1.45],[.074,-1.693,1.738],[.501,0,1.572],[.563,.01,1.538],.356,1.79,-.025);
    if(shot===2)cam([.369,-1.079,1.728],[.161,-.864,1.807],[-.673,.129,1.513],[-.678,.12,1.576],.276,1.18);
    if(shot===3)cam([.628,-3.064,1.473],[1.68,-4.271,1.961],[0,.03,1.2],[-.08,.14,1.238],.349,2.04);
    let hero=actorKael(hp,-2.173,t,{turn:.113*invite,look:.473+.138*sin(t*1.72),lean:.071*invite,nod:-.084+.125*jump-.084*sin(t*6)*invite,wave:invite*.657,speak:talk});
    const leaving=progress(11.42,13.7);
    lp=placeAt(lp,leaving*.245,leaving*1.723,leaving*.282);
    wingSpirit(lp,2.441-leaving*2.35,t,.782,.115*jump,lTalk,.13*sin(3*t));
    const appear=progress(4,4.92)-progress(6.68,7.44);
    if(appear>.01)for(let j of [0,1]){
       let pos=placeAt(lp,(j-.5)*.924*appear,-.128,.065+.066*cos(3*t+j*PI));
       showSeal(j,pos,t,.579*appear)
    }
    gleam(lp,.583,iceLight,.189);flecks(lp,.422,iceLight,t,15,.054);
    if(t>10.23)arcTrail(lp,pt(1,2.513,1.841),(t-10.23)*.394,iceLight,.26)
 }
 if(id===1){
    const recipe=extras.dish??S.dish??0;
    let hp=on(1.047,.203),lp=pt(-.283,-.324,1.624+.087*sin(t*3));
    const rise=progress(1.22,2.81),taste=progress(3.35,4.46)-progress(4.96,5.79);
    if(shot===0)cam([.96,-2.612,2.384],[.831,-2.326,1.887],[.136,-.092,1.216],[.426,.018,1.339],.357,1.31);
    if(shot===1)cam([.06,-2.95,1.665],[.25,-2.51,1.36],[.328,-.16,1.272],[.415,.01,1.312],.367,1.966);
    if(shot===2)cam([.927,-1.923,1.638],[.374,-1.914,1.688],[-.249,-.32,1.631],[-.3,-.294,1.643],.336,1.32);
    let kael=actorKael(hp,2.268,t,{cup:1,lean:.17-.089*rise,nod:-.19+.166*progress(3.61,6.42),turn:.041*sin(t*1.45),look:.253*progress(4.96,6.4),speak:talk});
    let target=vecMix(kael.hand,kael.other,.5);
    let bowl=vecMix(pt(.097,-.162,1.059),placeAt(target,0,0,.066),rise);
    bowl=placeAt(bowl,0,-.114*sin(PI*rise),.129*sin(PI*rise)+.037*taste);
    const dish=M(...bowl,-.2*t,.07*sin(PI*rise),-.1*sin(PI*rise),1.06);
    placePart('bowl','LacquerBowl',dish);placePart('meal','Meal'+recipe,dish);
    for(let i=0;i<9;i++){
       let s=(t*.68+i/9)%1;
       gleam(placeAt(bowl,.064*cos(i+6*s),.052*sin(i),.05+.323*s),.061+.106*s,[1,.907,.764],.38*sin(s*PI))
    }
    wingSpirit(lp,3.966-.679*progress(6.62,7.64),t,.666,-.173*progress(3.41,6.76)+.032*sin(t*4),lTalk,.095*sin(t*3.1));
    gleam(pt(0,-.358,.403),1.213,[1,.364,.07],.471+.069*sin(7*t));flecks(pt(0,-.421,.493),.514,honey,t,21,.045)
 }
 if(id===2){
    let hp=on(-.491,-.073),gather=progress(.05,2.93),lp=pt(.751-.23*gather,-.294+1.23*progress(3.21,6.28),1.831+.101*sin(t*3.13));
    if(shot===0)cam([2.31,-4.735,1.08],[1.36,-4.266,1.417],[.095,.481,1.046],[.211,.573,1.223],.356,1.85);
    if(shot===1)cam([1.656,-2.186,1.532],[1.302,-1.47,1.812],[.574,.178,1.637],[.497,.67,1.706],.376,1.57);
    if(shot===2)cam([1.329,-3.619,1.681],[2.672,-4.323,3.093],[-.276,.371,1.217],[-1.115,1.226,1.814],.441,1.71);
    actorKael(hp,-.414+1.177*progress(3.1,6.55),t,{wave:.49*gather,turn:-.277+.504*progress(4,6),look:-.48+.743*progress(2.92,4.12),nod:.116*gather,bladeDown:1,speak:talk});
    wingSpirit(lp,2.256-1.6*progress(4,5.9),t,.681,.095*gather,lTalk);
    for(let i=0;i<3;i++){
       let start=pt((i-1)*1.32,.944+i*.477,.239+.099*i),end=pt(.424,.064+i*.246,1.231+i*.17),k=progress(.23+i*.18,2.43+i*.31);
       let p=vecMix(start,end,k);p[2]+=sin(PI*k)*.547;
       let dash=progress(4.38+i*.39,7.42+i*.53);
       let dest=pt(-7.036,4.18+i*.9,4.313+i*.632);
       let spark=vecMix(p,dest,dash);spark[2]+=.876*sin(PI*dash);
       gleam(spark,.47,honey,.88);
       draw('Spark',M(...spark,t,0,0,.177,.177,.39),[1,.887,.565,1]);
       if(i===1)placePart('core','Sphere',M(...spark,0,0,0,.078),[1,.716,.23,1]);
       flecks(spark,.197,honey,t,11,.051);
       if(dash>0)arcTrail(p,dest,dash,honey,.876)
    }
 }
 if(id===3||id===5){
    const i=id===3?0:1,c=i?thunder:rose;
    let hp=on(-.802,-5.66),y=progress(.03,2.448),u=progress(5.96,7.82),elev=i?2.447:2.156;
    let p=pt(.089*sin(2*t),0,elev-1.297*(1-y)+.157*sin(2.9*t)+.236*u);
    let lp=pt(.532,-5.431,1.434+.131*cos(t*3.3)+.511*progress(3.13,4.61));
    if(shot===0)cam([.11,-9.873,4.316],[1.982,-8.367,1.591],[-.032,-1.962,1.35],[.04,-.936,elev-.216],.442,1.803,.07*(1-pan));
    if(shot===1&&i===0)cam([.497,-4.04,1.472],[-.887,-4.362,1.76],[-.723,-5.62,1.445],[-.852,-5.62,1.55],.302,1.316);
    if(shot===1&&i===1)cam([-.737,-3.11,1.676],[.833,-3.71,1.754],[.387,-5.451,1.525],[.514,-5.461,1.829],.366,1.45);
    if(shot===2)cam([2.376,-5.173,2.563],[-.896,-4.233,2.367],[0,.06,elev+.301],[0,.213,elev+.142],.429,1.722,-.058*pan);
    actorKael(hp,-.264,t,{wave:i?0:.274,look:-.172,turn:.169*sin(1.8*t),nod:.097+.126*y,drawBlade:.013+.926*progress(3.76,5.79),speak:talk});
    if(i)wingSpirit(lp,-.067,t,.736,.161,lTalk);
    cueBoss(i,p,t,.217*(1-y),.571+.429*y,-.382*(1-y)-.213*u,.224+.584*y+.326*u);
    flecks(p,1.741,c,t,36,.117);burst(pt(0,0,.082),4.21,c,(t-1.89)*.81);
    if(!i)for(let j=0;j<7;j++){
       const a=j*PI/6+.457*cos(t*1.06)*(1-u),s=.081+.237*y;
       let pos=placeAt(p,(1.922+.297*sin(t*1.83))*cos(a),-.936,.118+1.61*sin(a)+.21*cos(2*t+j));
       placePart('ember'+j,'Fire',M(...pos,t*2+j,0,0,s*.733,s*.733,s*(1+.322*cos(t*5+j))),[1,.861,.64,.985]);
       gleam(pos,.589,rose,.78)
    }
    if(i)for(let j of [-1,1]){
       const z=4.37+.58*sin(t*2.91);
       const q=placeAt(p,j*1.797,-.629,-.836+1.21*u);
       if((t>1.352&&t<2.71)||(t>6.48&&t<8.93))lightning(placeAt(q,j*.687,.72,z),q,t+(j+1)*.35,c);
       gleam(q,.815,c,.72);flecks(q,.34,iceLight,t,12,.061)
    }
 }
 if(id===4||id===6){
    let i=id===6?1:0,c=i?thunder:rose;
    const surrender=progress(.19,2.41),transfer=progress(3.47,6.52),shrink=progress(2.66,4.22),hold=progress(5.27,6.73);
    let p=pt(.26,-.127,(i?2.692:2.164)-surrender*.43+.091*sin(2*t)+shrink*.25);
    let hp=on(-.586,-3.53),lp=pt(.691,-3.828,1.468+.058*sin(t*3));
    if(shot===0)cam([1.592,-4.704,2.283],[-.34,-3.061,1.827],[.236,-.14,i?2.8:2.029],[.251,-.152,i?2.32:1.482],.432,1.584);
    if(shot===1)cam([3.621,-2.241,1.158],[2.061,-1.061,2.123],[.07,-1.542,1.503],[-.076,-3.05,1.428],.422,1.735);
    if(shot===2)cam([.33,-1.403,1.86],[-.065,-1.708,1.565],[-.054,-3.482,1.375],[-.04,-3.499,1.413],.359,1.941);
    const kael=actorKael(hp,-.18,t,{reach:.902*progress(3.81,5.73),look:-.246*hold,nod:.18-.34*hold+.046*sin(t*5),rest:t>6.41&&t<6.71,speak:talk});
    wingSpirit(lp,-.01-.813*hold,t,.682,.078*sin(4*t),lTalk);
    cueBoss(i,p,t,.79*shrink,max(.0001,1-shrink),-.573*surrender,1-.543*surrender);
    let start=placeAt(p,0,-.464,.066),end=placeAt(kael.hand,.04,.011,.233+.036*sin(4*t));if(i)end=placeAt(lp,-.327,.037,-.193);
    let sealPos=vecMix(start,end,transfer);sealPos[2]+=.667*sin(PI*transfer);
    showSeal(i,sealPos,t,.001+progress(2.71,3.52)*(1-.452*transfer),PI+PI*transfer);
    flecks(p,1.352,c,t,34,.111*(1-.88*transfer));arcTrail(start,end,(t-3.52)/3.03,c,.667,26);
    burst(placeAt(p,0,0,-.24),2.012,c,(t-3.33)/1.01)
 }
 if(id===7){
    const hp=on(-.972,-1.246),lift=progress(5.841,8.237),ring=progress(8.66,9.641);
    const lp=pt(.843-.16*lift,-1.272+.436*lift,1.457+.146*cos(t*2.39)+lift*.343);
    if(shot===0)cam([-1.344,-3.702,1.884],[.475,-2.844,1.523],[.568,-1.24,1.352],[.869,-1.29,1.317],.348,1.311);
    if(shot===1)cam([.264,-2.766,1.653],[-.786,-2.511,1.669],[-.948,-1.256,1.471],[-.972,-1.265,1.487],.317,1.3);
    if(shot===2)cam([-1.726,-5.647,1.473],[1.098,-4.546,2.397],[-.14,-.27,1.463],[0,-.031,1.437],.399,1.648,-.024);
    if(shot===3)cam([1.073,-5.631,1.186],[-3.632,-10.511,4.642],[.04,.132,1.631],[.011,1.713,2.273],.416,1.635);
    let kael=actorKael(hp,-1.901+1.571*lift,t,{turn:.209*sin(t*1.04),reach:.239+.599*lift,look:.216+.21*sin(t*1.4),nod:.039+.235*ring-.112*sin(t*5)*talk,rest:t>6.05&&t<6.36,speak:talk});
    wingSpirit(lp,2.139-1.491*lift,t,.741,-.137*lift+.103*ring,lTalk);
    for(let j=0;j<2;j++){
       const f=progress(6.73+j*.287,9.45),step=sin(f*PI),pos=vecMix(j?placeAt(lp,-.263,-.078,-.382):placeAt(kael.hand,.041,-.021,.17),pt(0,-.51,1.502),f);
       pos[0]+=(j?1:-1)*step*.429;pos[2]+=step*.841;
       showSeal(j,pos,t,.574*(1-progress(9.037,9.557)))
    }
    let waveT=max(0,t-8.843),strike=.249*sin(waveT*4.43)*Math.exp(-.32*waveT),follow=-.494*sin(waveT*4.43-.78)*Math.exp(-.36*waveT)*ring;
    const root=M(...base);placePart('temple','BellFrame',root);
    const bronze=child(child(root,0,0,2.843,0,.29*strike,strike),0,0,-2.843);
    placePart('bodyBell','Bronze',bronze);placePart('tongue','Clapper',child(child(bronze,0,0,1.28,0,0,follow),0,0,-1.28));
    let shine=pt(0,-.664,1.421);
    gleam(shine,1.382,honey,.793*ring);
    if(t>9.37){
       flecks(shine,1.94,honey,t,78,.092);burst(pt(0,0,.256),8.59,honey,(t-9.49)*.443);
       for(let j=0;j<4;j++){
          let f=clamp((t-9.409-j*.509)/3.12);
          if(f<=0||f>=1)continue;
          draw('Ring',M(...pt(0,0,.264+f*2.8),0,.049*cos(t+j),.065,7.2*f,7.2*f,.881),[1,.81,.39,.933*(1-f)])
       }
       for(let j=0;j<92;j++){
          let u=(t-9.38)*.17,ang=2.396*j+u*5.829,r=(.56+(j%17)*.343),h=((u+(j%29)/29)%1)*5.986;
          draw('Petal',M(...pt(r*cos(ang),r*sin(ang),h),ang,ang*2.163,ang*3.51,.114+j%6*.023),[1,1,.969,.855])
       }
    }
 }
 if(id===8){
    const hp=on(-.968,-.081),crouch=progress(.331,2.012)-.237*progress(6.67,8.771),chase=progress(1.689,3.641);
    let bob=sin(PI*progress(3.69,4.452))*.296+sin(PI*progress(5.025,5.513))*.158;
    if(shot===0)cam([-2.131,-2.994,1.464],[-.406,-2.244,.961],[-.487,-.087,.705],[-.363,-.074,.669],.409,1.676);
    if(shot===1)cam([-.623,-1.162,.527],[-.466,-1.187,.665],[-.014,-.027,.417],[.034,.016,.401],.354,1.144);
    if(shot===2)cam([-.514,-2.485,1.025],[-1.584,-3.526,1.491],[-.445,-.097,.558],[-.41,-.034,.767],.393,1.543);
    let kael=actorKael(hp,-1.913,t,{bend:crouch,lean:.183*crouch,reach:.934*crouch,look:.108+.119*cos(3.2*t),nod:-.578+.298*crouch+.194*bob,rest:t>7.448&&t<8.286,speak:talk});
    const b=M(...pt(0,0,bob),2.452-.254*sin(2.5*t),.091*bob,.048*sin(3*t),1.16);
    placePart('cat','Kuro',b);
    placePart('ears','KuroHead',child(b,0,.052,.439+.011*sin(3.74*t),-.377+.447*chase,.189*sin(3.7*t)+.267-.237*chase,.156*sin(2.78*t)));
    placePart('tail','KuroTail',child(b,-.091,-.087,.11,.63*sin(3*t),-.062,.102*sin(2.18*t)));
    const from=placeAt(kael.hand,.03,0,-.07),to=pointOn(b,0,.194,.263);
    let pos=vecMix(from,to,chase);pos[2]+=.253*sin(PI*chase);
    placePart('jingle','LuckyCharm',M(...pos,PI+.297*cos(3*t),0,.227*sin(t*4),.793-.32*chase));
    gleam(pos,.241,honey,.398);if(t>3.218)flecks(pos,.366,honey,t,14,.034)
 }
}
function storyFrame(id,t,extras={},onlyActors=false){
 const normalTime=time;
 time=3.076+t;
 try{
    stage(id,t,extras);
    if(!onlyActors){
       scenery(storyAnchor,id);
       render()
    }
 }finally{storyAnchor=null;time=normalTime}
}
