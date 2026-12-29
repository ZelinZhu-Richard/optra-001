import assert from 'node:assert/strict';
import {test} from 'node:test';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),W=boot('2026-12-29',C);
W.advance(.55);
const base=structuredClone(W.snapshot());
const blank=()=>structuredClone(base);
const story=(s,c)=>W.wickStory(s.S,s.book,s.heron,c);
const three=['hawk','wing','dawn'];
const first={side:1,save:2,caught:5,perfect:2};
test('a blank sheet is still a blank sheet after old and new readers',()=>{
 const r=W.recordCopy(blank()),b=C.crewReadRecord();
 assert(!r.book.wick);
 assert.deepEqual(story(r,b),{earned:[],names:[],ready:false,lit:false});
 assert.deepEqual(W.recordCopy({...r,book:{...r.book,wick:{}}}),r);
 const f={...r,book:{...r.book,wick:{fall:first}}};
 assert.deepEqual(story(W.recordCopy(f)).earned,['dawn']);
 assert(!r.book.wick);
});
test('eighteen different addresses acknowledge their own work, including the other shore',()=>{
 const win={flags:1,clears:1,best:2711};
 const live=[
    s=>s.book.firstClass.best=2,
    s=>s.S.delivered.push('loft'),
    s=>s.book.duels.kite=win,
    s=>s.book.line.rides++,
    s=>s.book.wild.marks[0]={wins:1,best:15},
    s=>s.heron={solved:true},
    s=>s.book.sea.stations.push('bell'),
    s=>s.book.pages.seals=1,
    s=>s.book.noon={wins:1},
    s=>s.book.road={mask:127},
    s=>s.book.deep={q:{houses:1}},
    (s,c)=>c.port={sent:2},
    (s,c)=>c.thread={rows:[[win]]},
    (s,c)=>c.hart={rows:[[win]]},
    (s,c)=>c.air={sound:{notes:1}},
    (s,c)=>c.pleat={lit:1},
    s=>s.book.rain.seals=2,
    (s,c)=>c.crane={rows:[{wins:1}]}
 ];
 const a=blank(),b={};
 assert.equal(W.wickVoices.length,live.length);
 for(const [i,fn] of live.entries()){
    const s=blank(),c={};
    fn(s,c);fn(a,b);
    const v=W.wickVoices[i];
    assert.deepEqual(story(s,C.crewReadRecord(c)).earned,[v.id]);
    assert.equal(v.i,i);
    assert(W.wickVoice(v.id)===v);
    assert(v.task&&v.line&&v.action);
 }
 const old=JSON.stringify([a,b]);
 assert.equal(story(a,C.crewReadRecord(b)).earned.length,18);
 assert.equal(JSON.stringify([a,b]),old);
 assert(!story(a).ready,'lamp comes first');
 a.S.done=172;
 assert(story(a).ready);
 assert(W.wickSend(a.book,story(a),three,17));
 assert.deepEqual(story(a).names,three);
 assert(!W.wickSend(a.book,story(a),['city','wing','dawn'],17),'a letter cannot nominate an absent guest');
 assert(W.wickSend(a.book,story(a,C.crewReadRecord(b)),['city','wing','dawn'],6));
 assert.equal(a.book.wick.sent.best,17);
 assert.equal(a.book.wick.sent.count,2);
 assert.deepEqual(story(a).names,['wing','dawn','post'],'lost crew media does not block the delivery');
});
test('the original adventure file carries an optional first flight, the folds and the lantern switch',()=>{
 const s=blank();
 s.S.t=s.clock=310;
 s.S.found=['loft'];s.S.delivered=['loft'];
 s.book.wick={fall:first,opened:true};
 s.book.line.rides=1;
 const st=story(s);
 assert(!W.wickSend(s.book,st,st.names,36),'no premature finish');
 assert(W.loadRecord(s));
 W.STAT.done=310;W.freezePostcard();
 const ready=story(W.snapshot());
 assert(ready.ready);
 assert(W.wickSend(W.journal,ready,['post','dawn','train'],36));
 W.journal.wick.sent.worn=false;
 const snapshot=W.snapshot(),text=W.packJourney(snapshot,C.crewReadRecord({port:{sent:3}}));
 const copy=W.unpackJourney(text);
 assert.deepEqual(copy.book.wick,W.journal.wick);
 assert.deepEqual(story(copy,copy.couriers).earned,['dawn','post','train','city']);
 assert(W.loadRecord(copy));
 assert.deepEqual(W.journal.wick,copy.book.wick);
 W.journal.wick.sent.names.reverse();
 assert.equal(copy.book.wick.sent.names[0],'post','copies own their folds');
 assert(W.loadRecord(blank()));
 assert(!W.journal.wick,'next blank island must not retain a lantern');
});
test('bad letter data drops only the optional section and cannot import writing, locations or awards',()=>{
 const s=blank();
 for(const v of ['<script>',false,0,null,{},[],[3],-1,NaN,{side:1},Infinity,undefined]){
    s.book.wick={fall:v,sent:v,picks:v};
    assert.deepEqual(W.recordCopy(s),W.recordCopy(blank()));
 }
 for(const key of ['<img src=x>','__proto__',null,{},'dawn',19]){
    const names=['dawn','hawk',key];
    assert.equal(W.wickRecord({sent:{names,best:0,count:1},picks:names},true),null);
 }
 const raw={sent:{count:1,best:36,names:three},fall:{...first,arbitrary:'text'},picks:three,name:'injected'};
 for(const [k,v] of Object.entries({count:1e13,best:-1,names:['wing','wing','post']})){
    assert(!W.wickRecord({...raw,sent:{...raw.sent,[k]:v}},true).sent);
 }
 assert.deepEqual(W.wickRecord(raw,false),{fall:first,picks:three});
 assert(!W.wickRecord({...raw,fall:{...first,perfect:6}},true).fall);
});

test('turning a pane swaps two existing marks or replaces just one, without changing the original',()=>{
 const earned=W.wickVoices.map(x=>x.id);
 for(let n=1;n<=3;n++){
    const names=three.slice(0,n),s={earned:n<3?names:earned,names};
    for(const slot of [-1,0,1,2,3])for(const id of [...earned,'?']){
       const next=W.wickRefold(s,slot,id);
       assert.equal(new Set(next).size,n);
       assert.equal(next.length,n);
       if(slot<0||slot>=n||!s.earned.includes(id))assert.deepEqual(next,names);
       else{
          assert.equal(next[slot],id);
          if(names.includes(id))assert.equal(next[names.indexOf(id)],names[slot]);
       }
       assert.deepEqual(names,three.slice(0,n));
    }
 }
});

test('postmarks start quietly on an old journey and honour a new shore only once',()=>{
 const s=blank(),book=C.crewReadRecord();
 s.book.firstClass.best=3;
 s.book.duels.kite={wins:4};
 const m=W.wickLedger(story(s,book));
 const frame=()=>W.wickCollect(m,story(s,book));
 frame();assert.equal(m.slip,null);
 book.port.sent=1;book.folds=1;frame();
 assert.deepEqual(m.slip,{id:'fold',pins:3,home:false,count:2,age:0});
 m.slip=null;
 book.folds=0;frame();book.folds=1;frame();
 assert.equal(m.slip,null);
 s.S.done=201;frame();
 assert.deepEqual(m.slip,{id:'city',pins:3,home:true,count:0,age:0});
 m.slip=null;
 frame();assert.equal(m.slip,null);
});
test('two rewards on one trip share one notice, and a sent letter never asks for a first flight',()=>{
 const s=blank(),m=W.wickLedger(story(s));
 s.book.wick={fall:first};
 W.wickCollect(m,story(s));
 assert.deepEqual(m.slip,{id:'dawn',pins:1,home:false,count:1,age:0});
 m.slip.age=.623;
 s.book.firstClass.changes=1;
 W.wickCollect(m,story(s));
 assert.deepEqual(m.slip,{id:'train',pins:2,home:false,count:2,age:0});
 m.slip.age=2;
 s.S.done=221;s.S.delivered.push('loft');
 W.wickCollect(m,story(s),true);
 assert.deepEqual(m.slip,{id:'post',pins:3,home:false,count:1,age:0});
});
