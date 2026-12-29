import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
import {D,run} from './duel_bench.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const rig=duelKit([
 ...['73_guardians','73_blackfin','74_storm_ink','74_wick_comet','74_blackfin','74_first_bonds','74_first_ink',
    '74_duel_snare','74_duel_ground','74_edge','74_duel_edge'].map(read),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0]
].join('\n'),['guardians','poseGuardian','courtReply','settleGuardian','snareWings','snarePlay','INK_MOVES']);
const {Vector3}=rig.THREE;
const point=new Vector3();
function bottom(group){
 let y=Infinity;
 group.traverseVisible(o=>{
    if(!o.isMesh||o.material.transparent)return;
    const a=o.geometry.attributes.position;
    for(let i=0;i<a.count;i++)y=Math.min(y,point.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).y);
 });
 return y;
}
function pose(k,d,entry=0,freed=0,u=-1){
 const h=k.guardians[d.index],floor=k.court.root.position;
 floor.set(...d.card.sky);
 k.poseGuardian(d,d.time,entry,freed);
 if(u>=0)k.courtReply(d,u);
 if(!d.index)k.snareWings(d,h,freed);
 k.settleGuardian(d,entry,freed);
 h.root.updateWorldMatrix(true,true);
 const gap=bottom(h.root)-floor.y;
 assert.ok(gap>=.03099&&gap<13,`${d.card.name} ${d.b.move} ${d.b.state} ${d.b.age} at ${gap}`);
 return h;
}
function bones(h){
 const result=[];
 h.root.traverseVisible(o=>{
    if(o.isMesh&&!o.material.transparent)result.push(o.matrixWorld.toArray());
 });
 return result;
}

for(const index of [0,1,2]){
 const d=rig.newDuel(index),{b,card}=d;
 test(card.name+' clears the actual translated floor through every attack, blow and release',()=>{
    const quiet=rig.courtTest(true);
    const start={...b};
    const moves=new Set([...card.score.flat(),...card.away]);
    for(const move of moves)for(const state of ['wind','strike','recover','stagger','change']){
       const {wind,span,rest}=rig.INK_MOVES[move];
       const duration={wind,strike:span,recover:rest,stagger:2.64,change:2.08}[state];
       for(let n=0;n<=40;n++){
          const t=d.time=2.57+.2121*n;
          Object.assign(b,start,{state,duration,age:duration*n/40,phase:n%2,move,yaw:n*.771,step:n*.31});
          d.events=n%3?[{id:n+1,type:n%2?'hit':'sealbreak',yaw:b.yaw+.71*(n%2?1:-1),k:1.47,t:t-.067}]:[];
          const before=structuredClone(d);
          pose(rig,d);
          if(!(n%5))pose(quiet,d);
          assert.deepEqual(d,before);
       }
    }
    Object.assign(b,start);d.events=[];
    for(let i=0;i<=64;i++){
       const u=i/64;d.time=3.24*u;
       pose(rig,d,Math.max(0,1-u*2),0,u);
       pose(rig,d,0,u);
    }
 });
}
test('seeking before and after the first freed wing leaves the same paper and cuff anchors',()=>{
 const k=rig,d=k.newDuel(),h=k.guardians[0],frames=[];
 k.camera.position.set(...d.card.sky).add(new Vector3(2.152,4.381,13.3));
 k.camera.lookAt(new Vector3(...d.card.sky));k.camera.updateMatrixWorld(true);
 const draw=index=>{
    const u=index/95;
    Object.assign(d.b,{move:'wing',state:index<32?'strike':index<64?'change':'stagger',
       phase:index>=32?1:0,age:index%32/31,duration:1,yaw:-4*u});
    d.time=8*u;
    pose(k,d);
    k.snarePlay(d,h,d.time,0,true,true);
    return bones(h);
 };
 for(let n=0;n<96;n++)frames.push(draw(n));
 for(let n=95;n>=0;n--)assert.deepEqual(draw(n),frames[n]);
});
test('the planted tripod stays on its black toes during a scuttle, including the speed-up',()=>{
 const k=rig,d=k.newDuel(1),h=k.guardians[1];
 Object.assign(d.b,{move:'scuttle',state:'strike',duration:.76,step:.311});
 for(let i=0;i<151;i++){
    d.time=2.134+(d.b.age=.76*i/150);
    k.poseGuardian(d,d.time);
    const stance=h.legs.map(({hip})=>hip.position.y===h.body.position.y);
    pose(k,d);
    assert.equal(stance.filter(Boolean).length,3);
    h.legs.forEach(({knee},j)=>{
       const y=bottom(knee)-d.card.sky[1]-.031;
       if(stance[j])assert.ok(Math.abs(y)<.00002,'toe missed floor by '+y);
       else assert.ok(y>-.00002&&y<.151,'toe missed stride by '+y);
    });
 }
});
test('a wing swept through vertical cannot lift Vesper by a metre in one tick',()=>{
 const d=rig.newDuel(0,2);
 Object.assign(d.b,{move:'wing',state:'strike',duration:.34});
 let last=null;
 for(let n=0;n<=120;n++){
    d.time=5.494+(d.b.age=.34*n/120);
    const h=pose(rig,d);
    const body=h.body.position.y;
    const wrist=h.feathers[0].wing.rotation.z;
    if(last){
       assert.ok(Math.abs(body-last.body)<.061);
       assert.ok(Math.abs(wrist-last.wrist)<.115);
    }
    last={body,wrist};
 }
});

test('interruptions carry the previous joint into the next tick across all nine contests',()=>{
 let breaks=0,finishes=0;
 function mark(d){
    const h=pose(rig,d);
    return [h.body.position.y,...(h.feathers?h.feathers.flatMap(f=>[f.arm.rotation.z,f.wing.rotation.z]):
       h.legs?h.arms.flatMap(a=>[a.elbow.rotation.x,a.arm.rotation.z]):h.spine.map(b=>b.position.y))];
 }
 for(const index of [0,1,2])for(const level of [0,1,2]){
    let previous;
    run(index,level,'trained',901,0,d=>{
       if(previous&&previous.b.state!==d.b.state){
          const before=mark(previous),after=mark(d);
          if(d.b.state==='stagger')breaks++;
          if(previous.b.state==='stagger')finishes++;
          for(let n=0;n<after.length;n++)assert.ok(Math.abs(before[n]-after[n])<.205,
             `${d.card.name} ${d.b.move} ${previous.b.state} to ${d.b.state} joint ${n} ${before[n]} -> ${after[n]}`);
       }
       previous=D.duelPicture(d);
    });
 }
 assert.ok(breaks>5&&finishes>5);
});
