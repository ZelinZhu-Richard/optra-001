import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {harbour,playGarden,playHands,saveWharf} from './crew-pleat-visit.mjs';
const C=rigBoot(),K=C.CREW_KEY;

test('the kite line frames its courier, kite and next ring between the mill blades and market roofs',()=>{
 for(const [actor,shape,force] of [[0,0,0],[7,15,-1],[2,0,1]]){
    const {q,a:lead,meet,wait,tick}=harbour(C,{actor,shape});
    const a=lead(),v=C.crewStage(q.field,0);
    C.crewReadyPortrait({q,view:v,book:q.book});
    let m=meet(0,false);
    function check(){
       C.crewShowActors(v,q);
       for(const aspect of [.435,.61,1.45,1.78,2.43]){
          C.crewFollow(v,q,.01,aspect,{snap:true,calm:actor===2});
          const see=(pt,why)=>{
             const p=C.crewVec(pt).project(v.cam);
             if(!(Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z>0&&p.z<1))assert.fail([why,q.t,m.mode,actor,aspect,...p.toArray()].join('/'));
          };
          for(const y of [0,a.height*.5,a.height])see({x:a.x,y:a.y+y,z:a.z},'courier');
          assert.ok(q.field.clip(C.crewV(a.x,a.y+1.11,a.z),v.cam.position,.01)>.995);
          if(['letter','won','miss'].includes(m.mode))see(v.pleat.ports[0].child.mesh.position,'Pipkin');
          if(m.mode==='ribbon'){
             const gate=m.gates[m.next];
             if(gate&&gate.d-m.progress<25&&gate.d-m.progress>8.6)see(gate.at,'gate');
             if(m.progress<m.span-23)see(v.pleat.fish.mesh.position,'kite');
          }
       }
       C.crewFX(v,q);
       assert.equal(v.fx.add.dropped+v.fx.paint.dropped,0);
    }
    check();wait(25,K.use);m=q.pleat.active;check();tick({tap:K.use});
    let steer=force;
    for(let j=0;j<4120;j++){
       if(['won','miss'].includes(m.mode)){check();break;}
       if(!(j%7))check();
       const g=m.gates?.[m.next];
       if(g&&!force&&g.d-m.progress<28)steer=g.side;
       tick({tap:j===74?K.jump:0,x:m.mode==='ribbon'?steer:0,yaw:0});
    }
    assert.equal(m.mode,force?'miss':'won');
    C.crewCloseStage(v);
 }
});


test('the player, dials, shadows and petal cues stay in frame as the clock folds, then retire together',()=>{
 for(const i of [2,3]){
    const run=harbour(C,{actor:i+3,shape:15,raw:{pleat:{lit:15,shape:15}}});
    const {q,a:lead,ward}=run,v=C.crewStage(q.field,0);
    C.crewReadyPortrait({q,view:v,book:q.book});
    const b=ward(i),a=lead();
    function sample(m,j=0){
       if(j%7||m.mode==='won')return;
       C.crewShowActors(v,q);
       const targets=i===2?m.notes:m.marks.map(p=>C.crewHourPlace(b,p));
       for(const aspect of [.381,.469,.822,1.741,2.556]){
          C.crewFollow(v,q,.01,aspect,{snap:true});
          for(const pt of [...targets,a,...(m.friends||[]).map(e=>e.here).filter(Boolean)]){
             const p=C.crewVec(pt).project(v.cam);
             assert.ok(Math.abs(p.x)<.933&&Math.abs(p.y)<.859&&p.z>0&&p.z<1,
                 [i,q.t,m.mode,aspect,...p.toArray()].join('/'));
          }
       }
       C.crewFX(v,q);
       assert.equal(v.fx.add.dropped+v.fx.paint.dropped,0);
    }
    const result=i===2?playGarden(C,run,'error',sample):playHands(C,run,{order:[2,0,1],sample});
    assert.equal(result.mode,'won');
    C.crewShowActors(v,q);
    const rigs=i===2?v.pleat.notes:v.pleat.clocks;
    assert.equal(rigs.length,i===2?4:2);
    assert.ok(rigs.every(r=>!r.mesh.visible));
    C.crewCloseStage(v);
    assert.ok(rigs.every(r=>!r.mesh.parent));
 }
});

test('Garnet’s pincers use the same closing angle, length and pivot as the damage test',()=>{
 const run=harbour(C),{q,ward}=run,b=ward(1);
 const pos=C.crewPleatPoint(b,b.r-6);
 const o=C.crewFoe(q,'garnet',pos.x,pos.z,{ceiling:pos.y+.01}),r=C.crewEnemyRig(o.kind);
 for(let i=0;i<8;i++){
    o.yaw=i*Math.PI*.241;
    const p=C.crewPlan(q,o,'clawShut');
    p.age=p.wind-1;C.crewAimFoe(q,o,p);
    for(let t=0;t<p.hit;t++){
       p.age=p.wind+t;
       C.crewEnemyPose(r,o,t/120);r.mesh.updateMatrixWorld(true);
       for(const d of [-1,1]){
          const tip=C.crewV(d*.144,0,-2.679).applyMatrix4(r.j['claw'+d].matrixWorld);
          const turn=p.dir-d*C.crewJawAngle(p),reach=p.reach-C.CREW_TAILOR_HINGE;
          const x=o.x-Math.sin(p.dir)*C.CREW_TAILOR_HINGE-Math.sin(turn)*reach;
          const z=o.z-Math.cos(p.dir)*C.CREW_TAILOR_HINGE-Math.cos(turn)*reach;
          assert.ok(Math.hypot(tip.x-x,tip.z-z)<1e-6);
          assert.ok(C.crewGate(p,{...tip,r:0}));
       }
    }
 }
 C.crewDropRig(r);
});

test('the crane drop and moving camera clear the roof above the wharf on both approaches',()=>{
 let counted=0,films=0;
 const dirs=new Set();
 for(let actor=0;actor<8;actor++){
    const run=harbour(C,{actor,shape:actor%2?15:0,level:actor%3}),{q,a:lead}=run;
    const v=C.crewStage(q.field,0);
    C.crewReadyPortrait({q,view:v,book:q.book});
    const views=[.414,.65,1.76,2.3].map(aspect=>({aspect,lens:C.crewLens(lead())}));
    const sample=(m,t,film)=>{
       if((film||t)%6)return;
       C.crewShowActors(v,q);
       const a=lead();
       for(const {aspect,lens} of views){
          v.eye=lens;
          C.crewFollow(v,q,.05,aspect,{cinema:true});
          const camera=v.cam,eye=camera.position;
          const see=p=>{
             const at=C.crewVec(p).project(camera);
             assert.ok(Math.abs(at.x)<1&&Math.abs(at.y)<1&&at.z>0&&at.z<1,
                [actor,t,film,aspect,...at.toArray()].join('/'));
          };
          if(film){
             dirs.add(m.film.dir);films++;
             const rig=v.foes.get(m.film.boss);
             see(rig.mesh.position.clone().add(C.crewV(0,1.26,0)));
             assert.ok(!v.pleat.ports[1].child?.mesh.visible);
             assert.ok(lens.cut>.99);
          }else if(!lens.cut&&!(C.crewFormOf(a)?.cinema&&a.action.age<C.crewFormOf(a).cinema+13)){
             counted++;
             for(const h of [0,a.height*.54,a.height]){
                const body={x:a.x,y:a.y+h,z:a.z};
                see(body);
                if(h)assert.ok(q.field.clip(eye,body,.015)>.999);
             }
          }
       }
       if(!((film||t)%42)){
          C.crewFX(v,q);
          assert.equal(v.fx.add.dropped+v.fx.paint.dropped,0);
       }
    };
    const m=saveWharf(C,run,{sample,style:actor%3===2?'all':'club'});
    assert.equal(m.mode,'won');
    C.crewCloseStage(v);
 }
 assert.equal(dirs.size,2);assert.ok(counted>3100&&films>650);
});
