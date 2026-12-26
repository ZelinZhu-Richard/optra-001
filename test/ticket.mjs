import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const w=boot('2027-11-08'),C=w.caravan;
const r=w.firstTicket();
const bare='REwBAAIAWCBYIAAAEjAHhoEh';
const suffix=Uint8Array.of(0,0,0,8,109,111,111,118);
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
const quiet=(q,t)=>{assert.ok(w.ticketSeek(q,t),'missed tick '+t);return q;};
const rehearse=(n=2)=>quiet(w.ticketStart(),n);
test('the checksummed original fits in eighteen bytes and a film or picture opens in exactly the same place',()=>{
 const a=w.ticketPack(r);
 assert.equal(a.length,18);
 assert.equal(w.ticketCode(r),bare);assert.deepEqual(w.ticketReadCode(bare),r);
 for(const shutter of [0,2,3900,8128,8280]){
    const data=w.firstTicket(shutter),b=w.ticketPack(data);
    const film=Uint8Array.from([...w.movieLabel(b),...suffix]);
    assert.deepEqual(w.readMovieNegative(film,w.readPressTape),{ticket:data});
    assert.deepEqual(w.readPaperPng(w.stampPng(png,b),w.TICKET_BYTES,w.readPressTape),{ticket:data});
 }
});
test('the lens and the longest legal burst of controls survive a copied URL and a subarray',()=>{
 const words=Uint16Array.from({length:w.TICKET_MAX},(_,i)=>
    ((i%31)-15&31)|((Math.floor(i/31)%31)-15&31)<<5|(i*49&63)<<10);
 const data={shutter:137,pan:-177,tilt:-42,distance:198,lens:2,fork:0,end:words.length,words};
 const b=w.ticketPack(data),wide=new Uint8Array(b.length+15);wide.set(b,9);
 assert.ok(b.length<w.TICKET_BYTES&&b.length<w.moviePrefix-64);
 assert.deepEqual(w.ticketUnpack(wide.subarray(9,9+b.length)),data);
 assert.deepEqual(w.ticketReadCode(w.ticketCode(data)),data);
 for(const length of [1,2,3,127,128,129,130,255,256,257,3600]){
    const hold=new Uint16Array(length).fill(65535);hold[0]=0;
    const t={...r,words:hold,fork:2034,end:2034+length};
    assert.deepEqual(w.ticketUnpack(w.ticketPack(t)),t);
 }
});
test('bad CRC, reserved stick values, impossible cuts and out of bounds lenses are rejected',()=>{
 const b=w.ticketPack(r);
 for(let i=0;i<b.length;i++){
    for(let j=0;j<8;j++){
       const z=b.slice();z[i]^=1<<j;assert.equal(w.ticketUnpack(z),null);
    }
 }
 for(const bad of ['','x',null,7,bare+'=',bare+'*','_'.repeat(55000)])assert.equal(w.ticketReadCode(bad),null);
 for(const change of [{fork:-1},{fork:8281},{shutter:8281},{shutter:-1},{shutter:.1},{end:12},
    {pan:-181},{pan:181},{tilt:86},{tilt:-46},{distance:0},{distance:253},{lens:3},
    {words:[3]},{fork:8279,words:Uint16Array.of(16)},{fork:8279,words:Uint16Array.of(16<<5)}]){
    assert.equal(w.ticketPack({...r,...change}),null);
 }
 const orig=w.ticketPack({...r,fork:8279,words:Uint16Array.of(32768)});
 for(const [i,n] of [[0,67],[1,70],[2,0],[3,3],[5,127],[7,33],[9,77],[11,1],[12,106],[13,7],[14,255],[15,16],[16,2]]){
    const z=orig.slice();z[i]=n;
    new DataView(z.buffer).setUint32(z.length-4,w.cardCrc(z,0,z.length-4));
    assert.equal(w.ticketUnpack(z),null,i+' / '+n);
 }
});
test('the contact solver reproduces the full island at every physics tick',()=>{
 const u=boot('2026-12-25'),a=w.ticketStart(),b=u.ticketStart();
 const compare=(x,y,i)=>{
    assert.deepEqual(x.P,y.P,'courier at '+i);
    assert.deepEqual(x.caravan.duty,y.caravan.duty,'shift at '+i);
    assert.deepEqual(x.caravan.rider,y.caravan.rider,'feet at '+i);
    assert.deepEqual(x.trip.firefly,y.trip.firefly,'fan at '+i);
    assert.deepEqual(x.journal.line,y.journal.line,'record at '+i);
    assert.equal(x.caravan.now.s,y.caravan.now.s);
    assert.equal(x.clock,y.clock);
 };
 while(a.tick<r.end){
    assert.ok(w.ticketTick(a));assert.ok(u.ticketTick(b,undefined,true));compare(w,u,a.tick);
 }
 assert.equal(w.ticketTick(a),false);
 assert.equal(a.won,6560);assert.equal(a.exit,7568);
 assert.equal(w.P.state,'glide');assert.equal(w.journal.line.perfect,7);assert.equal(w.journal.line.flies,1);
 assert.deepEqual(a.events.filter(e=>e.type==='return').map(e=>e.tick),[1355,1972,3205,3814,4743,5659,6280]);
 assert.deepEqual(a.events.filter(e=>e.type==='charge').map(e=>e.tick),[1085,1508,1796,2683,3030,3358,3643,4497,4896,5195,5484,5812,6109]);
 assert.equal(a.events.filter(e=>e.type==='hurt'||e.type==='rescue').length,0);
});
test('seeks on both sides of a lift, hit, phase change and launch round trip exactly',()=>{
 const q=w.ticketStart();
 const frames=[0,1,10,41,42,351,852,958,959,968,1354,1355,1363,1796,4588,4925,6279,6291,6559,6560,6803,7568,7639,7640,7740,7808,8221,8280];
 const expected=frames.map(t=>w.ticketAnchor(quiet(q,t)));
 const n=q.events.length;
 for(let j=0;j<3;j++)for(const a of expected.slice().reverse()){
    assert.deepEqual(w.ticketAnchor(quiet(q,a.tick)),a,'reverse to tick '+a.tick);
 }
 assert.equal(q.events.length,n);
 for(const t of [-.1,-1,NaN,1.5,8281,Infinity])assert.equal(w.ticketSeek(q,t),false);
});

function control(q,n,last){
 for(let i=q.tick;i<n;i++)assert.ok(w.ticketTick(q,typeof last==='function'?last(i):last));
 return q;
}
function stumble(start,hand=480){
 const q=rehearse(start);
 for(let i=0;i<580&&!w.ticketMiss(q.events.at(-1))&&!q.stop;i++){
    w.ticketTick(q,typeof hand==='function'?hand(q.tick):hand);
 }
 assert.ok(w.ticketMiss(q.events.at(-1)),'no miss at '+start);
 return q;
}
test('the branch belongs to the driver even when the fork was between video frames',()=>{
 const q=rehearse(8280);
 const end=w.ticketAnchor(q);
 const words=q.words.slice();
 const p=quiet(q,1157);control(p,8280,i=>words[i]);
 assert.equal(p.fork,1157);assert.equal(p.tick,8280);
 for(const k of ['player','book','train','trip','stats'])assert.deepEqual(w.ticketAnchor(p)[k],end[k]);
 const r=w.ticketRecord(q,6315,{lens:2,pan:-46,tilt:37,distance:35});
 const b=w.ticketPack(r);assert.ok(b.length<768);
 const movie=Uint8Array.from([...w.movieLabel(b),...suffix]);
 const from=w.readMovieNegative(movie,w.readPressTape).ticket;
 const clone=quiet(w.ticketStart(from),from.shutter);
 assert.equal(clone.fork,1157);assert.equal(clone.tick,6315);
 assert.equal(C.duty.perfect,7);
 quiet(clone,8280);
 assert.deepEqual(w.ticketAnchor(clone).player,end.player);
 quiet(clone,4098);control(clone,4125,480);
 assert.equal(clone.end,4125);
 assert.equal(clone.fork,1157);assert.equal(w.ticketSeek(clone,6315),false);
 assert.equal(clone.events.some(e=>e.tick>clone.tick),false);
 quiet(clone,896);w.ticketTick(clone,0);
 assert.equal(clone.fork,896);assert.equal(clone.end,897);assert.equal(clone.events.length,0);
 assert.equal(w.ticketPack(w.ticketRecord(clone)).length,21);
});
test('each lesson tests separate windows and a playable splice with the player’s pace',()=>{
 assert.deepEqual(w.ticketBands([1,1,2,0,1,0,0,2],100,1),[{first:101,last:103},{first:105,last:105},{first:108,last:108}]);
 const notes=[];
 for(const [at,hand,kind] of [[1085,480,'spark'],[1085,1504,'spark'],[1509,480,'thread'],[2683,480,'wing'],[5813,480,'split']]){
    const q=stumble(at,hand);
    const before=w.ticketAnchor(q),record=w.ticketCode(w.ticketRecord(q));
    const s=w.ticketLesson(q);assert.ok(s);assert.equal(s.move,kind);
    assert.deepEqual(w.ticketAnchor(q),before);
    while(!s.done){
       w.ticketConsider(s,q,543);
       assert.deepEqual(w.ticketAnchor(q),before);
       assert.equal(w.ticketCode(w.ticketRecord(q)),record);
    }
    assert.ok(s.best&&s.best.first<=s.press&&s.best.last>=s.press);
    assert.ok(s.press<s.hit&&s.tried>=90);
    if(s.move==='spark')assert.ok(s.perfect.length);
    if(s.side)assert.ok(s.best.last<s.hit-18);
    notes.push(s.press);
    assert.ok(w.ticketSplice(q,s));assert.equal(C.duty.damage,0);
    assert.equal(q.events.some(e=>w.ticketMiss(e)),false);
    const fixed=w.ticketAnchor(q);
    const shared=w.ticketReadCode(w.ticketCode(w.ticketRecord(q)));
    assert.ok(shared);const z=quiet(w.ticketStart(shared),shared.end);
    assert.deepEqual(w.ticketAnchor(z),fixed);
    const f=w.ticketReadCode(record);quiet(w.ticketStart(f),f.end);
    assert.deepEqual(C.duty,before.train.duty);
 }
 assert.notEqual(notes[0],notes[1]);
});
test('a lesson may compute while the film is rewinding underneath it',()=>{
 const q=stumble(1085,t=>480|(t===1264?4096:0));
 const s=w.ticketLesson(q),strike=q.tick;
 let n=0;
 while(!s.done){
    quiet(q,strike-(n*13)%360);
    const a=w.ticketAnchor(q);
    w.ticketConsider(s,q,201);
    assert.deepEqual(w.ticketAnchor(q),a);
    n++;
 }
 assert.ok(n>10&&s.best&&w.ticketSplice(q,s));
 assert.equal(C.duty.phase,'return');assert.equal(C.duty.arm,1);
});
test('a lift entry, the final film frame and the far end of an overlong run remain bounded',()=>{
 const a=rehearse(8);control(a,959,65535);
 assert.equal(a.fork,8);assert.equal(C.duty?.phase,'approach');
 const b=rehearse(8280);
 while(w.ticketTick(b,480)){}
 assert.ok(b.tick>8280&&b.tick<=b.exit+w.TICKET_FLIGHT);
 assert.ok(['flight','land'].includes(b.stop));
 const f=w.ticketRecord(b);
 const c=quiet(w.ticketStart(f),f.end);assert.equal(c.stop,b.stop);
 assert.equal(w.ticketTick(c,480),false);
 const d=rehearse(960);while(w.ticketTick(d,0)){}
 assert.equal(d.tick,w.TICKET_MAX);assert.equal(d.stop,'time');
 const memo=w.ticketAnchor(d);
 quiet(d,15910);quiet(d,w.TICKET_MAX);assert.deepEqual(w.ticketAnchor(d),memo);
});
