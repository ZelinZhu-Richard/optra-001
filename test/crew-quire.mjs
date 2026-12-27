import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
const c=crewBoot(),k=c.CREW_KEY,w=boot(undefined,c),paper=w.quirePaper();
function start(x,z,i=0,y=paper.bed(x,z)){
 return c.crewNew({field:c.crewQuire(paper),pos:{x,y,z,yaw:0},front:i%4,hand:i>=4?15:0,stage:'field'});
}
const lead=c.crewLead,step=c.crewSeriesStep;
test('all eight couriers can vault the five actual folds of Mount Quire using movement and a held jump',()=>{
 for(let i=0;i<8;i++){
    const q=start(0,64,i),a=lead(q);
    assert.equal(a.role,i);
    while(a.y<117.9&&q.t<4370){
       const old=a.y;
       step(q,{held:k.jump,y:1,yaw:0});
       assert.ok(Math.abs(a.y-old)<.49);
       assert.ok(Number.isFinite(a.x+a.y+a.z+q.vigor));
       assert.ok(a.y>paper.bed(a.x,a.z)-.49);
    }
    assert.ok(a.y>=117.9);
    const tops=q.events.filter(e=>e.type==='vault').map(e=>Math.round(e.y));
    assert.equal(tops.length,5);
    [34,60,84,104,118].forEach((v,j)=>assert.ok(Math.abs(tops[j]-v)<3));
 }
});
test('the grip passes to a second courier on a rock face and a dodge kicks away',()=>{
 const q=start(0,64);
 while(!lead(q).climb&&q.t<803)step(q,{held:k.jump,y:1});
 const first=lead(q),old=first.y;
 assert.ok(first.climb);
 for(let i=0;i<62;i++)step(q,{held:k.jump,y:1,tap:i===0?k.miri:0});
 const m=lead(q);assert.equal(m.slot,2);assert.ok(!first.climb);
 assert.ok(m.climb&&m.y>old+1.9);
 step(q,{held:k.jump,y:1,tap:k.evade});
 assert.ok(!m.climb&&m.vy>5&&m.vz>1);
});
test('a ceiling over the Gutter stops a kite launch but allows walking below and gliding above',()=>{
 const x=82,z=85,bed=paper.bed(x,z),bridge=paper.floor(x,z);
 assert.ok(bridge-bed>9);
 assert.equal(paper.floor(x,z,bed+.14),bed);
 const eye={x,y:bed+1.55,z},sky={x,y:bridge+2,z};
 assert.ok(paper.clip(eye,sky,.08)<.91&&paper.clip(sky,eye,.08)<.23);
 const bottom=bed+.1+paper.roof(x,bed+.1,z,23);
 for(const y of [bed,bridge]){
    const q=start(x,z,1,y),a=lead(q);let max=y;
    for(let j=0;j<141;j++){
       step(q,{tap:!j?k.ride:0});
       max=Math.max(max,a.y);
    }
    if(y===bed)assert.ok(max+1.79<=bottom+.015&&max>bed+6);
    else assert.ok(max>bridge+11&&a.glide);
 }
});
test('Miri and her ink stay on the raised tarn and travel at sea level off the coast',()=>{
 for(const [x,z] of [[70,-45],[0,228]]){
    const sea=paper.water(x,z),q=start(x,z,2),a=lead(q);
    assert.ok(a.swim);
    step(q,{tap:k.ride});
    for(let t=0;t<28;t++){
       step(q,{y:1});
       assert.ok(Math.abs(a.y-sea-.113)<.003&&a.travel&&!a.swim);
       assert.equal(c.crewOnSoil(q,a).y,sea);
    }
    assert.ok(z-a.z>2.75);
 }
});
test('wind and rain come from the live island, including the grip lining and stamina from lost letters',()=>{
 const r=w.SKY.rain;w.SKY.rain=.882;
 const sample=(grip,reserve)=>{
    const q=start(0,46),a=lead(q);
    q.field.paper={...paper,grip,reserve};
    for(let t=0;t<350;t++)step(q,{y:1,held:k.jump});
    assert.ok(a.climb);
    const wind=w.airAt(a.x,a.y+1.1,a.z,{});
    assert.ok(Math.abs(q.climate.windX-wind.x)<.124);
    assert.equal(q.climate.rain,.882);
    return [a.y,q.vigor];
 };
 try{
    const plain=sample(false,1),lined=sample(true,1),letter=sample(true,1.5);
    assert.ok(lined[0]>plain[0]+.88);
    assert.ok(lined[1]>plain[1]+3);
    assert.ok(letter[1]>lined[1]+1);
 }finally{w.SKY.rain=r;}
});
