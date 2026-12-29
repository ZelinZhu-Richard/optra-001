import assert from 'node:assert/strict';
import test from 'node:test';
import {Bot} from './bot.mjs';
import {readFileSync} from 'node:fs';

const b=new Bot('2026-12-29'),{P:p,W:w,IN:h}=b;
const save=()=>w.packJourney(w.snapshot()),load=v=>assert.ok(w.loadRecord(w.unpackJourney(v)));
const point=()=>[p.x,p.y,p.z,p.vx,p.vy,p.vz,p.yaw,p.state,p.stam,p.matches,w.STAT.t,
    w.STAT.glide,w.trip.sling?.roll,w.trip.sling?.tick,w.trip.sling?.dive];
function fresh(side=-1,save=2){
 w.resetRun();w.journal.wick={fall:{side,save,caught:3,perfect:2}};w.journal.duels={};
}
function go(side,save){
 fresh(side,save);
 assert.ok(w.slingStart(true));
 assert.equal(w.trip.sling.dive,1);assert.equal(w.trip.sling.tick,0);
 assert.equal(p.state,'air');
}
const source=readFileSync(new URL('../src/74_first_swoop.js',import.meta.url),'utf8');
const invite=calm=>new Function('CALM','crewV','THREE','firstDiveSound',
 source+'\nreturn {callDive,offerDive,diveAhead};')(calm,()=>({}),{Quaternion:class{}},()=>{});

test('only a bird freed by hand offers the red thread above the beach',()=>{
 const flight=()=>({q:{manual:true,t:32.4}});
 const k=invite(false);
 const guide=flight();guide.paused=true;
 for(const t of [28.1,31.1,32.8,33.831,33.84]){
    guide.q.t=t;assert.equal(k.diveAhead(guide),t<=33.831);
    assert.equal(k.offerDive(guide),false);
 }
 for(const sub of ['rehearsal','paused','drill','board','race']){
    const f=flight();f[sub]=true;k.callDive(f);
    assert.ok(!f.dive);assert.ok(!k.offerDive(f));
 }
 const f=flight();f.q.manual=false;assert.ok(!k.offerDive(f));
 assert.ok(!invite(true).offerDive(flight()));
 for(const t of [27.44,31.205,33.832,34.6,37.7]){
    const f=flight();f.q.t=t;assert.ok(!k.offerDive(f));
 }
 for(const t of [31.206,31.38,32.1,33.831]){
    const f=flight();f.q.t=t;
    const before=JSON.stringify(f.q);
    assert.ok(k.offerDive(f));k.callDive(f);
    const shot=f.dive;
    assert.ok(!k.offerDive(f));k.callDive(f);assert.equal(f.dive,shot);
    assert.equal(shot.at,t);assert.equal(before,JSON.stringify(f.q));
 }
});
test('the thread catches the glider at speed, rounds the post and rejoins the roll',()=>{
 const u=w.sparkSplice(w.sparkLand,1),v=w.sparkSplice(w.sparkLand-w.STEP,1);
 for(const side of [-1,1])for(const grade of [-1,1,2])for(const roll of [0,151,212,222,252,259]){
    go(side,grade);
    assert.ok(Math.abs((u.z-v.z)/w.STEP-p.vz)<.35);
    assert.ok(Math.abs((u.y-v.y)/w.STEP-p.vy)<.66);
    const q=w.trip.sling;
    while(w.trip.sling){
       if(q.tick+1===roll)h.jump=1;
       b.tick();
       const i=q.tick;
       if(i<205){
          assert.ok(Math.hypot(p.vx,p.vy,p.vz)<23);
          assert.ok(!w.nearSurface(p.x,p.y+.46,p.z,.398),'boots '+i);
          assert.ok(!w.nearSurface(p.x,p.y+1.21,p.z,.428),'head '+i);
          assert.ok(p.y-w.groundAt(p.x,p.z)>1.45);
       }
       if(i>=204)assert.deepEqual(w.slingPlace(q),w.slingPlace({...q,dive:undefined}));
    }
    assert.equal(w.slingGrade(q),w.slingWindow(roll));
    assert.equal(p.state,'ground');assert.equal(w.nearestGuardian(),0);
    assert.equal(p.matches,3);assert.equal(w.STAT.struck,0);assert.equal(w.STAT.glide,0);
 }
});
test('every airborne tick, including the instant the letter closes, restores the same position and next step',()=>{
 for(const tap of [0,177,216]){
    go();const states=[],frames=[];
    for(let j=0;j<=w.slingSpan;j++){
       if(j===tap&&j)h.jump=1;
       if(j)b.tick();
       frames[j]=point();
       if(j<w.slingSpan)states[j]=save();
    }
    for(let j=0;j<states.length;j++){
       load(states[j]);assert.deepEqual(point(),frames[j],String(j));
       if(tap===j+1)h.jump=1;
       b.tick();assert.deepEqual(point(),frames[j+1]);
    }
 }
});
test('a release on the very first tick opens the glider and a bad record cannot create a shortcut',()=>{
 for(const tick of [0,1,13,74,136,173,199]){
    go();if(tick)b.tick(tick);
    const v=save();
    h.drop=1;b.tick();assert.equal(p.state,'glide');
    assert.equal(w.trip.sling,null);assert.equal(p.matches,3);
    for(const fields of [{x:.05},{dive:2},{dive:false},{dive:'1'},{dive:undefined},{z:186.99},{y:10}]){
       const copy=w.unpackJourney(v);
       Object.assign(copy.flight.sling,fields);
       assert.ok(w.loadRecord(copy));
       assert.ok(!w.trip.sling);
    }
 }
 fresh();p.x=.482;
 assert.equal(w.slingStart(true),false);
 assert.ok(w.slingStart());
});
