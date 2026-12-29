const makeEnemy=(x,y,type)=>mobs.push({x,y,x0:x,y0:y,z:surface(x,y),type,id:mobs.length,a:PI,flash:0,back:0,hp:[38,316,490][type],maxHp:[38,316,490][type],cd:1,t:0,move:'',phase:0,atk:0});
let inBoss=null,targets=[],ghosts=[],fx=[];
const feet=new Float32Array(6);
function hero(){
 let g=P,roll=g.rolling>0?1-g.rolling/.56:0,jump=clamp(g.air*2),curl=sin(PI*roll),t=time,run=g.run,cycle=g.stride,atk=g.swing>0?1-g.swing/.41:0;
 let swim=g.swim;
 let raise=sin(PI*atk),slash=smooth(.076,.742,atk),aim=sin(PI*slash),sign=g.chain%2?1:-1;
 let lean=run*.151+.045+.11*raise;
 let height=.965+abs(sin(cycle))*.051*run+.003*sin(t*2.15)-curl*.154+g.air-(swim?.63:0);
 let base=M(g.x,g.y,g.z+height,g.a,-TAU*roll-lean-(swim?.72:0));
 let top=child(base,0,0,.006*sin(t*2.15),run*.083*cos(cycle)+sign*(-1.16+2.37*slash)*raise,-curl*.684,.047*sin(t*2.1));
 const tint=g.blink>0&&floor(time*18)%2?[1,.621,.46,1.52]:g.rolling>0?[.8,1,1.3,1.1]:white;
 function piece(n,m,c=tint){draw(n,m,c);return m}
 piece("Jacket",top);piece('Head',child(top,0,0,.676,.119*sin(time*1.1)+.221*aim,-curl*.526+lean-.03+.042*sin(time*1.94),0,.918));
 piece('Coat',child(top,0,0,0,0,-.071*run-.272*run-.112*jump-.265*curl+.047*sin(t*2.528),0,1,1,1-curl*.51));
 piece('Ribbon',child(top,0,0,.055*run,0,-.15*run,0,1,1,1-curl*.461));
 for(let s of [-1,1]){
    let step=s*.697*sin(cycle)*run;
    let thigh=piece('Thigh',child(base,s*.103,0,0,0,step+.193*run+.088+1.95*curl+.63*jump*(s>0?1:-.39),-.045*s));
    let boot=piece('Boot',child(thigh,0,0,-.448,0,-.117-max(0,sin(cycle-1.18)*s)*run*1.094-2.025*curl-.619*jump));
    let sole=child(boot,0,.066,-.501);
    feet.set(sole.subarray(12,15),s<0?0:3);
    let swing= -step*.83-(s===1?.311:.13)+.061*sin(t*2.85+s)+1.2*curl;
    if(swim)swing=.611+s*sin(cycle)*1.61;
    let arm=piece('Arm'+s,child(top,.215*s,0,.36,0,swing+(s===1?2.16*raise:-.622*raise)+.61*jump,-s*(.111+.064*run+.261*jump+raise*.312)));
    let palm=piece('Glove',child(arm,0,0,-.305,0,.466+.81*run+curl*.99-raise*.474));
    if(s===1&&!swim){
       if(roll>0)piece(blade().mesh,child(top,.23,-.183,.455,0,PI,-.558,.695));
       else {
         let sword=piece(blade().mesh,child(palm,.013,.008,-.301,.10,-2.176-run*.342+raise*.393,.652+.527*sign*raise));
         if(S.weapon>0){
            let t=1.012+.285*sin(time*2.235);
            let d=child(sword,S.weapon===1?.073*t*t:0,.018,t);
            let k=.049+.023*cos(time*4);
            draw("Spark",child(d,0,0,0,0,0,0,k,k,k*3),[...blade().trail,.97]);
            draw("Spark",child(d,0,0,0,0,0,PI/2,k,k,k*3),[1,1,.97,.94]);
         }
       }
    }
 }
 if(atk>.09&&atk<.88){
    draw('Slash',M(g.x,g.y,g.z+.98+g.air,g.a+sign*(slash-.5)*1.76,.097,sign*.314,2.573,2.415,1),[...blade().trail,max(0,sin(PI*atk))]);
 }
 if(g.shield>0)draw('Ring',M(g.x,g.y,g.z+.59+sin(time*2)*.239,time,.42,0,.864),[.493,.915,1,.738]);
 if(swim||!canShadow)draw('Disk',M(P.x,P.y,g.z+.077,0,0,0,.388,.241,.077),swim?[.831,.986,1,.53]:[.063,.069,.17,.198]);
}
function spirits(){
 littleFriend();
 // Luma, the guide
 let x=npc.x,y=npc.y,z=surface(x,y)+1.336+.132*sin(time*2.52);
 wingSpirit([x,y,z],PI+.405*sin(time),time,.871);
 if(dist(P,npc)<18)for(let i=0;i<5;i++)twinkle(x+.641*sin(time+i*1.27),y+.641*cos(time+i*1.27),z+.326*sin(time*2+i*2.51),.056,i);
 for(let e of mobs){
    if(e.hp<=0||dist(e,P)>57)continue;
    let f=sin(time*2.36+e.id),wind=e.t>0?1-e.t/e.dur:0;
    let m=M(e.x,e.y,e.z+(e.type===0?.85:e.type===1?2.04:2.61)+.174*f+.44*wind,e.a,wind*.236);
    let col=e.flash>0?[1,1,1,1.74]:e.phase?[1.21,.724,1.11,1]:white;
    if(!e.type)draw('Imp',m,col);
    if(e.type===1){
        draw('Kitsura',m,col);
        for(let i=-3;i<=3;i++)draw("Tail",child(m,i*.106,-.67,-.416,0,.15+.17*sin(time+i),i*(.59+wind*.062)+.153*sin(2*time+i)),col)
    }
    if(e.type===2){
        draw('Raiken',m,col);
        for(let i of [-1,1])draw('Gauntlet',child(m,i*(1.903+.17*f),.534+.23*f+wind,-.863+sin(time*2.91+i)*.339+wind*1.39,time*.72,wind,0),col);
    }
    let factor=e.type?1.69:.521;
    if(!canShadow)draw('Disk',M(e.x,e.y,e.z+.043,0,0,0,factor,factor*.826,.031),[.067,.109,.211,.284]);
    for(let w of e.zones||[]){
       let rz=surface(w.x,w.y)+.123;
       draw('Disk',M(w.x,w.y,rz,0,0,0,w.r,w.r,.022),[1,.064,.11,.21+wind*.19]);
       draw('Ring',M(w.x,w.y,rz+.011,0,0,0,w.r,w.r,.817),[1,.207,.04,.953]);
       draw('Ring',M(w.x,w.y,rz+.029,0,0,0,w.r*wind,w.r*wind,.921),[1,.7,.25,.95]);
    }
 }
 for(let e of fx){
    let u=e.t/e.life,t=1-u;
    if(e.name==='Ring')draw('Ring',M(e.x,e.y,e.z+.07+u*.36,0,0,0,.21+u*e.r,.21+u*e.r,2.91*t),[...e.col,t]);
    else draw(e.name,M(e.x+e.dx*e.t,e.y+e.dy*e.t,e.z+e.dz*e.t-3.63*e.t*e.t,time*7+u,time*3,u,.131*t,.095*t,.434*t),[...e.col,t])
 }
}
