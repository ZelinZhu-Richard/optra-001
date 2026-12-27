import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),W=boot(undefined,C),paper=W.quirePaper();
const K=C.CREW_KEY,H=C.crewLead,tick=C.crewSeriesStep;
function trip(city=false,raw={}){
 const b=C.crewReadRecord({port:{visited:true},...raw});
 if(city){
    const q=C.crewPortBegin(b);
    q.port.dialog=null;
    return q;
 }
 const p=W.readCarbonLedger({visited:true,lead:b.front});
 return C.crewCarbonBegin(paper,b,p,{x:0,y:paper.bed(0,187),z:187,yaw:0},{quiet:true});
}
test('Skylark climbs the actual mountain, turns at the ocean boundary and hands back the original letter',()=>{
 const q=trip(),p=q.carbon,f=q.field;
 const line=[];
 let high=0,turn=false;
 for(let i=0;i<3110;i++){
    tick(q,{y:1,tap:!i?K.fly:0});
    const a=H(q);
    assert.ok(q.plane);
    assert.equal(a.ground,false);
    assert.ok(Math.hypot(a.x,a.z)<f.radius);
    high=Math.max(high,a.y);
    if(i%300===0)line.push(a.z);
    if(q.plane.away)turn=true;
 }
 assert.ok(high>108&&high<=C.CREW_WING_TOP);
 assert.ok(turn&&Math.min(...line)<-145&&line.at(-1)>60);
 tick(q,{tap:K.fly});
 assert.ok(H(q).glide&&H(q).vy>0&&!q.plane);
 assert.ok(Math.hypot(H(q).vx,H(q).vz)>10);
 assert.equal(q.carbon,p);assert.equal(q.field,f);
 assert.equal(q.t,3111);
});
test('hop off at First Ferry and land on the actual sloping roof of the west house',()=>{
 const q=trip(true),a=H(q),before=C.crewPortSave(q).mark;
 const yaw=1.92;
 for(let t=0;t<210;t++)tick(q,{tap:t?0:K.fly,y:.69,yaw});
 assert.ok(q.plane&&a.y>46);
 assert.deepEqual(C.crewPortSave(q).mark,before);
 tick(q,{tap:K.fly,yaw});assert.ok(a.glide);
 for(let t=0;t<320&&!a.ground;t++)tick(q,{tap:t?0:K.jump,yaw});
 assert.ok(a.ground&&!a.swim);
 assert.equal(q.field.solids[a.deck]?.kind,'tiles');
 assert.ok(Math.abs(q.field.floor(a.x,a.z)-a.y)<.018);
 const book=C.crewReadRecord({...q.book,port:C.crewPortSave(q)});
 const p=H(C.crewPortBegin(book));
 assert.ok(C.crewGap(a,p)<.004&&Math.abs(p.y-a.y)<.01);
});
test('a dodge roll clears the lower wing through steep descending turns on either shore',()=>{
 for(const city of [false,true]){
    const q=trip(city);
    for(let i=0;i<4600;i++){
       tick(q,{x:.798*Math.sin(i*.00844),y:.811,tap:i===0?K.fly:i%298===201?K.evade:0,held:i>206?K.heavy:0});
       if(i<179||i%5)continue;
       const a=H(q),f=q.plane;
       const bank=f.bank+f.side*Math.PI*2*(1-f.roll/80);
       assert.ok(a.y-C.crewAirDeck(q,a.x,a.z)>3.3);
       for(const sign of [-1,1]){
          const half=3.16*sign*Math.cos(bank);
          const tip=C.crewPoint(a,half,Math.sin(bank)*3.16*sign+.36,0);
          assert.ok(tip.y>C.crewAirDeck(q,tip.x,tip.z));
          assert.ok(q.field.clip(a,tip,.054)>.999);
       }
    }
 }
});
test('every living courier can take over the same moving hull without losing momentum',()=>{
 const q=trip(true);
 for(let t=0;t<264;t++)tick(q,{tap:t?0:K.fly});
 const f=q.plane,seen=new Set([C.crewRole(H(q))]);
 for(let i=0;i<8;i++){
    const before=H(q);
    tick(q,{tap:i%2?K.next:K.handoff});
    const a=H(q);
    assert.equal(q.plane,f);
    assert.ok(a!==before&&C.crewGap(before,a)<.41);
    assert.ok(a.fade===1&&!before.fade);
    assert.ok(Math.hypot(a.vx,a.vz)>15);
    seen.add(C.crewRole(a));
    for(let t=0;t<94;t++)tick(q,{});
 }
 assert.equal(seen.size,8);
});
test('swimming, an overhang, a running chase or a live ground fight prevent takeoff',()=>{
 const q=trip(true),a=H(q);
 a.swim=true;assert.ok(C.crewFlightBlock(q));a.swim=false;
 q.port.threat=1;assert.ok(C.crewFlightBlock(q));q.port.threat=0;
 q.archive.mode='chase';assert.ok(C.crewFlightBlock(q));q.archive.mode='idle';
 const b=C.crewBlock(q.field,a.x,a.y+7,a.z,2,2,{deep:.42});
 assert.ok(C.crewFlightBlock(q));b.off=true;
 assert.equal(C.crewFlightBlock(q),'');
});


test('an overhanging eave stays out of the first few metres of the lens, including a narrow launch',()=>{
 for(const city of [true,false]){
    const q=trip(city),views=[.387,.462,.78,1.143,1.74,2.18].map(ratio=>({
       cam:new C.THREE.PerspectiveCamera(55,ratio,.065,1740),heroes:[],foes:new Map(),ratio,last:0
    }));
    for(let i=0;i<2279;i++){
       tick(q,{tap:i===0?K.fly:i%256===211?K.evade:0,held:i>546?K.heavy:0});
       if(i%4)continue;
       const a=H(q),f=q.plane;
       const pose=new C.THREE.Euler(f.pitch,a.yaw,f.bank+C.crewWingSpin(f),'YXZ');
       for(const v of views){
          const e=C.crewFollow(v,q,4/120,v.ratio),p=v.cam.position;
          if(i&&i<188)assert.ok(Math.abs(e.crane-v.last)<.167);
          v.last=e.crane;
          if(i<32)continue;
          for(const x of [-.774,0,.774])for(const y of [-.65,0,.65]){
             const end=C.crewV(x,y,.5).unproject(v.cam);
             end.sub(p).setLength(Math.min(4.853,p.distanceTo(a)-2.271)).add(p);
             assert.ok(q.field.clip(p,end,.071)>=.994,`${city} / ${v.ratio} / ${i}`);
          }
          for(const sign of [-1,1]){
             const ndc=C.crewV(3.26*sign,.449,.11).applyEuler(pose).add(C.crewVec(a)).project(v.cam);
             assert.ok(Math.abs(ndc.x)<.955&&Math.abs(ndc.y)<.971&&ndc.z<1);
          }
       }
    }
 }
});
for(const mount of [0,C.CREW_PIPER])test((mount?'Piper':'Skylark')+' pilots hold both grips within arm and leg reach, stow the controls and unfold the letter',()=>{
 const q=trip(true),v=C.crewStage(q.field,1),V=C.crewV,seen=new Set();
 if(mount){
    q.book.air.sound.notes=511;
    assert.ok(C.crewLiveryApply(q.book,mount));
 }
 for(let i=0;i<2620;i++){
    tick(q,{x:Math.sin(i*.009),y:.5,tap:!i?K.fly:i%262===33?K.evade:i%262===67?
       (Math.floor(i/262)%2?K.next:K.handoff):0,held:i%292>141?K.heavy:K.jump});
    if(i%7||i<60)continue;
    C.crewShowActors(v,q);v.sc.updateMatrixWorld(true);
    const rider=v.heroes[q.front],r=v.lark,dims=C.crewCuttings[C.crewRole(H(q))],j=rider.j;
    assert.ok(r.mesh.visible&&rider.mesh.visible);
    seen.add(C.crewRole(H(q)));
    for(const d of [-1,1]){
       const pos=r.j.stick.localToWorld(V(d*.207,.047,0));
       const hand=j['hand'+d];
       assert.ok(pos.distanceTo(hand.getWorldPosition(V()))<.00002);
       const span=V(d*dims.span,dims.shoulder,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
       assert.ok(hand.position.distanceTo(span)<dims.upper+dims.lower);
       const hip=V(d*dims.stance,0,0).add(j.hip.position);
       assert.ok(j['foot'+d].position.distanceTo(hip)<dims.thigh+dims.shin);
    }
 }
 assert.equal(seen.size,8);
 tick(q,{tap:K.fly});C.crewShowActors(v,q);
 assert.ok(v.lark.mesh.visible&&H(q).glide);
 for(let i=0;i<96;i++)tick(q,{});
 C.crewShowActors(v,q);
 assert.ok(!v.lark.mesh.visible);
 const r=v.heroes[q.front];
 assert.equal(r.root.rotation.x,0);assert.equal(r.root.rotation.z,0);
 let freed=0;
 const twin=C.crewSkylarkRig(false,mount);
 assert.ok(v.lark.mesh.geometry===twin.mesh.geometry,'Two copies of the same mount share the pattern');
 assert.ok(v.lark.mesh.skeleton!==twin.mesh.skeleton,'Each rider gets independent joints');
 v.lark.mesh.material.addEventListener('dispose',()=>freed++);
 C.crewCloseStage(v);
 assert.equal(freed,1);
 assert.equal(v.lark.mesh.parent,null);
 C.crewDropRig(twin);
});
test('ground patrols keep walking and clear their old projectiles before a low pass',()=>{
 const q=trip(true),a=H(q);
 const o=C.crewFoe(q,'tailor',a.x+4,a.z,{wait:20});
 q.shots.push({});q.effects.push({});
 for(let i=0;i<307;i++)tick(q,{tap:i?0:K.fly});
 assert.ok(q.plane);
 assert.equal(q.shots.length+q.effects.length,0);
 assert.ok(o.age>222&&!o.aware&&!q.port.threat);
});

test('liveries use independent geometries with the same hands, wings, engines and controls',()=>{
 const q=trip(true);
 tick(q,{tap:K.fly});
 for(let i=0;i<400;i++)tick(q,{y:.57,x:.38,tap:i===368?K.evade:0});
 const v=C.crewStage(q.field,0);
 C.crewReadyPortrait({q,view:v,book:q.book});
 let old=null,first=null,freed=0;
 const models=new Set();
 const before=JSON.stringify(q.book);
 for(let i=0;i<5;i++){
    v.samplePaint=i;
    C.crewShowActors(v,q);
    const r=v.lark;
    assert.ok(r.mesh.visible&&r.paint===i);
    if(old)assert.equal(old.parent,null);
    models.add(r.mesh.geometry);
    for(const a of Object.values(r.mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
    const offsets=Object.values(r.j).map(j=>j.getWorldPosition(C.crewV()).toArray());
    if(!i)first=offsets;
    else assert.deepEqual(offsets,first);
    r.mesh.material.addEventListener('dispose',()=>freed++);
    C.crewFollow(v,q,.023,1.61);C.crewFX(v,q);
    old=r.mesh;
 }
 v.samplePaint=null;C.crewShowActors(v,q);
 assert.equal(v.lark.paint,0);assert.equal(freed,5);
 assert.equal(models.size,5);
 assert.equal(before,JSON.stringify(q.book));
 C.crewCloseStage(v);
});

test('earned finishes follow merged stamp records, reject counterfeit choices and round-trip',()=>{
 const one=flags=>({best:1556,clears:1,flags});
 const earn=flags=>C.crewAirBook({night:[0,1,2].map(()=>[one(flags)])});
 const a=earn(3),b=earn(5);
 assert.equal(C.crewLiveryMask(a),13);
 assert.equal(C.crewLiveryMask(b),13);
 C.crewAirJoin(a,b);
 assert.equal(C.crewLiveryMask(a),29);
 const book=C.crewReadRecord({air:a});
 assert.ok(C.crewLiveryApply(book,4));
 assert.equal(C.crewReadRecord(JSON.parse(JSON.stringify(book))).air.paint,4);
 assert.equal(C.crewAirBook({paint:4}).paint,0);
 assert.equal(C.crewAirBook({...book.air,paint:100}).paint,0);
 for(const bad of ['3',1,-2,2.7,202])assert.equal(C.crewLiveryApply(book,bad),false);
 assert.equal(book.air.paint,4);
 const split=C.crewAirBook({night:[0,1,2].map(()=>[one(3),one(5),one(1)])});
 assert.equal(C.crewLiveryMask(split),29);
 const baseline=C.crewLiveryMask(split);
 const q=trip(true);tick(q,{tap:K.fly});q.book.air=split;
 for(const i of [0,1,3])split.roads[i].flags=1;
 C.crewLiveryEarn(q,baseline);
 assert.equal(C.crewLiveryMask(split),31);
 assert.equal(q.plane.unlocks.list.join('/'),'Kingfisher');
});

test('the hangar keeps the outer fittings between the menu and the paper edge',()=>{
 const q=trip(true);
 tick(q,{tap:K.fly});
 const v=C.crewStage(q.field,0),f=q.plane;
 C.crewReadyPortrait({q,view:v,book:q.book});
 Object.assign(f,{age:593,open:1});
 const aim=C.crewVec(H(q));aim.y+=.11;
 for(const [aspect,edge] of [[.463,0],[.96,.48],[1.15,.421],[1.813,.385]]){
    const small=aspect<.813;
    for(let paint=0;paint<C.CREW_LIVERIES.length;paint++){
       v.samplePaint=paint;
       for(const bank of [-.124,.317]){
          f.bank=bank;C.crewShowActors(v,q);
          for(const pose of [[4.693,.986,-6.748],[1.741,6.361,-4.632],[-3.64,2.441,6.891]]){
             const dir=C.crewV(...pose).applyAxisAngle(C.crewV(0,1,0),f.yaw+.213);
             const fit=C.crewLarkWindow(v.lark,aim,dir,aspect,39,small,edge);
             C.crewViewSet(v,aim,aim.clone().addScaledVector(fit.dir,fit.distance),aspect,39,fit.dx,fit.dy);
             for(const {p,id} of C.crewLarkBoxes(v.lark)){
                const b=p.clone().applyMatrix4(v.lark.mesh.skeleton.bones[id].matrixWorld).project(v.cam);
                const x=.5+b.x*.5,y=.5-b.y*.5;
                assert.ok(x>=edge+.0229&&x<.9761&&y>.09&&y<(small?.3541:.9391));
             }
          }
       }
    }
 }
 C.crewCloseStage(v);
});
