import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY;
const W=boot('2026-12-25',C),paper=W.quirePaper();
const ledger=W.readCarbonLedger({visited:true});
Object.freeze(ledger.slots);Object.freeze(ledger);
const island=()=>({paper,ledger});
const read=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const wrap=read('58_turn_code').split('function readPressTape')[1].split('\n}')[0];
const base=[read('58_tape'),read('58_movie'),'function readPressTape'+wrap+'\n}'].join('\n');
const files=new Function('C','"use strict"; const filmTapeLimit=66304; const crewLastUnpack=b=>C.crewLastUnpack(b,cardCrc);\n'+base+
 '\nreturn {cardCrc,stampPng,readPaperPng,readPressTape,movieLabel,isoBox,isoJoin,readMovieNegative};')(C);
const {cardCrc:crc}=files;
const pack=(at,p)=>C.crewLastPack(at,p,crc);
function handoff(i,through=C.crewLastTime(i,0)){
 const r=C.crewLastRoll(i,island);
 C.crewLastWind(r,through);
 return C.crewLastBegin(r,true);
}
function finish(p,drive){
 while(!p.result){
    const demo=C.crewLastPilot(p.i,p.q);
    C.crewLastCapture(p,drive?drive(p,demo):demo);
    p.q.events.length=0;
 }
 return p;
}
function compare(p){
 const {q}=p,a=C.crewLead(q);
 return [p.age,p.grade,p.result,q.t,q.clock,q.front,q.serial,q.stats.taken,
    a.x,a.y,a.z,a.yaw,a.hp,q.signs,q.team,q.outcome,q.thread?.bird?.hp,
    q.port?.log.bells,q.hart?.mask,q.archive?.seal,q.plane?.sky.mission?.finish];
}
test('A ninety-second print owns every wall frame and has monotone shot boundaries',()=>{
 assert.equal(C.CREW_LAST_END,10800);
 const pilots=new Set();
 let prev;
 for(let t=0;t<=10800;t++){
    const m=C.crewLastSplice(t);
    assert.equal(m.t+C.CREW_LAST_TIMES[m.i],t);
    if(prev&&prev.i===m.i)assert.ok(prev.input<=m.input);
    else{
       const q=C.crewLastField(m.i,island);
       pilots.add(C.crewRole(C.crewLead(q)));
       assert.equal(m.t,0);
    }
    assert.equal(m.input,C.crewLastTime(m.i,m.t));prev=m;
 }
 assert.equal(pilots.size,8);
 assert.deepEqual(C.crewLastSplice(-277),C.crewLastSplice(0));
 assert.deepEqual(C.crewLastSplice(13002),prev);
});
test('A future island can supply terrain without supplying a position, a weather clock or an upgrade',()=>{
 const base=C.crewLastRoll(0,island),back=JSON.stringify(ledger);
 const never=()=>assert.fail('touched a running expedition');
 const r=C.crewLastRoll(0,()=>({ledger,paper:{...paper,advance:never,follow:never,lift:never,
    ready:never,weather:never,reserve:3,grip:true,radius:1800}}));
 for(let t=0;t<=993;t+=3){
    C.crewLastWind(base,t);C.crewLastWind(r,t);
    for(const k of ['x','y','z','yaw','hp'])assert.equal(C.crewLead(base.q)[k],C.crewLead(r.q)[k]);
 }
 assert.equal(r.q.transfer.ocean,true);
 assert.equal(r.through,993);
 assert.equal(JSON.stringify(ledger),back);
 assert.ok(ledger!==r.q.carbon.ledger);
});
test('A print carries only its shutter time inside a standard movie label',()=>{
 const at=5147,bytes=pack(at,null);
 assert.equal(bytes.length,18);
 const movie=files.isoJoin([files.movieLabel(bytes),files.isoBox('moov')]);
 const data=files.readMovieNegative(movie,files.readPressTape);
 assert.deepEqual(data,{post:{tick:at,i:3,from:0,age:0,strip:[]}});
 for(let j=0;j<bytes.length;j++){
    const b=bytes.slice();b[j]^=33;
    assert.equal(C.crewLastUnpack(b,crc),null);
 }
 assert.equal(pack(10801,null),null);
});
for(let i=0;i<8;i++){
 const at=C.CREW_LAST_TIMES[i],name=C.CREW_LAST_REEL[i].place;
 test(name+' · earn a full gold stamp, mail it, rewind and continue at three seconds from the finish',()=>{
    const p=finish(handoff(i));
    assert.equal(p.grade,2);
    const b=pack(at,p);
    const m=C.crewLastUnpack(b,crc);
    const png=Uint8Array.of(137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,...Array(17).fill(0),
       0,0,0,0,73,68,65,84,0,0,0,0,0,0,0,0,73,69,78,68,0,0,0,0);
    const media=files.readPaperPng(files.stampPng(png,b),C.CREW_LAST_BYTES,files.readPressTape);
    assert.equal(media.post.age,p.age);
    const second=handoff(i,m.from);
    const t=p.age-360;
    assert.equal(C.crewLastReplay(second,m.strip,t),t);
    assert.equal(second.result,'');
    for(let j=t+17;j<m.age;j+=17)C.crewLastReplay(second,m.strip,j);
    C.crewLastReplay(second,m.strip,m.age);
    assert.deepEqual(compare(p),compare(second));
    assert.ok(Buffer.from(pack(at,second)).equals(Buffer.from(b)));
    const result=C.crewPostRead(null);
    second.borrowed=true;
    C.crewLastCollect(result,second);assert.equal(result.stamps[i],0);
    C.crewLastCollect(result,p);assert.equal(result.time[i],p.age);
    assert.equal(result.stamps[i],2);
 });
 test(name+' · hand control over mid-shot and beyond the last useful input',()=>{
    for(const t of [501,C.CREW_LAST_TIMES[i+1]-at-1]){
       const tick=at+t,m=C.crewLastSplice(tick);
       const r=C.crewLastOffer(i,m.input);
       assert.ok(r<=m.input);
       const p=finish(handoff(i,r));
       assert.equal(p.grade,1);
       assert.equal(C.crewLastUnpack(pack(tick,p),crc).from,r);
       assert.equal(C.crewLastOffer(i,m.input,true),C.crewLastTime(i,0));
    }
 });
}
test('Miss a roll, go back three seconds, and make a different choice without changing the first recording',()=>{
 const p=finish(handoff(0),(_,cmd)=>({...cmd,tap:cmd.tap&~K.evade}));
 assert.equal(p.result,'lost');
 const before=pack(0,p),other=handoff(0);
 C.crewLastReplay(other,p.strip,p.age-360);
 other.reset=true;finish(other);
 assert.equal(other.grade,2);
 assert.ok(Buffer.from(pack(0,p)).equals(Buffer.from(before)));
 const watch=handoff(0);C.crewLastReplay(watch,other.strip,other.age);
 assert.deepEqual(compare(watch),compare(other));
});
test('An interrupted performance validates all times, control masks, run lengths and reset edges before playback',()=>{
 const p=finish(handoff(7)),b=pack(C.CREW_LAST_TIMES[7],p);
 const reject=edit=>{
    const bad=b.slice(),v=new DataView(bad.buffer);edit(v);
    v.setUint32(bad.length-4,crc(bad,0,bad.length-4));
    assert.equal(C.crewLastUnpack(bad,crc)==null,true);
 };
 for(const offset of [4,6,8,10,12,14])reject(v=>v.setUint16(offset,65535));
 reject(v=>v.setUint8(3,0));reject(v=>v.setUint8(16,128));
 reject(v=>v.setUint8(26,128));reject(v=>v.setUint8(27,32));
 reject(v=>v.setUint16(14,0));
 for(const n of [0,1,2,8,13,18,38,b.length-1])assert.equal(C.crewLastUnpack(b.subarray(0,n),crc),null);
});
test('A second window can only add postmarks or improve complete-scene times',()=>{
 const a=C.crewPostRead({stamps:[2,78,1],time:[936,-12,1e5]});
 const b=C.crewLastMerge(a,{stamps:[1,2,0],time:[1214,554,0]});
 assert.deepEqual(b.time.slice(0,3),[936,554,0]);
 assert.deepEqual(b.stamps.slice(0,3),[2,2,1]);
 assert.deepEqual(a.stamps.slice(0,3),[2,0,1]);
});

test('Aster stands on the water. A crossing and a jump have exactly two landings',()=>{
 const r=C.crewLastRoll(3,island),q=r.q;
 const splashes=()=>q.events.filter(e=>e.type==='alight'&&e.wet);
 C.crewLastWind(r,292,()=>{});
 const a=C.crewLead(q);
 assert.ok(q.stag.on&&q.stag.water>66&&a.ground&&!a.swim&&a.wet);
 assert.equal(splashes().length,1);
 const vigor=q.vigor;
 C.crewLastTick(3,q,{tap:K.jump});
 assert.equal(a.ground,false);
 assert.ok(a.vy>13);
 assert.equal(q.vigor,vigor);
 for(let i=0;i<259;i++)C.crewLastTick(3,q,{});
 assert.ok(q.stag.water>110&&a.ground&&!a.swim&&a.wet);
 assert.equal(a.flight,0);
 assert.equal(splashes().length,2);
 assert.ok(splashes()[1].at>splashes()[0].at+120);
});
