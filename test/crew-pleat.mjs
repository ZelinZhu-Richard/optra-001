import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY,P=C.CREW_PLEAT,at=C.crewPleatPoint,local=C.crewPleatLocal,h=C.crewLead,step=C.crewSeriesStep;

const street=(index=0,r=26,s=0,folded=0,who=0)=>{
 const field=C.crewSoundField({pleat:{shape:folded}}),town=C.crewPleatField(field,folded),b=town.wards[index];
 const book=C.crewReadRecord({});book.pleat={shape:folded};const pos=at(b,r,s);
 pos.yaw=Math.atan2(-b.dx,-b.dz);pos.y=field.floor(pos.x,pos.z);
 const q=C.crewNew({field,book,stage:'field',front:who%4,hand:who<4?0:15,pos});q.pleat={};
 field.before=q=>C.crewPleatShift(q);
 const a=h(q);C.crewGround(q,a);
 return {q,a,b,field};
};

test('all sixteen hinged leaves have constant arc length, a continuous top and a shared sight test',()=>{
 const {q,field:f}=street();
 assert.equal(f.rocks.length,95);
 const below={x:0,z:0,y:P.y-2},above={...below,y:32};
 const visits=new Map();
 for(const b of f.pleat.wards){
    for(const flip of [1,0]){
       C.crewPleatPull(b,flip);
       for(let j=0;j<=P.duration;j++){
          C.crewPleatHingeStep(f,b);
          let r=P.hub,height=P.y;
          for(const panel of b.panels){
             const r1=r+P.span*Math.cos(b.theta),a=at(b,r),c=at(b,r1);
             const begin=C.crewStratum(panel,a.x,a.z),end=C.crewStratum(panel,c.x,c.z);
             assert.ok(Math.abs(begin-height)<1e-6);
             assert.ok(Math.abs(Math.hypot(r1-r,end-begin)-P.span)<1e-6);
             assert.ok(Math.abs(f.floor(c.x,c.z)-end)<1e-6);
             above.x=below.x=panel.x;above.z=below.z=panel.z;
             const t=f.clip(above,below,0);
             assert.ok(Math.abs(32+t*(below.y-32)-panel.y)<1e-5);
             for(const [dx,dz] of panel.poly)assert.ok(C.crewWithin(panel,panel.x+dx,panel.z+dz));
             r=r1;height=end;
          }
          assert.ok(Math.abs(height-P.y)<1e-6);
          assert.ok(Math.abs(r+P.quay-b.r)<1e-6);
       }
       assert.equal(b.open,flip);
    }
 }
 for(const row of f.grid.values()){
    assert.equal(new Set(row).size,row.length);
    for(const x of row)visits.set(x,1);
 }
 assert.equal(visits.size,f.solids.length);
 assert.equal(q.t,0);
});
test('a traveller standing on a seam, balcony, roof or moving leaf returns to the same place',()=>{
 for(let i=0;i<4;i++)for(const r of [10,19.8,20,26.1,32.4,45,57.6,70.2,79,90,95]){
    const {q,a,b,field}=street(i,r);
    const y=a.y;
    for(let j=0;j<660;j++){
       if(j%165===0)assert.ok(C.crewPleatSnap(q,b));
       step(q,{});
       assert.ok(a.ground&&!a.swim&&!a.climb);
       assert.ok(Math.abs(field.floor(a.x,a.z)-a.y)<1e-5);
    }
    assert.ok(Math.abs(local(b,a).r-r)<1e-6);
    assert.ok(Math.abs(a.y-y)<1e-6);
 }
});
test('all four streets are walkable in both directions, at rest and during a change of shape',()=>{
 for(let i=0;i<4;i++)for(const dir of [1,-1])for(const folded of [0,15])for(const wait of [-1,0,54,124,176,221,313,406]){
    const {q,a,b,field:f}=street(i,12,-2,folded,i+4);
    if(dir<0){
       Object.assign(a,at(b,b.r-5,-2));
       C.crewGround(q,a);
    }
    let ok=false;
    for(let t=0;t<1800;t++){
       if(t===wait)C.crewPleatSnap(q,b);
       step(q,{y:1,yaw:Math.atan2(-dir*b.dx,-dir*b.dz)});
       const {r}=local(b,a);
       assert.ok(a.ground&&!a.swim&&a.barrier!==q.t);
       assert.ok(Math.abs(f.floor(a.x,a.z)-a.y)<.005);
       if(dir===1?r>b.r-10:r<12){ok=true;break;}
    }
    assert.ok(ok,[i,dir,folded,wait].join('/'));
 }
});
test('jumping as the street folds launches a flight, the brightest crease gives the highest launch',()=>{
 for(let i=0;i<4;i++){
    const highs=[];
    for(const delay of [0,74]){
       const {q,a,b}=street(i,25.4);
       C.crewPleatSnap(q,b);
       let y=a.y;
       for(let j=0;j<195;j++){
          step(q,{tap:j===delay?K.jump:0});
          y=Math.max(y,a.y);
       }
       assert.ok(y-P.y>14);
       const e=q.events.find(e=>e.type==='paperLeap');
       assert.equal(e.gold,delay>0);
       highs.push(y);
       step(q,{tap:K.jump});
       assert.equal(q.pleat.vault,null);
       assert.ok(a.glide);
    }
    assert.ok(highs[1]>highs[0]+5);
 }
});
