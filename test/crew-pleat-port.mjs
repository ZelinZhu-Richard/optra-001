import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY,W=boot('2026-12-25',C),paper=W.quirePaper();
const h=C.crewLead,step=C.crewSeriesStep,P=C.CREW_PLEAT;

function leave(city,mask,y){
 const book=C.crewReadRecord({port:{visited:true},pleat:{shape:mask}});
 const home=city?C.crewPortBegin(book):C.crewCarbonBegin(paper,book,W.readCarbonLedger({visited:true}),
    {x:0,z:187,y:paper.bed(0,187),yaw:0},{quiet:true});
 step(home,{tap:K.fly});
 assert.ok(C.crewSoundChart(home));
 for(let j=0;j<5700&&!home.transfer;j++)step(home,{y});
 assert.ok(home.transfer?.ocean);
 const q=C.crewSoundStart(home);
 assert.ok(q.book===book);
 return {home,q};
}
function arrive(q,delay,y){
 const prev=q.pod,field=q.field,lead=h(q);
 for(let j=0;j<18600&&!q.transfer&&!q.pleat?.arrived;j++){
    step(q,{tap:j===delay?K.skill:0,y});
    if(q.plane&&j%6===0){
       const a=h(q);
       assert.ok(a.y-C.crewWingTop(q,a.x,a.z,.55)>3.61);
    }
 }
 assert.ok(q.pleat?.arrived&&q.pleat.voyage===prev&&!q.pod&&!q.plane);
 assert.ok(h(q)===lead&&q.field===field&&q.book.pleat.visited);
 assert.ok(lead.ground&&lead.y===P.y&&C.crewGap(lead,P)<7);
 assert.equal(q.pleatSwitch,'arrive');
}
function back(q,y,turn){
 const old=q.pleat.voyage;
 step(q,{tap:K.fly});
 assert.ok(q.pod===old&&q.plane&&!q.pleat);
 assert.equal(q.pleatSwitch,'depart');
 if(turn)step(q,{tap:K.aim,y});
 for(let i=0;i<18900&&!q.transfer;i++)step(q,{y});
 assert.equal(q.transfer?.city,turn?old.departed:!old.departed);
}
test('a diversion from either coast lands on the compass and can fly on to either shore',()=>{
 let n=0;
 for(const city of [false,true])for(const y of [-1,0,1])for(const delay of [1,2470,4270])for(const turn of [false,true]){
    const mask=++n%16;
    const {home,q}=leave(city,mask,y),before=home.t;
    arrive(q,delay,y);
    for(const b of q.field.pleat.wards)assert.equal(b.open,(mask>>b.i)&1);
    back(q,y,turn);
    assert.equal(home.t,before);
    if(turn)assert.ok(C.crewSoundLand(home,q));
 }
});
test('the direct flight can skip the descent and never claims a coast-to-coast time',()=>{
 for(const key of [0,K.jump,K.use]){
    const book=C.crewReadRecord({cinema:key!==0});
    const home=C.crewAirArrival(book),port=JSON.stringify(book.port);
    const q=C.crewPleatExpress(home);
    for(let i=0;i<1400&&!q.pleat?.arrived;i++)
       step(q,{tap:q.pleat?.arrival?.age===26?key:0});
    assert.ok(q.pleat?.arrived&&h(q).ground);
    assert.equal(q.t-q.pleat.started,key?27:1);
    back(q,1,false);
    C.crewSoundDock(q,false);
    assert.equal(book.air.sound.legs[0].trips,0);
    assert.equal(JSON.stringify(book.port),port);
 }
});
test('the first road teaches a timed lift, landing and a departure without a reload',()=>{
 const book=C.crewReadRecord({}),q=C.crewPleatExpress(C.crewAirArrival(book));
 arrive(q,-1,0);
 const a=h(q),b=q.field.pleat.wards[0];
 let peak=a.y,gold=false;
 for(let j=0;j<939;j++){
    step(q,{y:1,tap:j===477?K.use:j===496?K.fly:j===553?K.jump:0});
    assert.ok(!q.plane);
    peak=Math.max(peak,a.y);gold||=q.pleat.vault?.gold;
 }
 assert.ok(gold&&peak>24&&a.ground&&C.crewPleatLocal(b,a).r>b.r-11);
 assert.equal(book.pleat.shape,1);
 assert.equal(C.crewReadRecord(book).pleat.shape,1);
 // Keep holding forward to reach the overhanging eaves. Takeoff
 // requires headroom. A few paces back onto the quay is enough.
 step(q,{tap:K.fly});
 assert.ok(!q.plane);
 for(let j=0;j<55;j++)step(q,{y:-1});
 back(q,0,false);
});
test('the flight film keeps its original route, a pilot can cancel Pleat or turn back',()=>{
 const {q}=leave(true,0,1),coast=q.pod.city;
 q.pod.print=true;
 step(q,{tap:K.skill});
 assert.ok(!q.pod.town);
 q.pod.print=false;
 for(const k of [K.skill,K.skill,K.skill,K.aim]){
    step(q,{tap:k});
    assert.equal(q.pod.aim===C.CREW_PLEAT_GATE,!!q.pod.town);
 }
 assert.equal(q.pod.city,!coast);
 assert.equal(q.pod.town,false);
});


test('all four straight runs clear the street edges from the compass, including after a water rescue',()=>{
 for(const shape of [0,15])for(let i=0;i<4;i++)for(const launch of [false,true]){
    const book=C.crewReadRecord({pleat:{shape},hand:launch?15:0,front:i});
    const q=C.crewPleatExpress(C.crewAirArrival(book));
    arrive(q,-1,0);
    if(!launch)C.crewPleatRescue(q);
    const a=h(q),b=q.field.pleat.wards[i],yaw=Math.atan2(-b.dx,-b.dz);
    let at=0,hit=false,arrived=false;
    for(let j=0;j<2190;j++){
       if(!at&&C.crewPleatLocal(b,a).r>22.74)at=j;
       step(q,{tap:!launch||!at?0:j===at?K.use:j===at+76?K.jump:0,y:1,yaw});
       hit||=!!q.pleat.vault?.gold;
       assert.ok(!a.swim);
       if(a.ground&&C.crewPleatLocal(b,a).r>b.r-10){arrived=true;break;}
    }
    assert.ok(arrived&&hit===launch);
 }
});
