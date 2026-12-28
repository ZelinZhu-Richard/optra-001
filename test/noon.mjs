import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {dialWalk,lionRoute,postNoon} from './noon-route.mjs';
import {rookPost} from './rook-v1.mjs';

const w=boot(),{trip,P,IN}=w;
const steps=n=>{for(let i=0;i<n;i++)w.step();};
const fresh=(level=1)=>{
 assert.ok(w.visitNoon(level,true));return trip.noon;
};
test('The dial is voluntary, on the original island and outside the starting view of the trail',()=>{
 w.resetRun();w.freshJournal();steps(4);
 assert.equal(w.startNoon(),false);
 assert.equal(w.noonOpen(),false);
 assert.equal(w.mapGoal('oriel'),w.noonDial);
 dialWalk(w);steps(100);
 assert.ok(!w.noonOpen()&&!w.knowsBeat());
 assert.ok(!w.startNoon(-1)&&!w.startNoon(3)&&!w.startNoon('1'));
 P.match=4;assert.ok(!w.startNoon());P.match=0;
 assert.ok(w.startNoon());
 assert.ok(!w.startNoon());
 const n=trip.noon;
 assert.equal(n.scene,'entry');assert.ok(w.skipNoon());
 assert.equal(n.scene,'fight');assert.ok(!w.skipNoon());
 assert.ok(w.knowsBeat());
 const x=P.x,z=P.z;
 w.closeNoon();assert.equal(P.x,x);assert.equal(P.z,z);
 assert.ok(!w.knowsBeat()&&!w.journal.noon&&!('noon' in w.snapshot()));
 assert.equal(w.journal.duels.seal,undefined);
});
test('Rehearsal is a separate trip with no island marks. Every act opens and closes.',()=>{
 const n=fresh(0);
 IN.nock=1;
 for(let i=0;i<120*90&&!w.noonEnded(n);i++){
    if(n.bow>.63)IN.nock=0;else IN.nock=1;
    w.step();
 }
 assert.equal(n.scene,'won');assert.equal(n.knots,3);
 assert.ok(n.stats.white>=23);assert.ok(!w.journal.noon);
 assert.ok(w.noonPractice()&&w.repeatNoon(2));
 assert.equal(trip.noon.level,2);
 steps(120*24);
 assert.equal(trip.noon.scene,'lost');assert.ok(trip.noon.wrong);
 assert.ok(!w.journal.noon&&w.repeatNoon());
 assert.equal(trip.noon.act,0);
});
test('No one has to unlock or forfeit the Rookery Upstroke to use the borrowed beat',()=>{
 const n=fresh();IN.jump=1;steps(29);IN.jump=1;steps(8);
 assert.ok(w.canBeat());
 const before=P.stam;IN.grab=1;w.step();
 assert.ok(P.stam<before-5&&trip.beat===w.beatSpan&&trip.beaten);
 assert.equal(n.stats.beats,1);assert.ok(!w.canBeat());
 w.closeNoon();
 assert.ok(!trip.beat&&!trip.beaten&&!w.knowsBeat());
 assert.ok(w.loadRecord(w.unpackJourney(rookPost)));
 assert.ok(w.knowsBeat()&&!w.noonOpen());
 assert.ok(!w.journal.noon);
});
test('The white window rewards a measured release. Holding continues the slower volley.',()=>{
 const n=fresh();
 const health=n.life;
 IN.slash=1;steps(79);assert.equal(n.life,health-1);
 IN.nock=1;steps(83);assert.equal(w.noonDraw(n),'white');
 IN.nock=0;steps(70);
 assert.equal(n.life,health-6);
 assert.equal(n.stats.white,1);
 IN.nock=1;steps(185);assert.ok(n.stats.shots>=3&&n.life<=health-9);
 assert.ok(n.stats.hits>=3);
});
test('Dash timing distinguishes a return, a dodge and a hit on the same footprint',()=>{
 for(const [offset,kind] of [[.11,'parry'],[.31,'dodge'],[-1,'hurt']]){
    const n=fresh();const m=w.noonCast(n,'paw');
    while(m.elapsed<m.wind+.011){
       if(offset>0&&m.elapsed>m.wind-offset&&!n.dash)IN.wing=1;
       w.step();
    }
    const p=kind==='parry',d=kind==='dodge';
    assert.equal(n.stats.parries,+p);assert.equal(n.stats.dodges,+d);
    assert.equal(n.stats.hurt,+(!p&&!d));
    if(p)assert.ok(n.slow>0&&n.flying.some(q=>q.kind==='return'));
    steps(110);
    assert.equal(n.life,w.noonLife(n)-(p?5:0));
 }
});
test('All six forecasts have physical bounds and the same live and spent zones as their impacts',()=>{
 for(const name of Object.keys(w.noonAttacks)){
    const n=fresh(),m=w.noonCast(n,name);
    assert.ok(w.noonPattern(n).every(s=>!w.noonZone(s).live));
    const z=w.noonPattern(n)[0];
    assert.ok(z&&z.lock>1);
    let hit=false;
    for(let j=0;j<1100&&m===n.move;j++){
       const before=n.stats.hurt;
       w.step();
       if(n.stats.hurt>before){
          const spent=w.noonPattern(n).find(q=>q.spent);
          assert.ok(spent&&!w.noonZone(spent).hit);
          assert.ok(w.noonZone({...spent,spent:false}).hit);
          assert.ok(!w.noonZone({...spent,spent:false},{x:P.x,z:P.z,y:P.y+45}).hit);
          hit=true;break;
       }
    }
    assert.ok(hit,name);
 }
});
test('The paw meets the mark and an arrow that misses the clasp deals no damage',()=>{
 const n=fresh(),m=w.noonCast(n,'paw');
 m.elapsed=m.wind;
 const b=w.noonPose(n),p=w.noonFoot(n,b,m.side);
 assert.ok(Math.hypot(p.x-m.x,p.z-m.z)<1e-6);
 const t=w.noonTarget(n),a=w.noonArrow(n,'white');
 assert.equal(n.stats.hits,0);assert.ok(a.span>.1);
 a.vx+=392;
 steps(130);
 assert.equal(n.stats.hits,0);assert.equal(n.life,w.noonLife(n));
 assert.ok(Number.isFinite(t.y));
});
test('A volley sends Tuck aloft and a neutral glider stays in the eye of the wind',()=>{
 const n=fresh();n.charge=12;IN.gust=1;w.step();
 assert.equal(n.charge,0);assert.equal(P.state,'glide');
 assert.equal(n.stats.storms,1);
 steps(450);
 assert.ok(n.life<=w.noonLife(n)-8);
 assert.ok(Math.hypot(P.x-w.noonDial.x,P.z-w.noonDial.z)<10);
 assert.ok(!n.stock&&!n.shower);
});
test('Archives reject impossible steps, phases, lights and oversized arrays without losing earlier letters',()=>{
 w.resetRun();w.freshJournal();dialWalk(w);assert.ok(w.startNoon(1,true));
 IN.nock=1;steps(82);IN.nock=0;steps(3);IN.wing=1;w.step();
 assert.ok(trip.noon.dash&&trip.noon.flying.length);
 w.noonCast(trip.noon,'teeth');postNoon(w);
 const save=w.snapshot();assert.ok(save.noon);
 for(const mutation of [
    n=>n.version++,n=>n.scene='won',n=>n.life=-1,n=>n.dash.dx=1e12,
    n=>n.move.kind='constructor',n=>n.move.teeth.length=12,
    n=>n.flying[0].vx=Infinity,n=>n.flying[0].kind='toString',n=>n.flecks.length=48,
    n=>n.shower=Infinity,n=>n.level=3,n=>n.act=4,n=>n.stats.shots=-1
 ]){
    const s=structuredClone(save);mutation(s.noon.n);
    assert.ok(w.loadRecord(s));
    assert.ok(!w.noonOpen(),String(mutation));
    assert.deepEqual(w.STAT.found,save.S.found);
    assert.ok(!w.journal.noon);
 }
});
test('An uninterrupted route and the same fight with frequent archive round trips end on the very same tick',()=>{
 const dry=lionRoute('2026-12-28'),ink=lionRoute('2026-12-28',1,71);
 assert.ok(ink.letters>60);assert.equal(ink.i,dry.i);assert.deepEqual(ink.n,dry.n);
 assert.deepEqual(ink.trail,dry.trail);
});
