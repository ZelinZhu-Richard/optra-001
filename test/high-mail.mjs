import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {tryRoad} from './sun-road-route.mjs';
import {toIsland} from './high-post-route.mjs';
import {takeLetter,advance,use,getPeaches,standInGlass} from './high-mail-route.mjs';

const w=boot('2027-07-16'),{P,trip,IN}=w;
const steps=n=>advance(w,n);
const record=()=>w.unpackJourney(w.packJourney(w.snapshot()));
const readBack=()=>{
 const s=record();
 assert.ok(s?.flight.high);
 assert.equal(w.loadRecord(s),true);
 assert.ok(trip.high);
 return trip.high;
};
function wake(){
 takeLetter(w);toIsland(w,1);steps(21);
 assert.equal(w.highChoice(),'Begin');
 use(w);
 return trip.high.game;
}
test('the letter opens at the same page after a reload without taking it for the player',()=>{
 tryRoad(w);toIsland(w,0,{fromGate:true});steps(18);
 use(w);use(w);
 const page=w.highRead();
 assert.equal(page,w.highLetters[1]);
 readBack();steps(34);
 assert.equal(w.highRead(),page);
 assert.equal(w.highLog().letter,false);
 use(w);use(w);use(w);steps(77);
 assert.equal(w.highLog().letter,true);
});
test('arrows chase moving peaches through the wind and shade protects the fruit',()=>{
 const g=wake(),test=w.dawnShot(g,.68);
 const hit=w.solarArc(test,test.span),q=w.dawnPlace(g,g.tick+test.span*120);
 assert.ok(Math.hypot(hit.x-q.x,hit.y-q.y,hit.z-q.z)<.002);
 IN.sunbow=1;steps(68);IN.sunbow=0;steps(32);
 assert.ok(g.fault>0);
 assert.equal(g.hit,0);assert.equal(g.shots,1);
 assert.equal(g.white,0);
 assert.equal(w.highLog().marks,0);
 assert.ok(!trip.road?.arrows.some(b=>b.id===g.bolt.id&&b.target===-1));
 IN.drop=1;steps(2);
 assert.ok(!trip.high.game);assert.ok(!trip.road?.held);
 assert.equal(w.highLog().marks,0);
});
test('a fresh release scores once across a reload, including during the blossom',()=>{
 const g=wake();
 steps(122-g.tick);IN.sunbow=1;steps(80);
 IN.sunbow=0;steps(3);
 const b=g.bolt;
 assert.ok(b&&b.tip<b.span);
 const r=readBack().game;
 assert.deepEqual(r.bolt,b);
 assert.equal(r.hit,0);
 assert.equal(IN.sunbow,0);
 steps(35);
 assert.equal(r.hit,1);assert.equal(r.white,1);assert.equal(r.shots,1);
 assert.ok(r.delay);
 const stage=readBack().game;
 assert.equal(stage.delay,r.delay);assert.equal(stage.hit,1);
 assert.deepEqual(stage.pick,r.pick);
 steps(100);
 assert.equal(stage.hit,1);assert.equal(stage.white,1);assert.equal(stage.shots,1);
});
test('a loose bow string never leaves a pending shot on reload',()=>{
 const g=wake();
 IN.sunbow=1;steps(69);
 assert.equal(trip.road.held,true);
 const v=readBack().game;
 assert.equal(v.tick,g.tick);
 steps(102);assert.equal(v.shots,0);
 assert.ok(!trip.road?.held);
});
test('the game awards the clue, saves the fastest round and allows another try for gold',()=>{
 takeLetter(w);
 const g=getPeaches(w,{draw:12});
 assert.equal(g.white,0);
 assert.equal(w.highLog().marks,1);
 assert.equal(w.highLog().gold,0);
 const r=getPeaches(w,{draw:76,lead:6});
 assert.equal(r.white,6);
 assert.equal(w.highLog().gold,1);
 assert.equal(w.highLog().orchard,Math.min(g.tick,r.tick));
 assert.equal(w.highNext()?.i,2);
 const s=record();
 assert.ok(w.loadRecord(s));steps(22);
 assert.equal(w.highLog().gold,1);
 assert.equal(w.highNext()?.i,2);
 assert.equal(w.highChoice(),'Again');
 assert.equal(w.highLog().orchard,Math.min(g.tick,r.tick));
});
test('corrupt or misplaced rounds disappear without disturbing the address or the island',()=>{
 wake();
 IN.sunbow=1;steps(69);IN.sunbow=0;steps(3);
 const s=record();
 assert.ok(s.flight.high.game.bolt);
 for(const edit of [t=>t.here=2,t=>t.game.white=77,t=>t.game.bolt.vy=NaN,t=>t.game.delay=911,
    t=>t.game.hit=6,t=>t.game.tick=-1,t=>t.game.kind='1',t=>t.game.bolt.target=8]){
    const r=structuredClone(s);edit(r.flight.high);
    const copy=w.recordCopy(r);
    assert.ok(copy&&!copy.flight.high);
    assert.equal(copy.book.road.high.letter,true);
 }
 assert.ok(P.y>=w.highStops[1].y-.027);
});

test('each corner in every real glass plane coincides only from the chosen viewpoint',()=>{
 for(const q of w.quayPlates){
    const eye={x:q.x,y:0,z:q.z};
    assert.ok(w.quayGap(q,eye)<1e-12);
    for(const [x,y] of [...w.quayJoints,[1.041,.412]]){
       for(const t of [w.quayFront,.606,.784,.989]){
          const p=w.quayProject(eye,w.quayCut(q,x,y,t));
          assert.ok(Math.hypot(p.x-x,p.y-y)<1e-12);
       }
    }
    for(const d of [-1,1]){
       assert.ok(w.quayGap(q,{...eye,x:eye.x+2*d})>q.range);
       assert.ok(w.quayGap(q,{...eye,z:eye.z+3.13*d})>q.range);
    }
 }
});
test('use the real boots from an oblique arrival, join all three plates and recover at each lock',()=>{
 takeLetter(w);
 const {g,turns}=standInGlass(w,{save:true,stride:8,cam:-1.76});
 assert.equal(g.hints,0);
 assert.equal(g.bright,7);
 assert.deepEqual(turns,[0,1,2]);
 assert.equal(w.highLog().marks,2);
 assert.equal(w.highLog().gold,2);
 assert.equal(w.highLog().window,g.tick);
 assert.equal(w.highNext()?.i,1);
 assert.equal(w.highFeet(),w.quayDeck());
 const r=record();
 assert.equal(r.book.road.high.window,g.tick);
 assert.equal(w.loadRecord(r),true);
 assert.equal(w.highLog().marks,2);
});
test('a clue about movement does not solve a plate, and walking cannot run the lens off its deck',()=>{
 takeLetter(w);toIsland(w,2);steps(120);use(w);
 assert.ok(w.inQuayGlass());
 use(w);
 const g=trip.high.game;
 assert.equal(g.hints,1);assert.equal(g.plate,0);
 assert.equal(g.glued,0);assert.equal(g.bright,0);
 for(const [x,y] of [[-1,0],[0,1],[1,0],[0,-1]]){
    IN.x=x;IN.y=y;IN.sprint=true;steps(425);
    assert.equal(w.highFeet(),w.quayDeck());
    assert.ok(w.inQuayGlass());
    assert.ok(w.quayEye().z> -5.44);
 }
 IN.x=IN.y=0;IN.sprint=false;steps(30);
 IN.drop=1;steps(1);
 assert.equal(w.highLog().marks,0);
 assert.ok(!trip.high.game);
});
test('a bogus plate number or impossible join is discarded before any render or simulation',()=>{
 takeLetter(w);toIsland(w,2);steps(99);use(w);
 const s=record();assert.equal(s.flight.high.game.plate,0);
 for(const bad of [{plate:3},{glued:144,ready:true},{bright:7},{stamp:Infinity},{plate:2,glued:368}]){
    const v=structuredClone(s);
    Object.assign(v.flight.high.game,bad);
    const q=w.recordCopy(v);
    assert.ok(q&&!q.flight.high);
    assert.equal(w.loadRecord(v),true);steps(10);
    assert.ok(!w.inQuayGlass());
    assert.ok(w.highLog().letter);
 }
});
