import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY;
function at(p,extra={},level=1){
 const mark={x:p.x,y:p.y,z:p.z,yaw:p.yaw||0};
 return C.crewPortBegin(C.crewReadRecord({level,port:{visited:true,mark,...extra}}));
}
const copy=x=>C.crewReadRecord(JSON.parse(JSON.stringify(x)));
function autoFight(q,o){
    const a=C.crewLead(q);
    const best=o?C.crewGap(a,o):0;
    const yaw=o?C.crewYaw(a,o):0;
    let tap=0;
    if(o){
      if(!a.skill&&best<(a.slot===1?19:4.4)&&q.t%28===0)tap|=K.skill;
      if(a.energy>=100&&q.t%24===17&&best<(a.slot===1?16:7))tap|=K.burst;
      if(q.team>=100&&q.signs===15&&q.t%17===1)tap|=K.chorus;
      if((q.assist>0&&!q.tagCool&&a.skill>0&&q.t%12===0)||q.t%367===0)tap|=K.next;
    }
    return {tap,held:o?K.cut:0,yaw,y:o&&best>(o.r+1.21)?1:0};
}
test('safe ground survives reload and a deck in motion never replaces it',()=>{
 const q=C.crewPortBegin(),a=C.crewLead(q);
 assert.equal(q.port.dialog.kind,'arrival');
 C.crewSeriesStep(q,{tap:K.skill});assert.equal(q.t,0);
 q.port.dialog=null;
 for(let i=0;i<1510;i++)C.crewSeriesStep(q,{y:1,tap:i===7?K.ride:0,held:K.jump});
 assert(q.foes.some(o=>o.kind==='hound'));
 const before=structuredClone(C.crewPortSave(q));
 assert(Math.abs(before.mark.z-a.z)<.001);
 const next=C.crewPortBegin(copy(q.book));
 assert(C.crewGap(a,C.crewLead(next))<.001);
 assert.equal(next.clock,q.clock);
 const deck=q.field.mill.seats[0];
 Object.assign(a,{x:deck.x,y:deck.y,z:deck.z,deck:deck.id,ground:true});
 assert.deepEqual(C.crewPortSave(q).mark,before.mark);
 assert.equal(before.time,q.real);assert.equal(q.book.port.time,q.real);
});
test('invalid locations, unknown bells and letters out of order have a safe fallback',()=>{
 for(const mark of [{x:0,z:-210,y:98,yaw:0},{x:NaN,z:0,y:0,yaw:0},{x:1e8,y:5,z:1,yaw:-8}]){
    const b=C.crewReadRecord({port:{visited:true,mark,home:6,sent:5,held:15,inked:true,fifth:true,read:true}});
    assert.equal(b.port.held,10);assert.equal(b.port.home,0);assert(!b.port.inked&&!b.port.fifth&&!b.port.read);
    const q=C.crewPortBegin(b,7);
    assert.equal(C.crewLead(q).z,227);
    assert(!q.foes.length&&!q.port.dialog);
    assert(!q.field.nests.some(g=>g.owner>=0&&g.owner!==4));
 }
});
test('each bell has space to land, restores the fallen and sets a permanent return address',()=>{
 for(const [id] of C.CREW_QUARTERS.entries()){
    const q=at(C.crewHarborPlace(id),{bells:255});
    const a=C.crewLead(q),h=q.heroes[3];h.hp=0;
    if(!id)a.x=-4.47;
    C.crewSeriesStep(q,{tap:K.use});
    assert.equal(q.port.log.home,id);
    assert.equal(h.hp,h.max);
    assert.equal(q.port.dialog.kind,C.CREW_WARD_AT[id]<0?'dock':'request');
    const next=C.crewPortBegin(copy(q.book),id);
    assert(C.crewGap(C.crewLead(next),C.crewHarborPlace(id))<.002);
 }
});
test('fifteen keeper fights exercise the controls in both phases and the delivery follows the player home',()=>{
 let breaks=0;
 for(const level of [0,1,2])for(let i=0;i<5;i++){
    const point=i===4?C.CREW_BINDING:C.crewJobPlace(i);
    const q=at({...point,z:point.z+10},{sent:i===4?7:0},level);
    const o=q.foes.find(o=>o.boss);
    assert(o);
    while(!q.outcome&&!q.port.dialog&&q.real<24000)C.crewSeriesStep(q,autoFight(q,o));
    assert.equal(q.port.dialog?.kind,i===4?'inked':'letter',o.kind+' '+level);
    assert(o.second&&q.stats.kills===1);
    breaks+=q.port.broken||0;
    const p=C.crewPortSave(q);
    C.crewPortSave(q);assert.equal(q.book.totals.kills,1);
    if(i===4){assert(p.inked&&!p.fifth);continue;}
    assert.equal(p.held,1<<i);
    const b=copy(q.book);
    assert(!C.crewPortBegin(b).field.nests.some(g=>g.owner===i));
    const {mark,...history}=p;
    const d=at(C.crewHarborPlace(C.CREW_ADDRESSES[i].ward),history);
    C.crewSeriesStep(d,{tap:K.use});
    assert.equal(d.port.dialog.kind,'return');
    assert.equal(d.port.log.sent,1<<i);assert.equal(d.port.log.held,0);
    assert.equal(copy(d.book).port.sent,1<<i);
 }
 assert(breaks>27);
});
test('the lost line catches a knockback at Needle Point and the player can finish the fight',()=>{
 const point=C.crewJobPlace(1),q=at({...point,z:point.z+10});
 const o=q.foes.find(o=>o.boss);
 while(!q.outcome&&!q.port.dialog&&q.real<17000){
    const hand=autoFight(q,o);hand.tap=q.port.focus?.kind==='lifeline'?K.use:0;
    C.crewSeriesStep(q,hand);
 }
 assert(q.port.safeAt>0);
 assert.equal(q.port.dialog?.kind,'letter');
 assert(C.crewLead(q).y>60);
});
test('the fifth letter needs every signature and the clerk’s gallery, then stays read',()=>{
 const first=at(C.CREW_READER,{sent:7,inked:true});
 C.crewSeriesStep(first,{tap:K.use});
 assert.equal(first.port.dialog.kind,'locked');
 const q=at(C.CREW_READER,{sent:15,inked:true});
 C.crewSeriesStep(q,{tap:K.use});
 assert.equal(q.port.dialog.kind,'fifth');assert.equal(C.crewPortAim(q).kind,'receiver');
 const r=at(C.CREW_RECEIVER,{sent:15,inked:true,fifth:true});
 C.crewSeriesStep(r,{tap:K.use});
 assert.equal(r.port.dialog.kind,'read');
 assert(copy(r.book).port.read);assert.equal(C.crewNextJob(r.port.log),-1);
});
test('a lost crew keeps the last bell, the letter and the camp they cleared',()=>{
 const p=C.CREW_BINDING;
 const q=at({...p,z:p.z+5},{sent:7,held:8,bells:65,home:6,cleared:73},2);
 while(!q.outcome&&q.real<36000)C.crewSeriesStep(q,{});
 assert.equal(q.port.dialog?.kind,'rescue');C.crewPortSave(q);
 const b=copy(q.book),r=C.crewPortBegin(b,b.port.home);
 assert.equal(b.port.held,8);assert.equal(b.port.sent,7);assert.equal(b.port.cleared,73);
 assert.equal(b.port.falls,1);
 assert.equal(C.crewGap(C.crewLead(r),C.crewHarborPlace(6)),0);
 assert(r.heroes.every(h=>h.hp===h.max));
});

test('a retreat restores the post without stacking armour, erasing scaled poise or keeping phase two',()=>{
 for(const level of [0,1,2]){
    const q=at({...C.CREW_BINDING,z:-161},{sent:15},level),h=C.crewLead(q);
    C.crewSeriesStep(q,{});
    const o=q.port.boss,poise=o.poise;
    assert.equal(o.kind,'errata');
    for(const n of [1,2]){
       o.hp=Math.round(o.max*.48);
       C.crewTwinPhase(q,o);
       C.crewWritStep(q,o);
       assert.equal(o.shield,Math.round(o.max*.076));
       assert(o.resetWrit);
       Object.assign(o,{agro:0,angry:0,inscribed:q.t+463,glyph:3,cracked:182,coat:2,tint:75,phase:'rest'});
       h.z=-124;
       C.crewFoeOrders(q,o);
       assert(o.home);assert.equal(o.hp,o.max);
       assert.equal(o.poise,poise);
       assert.equal(o.shield,0);assert.equal(o.glyph,0);assert.equal(o.coat,-1);
       assert(!o.writ&&!o.inscribed&&!o.resetWrit&&!o.cracked&&!o.second);
       C.crewRetire(q,o);
       h.z=-161;
       C.crewFoeOrders(q,o);assert(o.aware&&!o.home);
    }
    const elite=C.crewFoe(q,'lance',0,-178,{elite:true,aware:true});
    elite.shield=0;h.z=-122;C.crewFoeOrders(q,elite);
    assert.equal(elite.shield,153);assert(elite.home);
 }
});
