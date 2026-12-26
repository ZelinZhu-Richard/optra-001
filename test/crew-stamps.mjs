import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const C=crewBoot(),K=C.CREW_KEY;
function courier(worn,lead=0,kind='dummy'){
 const q=C.crewPortBegin(C.crewReadRecord({level:1,port:{visited:true,lead,worn,album:255,cleared:(1<<20)-1}}));
 C.crewFoe(q,kind,0,224.63,{aware:true});return q;
}
const stamped=q=>q.events.filter(e=>e.type==='postmark').map(e=>e.index);
function play(q,n,fn=()=>({})){
 for(let j=0;j<n;j++)C.crewSeriesStep(q,fn(q,j));
 return q;
}
const fresh=q=>C.crewPortBegin(C.crewReadRecord(JSON.parse(JSON.stringify(q.book))));
test('every storefront is physically reachable and the first two trades are equipped exactly once',()=>{
 const f=C.crewBellwater(),types=new Set();
 let p={visited:true,cleared:(1<<20)-1};
 for(const s of f.stalls){
    const q=C.crewPortBegin(C.crewReadRecord({port:{...p,mark:{...s.desk,yaw:s.yaw}}}));
    const a=C.crewLead(q);
    const base=f.solids[s.base],roof=f.solids[s.top];
    assert(Math.abs(f.floor(base.x,base.z,base.y+.01)-base.y)<.01);
    assert(Math.abs(f.floor(roof.x,roof.z,roof.y+.01)-roof.y)<.01);
    assert(C.crewGap(a,s.desk)<.02);
    C.crewSeriesStep(q,{tap:K.use});
    assert.equal(q.port.dialog?.kind,'stamp','counter '+s.id);
    assert.equal(q.port.dialog.id,s.stamp);
    types.add(s.type);
    p=C.crewPortSave(q);
    assert.equal(C.crewCountBits(p.album),types.size);
    assert.equal(C.crewCountBits(p.worn),Math.min(2,types.size));
    assert(C.crewBit(p.album,s.stamp));
    assert.equal(p.worn&~p.album,0);
 }
 assert.equal(types.size,8);assert.equal(p.album,255);
});
test('the album, route, two slots and cooldowns survive travel, save and malformed input',()=>{
 const m=C.crewStampRead({album:17,worn:255,cooling:[1,17,8,99,1e6]});
 assert.equal(m.worn,17);assert.deepEqual(m.cooling,[1,0,0,0,720,0,0,0]);
 assert.equal(C.crewCountBits(C.crewStampRead({worn:255,album:255}).worn),2);
 const q=courier(0);q.port.log.album=3;
 assert(C.crewWearStamp(q,0));assert(C.crewWearStamp(q,1));
 assert(!C.crewWearStamp(q,3));assert(!C.crewWearStamp(q,99));
 assert(!C.crewWearStamp(q,2));
 q.port.log.album=7;assert(!C.crewWearStamp(q,2));
 C.crewSetCourse(q,16);assert.equal(C.crewPortAim(q).label,'Fishmonger');
 q.port.log.cooling[0]=1514;
 assert(C.crewWearStamp(q,0));assert(C.crewWearStamp(q,2));
 C.crewPortSave(q);
 const r=fresh(q);assert.equal(r.port.log.cooling[0],1514);
 assert.equal(C.crewPortAim(r).task,16);
 assert.equal(r.port.log.worn,6);
 play(r,110);
 assert.equal(r.port.log.cooling[0],1404);
 r.port.threat=1;assert(!C.crewWearStamp(r,2));
});
test('a perfect dodge pays the whole team, a parry or switch raises a ward, and a plain hit can consume the crust',()=>{
 for(const [button,lead,idx] of [[K.evade,3,1],[K.skill,15,5],[K.sen,6,5],[0,5,0]]){
    const q=courier(button?34:1,0,'snip');
    // Keep the practice cutter alive for the in-combat lockout check.
    q.foes[0].hp=q.foes[0].max=1650;
    const a=C.crewLead(q);a.hp=653;
    play(q,170,q=>{
       const p=q.foes[0].plan;
       return {tap:p&&p.wind-p.age===lead?button:0};
    });
    assert.deepEqual(stamped(q),[idx]);
    if(idx===0)assert.equal(a.hp,653-q.stats.taken+Math.round(.24*a.max));
    if(idx===5)assert.equal(q.ward,440);
    if(idx===1)assert(q.heroes.every(a=>a.energy>=18));
    assert(!C.crewWearStamp(q,idx));
 }
});
test('three button-driven casts refresh all skills and a timed tag emits two stars. Repeated reactions cannot double pay',()=>{
 const q=courier(24),input=new Map([[0,K.skill],[44,K.sen],[131,K.skill],[202,K.miri],[307,K.skill]]);
 play(q,348,(_,j)=>({tap:input.get(j)}));
 assert.deepEqual(stamped(q),[4,3]);
 assert.equal(q.events.filter(e=>e.type==='shot'&&e.kind==='star').length,2);
 assert(q.heroes.every(a=>!a.skill));assert.deepEqual(q.stats.casts,[1,1,1,0]);
 const m=courier(4);
 for(const h of m.heroes)h.hp-=371;
 play(m,348,(_,j)=>({tap:input.get(j)}));
 assert(m.stats.react.reduce((a,b)=>a+b)>0);
 assert.deepEqual(stamped(m),[2]);
 assert(m.heroes.every(a=>a.hp>a.max-371));
});
test('perfect heavy releases and aerial hits from every courier trigger their own attacks with physical contacts',()=>{
 for(let i=0;i<4;i++){
    const q=courier(192,i),n=C.crewDrawTime(C.crewLead(q));
    play(q,173,(_,j)=>({tap:j===0?K.heavy:0,held:j<n+4?K.heavy:0}));
    assert.deepEqual(stamped(q),[7]);
    assert.equal(q.events.filter(e=>e.kind==='shoal'&&e.type==='strike'&&e.slot===i).length,3);
    const r=courier(192,i);
    play(r,144,(_,j)=>({tap:j===0?K.jump:j===14?K.cut:0}));
    assert.deepEqual(stamped(r),[6]);
    assert(r.events.some(e=>e.type==='strike'&&e.kind==='whorl'));
 }
});
test('shops have eight articulated species and every conversation has space for a steady shot',()=>{
 const v=rigBoot(),f=v.crewBellwater(),species=new Set();
 for(const s of f.stalls){
    const r=v.crewMerchantRig(s),view={trade:[],heroes:[]};
    view.trade[s.id]=r;species.add(r.mesh.geometry);
    for(let i=0;i<=6;i++){
       const [at,from]=v.crewTradeScene(view,{clock:41773,field:f,port:{counter:s.id}},i,i/6);
       r.mesh.updateMatrixWorld(true);
       assert(r.mesh.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
       assert.equal(f.clip(at,from,.103),1,'shop '+s.id);
    }
    v.crewDropRig(r);
 }
 assert.equal(species.size,8);
});
