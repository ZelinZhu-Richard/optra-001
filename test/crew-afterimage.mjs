import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crewBoot} from './crew-core.mjs';
import {rigBoot} from './crew-riglib.mjs';
import {plan} from './crew-vigil-controls.mjs';
const C=crewBoot(),K=C.CREW_KEY,read=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const wrap=read('58_turn_code').split('function readPressTape')[1].split('\n}')[0];
const media=read('86_film_input').split('async function openDeckleMedia')[1].split('\n}')[0];
const files=new Function('C',`"use strict";
 const {CREW_LAST_BYTES,CREW_AFTER_BYTES}=C, moviePrefix=66304+256;
 const crewAfterRead=b=>C.crewAfterRead(b,cardCrc);
 ${read('58_tape')}
 function readPressTape${wrap}
 }
 async function openDeckleMedia${media}
 }
 return {cardCrc,stampPng,openDeckleMedia};
`)(C);
const png=new Uint8Array(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64'));
const pose={at:231,lens:2,angle:-1.672,tilt:.27,zoom:1.13,tall:true};
const pack=(q,w=pose)=>C.crewAfterPack(q,w,files.cardCrc);
const unpack=bytes=>C.crewAfterRead(bytes,files.cardCrc);
const load=data=>{
 const job=C.crewAfterLoad(data);
 let code=0;
 for(let i=0;!code&&i<400;i++)code=C.crewAfterFeed(job,103);
 assert.equal(code,1);return job.q;
};
const state=q=>JSON.stringify([q.real,q.t,q.clock,q.seed,q.stats,q.focus,q.vigor,q.front,q.hand,q.outcome,q.combo,q.serial,
 q.people.map(a=>[a.role,a.hp,a.skill,a.x,a.y,a.z,a.yaw,a.action?.age,a.energy,a.stay,a.rain]),
 q.foes.map(a=>[a.id,a.hp,a.x,a.z,a.yaw,a.phase]),q.vigil.round,q.vigil.clock,q.vigil.turn,q.vigil.eyes]);
function run(level=1,glass=1,hand=0,idle=false){
 const q=C.crewVigilBegin(C.crewReadRecord({hand}),level,glass);
 C.crewWatchRecord(q);
 for(let j=0;j<15000&&!q.outcome;j++){
    if(j%823===374)C.crewClear(q);
    const cmd=idle?{}:plan(C,q,false);
    if(!idle&&j%54===9)cmd.pitch=.137;
    C.crewSeriesStep(q,cmd);
 }
 assert.ok(q.outcome);return q;
}
test('a shared print reproduces exact controls, loadout, last pose and stats for wins and defeats with no credit',async()=>{
 for(const [level,glass,hand,idle] of [[0,0,3,false],[1,1,15,false],[2,1,6,false],[2,0,9,true]]){
    const q=run(level,glass,hand,idle),before=state(q);
    const b=pack(q);assert.ok(b&&b.length<=C.CREW_AFTER_BYTES);
    const {after}=await files.openDeckleMedia(new Blob([files.stampPng(png,b)]));
    assert.ok(after);assert.equal(after.hand,hand);
    for(const [k,v] of Object.entries(pose))assert.equal(after[k],v);
    const replica=load(after);
    assert.equal(state(replica),before);
    const other=C.crewReadRecord({hand:4}),previous=JSON.stringify(other);
    assert.equal(C.crewVigilCredit(other,replica),false);
    assert.equal(JSON.stringify(other),previous);
    assert.equal(state(C.crewWatchSeek(q,null,pose.at)),state(C.crewWatchSeek(replica,null,pose.at)));
    assert.deepEqual(pack(replica),b);
 }
});
test('branch inside a hold, on either side of a block, mid hit stop and at the end. Only the new take changes',()=>{
 const q=run(),original=state(q),stamp=pack(q);
 const book=C.crewReadRecord(),first=JSON.stringify(book);
 const hit=q.watchTape.marks.find(v=>v.label==='Clock reversed');
 assert.ok(hit);
 for(const tick of [0,1,hit.t,299,300,301,708,q.real]){
    const r=C.crewAfterRace(q,tick),b=r.q;
    assert.equal(r.at,tick===q.real?q.real-240:tick);
    assert.equal(b.real,r.at);
    assert.notEqual(b.people[0],q.people[0]);
    assert.notEqual(b.book,q.book);
    assert.equal(b.queue.length,0);
    assert.equal(r.echo.real,b.real);
    for(let i=0;!b.outcome&&i<14000;i++){
       C.crewSeriesStep(b,i<35?{x:-1,tap:i?0:K.evade}:plan(C,b,false));
       if(i%27===0)assert.equal(C.crewAfterAdvance(r).real,Math.min(b.real,q.real));
    }
    assert.ok(b.outcome);
    assert.equal(C.crewVigilCredit(book,b),false);
    assert.equal(state(C.crewWatchSeek(b,null,b.real)),state(b));
    assert.equal(state(load(unpack(pack(b)))),state(b));
    assert.equal(state(q),original);
    assert.deepEqual(pack(q),stamp);
    assert.equal(JSON.stringify(book),first);
    assert.ok(C.crewAfterCompare(r));
 }
});
test('an idle loss can be changed into a win while the original still ends at the same tick',()=>{
 const q=run(1,0,0,true);
 assert.equal(q.outcome,'lost');
 const r=C.crewAfterRace(q,93),b=r.q;
 for(let i=0;i<14000&&!b.outcome;i++)C.crewSeriesStep(b,plan(C,b,false));
 assert.equal(b.outcome,'won');
 assert.equal(q.outcome,'lost');assert.match(C.crewAfterCompare(r),/victory/);
 assert.equal(C.crewVigilCredit(C.crewReadRecord(),b),false);
 assert.equal(state(C.crewAfterAdvance(r)),state(C.crewWatchSeek(q,null,b.real)));
});
test('an invalid or incomplete tape cannot introduce an action, camera pose or result',()=>{
 const q=run(),bytes=pack(q);
 assert.equal(unpack(null),null);
 assert.equal(unpack(bytes.slice(0,-1)),null);
 const wrong=bytes.slice();wrong[321]^=1;
 assert.equal(unpack(wrong),null);
 const sub=new Uint8Array(bytes.length+18);
 sub.set(bytes,7);
 assert.ok(unpack(sub.subarray(7,7+bytes.length)));
 for(const [kind,offset,value] of [
    ['Uint8',2,2],['Uint8',3,3],['Uint8',4,2],['Uint8',5,16],['Uint8',6,3],['Uint8',7,2],
    ['Uint16',8,65535],['Uint16',10,65535],['Float64',12,NaN],['Float64',20,Infinity],
    ['Float64',28,-1],['Uint16',36,0],['Uint16',38,1],['Uint16',40,0],['Uint16',42,2000],
    ['Uint32',44,4194304],['Uint32',48,0xffffffff],['Float64',52,1.1],['Float64',60,-2],
    ['Float64',68,NaN],['Float64',76,1e3]
 ]){
    const b=bytes.slice(),v=new DataView(b.buffer);
    v['set'+kind](offset,value);
    v.setUint32(b.length-4,files.cardCrc(b,0,b.length-4));
    assert.equal(unpack(b),null,'offset '+offset);
 }
 const data=unpack(bytes);data.end++;
 const job=C.crewAfterLoad(data);
 assert.equal(C.crewAfterFeed(job,15000),-1);
});
test('the original courier is a visible independent ghost. Changing role hides old meshes and closing frees the pool',()=>{
 const R=rigBoot(),q=run(),v=R.crewStage(q.field,1),r=C.crewAfterRace(q,42);
 const before=state(r.q);
 R.crewAfterShow(v,r);assert.equal(v.afterimage.size,0);
 const ghosts=[];
 for(const a of r.echo.people){
    const mirror={...r.echo,front:0,heroes:[{...a,x:9,z:-2,fade:1,action:null}]};
    R.crewAfterHide(v);R.crewAfterShow(v,{...r,echo:mirror});
    const rig=[...v.afterimage.values()].filter(b=>b.mesh.visible);
    assert.equal(rig.length,1);
    assert.equal(rig[0].role,a.role);assert.equal(rig[0].mesh.castShadow,false);
    ghosts.push(rig[0]);
 }
 assert.equal(state(r.q),before);assert.equal(v.afterimage.size,9);
 R.crewCloseStage(v);assert.equal(v.afterimage.size,0);
 for(const g of ghosts)assert.equal(g.mesh.parent,null);
});

test('three illustrated challenges play on one valid timeline. A miss can be retried from the same tick',()=>{
 const job=C.crewMomentBegin();
 let code=0;
 do{code=C.crewMomentStep(job,81);}while(!code);
 assert.equal(code,1);
 const src=job.q,home=state(src);
 assert.equal(src.real,3625);
 assert.equal(src.stats.damage,22932);
 assert.equal(src.outcome,'won');
 assert.equal(C.crewVigilCredit(C.crewReadRecord(),src),false);
 for(const i of [2,0,1])for(const active of [false,true]){
    const r=C.crewMomentFork(src,i),{q,at,drill}=r;
    assert.equal(q.real,C.CREW_MOMENTS[i].at);
    assert.ok(!C.crewMomentJudge(r));
    const buttons=[{0:K.heavy},{1:K.burst,154:K.miri,224:K.skill,300:K.burst},{20:K.skill,84:K.burst}][i];
    for(let j=0;!drill.over&&j<1499;j++){
       C.crewSeriesStep(q,active?{tap:buttons[j]||0,held:i?K.cut:K.heavy}:{});
       C.crewMomentJudge(r);
    }
    assert.equal(drill.over,true);
    assert.equal(drill.complete,active);
    assert.ok(q.real<=drill.deadline);
    if(!active)assert.equal(q.real,drill.deadline);
    if(i===0&&active)assert.equal(q.real-at,36);
    assert.equal(C.crewVigilCredit(C.crewReadRecord(),q),false);
    assert.equal(state(src),home);
 }
 assert.equal(C.crewMomentFork(src,4),null);
});
test('the gamepad has camera controls and shortcuts while returning D-pad and confirm to the menu',()=>{
 const src=read('86_company_watch').split('function crewWatchPad')[1].split('\n}')[0];
 const PAD={x:1,y:2,lb:4,rb:8,rs:16,a:32};
 const messages=[];
 const pad=new Function('PAD','crewWatchCommand','padAim','clamp','function crewWatchPad'+src+'\n}\nreturn crewWatchPad;')(
    PAD,(d,b)=>messages.push(b),x=>x,(x,a,b)=>Math.max(a,Math.min(b,x)));
 const d={watch:{angle:-1,tilt:.3},dirty:false};
 for(const tap of [1,2,4,8,16])assert.ok(pad(d,{tap},.016));
 assert.deepEqual(messages,['watchtake','watchphoto','watchprev','watchnext','watchlens']);
 assert.equal(pad(d,{tap:32,rx:.95,ry:.67},.016),false);
 assert.ok(d.watch.angle> -1&&d.watch.tilt>.3&&d.dirty);
 d.watch.print=true;
 for(const tap of [1,2,4,8])pad(d,{tap},.016);
 assert.equal(messages.length,5);
});

test('the director rebuilds the same edit from inputs alone on either parasol, without touching the result',()=>{
 for(let glass=0;glass<2;glass++){
    const q=run(1,glass),before=state(q),b=q.watchTape;
    const shots=C.crewShotPlan(b);
    assert.equal(shots[0].at,b.start);
    assert.equal(shots.at(-1).end,b.end);
    assert.ok(shots.length>4);
    assert.ok(new Set(shots.map(s=>s.lens)).size>1);
    assert.notEqual(shots.at(-1).lens,1);
    for(let i=0;i<shots.length;i++){
       const s=shots[i];
       assert.equal(s.at,shots[i-1]?.end??b.start);
       assert.ok(s.end-s.at>=111&&s.end-s.at<=374,'short or long cut '+(s.end-s.at));
       for(const t of [s.at,s.at+31,s.end-1]){
          const pose=C.crewShotPose(shots,t);
          assert.equal(pose.lens,s.lens);
          assert.ok(Math.abs(pose.angle)<=2*Math.PI&&pose.zoom<=1.65&&pose.zoom>=.65&&pose.tilt>=.031&&pose.tilt<=1.241);
          assert.deepEqual(C.crewShotPose(shots,t,true),C.crewShotPose(shots,s.at,true));
       }
    }
    const at=shots[3].at+42,view=C.crewShotPose(shots,at);
    const bytes=pack(q,{at,...view}),data=unpack(bytes);
    for(const k of ['lens','tilt','zoom','angle'])assert.equal(data[k],view[k]);
    assert.equal(data.at,at);
    const fresh=load(data);
    assert.deepEqual(C.crewShotPlan(fresh.watchTape),shots);
    assert.equal(state(q),before);
 }
});

test('a second take on either side of a block boundary owns its future camera track',()=>{
 const q=run(),tape=q.watchTape,home=JSON.stringify(tape.pages.map(p=>p.track));
 for(const t of [299,300,301,784,948]){
    const fork=C.crewAfterFork(q,t),b=fork.watchTape;
    assert.ok(b.pages.flatMap(p=>p.track).every(s=>s.tick<t));
    for(let i=0;i<119;i++)C.crewSeriesStep(fork,{x:-1,yaw:1.82});
    const samples=b.pages.flatMap(p=>p.track);
    assert.deepEqual(samples.map(s=>s.tick),Array.from({length:Math.ceil(fork.real/12)},(_,i)=>12*i));
    assert.equal(C.crewShotPlan(b).at(-1).end,fork.real);
    assert.equal(home,JSON.stringify(tape.pages.map(p=>p.track)));
 }
});
