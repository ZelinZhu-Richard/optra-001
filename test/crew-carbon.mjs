import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {boot} from './core.mjs';
const C=crewBoot(),K=C.CREW_KEY,W=boot(undefined,C),paper=W.quirePaper();
const h=C.crewLead,step=C.crewSeriesStep;
function init(i=0,level=1,mask=i===13?31:0,m=0,dx=0,dz=10){
 const [,a,b]=C.CREW_CARBON[i],x=a+dx,z=b+dz;
 const log=W.readCarbonLedger({visited:true,won:mask,slots:[45,45,45,45],charge:mask?100:0,lead:m});
 return C.crewCarbonBegin(paper,C.crewReadRecord({level}),log,{x,z,y:paper.bed(x,z),yaw:0},{quiet:true});
}
function play(q,count,input={}){
 for(let i=0;i<count&&!q.outcome&&!q.carbon.dialog;i++)step(q,typeof input==='function'?input(i):input);
}
test('The six printed colours match the original six seals and each has a different two-element solution',()=>{
 assert.deepEqual(C.CREW_COLOURS.map(r=>r[0]),W.MAIL.map(m=>m.seal));
 assert.equal(new Set(C.CREW_COUNTERS.slice(1)).size,6);
 for(let i=1;i<=6;i++){
    for(const reverse of [true,false]){
       const q=init(i),g=q.field.nests[i],o=g.enemies[0],plate=g.plate;
       assert.equal(plate.active,C.CREW_COUNTERS[i]);
       const pair=C.CREW_PAIRS[plate.active].pair;
       assert.equal(plate.closed,true);
       for(const slot of reverse?pair.slice().reverse():pair){
          C.crewDeal(q,q.heroes[slot],o,{kind:'edge',power:37,guard:8,element:true});
       }
       assert.equal(plate.closed,false);
       assert.equal(plate.broken,1);assert.equal(q.carbon.ink,100);
       assert(g.enemies.every(b=>b.cracked>0&&b.shield===0));
       assert.equal(q.stats.react[plate.active],1);
       assert.equal(C.crewEmbossBreak(q,o,h(q)),false);
    }
 }
});
test('A stamp learned in Bellwater works ashore and keeps the same cooldown on a change of scene',()=>{
 const q=init(1,1,1);
 q.book.port.album=1<<1;
 assert(C.crewWearStamp(q,1));
 q.heroes.forEach(a=>a.energy=17);
 C.crewEvent(q,'perfect',h(q),{slot:0});
 step(q);
 for(const a of q.heroes)assert.equal(a.energy,35);
 assert.equal(q.book.port.cooling[1],1080);
 assert(!C.crewWearStamp(q,1));
 C.crewCarbonSave(q);
 const book=C.crewReadRecord(q.book);
 assert.equal(book.port.worn,2);
 assert.equal(book.port.cooling[1],1080);
});
test('Real launch sites, street patrols and 3D anchors do not require an alternate island',()=>{
 const q=init(0,1,31);
 assert.equal(q.field.nests.length,14);
 assert(q.field.beams.length>60);
 const all=q.field.nests.flatMap(g=>g.list.map(o=>o.pos));
 assert.equal(all.length,40);
 for(const p of all){
    assert(Math.abs(p.y-W.groundAt(p.x,p.z))<.367);
    assert(p.y>W.waterAt(p.x,p.z)-.1);
    assert(paper.roof(p.x,p.y+.17,p.z,2.17)>2.16);
 }
 assert(!q.field.solids.length);
 const a=h(q);
 for(const id of [4,9,13,0]){
    const g=q.field.nests[id];
    a.x=g.x;a.z=g.z;a.y=g.y;
    C.crewWakeCarbon(q);
    assert(!q.foes.some(o=>o.gone||o.asleep));
    if(!g.done)assert(g.enemies.length);
    assert(q.foes.length<16);
 }
 const first=init();
 assert(first.foes.some(o=>o.patrol?.marks.length>=2));
 assert(first.foes.every(o=>!o.boss));
});
test('A negative is returned on a perfect dodge, Kindle or any timed switch. A jump is not a parry.',()=>{
 for(const tap of [K.evade,K.skill,K.orris,K.miri,K.sen,0,K.jump]){
    const q=init(13,1,127);
    let tapped=false;
    play(q,841,i=>{
       const b=q.carbon.trace.enemy,answer=!tapped&&b&&!b.turned&&b.strikes[0].at-q.t<=7&&q.t>251;
       if(answer)tapped=true;
       return {held:i<258?K.cut:0,y:i<171?1:0,tap:answer?tap:0};
    });
    const good=!!tap&&tap!==K.jump;
    assert(tapped);
    assert.equal(q.carbon.ledger.returns,+good);
    assert.equal(q.carbon.trace.best>0,good);
    assert.equal(q.field.nests[13].plate.broken,+good);
    const events=q.events.filter(e=>e.type==='carbon');
    assert(events.length>0&&events.every(e=>e.returned===good));
    if(good){
       assert.equal(q.carbon.ink,100);
       assert(q.heroes.every(a=>a.energy>=85));
    }
 }
});
test('Overprint retains three seconds, keeps past poses through a switch and never copies itself',()=>{
 const q=init(1,1,1,2),d=q.carbon.trace;
 let firstPose,stored,before,roll;
 play(q,760,i=>{
    if(!roll&&d.ally){
       roll=d.ally;
       firstPose=roll.poses[0];stored=JSON.stringify(firstPose);
       before=d.recorded;
    }
    return {held:i<291?K.cut:0,y:i<95?1:0,tap:i===290?K.copy:i===354?K.sen:0};
 });
 assert(roll&&roll.strikes.length>3&&before>3);
 assert(roll.strikes.every(k=>k.t>=roll.from&&k.t-roll.from<360));
 assert(d.best>0&&q.carbon.ledger.strokes===1);
 assert.equal(JSON.stringify(firstPose),stored);
 const n=d.recorded;
 const o=q.foes.find(o=>o.hp)||C.crewFoe(q,'dummy',h(q).x,h(q).z);
 C.crewDeal(q,h(q),o,{power:17,guard:3,passive:true,kind:'overprint'});
 C.crewTraceRecord(q);
 assert.equal(d.recorded,n);
 q.t+=361;
 C.crewTraceRecord(q);
 assert.equal(d.blows.length,0);
 assert.equal(C.crewTraceCast(q),false);
});
test('A shell can be sent back mid-flight. Both arcs agree at the reversal and end on the captain.',()=>{
 const q=init(13),o=q.foes.find(o=>o.boss),c=q.carbon;
 step(q);
 C.crewCannonRound(q,o,-1);
 const b=c.shots[0];
 assert.deepEqual(C.crewCannonPoint(b,q.t),b.from);
 q.t+=65;
 const at=C.crewCannonPoint(b,q.t);
 C.crewCannonReturn(q,b,o);
 assert.deepEqual(C.crewCannonPoint(b,q.t),at);
 const before=o.hp;
 o.x+=2;
 q.t=b.end;C.crewCannonTick(q,o);
 assert(o.hp<before&&b.done&&b.turned);
 const end=C.crewCannonPoint(b,b.end);
 assert.equal(end.x,o.x);assert.equal(end.z,o.z);
 assert(Math.abs(end.y-o.y-o.height*.44)<1e-5);
});
test('Four recovered colours summon Rusk, six and the island letters open a final reply at the real lamp',()=>{
 assert(!C.crewCarbonAvailable({won:15},13));
 assert(C.crewCarbonAvailable({won:30},13));
 const q=init(13,1,8192|127),c=q.carbon;
 assert(!q.foes.some(o=>o.boss));
 assert.equal(C.crewCarbonRoute(q),14);
 const a=h(q);
 Object.assign(a,{x:W.LAMP.x+3.63,z:W.LAMP.z,ground:true});
 a.y=paper.bed(a.x,a.z);
 const use=()=>{q.queue.push({key:K.use});C.crewCarbonVisit(q);};
 use();
 assert.equal(c.dialog.kind,'address');
 assert(!c.ledger.dawn);
 const old=W.STAT.done;W.STAT.done=342;
 W.STAT.found=W.MAIL.map(m=>m.id);c.dialog=null;
 use();
 assert.equal(c.dialog.kind,'dawn');
 assert(c.ledger.dawn);
 assert(!C.crewCarbonAvailable(c.ledger,14));
 W.STAT.done=old;W.STAT.found=[];
});

/* Controller inputs only. Run the route twice, once using mixed
   abilities and once with no changes to the persistent quest state. */
function partyInput(q,i){
const a=h(q),c=q.carbon,o=q.foes.filter(o=>o.hp&&!o.gone&&Math.abs(a.y-o.y)<11.5).sort((k,r)=>C.crewGap(k,a)-C.crewGap(r,a))[0];
if(!o)return {};
const forward=C.crewGap(a,o)>((C.crewRanged(a)?8.4:2.01)+o.r);
const due=c.trace.enemy?.strikes?.some(k=>k.at>q.t&&k.at-q.t<10&&C.crewGap(a,k)<k.r+.2);
const dodge=due||o.plan&&o.plan.wind>o.plan.age&&o.plan.wind-o.plan.age<10&&C.crewGate(o.plan,a,0);
let tap=(i%41===0&&c.ink>=100&&c.trace.blows.length?K.copy:0);
if(dodge)tap|=K.evade;
else if(i%73===0&&q.team>=100&&q.signs===15)tap|=K.chorus;
else if(i%60===0&&a.energy>99)tap|=K.burst;
else if(i%260===220)tap|=K.next;
else if(i%55===0&&a.skill<=0)tap|=K.skill;
return {y:forward?1:0,yaw:C.crewYaw(a,o),tap,held:K.cut};
}
for(const hand of [0,15])test('Complete all fourteen camps, reload, and revisit the beach with '+(hand?'the partners':'the original crew'),()=>{
 const log=W.readCarbonLedger({visited:true}),book=C.crewReadRecord({hand});
 for(let i=0;i<14;i++){
    const [,x,z]=C.CREW_CARBON[i];
    const q=C.crewCarbonBegin(paper,book,log,{x,z:z+10,y:paper.bed(x,z+10),yaw:0},{quiet:true});
    for(let j=0;j<22100&&!q.outcome&&!C.crewBit(log.won,i);j++){
       step(q,partyInput(q,j));
       if(q.carbon.dialog)q.carbon.dialog=null;
    }
    assert(C.crewBit(log.won,i),'camp '+i+' with '+q.stats.damage+' damage');
    C.crewCarbonSave(q);
 }
 assert.equal(log.won,16383);
 assert(log.strokes>6);
 assert.equal(book.totals.kills,40);
 const q=C.crewCarbonBegin(paper,C.crewReadRecord(book),W.readCarbonLedger(log),{x:0,z:187,yaw:0},{quiet:true});
 assert.deepEqual(q.foes,[]);
 assert.equal(q.carbon.ledger.won,16383);
 assert.equal(q.carbon.ledger.time,log.time);
});

test('all sixteen formations and their borrowed-side choices cross the ferry and survive a reload',()=>{
 for(let mask=0;mask<16;mask++){
    const book=C.crewReadRecord({hand:mask,otherArms:[1,0,1,1],front:mask%4});
    const q=C.crewPortBegin(book);
    const i=q.front,a=h(q);
    assert.equal(a.role,C.crewActorRole(mask,i));
    q.port.dialog=null;
    step(q,{tap:K.handoff});
    assert.equal(h(q).role,a.role^4);
    const first=C.crewPortSave(q);
    const clean=C.crewReadRecord(JSON.parse(JSON.stringify(book)));
    const copy=C.crewPortBegin(clean);
    assert.equal(copy.hand,mask^1<<i);assert.equal(h(copy).role,h(q).role);
    assert.equal(first.lead,i);
    assert.deepEqual(copy.roster.map(u=>u.arm),[0,0,0,0,1,0,1,1]);
    const ledger=W.readCarbonLedger({visited:false});
    const coast=C.crewCarbonBegin(paper,clean,ledger,{x:0,z:187,yaw:0},{quiet:true});
    assert.equal(h(coast).role,h(q).role);
    step(coast,{tap:K.handoff});
    assert.equal(h(coast).role,a.role);
    C.crewCarbonSave(coast);
    const wake=C.crewCarbonBegin(paper,C.crewReadRecord(clean),W.readCarbonLedger(ledger),{x:0,z:187,yaw:0},{quiet:true});
    assert.equal(wake.hand,mask);
    assert.equal(h(wake).role,a.role);
    assert.deepEqual(wake.roster.map(u=>u.arm),copy.roster.map(u=>u.arm));
 }
});

test('Bellwater and Mount Quire remember separate pairs on the seal and never restore spent marks',()=>{
 const book=C.crewReadRecord({port:{visited:true,duetMask:6}});
 const q=C.crewPortBegin(book);
 assert.equal(q.duetMask,6);assert.ok(C.crewEightReady(q));
 const ledger=W.readCarbonLedger({visited:true,duetMask:9});
 const pos={x:0,z:187,yaw:0};
 const island=C.crewCarbonBegin(paper,book,ledger,pos,{quiet:true});
 assert.equal(island.duetMask,9);
 island.team=100;island.signs=15;
 step(island,{tap:K.chorus});
 assert.equal(island.stats.eightfold,1);
 C.crewCarbonSave(island);C.crewPortSave(q);
 const clean=C.crewReadRecord(book);
 const port=C.crewPortBegin(clean),copy=C.crewCarbonBegin(paper,clean,W.readCarbonLedger(ledger),pos,{quiet:true});
 assert.equal(copy.duetMask,0);
 assert.equal(port.duetMask,6);
 port.port.dialog=null;port.team=100;port.signs=15;
 step(port,{tap:K.chorus});
 C.crewPortSave(port);
 assert.equal(C.crewReadRecord(clean).port.duetMask,0);
});
