import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const s=read('65_routes'),part=s.slice(s.indexOf('function flyleafFireLens'),s.indexOf('function drawMail'));
const {THREE,flyleafFireLens,flyleafBreeze,view}=rigBoot({source:part.slice(0,part.indexOf('function drawCurrents'))+`
 function view(eye,P,mode,trip){
    const GRATE={x:0,y:0,z:0},currentStrength=()=>1,drawFlyleaf=()=>{},distanceTo=()=>6;
    const camera={position:eye},Q4=new THREE.Quaternion(),E3=new THREE.Euler(),ventLamp={position:new THREE.Vector3()};
    const instanceMatrix={},breezes={instanceMatrix},fireSilhouette={instanceMatrix};
    const bodies=[],setInst=(_,i,x,y,z,q,w,h)=>bodies.push([x,y,z,q.clone(),h]);
    const v={site:GRATE,glow:{material:{}},spirals:{material:{},geometry:{attributes:{position:{count:0,needsUpdate:false}}}}};
    const currents=[v];
    (${part.slice(part.indexOf('function drawCurrents'))})(1.32);
    return {bodies,alpha:v.glow.material.opacity};
 }
`,exports:['flyleafFireLens','flyleafBreeze','view']});
const point=(x,y,z)=>({x,y,z});
test('grate opens only between Tuck and the lens, including a camera crossing the rim',()=>{
 const grate=point(0,0,0),p=point(0,.12,-4.5);
 for(const eye of [point(0,1.2,2),point(.1,1.6,.05),point(0,1.24,5)]){
    const {open}=flyleafFireLens(eye,p,grate);
    assert.equal(open,1);
 }
 for(const [eye,subject] of [[point(0,1.4,12),point(0,.12,5)],[point(0,1,-2),p],
    [point(0,8,4),point(0,6,-4)],[point(6,1.2,1),point(6,.12,-4)],[p,p]])
    assert.equal(flyleafFireLens(eye,subject,grate),0);
});
test('moving through a lit grate never leaves a full flame across the courier',()=>{
 const p=point(0,.12,-3.8),eye=point(0,1.35,2.91),trip={trial:-1};
 const {bodies,alpha}=view(eye,p,'play',trip);
 assert.equal(bodies.length,20);
 assert.ok(alpha<.1);
 const sides=[0,0];
 for(const [x,y,z,q,h] of bodies){
    const tip=new THREE.Vector3(0,h,0).applyQuaternion(q);
    assert.ok(h>0&&Number.isFinite(tip.x+tip.z));
    if(tip.y+y>.81){
       assert.ok(Math.abs(tip.x+x)>.61,'a continuous sightline under the tips');
       sides[+(tip.x+x>0)]++;
    }
 }
 assert.ok(sides.every(n=>n>=4));
 assert.deepEqual(view(eye,p,'pause',trip).bodies,bodies);
 const old=view(eye,p,'play',{trial:2});
 assert.equal(old.alpha,.86);
 assert.deepEqual(old,view(eye,p,'postcard',trip));
 assert.deepEqual(old,view(eye,point(0,0,7),'play',trip));
});

test('every highlighted second press really unfolds, including the buffered first tenth',()=>{
 const w=boot(),{P,trip,IN,STEP}=w;
 const ui=read('81_guidance'),cue=new Function('w',`
 const {currents,P,trip,STAT,onSilkLine,lineRide,GRATE,groundAt,waterAt}=w;
 const isAdventure=()=>trip.kind==='adventure',horiz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 ${ui.slice(ui.indexOf('function firstUpdraft'),ui.indexOf('function updraftCall'))}
 return ()=>firstUpdraft()?updraftStep(P):0;
 `)(w);
 for(const y of [0,1]){
    let open=0,late=0;
    for(let gap=0;gap<124;gap++){
       w.resetRun();w.freshJournal();trip.kind='adventure';
       Object.assign(IN,{x:0,y:0,cam:0,sprint:0,use:1,jump:0});
       assert.equal(cue(),0);
       w.step(STEP);
       assert.equal(cue(),1);
       trip.focus='silk0';assert.equal(cue(),0);trip.focus='lamp';
       IN.jump=1;IN.y=y;w.step(STEP);
       for(let j=0;j<gap;j++)w.step(STEP);
       if(P.state!=='air')continue;
       const before=cue();
       IN.jump=1;
       for(let j=0;j<17&&P.state!=='glide';j++)w.step(STEP);
       assert.equal(before===2,P.state==='glide','jump gap '+gap+' walk '+y);
       if(before===2){assert.equal(cue(),0);open++;}
       else late++;
    }
    assert.ok(open>=72&&late>=3);
 }
});

test('a missed opening earns a second demonstration only after returning to sand',()=>{
 const {flyleafPractice,flyleafBearing,flyleafInland,launchExample}=new Function(read('00_util')+'\n'+read('65_first_handoff')+
   '\nreturn {flyleafPractice,flyleafBearing,flyleafInland,launchExample};')();
 for(const delta of [-3,-.01,0,1.71,12.1])assert.deepEqual(launchExample(delta),{jump:0,open:0});
 assert.equal(launchExample(.322).jump,1);
 assert.equal(launchExample(.322).open,0);
 assert.equal(launchExample(.651).open,1);
 const memo={};
 assert.equal(flyleafPractice(memo,false,true,2),false);
 assert.equal(flyleafPractice(memo,true,false,2.32),false);
 assert.equal(flyleafPractice(memo,false,false,2.87),false);
 assert.equal(flyleafPractice(memo,false,true,3.01),true);
 assert.equal(flyleafPractice(memo,true,false,4.214),false);
 assert.equal(flyleafPractice(memo,false,true,4.813),true);
 assert.equal(flyleafPractice(memo,false,true,17),false);
 assert.equal(flyleafPractice(memo,false,true,1),false);
 const p={x:0,vx:0,air:{x:0}};
 for(let i=-16;i<=15;i++)assert.equal(flyleafBearing(p,i*Math.PI/4,-1),(i+16)%8);
 assert.equal(flyleafBearing(p,Math.PI/8+.01,0),0);
 assert.equal(flyleafBearing(p,Math.PI/8-.01,1),1);
 assert.equal(flyleafBearing(p,Math.PI/8+.14,0),1);
 for(const a of [-1,1]){
    p.x=a*17;p.vx=a*7;p.air.x=a*6;
    assert.equal(Math.sign(flyleafInland(p)),-a);
    assert.equal(flyleafBearing(p,0,-1),a>0?7:1);
 }
});

test('slips divide around the moving lens before a match is struck',t=>{
 let count=0;
 const origin=point(0,0,0);
 for(let k=0;k<24;k++){
    const a=k*Math.PI/12,dx=Math.cos(a),dz=Math.sin(a);
    for(const depth of [.14,.26,.43,.73,1,1.33]){
       const eye=point(-dx*depth,1.35,-dz*depth),p=point(dx*(6-depth),.812,dz*(6-depth));
       const lens=flyleafFireLens(eye,p,origin);
       assert.equal(lens.open,1);
       for(let j=-32;j<=32;j++){
          const s=j*.02;
          const v=flyleafBreeze(lens,eye,-dz*s,1.48,dx*s);
          const cross=v.z*dx-v.x*dz;
          assert.ok(v.width>=0&&v.width<=1);
          assert.ok(Math.abs(cross)>=.652*v.width-1e-10);
          assert.ok(cross*s>=0);
          assert.ok(Math.abs(v.x*dx+v.z*dz)<1e-9);
          count++;
       }
       assert.equal(flyleafBreeze(lens,eye,4.5*dx,1.5,4.5*dz),undefined);
       assert.equal(flyleafBreeze(lens,eye,0,4,0),undefined);
    }
 }
 assert.equal(flyleafBreeze(0,origin,0,0,0),undefined);
 t.diagnostic(count+' crossings');
});
