import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';

const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const W=boot(),{P,IN,STEP,trip}=W;
const {wingmateWindow,wingmatePlace,wingmateCourse,wingmateAlong,wingmateScore,wingmateTravel,
       wingmateClock,wingmateTumble,wingmateCue,wingmateFlash,wingmateClimb,wingmateMessage}=new Function('STEP',
    read('00_util')+read('65_wingmates')+read('81_wingmates')+`
    return {wingmateWindow,wingmatePlace,wingmateCourse,wingmateAlong,wingmateScore,wingmateTravel,
       wingmateClock,wingmateTumble,wingmateCue,wingmateFlash,wingmateClimb,wingmateMessage};
    `)(STEP);
const diff=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);

function lift(day,delay=247){
 W.setWX(W.makeWeather(day));W.resetRun();W.freshJournal();
 trip.kind='adventure';W.onFirstClass(()=>{});
 Object.assign(IN,{x:0,y:0,cam:0,use:1,sprint:0,jump:0});
 for(let j=0;j<1730;j++){
    if(j===72||j===113)IN.jump=1;
    if(j>=delay)IN.y=1;
    W.step(STEP);
    if(trip.classRun?.gates)return trip.classRun;
 }
 throw Error(day+' no course');
}
test('Both wingmates take the existing five seals on the forecast ticks in every season',t=>{
 let steps=0;
 for(let i=0;i<16;i++){
    const day=new Date(Date.UTC(2026,11,25+i*23)).toISOString().slice(0,10);
    const q=lift(day,148+i*6);
    const before=structuredClone(q);
    for(const d of [-1,1]){
       const w=wingmateCourse(q,P,d);
       const seam=wingmateTravel(w,0,P),join=wingmateClimb(d,P,4.2);
       assert.ok(diff(wingmatePlace(d,P,4.2),seam.at)<1e-10);
       for(const k of ['bank','yaw','pitch','span','drive','glow','steer'])assert.equal(seam[k],join[k]);
       for(const g of q.gates){
          const pos=wingmateAlong(w,g.due),x=pos.x-g.x,y=pos.y-g.y-1.234,z=pos.z-g.z;
          assert.ok(Math.abs(x*g.nx+y*g.ny+z*g.nz)<1e-10);
          const dx=(-g.nz*x+g.nx*z)*d;
          assert.ok(dx>g.r*.42&&Math.hypot(x,y,z)<g.r*.66);
          // Match velocity on either side of every turn.
          const a=wingmateAlong(w,g.due-.001),b=wingmateAlong(w,g.due+.001);
          assert.ok(Math.hypot(a.x+b.x-2*pos.x,a.y+b.y-2*pos.y,a.z+b.z-2*pos.z)<1e-6);
       }
       let last=seam.at;
       for(let n=1;n<=w.final+210;n++){
          const p=wingmateTravel(w,n,P);
          assert.ok(Number.isFinite(p.yaw+p.pitch+p.bank+p.span+p.drive+p.glow+p.steer));
          assert.ok(diff(last,p.at)<.441);
          last=p.at;steps++;
       }
    }
    assert.deepEqual(q,before);
 }
 t.diagnostic(steps+' samples');
});
test('A shared seal needs the real hit and both silver limits are inclusive, with no second credit',()=>{
 const q=lift('2026-12-29');
 const g=q.gates[0],n=wingmateWindow;
 assert.equal(n*STEP,.2);
 for(const delta of [-n-1,-n,0,n,n+1]){
    for(const bits of [0,1]){
       const k={...q,tick:g.due+delta};
       const w=wingmateCourse(k,P,1);
       const open=Math.abs(delta)<=n;
       assert.equal(wingmateCue(w,k.tick),open);
       assert.equal(wingmateScore(w,k),false);
       k.next=1;k.bits=bits;
       const shared=open&&bits===1;
       assert.equal(wingmateScore(w,k),shared);
       assert.equal(wingmateScore(w,k),false);
       assert.equal(w.paired,+shared);
       assert.equal(w.bits,+shared);
       assert.equal(w.turn,null);
    }
 }
});
test('Three turns the companion over exactly once, five sends the entire flock on, and a stopped finish still clears the camera',()=>{
 const q=lift('2026-12-26'),w=wingmateCourse(q,P,-1);
 for(const [i,g] of q.gates.entries()){
    Object.assign(q,{tick:g.due,next:i+1,hit:i+1,since:0,bits:(2<<i)-1});
    if(i===4)q.end=STEP;
    assert.ok(wingmateScore(w,q));
    assert.ok(wingmateMessage(w).length);
    assert.equal(w.turn,i<2?null:q.gates[2].due);
 }
 assert.equal(w.bits,31);
 assert.equal(wingmateTumble(w,w.turn),0);
 assert.equal(wingmateTumble(w,w.turn+158),1);
 assert.equal(wingmateMessage(w),'All five together!');
 q.flash=.59;
 assert.equal(wingmateFlash(q),q.flash);
 assert.equal(wingmateClock(q),q.tick);
 q.end=STEP+.6;
 const frozen=structuredClone(q);
 assert.equal(wingmateFlash(q),0);
 assert.equal(wingmateClock(q),q.tick+72);
 assert.deepEqual(q,frozen);
});
test('The same recorded controls give byte-identical journeys with the companion, without it and after a reload on a bend',()=>{
 const run=(side,resume)=>{
    const q=lift('2026-12-29');
    const pilot=structuredClone(q);
    let w=side?wingmateCourse(q,P,side):null;
    W.onFirstClass((event,c)=>{
       if(w&&event==='caught')wingmateScore(w,c);
    });
    const saves=[],track=[];
    for(let j=0;j<q.gates[4].due+90;j++){
       IN.x=W.classBearing(pilot.hand,j*STEP,pilot.axis,pilot.beat);
       IN.y=Math.sqrt(1-IN.x**2);
       W.step(STEP);
       if(w)wingmateTravel(w,wingmateClock(q),P);
       if(j===q.gates[1].due+4||j===q.gates[3].due+1||j===q.gates[4].due+38){
          const text=W.packJourney(structuredClone(W.snapshot()));
          assert.doesNotMatch(text,/wingmate|swallows|paired/);
          saves.push(text);
          if(resume&&saves.length===1){
             assert.ok(W.loadRecord(W.unpackJourney(text)));
             assert.ok(trip.classRun?.gates);w=null;
          }
       }
       if(j%7===2)track.push([P.x,P.y,P.z,P.vx,P.vy,P.vz,P.stam,P.yaw,W.clock,trip.classRun?.bits]);
    }
    assert.equal(W.journal.firstClass.best,5);
    if(w)assert.equal(w.paired,5);
    return {saves,track};
 };
 for(const resume of [false,true]){
    const a=run(0,resume);
    for(const side of [-1,1]){
       const b=run(side,resume);
       assert.deepEqual(a.track,b.track);
       for(let i=0;i<a.saves.length;i++)assert.ok(a.saves[i]===b.saves[i],'save '+i+' side '+side);
    }
 }
 W.onFirstClass(()=>{});
});
