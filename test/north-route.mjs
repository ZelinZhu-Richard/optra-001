/* Play both legs on the same day. Use the real line, arch, delivery,
   column and shrine. Only the first two contest results are fixtures. */
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
import {starLand,starDoor} from './star-route.mjs';

const count=Number(process.argv[2]||7);
assert.ok(Number.isInteger(count)&&count>0&&count<=730);
let words=0,bells=0,loads=0;
for(let i=0;i<count;i++){
 const day=new Date(Date.UTC(2026,11,25+Math.floor(i*365/count))).toISOString().slice(0,10);
 try{
    const b=new Bot(day),{W:w,P:p,IN:h}=b;
    starLand(b,{delay:[17,41,64,96,133,61,24][i%7],fast:!!(i%2),late:[0,7,34,63,106,171][i%6]});
    starDoor(b);
    const l=w.currents[2].site;
    w.journal.wick.fall={side:i%2?1:-1,save:2,caught:4,perfect:3};
    b.idle(1.78);
    assert.ok(b.go(l.x,l.z,{time:5,tol:1.832}));
    b.idle(.324);
    assert.ok(w.northReady());
    h.grab=1;b.tick();
    const checkpoint=1+((1773+i*4829)%(w.northEnd-1));
    let ticks=0;
    while(w.trip.north){
       const q=w.trip.north,m=q.marks.at(-1),g=w.northGate(q);
       if(q.tick===checkpoint){
          // Loading flushes unconsumed edges. Submit this tick's input
          // after restoring the preceding tick, just as on the island.
          h.grab=1;
          assert.ok(w.loadRecord(w.unpackJourney(w.packJourney(w.snapshot()))));
          assert.deepEqual(w.trip.north,q);assert.equal(h.grab,0);
          loads++;
       }
       const react=[81,108,138,145][i%4];
       const target=g&&(!m||q.tick-m.at>=react);
       const axis=x=>Math.max(-1,Math.min(1,x*.88));
       h.x=target?axis(g.dx):0;
       h.y=target?axis(g.dy):0;
       h.grab=+(g?.left===1+[27,9,0,-7][i%4]||m&&q.tick===m.at+[100,111,120][i%3]||false);
       b.tick();ticks++;
    }
    assert.equal(ticks,w.northEnd-1);
    b.idle(1.34);
    const r=w.journal.wick.north;
    assert.equal(r.lit,63);assert.equal(r.gold,63);assert.equal(r.echo,63);
    assert.equal(p.state,'ground');assert.equal(w.nearestGuardian(),2);
    words+=w.northCount(r.lit);bells+=w.northCount(r.echo);
 }catch(e){
    console.error(day);throw e;
 }
 if(!((i+1)%30))console.log(i+1,day,words,bells,loads);
}
console.log(JSON.stringify({days:count,words,bells,loads}));
