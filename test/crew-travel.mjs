import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY;
function market(front,dist=8.88){
 const field=C.crewBellwater();
 return C.crewNew({field,front,stage:'field',pos:{x:0,y:7.18,z:108},foes:dist?[['dummy',0,108-dist]]:[]});
}
test('four distinct travel arts also strike, paint a signature and start their own cooldown',()=>{
 for(const i of [0,1,2,3]){
    const q=market(i,i===1?2.45:8.87);
    const h=C.crewLead(q);
    for(let n=0;n<134;n++)C.crewStep(q,{tap:n===0?K.ride|K.lock:n===101&&i===2?K.ride:0});
    assert(q.stats.blows[i]>=50,String(i));
    assert.equal(q.signs,1<<i);
    assert(h.rushWait>0);
    assert(!h.travel);
    if(i===0){
       assert(h.z<94);
       assert(q.effects.some(e=>e.kind==='coal'));
       assert(C.crewLift(q,h)>3);
    }
    if(i===1)assert(h.glide&&h.y>18);
    if(i===2)assert(h.z<96);
    if(i===3)assert(q.ward>100&&C.crewGap(h,q.foes[0])<2);
 }
});
test('a contact switch from a moving match ignites a firestorm without leaving a stale driver',()=>{
 const q=market(0,9),h=C.crewLead(q);
 for(let i=0;i<580;i++){
    let tap=i===0?K.ride:0;
    if(q.assist&&q.front===0)tap|=K.sen;
    if(q.front===1&&!C.crewLead(q).skill)tap|=K.skill;
    C.crewStep(q,{tap});
 }
 assert.equal(q.front,1);assert(!h.travel&&!h.fade);
 assert(q.stats.links>0);
 assert(q.stats.react[0]>0);
});
test('a raised tide, a corner and a jump off an ink board',()=>{
 const field=C.crewBellwater({clock:C.CREW_TIDE/2});
 const q=C.crewNew({field,front:2,clock:C.CREW_TIDE/2,stage:'field',pos:{x:26,y:field.sea-.475,z:307}});
 const a=C.crewLead(q);
 for(let i=0;i<495;i++){
    C.crewStep(q,{yaw:i<158?0:Math.PI/2,tap:!i?K.ride:0});
    assert(a.travel);
    assert(Math.abs(a.y-field.sea-.113)<.01);
 }
 assert(a.z<283&&a.x< -28);
 C.crewStep(q,{tap:K.jump});
 assert(!a.travel&&a.vy>8);
 for(let i=0;i<17;i++)C.crewStep(q,{yaw:Math.PI/2});
 C.crewStep(q,{tap:K.jump});assert(a.glide);
});
test('the rope finds a rooftop from the ferry, rejects a solid wall and lets go on a switch',()=>{
 for(const change of [false,true]){
    const field=C.crewBellwater();
    const q=C.crewNew({field,front:3,stage:'field',pos:{x:0,y:32,z:230}});
    const a=C.crewLead(q);
    C.crewStep(q,{tap:K.ride});
    assert(a.travel);
    const {line,max}=a.travel;
    assert(C.crewCheckLine(field,line,a.height));
    assert(line.end.y>40);
    for(let i=1;i<max+111;i++)C.crewStep(q,{tap:i===37&&change?K.miri:0});
    if(change){
       assert.equal(q.front,2);assert(!a.travel&&!a.fade);
       assert(!q.ward);
    }else{
       assert.equal(q.front,3);
       assert(a.ground&&a.y>40);
       assert(C.crewGap(a,line.end)<.55);
    }
 }
 const field=C.crewLayers();
 C.crewBlock(field,0,0,0,100,100);
 C.crewBlock(field,0,104,0,20,3);
 const q=C.crewNew({field,front:3,pos:{x:0,y:0,z:9}});
 assert(!C.crewCastLine(q,C.crewLead(q),{id:0,x:0,y:0,z:-14}));
});
