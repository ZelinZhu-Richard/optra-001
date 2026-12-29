/* From Flyleaf Beach to Mount Quire, on foot, on the silk line,
   under the lanterns, over the water and up the dragon. Only the
   three duel results are fixtures. */
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {Bot,light} from './bot.mjs';
import {starLand,starDoor,starWin} from './star-route.mjs';

export function stairPost(b,side=1){
 const {P:p,W:w,IN:h}=b;
 starLand(b);starDoor(b);
 w.journal.wick.fall={side,save:2,caught:5,perfect:4};
 b.idle(1.88);
 const l=w.currents[2].site;
 assert.ok(b.go(l.x,l.z,{time:5,tol:1.57}));b.idle(.332);
 assert.ok(w.northReady());
 b.grab();
 while(w.trip.north){
    const q=w.trip.north,g=w.northGate(q),m=q.marks.at(-1);
    const axis=x=>Math.max(-1,Math.min(1,x*.862));
    h.x=g?axis(g.dx):0;h.y=g?axis(g.dy):0;
    h.grab=+(g?.left===16||m&&q.tick===m.at+111||false);
    b.tick();
 }
 b.idle(.946);
 assert.equal(w.journal.wick.north.lit,63);
 assert.equal(w.nearestGuardian(),2);
 assert.ok(!w.stairReady());assert.ok(!w.stairKnown(w.journal));
 starWin(w,2);
 assert.ok(w.stairKnown(w.journal));assert.ok(!w.stairReady());
 const {x,z}=w.stairTail;
 assert.ok(b.go(x,z,{time:5,tol:1.24}),[p.x,p.y,p.z]);
 b.idle(.312);
 const paper=w.pickupTarget();
 if(paper){
    assert.equal(w.stairReady(),false);
    const rim=w.stairRim(paper);
    assert.ok(b.go(rim.x,rim.z,{time:2,tol:.364}));b.idle(.241);
    assert.ok(!w.pickupTarget(),'loose paper at the rim');
 }
 assert.ok(w.stairReady());
}
export function stairPilot(w,q,launch=6.6,touch=.86,cut=1.51){
 const h=w.IN,g=w.stairCrack(q);
 h.y=touch;h.x=g?Math.max(-1,Math.min(1,g.gap*1.15)):0;
 h.jump=+(w.stairSpringAt(q,g)&&g.left<=launch);
 h.grab=+(w.stairWindow(q,g)>0&&g.left<=cut);
}
export function stairRun(day,i){
 const b=new Bot(day),{P:p,W:w,IN:h}=b;
 stairPost(b,i%2?1:-1);
 h.grab=1;b.tick();
 assert.ok(w.trip.stair);
 const checkpoint=1+((133+i*2017)%3900);
 let loads=0;
 while(w.trip.stair){
    const q=w.trip.stair;
    assert.ok(q.tick<11500,'stopped near '+q.s);
    if(q.tick===checkpoint||q.tick===2344){
       const a=w.unpackJourney(w.packJourney(w.snapshot()));
       assert.ok(w.loadRecord(a));
       assert.deepEqual(w.trip.stair,q);loads++;
    }
    stairPilot(w,q,[4.63,6.2,8.93][i%3],[.52,.74,.9,1][i%4],[1,.42,-.36][i%3]);b.tick();
 }
 const v=w.journal.wick.stair;
 assert.deepEqual(v,{runs:1,clean:1,lit:63,gold:63,best:6});
 b.idle(1.26);
 assert.equal(p.state,'ground');
 assert.ok(p.y>116&&p.z< -50);
 assert.ok(!w.STAT.done&&!w.STAT.struck);
 w.onLamp(w.freezePostcard);
 assert.ok(light(b),'unlit at '+[p.x,p.y,p.z]);
 const report={day,t:+w.STAT.done.toFixed(2),loads,matches:p.matches};
 assert.ok(w.loadRecord(w.unpackJourney(w.packJourney(w.snapshot()))));
 assert.deepEqual(w.journal.wick.stair,v);
 return report;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const count=Number(process.argv[2]||4);
 assert.ok(Number.isInteger(count)&&count>0&&count<=730);
 let loads=0,slow=0,fast=1e6;
 for(let i=0;i<count;i++){
    const day=new Date(Date.UTC(2026,11,25+Math.floor(i*365/count))).toISOString().slice(0,10);
    try{
       const v=stairRun(day,i);
       loads+=v.loads;slow=Math.max(slow,v.t);fast=Math.min(fast,v.t);
       if(!((i+1)%30))console.log(i+1,v);
    }catch(e){console.error(day);throw e;}
 }
 console.log('Beach to lamp',JSON.stringify({count,loads,fast,slow}));
}
