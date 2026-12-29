import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';

const g=boot('2026-12-29');
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const {eddaBook,eddaRead,eddaMoment,eddaInvitation,eddaOffset,eddaOffLine}=
 new Function('g',read('00_util')+`
 const {STEP,sparkLaunch,morrowSeek}=g;
 ${read('52_first_edda')}
 return {eddaBook,eddaRead,eddaMoment,eddaInvitation,eddaOffset,eddaOffLine};`)(g);

function pilot(open,dive,hz,wait){
 const q=g.sparkNew(),f=eddaBook();
 let stamp=Infinity,used=false,opened=false;
 for(let i=1;!q.next&&i<15*hz;i++){
    let tap=false;
    if(!opened&&q.t>=open){tap=true;opened=true;}
    if(i===stamp){tap=true;used=true;}
    const until=Math.floor(120*i/hz);
    while(q.tick<until){
       g.sparkStep(q,{tap,dive},e=>{if(e==='beat')f.beat(q);});
       tap=false;
    }
    const v=eddaMoment(q,f.note);
    if(!used&&stamp===Infinity&&v.ready===2)stamp=i+Math.ceil(hz*wait/1000);
 }
 return {q,note:f.note};
}

test('the silver edge allows a reaction after a manual fold or automatic catch, even in a dive',t=>{
 let flights=0;
 for(const open of [-2,.43,1.13,1.75,2.37,2.71,2.93,Infinity]){
    for(const hz of [12,18,24,30,60,120])for(const dive of [-1,0,1])for(const ms of [130,180,260,310,370,420]){
       const {q,note}=pilot(open,dive,hz,ms);
       const where=[open,hz,dive,ms,note?.stage].join(' / ');
       assert.equal(q.beats,1,where);
       assert.equal(note?.grade,2,where);
       assert.equal(q.marks[0],2,where);
       flights++;
    }
 }
 t.diagnostic(flights+' first stars');
});

test('the accepted beat owns the call, including the late edge and empty cooldowns',()=>{
 const q=g.sparkNew(),book=eddaBook();
 assert.equal(eddaInvitation(q),0);
 while(q.t<2.09){
    g.sparkStep(q,{tap:q.tick===1||q.t>=1.918},e=>{if(e==='beat')book.beat(q);});
 }
 assert.equal(book.note,null);
 assert.equal(eddaMoment(q,null).ready,0);
 while(q.t<4.73)g.sparkStep(q,{tap:true},e=>{if(e==='beat')book.beat(q);});
 assert.equal(book.note.grade,1);
 assert.ok(book.note.stage>3&&book.note.stage<3.125);
 assert.equal(eddaMoment(q,book.note).ready,0);
 assert.equal(eddaInvitation({...q,opened:3.12,t:4.83}),0);
 const off=eddaMoment(q,null);
 for(const d of [-1,1]){
    assert.equal(eddaOffLine({...q,x:2*d,vx:10*d},off),true);
    assert.equal(eddaOffLine({...q,x:2*d,vx:-10*d},off),false);
 }
});

test('a silent, early or perfect greeting replays backwards from the unmodified flight card',()=>{
 for(const open of [-1,.784,2.23,3.133])for(const dive of [-1,1])for(const aim of [2.281,3.324,3.836,4.036,9]){
    const q=g.sparkNew(),tape=g.morrowTape(),book=eddaBook(),poses=[];
    while(q.t<g.sparkLand){
       const tap=!q.open?q.t>=open:!q.beats&&q.t-eddaOffset(q)>=aim||!q.save&&q.t>27.622;
       const cmd={tap,dive,steer:q.next===1?-1:0};
       g.morrowWrite(tape,cmd);
       g.sparkStep(q,cmd,e=>{
          if(e!=='beat')return;
          const snapshot=structuredClone(q);book.beat(q);
          assert.deepEqual(q,snapshot);
       });
       if(q.t>.3&&q.t<7.4&&(q.tick%19===0||q.tick===book.note?.tick)){
          poses.push([q.tick,eddaMoment(q,book.note)]);
       }
    }
    const run=g.morrowIndex(tape);
    assert.deepEqual(run.last,q);
    const bytes=g.morrowPack(run),copy=g.morrowRead(bytes);
    const readBack=eddaRead(copy);
    assert.deepEqual(readBack,book.note);
    assert.equal(eddaRead(copy),readBack);
    assert.deepEqual(g.morrowPack(copy),bytes);
    for(const [tick,picture] of poses.reverse()){
       const frame=g.morrowSeek(copy,tick);
       assert.deepEqual(eddaMoment(frame.q,readBack),picture);
    }
 }
});

test('the two calls and the closing chime sound once, never on a seek or a paused frame',()=>{
 const heard=[];
 const play=new Function('heard','eddaOffset',`
   const CALM=false,hillVoices=fn=>fn(),libraryVoice=small=>heard.push(small?'child':'mother');
   const tine=()=>heard.push('chime'),scaleFor=()=>()=>0,noise=()=>{};
   ${read('71_first_edda')}
   return eddaSalute;`)(heard,eddaOffset);
 for(const open of [.6,1.94,4])for(const board of [null,{}]){
    const q=g.sparkNew(),f={board,spout:eddaBook()};
    while(q.t<5){
       g.sparkStep(q,{tap:!q.open?q.t>=open:!q.beats&&q.t-eddaOffset(q)>=3.44},e=>{if(e==='beat')f.spout.beat(q);});
       if(!q.open||q.tick%7)continue;
       f.spray=eddaMoment(q,f.spout.note);
       play(f,q);play(f,q);
    }
    assert.deepEqual(heard,board?[]:['mother','chime','child']);
    heard.length=0;
 }
});
