const makeEnemy=(x,y,type)=>mobs.push({x,y,x0:x,y0:y,z:surface(x,y),type,id:mobs.length,a:PI,flash:0,back:0,hp:[38,316,490][type],maxHp:[38,316,490][type],cd:1,t:0,move:'',phase:0,atk:0});
let inBoss=null,targets=[],ghosts=[],fx=[];
const feet=new Float32Array(6);
// Key positions are expressed in the facing frame. One normalized clock drives
// shoulder, elbow, blade, contact and the material left behind by the edge.
const cuts=[
 {duration:.405,hit:.423,from:1.814,to:-2.16,low:.59,high:-.51,twist:-.78,finish:1.04,edge:-.13,reach:.114},
 {duration:.414,hit:.435,from:-2.147,to:1.803,low:-.679,high:.703,twist:.88,finish:-.96,edge:.46,reach:.094},
 {duration:.558,hit:.502,from:.311,to:-.619,low:1.81,high:-.51,twist:-.521,finish:.545,edge:1.409,reach:.209}
];
const plus3=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f];
const minus3=(a,b)=>plus3(a,b,-1);
const blend3=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)];
const vecOf=(m,i)=>[m[i],m[i+1],m[i+2]];
const baseOf=m=>vecOf(m,12);
function basisAt(p,x,y,z){return new Float32Array([...x,0,...y,0,...z,0,...p,1])}
function boneAt(p,d,rightAxis){
 const z=d.map(x=>-x),v=cross(z,rightAxis);
 const y=unit(dot(v,v)<.00001?cross(z,[0,1,0]):v);
 return basisAt(p,cross(y,z),y,z)
}
function cutPose(i,u,linked=false,follow=false){
 const a=cuts[i],heavy=i===2;
 // Held attacks move directly from the finishing guard into the next wind-up.
 // Solo attacks lower the point to the side before entering the idle stance.
 const wind=linked?1:smooth(0,a.hit-.159,u),back=follow?0:smooth(heavy?.74:.678,1,u);
 const connect=linked?1-smooth(0,a.hit-.185,u):0;
 const prev=cuts[(i+2)%3];
 const swing=smooth(a.hit-.204,a.hit+.204,u),s=wind*(1-back);
 const twist=mix(mix(a.twist,a.finish,swing),prev.finish,connect)*s;
 const drive=smooth(a.hit-.14,a.hit+.051,u)*(1-smooth(heavy?.68:.619,.98,u));
 const reach=drive*a.reach;
 return {s,twist,swing,drive,reach,
   az:mix(mix(a.from,a.to,swing),prev.to,connect),
   el:mix(mix(a.low,a.high,heavy?1-(1-swing)**2.12:swing),prev.high,connect),
   guard:connect,prev,lower:sin(PI*clamp(back))*(i===0?.169:.048),
   lean:(heavy?.31:.18)*drive-.088*s*(1-swing)*(1-connect),edge:mix(a.edge,prev.edge,connect)*s,heavy}
}
// Bend the elbow in a stable pole plane. Both segments stay the same length
// throughout the blend to the locomotion pose and through each contact frame.
function rightArm(top,pose,g,step,curl,jump,t){
 const run=g.run,s=pose.s,swim=g.swim;
 const angle=swim?.611+sin(g.stride)*1.61:-step*.83-.311+.061*sin(t*2.85+1)+1.2*curl+.61*jump;
 const restArm=child(top,.215,0,.36,0,angle,-(.111+.064*run+.261*jump));
 const restWrist=child(restArm,0,0,-.305,0,.466+.81*run+curl*.99);
 const origin=baseOf(restArm),rest=baseOf(child(restWrist,0,0,-.301));
 const q=pose.swing,heavy=pose.heavy;
 const handAz=mix(heavy?.516-.94*q:pose.az*.637+.067,pose.prev.to*.637+.067,pose.guard);
 const handEl=mix(heavy?mix(1.12,-.56,1-(1-q)**1.73):mix(pose.el*.893,-.31,.255)+.093*sin(PI*q),
                   mix(pose.prev.high*.893,-.31,.255),pose.guard);
 const length=mix(heavy?.492:.516,.516,pose.guard)+.084*sin(PI*q);
 const direction=[sin(handAz)*cos(handEl),cos(handAz)*cos(handEl),sin(handEl)];
 let dist=blend3(minus3(rest,origin),direction.map(v=>v*length),s);
 // Keep the crossing wrist on the front of the chest.
 dist[1]+=.145*s*(1-s);
 const axis=unit(dist),r=clamp(hypot(...dist),.155,.6046);
 const hand=plus3(origin,axis,r);
 const a=.305,b=.301,h=(a*a-b*b+r*r)/(2*r),w=sqrt(max(0,a*a-h*h));
 const restPole=minus3(baseOf(restWrist),origin);
 let pole=blend3(unit(restPole),[.66,-.16,-.817+.784*(heavy?(1-q)*(1-pose.guard):0)],s);
 let out=plus3(pole,axis,-dot(pole,axis));
 if(dot(out,out)<.000001)out=cross(axis,[0,0,1]);
 const elbow=plus3(plus3(origin,axis,h),unit(out),w);
 const rightAxis=unit(blend3(vecOf(restArm,0),[.88,-.414*sin(handAz),.16],s));
 const arm=s===0?restArm:boneAt(origin,unit(minus3(elbow,origin)),rightAxis);
 const palm=s===0?restWrist:boneAt(elbow,unit(minus3(hand,elbow)),rightAxis);
 // The hand is in the middle of the hilt. The blade points along local +Z.
 const az=mix(.81+.164*run,pose.az,s),el=mix(-.349+.12*run+.075*step+.093*jump,pose.el,s)-pose.lower;
 const pivot=M(...hand,-az,el-PI/2);
 const sword=child(pivot,0,0,.128,mix(.22,pose.edge,s));
 return {arm,palm,sword}
}
function battlingRig(g,u,t){
 const roll=g.rolling>0?1-g.rolling/.56:0,jump=clamp(g.air*2),curl=sin(PI*roll);
 const pose=cutPose(g.chain,u,g.swing>0&&g.linked,g.swing>0&&g.follow),run=g.run,cycle=g.stride;
 const lean=run*.151+.045+pose.lean;
 const height=.965+abs(sin(cycle))*.051*run+.003*sin(t*2.15)-curl*.154+g.air-(g.swim?.63:0)-pose.drive*(pose.heavy?.119:.044);
 const facing=M(g.x,g.y,g.z+height,g.a);
 const base=M(.05*pose.twist,pose.reach,0,.216*pose.twist,-TAU*roll-lean-(g.swim?.72:0));
 const top=child(base,0,0,.006*sin(t*2.15),run*.083*cos(cycle)+pose.twist*.784,-curl*.684,.036*sin(t*2.1)-pose.twist*.104);
 const right=rightArm(top,pose,g,.697*sin(cycle)*run,curl,jump,t);
 return {roll,curl,jump,lean,pose,base:mul(facing,base),top:mul(facing,top),
    arm:mul(facing,right.arm),palm:mul(facing,right.palm),sword:mul(facing,right.sword)}
}
function edgeAt(sword,amount){
 const k=S.weapon===1?.2*amount**3:0;
 const z=[1.231,1.354,1.317,1.426][S.weapon]*amount;
 return plus3(plus3(baseOf(sword),vecOf(sword,8),z),vecOf(sword,0),k)
}
// The triangles are instances of a single Blender mesh. Sampling analytically
// makes the swept arc continuous even at a low frame rate.
function veil(a,b,c,shade){
 const x=minus3(b,a),y=minus3(c,a),n=cross(x,y);
 if(dot(n,n)>1e-12)draw('Wake',basisAt(a,x,y,n),shade)
}
function swordTrail(g,rig,u){
 const spec=cuts[g.chain],low=spec.hit-.171,high=spec.hit+.314;
 if(u<=low||u>=high)return;
 const count=quality===0?9:16;
 const c=blade().trail,bright=blend3(c,[1,1,1],.76);
 const alpha=smooth(low,low+.087,u)*(1-smooth(spec.hit+.155,high,u));
 let outer=edgeAt(rig.sword,1),rim=edgeAt(rig.sword,.962),heart=edgeAt(rig.sword,.792),inner=edgeAt(rig.sword,.32);
 for(let i=1;i<=count;i++){
    const f=i/count,h=mix(u,max(low,u-.242),f);
    const sword=battlingRig(g,h,time-(u-h)*spec.duration).sword;
    let rim2=edgeAt(sword,.962+.038*f),outer2=edgeAt(sword,1),heart2=edgeAt(sword,.792+.186*f),inner2=edgeAt(sword,.32+.61*f);
    const a=alpha*(1-f*.986)**.74;
    function strip(o,p,q,r,col,v){
       const shade=[...col,a*v];veil(o,p,q,shade);veil(q,p,r,shade)
    }
    strip(outer,rim,outer2,rim2,bright,.989);strip(rim,heart,rim2,heart2,c,.695);strip(heart,inner,heart2,inner2,c,.194);
    if(i===2||i===6||i===9){
       const p=edgeAt(sword,1.038);
       draw('Spark',M(...p,0,0,.48+f,0.023,0.031,.109*a),[...bright,a])
    }
    outer=outer2;rim=rim2;heart=heart2;inner=inner2
 }
}
// Two linked streamers. The knot stays on the collar. Each successive section
// samples the wind slightly later and inherits a greater share of the motion.
function silk(top,t,run=0,curl=0,breeze=0,vel=0,attackId=-1,phase=0,paint=white,capture=false){
 for(let side of [0,1]){
    let point=[-.143+.045*side,-.151,.438-.029*side];
    let len=(side?.104:.128)*(1-.342*curl),width=side?.065:.096;
    for(let i=0;i<9;i++){
       let v=(i+.5)/9,late=t-v*(.284+.032*side),p=late*(3.74+1.24*run)+side*.884;
       let swish=0;
       if(attackId>=0){
          let prev=cutPose(attackId,clamp(phase-.317*v),P.linked,P.follow).twist;
          swish=prev-cutPose(attackId,phase,P.linked,P.follow).twist
       }
       let a=(side?-.086:-.586)+(.19+.249*v)*sin(p)+.154*sin(2.42*p)+v*(swish*.782-breeze*.921);
       let b=(side?.855:.494)-run*(side?.573:.407)+.208*sin(p*1.867+.34)+.134*cos(1.11*p+side)+.285*v*vel;
       a=clamp(a,-1.42,1.35);
       if(curl>0)b-=curl*.845;
       const roll=(side?-.425:.328)+.766*sin(p*.946)+.287*cos(2.67*p);
       let m=M(...point,a,b,roll,width*(1-.133*v),len,.094);
       let world=mul(top,m),name=i===8?'SilkEnd':'SilkLink';
       if(capture)placePart('silk'+side+'_'+i,name,world,paint);
       else draw(name,world,paint);
       point=plus3(point,vecOf(m,4),-1)
    }
 }
}
function hero(){
 let g=P,t=time,run=g.run,cycle=g.stride,swim=g.swim;
 let atk=g.swing>0?clamp(1-g.swing/cuts[g.chain].duration):0;
 let rig=battlingRig(g,atk,t),{roll,curl,jump,lean,pose,base,top}=rig;
 const tint=g.blink>0&&floor(time*18)%2?[1,.621,.46,1.52]:g.rolling>0?[.8,1,1.3,1.1]:white;
 function piece(n,m,c=tint){draw(n,m,c);return m}
 piece("Jacket",top);piece('Head',child(top,0,0,.676,.119*sin(time*1.1)-pose.twist*.78,-curl*.526+lean-.03+.042*sin(time*1.94)-.146*pose.drive,0,.918));
 piece('Coat',child(top,0,0,0,0,-.343*run-.112*jump-.265*curl+.047*sin(t*2.528),0,1,1,1-curl*.51));
 silk(top,t,run,curl,g.weft||0,clamp(g.vz*.207,-1,1),atk?g.chain:-1,atk,tint);
 for(let s of [-1,1]){
    let step=s*.697*sin(cycle)*run;
    let thigh=piece('Thigh',child(base,s*.103,0,0,0,step+.193*run+.088+1.95*curl+.63*jump*(s>0?1:-.39)+pose.drive*(s<0?.699:.112),-s*(.045+.18*pose.s)));
    let boot=piece('Boot',child(thigh,0,0,-.448,0,-.117-max(0,sin(cycle-1.18)*s)*run*1.094-2.025*curl-.619*jump-pose.drive*(s<0?.482:.661)));
    let sole=child(boot,0,.066,-.501);
    feet.set(sole.subarray(12,15),s<0?0:3);
    if(s<0){
       let swing=-step*.83-.13+.061*sin(t*2.85+s)+1.2*curl;
       if(swim)swing=.611+s*sin(cycle)*1.61;
       let arm=piece('Arm-1',child(top,-.215,0,.36,0,swing+.61*jump+.183*pose.s-1.04*pose.twist,.111+.064*run+.261*jump+pose.s*.743));
       piece('Glove',child(arm,0,0,-.305,0,.466+.81*run+curl*.99+.417*pose.s))
    }else{
       piece('Arm1',rig.arm);piece('Glove',rig.palm)
    }
 }
 if(!swim){
    if(roll>0)piece(blade().mesh,child(top,.23,-.183,.455,0,PI,-.558,.695));
    else{
       let sword=piece(blade().mesh,rig.sword);
       if(S.weapon>0){
          let d=M(...edgeAt(sword,.83+.14*sin(time*2.235))),k=.052+.018*cos(time*4);
          draw("Spark",child(d,0,0,0,0,0,0,k,k,k*3),[...blade().trail,.97]);
          draw("Spark",child(d,0,0,0,0,0,PI/2,k,k,k*3),[1,1,.97,.94])
       }
       if(atk)swordTrail(g,rig,atk)
    }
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
