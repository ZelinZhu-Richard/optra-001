import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {duelKit} from './duel-riglib.mjs';

const read=unit=>fs.readFileSync(new URL('../src/'+unit+'.js',import.meta.url),'utf8');
const fight=duelKit([
 read('74_storm_ink'),read('74_duel_gust'),read('45_review'),
 read('83_duel_ui').match(/function gustReceipt\([\s\S]*?\n\}/)[0],
 read('71_guardian_score').match(/function secondRingSound\([\s\S]*?\n\}/)[0],
 ` const AC={state:'running'},muted=false,beats=[],paperDrum=k=>beats.push(k);
 const lines=chaseInk(court.root,18,1248),shine=chaseGlows(court.root,19,28);
 camera.position.set(4,4,19);
 function print(d,t=d.time){
    lines.clear();shine.clear();
    courtGust({lines,shine},d,t);
    lines.finish();shine.finish();
    return lines.mesh.geometry.attributes.position.array.slice(0,lines.used()*12);
 }
 const strokes=[];
 const record=(key,...args)=>strokes.push([key,...args]);
 const ctx=new Proxy({},{get:(o,prop)=>(...args)=>record(prop,...args)});
 const inkLayer={at:-1,mesh:{},paint:ctx,map:{},width:768};`,
 read('74_ink').slice(read('74_ink').indexOf('function forecastInk('))
].join('\n'),['gustReceipt','inkLayer','print','secondRingSound','beats','clearedInk','forecastInk','strokes','duelPicture','takePicture']);
function volley(q,i,clear=true,gap=9){
 const d=q.newDuel(i);
 d.p.ink=100;
 d.b.z=d.p.z-gap-d.card.radius;
 const key=['feathers','double','stars'][i];
 Object.assign(d.b,{move:key,state:'wind',duration:1,age:.998,angle:Math.PI});
 for(let j=0;j<47;j++)q.duelStep(d);
 if(clear)q.orderDuel(d,'gale');
 return d;
}
test('Gust breaks every erased quill or wave at its last position and the replay sees the same paper',()=>{
 for(const q of [fight,fight.courtTest(true)])for(let i=0;i<3;i++){
    const d=volley(q,i);
    for(let j=0;j<24;j++)q.duelStep(d);
    assert.ok(!d.p.spent);
    const {shots,seals}=structuredClone(d);
    q.duelStep(d);
    assert.ok(d.p.spent&&d.stop>0);
    assert.equal(d.shots.length+d.seals.length,0);
    const cast=d.events.findLast(e=>e.type==='gale'),m=q.clearedInk.get(cast);
    assert.deepEqual(m.quills,shots.map(({x,z,angle})=>({x,z,angle})));
    assert.deepEqual(m.rings,seals.map(({x,z,r,age})=>({x,z,r,age})));
    assert.equal(q.gustReceipt(d,d.time),['5 quills scattered','2 rings cleared','9 quills scattered'][i]);
    const snap=structuredClone(d),tape=[];
    q.takePicture(tape,d);
    const before=q.print(d);assert.ok(before.length>0&&before.every(Number.isFinite));
    assert.deepEqual(d,snap);
    for(let j=0;j<137;j++)q.duelStep(d);
    assert.equal(q.print(d).length,0);
    assert.deepEqual(q.print(tape[0]),before);
    assert.deepEqual(tape[0],snap);
 }
});
test('a gust outside striking distance disperses a volley without a false hit or trail',()=>{
 const q=fight,d=volley(q,0,true,17);
 d.shots.length=0;
 d.seals.push({kind:'blot',move:'blot',x:15,z:-1,age:-1,r:1.42});
 for(let i=0;i<25;i++)q.duelStep(d);
 assert.ok(d.p.spent&&d.record.hits===0);
 assert.equal(d.seals.length,1);
 assert.equal(q.print(d).length,0);
 assert.equal(q.gustReceipt(d,d.time),'');
});
test('a cast on the very next tick erases the red rings even if the blink then freezes',()=>{
 const q=fight,d=volley(q,2);
 for(let i=0;i<24;i++)q.duelStep(d);
 const calls=q.strokes;
 calls.length=0;
 q.forecastInk(d,d.time);
 const circles=()=>calls.filter(([name,x,z,r])=>name==='arc'&&r===.731);
 assert.equal(circles().length,9);
 q.duelStep(d);
 assert.ok(d.stop>0&&d.time-q.inkLayer.at<.013);
 calls.length=0;q.forecastInk(d,d.time);
 assert.ok(calls.some(a=>a[0]==='clearRect'));
 assert.equal(circles().length,0);
 calls.length=0;q.duelStep(d);q.forecastInk(d,d.time);
 assert.equal(calls.length,0);
});
test('the second beat follows the surviving ring across slowdown and never sounds after a clear',()=>{
 const q=fight;
 for(const clear of [false,true]){
    const state={d:volley(q,1,clear)};
    state.d.slow=.433;
    q.beats.length=0;
    for(let j=0;j<241;j++){
       q.duelStep(state.d);
       q.secondRingSound(state);q.secondRingSound(state);
       if(q.beats.length&&state.d.time<1.23)assert.ok(state.d.seals.some(s=>s.age>=0&&s.age<.176));
    }
    assert.deepEqual(q.beats,clear?[]:[1.03]);
 }
});
