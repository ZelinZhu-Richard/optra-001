import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {meetLumi,rescue} from './crew-pleat-visit.mjs';
const C=rigBoot();
const aspects=[.402,.588,1.55,2.29];
const inFrame=p=>Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z>0&&p.z<1;

test('the moving lens keeps the courier in frame and finds the live cut on narrow and wide displays',()=>{
 let frame=0,aimed=0,misses=0,strokes=0;
 for(let j=0;j<8;j++){
    const run=meetLumi(C,{actor:j,level:j%3}),{q,a}=run;
    const v=C.crewStage(q.field,0),eyes=aspects.map(()=>C.crewLens(a()));
    const style=['gold','all','mix','air'][j%4];
    rescue(C,run,style,(m,n)=>{
       if(m.mode!=='play'||n%6)return;
       C.crewShowActors(v,q);
       for(const [index,aspect] of aspects.entries()){
          const e=v.eye=eyes[index];
          C.crewFollow(v,q,.05,aspect,{cinema:true,calm:false});
          if(!(n%60)){
             C.crewFX(v,q);
             assert.equal(v.fx.add.dropped+v.fx.paint.dropped,0);
          }
          const actor=a();
          if(e.cut>0||C.crewFormOf(actor)?.cinema&&actor.action.age<C.crewFormOf(actor).cinema+13)continue;
          frame++;
          for(const y of [actor.y,actor.y+actor.height*.5,actor.y+actor.height]){
             const p=C.crewV(actor.x,y,actor.z).project(v.cam);
             if(!inFrame(p))assert.fail([j,n,aspect,y,p.x,p.y,p.z].join('/'));
          }
          assert.ok(q.field.clip(v.cam.position,{x:actor.x,y:actor.y+actor.height*.55,z:actor.z},.028)>.998);
          const s=m.spring;
          if(s&&(s.dash||q.t-s.at>=23)){
             const t=C.crewLumiPoint(m.lines[s.i],C.crewLumiAimY(q,m,actor));
             const visible=inFrame(C.crewVec(t).project(v.cam));
             if(s.dash){strokes++;assert.ok(visible);}
             else{aimed++;if(!visible)misses++;}
          }
       }
    });
    C.crewCloseStage(v);
 }
 assert.ok(frame>21000&&strokes>1100&&aimed>3300);
 assert.ok(misses/aimed<.004,misses+' missed of '+aimed);
});

test('the first dive opens a clear sightline to both eyes and removing a link opens the painted braid',()=>{
 const run=meetLumi(C,{cinema:true,call:1}),{q,a,tick,wait,K}=run;
 const first=q.pleat.active,v=C.crewStage(q.field,0);
 let closest=10,witness=0;
 const lens=(aspect,calm=false)=>{
    C.crewFollow(v,q,.025,aspect,{cinema:true,calm});
    C.crewFX(v,q);assert.equal(v.fx.add.dropped+v.fx.paint.dropped,0);
 };
 for(let k=1;k<1210;k++){
    tick();
    if(k<350||k>=523&&k<754||k>826&&k<849||k%6)continue;
    C.crewShowActors(v,q);
    const r=v.pleat.mother;
    for(const aspect of [.456,1.711,2.24]){
       lens(aspect);
       const eye=v.cam.position;
       for(const d of [-1,1]){
          const focus=r.j['eye'+d].getWorldPosition(C.crewV());
          assert.ok(inFrame(focus.clone().project(v.cam)));
          witness++;
          for(const line of first.lines)for(let j=0;j<C.CREW_CORD;j++){
             const x=line.nodes[j],y=line.nodes[j+1];
             const gap=C.crewCordDistance(eye.x,eye.y,eye.z,focus.x,focus.y,focus.z,x.x,x.y,x.z,y.x,y.y,y.z,{});
             closest=Math.min(closest,Math.sqrt(gap));
          }
       }
    }
 }
 assert.ok(witness>588&&closest>.72,[witness,closest].join('/'));
 assert.ok(v.pleat.mother.spec.length>111);
 const loom=v.pleat.cords,links=8*C.CREW_CORD*loom.around*6;
 assert.equal(loom.g.drawRange.count,links);
 tick({tap:K.use});
 let snapped=0;
 const last=rescue(C,run,'mix',(m,n)=>{
    if(n%87)return;
    C.crewShowActors(v,q);
    lens(1.72);
    assert.ok(loom.g.drawRange.count<=links-loom.around*6*m.broken);
    assert.ok(loom.pos.array.every(Number.isFinite)&&loom.ink.array.every(Number.isFinite));
    if(m.broken)snapped++;
 });
 assert.equal(last.mode,'out');
 assert.ok(snapped);
 let pearl=false;
 while(last.mode==='out'){
    wait(21);C.crewShowActors(v,q);
    for(const aspect of [.474,1.824])lens(aspect,true);
    if(v.pleat.seal?.mesh.visible)pearl=true;
    for(const port of v.pleat.ports)assert.ok(port.child.mesh.visible);
    assert.ok(loom.pos.array.every(Number.isFinite));
 }
 assert.ok(pearl&&last.mode==='won');
 wait(26);tick({tap:K.cut});C.crewShowActors(v,q);
 assert.ok(!v.pleat.mother.mesh.visible&&!loom.mesh.visible&&!q.pleat.active&&a().hp);
 const mesh=loom.mesh;
 C.crewCloseStage(v);
 assert.ok(!mesh.parent&&!v.pleat.mother.mesh.parent);
});

test('the harbour and its folded streets leave the centre of every Lumi shot clear',()=>{
 const ray=new C.THREE.Raycaster();
 let count=0;
 // Each ward can only be in one of two positions during a film.
 // Testing both extremes casts against every possible pier mesh.
 for(const shape of [0,15]){
    const run=meetLumi(C,{cinema:true,call:1,shape}),{q,tick,K}=run;
    const v=C.crewStage(q.field,0),r=v.pleat;
    v.eye=C.crewLens(run.a());
    const city=[r.hub,...r.ports.flatMap(b=>[b.pier,...b.leaves])];
    v.sc.updateMatrixWorld(true);
    const view=()=>{
       const m=q.pleat.active,age=q.t-m.since;
       if(age%7)return;
       for(const aspect of [.363,.577,.733,.823,.933,1.631])for(const calm of [false,true]){
          if(calm&&age%21)continue;
          C.crewLumiView(v,q,v.eye,run.a(),aspect,{calm});
          const eye=v.cam.position,to=v.eye.at.clone().sub(eye);
          ray.far=to.length()-.7;
          ray.set(eye,to.normalize());
          const hit=ray.intersectObjects(city,false)[0];
          if(hit)assert.fail([shape,m.mode,age,aspect,calm,hit.object.name,hit.distance].join(' / '));
          count++;
       }
    };
    for(let n=0;n<1560;n++){view();tick();}
    tick({tap:K.use});
    assert.equal(rescue(C,run).mode,'out');
    for(let n=0;n<2340;n++){view();tick();}
    C.crewCloseStage(v);
 }
 assert.ok(count>8600);
});
