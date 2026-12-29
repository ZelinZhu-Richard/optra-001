import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {run} from './duel_bench.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const {THREE}=rigBoot();
const frameRig=new Function('THREE','CALM',
    ['00_util','42_bestiary','44_duel','45_review','45_foresight','45_rehearsal','74_edge','74_duel_edge','74_duel_echo'].map(read).join('\n')+
    '\n'+read('74_duel_camera').split('const escapeArrow=')[0]+`
 const camera=new THREE.PerspectiveCamera(58,1,.15,1400),court={root:new THREE.Group()},mode='duel',duel={};
 function start(){
   duel.cut=true;
   duel.shot={eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54};
 }
 return {duel,start,camera,pointCourtCamera,takePicture,findFold,foldPlan,foldPractice,foldAttempt,foldPracticeStep,toward};
 `);

test('the shoulder shot keeps both fighters in frame across a rush, a roll and a turnaround',()=>{
 let checks=0;
 const foot=new THREE.Vector3(),head=new THREE.Vector3(),prev=new THREE.Quaternion();
 for(const calm of [false,true]){
    const {start,duel,camera,pointCourtCamera}=frameRig(THREE,calm);
    for(const i of [0,1,2])for(const lv of [0,1,2])for(const aspect of [16/9,390/844,.394]){
       const dt=(lv===0?8:lv===2?2:4)/120;
       for(const kind of ['trained','pace','still']){
          camera.aspect=aspect;start();
          let next=0;
          run(i,lv,kind,1,0,d=>{
             if(next>d.real+.00001)return;
             const {p,b}=d;
             pointCourtCamera(d,dt);
             const f=foot.set(p.x,1.03,p.z).project(camera);
             const g=head.set(b.x,[2.1,1.71,2.45][i],b.z).project(camera);
             assert.ok(Math.abs(f.x)<.82&&Math.abs(f.y)<.66&&Math.abs(f.z)<1);
             assert.ok(Math.abs(g.x)<.82&&Math.abs(g.y)<.68&&Math.abs(g.z)<1);
             assert.ok(camera.fov<84&&Math.abs(duel.shot.spin)<(calm?3:4.3));
             if(next>0)assert.ok(prev.angleTo(camera.quaternion)<(calm?6.2:9.1)*dt,'tracking '+d.real);
             prev.copy(camera.quaternion);
             checks++;next+=dt;
          });
       }
    }
 }
 assert.ok(checks>95000);
});

function traceRig(renderer){
 const solids=read('12_solids'),ink=solids.slice(solids.indexOf('const INK ='),solids.indexOf('const SX ='));
 const courier=read('66_courier').split('/* A narrow silk')[0];
 const {create}=rigBoot({source:ink+'\n'+read('44_duel')+`
 function create(renderer){
    const scene=new THREE.Scene(),court={root:new THREE.Group()};
    const camera=new THREE.PerspectiveCamera(42,.56,.15,1380);
    const paper=()=>new THREE.MeshLambertMaterial({vertexColors:true});
    ${courier}
    TK.cloth=tuckMat;
    const fightingTuck=TK;
    ${read('74_duel_tracing')}
    return {actor:TK,camera,court,courtTracing,courtTraceWindow,get trace(){return courtTrace;}};
 }`,exports:['create']});
 return create(renderer);
}
function testLens(){
 const old=new THREE.WebGLRenderTarget(8,9);
 return {old,target:old,color:new THREE.Color(0xd8a431),alpha:.71,clears:0,frames:0,
    shadowMap:{autoUpdate:true},autoClear:false,
    setRenderTarget(target){this.target=target;},getRenderTarget(){return this.target;},
    getClearColor(c){return c.copy(this.color);},getClearAlpha(){return this.alpha;},
    setClearColor(c,a){this.color.set(c);this.alpha=a;},clear(){this.clears++;},
    render(s,c){
       this.frames++;
       assert.equal(this.shadowMap.autoUpdate,false);assert.equal(this.alpha,0);
       assert.equal(this.target.width,192);assert.equal(s.children.length,1);
       assert.equal(s.children[0].material.uniforms.uParts.value.length,12);
       if(this.error)throw Error('Interrupted drawing');
    }
 };
}
test('the outline of each folded limb lines up at the main lens depth even with a shifted film gate',()=>{
 const r=testLens(),g=traceRig(r),{actor:t,camera:c}=g;
 const d={index:0,p:{x:1,z:2},b:{x:1,z:3}};
 t.root.position.set(-213,53.7,4.16);
 const v=new THREE.Vector3(),clip=new THREE.Vector3();
 for(let i=0;i<=22;i++){
    const u=i/22;
    t.j.torso.rotation.x=u*1.33;
    t.j.aL.rotation.z=-.95*u;t.j.eR.rotation.x=u*1.66;
    t.body.rotation.set(u*Math.PI*2,-u*2,.41);
    c.position.copy(t.root.position).add(v.set(Math.cos(i)*5,2.4,Math.sin(i)*5));
    c.lookAt(-213,54.56,4.16);c.fov=50+22*u;
    c.setViewOffset(363+i*62,796,43,19,363+i*62,796);
    c.updateMatrixWorld(true);
    g.courtTracing(d,true);
    const a=g.trace,{position,part}=a.stamp.children[0].geometry.attributes;
    for(let j=0;j<position.count;j+=11){
       const m=a.parts[part.getX(j)].matrixWorld;
       v.fromBufferAttribute(position,j).applyMatrix4(m);
       clip.copy(v).project(c);
       v.applyMatrix4(c.matrixWorldInverse);
       const z=-v.z;
       assert.ok(Math.abs(.5*(1+clip.z)-a.z.x-a.z.y/z)<1e-10);
       assert.ok(Math.abs(z-a.depth.value)<2);
       assert.ok(Math.abs((clip.x-a.window.x)/a.window.z)<1);
       assert.ok(Math.abs((clip.y-a.window.y)/a.window.w)<1);
    }
    assert.ok(a.print.visible);
    assert.equal(a.print.material.depthWrite,false);
    assert.equal(a.print.material.depthFunc,THREE.GreaterDepth);
    assert.equal(a.print.material.uniforms.uStamp.value,a.target.texture);
 }
});
test('distance, result sheets and an interrupted draw never leak a second courier or a new render target',()=>{
 const r=testLens(),g=traceRig(r),d={index:2,p:{x:0,z:2},b:{x:10.6,z:2}};
 g.camera.position.z=7;g.camera.updateMatrixWorld();
 g.courtTracing(d,true);assert.equal(g.trace,null);
 d.b.x=8;
 g.courtTracing(d,true);
 const a=g.trace;
 assert.equal(g.court.root.children.length,1);
 assert.equal(r.target,r.old);assert.equal(r.color.getHex(),0xd8a431);assert.equal(r.alpha,.71);
 assert.equal(r.shadowMap.autoUpdate,true);
 d.b.x=12;
 g.courtTracing(d,true);assert.equal(a.print.visible,false);
 d.b.x=8;
 g.courtTracing(d,false);assert.equal(a.print.visible,false);
 assert.equal(r.frames,1);assert.equal(r.clears,1);
 r.error=true;r.autoClear=true;r.shadowMap.autoUpdate=false;
 assert.throws(()=>g.courtTracing(d,true),/Interrupted/);
 assert.equal(r.target,r.old);assert.equal(r.color.getHex(),0xd8a431);assert.equal(r.alpha,.71);
 assert.equal(r.shadowMap.autoUpdate,false);
 assert.equal(a.print.visible,false);
 assert.equal(r.frames,2);assert.equal(r.clears,1);
 assert.equal(a,g.trace);
});

test('a narrow guided view has room for the arrow, Tuck, the lost impression and the guardian',()=>{
 const pos=new THREE.Vector3();
 for(const calm of [false,true]){
    const g=frameRig(THREE,calm),{duel,camera}=g;
    for(let i=0;i<3;i++)for(let lv=0;lv<3;lv++)for(const tactic of ['still','smash','mash']){
       const tape=[];run(i,lv,tactic,1,0,d=>g.takePicture(tape,d));
       const plan=g.foldPlan(tape,g.findFold(tape));
       if(!plan)continue;
       for(const aspect of [16/9,.394,.7]){
          g.start();camera.aspect=aspect;
          const s=duel.study=g.foldPractice(plan.tape,plan.fold);
          s.axis=g.toward(s.d.p,s.d.b);
          const check=(x,y,z,key,bound=.85)=>{
             pos.set(x,y,z).project(camera);
             assert.ok(Math.abs(pos.x)<bound&&Math.abs(pos.y)<.75&&Math.abs(pos.z)<1,
                [key,calm,i,lv,tactic,aspect,s.phase,pos.x,pos.y]);
          };
          const view=()=>{
             g.pointCourtCamera(s.d,1/60);
             const {p,b}=s.d;
             check(p.x,1,p.z,'player');
             check(b.x,[2.072,1.676,2.424][i],b.z,'guardian');
          };
          view();
          for(const [x,z] of plan.fold.path)check(x,.16,z,'arrow',.925);
          g.foldAttempt(s,'roll');
          for(let k=0;k<650&&s.phase!=='done';k++){
             if(s.phase==='reply')g.foldAttempt(s,s.reply);
             g.foldPracticeStep(s);
             if(k%2===1)view();
             const t=s.d.real-s.last.real;
             if(t>=0&&t<.22)check(s.last.p.x,.78,s.last.p.z,'original',.969);
          }
          assert.equal(s.phase,'done');
       }
    }
 }
});
