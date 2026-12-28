import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {advance,use} from './high-mail-route.mjs';
import {takeInvite,walkTo,knock,dinner,rideKeys,rideAcross,saveHouse} from './supper-route.mjs';

const w=boot('2027-03-26'),{P,IN,trip}=w;
const save=()=>w.unpackJourney(w.packJourney(w.snapshot()));
const resetHands=()=>{IN.jump=IN.grab=IN.x=IN.y=IN.sunbow=IN.sunTap=IN.drop=0;};
function load(s){
 resetHands();
 assert.equal(w.loadRecord(structuredClone(s)),true);
 return trip.high;
}
let dock,garden,chair,back;
function getOff(){
 if(!dock){
    takeInvite(w);
    dock=save();
 }
 load(dock);advance(w,37);
 assert.equal(w.highChoice(),'Ride');
}
function getGarden(){
 if(!garden){
    getOff();
    const {r}=rideAcross(w,{pause:271});
    assert.equal(r.perfect,127);
    garden=save();
 }
 return load(garden);
}
function getChair(){
 if(!chair){
    getGarden();knock(w,{pause:true});walkTo(w,w.supperSeat);
    chair=save();
 }
 return load(chair);
}
function getBack(){
 if(!back){
    getChair();
    dinner(w,{pause:true});dinner(w,{pause:true});walkTo(w,w.supper);
    back=save();
 }
 return load(back);
}
function depart(){
 getBack();use(w);
 assert.equal(w.nightFlying().back,true);
 return trip.high.ride;
}
const skip=()=>{IN.drop=1;advance(w,1);};
const deck=()=>w.rayHit(w.supper.x,w.supper.y+2,w.supper.z,0,-1,0,4)<2.001;

test('an invitation unfolds one permanent address only in this adventure',()=>{
 getOff();
 assert.equal(w.mapGoal(w.supper.id),w.supper);
 assert.equal(w.mapGoal(),w.supper);
 assert.ok(deck());
 const old=structuredClone(dock);
 old.book.road.high.mora.invited=false;
 load(old);
 assert.equal(w.supperOpen(),false);
 assert.equal(w.mapGoal(w.supper.id),null);
 assert.ok(!deck());
 assert.equal(w.highLog().supper,undefined);
 assert.equal(w.highLog().mora.wins,1);
 getOff();
 assert.ok(deck());
});

test('the entire sweep of both wings clears the Lantern Line even at full bank',()=>{
 // A train is free to be at any point on its loop. Check the closest
 // point in the full steering/lift rectangle, including dock offset.
 const pts=Array.from({length:Math.ceil(w.lineCourse.length/.787)},(_,i)=>w.linePoint(i*.787));
 let best=Infinity;
 for(let t=0;t<=w.nightSpan;t+=2){
    const p=w.nightTrack(t),b=w.nightBank(t);
    const offset=t<=289||t>=w.nightSpan-289?3.332:0;
    for(const a of pts){
       const x=a.x-p.x,z=a.z-p.z,y=a.y-p.y;
       if(x*x+y*y+z*z>64*64)continue;
       const side=Math.max(0,Math.abs(x*p.dz-z*p.dx)-8.17*b);
       const up=Math.max(0,-y,y-4.417*b);
       best=Math.min(best,Math.hypot(side,x*p.dx+z*p.dz,up)-offset);
    }
 }
 assert.ok(Number.isFinite(best)&&best>26,'closest separation '+best);
});

test('seven stars lie on the measured night flight in both directions',()=>{
 getOff();
 for(const q of w.supperStars)for(const back of [true,false]){
    const tick=back?w.nightSpan-q.tick:q.tick,beat=q.high?tick-82:-1;
    const r={back,tick,x:0,z:0,beat,lane:back?-q.x:q.x};
    const a=w.nightSeat(r),p=w.nightHoop(q);
    assert.ok(Math.hypot(a.x-p.x,a.y+1.614-p.y,a.z-p.z)<.102);
    assert.equal(w.nightUntil(r,q),0);
    assert.equal(w.nightNext({...r,tick:tick-1}),q);
 }
 const h=getGarden();
 assert.equal(h.here,4);
 assert.equal(w.supperBook().stars,127);
 assert.equal(w.supperBook().best,7);
 assert.equal(w.supperBook().flights,1);
 assert.equal(w.highFeet(),w.supper);
});

test('staying in the middle still earns supper, and missing stars are recoverable',()=>{
 getOff();
 const out=rideAcross(w,{passive:true});
 assert.equal(out.r.caught,1);
 knock(w);dinner(w);
 assert.equal(w.highChoice(),'Visit');
 assert.equal(w.supperBook().secret,false);
 walkTo(w,w.supper);
 const home=rideAcross(w,{pause:214});
 assert.equal(home.bright,127);
 assert.equal(w.supperBook().stars,127);
 assert.equal(w.supperBook().post,15);
 assert.equal(w.supperBook().flights,2);
 assert.ok(w.supperGold());
 rideAcross(w,{passive:true});
 walkTo(w,w.supperSeat);
 assert.equal(w.highChoice(),'Stars');
 assert.equal(w.supperBook().stars,127);
});

test('gliding off preserves caught stars without awarding a crossing',()=>{
 getOff();use(w);
 skip();
 assert.ok(w.nightFlying());
 advance(w,721);
 assert.equal(w.nightFlying().caught,1);
 const {x,y,z}=P;
 skip();
 assert.equal(P.state,'glide');
 assert.deepEqual([x,y,z],[P.x,P.y,P.z]);
 assert.ok(!w.nightFlying());
 assert.equal(w.supperBook().flights,0);
 assert.equal(w.supperBook().visited,false);
 const s=save();
 load(s);advance(w,22);
 assert.equal(w.supperBook().stars,1);
 assert.equal(w.supperBook().flights,0);
 assert.ok(!trip.high?.ride);
});

test('the closed door stops a walk, three knocks invite the fourth',()=>{
 getGarden();
 IN.cam=-Math.PI/2;IN.y=1;advance(w,312);IN.y=0;
 assert.ok(P.x<w.supperDoor.x+.04&&!w.inSupper());
 assert.equal(w.highChoice(),'Knock');
 use(w);advance(w,460);
 assert.equal(trip.high.knock,0);
 use(w);use(w);use(w);
 assert.equal(trip.high.knock,3);
 assert.ok(!w.supperBook().open);
 const h=load(save());
 assert.equal(h.knock,3);
 advance(w,h.wait-1);assert.equal(w.supperBook().open,false);
 advance(w,1);assert.equal(w.supperBook().open,true);
 saveHouse(w);walkTo(w,w.supperSeat);
 assert.ok(w.inSupper());assert.equal(w.highChoice(),'Sit');
});

test('a deliberate climb still works on the porch boards beside the door',()=>{
 getGarden();
 walkTo(w,w.supperPoint(4.271,-4.142));
 IN.cam=-Math.PI/2;IN.y=1;
 for(let i=0;i<221&&P.state!=='climb';i++)w.step();
 assert.equal(P.state,'climb');
 assert.ok(Math.abs(P.z-w.supper.z)>3);
 resetHands();
});
test('all five voices return to the same line after reloading',()=>{
 getChair();
 const {x,z}=P;
 for(const line of w.supperWords){
    use(w);advance(w,141);
    saveHouse(w);assert.deepEqual(w.highRead(),line);
    assert.ok(Math.hypot(x-P.x,z-P.z)<.12);
 }
 skip();
 assert.equal(w.supperBook().home,false);
 assert.equal(w.highChoice(),'Sit');
 IN.y=1;IN.cam=-Math.PI/2;advance(w,112);resetHands();
 assert.equal(P.state,'ground');
 assert.equal(w.highChoice(),'Sit');
});
test('staying records the meal before the skippable scene and leaves the next step free',()=>{
 getChair();
 for(const line of w.supperWords){use(w);assert.deepEqual(w.highRead(),line);}
 use(w);const x=P.x;
 IN.y=IN.x=IN.jump=IN.sunbow=1;advance(w,96);
 assert.ok(Math.abs(x-P.x)<.084);
 resetHands();
 use(w);assert.ok(trip.high.film>96);
 assert.equal(w.supperBook().home,true);
 assert.equal(w.highChoice(),'');
 advance(w,559);const h=load(save());
 assert.ok(h.film>647);assert.equal(h.secret,false);
 advance(w,1142-h.film);
 assert.equal(trip.high.film,0);
 assert.equal(w.highChoice(),'Stars');
 IN.y=-1;IN.cam=-Math.PI/2;advance(w,63);
 assert.ok(P.x<x-2);resetHands();
});

test('the star map needs a first supper, all three gold seals and all seven stars',()=>{
 getChair();assert.equal(w.highChoice(),'Sit');
 dinner(w);const start=save();
 for(const k of [1,2,4]){
    const alt=structuredClone(start);
    alt.book.road.high.gold^=k;
    load(alt);
    assert.equal(w.highChoice(),'Visit');
 }
 for(const q of w.supperStars){
    const alt=structuredClone(start);
    alt.book.road.high.supper.stars^=1<<q.i;
    load(alt);assert.equal(w.highChoice(),'Visit');
 }
 load(start);
 for(const line of w.supperSecret){
    use(w);assert.deepEqual(w.highRead(),line);
    saveHouse(w);assert.deepEqual(w.highRead(),line);
 }
 use(w);advance(w,841);
 const h=load(save());
 assert.ok(h.film>839&&h.secret);
 skip();assert.equal(w.supperBook().secret,true);
 assert.equal(w.highChoice(),'Stars');
});

test('a paused draw is put away, a posted arrow reaches its own lamp on the same tick',()=>{
 const r=depart();
 advance(w,w.nightLamps[0].begin-r.tick+7);
 IN.sunbow=1;advance(w,69);
 assert.ok(r.white&&r.held&&r.aim);
 const held=load(save()).ride;
 assert.ok(!held.shot&&!held.aim&&!held.held&&!held.white&&!held.bow);
 IN.sunbow=1;advance(w,77);
 IN.sunbow=0;advance(w,6);
 assert.ok(held.shot?.perfect&&held.sent===0);
 const s=save();
 function finish(){
    let i=0;
    while(!w.nightFlying().sent&&i++<193)w.step();
    assert.equal(w.supperBook().post,1);
    assert.equal(w.supperBook().white,1);
    return structuredClone([i,w.nightFlying(),P.x,P.y,P.z,w.supperBook()]);
 }
 const a=finish();load(s);assert.deepEqual(finish(),a);
 saveHouse(w);assert.equal(w.nightFlying().sent,1);
});

test('a closed shutter can be tried again before the next address',()=>{
 const r=depart(),lamp=w.nightLamps[0];
 advance(w,lamp.begin-r.tick+93);
 IN.sunTap=1;w.step();
 assert.ok(!w.nightLit(lamp,r.tick+Math.ceil(120*r.shot.span)));
 assert.ok(!w.nightReady(r,lamp));
 while(r.shot&&r.tick<lamp.end-42)w.step();
 assert.equal(r.last,0);assert.equal(r.sent,0);
 IN.sunbow=1;advance(w,73);IN.sunbow=0;advance(w,148);
 assert.ok(r.sent&1&&r.whitePost&1);
 skip();load(save());
 assert.equal(w.supperBook().post,1);
 assert.equal(w.supperBook().white,1);
});

test('all four letters can be sent on one trip, with or without a reload',()=>{
 getBack();const a=rideAcross(w);
 getBack();const b=rideAcross(w,{pause:276});
 assert.equal(a.r.whitePost,15);assert.equal(b.r.whitePost,15);
 assert.deepEqual(a.r,b.r);
 const v=save();load(v);
 assert.equal(w.supperBook().white,15);
 assert.equal(w.supperBook().post,15);
 assert.equal(w.highLog().gold,7);
 assert.ok(w.supperBook().secret);
 assert.equal(w.supperBook().flights,2);
});

test('a damaged night flight loses just the unsafe flight, never its delivered mail',()=>{
 const r=depart();
 while(r.tick<1812){rideKeys(w);w.step();}
 assert.equal(r.sent,1);
 const healthy=save();
 assert.ok(healthy.flight.high.ride);
 for(const patch of [
    {tick:1111},{tick:w.nightSpan},{back:3},{lane:-300},{turn:99},{x:20},
    {caught:127},{perfect:127},{beat:2012},{sent:15},{whitePost:14},{stamp:2},{shot:{id:1}}
 ]){
    const bad=structuredClone(healthy);
    Object.assign(bad.flight.high.ride,patch);
    const copy=w.unpackJourney(w.packJourney(bad));
    assert.ok(copy&&!copy.flight.high,JSON.stringify(patch));
    load(copy);assert.ok(!w.nightFlying());
    assert.equal(w.highLog().mora.invited,true);
    assert.equal(w.supperBook().post,1);assert.ok(w.supperBook().home);
 }
});
test('a forged chair, a missing door or a future star cannot introduce an ending',()=>{
 getChair();
 const v=save();
 for(const patch of [
    {page:7},{page:0,secret:true},{film:41},{wait:19},{knock:1,wait:73},{age:-3}
 ]){
    const bad=structuredClone(v);
    Object.assign(bad.flight.high,patch);
    const s=w.unpackJourney(w.packJourney(bad));
    assert.ok(s&&!s.flight.high,JSON.stringify(patch));
    assert.equal(s.book.road.high.supper.open,true);
    assert.equal(s.book.road.high.supper.home,false);
 }
 for(const b of [
    {visited:false,open:true,home:true,secret:true,post:15,white:15,stars:127},
    {visited:true,open:false,home:true,secret:true,post:15,white:15,stars:127}
 ]){
    const q=w.supperRecord(b);
    assert.ok(!q.home&&!q.secret&&!q.open&&!q.post&&!q.white);
 }
 getBack();
 const log=w.highLog();
 assert.equal(w.highBook({...log,gold:6}).supper.secret,false);
 assert.equal(w.highBook({...log,supper:{...log.supper,stars:125}}).supper.secret,false);
});

test('an ordinary open shot delivers a reply without collecting a white seal',()=>{
 const r=depart(),lamp=w.nightLamps[0];
 advance(w,lamp.begin-r.tick);
 IN.sunbow=1;advance(w,13);
 assert.ok(w.nightReady(r,lamp));
 assert.equal(r.white,false);
 IN.sunbow=0;advance(w,2);
 assert.ok(!r.shot.perfect&&w.nightReady(r,lamp));
 advance(w,187);
 assert.equal(r.sent,1);assert.equal(r.whitePost,0);
 load(save());
 assert.equal(w.supperBook().post,1);assert.equal(w.supperBook().white,0);
});
