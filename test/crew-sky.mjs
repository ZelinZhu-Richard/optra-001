import test from 'node:test';
import assert from 'node:assert/strict';
import {flight} from './crew-sky-flight.mjs';

// Compare the whole graph including events, actor queues, hit stop,
// body attachments, effect positions, moving marks, and story poses.
function snapshot(q){
 const {field,book,watchTape,onSample,...s}=q;
 const {field:base,onTick,skip,practice,...w}=q.alba;
 return structuredClone({...s,alba:w});
}
for(const [name,opts,modes] of [
 ['open sky',{},'arrive duel change duel lift duel quiet won'],
 ['letter',{skip:true,home:true,level:0},'arrive duel change duel quiet home won'],
 ['defeat',{idle:true,level:2,skip:true},'arrive duel lift duel lift duel lost retry'],
 ['storm',{level:2},'arrive duel change duel quiet won']
]){
 test('Second Sky restores every crossing and the last frame · '+name,()=>{
    const f=flight(opts),{q,C,w}=f,points=new Map();
    f.run({...opts,check(){
       if(w.moment<=1||q.real%1081===172)points.set(q.real,snapshot(q));
    }});
    const b=q.watchTape;
    assert.equal(b.closed,true);
    assert.equal(b.end,q.real);
    assert.equal(b.scenes.map(e=>e.mode).join(' '),modes);
    assert.equal(b.start,0);
    assert.ok(b.marks.some(m=>m.kind==='tell'));
    if(name==='storm')assert.ok(q.real>12000);
    const before=snapshot(q),book=structuredClone(q.book);
    let v;
    for(const page of b.pages){
       // Consecutive seeks reuse the cursor and cross page boundaries.
       // Comparing against the next page also covers skipped dialogue.
       v=C.crewWatchSeek(q,v,page.tick);
       assert.deepEqual(snapshot(v),snapshot(page.state),'page '+page.tick);
    }
    for(const [t,state] of [...points].reverse()){
       v=C.crewWatchSeek(q,v,t);
       assert.deepEqual(snapshot(v),state,'rewound to '+t);
       assert.equal(v.alba.keeper,v.carbon.boss);assert.equal(v.foes[0],v.alba.keeper);
       assert.equal(v.alba.onTick,C.crewAlbaStory);
       assert.notEqual(v.field,q.field);
       assert.notEqual(v.field.floor,q.field.floor);
       assert.notEqual(v.field.nests,q.field.nests);
       assert.deepEqual(C.crewMorningAt(v),C.crewMorningAt({...v,field:q.field}));
       assert.equal(v.book.hand,v.hand);
       assert.notEqual(v.book,q.book);
       assert.notEqual(v.alba.pose,w.pose);
       assert.equal(v.field.paper.advance,null);assert.equal(v.field.paper.follow,null);
    }
    v=C.crewWatchSeek(q,null,b.end+900);
    assert.deepEqual(snapshot(v),before);
    assert.equal(C.crewAlbaCredit(q.book,v),false);
    const original=v.heroes[0].hp;
    const partner=v.roster[4];
    partner.hp=original===22?23:22;
    assert.equal(v.roster[0].hp,partner.hp);
    assert.deepEqual(q.book,book);
    assert.deepEqual(snapshot(q),before);
    assert.equal(C.crewAlbaCredit(q.book,q),w.mode==='won');
    assert.equal(C.crewAlbaCredit(q.book,q),false);
    const tape=structuredClone(b);
    for(let i=0;i<520;i++)C.crewStep(q);
    assert.deepEqual(b,tape,'result idle must neither extend nor alter footage');
    assert.deepEqual(snapshot(C.crewWatchSeek(q,null,b.end)),before);
 });
}
test('a long flight rolls off whole pages, clips chapters and keeps its oldest usable tick',()=>{
 const {C,q,w}=flight({opts:{arrive:false,wait:41000},level:2});
 for(let i=0;i<38411;i++)C.crewStep(q);
 const b=q.watchTape;
 assert.equal(w.mode,'duel');
 assert.equal(b.pages.length,C.CREW_SKY_PAGES);
 assert.equal(b.start,b.pages[0].tick);
 assert.ok(b.start>1728);
 assert.ok(!b.older);
 assert.ok(b.end-b.start<=36000);
 assert.deepEqual(b.scenes.map(s=>s.mode),['duel']);
 assert.ok(b.marks.every(e=>e.t>=b.start));
 const first=C.crewWatchSeek(q,null,-1);
 assert.equal(first.real,b.start);
 assert.deepEqual(snapshot(first),snapshot(b.pages[0].state));
 assert.deepEqual(snapshot(C.crewWatchSeek(q,first,b.end)),snapshot(q));
});

test('the beginning, intermission and secret ending return control at a legal beat',()=>{
 const {C,q,run}=flight({home:true,level:0});
 run({skip:true});
 const b=q.watchTape;
 const cut=m=>b.scenes.find(s=>s.mode===m).t;
 const last=cut('quiet')-240;
 const moments=[[0,1728],[1350,1728],[1946,1946],[cut('change')+244,cut('change')+684],
    [cut('home')+27,last],[q.real,last],[q.real+550,last]];
 for(const [t,at] of moments){
    const r=C.crewAfterRace(q,t);
    assert.equal(r.at,at);
    assert.equal(r.q.alba.mode,'duel');
    assert.equal(r.q.alba.practice,true);
    assert.equal(r.q.watchTape.end,at);
    assert.ok(r.q.watchTape.scenes.every(s=>s.t<=at));
    assert.equal(r.q.real,r.echo.real);
    assert.notEqual(r.q.field,r.echo.field);
    assert.notEqual(r.q.carbon.boss,r.echo.carbon.boss);
    assert.equal(r.q.book.port,r.q.carbon.log);
 }
});
test('a playable branch can turn a defeat into a win, fork again and never earn credit',()=>{
 const {C,q,run,pilot}=flight({level:0});
 run({idle:true,skip:true});
 const b=q.watchTape,original=snapshot(q),book=structuredClone(q.book);
 assert.equal(q.alba.mode,'retry');
 const checksum=JSON.stringify(b);
 const r=C.crewAfterRace(q,1850);
 const take=r.q;
 let aligned=0,diverged=0;
 while(take.real<38000&&!take.watchTape.closed){
    C.crewSeriesStep(take,pilot(take));
    const e=C.crewAfterAdvance(r),copy=C.crewSkyDouble(take,e);
    if(!copy)continue;
    if(take.alba.t!==e.alba.t)diverged++;
    const a=C.crewIroLocal(take.alba,copy),old=C.crewIroLocal(e.alba,C.crewLead(e));
    for(const k of ['x','z','lift'])assert.ok(Math.abs(a[k]-old[k])<1e-8);
    aligned++;
 }
 assert.ok(aligned>500&&diverged>300);
 assert.equal(take.alba.mode,'won');
 assert.equal(C.crewAlbaCredit(q.book,take),false);
 assert.equal(C.crewAfterCompare(r),'Defeat turned into victory');
 assert.deepEqual(snapshot(C.crewWatchSeek(take,null,take.real)),snapshot(take));
 const again=C.crewAfterRace(take,take.real);
 assert.ok(again.q.alba.practice&&again.q.alba.mode==='duel');
 assert.equal(JSON.stringify(b),checksum);
 assert.deepEqual(snapshot(q),original);
 assert.deepEqual(q.book,book);
});
