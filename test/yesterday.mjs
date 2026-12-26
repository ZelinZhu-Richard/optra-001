import assert from 'node:assert/strict';
import test from 'node:test';
import {boot} from './core.mjs';
import {yesterdayWalkthrough as play} from './yesterday-walk.mjs';
const W=boot();
const eq=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<epsilon,a+' should match '+b);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const mark=r=>W.yesterdayMark(r.q);

test('every face of every accordion keeps its length, width and inverse as it folds',()=>{
 for(const page of W.yesterdayPages){
    const q=W.yesterdayScene(page.id);
    for(const p of page.parts){
       for(let i=0;i<=90;i++){
          const f=W.yesterdayFloor(p,i/90);q.floors[p.i]=f;
          const v=p.kind==='bridge'?.584*p.d:-.37*p.d;
          const u=p.w*.42;
          const a=W.yesterdayWorld(f,u,v),b=W.yesterdayLocal(f,a.x,a.z);
          eq(b.u,u);eq(b.v,v);
          if(p.kind==='bridge'){
             for(let j=0;j<p.count;j++){
                const start=W.yesterdayHinge(q,p.i,j,-1);
                const finish=W.yesterdayHinge(q,p.i,j+1,-1);
                const side=W.yesterdayHinge(q,p.i,j,1);
                eq(dist(start,finish),p.d/p.count);
                eq(dist(start,side),p.w);
             }
             eq(W.yesterdayHinge(q,p.i,p.count).y,p.h);
          }
       }
    }
 }
});
test('all nine pop-ups have a zero-fall input solution at different control rates',()=>{
 for(const pulse of [2,8,14,21])for(let id=0;id<9;id++){
    const {r}=play(W,id,{pulse});
    assert.ok(r.q.done);assert.ok(r.q.stamp>0);assert.equal(r.q.falls,0);
    assert.ok(r.q.copies.length<=W.YDAY_MAX);
 }
});
test('an earlier walk changes when the live courier raises its floor',()=>{
 const r=play(W,2).r;
 const {copies}=r.q;
 const q=W.yesterdayScene(2,copies);
 for(let i=0;i<r.q.tick;i++)W.yesterdayStep(q,0);
 assert.equal(q.actors[0].foot,1);eq(q.actors[0].y,0);assert.equal(q.heard,0);
 assert.equal(r.q.actors[0].foot,1);assert.equal(r.q.heard,3);
 assert.ok(r.q.floors[2].lock);
 eq(r.q.actors[0].y,0); // the key released, the lift returned
 while(r.q.tick>0&&r.q.keys!==3)W.yesterdaySeek(r,r.q.tick-1);
 assert.ok(r.q.actors[0].y>5);
 assert.ok(!q.floors[2].lock);
});
test('two live players cross the first bridge without a recording and both inputs replay',()=>{
 const {r}=play(W,0,{duo:true,pulse:12});
 assert.equal(r.q.copies.length,0);assert.equal(r.q.keys,1);
 const b=W.yesterdayRead(W.yesterdayCode(r));
 assert.ok(b.duo);assert.ok(b.guest.some(v=>v));
 assert.deepEqual(mark(W.yesterdayRestore(b)),mark(r));
});
test('passengers ride the long hand and move with it at takeoff',()=>{
 const samples=[];
 play(W,4,{observe:q=>{
    const f=q.floors[4],a=q.hero;
    if(a.foot===4&&f.progress>.03&&f.progress<.97)samples.push([a.u,a.v,a.x,a.z]);
 }});
 assert.ok(samples.length>280);
 for(const [x,z] of samples){eq(x,samples[0][0]);eq(z,samples[0][1]);}
 assert.ok(samples[0][3]-samples.at(-1)[3]>11);
 const r=play(W,3).r;W.yesterdaySeek(r,0);
 let tick=0;
 while(r.q.floors[3].progress<.44)assert.ok(W.yesterdaySeek(r,++tick));
 const a=r.q.hero;assert.equal(a.foot,3);
 W.yesterdayWrite(r,W.yesterdayWord(0,0,true));
 assert.equal(a.foot,-1);assert.ok(a.vz< -4.7&&a.vy>5);
});
test('a time scrub restores every player and fold, and a new stroke discards only the future',()=>{
 for(const id of [0,1,2,3,4,5,6,7,8]){
    const {r}=play(W,id,{pulse:11});
    const b=W.yesterdayUnpack(W.yesterdayPack(r)),full=mark(r);
    const copy=W.yesterdayRun(id,b.copies);
    const frames=[mark(copy)];
    for(let i=0;i<b.n;i++){
       W.yesterdayWrite(copy,b.live[i]);frames.push(mark(copy));
    }
    for(let j=0;j<59;j++){
       const k=j*1439%frames.length;
       assert.ok(W.yesterdaySeek(r,k));assert.deepEqual(mark(r),frames[k]);
    }
    W.yesterdaySeek(r,r.end);assert.deepEqual(mark(r),full);
    W.yesterdaySeek(r,71);W.yesterdayWrite(r,0);
    assert.equal(r.end,72);assert.equal(r.history.length,3);
    assert.equal(r.q.tick,72);assert.equal(r.q.done,0);
    W.yesterdaySeek(r,b.n);assert.equal(r.q.tick,72);
    assert.deepEqual(mark(W.yesterdayRestore(W.yesterdayUnpack(W.yesterdayPack(r)))),mark(r));
 }
});
test('a packed score can open partway through an intact performance',()=>{
 for(let i=0;i<9;i++){
    const {r}=play(W,i);
    const finish=mark(r);
    W.yesterdaySeek(r,Math.floor(r.end*.71));
    const p=W.yesterdayPack(r,true);
    assert.ok(p.length<420);
    const s=W.yesterdayRestore(W.yesterdayUnpack(p));
    assert.deepEqual(mark(s),mark(r));
    W.yesterdaySeek(s,s.end);assert.deepEqual(mark(s),finish);
 }
});
test('a second and third copy respect the tape budget and undo keeps the right controls',()=>{
 const {r}=play(W,1);W.yesterdaySeek(r,43);
 assert.equal(W.yesterdayDuplicate(r),null);
 const undo=W.yesterdayAgain(r,true);
 assert.equal(undo.q.tick,0);assert.equal(undo.q.copies.length,1);
 assert.deepEqual(r.q.copies[0],undo.q.copies[0]);
 assert.equal(W.yesterdayDuplicate(undo),null);
 const fresh=W.yesterdayAgain(undo,true);assert.equal(fresh.q.copies.length,0);
 const cut=W.yesterdayAgain(r);assert.equal(cut.q.copies.length,2);
 assert.equal(W.yesterdaySeek(cut,NaN),false);
});
test('a thin letter can carry four uncompressed 30-second sticks and reject an extra tick',()=>{
 const words=Uint16Array.from({length:W.YDAY_END},(_,i)=>W.yesterdayWord(.84*Math.cos(i),Math.sin(i),i%43===9));
 const r=W.yesterdayRun(8,[{side:0,words},{side:-.89,words}],true);
 for(const n of words)assert.ok(W.yesterdayWrite(r,n,n));
 assert.equal(W.yesterdayWrite(r,0,0),false);
 const bytes=W.yesterdayPack(r);
 assert.ok(bytes.length>27000&&bytes.length<30720);
 assert.deepEqual(mark(W.yesterdayRestore(W.yesterdayRead(W.yesterdayCode(r)))),mark(r));
});
test('letter imports reject broken counts, invalid controls and duplicate or damaged image chunks',()=>{
 const {r}=play(W,3),data=W.yesterdayPack(r),code=W.yesterdayCode(r);
 const stub=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
 const png=W.stampPng(stub,data);
 assert.deepEqual(mark(W.yesterdayRestore(W.readYesterdayPng(png))),mark(r));
 assert.equal(W.readYesterdayPng(W.stampPng(png,data)),null);assert.equal(W.readYesterdayPng(stub),null);
 assert.equal(W.readFilmPng(png),null);assert.equal(W.readCardPng(png),null);
 for(let i=0;i<data.length;i++){
    const wrong=data.slice();wrong[i]^=91;assert.equal(W.yesterdayUnpack(wrong),null);
 }
 for(const [i,v] of [[0,1],[1,3],[2,2],[3,19],[4,4],[5,2],[7,71],[9,69],[10,7],[12,26],[15,255]]){
    const bad=data.slice();bad[i]=v;
    new DataView(bad.buffer).setUint32(bad.length-4,W.cardCrc(bad,0,bad.length-4));
    assert.equal(W.yesterdayUnpack(bad),null,'bad field '+i);
 }
 for(const wrong of [null,11,code+'=',code+'!',code.slice(0,5),'a'.repeat(42001)])assert.equal(W.yesterdayRead(wrong),null);
});
test('island saves preserve unfinished copies and completed pages, with a ninth behind eight stamps',()=>{
 W.resetRun();W.freshJournal();const b=W.journal.yesterday;
 assert.equal(W.yesterdayUnlocked(b,1),false);
 assert.equal(W.yesterdayCommit(b,play(W,1).r),false);
 for(let i=0;i<8;i++)assert.ok(W.yesterdayCommit(b,play(W,i).r));
 assert.equal(W.yesterdayUnlocked(b,8),true);
 const old=W.yesterdayBook({...b,stamps:127});
 assert.equal(W.yesterdayUnlocked(old,8),false);
 const {r}=play(W,8);W.yesterdaySeek(r,342);
 assert.ok(W.yesterdayCommit(b,r));assert.ok(b.live[8]);
 const raw=W.packJourney(W.snapshot()),before=W.journal.yesterday;
 assert.ok(W.loadRecord(W.unpackJourney(raw)));
 const now=W.journal.yesterday;
 assert.deepEqual(before,now);
 const saved=W.yesterdayRestore(W.yesterdayRead(now.live[8]));
 assert.equal(saved.end,342);assert.deepEqual(mark(saved),mark(r));
 assert.equal(now.star,0);W.yesterdaySeek(r,r.end);
 W.yesterdayCommit(now,r);assert.equal(now.star,1);assert.equal(now.live[8],null);
 const dirty=W.yesterdayBook({live:[b.live[8]],best:[Infinity,-5,1e7],stamps:-1,star:1});
 assert.deepEqual(dirty,W.yesterdayBook());
 const v=W.snapshot();delete v.book.yesterday;
 assert.ok(W.loadRecord(v));assert.deepEqual(W.journal.yesterday,W.yesterdayBook());
});

test('the brass clock can look ahead without saving a single future footstep',()=>{
 for(const p of W.yesterdayPages){
    const {r}=play(W,p.id);
    const clone=W.yesterdayRestore(W.yesterdayRead(W.yesterdayCode(r)));
    let view=null;
    for(let at=0;at<r.end;at+=193){
       W.yesterdaySeek(r,at);
       const before=mark(r),bits=W.yesterdayPack(r,true);
       view=W.yesterdayForecast(r,true,view);
       assert.ok(view.count<=31);
       for(let i=0;i<view.count;i++){
          const step=view.trails[0].points[i].tick;
          W.yesterdaySeek(clone,step);
          for(const a of clone.q.actors){
             const b=view.trails[a.i].points[i];
             eq(dist(a,b),0);assert.equal(a.foot,b.foot);assert.equal(b.keys,clone.q.keys);
          }
       }
       const stopped=W.yesterdayForecast(r,false,view);
       const alt=W.yesterdayRun(p.id,r.q.copies);
       for(let j=0;j<at;j++)W.yesterdayWrite(alt,r.q.live[j]);
       while(alt.q.tick<Math.min(3600,at+300)&&W.yesterdayWrite(alt,0)){}
       assert.deepEqual(W.yesterdayMark(stopped.sim),mark(alt));
       assert.deepEqual(before,mark(r));assert.deepEqual(W.yesterdayPack(r,true),bits);
    }
 }
});

test('the turning page retains its length and never intersects the covers',()=>{
 const stack=[],n=W.yesterdayHinges;
 for(const sign of [1,-1]){
    for(let j=0;j<=200;j++){
       W.yesterdayCurve(j/200,sign,stack);
       eq(stack[0].x,0);eq(stack[0].y,0);
       for(let i=1;i<=n;i++){
          const a=stack[i-1],b=stack[i];
          eq(Math.hypot(a.x-b.x,a.y-b.y),W.yesterdayPaperWidth/n);
          assert.ok(b.y>=-1e-9,'fold at '+j+' is below the cover by '+(-b.y));
       }
       if(j===0)eq(stack[n].x,sign*W.yesterdayPaperWidth);
       if(j===200)eq(stack[n].x,-sign*W.yesterdayPaperWidth);
    }
 }
});

test('shared keyboard hints follow both couriers and restore the bell state on a rewind',()=>{
 for(let id=0;id<9;id++){
    const {r}=play(W,id,{duo:true,pulse:8});
    const answer=W.yesterdayHint(r.q);assert.ok(answer&&answer.length<=90);
    W.yesterdaySeek(r,0);
    const first=W.yesterdayHint(r.q);
    assert.ok(first&&first.length<=90);
    if([2,5,7,8].includes(id))assert.notEqual(answer,first);
    if(id===2){
       assert.match(first,/lift/);
       assert.match(answer,/letter/);
       W.yesterdaySeek(r,Math.round(r.end*.7));assert.match(W.yesterdayHint(r.q),/bridge stays open/);
       W.yesterdaySeek(r,0);assert.equal(W.yesterdayHint(r.q),first);
    }
 }
});
