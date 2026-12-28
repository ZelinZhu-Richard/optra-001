import assert from 'node:assert/strict';
import test from 'node:test';
import {boot} from './core.mjs';
import {advance,use} from './high-mail-route.mjs';
import {petalRoute} from './petal-route.mjs';
import {home} from './supper-route.mjs';
import {interrupted,finishAscent} from './sun-bookmark-route.mjs';

const w=boot('2027-03-26'),{IN,P,trip}=w;
const stamp=i=>w.sunRoses[i-1].id;
test('every rest can resume on its moving flower, reach the Post and keep the timer blank',()=>{
 for(let i=1;i<=6;i++)interrupted(w,i,{skip:5.71*i});
});
test('relaunching from the dial keeps the stamps and allows a genuine timed run',()=>{
 interrupted(w,5);
 const log=structuredClone(w.journal.road);
 assert.ok(w.backToStamp(w.noonDial.id));
 assert.ok(!trip.road&&!trip.high&&!IN.grab&&!IN.sunbow);
 assert.equal(P.state,'ground');
 assert.deepEqual(w.journal.road,log);
 assert.equal(finishAscent(w,0),7);
 assert.equal(w.journal.road.best,7);
 assert.ok(w.journal.road.time>520);
 assert.ok(w.journal.road.bright);
 const best=w.journal.road.time;
 assert.ok(w.backToStamp(stamp(6)));
 finishAscent(w,6);
 assert.equal(w.journal.road.time,best);
});
test('map selection can revisit a stamp, never a missing flower, hidden island or supplied coordinate',()=>{
 petalRoute(w,{print:true,stops:3});
 assert.ok(!w.roadPage());
 trip.focus=stamp(2);
 assert.equal(w.roadPage(),w.sunRoses[1]);
 const start=[P.x,P.y,P.z,trip.focus,trip.road.ride,trip.road.order];
 for(const invalid of [null,{},'mark','lamp',stamp(4),stamp(7),w.highPost.id,w.supper.id]){
    assert.equal(w.backToStamp(invalid),false);
    assert.deepEqual([P.x,P.y,P.z,trip.focus,trip.road.ride,trip.road.order],start);
 }
 assert.ok(w.backToStamp(stamp(2)));
 assert.equal(w.solarCurrent().target,1);
 assert.equal(trip.focus,stamp(3));
 assert.equal(w.journal.road.mask,7);
 IN.x=1;advance(w,2);
 assert.ok(!trip.road.petal);
});
test('all five reached landings are safe for two boots and a second visit',()=>{
 home(w,{print:true});advance(w,28);
 const log=structuredClone(w.highLog());
 for(const q of [w.supper,...w.highStops]){
    trip.focus=q.id;
    assert.equal(w.roadPage(),q);
    assert.ok(w.backToStamp(q.id));
    advance(w,45);
    assert.equal(w.highFeet(),q);
    assert.ok(w.highChoice());
    assert.equal(w.roadBookmarks().last,q);
    assert.ok(!w.nearSurface(P.x,P.y+1.21,P.z,.34));
    assert.deepEqual(w.highLog(),log);
 }
 use(w);
 assert.equal(trip.high.game.kind,3);
 assert.ok(!w.roadBookmarks()&&!w.backToStamp(w.highPost.id));
 IN.drop=1;advance(w,4);
 assert.ok(w.backToStamp(w.highPost.id));advance(w,13);
 IN.mora=1;w.step();
 assert.ok(w.freeMora()&&!w.roadBookmarks()&&!w.backToStamp(stamp(2)));
});
test('practice marks cannot travel between visits, into the adventure, or into any save',()=>{
 petalRoute(w,{print:true,stops:3});
 assert.equal(w.roadBookmarks().stops.size,3);
 assert.deepEqual(w.solarLeaf(),{});
 assert.ok(!Object.hasOwn(w.journal.road,'stops'));
 w.visitRoad();
 assert.equal(w.roadBookmarks(),null);assert.ok(!w.backToStamp(stamp(1)));
 petalRoute(w,{stops:3});
 assert.equal(w.roadBookmarks(),null);
 assert.equal(w.backToStamp(stamp(1)),false);
 assert.equal(w.backToStamp(w.noonDial.id),false);
 assert.ok(w.solarLeaf().road.petal);
});
