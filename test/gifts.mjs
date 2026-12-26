
import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';

const save=W=>JSON.parse(JSON.stringify(W.snapshot()));
const win=(W,n)=>{
 const d=W.newDuel(n);d.b.hp=0;d.real=41.6;d.outcome='won';
 assert.ok(W.recordDuel(d).first);
};
function fly(dragon=false){
 const b=new Bot();b.idle(.59);
 win(b.W,0);if(dragon){win(b.W,1);win(b.W,2);}
 b.jump();b.tick(21);b.jump();b.tick(6);
 assert.equal(b.P.state,'glide');
 return b;
}
function place(b,x,z){
 const {P,W}=b;
 Object.assign(P,{x,y:W.groundAt(x,z)+.065,z,state:'ground',vx:0,vy:0,vz:0});
 b.idle(.22);
}
const press=(b,k)=>{b.IN[k]=1;b.tick();};
test('A single Tailwind launches a beach glide without a match. An air save cannot refill the feather',()=>{
 const b=fly();const {P,W}=b;
 assert.equal(W.feathersLeft(),1);
 press(b,'gust');b.tick(94);
 assert.ok(P.y>11.1);assert.ok(P.vy>8);assert.equal(P.matches,3);
 assert.equal(W.feathersLeft(),0);
 const resumed=new Bot('2027-01-01');
 assert.ok(resumed.W.loadRecord(save(W)));
 assert.equal(resumed.P.state,'glide');assert.equal(resumed.W.feathersLeft(),0);
 assert.equal(resumed.W.trip.tailwind,W.trip.tailwind);
 b.tick(109);press(b,'gust');assert.equal(W.trip.tailwind,0);
 assert.ok(b.S.up.wind>10);
 // A short stop does not refill a second boost.
 place(b,7,172);assert.equal(W.feathersLeft(),0);
 b.idle(1.5);assert.equal(W.feathersLeft(),1);
});
test('Dragon grants two distinct boosts. A dive redirects the gust forward',()=>{
 const normal=fly(true),dive=fly(true);
 for(const b of [normal,dive]){
   assert.equal(b.W.feathersLeft(),2);
   b.IN.sprint=b===dive;b.IN.y=1;
   press(b,'gust');b.tick(101);press(b,'gust');
   assert.equal(b.W.feathersLeft(),1);
 }
 assert.ok(normal.P.y>dive.P.y+3);
 assert.ok(normal.P.z>dive.P.z+3);
 normal.tick(97);press(normal,'gust');assert.equal(normal.W.feathersLeft(),0);
 normal.tick(145);
 assert.ok(normal.P.y>27);
});
test('An aimed blade opens the wet thicket without fire, leaves trees alone and persists through a reload',()=>{
 const b=new Bot(),{P,W}=b;win(W,1);
 place(b,-46.5,80);
 const left=W.PLANTS.filter(h=>h.kind==='thicket'&&!h.gone).length;
 b.face(-58,79);assert.ok(W.quillTarget()?.pieces.length);
 for(const h of W.PLANTS)h.wet=1;
 press(b,'slash');b.tick(16);assert.equal(W.PLANTS.filter(h=>h.gone).length,0);
 b.tick(27);const pieces=W.PLANTS.filter(h=>h.gone);
 assert.ok(pieces.length>=2&&pieces.length<left&&pieces.every(h=>h.kind==='thicket'&&!W.groupOn[h.group]));
 assert.equal(P.matches,3);assert.equal(b.S.struck,0);assert.ok(!W.cFire.some(Boolean));
 const stored=save(W);assert.ok(stored.hedge.length>=2);
 const next=new Bot();assert.ok(next.W.loadRecord(stored));
 assert.ok(pieces.every(h=>!next.W.groupOn[h.group]));
 b.go(-58,79,{time:7,until:()=>b.S.found.includes('thicket')});
 assert.ok(b.S.found.includes('thicket'));
});
test('The string needs a visible and targeted cut, and stays cut when saved before the parcel lands',()=>{
 const b=new Bot(),{W}=b;win(W,1);
 place(b,123,86);b.face(100,86);
 assert.equal(W.quillTarget(),null);press(b,'slash');b.tick(82);
 assert.ok(!W.ROPES[0].cut);
 b.face(128,86);assert.ok(W.quillTarget()?.rope);press(b,'slash');b.tick(24);
 assert.ok(W.trip.cut.to);assert.equal(W.ROPES[0].cut,0);
 b.tick(11);assert.ok(W.ROPES[0].cut);
 const restored=new Bot();assert.ok(restored.W.loadRecord(save(W)));
 assert.equal(restored.W.ROPES[0].cut,1);assert.ok(!restored.W.postBoxFor('parcel').held);
 b.idle(2);
 assert.ok(!W.postBoxFor('parcel').held);assert.equal(b.P.matches,3);
});
test('Guardian posts are reachable, and powers cannot leak to trials or the daily race',()=>{
 const b=new Bot(),{W}=b;win(W,0);win(W,1);win(W,2);
 for(const [i,p] of W.guardiansHome.entries()){
    place(b,p.x,p.z);assert.equal(W.nearestGuardian(),i);assert.ok(W.canChallenge(i));
    assert.ok(W.slopeAt(p.x,p.z)>.85);
    W.trip.kind='daily';assert.equal(W.nearestGuardian(),-1);assert.equal(W.feathersLeft(),0);
    W.trip.kind='adventure';
 }
 place(b,123,86);b.face(128,86);
 W.trip.kind='daily';press(b,'slash');b.tick(100);
 assert.equal(W.ROPES[0].cut,0);assert.equal(W.trip.cut,null);
 W.trip.kind='adventure';W.prepareTrial(1);
 assert.equal(W.maxGusts(),0);assert.ok(!W.hasGift('seal'));
 W.resetRun();W.freshJournal();assert.equal(W.maxGusts(),0);assert.equal(W.trip.spent,0);
});


test('A gust press during unfolding works within 166 ms and expires on an ordinary jump',()=>{
 const b=new Bot();b.idle(.22);win(b.W,0);b.jump();b.tick(16);
 press(b,'gust');b.tick(10);assert.equal(b.W.feathersLeft(),1);
 b.jump();b.tick(2);assert.equal(b.W.feathersLeft(),0);assert.ok(b.W.trip.tailwind>1.44);
 const a=new Bot();a.idle(.22);win(a.W,0);a.jump();a.tick(11);press(a,'gust');a.tick(25);
 a.jump();a.tick(2);assert.equal(a.W.feathersLeft(),1);assert.equal(a.W.trip.tailwind,0);
});
test('A grounded Quillcut can be pressed just before the boots land, with no duplicate cut',()=>{
 const b=new Bot(),{P,W}=b;win(W,1);
 place(b,123,86);b.face(128,86);
 Object.assign(P,{state:'air',y:P.y+.33,vy:-3});
 press(b,'slash');assert.equal(W.trip.cut,null);
 b.tick(14);assert.ok(W.trip.cut);assert.equal(W.trip.queueCut,0);
 b.tick(17);assert.equal(W.ROPES[0].cut,0);
 b.tick(20);assert.equal(W.ROPES[0].cut,1);
 b.tick(58);assert.equal(W.trip.cut,null);
});
