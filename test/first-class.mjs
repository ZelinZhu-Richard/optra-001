import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';

const W=boot(),{trip,P,IN,STEP}=W,eps=1e-5;
const duplicate=q=>structuredClone(q);

function beach(day='2026-12-25',kind='adventure'){
 W.setWX(W.makeWeather(day));W.resetRun();W.freshJournal();
 trip.kind=kind;
 Object.assign(IN,{x:0,y:0,cam:0,use:1,sprint:0});
}
function climb(delay=300){
 for(let j=0;j<1520;j++){
    if(j===44||j===79)IN.jump=1;
    if(j>=delay)IN.y=1;
    W.step(STEP);
    if(trip.classRun?.gates)return trip.classRun;
 }
 return null;
}
function fly({pilot='forecast',until=5}={}){
 const q=trip.classRun;
 while(trip.classRun===q&&q.hit<until&&!q.end&&q.tick<2400){
    if(pilot==='keyboard'){
       // Intentionally wait between changes and allow eight directions.
       if(q.tick%24===0){
          const a=Math.round((q.guide||0)*4/Math.PI)*Math.PI/4;
          IN.x=Math.sin(a);IN.y=Math.cos(a);
       }
    }else if(pilot==='forecast'){
       IN.x=W.classBearing(q.hand,q.tick/120,q.axis,q.beat);
       IN.y=Math.sqrt(1-IN.x**2);
    }
    W.step(STEP);
 }
 return q;
}
function archive(){return W.unpackJourney(W.packJourney(duplicate(W.snapshot())));}

test('grate, two jumps and a real launch reveal five fixed seals. Only a pilot moves',()=>{
 beach();
 const events=[];
 W.onFirstClass((event,q)=>events.push([event,q.hit]));
 const q=climb();assert.ok(q);
 const fixed=duplicate(q.gates),wind=duplicate(W.SKY),source=duplicate(P.air);
 const line=W.classCourse(P,trip.thermal);
 assert.deepEqual(line.gates,fixed);
 assert.deepEqual(W.SKY,wind);
 assert.deepEqual(P.air,source);
 let prev=0;
 for(const g of fixed){
    assert.ok(Math.abs(Math.hypot(g.nx,g.ny,g.nz)-1)<eps);
    assert.ok(g.due>prev&&g.due%4===0);
    prev=g.due;
 }
 P.stam=20;
 fly();
 assert.deepEqual(q.gates,fixed);
 assert.equal(q.bits,31);
 assert.ok(P.stam>52&&P.stam<=P.max);
 assert.equal(P.state,'glide');
 assert.deepEqual(events,[['begin',0],['caught',1],['caught',2],['caught',3],['caught',4],['caught',5]]);
 assert.deepEqual(W.journal.firstClass,{best:5,perfect:1,ticks:q.tick});
 assert.equal(archive().flight.classRun,null);
 assert.equal(archive().book.firstClass.perfect,1);
 for(let n=0;n<490;n++)W.step(STEP);
 assert.equal(trip.classRun,null);
 assert.equal(W.journal.firstClass.perfect,1);
 W.onFirstClass(()=>{});
});

test('plane sweep catches a fast crossing, canopy edges and near misses are distinct',()=>{
 const g={x:10,y:30,z:0,nx:1,ny:0,nz:0,r:4,due:100};
 const from={x:2,y:30,z:4},to={x:18,y:30,z:4};
 assert.equal(W.classCross(from,to,g),4);
 assert.equal(W.classCross(to,from,g),Infinity);
 const lane={gates:[g]};
 assert.equal(W.classScore(W.classFlight(from,lane),to,STEP),'caught');
 const here=z=>W.classScore(W.classFlight({...from,z},lane),{x:9.64,y:30,z},STEP);
 assert.equal(here(4.45),'caught');
 assert.equal(here(4.61),null);
 const outside=W.classFlight({...from,z:6},lane);
 assert.equal(W.classScore(outside,{...to,z:6},STEP),'missed');
 assert.equal(outside.hit,0);assert.equal(outside.next,1);
});

test('a closed wing, races and postcards never obtain extra stamina',()=>{
 for(const mode of ['postcard','daily','trial']){
    beach('2026-12-25',mode);assert.equal(climb(),null);
    assert.equal(W.journal.firstClass.best,0);
 }
 beach();climb();
 IN.jump=1;W.step(STEP);
 assert.equal(P.state,'air');assert.equal(trip.classRun,null);
 beach();climb();
 trip.trial=1;W.firstClassStep(STEP);
 assert.equal(trip.classRun,null);
});

test('flight and results survive a portable file with no borrowed references',()=>{
 beach();
 for(let j=0;j<112;j++){
    if(j===44||j===79)IN.jump=1;
    W.step(STEP);
 }
 const armed=archive();assert.equal(armed.flight.classRun?.armed,trip.classRun.armed);
 assert.ok(W.loadRecord(armed));assert.ok(trip.classRun);
 IN.y=1;
 for(let n=0;n<1000&&!trip.classRun?.gates;n++)W.step(STEP);
 const before=fly({until:2});
 const s=archive(),copy=duplicate(s.flight.classRun);
 assert.equal(copy.bits,3);assert.equal(copy.hit,2);
 before.gates[1].x=-9999;
 assert.ok(W.loadRecord(s));
 assert.equal(P.state,'glide');
 assert.deepEqual(trip.classRun.gates,copy.gates);
 assert.equal(trip.classRun.tick,copy.tick);
 s.flight.classRun.gates[4].y=-9999;
 assert.deepEqual(trip.classRun.gates,copy.gates);
 assert.equal(fly().bits,31);
 const after=archive();
 assert.ok(W.loadRecord(after));
 assert.equal(trip.classRun,null);
 assert.equal(W.journal.firstClass.perfect,1);
});

test('discard a damaged seal course independently of the flight and older journal',()=>{
 beach();climb();fly({until:2});
 const s=archive(),clean=s.flight.classRun;
 for(const edit of [
   q=>q.gates.pop(),q=>q.gates[0].r=900,q=>q.gates[1].y=NaN,q=>q.gates[3].due=116,
   q=>q.gates[4].nz=8,q=>q.gates[2].x=-500,q=>q.bits=31,q=>q.hand=0,
   q=>q.hit=3,q=>q.tick=9000,q=>q.beat=-10,q=>q.axis=Infinity,q=>q.next=5
 ]){
    const v=duplicate(clean);edit(v);
    assert.equal(W.readFirstClass(v,s.P,s.book.firstClass),null);
 }
 const bad=duplicate(s);
 bad.flight.classRun.bits=16;
 assert.ok(W.loadRecord(bad));assert.equal(P.state,'glide');assert.equal(trip.classRun,null);
 assert.equal(W.journal.firstClass.best,2);
 delete s.flight.classRun;delete s.book.firstClass;
 assert.ok(W.loadRecord(s));assert.equal(P.state,'glide');
 assert.deepEqual(W.journal.firstClass,{best:0,perfect:0,ticks:0});
 assert.deepEqual(W.readClassBook({best:3,ticks:170,perfect:500}),{best:3,perfect:0,ticks:0});
});

test('the gold route needs steering, and a delayed eight-way pilot can follow it',()=>{
 beach();climb();fly({pilot:'straight'});
 assert.ok(W.journal.firstClass.best<5);
 for(const seed of ['2026-12-25','2026-12-27','2027-03-14','2027-06-30']){
    beach(seed);climb();
    const q=fly({pilot:'keyboard'});
    assert.equal(q.bits,31,seed);
 }
});

test('fixed-step sweep in crosswinds, train wake and the inward sea current',t=>{
 const count=Math.min(365,Math.max(0,Number(process.env.DECKLE_SEALS)||0));
 const dates=count?Array.from({length:count},(_,i)=>new Date(Date.UTC(2026,11,25+i)).toISOString().slice(0,10)):
   ['2027-02-09','2027-03-14','2027-08-04','2027-09-22','2027-11-18'];
 let n=0,held=0;
 for(const date of dates)for(const delay of [40,300,860]){
    beach(date);
    assert.ok(climb(delay),date+' launch at '+delay);
    if(date==='2027-03-14'&&delay===860){
       fly({until:2});
       assert.ok(W.loadRecord(archive()));
    }
    const q=fly();
    assert.equal(q.bits,31,date+' forward at '+delay);
    assert.equal(q.hit,5);n++;
    if(count){
       beach(date);climb(delay);
       if(fly({pilot:'keyboard'}).bits===31)held++;
    }
 }
 t.diagnostic(n+' forecast courses cleared'+(count?', '+held+' perfect on a 200 ms eight-way stick':''));
 if(count)assert.ok(held>=n*.965);
});

test('Second Thought moves Tuck without awarding a seal for the jump through time',()=>{
 beach();W.journal.yesterday.star=1;
 const q=climb();fly({until:2});
 assert.ok(W.thoughtStart());W.thoughtWind(.38);
 assert.ok(W.thoughtChoose());
 assert.equal(P.state,'glide');assert.equal(q,trip.classRun);
 assert.equal(q.hit,2);
 assert.deepEqual(q.prev,{x:P.x,y:P.y,z:P.z});
 assert.equal(q.bits,3);
 assert.equal(W.journal.firstClass.best,2);
});

function connection(i,leap=true){
 if(i<852)return W.postcardActs[5].pilot(i);
 if(i<1105)return W.cardWord(0,1,false,false,true);
 if(!leap||i<1200)return 0;
 return W.cardWord(0,1,i===1830||i===1866,false,i<1830);
}
test('Through ticket stamps the real landing carriage, exactly once across a roof save',()=>{
 beach('2026-12-27');
 const changes=[];
 W.onFirstClass(type=>{if(type==='change')changes.push(W.caravan.rider.car);});
 for(let i=0;i<1300;i++){
    const word=connection(i,false);
    IN.cam=0;IN.x=W.cardAxis(word);IN.y=W.cardAxis(word>>5);
    IN.sprint=!!(word&4096);IN.jump=word>>10&1;IN.use=word>>11&1;
    W.step();
    if(i===1103)assert.ok(!W.journal.firstClass.changes);
    if(i===1104){
       assert.equal(W.caravan.rider.car,5);assert.equal(trip.classRun,null);
       assert.equal(W.journal.firstClass.changes,1);
       assert.ok(W.caravan.through);
    }
 }
 const position={...W.caravan.rider};
 assert.ok(W.loadRecord(archive()));
 assert.equal(W.caravan.rider.car,position.car);
 assert.ok(Math.abs(W.caravan.rider.u-position.u)<1e-6);
 for(let i=0;i<240;i++)W.step();
 assert.deepEqual(changes,[5]);
 assert.equal(W.journal.firstClass.best,2);
 assert.equal(W.journal.firstClass.car,6);
 assert.equal(W.journal.firstClass.changes,1);
 assert.equal(W.journal.firstClass.perfect,0);
 W.onFirstClass(()=>{});
});

test('one alternate tape can dive, ride, run to the crown and use the gills to take off',()=>{
 const index=5,act=W.postcardActs[index];
 const words=Uint16Array.from({length:act.length},(_,i)=>connection(i));
 const packed=W.packCard(index,words,1105),film=W.unpackCard(packed);
 assert.ok(packed.length<100);
 const reel=W.makePostcard(index,film.words),r=W.caravan;
 reel.seek(1104);assert.equal(r.rider,null);assert.equal(reel.score.seals,2);
 reel.seek(1105);assert.equal(r.rider.car,5);assert.equal(reel.score.change,1105);
 reel.seek(1829);assert.equal(r.rider.car,8);
 let best=0;
 while(reel.tick<act.length){reel.advance();best=Math.max(best,P.air.y);}
 assert.ok(best>15);
 assert.equal(P.state,'glide');assert.ok(P.y>69);
 const end=[P.x,P.y,P.z];
 for(const moment of [1782,1103,1107,536,1856,2044,1275]){
    reel.seek(moment);
    assert.equal(W.journal.firstClass.changes||0,+(moment>=1105));
    assert.equal(!!r.rider,moment>=1105&&moment<=1830);
    reel.seek(act.length);
    assert.equal(W.journal.firstClass.changes,1);
    assert.equal(reel.score.stamps,3);
    assert.ok(Math.hypot(P.x-end[0],P.y-end[1],P.z-end[2])<eps);
 }
 W.makePostcard(0);
 assert.equal(trip.firstPost,false);
 assert.equal(W.journal.firstClass.changes,undefined);
});
