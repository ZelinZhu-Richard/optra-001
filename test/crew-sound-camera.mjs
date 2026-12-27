/* Sample the actual posed wing pins at recorded trail instants. A
   circle around a bind pose misses both the turn and the bank. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),W=boot(undefined,C),paper=W.quirePaper(),K=C.CREW_KEY;
const tick=C.crewSeriesStep;

function launch(city,paint=5,gold=511){
 const book=C.crewReadRecord({port:{visited:true},air:{paint,sound:{notes:511,gold}}});
 const q=city?C.crewPortBegin(book):C.crewCarbonBegin(paper,book,W.readCarbonLedger({visited:true}),
     {x:0,y:paper.bed(0,187),z:187,yaw:0},{quiet:true});
 tick(q,{tap:K.fly});
 assert.ok(C.crewSoundChart(q,true));
 for(let i=0;!q.transfer&&i<5200;i++)tick(q,{});
 assert.ok(q.transfer?.ocean);
 const s=C.crewSoundStart(q,true),v=C.crewStage(s.field,0);
 C.crewReadyPortrait({q:s,view:v,book});
 return [s,v];
}

for(const city of [true,false])test((city?'West':'East')+' film keeps Piper in view and lays a wake under each feather',()=>{
 const [q,v]=launch(city);
 q.pod.view=1;
 const seen=new Set(),frames=new Set();
 const inFrame=(point,why)=>{
    const p=point.clone().project(v.cam);
    assert.ok(Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&p.z>0&&p.z<1,
       [why,q.t,v.eye.soundCut?.kind,v.cam.aspect,...p.toArray()].join(' '));
 };
 for(let n=0;n<11800&&!q.transfer;n++){
    tick(q,{tap:q.pod.range<6&&!q.pod.rest?K.use:0});
    if(q.t%27||q.transfer)continue;
    C.crewShowActors(v,q);
    const r=v.lark;
    assert.ok(r.living&&r.gilt);
    const tips=[-1,1].map(d=>{
       const pin=C.crewRayPin(r,'fin'+d+'.12',[21.24*d,1.74,3.884]);
       const w=q.plane.trails.at(-1);
       assert.equal(w.t,q.t);
       assert.ok(pin.distanceTo(C.crewPiperWakePoint(w,d,0))<1e-6);
       return pin;
    });
    for(const aspect of [16/9,.46,.353]){
       C.crewFollow(v,q,.023,aspect,{snap:true});
       if(v.eye.soundCut)seen.add(v.eye.soundCut.kind);
       inFrame(C.crewVec(C.crewLead(q)),'pilot');
       inFrame(C.crewRayPin(r,'tail14',[0,.19,31.46]),'tail');
       for(const tip of tips)inFrame(tip,'fin');
    }
    if(q.t%135===0)C.crewFX(v,q);
    frames.add(q.t);
 }
 assert.ok(q.transfer&&q.pod.reunion&&frames.size>222);
 assert.deepEqual(seen,new Set(C.CREW_ROUTE_CUTS.slice(0,-1).map(x=>x[1])));
 C.crewCloseStage(v);
});

test('Cockpit shows only the hands, then restores the pilot. Calm keeps the horizon steady.',()=>{
 for(const paint of [0,C.CREW_PIPER]){
    const [q,v]=launch(false,paint,0);
    for(let n=0;n<527;n++)tick(q,{});
    for(const view of [2,1,2,0]){
       q.pod.view=view;
       C.crewShowActors(v,q);C.crewFollow(v,q,.04,1.63,{snap:true,calm:true});C.crewFX(v,q);
       assert.equal(v.heroes[q.front].mesh.visible,view!==2);
       assert.equal(v.lark.j.gloves.scale.x>.1,view===2);
       assert.equal(v.eye.soundCut?.kind,view===2?'cabin':undefined);
    }
    q.pod.view=1;
    q.controls.x=1;
    C.crewFollow(v,q,.04,1.63,{snap:true});
    assert.equal(v.eye.soundCut,null);
    C.crewCloseStage(v);
 }
});

test('The ink and its glow share both corners through a turn, a roll and an end-on camera',()=>{
 const T=C.THREE,v={sky:{},sc:new T.Scene()};
 const cam=new T.PerspectiveCamera(51,1.78,.1,650);
 const fx={paint:new C.CrewPaintBatch(v,false,4096),add:new C.CrewPaintBatch(v,true,4096)};
 for(let n=0;n<24;n++){
    const r=n*Math.PI/12;
    cam.position.set(Math.sin(r)*9,Math.sin(2*r)*8,Math.cos(r)*9);
    cam.lookAt(0,0,0);cam.rotateZ(r*1.5);cam.updateMatrixWorld(true);
    fx.add.begin(cam);fx.paint.begin(cam);
    const line=C.crewSilkLine(fx);
    line.put(C.crewV(0,0,1),.2,1);
    line.put(C.crewV(0,0,1),.2,1);
    line.put(C.crewV(0,0,2),.2,1);
    for(let i=0;i<=40;i++){
       const t=i*.127;
       line.put(C.crewV(2*Math.sin(t),.46*Math.sin(t*3),Math.cos(t)),.2,(40-i)/40);
    }
    line.draw(fx.paint,0xffe997,1,.76,0);
    line.draw(fx.add,0xffe997,3,.36);
    for(const b of [fx.paint,fx.add]){
       assert.equal(b.dropped,0);
       assert.ok(b.at>=40*6);
       for(let j=0;j<b.at*3;j++)assert.ok(Number.isFinite(b.P[j]));
       for(let i=18;i<b.at*3;i+=18)for(let j=0;j<3;j++){
          assert.equal(b.P[i+j],b.P[i-3+j]);
          assert.equal(b.P[i+3+j],b.P[i-6+j]);
       }
       b.end();
    }
 }
});
