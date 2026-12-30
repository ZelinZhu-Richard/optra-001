import {boot} from './core.mjs';
import assert from 'node:assert/strict';

export function flyleaf(date='2026-12-25'){
 const w=boot(date);
 w.journal.duels.kite={best:[42,null,null],wins:1,perfect:0};
 return w;
}
// Drive the ordinary aerial inputs. No time, position, heading or
// collision sensor is changed after takeoff. Left, right, upstroke.
export function postmarks(w,draw=()=>{},extra=0){
 const {P,IN}=w;
 if(!w.trip.hawk)assert.ok(w.hawkLaunch());
 const q=w.trip.hawk;
 while(q.tick<14400){
    const wpt=w.hawkTarget(q.to),turn=w.hawkBearing(wpt)-.151*q.turn;
    if(q.tick%10===0)IN.x=q.lit>63||Math.abs(turn)<.178?0:-Math.sign(turn);
    if(q.inside>=0&&w.horiz(P,w.hawkTarget(q.inside))<8.15)IN.jump=1;
    w.step();
    assert.ok(w.trip.hawk);
    draw(q);
    if(q.lit===127&&q.tick-q.at>=extra)break;
 }
 assert.equal(q.lit,127);
 return q;
}
