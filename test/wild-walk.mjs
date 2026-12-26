/* Walk the island with a single save. The test exercises the adventure
   as played, including the hill grades, weather, continuity and rewards.
   No placements or changes to courier, journal, time, or attack state. */
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
const here=(b,m)=>{if(process.env.TRACE){b.say(m);console.log(b.log.at(-1));}};
function challenge(b,i){
 const {IN,W,P}=b,wild=W.trip;
 b.idle(.36);b.rest();
 const d=W.wildDens[i];
 b.face(d.x,d.z);
 assert.ok(W.nearWild(),'Approach '+d.name+' on foot');
 assert.ok(W.inviteWild(false));b.idle(3.8);
 const w=wild.wild;
 for(let t=0;t<754&&W.wildEngaged();t++){
    const wing=wild.wing,avoid=w.phase==='wind'||w.phase==='strike',m=w.move;
    b.face(w.x,w.z);
    const advance=m==='moon'||m==='eclipse',wait=m==='crest'||m==='surge';
    IN.x=+(avoid&&!advance&&!wait);IN.y=+(avoid&&advance);IN.sprint=avoid;
    if(w.waves.some(q=>!q.hit&&W.wildNear(P,q)>q.r&&W.wildNear(P,q)-q.r<4.71)&&P.state==='ground')IN.jump=1;
    if(wing?W.waxCanRecall(wing)||W.waxCanCatch(wing):!wild.waxTime&&W.wildOpen(w))IN.wing=1;
    b.tick(13);
 }
 here(b,d.name+' '+w.phase+' '+w.hits+' hits · '+w.perfect+' caught');
 assert.equal(w.phase,'free',d.name);
 b.idle(7.85);
 assert.equal(W.wildFreed(),i+1);
 return [w.real,w.hits,w.perfect];
}
function travel(b,points){
 for(const [x,z] of points){
    const walked=b.go(x,z,{sprint:true,tol:1.1});
    here(b,(walked?'at ':'missed ')+[x,z]);
    assert.ok(walked,'Missed '+x+', '+z);
 }
}
function walk(day){
 let b=new Bot(day);
 const results=[];
 const paths=[
   [[-27,185],[-38,176],[-44,174]],
   [[-65,164],[-87,148],[-108,127],[-125,111],[-142,82],[-152,58],[-151,30],[-152,7]],
   [[-151,-26],[-151,-48],[-145,-77],[-125,-112],[-95,-133],[-82,-156],[-41,-157],[-19,-157],[-8,-136]]
 ];
 for(let i=0;i<3;i++){
    travel(b,paths[i]);
    results.push(challenge(b,i));
    const raw=b.W.packJourney(b.W.snapshot());
    b=new Bot(day);
    assert.ok(b.W.loadRecord(b.W.unpackJourney(raw)));
    assert.equal(b.W.wildFreed(),i+1);
    b.idle(.52);
 }
 assert.ok(b.W.trip.kit);
 const {W,IN,P}=b;
 assert.ok(P.matches<5);
 {
    travel(b,[[-8,-141]]);b.idle(.28);
    b.face(-8,-128);IN.pitch=0;IN.wing=1;b.tick();
    here(b,'Sent');
    for(let i=0;i<392&&W.trip.wing;i++){
       if((W.waxCanRecall(W.trip.wing)&&W.trip.wing.pick)||W.waxCanCatch(W.trip.wing))IN.wing=1;
       b.tick();
    }
    here(b,'The Waxwing returned '+W.journal.wild.fetched);
    assert.equal(P.matches,5);
    assert.ok(W.journal.wild.fetched>0);
 }
 assert.ok(W.trip.kit);assert.equal(b.S.falls,0);
 return {day,results,seconds:b.W.clock,foot:b.S.foot,falls:b.S.falls,light:!!b.S.done,fetch:W.journal.wild.fetched};
}
const n=Number(process.argv[2]||1);
assert.ok(Number.isInteger(n)&&n>0&&n<=366);
const stats={days:0,rescues:0,foot:0,falls:0,catches:0,files:0,fetched:0,slowest:0};
for(let i=0;i<n;i++){
 const day=new Date(Date.UTC(2026,11,25+i)).toISOString().slice(0,10);
 let run;
 try{
    run=walk(day);
 }catch(e){
    console.error('Missed the coastal circuit on',day);throw e;
 }
 stats.days++;
 stats.rescues+=run.results.length;
 stats.files+=run.results.length;
 stats.foot+=run.foot;stats.falls+=run.falls;
 stats.catches+=run.results.reduce((t,q)=>t+q[2],0);
 stats.fetched+=run.fetch;
 stats.slowest=Math.max(stats.slowest,run.seconds);
 if((i+1)%15===0||i===n-1)console.log(JSON.stringify({...stats,day,foot:Math.round(stats.foot),slowest:+stats.slowest.toFixed(2)}));
}
assert.equal(stats.fetched,n);
assert.equal(stats.rescues,n*3);
