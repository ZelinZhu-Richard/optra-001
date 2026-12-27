import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {boot} from './core.mjs';
import {speaker} from './crew-speaker.mjs';

const C=crewBoot(),K=C.CREW_KEY,W=boot('2026-12-27',C),paper=W.quirePaper();
const h=C.crewLead;
function ride(opts={},spec={}){
 const b=C.crewReadRecord(spec);
 const ledger=W.readCarbonLedger({visited:true,lead:b.front});
 const q=C.crewCarbonBegin(paper,b,ledger,{x:0,y:paper.bed(0,187),z:187,yaw:0},{quiet:true});
 const a=h(q),w=C.crewAlbaBegin(q,opts),o=w.keeper;
 const go=(n=1,key={})=>{
    for(let i=0;i<n;i++)C.crewSeriesStep(q,typeof key==='function'?key(i):key);
 };
 return {q,a,o,w,go};
}

test('all ten tells lock on the paper before their first active frame. Last dry place has a safe centre',()=>{
 const moves=Object.keys(C.CREW_IRO_MOVES);
 assert.equal(new Set(moves.map(k=>C.CREW_IRO_MOVES[k].form)).size,10);
 assert.deepEqual(new Set([...C.CREW_IRO_FIRST,...C.CREW_IRO_SECOND]),new Set(moves));
 for(const [i,key] of [...moves,'dry'].entries()){
    const {q,a,o,go}=ride();
    const safe=key==='dry'&&i<moves.length;
    C.crewAlbaBoard(q,a,0,key==='dry'&&!safe?4.2:.182);
    const p=C.crewIroOrder(q,o,key);
    const hp=a.hp;
    assert.ok(p.hold>=34&&p.hold<p.wind,key);
    go(p.wind-p.hold);
    assert.ok(p.locked,key);
    const aim={...p.mark};
    go(p.hold-1);
    assert.deepEqual(p.mark,aim);
    assert.equal(a.hp,hp,key);
    assert.equal(o.phase,'wind');
    go(p.hit+90);
    assert.equal(a.hp===hp,safe,key);
 }
});

test('one well timed jump clears the expanding wake without being allowed a second reward',()=>{
 const {q,a,w,o,go}=ride();
 const p=C.crewIroOrder(q,o,'stone');
 const hp=a.hp;
 go(p.wind-13);
 go(98,i=>({tap:i?0:K.jump,held:i<26?K.jump:0}));
 assert.equal(a.hp,hp);
 assert.equal(w.leaps,1);
 assert.equal(p.touched,0);
});

test('the parasol pockets frontal arrows, insulating colours and guard. The same arrow can hit from behind',()=>{
 const {q,a,o,go}=ride();
 const p=C.crewIroOrder(q,o,'glass'),hp=o.hp;
 go(p.wind-1);assert.ok(o.iro.cover);
 const shot={kind:'arrow',key:'cut',power:313,guard:89,element:1};
 for(let n=0;n<6;n++)assert.equal(C.crewDeal(q,a,o,shot),0);
 assert.equal(p.captured,4);
 assert.deepEqual([o.hp,o.fracture,q.signs,q.stats.hits],[hp,0,0,0]);
 C.crewAlbaBoard(q,a,0,o.feather.z-3);
 assert.ok(C.crewDeal(q,a,o,shot)>0);
 assert.ok(o.fracture>0&&q.signs);
 go();assert.ok(q.shots.length>p.count);
});

test('a locked pool can be left under Iro. The stagger can only be spent once with a close strike',()=>{
 const {q,a,w,o,go}=ride();
 C.crewAlbaBoard(q,a,0,-1.12);
 const p=C.crewIroOrder(q,o,'rain');
 go(p.wind-1);
 assert.ok(p.strokes[0].locked&&o.iro.cover);
 const hp=a.hp;
 C.crewAlbaBoard(q,a,0,5.1);
 go();
 assert.ok(o.open&&o.plan===null);
 assert.equal(a.hp,hp);
 assert.deepEqual([w.returns,w.breaks],[1,1]);
 const hit={kind:'edge',power:77,guard:17};
 C.crewDeal(q,a,o,hit);
 C.crewAlbaBoard(q,a,0,-1.12);
 C.crewDeal(q,a,o,{...hit,passive:true});
 assert.equal(w.finishes,0);
 const cut=C.crewDeal(q,a,o,hit);
 assert.equal(w.finishes,1);
 assert.ok(cut>C.crewDeal(q,a,o,hit)+1000);
 assert.equal(w.finishes,1);
});

test('one blow cannot skip the second round or reward the first round as a clear',()=>{
 const {q,a,o,w,go}=ride();
 C.crewDeal(q,a,o,{kind:'edge',power:1e7,guard:1});
 assert.equal(o.hp,o.iro.half);assert.ok(a.energy>48);
 go(4);
 assert.equal(w.mode,'change');
 assert.equal(C.crewAlbaCredit(C.crewReadRecord(),q),false);
 w.skip=true;go();
 assert.equal(w.mode,'duel');
 assert.ok(o.second&&w.round===2);
});

test('taking a rescue mid-fall keeps the fight, rewards timing and never leaves a broken wing attachment',()=>{
 for(const age of [20,24,82,83]){
    const {q,a,o,w,go}=ride();
    const hp=o.hp;a.energy=0;
    Object.assign(a,C.crewAlbaPoint(w.pose,17,-11,-5),{feather:null,ground:false});
    go();
    assert.equal(w.mode,'lift');
    go(age-1);go(1,{tap:K.cut});
    const fast=age>=24&&age<=82;
    go((fast?127:159)-age);
    assert.equal(w.catch.fast,fast);
    assert.equal(w.mode,'duel');assert.ok(a.ground&&a.feather);
    assert.equal(a.energy,fast?29:0);assert.equal(o.hp,hp);
    assert.equal(w.rescues,1);assert.equal(w.duel,1);
 }
});

test('skipped and unskipped scenes end on identical simulation ticks, locations, clocks and skill times',()=>{
 function run(skip,home){
    const {q,a,w,o,go}=ride({arrive:true,home});
    const snapshots=[];
    const advance=()=>{
       const span=C.CREW_ALBA_SCENES[w.mode];
       w.skip=skip;go(skip?1:span);
       snapshots.push([w.mode,w.t,q.t,q.real,a.skill,w.storm,w.rise,a.x,a.y,a.z,o.x,o.y,o.z,q.controls.yaw]);
    };
    advance();a.skill=900;o.hp=o.iro.half;go();advance();
    assert.equal(a.skill,215);o.hp=0;go();advance();
    if(home){
       assert.equal(w.mode,'home');advance();
    }
    assert.equal(w.mode,'won');
    assert.equal(w.duration,2);
    return snapshots;
 }
 for(const home of [false,true])assert.deepEqual(run(false,home),run(true,home));
});

test('a defeat by real attacks and three automatic switches goes to a rematch, never a Carbon Fleet checkpoint',()=>{
 const {q,w,go}=ride({},{level:2});
 const checkpoint=JSON.stringify(q.carbon.ledger);
 for(let i=0;i<16000&&w.mode!=='retry';i++)go();
 assert.equal(w.mode,'retry');assert.equal(q.stats.falls,4);
 assert.ok(!q.outcome&&!q.carbon.dialog&&!q.carbon.save);
 assert.equal(JSON.stringify(q.carbon.ledger),checkpoint);
 assert.equal(C.crewAlbaCredit(C.crewReadRecord(),q),false);
});

test('the Wing belongs to the current adventure. Only the stamped watch crosses into a merged Press book',()=>{
 const full={found:['tarn'],delivered:['tarn']},side={carbon:{visited:true,won:16}};
 const valid=C.crewAlbaMail(full,side);
 assert.ok(valid.home);
 for(const [s,j] of [[{},side],[full,{}],[{found:['tarn']},side],[full,{carbon:{visited:true,won:4}}],[full,{carbon:{visited:true,won:-1}}]]){
    assert.equal(C.crewAlbaMail(s,j).home,false);
 }
 const b=C.crewReadRecord({crane:{home:true,rows:[{best:1,wins:-1,flags:15}]}});
 assert.ok(!b.crane.home&&!b.crane.clear);
 const {q,w,o,go}=ride(valid,{level:1});
 Object.assign(w,{returns:2,rescues:1,finishes:1,hands:255});
 o.second=true;o.hp=0;go();
 for(let i=0;i<2;i++){w.skip=true;go();}
 assert.equal(C.crewAlbaCredit(b,q),true);
 assert.equal(C.crewAlbaCredit(b,q),false);
 const saved=C.crewReadRecord(JSON.parse(JSON.stringify(b)));
 const merged=C.crewJoinBooks(C.crewReadRecord(),saved);
 assert.ok(merged.crane.home);
 const r=merged.crane.rows[1];
 assert.deepEqual([r.wins,r.best,r.flags,r.returned],[1,1,14,2]);
});


test('the wing stroke sets the score clock across slow frames. A pause or mute leaves no input to the mixer',()=>{
 const {api,d,calls,positions,amps,delays,pump,peak}=speaker(C);
 const {q,w,o,go}=ride({arrive:true,home:true});
 let n=0;
 const frame=()=>{
    const count=[3,10,1,8,12,5,2,1,7][n++%9];
    go(count);pump(q,count/120);
    assert.equal(d.audio.pulse,Math.floor(w.moment/10));
 };
 for(let i=0;i<397;i++)frame();
 const seen=calls.length;
 api.stop(d);assert.ok(!d.audio&&delays.length);
 frame();
 assert.ok(d.audio&&calls.length>=seen);
 for(const key of Object.keys(C.CREW_IRO_MOVES)){
    C.crewAlbaBoard(q,h(q),0,3.9);
    const p=C.crewIroOrder(q,o,key);
    for(let i=0;i<177&&o.plan===p;i++){
       h(q).hp=h(q).max;frame();
    }
 }
 o.hp=o.iro.half;
 for(let i=0;i<251;i++)frame();
 o.hp=0;
 for(let i=0;i<650&&w.mode!=='won';i++)frame();
 assert.equal(w.mode,'won');
 assert.ok(peak()<=46&&calls.length>950);
 assert.ok(positions.some(n=>n.pan.value<0)&&positions.some(n=>n.pan.value>0));
 assert.ok(amps.every(n=>n<1));
 const len=calls.length;
 api.mute();pump(q);
 assert.ok(!d.audio&&calls.length===len&&d.soundSerial===q.serial);
});

const base=(city=false,options={})=>{
 const b=C.crewReadRecord({port:{visited:true},...options});
 if(city){let q=C.crewPortBegin(b);q.port.dialog=null;return q;}
 return C.crewCarbonBegin(paper,b,W.readCarbonLedger({visited:true,lead:b.front}),{x:0,z:187,y:paper.bed(0,187),yaw:0},{quiet:true});
};
function relay(city,extras={},dir=1,gap=4.53){
 const q=base(city,{crane:{rows:[{wins:1,best:397}]},...extras});
 const a=h(q),at=C.crewPoint(a,0,0,gap);
 const o=C.crewFoe(q,'lance',at.x,at.z,{hp:12568,wait:533,aware:true});
 q.foes=[o];o.yaw=C.crewYaw(o,a);q.focus=o.id;a.safety=0;
 const p=C.crewPlan(q,o,'lance');
 for(let i=0;i<p.wind+6&&!q.rainward;i++)C.crewSeriesStep(q,{tap:i===p.wind-8?K.evade:0,x:i>p.wind-10?dir:0,yaw:a.yaw});
 const z=q.rainward;
 const advance=t=>{
    const tap=z?.ready?K.jump:[14,53,92].includes(t)?K.next:0;
    C.crewSeriesStep(q,{tap});
 };
 return {q,o,z,a,advance};
}
test('a Needle Knight sets up a four-colour Storm relay on either shore, on all difficulties and with either hand',()=>{
 for(const city of [false,true])for(const level of [0,1,2])for(const hand of [0,15]){
    const {q,z,advance}=relay(city,{level,hand});
    assert.equal(q.stats.perfect,1);
    assert.ok(z.ready);
    const mixer=speaker(C);
    for(let i=0;i<332;i++){
       advance(q.t-z.start);
       if(i%7===0)mixer.pump(q,7/120);
    }
    assert.equal(z.marks,15);
    assert.equal(q.ward,221);
    assert.equal(q.stats.switches,3);
    assert.ok(z.bolts.every(b=>b.hits===1));
    assert.deepEqual(z.bolts.map(b=>b.role),hand?[4,5,6,7]:[0,1,2,3]);
    assert.equal(q.events.filter(e=>e.type==='rainFork'&&e.last).length,1);
    assert.ok(mixer.calls.length&&mixer.peak()<=46);
 }
});
test('no early unlock. The opportunity expires and cannot be taken through an obstruction',()=>{
 const sealed=relay(true,{crane:{clear:true,rows:[]}}).q;
 assert.equal(sealed.stats.perfect,1);
 assert.ok(!sealed.rainward);
 const late=relay(false);
 for(let i=0;i<246;i++)C.crewStep(late.q);
 assert.ok(!late.q.rainward);
 const {q,z,o,advance}=relay(true);
 for(let i=0;i<16;i++)advance(q.t-z.start);
 assert.equal(z.bolts.length,1);
 q.field.clip=()=>.449;
 const hp=o.hp;
 for(let i=0;i<87;i++)C.crewStep(q);
 assert.equal(o.hp,hp);
 assert.ok(z.bolts[0].struck&&!z.bolts[0].hits);
 const {q:wing,w}=ride({},{crane:{rows:[{wins:1}]}});
 C.crewRainInvite(wing,h(wing),w.keeper);
 assert.ok(!wing.rainward);
});
