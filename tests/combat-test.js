tap('start');
const near=(a,b,tol=1e-6)=>assert(abs(a-b)<tol, a+' vs '+b);
const pref='astera.camera.sensitivity.v1';
function sensitivity(n){
 tap('settings');assert.equal(dialog,'pause');
 const input=$('sensitivity');
 assert.equal(input.getAttribute('min'),'25');assert.equal(input.getAttribute('max'),'250');
 input.oninput({target:{value:String(n)}});
 assert.equal($('sensitivityLevel').textContent,n+'%');
 assert.equal($('sensitivity').getAttribute('aria-valuetext'),n+'%');
 tap('close');near(lookSensitivity,n/100);
}
function pan(pointerType){
 yaw=pitch=0;
 canvas.onpointerdown({pointerId:8,clientX:W*.64,clientY:100,pointerType});
 events.pointermove[0]({pointerId:8,clientX:W*.64+20,clientY:110});
 events.pointerup[0]({pointerId:8,pointerType});
 return [yaw,pitch]
}
assert.equal(lookSensitivity,1);
const basePan=pan('touch');
assert(basePan[0]<0&&basePan[1]>0);
for(const n of [25,75,145,250]){
 sensitivity(n);
 lookSensitivity=1;readLook();near(lookSensitivity,n/100);
 for(const device of ['mouse','touch'])pan(device).forEach((v,i)=>near(v,basePan[i]*n/100));
 yaw=0;held.KeyQ=true;update(.012);held.KeyQ=false;near(yaw,.012*2.35*n/100);
 held.KeyE=true;update(.012);held.KeyE=false;near(yaw,0)
}
tap('settings');tap('resetLook');assert.equal($('sensitivityLevel').textContent,'100%');
assert.equal(localStorage.getItem(pref),'1');tap('close');
for(const v of ['NaN','',null,'+Infinity',.01,300]){localStorage.setItem(pref,v);readLook();near(lookSensitivity,1)}
const normalGet=localStorage.getItem,normalSet=localStorage.setItem;
localStorage.getItem=localStorage.setItem=()=>{throw Error('disabled')};
readLook();sensitivity(135);sensitivity(100);
localStorage.getItem=normalGet;localStorage.setItem=normalSet;save();
console.log('PASS camera range, readback, reset, invalid and unavailable storage, swipe, mouse and Q/E');
const foe=mobs.find(e=>e.type===0);
Object.assign(foe,{x:P.x,y:P.y+1.6,z:P.z,hp:999});
const dt=1/120;
function advance(){time+=dt;stepPlayer(dt)}
function oneSeries(heldAttack){
 lastHit=-5;P.a=0;stagger=0;
 if(heldAttack){
    $('attack').setPointerCapture=()=>{};
    $('attack').onpointerdown({preventDefault(){},pointerId:22})
 }else attack();
 for(const [idx,c] of cuts.entries()){
    assert.equal(P.chain,idx);near(P.swing,c.duration);assert.equal(P.linked,idx>0);
    const before=foe.hp;
    let hits=0,steps=0;
    while(P.swing>0&&P.chain===idx){
       const left=P.swing,hp=foe.hp;
       if(!heldAttack&&left<.162&&idx<2&&!queuedStrike)attack();
       if(heldAttack&&idx===2&&heldAtk)events.pointerup[0]({pointerId:22,pointerType:'touch'});
       advance();assert(++steps<100);
       if(foe.hp!==hp){
          const when=c.duration*(1-c.hit);
          assert(left>=when&&left-dt<=when+1e-8);
          assert.equal(stagger,idx===2?.059:.031);
          hits++
       }
    }
    assert.equal(hits,1);assert.equal(before-foe.hp,blade().dmg[idx])
 }
 assert(!P.swing&&!queuedStrike&&!P.linked&&!heldAtk)
}
oneSeries(true);oneSeries(false);
lastHit=-5;const oldHp=foe.hp;attack();advance();roll();advance();
assert(P.rolling>0&&!P.swing&&!queuedStrike);assert.equal(foe.hp,oldHp);
console.log('PASS held combo, tap buffering, three timed contacts, one damage event each, roll cancellation');
