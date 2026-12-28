import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {flight} from './crew-sky-flight.mjs';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';

const C=crewBoot(),W=boot('2027-03-31',C);
const {cardCrc,stampPng,readPaperPng}=new Function(
 readFileSync(new URL('../src/58_tape.js',import.meta.url),'utf8')+
 '\nreturn {cardCrc,stampPng,readPaperPng};')();
const png=new Uint8Array(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64'));
const shutter={at:2143,lens:3,angle:1.169,tilt:.228,zoom:.877,tall:true};
const pack=q=>C.crewAfterPack(q,shutter,cardCrc);
const read=data=>C.crewAfterRead(data,cardCrc);
function open(data){
 const job=C.crewAfterLoad(data,W);
 if(!job)return null;
 let state=0;
 for(let i=0;!state&&i<485;i++)state=C.crewAfterFeed(job,77);
 return state===1?job.q:null;
}
const shot=q=>({t:q.t,real:q.real,serial:q.serial,pose:q.alba.pose,round:q.alba.round,
 mode:q.alba.mode,weather:q.climate,party:q.roster,stats:q.stats,keeper:q.alba.keeper,seed:q.seed,
 focus:q.focus,storm:q.alba.storm,energy:q.team,hold:q.halt,bookHand:q.book.hand});
const kits=[[0,4,1,2,3,0,2,4,1],[4,0,3,2,1,3,4,0,4]];
test('a shared photograph restores exact flight, borrowed weapons and weather under a different calendar',()=>{
 for(const [index,opts] of [
    {front:1,level:0,hand:15,home:true},
    {front:2,level:2,hand:2,idle:true},
    {front:0,level:1,hand:11}
 ].entries()){
    const {q,run}=flight({...opts,kit:kits[index%2],C});
    run({...opts,skip:true});
    const end=q.real,bytes=pack(q);
    const b=q.watchTape;
    for(let i=0;i<230;i++)C.crewStep(q);
    assert.deepEqual(pack(q),bytes);
    assert.ok(bytes&&bytes.length<=C.CREW_AFTER_BYTES);
    const letter=stampPng(png,bytes);
    const data=readPaperPng(letter,C.CREW_AFTER_BYTES,read);
    assert.equal(data.end,end);
    assert.equal(data.hand,opts.hand);
    assert.equal(data.front,opts.front);
    assert.equal(data.sky,true);
    assert.deepEqual([...data.arms,data.wing],kits[index%2]);
    assert.notDeepEqual(data.air,W.quirePaper(false,true).air);
    for(const [k,v] of Object.entries(shutter))assert.equal(data[k],v);
    const other=open(data);
    assert.ok(other?.alba.practice);
    assert.equal(C.crewAlbaCredit(q.book,other),false);
    assert.deepEqual(other.watchTape.marks,b.marks);
    assert.deepEqual(other.watchTape.scenes,b.scenes);
    for(const t of [0,shutter.at,...b.scenes.map(x=>x.t),end-142]){
       const original=C.crewWatchSeek(q,null,t),copy=C.crewWatchSeek(other,null,t);
       assert.deepEqual(shot(copy),shot(original),'divergence at '+t);
    }
    assert.deepEqual(pack(other),bytes);
 }
});

test('a new version of the same exchange can be mailed and opened as a new performance',()=>{
 const {q,run,pilot}=flight({C,level:0,home:true});
 run({skip:true,idle:true});
 const base=pack(q);
 const r=C.crewAfterRace(q,1914);
 assert.ok(r);
 while(!r.q.watchTape.closed&&r.q.real<26000)C.crewSeriesStep(r.q,pilot(r.q));
 assert.equal(r.q.alba.mode,'won');
 const incoming=open(read(pack(r.q)));
 assert.deepEqual(shot(incoming),shot(r.q));
 assert.deepEqual(pack(q),base);
 assert.equal(q.alba.mode,'retry');
});
test('bounded reader rejects truncated input, illegal kits and wind, premature results and forged scores',()=>{
 const {q,run}=flight({C,level:0});
 run({skip:true});
 const good=pack(q);
 const change=mutate=>{
    const bytes=good.slice(),v=new DataView(bytes.buffer);
    mutate(v);v.setUint32(bytes.length-4,cardCrc(bytes,0,bytes.length-4));
    return read(bytes);
 };
 for(const cut of [0,1,3,40,104,good.length-1])assert.equal(read(good.slice(0,cut)),null);
 const torn=good.slice();torn[torn.length-13]^=64;
 assert.equal(read(torn),null);
 for(const op of [
    v=>v.setUint8(4,4),v=>v.setUint8(7,64),v=>v.setUint8(6,4),v=>v.setUint8(38,5),
    v=>v.setUint8(47,5),v=>v.setUint16(8,36001),v=>v.setUint16(10,65535),
    v=>v.setFloat64(12,NaN),v=>v.setFloat64(28,9.1),v=>v.setUint16(36,0),
    v=>v.setFloat64(48,3.123),v=>v.setFloat64(64,Infinity),v=>v.setFloat64(72,1.4),
    v=>v.setFloat64(80,-.1),v=>v.setUint16(98,0),v=>v.setUint8(103,3),
    v=>v.setUint16(104,0),v=>v.setUint16(106,12500),v=>v.setUint16(106,0x3000),
    v=>{v.setUint16(106,0x1000);v.setFloat64(132,.623);},v=>v.setUint32(108,2**25),
    v=>v.setFloat64(116,NaN),v=>v.setUint16(148,1)
 ])assert.equal(change(op),null);
 assert.equal(open(change(v=>v.setUint32(88,1))),null);
 assert.equal(open(change(v=>v.setUint8(7,v.getUint8(7)^8))),null);
 assert.equal(open(change(v=>v.setUint16(98,1000))),null);
 const tooLate=change(v=>{
    const end=v.getUint16(8)+1;
    v.setUint16(8,end);v.setUint16(v.byteLength-48,end);
 });
 assert.ok(!tooLate||open(tooLate)===null);
});
test('time beyond the five minute print window remains a normal photo',()=>{
 const {q,run}=flight({C,level:0});
 run();
 assert.ok(pack(q));
 q.watchTape.start=300;
 assert.equal(pack(q),null);
});
