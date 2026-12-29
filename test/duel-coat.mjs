import assert from 'node:assert/strict';
import test from 'node:test';
import {duelKit} from './duel-riglib.mjs';
import {run} from './duel_bench.mjs';

const kit=duelKit();
const {newDuel,SWORD_MOVES:moves,ready,scene,court,fightingTuck:actor,journal,crewV:V,camera}=kit;
const point=n=>n.getWorldPosition(V());
const close=(p,q,e=1e-7)=>assert.ok(p.distanceTo(q)<e,`${p.toArray()} != ${q.toArray()}`);
function* swings(){
 for(const [action,s] of Object.entries(moves)){
    const d=newDuel(0);
    for(let i=0;i<=38;i++){
       const u=i/38;
       d.p.action=action;d.time=d.p.age=u*s.span;
       d.p.spent=+(d.time>=s.wind);
       d.p.yaw=5*u-.6;
       yield d;
    }
 }
}
test('a separate coat follows the duelling body and the glove stays on the grip',()=>{
 scene.updateMatrixWorld(true);
 const skeleton=()=>Object.values(kit.TK.j).map(j=>j.matrixWorld.toArray());
 const saved=skeleton();
 const fall=journal.wick={fall:{side:-1,save:2,caught:5,perfect:3}};
 const before=structuredClone(fall);
 court.root.position.set(66,102,-163);
 for(const d of swings()){
    const prior=structuredClone(d),a=ready(d);
    assert.ok(!a.body.visible&&a.coat.mesh.visible&&a.pin.mesh.visible);
    close(point(a.body),point(a.coat.mesh));
    close(point(a.pin.mesh),kit.plumeBand(a.coat.j.hat,false));
    if(a.blade.root.visible){
       const hand=a.coat.j.hand1,grip=a.blade.root;
       close(point(hand),point(grip));
       const axis=hand.localToWorld(V(0,.1*grip.scale.x,0));
       close(axis,grip.localToWorld(V(0,0,-.1)));
    }
    assert.deepEqual(d,prior);
 }
 assert.deepEqual(fall,before);
 assert.deepEqual(skeleton(),saved);
 delete journal.wick;
});
test('both patterns keep their own copy of the feather and leave it behind on a new journey',()=>{
 journal.wick={fall:{side:1,save:-1,caught:0,perfect:0}};
 const d=newDuel(2);
 try{
    for(let i=0;i<8;i++){
       const old=!!(i&1),won=!!(i&2);
       kit.testCoat(old);
       if(won)journal.duels.kite={wins:1};else delete journal.duels.kite;
       const a=ready(d);
       assert.equal(a.body.visible,old);assert.equal(a.coat.mesh.visible,!old);
       assert.equal(a.pin,won?a.blue:a.bound);
       assert.ok(a.pin.mesh.visible&&(!a.blue||a.blue.mesh.visible!==a.bound.mesh.visible));
       close(point(a.pin.mesh),kit.plumeBand(old?a.j.hat:a.coat.j.hat,old));
    }
    delete journal.wick;kit.testCoat(false);
    const a=ready(d);
    assert.ok(!a.pin.mesh.visible);
    const other=kit.courtCourier(scene,a);
    assert.ok(other.body.visible);
    assert.equal(kit.courtPrintRig(other).parts.length,12);
    let rig=false;
    other.body.traverse(o=>{if(o.isSkinnedMesh)rig=true;});
    assert.ok(!rig);
 }finally{kit.testCoat(false);delete journal.wick;delete journal.duels.kite;}
});
test('the depth stamp uses the coat’s exact joint transforms and follows changes of outfit',()=>{
 const u=kit.makeCourtTrace(actor,court.root);
 let coat=null,n=0;
 for(const d of swings()){
    const old=n++%3===2;
    kit.testCoat(old);ready(d);
    const center=point(actor.body);
    camera.position.copy(center).add(V(2,1.62,4));
    camera.lookAt(center);camera.updateMatrixWorld();
    kit.courtTraceWindow(u,actor,camera);
    assert.equal(u.stamp.children.filter(m=>m.visible).length,1);
    assert.equal(u.plain.visible,old);
    assert.equal(u.coat.visible,!old);
    if(old)continue;
    if(!coat)coat=u.coat;
    assert.equal(coat,u.coat);
    const {position,part,ink}=coat.geometry.attributes;
    const joints=coat.material.uniforms.uParts.value;
    const hero=actor.coat.mesh;
    for(let i=n%137;i<position.count;i+=347){
       const c=V().fromBufferAttribute(position,i);
       const heroPos=hero.localToWorld(hero.applyBoneTransform(i,c.clone()));
       const proof=c.applyMatrix4(joints[part.getX(i)]);
       close(proof,heroPos);
       assert.ok(Number.isFinite(ink.getX(i)));
    }
 }
 kit.testCoat(false);
 assert.equal(u.stamp.children.length,2);
});

function floorProbe(r){
 const {position,skinIndex}=r.mesh.geometry.attributes;
 const points=r.mesh.skeleton.bones.map(b=>({b,vs:new Map()}));
 const origin=V();
 for(let i=0;i<position.count;i++){
    const v=V().fromBufferAttribute(position,i);
    points[skinIndex.getX(i)].vs.set(v.toArray().join(','),v);
 }
 return label=>{
    let lo=Infinity;const y0=court.root.getWorldPosition(origin).y;
    for(const {b,vs} of points){
       const m=b.matrixWorld.elements;
       for(const {x,y,z} of vs.values()){
          const h=x*m[1]+y*m[5]+z*m[9]+m[13]-y0;
          if(h<0)assert.fail(`${label} ${b.name} below floor by ${-h}`);
          if(h<lo)lo=h;
       }
    }
    return lo;
 };
}
test('the shoulder goes forward on a forward dodge and the soles, feather and hat clear the floor',()=>{
 kit.testCoat(false);
 const d=newDuel(),p=d.p;
 journal.wick={fall:{side:-1,save:-1,caught:0,perfect:0}};
 const a=ready(d),sole=floorProbe(a.coat),feather=floorProbe(a.pin);
 p.rollX=0;p.rollZ=-1;
 for(let j=0;j<=176;j++){
    const u=j/176;p.action='roll';d.time=p.age=u*moves.roll.span;
    ready(d);
    const lo=sole('roll '+j);
    feather('roll '+j);
    if(j===28)assert.ok(point(a.coat.j.head).z<point(a.body).z-.25);
    if(j===0||j===176)assert.ok(lo<.006);
 }
 delete journal.wick;
 for(const s of swings()){
    if(s.p.action==='roll')continue;
    ready(s);
    const lo=sole(s.p.action+' '+s.p.age);
    assert.ok(lo<.006,`${s.p.action} ${lo}`);
 }
});
test('the leading boot stays planted through support and running sideways cannot cross the ankles',()=>{
 const d=newDuel(),p=d.p;
 for(const dir of [0,Math.PI/2,-Math.PI/2,Math.PI]){
    const x=Math.sin(dir),z=-Math.cos(dir);
    let hold=null;
    const stride=Math.abs(x)>.5?.693/2:.693;
    for(let i=0;i<=80;i++){
       const travel=i/80*stride;
       Object.assign(p,{vx:6.68*x,vz:6.68*z,moved:travel,speed:6.68,x:travel*x,z:travel*z,yaw:0});
       const a=ready(d),here=point(a.coat.j['foot-1']);
       if(!hold)hold=here;else close(here,hold);
    }
 }
 for(let n=0;n<73;n++){
    const angle=n*Math.PI/36;
    p.vx=6.68*Math.sin(angle);p.vz=-6.68*Math.cos(angle);
    for(let i=0;i<67;i++){
       p.moved=i*.020946;
       const {j}=ready(d).coat;
       const space=point(j.foot1).x-point(j['foot-1']).x;
       assert.ok(space>.19,`${angle} step ${i} ${space}`);
    }
 }
});

test('reduced motion slides under the same attack with the same clock and no inversion',()=>{
 const soft=kit.courtTest(true);
 const a=newDuel(),b=soft.newDuel();
 kit.orderDuel(a,'roll');soft.orderDuel(b,'roll');
 let side=0;
 for(let i=0;i<135;i++){
    kit.duelStep(a);soft.duelStep(b);
    const fast=ready(a),slow=soft.ready(b);
    assert.deepEqual(a,b);
    close(fast.root.position,slow.root.position);
    assert.ok(point(slow.coat.j.head).y>point(slow.body).y+.44);
    if(point(fast.coat.j.head).y<point(fast.body).y)side++;
 }
 assert.ok(side>10);
});

test('both grips and the real feather point follow the opponent on the exact damage tick',()=>{
 for(const old of [true,false])for(const rig of [kit,kit.courtTest(true)]){
    rig.testCoat(old);
    for(let index=0;index<3;index++)for(const [key,m] of Object.entries(moves)){
       if(!m.damage)continue;
       for(let i=0;i<13;i++){
          const d=rig.newDuel(index),{p,b,card}=d;
          const gap=key==='gale'?2.5:Math.max(.77,m.reach*i/12);
          const facing=-2.78+.472*i,range=gap+card.radius;
          const delta=Math.sin(facing)*.61;
          p.yaw=facing-delta;b.x=p.x-Math.sin(facing)*range;b.z=p.z-Math.cos(facing)*range;
          p.action=key;p.spent=1;d.time=p.age=Math.ceil(m.wind*120)/120;
          const a=rig.ready(d),blade=a.blade.root,grip=point(blade);
          const right=old?a.j.eR.localToWorld(V(0,-.258,0)):point(a.coat.j.hand1);
          close(right,grip);
          if(key==='heavy'||key==='finish'){
             const left=old?a.j.eL.localToWorld(V(0,-.258,0)):point(a.coat.j['hand-1']);
             close(left,blade.localToWorld(V(0,0,.137)));
          }
          const z=-Math.max(1.341,range-.83*card.radius);
          const target=rig.court.root.localToWorld(V(p.x+Math.sin(facing)*z,key==='finish'?1.46:1.208,p.z+Math.cos(facing)*z));
          const edge=blade.localToWorld(V(.16,.013,-1.91));
          close(edge.sub(grip).normalize(),target.sub(grip).normalize());
       }
    }
    rig.testCoat(false);
 }
});
test('a held combo hits on its own schedule and a pose can be revisited after another swing',()=>{
 const d=newDuel(),baseline=newDuel();
 for(const r of [d,baseline]){
    r.input.held='cut';r.b.z=r.p.z-r.card.radius-1;
    r.b.duration=6;
 }
 const steps=[],done=new Set();
 for(let i=0;i<166;i++){
    kit.duelStep(d);kit.duelStep(baseline);
    const a=ready(d);
    if(d.p.spent&&!done.has(d.p.action)){
       done.add(d.p.action);
       steps.push([structuredClone(d),a.blade.glow.getWorldPosition(V()),point(a.coat.j.hand1)]);
    }
    assert.deepEqual(d,baseline);
 }
 assert.deepEqual([...done],['first','second','wheel']);
 for(const [q,tip,hand] of steps.reverse()){
    const a=ready(q);
    close(tip,point(a.blade.glow));close(hand,point(a.coat.j.hand1));
 }
});

test('the stroke runs to the tip and keeps its length even between distant samples',()=>{
 const a=actor.arc,mesh=a.mesh;
 const {position:pos,uv}=mesh.geometry.attributes;
 const row=i=>V().fromBufferAttribute(pos,i);
 const span=Math.hypot(.16,.013,1.91);
 for(const hz of [12,20,30,60,90,144]){
    for(const [action,m] of Object.entries(moves)){
       if(!m.damage)continue;
       a.clear();
       let count=0;
       const d=newDuel(1);
       d.p.action=action;
       for(let j=0;j<=hz*m.span;j++){
          const t=j/hz;
          d.time=2+t;d.p.age=t;
          d.p.x=t;d.p.yaw=t*1.41;
          const blade=ready(d).blade.root;
          if(!mesh.visible)continue;
          count++;
          const n=1+mesh.geometry.drawRange.count/6;
          assert.ok(n<=pos.count/2);
          if(uv.getX(0)===0){
             close(row(0),mesh.worldToLocal(point(blade)),.000002);
             close(row(1),mesh.worldToLocal(blade.localToWorld(V(.16,.013,-1.91))),.000002);
          }
          for(let k=0;k<n;k++){
             const v=uv.getX(2*k);
             assert.ok(v<=1&&v>=0);
             assert.equal(v,uv.getX(2*k+1));
             if(k>0)assert.ok(v>uv.getX(2*k-2));
             const size=row(2*k).distanceTo(row(2*k+1))/span;
             assert.ok(size>=.99999&&size<1.54001);
          }
          const state=pos.array.slice(),rows=mesh.geometry.drawRange.count;
          ready(d);
          assert.deepEqual(pos.array,state);
          assert.equal(mesh.geometry.drawRange.count,rows);
       }
       assert.ok(count>=1,action+' at '+hz);
       d.p.action='';d.time+=.21;
       assert.ok(!ready(d).arc.mesh.visible);
    }
 }
});
test('a seek, new attack, return to court or reduced motion leaves no connecting stroke',()=>{
 const soft=kit.courtTest(true);
 const d=newDuel();
 const sample=(t,age,key='heavy')=>{
    d.p.age=age;d.time=t;d.p.action=key;
    assert.equal(soft.ready(d).arc.mesh.visible,false);
    return ready(d).arc.mesh.visible;
 };
 actor.arc.clear();
 assert.equal(sample(5,.405),false);
 assert.equal(sample(5.08,.485),true);
 assert.equal(sample(4,.426),false);
 assert.equal(sample(4.031,.457),true);
 assert.equal(sample(4.042,.107,'first'),false);
 assert.equal(sample(4.094,.159,'first'),true);
 actor.arc.clear();
 assert.equal(sample(4.111,.176,'first'),false);
 assert.equal(sample(4.124,.189,'first'),true);
 assert.equal(sample(4.231,.296,'first'),true); // fading without more samples
 assert.equal(sample(4.284,.349,'first'),false);
 assert.equal(sample(5.11,.386),false);
 assert.equal(sample(5.14,.416),true);
 assert.equal(sample(5.26,.536),false);
});

test('a blow catches the right boot at every bearing without moving the recorded impact',()=>{
 const q=duelKit('', ['incoming']);
 q.court.root.position.set(361.07,884.252,-278.302);
 for(let i=0;i<24;i++){
    const a=i*Math.PI/12,x=Math.cos(a),z=Math.sin(a);
    const d=q.newDuel(1),{p,b}=d;
    const yaw=p.yaw=i*.761;
    b.x=p.x-Math.sin(yaw)*8;b.z=p.z-Math.cos(yaw)*8;
    b.duration=4;
    const at=point(q.ready(d).coat.j.head);
    q.incoming(d,'wing',p.x-x,p.z-z);
    const frame=structuredClone(d);
    const doll=q.ready(d);
    const head=point(doll.coat.j.head),shift=head.clone().sub(at);
    assert.ok(x*shift.x+z*shift.z>.214);
    assert.deepEqual(d,frame);
    for(let j=0;j<47;j++){
       q.duelStep(d);
       const {coat,blade}=q.ready(d);
       close(point(coat.j.hand1),point(blade.root));
       const left=point(coat.j['foot-1']),right=point(coat.j.foot1);
       const across=right.sub(left).dot(V(Math.cos(yaw),0,-Math.sin(yaw)));
       assert.ok(across>.192);
       assert.ok(point(blade.glow).y-q.court.root.position.y>.481);
    }
    close(point(q.ready(frame).coat.j.head),head);
 }
});
test('a hit on a committed arc keeps both gloves on the quill and preserves aim',()=>{
 const q=duelKit('', ['incoming']);
 for(const classic of [false,true]){
    q.testCoat(classic);
    for(const key of ['heavy','wheel','first','second']){
       const d=q.newDuel(0),{p,b}=d;
       b.z=p.z-d.card.radius-1.14;b.duration=5;
       Object.assign(p,{action:key,age:moves[key].wind,spent:1});
       const base=q.ready(d).blade.root;
       const axis=base.localToWorld(V(.16,.013,-1.91)).sub(point(base)).normalize();
       q.incoming(d,'wing',p.x+2,p.z);
       const a=q.ready(d),q0=a.blade.root;
       close(axis,q0.localToWorld(V(.16,.013,-1.91)).sub(point(q0)).normalize());
       close(point(q0),classic?a.j.eR.localToWorld(V(0,-.258,0)):point(a.coat.j.hand1));
       if(key==='heavy'){
          const second=classic?a.j.eL.localToWorld(V(0,-.258,0)):point(a.coat.j['hand-1']);
          close(second,q0.localToWorld(V(0,0,.137)));
       }
    }
 }
});

const blades=['first','second','wheel','heavy','finish'];
function through(rig,a,hit){
 const blade=a.blade.root;
 const from=blade.localToWorld(V(0,.064,-.23)),tip=blade.localToWorld(V(.16,.013,-1.91));
 const at=rig.court.root.localToWorld(V(hit.x,hit.type==='sealbreak'?1.522:1.231,hit.z));
 const line=tip.sub(from);
 const u=line.dot(at.clone().sub(from))/line.lengthSq();
 assert.ok(u>=0&&u<=1+1e-9,'outside the raised edge '+u);
 close(at,from.addScaledVector(line,u));
 return u;
}
test('the raised gold ridge goes through the hit on every shoulder, including held and off-hand cuts',t=>{
 let n=0;
 for(const key of blades)for(let i=0;i<3;i++)for(let step=0;step<=33;step++){
    const m=moves[key];
    const gap=.46+((key==='finish'?3.78:m.reach+m.step*.87)-.46)*step/33;
    const yaw=-1.73+i*2.66+step*.23;
    const d=newDuel(i),{p,b,card}=d;
    b.x=b.z=0;b.duration=5;
    if(key==='finish')b.state='stagger';
    Object.assign(p,{x:Math.sin(yaw)*(card.radius+gap),z:Math.cos(yaw)*(card.radius+gap),
       yaw,comboUntil:.54,combo:Math.max(0,blades.indexOf(key)%3)});
    kit.orderDuel(d,key==='heavy'||key==='finish'?'heavy':'cut');
    for(let j=0;j<100&&!p.spent;j++)kit.duelStep(d);
    assert.equal(p.action,key);
    const e=d.events.find(x=>['hit','block','sealbreak'].includes(x.type));
    if(!e)continue;
    n++;
    const record=structuredClone(d);
    for(const classic of [true,false]){
       kit.testCoat(classic);
       const a=ready(d);
       through(kit,a,e);
       const grip=point(a.blade.root);
       close(grip,classic?a.j.eR.localToWorld(V(0,-.258,0)):point(a.coat.j.hand1));
       if(key==='heavy'||key==='finish'){
          const rear=classic?a.j.eL.localToWorld(V(0,-.258,0)):point(a.coat.j['hand-1']);
          close(rear,a.blade.root.localToWorld(V(0,0,.137)));
       }
    }
    assert.deepEqual(d,record);
    d.events.push({...e,id:d.next+1,type:'hit',wing:e.id,x:p.x+7,z:p.z-8});
    through(kit,ready(d),e);
 }
 assert.equal(n,493);
 t.diagnostic(n+' contacts, both coats and a separate companion flash');
});

test('during a rush the wrist stays on its side of the hilt when the two bodies overlap',t=>{
 const rig=duelKit('', ['courtRim']);
 let n=0,throughCharge=0,worst=0;
 for(const kind of ['pace','mash','smash','trained','reader'])for(let i=0;i<3;i++)for(let level=0;level<3;level++){
    let last;
    run(i,level,kind,42,.138,d=>{
       if(last?.t===d.time)return;
       const {p}=d;
       if(!blades.includes(p.action)){last=null;return;}
       if(Math.abs(p.age-moves[p.action].wind)>.045)return;
       const a=rig.ready(d),q=a.blade.root.getWorldQuaternion(new rig.THREE.Quaternion());
       const e=d.events.findLast(e=>e.t===d.time&&['hit','block','sealbreak'].includes(e.type));
       if(e){
          const s=d.events.findLast(e=>e.type==='swing');
          const at=rig.courtRim(s,e);
          if(at!==e){
             throughCharge++;
             assert.ok(Math.hypot(at.x-s.x,at.z-s.z)>=.66899);
             assert.ok(Math.hypot(e.x-s.x,e.z-s.z)<1.6);
          }
          through(rig,a,{...e,...at});
          n++;
       }
       if(last&&last.age<p.age&&d.time-last.t<.012)worst=Math.max(worst,q.angleTo(last.q));
       last={q,t:d.time,age:p.age};
    });
 }
 assert.ok(worst<.445&&throughCharge>0&&n>1400);
 t.diagnostic(n+' moving hits, '+throughCharge+' charges and a maximum turn of '+worst.toFixed(3)+' radians');
});
