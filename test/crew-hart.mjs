import assert from 'node:assert/strict';
import test from 'node:test';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),K=C.CREW_KEY;
const rr=C.crewEnemyRig('aster'),f=C.crewCourt(23.7),v=C.crewStage(f,2),vec=C.crewV(),g=rr.mesh.geometry,pt=g.attributes.position;
function frame(d,key='knell',age=-34,aspect=16/9,settle=0,locked=true){
 const q=C.crewNew({field:f,pos:{z:d,x:0,yaw:0},foes:[['aster',0,0]]}),o=q.foes[0],a=C.crewLead(q);
 if(locked)q.focus=o.id;
 o.aware=true;o.yaw=Math.PI;q.threat=60;v.eye=C.crewLens(a);
 if(key){const p=C.crewPlan(q,o,key);p.age=p.wind+age;}
 C.crewEnemyPose(rr,o,1.65);rr.mesh.updateMatrixWorld(true);rr.mesh.skeleton.update();
 for(let i=0;i<=settle;i++)C.crewFollow(v,q,1/60,aspect);
 let y=-9,x=0,min=9;
 for(let j=0;j<pt.count;j++){
   vec.fromBufferAttribute(pt,j);rr.mesh.applyBoneTransform(j,vec).applyMatrix4(rr.mesh.matrixWorld).project(v.cam);
   y=Math.max(y,vec.y);min=Math.min(vec.y,min);x=Math.max(Math.abs(vec.x),x);
 }
 const feet=C.crewV(0,a.y,d).project(v.cam).y;
 return [x,y,min,feet,v.eye.pitch,v.eye.range].map(t=>Number(t.toFixed(2)))
}
test('Aster keeps crown and hooves in the frame, even when rearing at melee range',()=>{
 for(const d of [2.3,6.1,9,17])for(const k of ['knell','hartFall','hartRake'])for(const ratio of [16/9,9/19.5]){
    const [x,y,min,feet]=frame(d,k,-36,ratio,136);
    assert.ok(x<.91&&y<.88&&min>-.88&&feet>-.91,[d,k,ratio,x,y,min,feet].join(' '));
 }
});
test('The golden bough shows its striking side before it locks, leaving the opposite flank safe',()=>{
 for(const sign of [-1,1]){
    const q=C.crewNew({field:f,pos:{x:0,z:4,yaw:0},foes:[['aster',0,0]]});
    const o=q.foes[0],a=C.crewLead(q);
    o.direction=sign;o.yaw=Math.PI;
    const p=C.crewPlan(q,o,'hartRake');
    const along=t=>({x:4*Math.sin(t*sign),y:0,z:4*Math.cos(t),r:.28});
    assert.ok(C.crewGate(p,along(0),0));
    assert.ok(C.crewGate(p,along(1.37),0));
    assert.ok(!C.crewGate(p,along(-.96),0));
    p.age=p.wind-p.hold;C.crewAimFoe(q,o,p);
    assert.equal(p.locked,true);
    C.crewEnemyPose(rr,o,2.45);
    const face=rr.j.head.getWorldPosition(C.crewV());
    assert.ok(face.x*sign>.42,face.x);
    const before=p.dir;
    Object.assign(a,along(-1.26));C.crewAimFoe(q,o,p);
    assert.equal(p.dir,before);
    assert.ok(!C.crewGate(p,a,0));
 }
});

function hart(hard=0){
 const book=C.crewReadRecord(),q=C.crewSeries(book,C.crewBoutInfo('hart',hard));
 const d={q,book,age:9,introTime:3,reading:0},v=C.crewStage(q.field,2);d.view=v;
 C.crewReadyPortrait(d);C.crewShowActors(v,q);return {v,d,q,o:q.foes[0],s:q.hart};
}
const scene=(d,part=0,end=false,aspect=16/9,t=3)=>{
 const {view:v,q}=d;d.reading=part;q.outcome=end?'won':null;d.introTime=t;q.clock=t*120;
 C.crewShowActors(v,q);const story=C.crewHartStory(d,v,q,aspect);
 const fx=v.fx;fx.paint.begin(v.cam);fx.add.begin(v.cam);fx.time=t;fx.level=2;fx.levelY=1.49;
 C.crewHartInk(fx,v,q,story);
 fx.paint.end();fx.add.end();return story;
}

test('Fenna finds the muzzle while the head moves and leaves no changed combat transforms',()=>{
 const {d,q,o,v}=hart();
 const before=q.roster.concat(o).map(a=>[a.x,a.y,a.z,a.hp,a.yaw]);
 for(let i=0;i<21;i++){
    const a=scene(d,1,true,1.58,i*.347);
    const hand=v.reserve[3].j['hand-1'].getWorldPosition(C.crewV());
    assert.ok(hand.distanceTo(a.nose)<.08);
    assert.ok(a.nose.y>.91&&a.nose.y<1.63);
 }
 assert.deepEqual(q.roster.concat(o).map(a=>[a.x,a.y,a.z,a.hp,a.yaw]),before);
});
test('The parting shot holds eight distinct silhouettes across the camera move and screen rotation',()=>{
 const {v,d}=hart();
 for(const aspect of [16/9,1.25,1,.927,.82,.755,.661,.51,.461,.413]){
    for(const t of [0,1,2,3,4,5,6,9]){
       const {cast}=scene(d,2,true,aspect,t);
       const heads=cast.map(p=>C.crewV(p.x,p.height,p.z).project(v.cam).x).sort((a,b)=>a-b);
       assert.equal(cast.length,8);
       assert.equal([...v.reserve,...v.heroes].filter(r=>r?.mesh.visible).length,8);
       for(let j=0;j<7;j++)assert.ok((heads[j+1]-heads[j])*aspect>.064);
       assert.ok(heads.every(x=>Math.abs(x)<.91));
       assert.ok(!v.fx.paint.dropped&&!v.fx.add.dropped);
    }
 }
});
function rescue(id=0,level=1,hand=0,front=0,book=C.crewReadRecord(),sequence=Array.from({length:id?4:2},(_,i)=>(front+i)%4),gear=null,defend=false){
 const q=C.crewSeries(book,C.crewBoutInfo('hart',id),{level,front,hand});
 const h=C.crewLead,o=q.foes[0],reports=[];
 let target=sequence[0];
 for(let i=0;i<9000&&!q.outcome;i++){
  const a=h(q),d=C.crewGap(a,o);
  target=sequence[q.hart.binds.length]??q.front;
  let tap=q.hart.ready?K.chorus:q.front!==target?C.CREW_TAGS[target]:q.hart.pending<0&&q.assist&&!q.tagCool?K.handoff:0;
  const input={yaw:C.crewYaw(a,o),y:d>2.317&&!q.hart.ready?1:0,held:q.hart.ready?0:K.cut,tap};
  if(defend)answer(q,o,a,input);
  C.crewSeriesStep(q,input);
  if (gear)gear(q,i);
  for(const e of q.events.splice(0))reports.push(e);
 }
 return {q,o,book,reports};
}
test('Both rescues use ordinary button inputs and four matching accents, even on Tempest',()=>{
 for(const id of [0,1])for(let level=0;level<=2;level++)for(const hand of [0,15]){
    const {q,o,book,reports}=rescue(id,level,hand,(level+id)%4);
    assert.equal(q.outcome,'won');
    assert.equal(o.hp,o.max);
    assert.equal(o.loose,15);
    assert.ok(o.friend&&q.hart.flight);
    assert.equal(q.stats.kills,0);
    assert.equal(q.stats.eightfold,1);
    assert.equal(new Set(q.hart.binds.map(b=>b.slot)).size,id?4:2);
    assert.deepEqual(reports.filter(e=>e.type==='clapper').map(e=>e.beat),[0,1,2,3]);
    assert.ok(reports.filter(e=>e.type==='releaseFoe').length>=q.hart.need);
    assert.equal(C.crewHartRank(book),0);
    const receipt=C.crewScoreBook(book,q);
    assert.equal(receipt.won,true);
    assert.equal(C.crewScoreBook(book,q),null);
    assert.equal(C.crewHartRank(C.crewReadRecord(JSON.parse(JSON.stringify(book)))),id+1);
    assert.equal(book.daily.length,0);
    assert.equal(book.hart.rows[id][level].clears,1);
 }
});
test('A timed handoff is banked until the cord is cut. A second handoff of that colour cannot release Aster.',()=>{
 const {q,o}=hart();
 q.immortal=true;
 for(let j=0;j<3476;j++){
    const a=C.crewLead(q);
    C.crewSeriesStep(q,{yaw:C.crewYaw(a,o),y:C.crewGap(a,o)>2.32?1:0,held:K.cut,
       tap:j%38===0?K.chorus:q.assist&&!q.tagCool?K.handoff:0});
 }
 assert.equal(q.hart.binds.length,1);assert.ok(q.stats.duets>=4);
 assert.equal(q.hart.mask,1);assert.equal(q.hart.pending,-1);
 assert.equal(q.stats.eightfold,0);assert.equal(q.stats.chorus,0);assert.equal(o.loose,0);
 assert.equal(q.outcome,null);assert.equal(o.hp,o.max);
});
test('Invitation stamps merge across editions and cannot be issued by a failed fight',()=>{
 const local=C.crewReadRecord(),b=C.crewReadRecord();
 const {q}=hart();q.outcome='lost';
 C.crewScoreBook(b,q);
 assert.equal(C.crewHartRank(b),0);
 local.pages[1][0].flags=7;local.port.bells|=4;
 const fight=rescue(0,0,0,2,b);
 C.crewScoreBook(b,fight.q);
 const joined=C.crewJoinBooks(local,b);
 assert.equal(C.crewHartRank(joined),1);assert.equal(joined.pages[1][0].flags,7);
 assert.equal(C.crewHartRank(C.crewJoinBooks(b,local)),1);
 assert.equal(C.crewHartRank(C.crewReadRecord({edition:1})),0);
});

function answer(q,o,a,input){
 const p=o.plan,d=C.crewGap(a,o);
 if(q.hart.ready)return;
 let danger=false;
 if(p&&!p.spent&&!p.cleared){
    const dt=p.wind-p.age+(p.form==='wave'?Math.floor(Math.max(0,d-1.3)*7.1):0);
    if((p.form!=='shell'||d>4.5)&&dt<22&&dt>-2){
       input.held=0;danger=true;
       if(dt<8&&dt>1&&!a.evade){input.tap=K.evade;input.y=0;}
    }
 }
 for(const shot of q.shots){
    if(!shot.foe)continue;
    const distance=C.crewGap(shot,a),eta=(distance-.6)*120/shot.speed;
    if(distance>1&&Math.cos(C.crewYaw(shot,a)-shot.yaw)<.854)continue;
    if(eta<21){
       danger=true;input.held=0;
       if(eta<7&&!a.evade){input.tap=K.evade;input.y=1;}
    }
 }
 if(!danger&&!input.tap&&q.hart.pending>=0&&q.hart.cord>201&&d<3.7&&!a.skill&&!a.action)input.tap=K.skill;
}
test('Every difficulty allows a clean rescue within the bonus time using starter gear',()=>{
 for(const id of [0,1])for(const level of [0,1,2]){
    const {q,book}=rescue(id,level,0,0,undefined,undefined,null,true);
    assert.equal(q.outcome,'won');
    assert.ok(q.stats.perfect>0);
    assert.equal(q.stats.taken,0);
    assert.equal(C.crewScoreBook(book,q).earned,7);
 }
});
