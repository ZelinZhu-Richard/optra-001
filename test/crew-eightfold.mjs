import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),K=C.CREW_KEY,h=C.crewLead;
function advance(q,n,until,buttons=()=>({})){
 for(let j=0;j<n&&!until();j++){
    const a=h(q),o=q.foes[0],d=C.crewGap(a,o);
    C.crewSeriesStep(q,{yaw:C.crewYaw(a,o),y:d>1.54?1:0,...buttons(a,o,d,j)});
 }
}
function earn(q,slot){
 if(q.front!==slot)advance(q,300,()=>q.front===slot,()=>({tap:C.CREW_TAGS[slot]}));
 const n=q.stats.duets;
 advance(q,850,()=>q.stats.duets>n,a=>({held:K.cut,tap:q.assist&&!q.tagCool?K.handoff:0}));
 assert.equal(q.stats.duets,n+1);
}
function cast(q){
 advance(q,300,()=>h(q).action?.key==='chorus',()=>({tap:K.chorus}));
 assert.equal(h(q).action?.key,'chorus');
 return h(q).action;
}
const lab=()=>C.crewSeries(C.crewReadRecord(),C.crewBoutInfo('lab',0));
test('one colour, however often repeated, still plays Four Signatures and banks its mark',()=>{
 const q=lab();earn(q,0);earn(q,0);
 assert.equal(q.duetMask,1);assert.ok(!C.crewEightReady(q));
 assert.equal(C.crewTeamName(q),'Four Signatures');
 const act=cast(q);
 assert.equal(act.eight,false);
 assert.equal(C.crewFormOf(h(q)),C.CREW_STANCE.chorus);
 advance(q,400,()=>!h(q).action);
 assert.equal(q.duetMask,1);
 assert.equal(q.stats.chorus,1);assert.equal(q.stats.eightfold,0);
 assert.ok(!q.events.some(x=>x.type==='fold'));
});
test('two different handoffs let all eight actors sign a single attack in four pairs',()=>{
 const q=lab();earn(q,0);earn(q,1);
 assert.equal(q.duetMask,3);assert.ok(C.crewEightReady(q));
 assert.equal(C.crewTeamName(q),'Eightfold');
 const act=cast(q);assert.equal(act.pairs,3);
 assert.equal(q.duetMask,0);assert.equal(q.team,0);assert.equal(q.signs,0);
 assert.equal(C.crewFormOf(h(q)),C.CREW_EIGHTFOLD);
 const primary=h(q).slot;
 advance(q,830,()=>q.t-act.born>=405);
 const beats=q.events.filter(x=>x.type==='fold'),hits=q.events.filter(x=>x.kind==='fold'&&x.type==='strike');
 assert.equal(beats.length,4);
 const seal=q.events.find(x=>x.type==='field'&&x.kind==='seal');
 assert.deepEqual(beats.map(x=>x.t-seal.t),C.CREW_EIGHT_BEATS);
 assert.equal(q.stats.eightfold,1);assert.equal(q.stats.chorus,1);
 for(const [i,e] of beats.entries()){
    assert.equal(e.slot,(primary+i)%4);
    assert.deepEqual([...new Set(hits.filter(x=>x.t===e.t).map(x=>x.role))],[e.slot,e.slot+4]);
 }
 assert.equal(new Set(hits.map(x=>x.role)).size,8);
 assert.ok(!cast(q).eight);
});
test('a pair cannot replace a missing signature or spend the seal before it fills',()=>{
 for(const [signs,team,cool] of [[14,100,0],[15,99,0],[15,100,127]]){
    const q=C.crewNew({foes:[['dummy',0,0]]});
    q.duetMask=13;q.signs=signs;q.team=team;q.sealWait=cool;
    C.crewStep(q,{tap:K.chorus});
    assert.equal(q.stats.chorus,0);
    assert.equal(q.duetMask,13);
    assert.equal(q.team,team);
    assert.equal(q.signs,signs);
 }
});
test('all eight leads fit, including tips of raised weapons, on phones, square and wide lenses',()=>{
 const v=C.crewStage(C.crewCourt(23.7),1);
 try{
    for(let role=0;role<8;role++){
       const q=C.crewNew({front:role%4,hand:role>=4?15:0,field:v.field,pos:{x:0,z:6,yaw:0},foes:[['dummy',0,-6]]});
       const a=h(q);q.team=100;q.signs=15;q.duetMask=3;v.eye=C.crewLens(a);C.crewBindFX(v,q);
       C.crewStep(q,{tap:K.chorus});
       for(const aspect of [.391,.561,.792,.83,1,1.267,1.34,1.78,2.82])for(const age of [126,157,179,201]){
          a.action.age=age;q.t=age;q.clock=874+age;
          const before=JSON.stringify(q.roster);
          C.crewShowActors(v,q);C.crewFollow(v,q,1/60,aspect);C.crewFX(v,q);
          assert.equal(JSON.stringify(q.roster),before);
          v.sc.updateMatrixWorld(true);
          const heads=[];
          for(const r of [...v.heroes,...v.reserve]){
             assert.ok(r?.mesh.visible);
             const point=(o,y=0)=>C.crewV(0,y,0).applyMatrix4(o.matrixWorld).project(v.cam);
             const p=point(r.j.head);
             assert(Math.abs(p.x)<.94&&Math.abs(p.y)<.831);
             for(const prev of heads)assert(Math.hypot((prev.x-p.x)*aspect,prev.y-p.y)>.176);
             heads.push(p);
             if(r.j.weapon1){
                const tip=point(r.j.weapon1,C.CREW_ROSTER[r.role].reach);
                assert.ok(Math.abs(tip.x)<1&&Math.abs(tip.y)<1);
             }
          }
          assert.equal(v.fx.add.dropped+v.fx.paint.dropped,0);
       }
    }
 }finally{C.crewCloseStage(v);}
});
test('the eight couriers can salute without breaking arm reach',()=>{
 for(const a of C.crewNew().roster){
    const r=C.crewRig(a.role),s=C.crewCuttings[a.role],j=r.j;
    a.fade=1;
    for(let age=0;age<C.CREW_EIGHTFOLD.total;age++){
       a.action={key:'chorus',eight:true,heading:0,age};
       C.crewPose(r,a,age/120);
       for(const d of [-1,1]){
          assert.ok(j['upper'+d].scale.y*.28/s.upper<1.052);
          assert.ok(j['upper'+d].position.distanceTo(j['hand'+d].position)>.128);
       }
    }
    C.crewDropRig(r);
 }
});
test('the paper swifts remain finite through all four waves and the court clears afterwards',()=>{
 const q=lab();earn(q,0);earn(q,2);const act=cast(q);
 const v=C.crewStage(q.field,2);v.eye=C.crewLens(h(q));C.crewBindFX(v,q);
 try{
    while(q.t<act.born+418){
       if(!C.crewSeriesStep(q,{}))continue;
       if(q.t-act.born<214)continue;
       C.crewShowActors(v,q);C.crewFollow(v,q,1/60,1.77);C.crewFX(v,q);
       for(const b of [v.fx.add,v.fx.paint]){
          assert.equal(b.dropped,0);
          for(let i=0;i<3*b.at;i++)if(!Number.isFinite(b.P[i]))assert.fail('bad vertex');
       }
    }
    assert.ok(!q.effects.some(e=>e.eight));
    assert.equal([...v.heroes,...v.reserve].filter(r=>r?.mesh.visible).length,1);
 }finally{C.crewCloseStage(v);}
});
