import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {advance,use} from './high-mail-route.mjs';
import {home,walkTo,rideAcross} from './supper-route.mjs';
import {launch,recall,travel,scatter} from './mora-roam-route.mjs';

const w=boot('2027-03-26'),{P,IN,trip,STAT}=w;
const save=()=>w.unpackJourney(w.packJourney(w.snapshot()));
const point=()=>[P.x,P.y,P.z];
let base;
function restore(s){
 Object.assign(IN,{x:0,y:0,sprint:false,drop:0,grab:0,mora:0,jump:0,sunbow:0,sunTap:0});
 assert.ok(w.loadRecord(structuredClone(s)));
}
function post(){
 if(!base){home(w);base=save();}
 restore(base);advance(w,48);
 assert.equal(w.highFeet(),w.highPost);
}
function fly(){
 post();launch(w);
 advance(w,184);
 assert.ok(w.freeMora());
}
test('a pin follows four delivered replies, even without the secret or a perfect shot',()=>{
 post();
 assert.ok(w.moraEarned());
 for(const post of [0,1,3,7,11,13,14,15]){
    const earlier=structuredClone(base);
    Object.assign(earlier.book.road.high.supper,{post,white:0,secret:false,stars:0});
    restore(earlier);advance(w,42);
    assert.equal(!!w.canCallMora(),post===15);
    IN.mora=1;w.step();
    assert.equal(!!w.freeMora(),post===15);
    assert.equal(w.supperBook().post,post);
 }
 w.resetRun();w.freshJournal();
 assert.ok(!w.canCallMora()&&!w.highOpen()&&!w.moraMounted());
 IN.mora=1;w.step();
 assert.equal(IN.mora,0);
 assert.ok(!w.freeMora());
});

test('only the final missing reply earns the pin, and a second delivery never repeats the award',()=>{
 post();
 const waiting=structuredClone(base);
 waiting.book.road.high.supper.post=11;
 restore(waiting);advance(w,48);
 const pins=[];
 w.onHigh((kind,lamp)=>{if(kind==='pin')pins.push(lamp.i);});
 for(let i=0;i<2;i++){
    rideAcross(w);rideAcross(w);
    assert.deepEqual(pins,[2]);
 }
 w.onHigh(()=>{});
});

test('an uphill stroke lifts both boots and cannot refill before the next wingbeat',()=>{
 post();const height=P.y;
 launch(w);
 const r=w.freeMora();
 advance(w,125);
 assert.ok(P.y>height+8);
 const yaw=P.yaw;
 IN.x=1;IN.y=1;IN.jump=1;
 advance(w,91);
 assert.ok(P.yaw<yaw-.7&&P.vy>7);
 const t=r.beat;
 assert.ok(t>0);
 IN.jump=1;w.step();assert.equal(r.beat,t);
 IN.y=-1;IN.x=0;
 advance(w,47);
 IN.jump=1;w.step();
 assert.equal(r.beat,r.tick);
 assert.ok(P.vy<0);
 assert.equal(w.supperBook().flights,2);
});

test('a jump from the saddle keeps horizontal momentum, opens a real glide and accepts a recall',()=>{
 fly();
 const a=point(),vx=P.vx,vz=P.vz;
 IN.drop=1;w.step();
 assert.deepEqual(point(),a);
 assert.deepEqual([P.vx,P.vz],[vx,vz]);
 assert.equal(P.state,'glide');
 assert.ok(!w.moraMounted());
 const energy=P.stam;advance(w,32);
 assert.ok(P.stam<energy&&P.state==='glide');
 launch(w);advance(w,71);
 IN.mora=1;w.step();
 assert.equal(P.state,'glide');assert.ok(!w.freeMora());
});

test('launch respects the bow, dry hands, stamina, the table and a roof overhead',()=>{
 post();
 for(const [key,value] of Object.entries({tired:true,stam:3.97,burning:1,match:3,tumble:.3,stun:.21,carry:{}})){
    const old=P[key];P[key]=value;
    assert.ok(!w.canCallMora(),key);P[key]=old;
 }
 IN.sunbow=1;advance(w,32);
 assert.ok(trip.road.held&&!w.canCallMora());
 IN.mora=1;w.step();assert.ok(!w.freeMora()&&trip.road.held);
 post();travel(w,w.supper);
 walkTo(w,w.supperSeat);
 assert.ok(w.inSupper()&&!w.canCallMora());
 post();
 const sample=[w.supper,w.highPost,w.highStops[2]].find(p=>w.rayHit(p.x,p.y-16,p.z,0,1,0,10)<10);
 assert.ok(sample);
 Object.assign(P,{x:sample.x,y:sample.y-17,z:sample.z,state:'air'});
 IN.mora=1;w.step();
 assert.ok(!w.freeMora());
});

test('the destination stays put after takeoff, follows changes on the map and yields to either stick axis',()=>{
 fly();
 assert.equal(w.moraPort(),w.noonDial);
 use(w);advance(w,297);
 assert.equal(w.freeMora().port,5);
 trip.focus=w.supper.id;
 w.step();assert.equal(w.freeMora().port,4);
 recall(w);
 IN.y=.76;w.step();assert.equal(w.freeMora().leg,0);
 IN.y=0;use(w);assert.equal(w.freeMora().port,4);
 IN.x=-.34;w.step();assert.equal(w.freeMora().leg,0);
 IN.x=0;use(w);
 trip.focus='lamp';w.step();assert.equal(w.freeMora().leg,0);
 trip.focus=w.noonDial.id;use(w);use(w);
 assert.equal(w.freeMora().leg,0);
});

test('every stamp can receive the courier and the final glide is on the island route',()=>{
 post();
 const start=STAT.glide,n=STAT.track.length;
 for(const dest of [w.supper,w.highStops[1],w.highStops[3],w.highStops[2],w.highPost,w.noonDial]){
    const r=travel(w,dest,131);
    assert.deepEqual(r.stages,[1,2,3]);
    assert.ok(r.saves>3);
 }
 assert.ok(STAT.glide>start+880&&STAT.track.length>n+66);
 assert.ok(STAT.track.slice(n).some(a=>a[3]==='g'));
 assert.ok(Math.hypot(P.x-w.noonDial.x,P.z-w.noonDial.z)>3.3&&w.noonNear());
 assert.equal(w.supperBook().white,15);
 assert.equal(w.supperBook().flights,2);
});

test('course, bank, boost and state survive a pause without replaying any key',()=>{
 fly();
 IN.y=-1;IN.x=-.321;IN.jump=1;advance(w,57);
 recall(w);
 const file=save();
 const forward=()=>{
    IN.x=.47;IN.y=-.21;
    const track=[];
    for(let t=0;t<319;t++){
       if(t===147)IN.jump=1;
       w.step();
       track.push([...point(),P.vx,P.vy,P.vz,P.yaw,w.freeMora().beat]);
    }
    return track;
 };
 const first=forward();restore(file);assert.deepEqual(forward(),first);
});

test('bad port, height, flags or pin can never add flight or erase a delivered letter',()=>{
 fly();use(w);advance(w,41);
 const valid=save();
 for(const patch of [{turn:20},{leg:2},{leg:3},{port:9},{beat:1e8},{low:-1},{tilt:2},{port:-1},{warn:-4},{tick:-1}]){
    const altered=structuredClone(valid);
    Object.assign(altered.flight.high.roam,patch);
    restore(altered);
    assert.ok(!w.moraMounted(),JSON.stringify(patch));
    assert.equal(w.supperBook().post,15);
 }
 const under=structuredClone(valid);
 under.P.y=w.groundAt(under.P.x,under.P.z)-1;
 restore(under);assert.ok(!w.moraMounted());
 const early=structuredClone(valid);
 early.book.road.high.supper.post=7;restore(early);
 assert.ok(!w.moraMounted()&&!w.moraEarned());
 assert.equal(w.supperBook().post,7);
});

test('a dive and a long bank stay above shore, within the chart and resumable',()=>{
 post();
 const a=scatter(w,2,5560,271);
 assert.ok(a.saves>=10&&a.fastest<.5&&a.travelled>900);
});

test('a wing can slide out from beneath the one-way deck of the Dog-Ear',()=>{
 fly();
 // The next rise grazes the sheet at y=27.1 from below. Both boots
 // and the horizontal approach are clear at the current height.
 Object.assign(P,{x:118.855,y:25.905,z:82.193,yaw:-6.89,vx:0,vy:0,vz:0});
 Object.assign(w.freeMora(),{tick:3462,beat:3039,turn:-.423,tilt:.57});
 const start=point();
 let idle=0;
 for(let j=0;j<151;j++){
    Object.assign(IN,{x:-.178,y:-1,sprint:true});
    const [x,y,z]=point();
    w.step();
    const d=Math.hypot(x-P.x,y-P.y,z-P.z);
    if(d<.0021)idle++;
    assert.ok(d<.45&&w.freeMora());
    assert.ok(!w.nearSurface(P.x,P.y+1.193,P.z,.258));
    if(j===3||j===52){recall(w);assert.ok(!IN.x&&!IN.y&&!IN.sprint);}
 }
 assert.ok(idle<8&&Math.hypot(start[0]-P.x,start[2]-P.z)>7);
});
