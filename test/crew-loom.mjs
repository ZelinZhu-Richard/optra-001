import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot({source:'crewExpose=()=>{};'}),K=C.CREW_KEY;
function rig(opts={}){
 const book=C.crewReadRecord(),q=C.crewSeries(book,C.crewThreadInfo(),{person:true,...opts});
 const v=C.crewStage(q.field,1),p=i=>C.crewThreadPlayer(q,i);
 return {book,v,q,p,t:q.thread};
}
test('two unfolded letters follow different couriers, and stow independently',()=>{
 const {v,q,p}=rig({front:3,second:1,hand:15});
 for(const h of [p(0),p(1)])Object.assign(h,{y:4.65,ground:false,flight:44,sail:23,glide:true});
 C.crewShowActors(v,q);
 for(const i of [1,3]){
    assert.ok(v.sails[i].mesh.visible);
    assert.equal(v.sails[i].mesh.position.x,q.heroes[i].x);
 }
 p(0).sail=0;p(0).glide=false;C.crewShowActors(v,q);
 assert.equal(v.sails[3].mesh.visible,false);
 assert.equal(v.sails[1].mesh.visible,true);
 p(1).sail=0;p(1).glide=false;C.crewShowActors(v,q);
 assert.equal(v.sails[1].mesh.visible,false);
 C.crewCloseStage(v);
});


function steer(q,index=0){
 const t=q.thread,a=C.crewThreadPlayer(q,index),b=C.crewThreadPlayer(q,1-index);
 if(!a.hp)return {};
 if(!b.hp||t.unpick)return {yaw:C.crewYaw(a,b),y:C.crewGap(a,b)>1.77?1:0};
 const o=C.crewThreadTarget(q);
 if(!o||o.sail)return {};
 const d=C.crewGap(a,o)-o.r,ranged=C.crewRanged(a);
 const held=d<(ranged?22:3.013)?K.cut:0;
 let tap=0;
 if(!t.pass&&t.spark[0]&&t.spark[1]&&d<17&&q.t%15===0)tap=K.use;
 else if(d<9&&q.t%19===3&&!a.skill)tap=K.skill;
 else if(d<7&&q.t%26===4&&a.energy>=100&&!a.burstWait)tap=K.burst;
 return {yaw:C.crewYaw(a,o),y:d>(ranged?5:1.537)?1:0,held,tap};
}
function clearRoof(g,onFrame){
 const {q,t}=g,moves=new Set();
 for(let i=0;i<24000&&!q.outcome;i++){
    C.crewSeriesStep(q,{...steer(q),partner:t.person?steer(q,1):{}});
    if(t.bird?.plan)moves.add(t.bird.plan.key);
    if(onFrame&&i%17===0)onFrame();
 }
 assert.equal(q.outcome,'won');assert.equal(t.lifted,20);
 assert.equal(t.tails.length,20);assert.equal(t.bird.spool.left,0);
 assert.ok(t.cuts>=9);assert.ok(t.crosses);assert.ok(moves.size>=5);
 assert.ok(t.tails.every((k,i)=>k.index===i&&Number.isInteger(k.at)));
}
test('end to end with ordinary inputs, two pilot saves merge all six ledgers without touching the daily board',()=>{
 let recent=C.crewReadRecord();
 assert.equal(C.crewThreadWon(recent),false);
 for(const level of [0,1,2])for(const person of [false,true]){
    const g=rig({level,person,front:0,second:1});
    try{
       clearRoof(g);
       const rec=C.crewScoreBook(g.book,g.q);
       assert.ok(rec.won);assert.ok(rec.earned&1);
       assert.equal(C.crewScoreBook(g.book,g.q),null);
       const other=JSON.parse(JSON.stringify(g.book));
       recent=C.crewJoinBooks(recent,other);
       assert.ok(C.crewThreadWon(recent));
    }finally{C.crewCloseStage(g.v);}
 }
 for(const row of recent.thread.rows)for(const slot of row){
    assert.equal(slot.clears,1);assert.ok(slot.flags&1);assert.ok(slot.best>0);
 }
 assert.deepEqual(recent.thread.rescued,[20,20]);
 assert.deepEqual(recent.daily,C.crewReadRecord().daily);
 assert.equal(C.crewFlagCount(recent),0);
});
test('two couriers, the knots and the final flight remain framed at six aspect ratios',()=>{
 const g=rig({person:false,level:1}),{v,q,t}=g;
 const views=[.389,.462,.723,1.177,1.779,2.39].map(aspect=>({
    cam:new C.THREE.PerspectiveCamera(54,aspect,.06,410),foes:new Map(),heroes:[],aspect
 }));
 const d={book:g.book,finished:0,reading:0,introTime:1.531};
 const frame=(p,cam,bound=.995)=>{
    const projected=p.clone().project(cam);
    for(const key of ['x','y','z'])assert.ok(Math.abs(projected[key])<(key==='z'?1:bound),key+' = '+projected[key]);
 };
 const clean=()=>{
    for(const batch of [v.fx.add,v.fx.paint]){
       assert.equal(!!batch.dropped,false);
       assert.ok(batch.P.subarray(0,batch.at*3).every(Number.isFinite));
       assert.ok(batch.C.subarray(0,batch.at*4).every(Number.isFinite));
    }
 };
 try{
    v.eye=C.crewLens(C.crewLead(q));
    for(d.reading=0;d.reading<3;d.reading++){
       C.crewShowActors(v,q);
       C.crewThreadFilm(d,v,q,1.69);clean();
    }
    d.reading=0;
    let iteration=0;
    clearRoof(g,()=>{
       for(const camera of views){
          if(camera.eye)camera.eye.yaw=.41*Math.sin(q.real/432);
          C.crewFollow(camera,q,17/120,camera.aspect);
          for(const a of [g.p(0),g.p(1),...t.wardens.filter(o=>o.hp)]){
             frame(C.crewVec(a),camera.cam,.87);
             frame(C.crewVec(a).add(C.crewV(0,a.height,0)),camera.cam,.87);
          }
       }
       if(++iteration%5===1){
          C.crewShowActors(v,q);
          C.crewFollow(v,q,17/120,1.71);C.crewFX(v,q);clean();
       }
    });
    const ticks=q.t;
    for(const {aspect} of views)for(const sec of [0,1.47,1.71,2.04,2.41,2.86,2.93,3.19,3.37,3.66,4.29,4.49,4.67,4.92,5.71,6.87,8.51]){
       d.finished=sec;
       C.crewThreadFilm(d,v,q,aspect);
       v.sc.updateMatrixWorld(true);v.cam.updateMatrixWorld();clean();
       const m=v.riders[19],kid=v.flood.j;
       frame(m.child.clone().add(C.crewV(0,1,0)),v.cam,.83);
       if(sec>1.7&&sec<4.5){
          // Both lines are released on the last break. Include the
          // higher kite's wingtips, not only the camera's hero.
          for(const i of [18,19]){
             const row=v.riders[i],stem=i===19?1.536:1.214;
             const top=row.kite.clone().add(C.crewV(0,1.122*stem,-.326*stem));
             frame(top,v.cam,.92);
             for(const dir of [-1,1])frame(row.kite.clone().add(C.crewV(dir*stem,.12,dir*.214)),v.cam,.955);
             frame(row.child,v.cam,.81);
          }
       }
       if(sec>=4.92){
          assert.equal(v.homed.value,20);
          const sen=[...v.heroes,...v.reserve].find(r=>r?.role===1&&r.mesh.visible);
          frame(sen.j.neck.getWorldPosition(C.crewV()),v.cam);
          if(sec>=6.87)for(const side of [-1,1]){
             const palm=sen.j['hand'+side].getWorldPosition(C.crewV());
             const seam=kid['hand'+(-side)+'_19'].getWorldPosition(C.crewV());
             assert.ok(palm.distanceTo(seam)<.133);
          }
       }
       assert.equal(q.t,ticks);
    }
 }finally{C.crewCloseStage(v);}
});
