import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
const game=boot('2026-12-29');
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const parts=`const {STEP,morrowSeek}=game;
 const {sin,cos,PI}=Math,TAU=2*PI,sat=t=>Math.max(0,Math.min(1,t)),ss=(a,b,t)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u);};`;
const api=new Function('game',parts+'\n'+read('52_first_reply')+
 '\nreturn {replyAsk,replyLast,replySilver,replyWindow,replyBook,replyRead,replySeat};')(game);
const {replyAsk,replyLast,replySilver,replyBook,replyWindow,replyRead,replySeat}=api;
function dive(side,aim,pace=0,early=false){
 const q=game.sparkNew(),tape=game.morrowTape(),live=replyBook();
 let strikes=0,last=0;
 const course=[];
 while(q.t<game.sparkLand){
    const tap=q.t<0&&q.tick===3||early&&q.t>=12.61&&q.t<12.72||q.t>=aim&&q.t<17.25&&q.tick%2===0||q.t>27.54&&!q.save;
    const input={steer:side*(q.next===1?.23:0),dive:pace,tap};
    game.morrowWrite(tape,input);
    game.sparkStep(q,input,e=>{
       if(e!=='beat')return;
       const snapshot={...q};
       live.beat(q);assert.deepEqual(q,snapshot);
       if(replyWindow(q.t))strikes++;
    });
    if(live.note)last||=live.note.tick;
    if(q.t>11&&q.t<22&&q.tick%6===0)course.push({q:{...q},picture:replySeat(q,live.note,false)});
 }
 const run=game.morrowIndex(tape);
 assert.deepEqual(run.last,q);
 return {live,run,course,strikes,last};
}
test('only an accepted wingbeat in the invitation can turn the letter',()=>{
 assert.equal(replyWindow(replyAsk-.001),0);
 assert.equal(replyWindow(replyAsk),1);
 assert.equal(replyWindow(replySilver),2);
 assert.equal(replyWindow(replyLast),1);
 assert.equal(replyWindow(replyLast+.001),0);
 const {live,strikes,last}=dive(1,replyAsk);
 assert.equal(strikes,2);
 assert.equal(live.note.tick,last);
 assert.equal(live.note.grade,1);
 const short=dive(-1,replyAsk,0,true);
 assert.ok(short.live.note.tick>last+78,'held strokes cannot cancel the cooldown');
 assert.equal(dive(-1,16.1).live.note,null);
});
test('the duet plays exactly backwards, including old rival cards, without an added tape field',()=>{
 for(const side of [-1,1])for(const aim of [13.13,14.16,15.12,Infinity])for(const pace of [-1,0,1]){
    const {run,live,course}=dive(side,aim,pace);
    assert.deepEqual(live.note?.grade,aim===Infinity?undefined:aim===14.16?2:1);
    assert.equal(run.last.side,side);
    const bytes=game.morrowPack(run);
    const rival=game.morrowRead(bytes);
    const twin=replyRead(rival);
    assert.deepEqual(twin,live.note);
    assert.equal(twin,replyRead(rival));
    assert.deepEqual(game.morrowPack(rival),bytes);
    for(const {q,picture} of course.reverse()){
       const frame=game.morrowSeek(rival,q.tick);
       assert.deepEqual(replySeat(frame.q,twin,false),picture);
    }
 }
});
test('both sides tuck, turn exactly once and clear the fourth ring before steering for the fifth',()=>{
 for(const side of [-1,1])for(const pace of [-1,0,1]){
    const {run,live}=dive(side,replyLast-.03,pace);
    assert.ok(live.note);
    let angle=0;
    for(let i=0;i<186;i++){
       const frame=game.morrowSeek(run,live.note.tick+i).q;
       const v=replySeat(frame,live.note,false),calm=replySeat(frame,live.note,true);
       assert.ok(v&&calm);
       assert.equal(calm.arc,0);assert.equal(calm.turn,0);
       const step=side*v.turn-angle;
       assert.ok(step>=-1e-7&&step<.109);
       angle=side*v.turn;
       if(frame.t>=16.7)assert.equal(v.arc,0);
    }
    assert.equal(angle,Math.PI*2);
 }
});
