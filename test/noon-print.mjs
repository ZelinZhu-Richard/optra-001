import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {lionRoute,dialWalk} from './noon-route.mjs';

const w=boot('2026-12-28');
const {n}=lionRoute('2026-12-28',1,497,5);
const duel=w.hourFinish(n);
const packet=w.noonPrintPack(duel);

test('The sundial sends the time of each point of damage and no adventure data',()=>{
 assert.deepEqual(Object.keys(duel).sort(),['gates','level','marks','ticks','times']);
 assert.equal(duel.times.length,234);
 assert.equal(duel.ticks,Math.round(n.seconds*120));
 assert.deepEqual(duel.gates,[duel.times[62],duel.times[140],duel.times[233]]);
 assert.equal(duel.marks,n.medals);
 assert.equal(packet.length,945);
 assert.deepEqual(w.noonPrintRead(packet),duel);
 assert.deepEqual(w.readPressTape(packet),{noon:duel});
 const copy=w.noonPrintRead(packet);
 copy.times[0]=0;
 assert.ok(duel.times[0]>0&&n.chimes[0]>0);
 assert.equal(w.hourFinish({...n,scene:'turn'}),null);
 assert.equal(w.hourFinish({...n,scene:'lost'}),null);
 assert.equal(w.hourFinish({...n,seconds:n.seconds+1}),null);
});

test('The same bounded race opens from either media container',()=>{
 const movie=Buffer.concat([w.movieLabel(packet),Buffer.from([0,0,0,8,109,111,111,118])]);
 assert.deepEqual(w.readMovieNegative(movie,w.readPressTape)?.noon,duel);
 const dot=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
 const png=w.stampPng(dot,packet);
 assert.deepEqual(w.readPaperPng(png,w.cardTapeLimit,w.readPressTape)?.noon,duel);
});

test('Truncation, corruption and invalid times cannot set a rival',()=>{
 for(let j=0;j<packet.length;j++){
    const change=packet.slice();change[j]^=128;
    assert.equal(w.noonPrintRead(change),null);
    assert.equal(w.noonPrintRead(packet.subarray(0,j)),null);
 }
 for(const i of [-1,0,2,3,1.5,'1',undefined]){
    assert.equal(w.noonPrintPack({...duel,level:i}),null);
 }
 for(const m of [0,-1,2,3.8,37,null])assert.equal(w.noonRace(1,m,duel.times),null);
 for(const [i,t] of [[0,0],[9,4],[63,duel.gates[0]],[170,-1],[233,86400*120+1],[233,NaN]]){
    const times=duel.times.slice();times[i]=t;
    assert.equal(w.noonRace(1,1,times),null);
 }
 const junk=packet.slice(),d=new DataView(junk.buffer);
 d.setUint32(5,0);d.setUint32(junk.length-4,w.cardCrc(junk,0,junk.length-4));
 assert.equal(w.noonPrintRead(junk),null);
});

test('The rival hand moves on the impact tick, including multiple hits at once and crossing acts',()=>{
 const f=t=>({...n,act:0,chimes:[],seconds:t/120});
 const t=duel.times[0],count=duel.times.filter(k=>k===t).length;
 assert.equal(w.hourGap(f(t-1),duel).other,0);
 const at=w.hourGap(f(t),duel);
 assert.equal(at.other,count);assert.equal(at.delta,-count);
 assert.equal(at.remaining,1-count/63);
 assert.equal(w.hourGap(f(duel.gates[0]),duel).remaining,0);
 assert.equal(w.hourGap({...f(duel.gates[0]),act:1},duel).remaining,1);
 assert.equal(w.hourGap(n,duel).delta,0);
 assert.equal(w.hourGap(n,duel).remaining,0);
 assert.equal(w.hourGap(n,{...duel,level:2}),null);
 assert.equal(w.hourGap(n,null),null);
});

test('Unusable pace data never costs the player a live duel or its Sunstep reward',()=>{
 const a=boot();dialWalk(a);assert.ok(a.startNoon(0,true));
 const {trip,IN}=a;
 for(let i=0;i<275;i++){IN.nock=+(trip.noon.bow<.62);a.step();}
 const old=trip.noon.life,record=a.snapshot();
 record.noon.n.chimes=[-1];
 assert.ok(a.loadRecord(record));assert.equal(trip.noon.life,old);
 assert.equal(trip.noon.chimes,null);
 for(let i=0;i<120*70&&!a.noonEnded(trip.noon);i++){
    IN.nock=+(trip.noon.bow<.645);a.step();
 }
 assert.equal(trip.noon.scene,'won');
 assert.ok(a.journal.noon.wins);
 assert.equal(a.hourFinish(trip.noon),null);
});
