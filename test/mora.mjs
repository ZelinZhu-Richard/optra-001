import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {advance,use} from './high-mail-route.mjs';
import {openNight,playNight,nightHands} from './mora-route.mjs';

const w=boot('2027-01-05'),{trip,P,IN}=w;
const save=()=>w.unpackJourney(w.packJourney(w.snapshot()));
const separation=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const frameState=g=>structuredClone([g,w.moraCore(g),P.x,P.y,P.z,P.state,P.vx,P.vy,P.vz]);
let start;
function load(record){
 IN.sunbow=IN.jump=IN.grab=IN.x=IN.y=IN.drop=0;
 assert.equal(w.loadRecord(record),true);
 return trip.high?.game;
}
function wake(){
 if(!start){
    openNight(w);
    start=save();
    assert.ok(start?.flight.high.game);
 }
 return load(structuredClone(start));
}
function until(check,play=true,n=10400){
 for(let i=0;i<n;i+=2){
    const g=trip.high?.game;
    if(check(g))return g;
    assert.ok(g);
    if(play)nightHands(w);
    advance(w,2);
 }
 assert.fail('did not reach '+check);
}
test('four knocks lead to the two knots, a readable reply, then a permanent invitation',()=>{
 const entry=wake();
 assert.equal(entry.state,'rise');
 const r=playNight(w,{reload:311});
 assert.ok(r.reloads>=14);
 assert.equal(r.wounds.length,0);
 assert.ok(r.stages.has('0-lens')&&r.stages.has('1-lens')&&r.stages.has('0-shift'));
 assert.ok(r.notes.some(([e])=>e==='breaker'));
 assert.ok(r.final.parries>0);
 assert.equal(w.highLog().mora.time,r.final.active);
 assert.equal(w.highLog().mora.clean,true);
 assert.equal(w.highLog().mora.invited,false);
 const v=save();
 assert.equal(load(v).state,'won');
 advance(w,126);use(w);
 for(const line of w.moraEnding){
    assert.deepEqual(w.highRead(),line);
    load(save());
    assert.deepEqual(w.highRead(),line);
    use(w);
 }
 assert.equal(w.highRead(),null);
 load(save());
 assert.equal(w.highLog().mora.wins,1);
 assert.equal(w.highLog().mora.invited,true);
 assert.equal(w.highLog().marks,7);
});
test('a player who skips every close cut can win with short draws and slower input',()=>{
 wake();
 const r=playNight(w,{bowOnly:true,frames:7,draw:36});
 assert.equal(r.final.state,'won');
 assert.ok(r.final.shots>65);
 assert.equal(r.notes.some(([e])=>e==='breaker'),false);
});
test('the low wave can land, the light counter runs out and the door stays open',()=>{
 wake();
 const g=until(g=>g.state==='fall',false,4000);
 assert.equal(g.life,0);
 assert.equal(w.highLog().marks,7);
 assert.equal(w.highLog().mora?.wins||0,0);
 const t=load(save());
 use(w);assert.equal(t.state,'fall');
 advance(w,72);use(w);
 assert.equal(t.life,w.moraLife);assert.equal(t.state,'battle');
 assert.equal(t.clean,false);
 IN.drop=1;advance(w,2);
 assert.ok(!w.inMora());
 assert.equal(w.highChoice(),'Return');
 assert.equal(w.highLog().marks,7);
});
test('a retry from the second knot has no claim on a full clear or clean time',()=>{
 wake();
 until(g=>g.state==='shift');
 assert.ok(w.highLog().mora.second);
 const f=load(save());
 assert.equal(f.state,'shift');
 IN.sunbow=0;IN.x=IN.y=0;
 const lost=until(g=>g.state==='fall',false,5000);
 assert.equal(lost.phase,1);
 advance(w,75);use(w);
 assert.equal(lost.hp,w.moraHP[1]);
 assert.equal(lost.restart,true);
 assert.equal(lost.life,w.moraLife);
 const r=playNight(w,{frames:4,reload:183});
 assert.equal(r.final.state,'won');
 const log=w.highLog().mora;
 assert.equal(log.wins,1);assert.equal(log.time,0);assert.equal(log.clean,false);
 assert.equal(log.second,false);
});
test('sighting a seal has a real midpoint and a wrong shot costs no lights',()=>{
 wake();
 const g=until(g=>g.state==='lens');
 IN.sunbow=0;IN.x=IN.y=0;
 advance(w,151);
 assert.equal(w.moraAligned(g),false);
 IN.sunbow=1;advance(w,79);IN.sunbow=0;advance(w,4);
 const shot=g.bolt;
 assert.ok(shot);
 assert.ok(separation(w.solarArc(shot,shot.span/2),w.moraAperture(g))>1.037);
 advance(w,90);
 assert.equal(g.state,'lens');
 assert.equal(g.life,w.moraLife);
 const mark=until(g=>w.moraSeal(g).aligned);
 assert.ok(w.moraAligned(mark));
 const {x,y,v}=w.moraLocal();
 assert.ok(separation(w.moraPoint(x,y,v),P)<1e-8);
});
test('the same rain, steps and return fire play out from a restored sky',()=>{
 wake();
 const g=until(g=>g.state==='battle'&&w.moraFigure(g)==='rain'&&g.marks.length===2&&!trip.road?.held);
 const before=frameState(g),s=save();
 assert.ok(s.flight.high.game.marks.length);
 const sample=()=>{
    const frames=[];
    for(let j=0;j<297;j++){
       nightHands(w);advance(w,2);
       if(!(j%7))frames.push(frameState(trip.high.game));
    }
    return frames;
 };
 const frames=sample();
 assert.deepEqual(frameState(load(s)),before);
 assert.deepEqual(sample(),frames);
});
test('a malformed signal drops just the encounter, preserving the island and letter',()=>{
 wake();
 const g=until(g=>g.state==='battle'&&w.moraFigure(g)==='rain'&&g.marks.length===2);
 const s=save();
 const log=w.highLog();
 const failures=[
    v=>v.marks[1].x=NaN,v=>v.marks[0].src.y=-1000,v=>v.marks[0].r=-.3,v=>v.marks.splice(0),
    v=>v.marks[0].land++,v=>v.marks[0].at++,v=>v.hp=0,v=>v.life=8,
    v=>v.cut=89,v=>v.age=-1,v=>v.grace=90000,v=>v.tick=1,v=>v.phase=1,
    v=>v.returning={x:1,y:365,z:1,tick:v.tick},v=>v.land={x:99,v:1}
 ];
 for(const fn of failures){
    const bad=structuredClone(g);fn(bad);
    assert.equal(w.moraCopy(bad,log),null,String(fn));
 }
 s.flight.high.game.marks[0].x=800;
 assert.equal(w.loadRecord(s),true);
 assert.ok(!w.inMora());
 assert.ok(w.highOpen());assert.equal(w.highLog().marks,7);
 assert.equal(w.highLog().letter,true);
 assert.equal(w.journal.noon.wins,1);
});
test('a retained bow cannot reopen a finished trial or turn a clue into a victory',()=>{
 wake();
 const old=w.highLog();
 assert.equal(w.highBook({...old,marks:5,mora:{wins:2}}).mora,undefined);
 const log=w.highBook({...old,mora:{wins:-1,time:12345,clean:true,second:17,invited:true}});
 assert.equal(log.mora.wins,0);assert.equal(log.mora.clean,false);assert.equal(log.mora.time,0);
 assert.equal(log.mora.invited,false);assert.equal(log.mora.second,false);
 const g=until(g=>g.state==='battle'&&trip.road?.held);
 assert.equal(g.shots,0);
 IN.drop=1;advance(w,1);
 assert.ok(!w.inMora());assert.equal(w.highLog().marks,7);
 IN.sunbow=0;advance(w,60);
 assert.ok(!trip.road?.arrows.length);
});
