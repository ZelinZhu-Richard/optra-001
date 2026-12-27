import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {harbour} from './crew-pleat-visit.mjs';
const C=rigBoot();

test('two canopy roofs per district travel with the quay and their slope follows the awning stripes',()=>{
 const {q}=harbour(C);
 const {field}=q;
 for(const b of field.pleat.wards){
    const awnings=b.blocks.filter(k=>k.skin.kind==='canopy');
    assert.equal(awnings.length,2);
    let distance=0;
    for(let j=0;j<=32;j++){
       const lift=.5-.5*Math.cos(j*Math.PI/16);
       C.crewPleatPitch(field,b,lift);
       for(const a of awnings){
          const s=a.skin;
          distance=Math.max(distance,Math.hypot(s.dx,s.dz));
          const dir=Math.sign(a.s);
          for(const x of [-2.56,0,2.56])for(const z of [-1.889,.453,1.889]){
             const pos=C.crewPleatPoint(b,b.r+a.r+x,a.s+z);
             // At one corner the taller shop's eaves cover the end
             // of the stripe. Sample the cloth below those eaves.
             const height=C.CREW_PLEAT.y+4.715+z*dir*.231;
             const y=field.floor(pos.x,pos.z,height+.001);
             assert.ok(Math.abs(y-height)<.00001);
             assert.ok(field.floor(pos.x,pos.z)>=y);
             const loose=field.floor(pos.x,pos.z,C.CREW_PLEAT.y+1.96);
             assert.ok(loose<=C.CREW_PLEAT.y+1.63);
          }
       }
    }
    assert.ok(distance>1);
 }
});
test('all 48 paper postmasters share one instanced draw and launch eight letters after the lamps light',()=>{
 const {q,a}=harbour(C,{raw:{pleat:{lit:15}}});
 const v=C.crewStage(q.field,1);v.eye=C.crewLens(a());
 const birds=()=>{
    C.crewPostbirds(v,q);
    const x=v.pleat.birds;
    assert.ok(x.at<=48&&x.record.length===x.at&&x.at===x.mesh.geometry.instanceCount);
    for(const stream of [x.roost,x.walk,x.fly,x.crest])assert.ok(stream.array.every(Number.isFinite));
    return x;
 };
 const x=birds();
 assert.ok(x.mesh.geometry.isInstancedBufferGeometry);
 assert.equal(x.at,48);
 assert.equal(x.record.filter(o=>o.mail).length,8);
 assert.ok(x.mesh.geometry.attributes.position.count/3<860);
 const duration=2*C.CREW_PLEAT.duration;
 let sent=false;
 for(const b of q.field.pleat.wards)C.crewPleatPull(b);
 for(let j=0;j<duration;j++){
    ++q.t;
    for(const b of q.field.pleat.wards){
       C.crewPleatHingeStep(q.field,b);
       if(!b.move&&b.goal===1)C.crewPleatPull(b,0);
       for(let k=0;k<5;k++){
          const p=C.crewPostbirdPath(b,k,q.t/120);
          assert.ok(p.y>=p.ground);
          assert.ok(p.air>=0&&p.air<=1&&Math.abs(p.slope)<=C.CREW_PLEAT.pitch+.001);
       }
    }
    if(j%4)continue;
    assert.ok(birds()===x);
    for(const mail of x.record)if(mail.mail&&mail.y>C.CREW_PLEAT.y+7)sent=true;
 }
 assert.ok(sent);
 q.book.pleat.lit=0;
 birds();
 assert.ok(x.at<=32&&x.record.every(o=>!o.mail));
 q.pleat.active={i:4};birds();
 assert.equal(x.at,0);
 assert.equal(x.mesh.visible,false);
 C.crewCloseStage(v);
});
test('the win handoff on any street faces a visible reward and Collect has priority over replay',()=>{
 const {q,a,ward,wait,K}=harbour(C);
 const v=C.crewStage(q.field,1);
 v.eye=C.crewLens(a());
 const dispose=[];
 for(const i of [0,1,2,3]){
    const b=ward(i);
    C.crewPleatForm(q,b,i%2);
    const m=q.pleat.active={i,mode:'play',at:q.t-4200};
    C.crewPleatWin(q,m,true);
    wait(67);
    wait(44,K.use);
    assert.ok(!q.pleat.active);
    assert.equal(C.crewGliderNear(q),i);
    const cue=C.crewPleatStatus(q);
    assert.equal(cue.key,'shop');
    assert.match(cue.label,/^Collect /);
    C.crewShowActors(v,q);
    const rack=v.pleat.ports[i].stall.rig;
    assert.ok(rack.mesh.visible);
    rack.mesh.material.addEventListener('dispose',()=>dispose.push(i));
    for(const aspect of [.44,.77,1,1.777,2.33]){
       C.crewFollow(v,q,.04,aspect,{snap:true,cinema:false});
       const p=rack.mesh.position.clone().project(v.cam);
       assert.ok(Math.abs(p.x)<.82&&Math.abs(p.y)<.88&&p.z<1&&p.z>0);
    }
    assert.ok(C.crewGliderTake(q,i+1));
    C.crewMarketLife(v,q);
    assert.ok(!rack.mesh.visible);
    C.crewPleatPlace(q,b,b.r-8);
    assert.equal(C.crewPleatStatus(q).key,'visit');
 }
 assert.equal(q.book.pleat.gliders,15);
 C.crewCloseStage(v);
 assert.equal(dispose.length,4);
});
