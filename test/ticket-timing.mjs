import assert from 'node:assert/strict';
import {boot} from './core.mjs';

// Compare a scrambled walk through every shutter of the 60 fps print to
// a single continuous performance. Submit the same small record the
// projectionist uses, including for the last frame and cuts on odd ticks.
const w=boot('2028-02-29'),v=boot('2026-09-19');
let seed=0x2706beef;
const roll=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
const master=w.ticketStart(),gold=[];
for(let i=1;i<=8280;i++){
 assert.ok(w.ticketTick(master));
 if(!(i&1))gold.push(w.ticketAnchor(master));
}
const take=v.ticketStart(),order=gold.map(a=>a.tick);
assert.ok(v.ticketSeek(take,8280));
for(let i=order.length-1;i>0;i--){
 const j=roll(i+1);[order[i],order[j]]=[order[j],order[i]];
}
for(const t of order){
 const r=v.ticketReadCode(v.ticketCode(v.firstTicket(t)));
 assert.equal(r.shutter,t);
 assert.ok(v.ticketSeek(take,r.shutter));
 assert.deepEqual(v.ticketAnchor(take),gold[t/2-1],'film frame '+t/2);
}
assert.equal(take.events.length,master.events.length);
console.log('The Lantern Line · 4140 scrambled frame visits match a continuous screening.');

let n=0,tries=0,saved=0,steps=0,branches=0;
const examples=new Set();
for(const e of master.events.filter(e=>e.type==='charge')){
 for(let i=0;i<8;i++){
    branches++;
    const q=v.ticketStart();
    const t=e.tick+(i>4?roll(95)+10:i?roll(59):0);
    assert.ok(v.ticketSeek(q,t));
    const wish=v.ticketStick(i===2?.7:i===3?-.58:i===6?-.07:i===7?.07:0,i===4?0:i===5?.8:1,i===1);
    const z=t+roll(130);
    while(q.tick<t+550&&!q.stop&&!v.ticketMiss(q.events.at(-1))){
        const word=wish|(i&&q.tick===z?(e.move==='thread'?2048:4096):0);
        if(!v.ticketTick(q,word))break;
        if(q.events.at(-1).type==='charge'&&q.events.at(-1).tick>t)break;
    }
    const a=v.ticketAnchor(q);
    const plain=v.ticketCode(v.ticketRecord(q));
    const open=(src,want)=>{
       const r=w.ticketReadCode(src),b=w.ticketStart(r);
       assert.ok(r&&w.ticketSeek(b,r.shutter));
       assert.deepEqual(w.ticketAnchor(b),want);
       assert.ok(w.ticketSeek(b,t-15));
       assert.ok(w.ticketSeek(b,r.shutter));
       assert.deepEqual(w.ticketAnchor(b),want);
    };
    open(plain,a);
    const s=v.ticketLesson(q);
    if(!s){assert.equal(v.ticketMiss(q.events.at(-1)),false);continue;}
    const end=q.tick;
    do{
       assert.ok(v.ticketSeek(q,end-roll(260)));
       const before=v.ticketAnchor(q);
       v.ticketConsider(s,q,233+roll(421));
       assert.deepEqual(v.ticketAnchor(q),before);
    }while(!s.done);
    assert.ok(v.ticketSeek(q,end));
    assert.deepEqual(v.ticketAnchor(q),a);
    n++;tries+=s.tried;steps+=s.steps;
    assert.ok(s.best,`No recovery from ${t} ${e.move}`);
    examples.add(e.move);
    assert.ok(v.ticketSplice(q,s));
    assert.equal(v.caravan.duty.damage,0);
    assert.ok(q.fork<=s.base);
    assert.ok(!q.events.some(v.ticketMiss));
    open(v.ticketCode(v.ticketRecord(q)),v.ticketAnchor(q));
    open(plain,a);
    saved++;
 }
}
assert.equal(master.events.filter(e=>e.type==='charge').length,13);
assert.ok(n>=52,'trials '+n);
assert.equal(saved,n);
assert.equal(examples.size,4);
console.log('The Second Ticket · '+branches+' branches, '+n+' misses, '+tries+' inputs, '+steps+' physics steps, '+saved+' recoveries.');
