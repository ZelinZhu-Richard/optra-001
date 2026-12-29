import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';

const world=boot('2026-12-29');
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const kit=rigBoot({
 terrain:world,
 source:[
    'const {P,trip,STEP,groundAt,rayHit}=terrain;',
    read('60_look').match(/^const M4 = .+\nconst setInst = .+/m)[0],
    read('59_canopy'),read('72_court').split('function flatModel')[0],
    read('73_bath_light').match(/const pearlPaint=.+/)[0],
    read('73_bath_render').split('function saltPaint')[0],
    read('27_waterway').split('function marbleHead')[0],
    read('75_turn_fish').split('function marbleLive')[0],
    read('73_first_reply'),read('74_storm_ink'),
    read('74_wick_comet').match(/function wickStitch[^}]+}/)[0],
    read('52_powers').match(/const islandFlight=.+/)[0],
    read('74_first_kindred'),read('65_wingmates'),read('74_wingmate_birds'),read('74_wingmates'),
    `const camera=new THREE.PerspectiveCamera(74,1,.087,910),scene=new THREE.Scene();
     const CAM={idle:4,want:6.6,dist:12.8,castAim:0,silk:0,cliff:0,yaw:0,pitch:0};
     const journal={wick:{}},TK={root:{visible:true}},wingGlass={active:false};
     let mode='play',clock=0,airborneShoal=false,passage=null;
     const yes=()=>true,no=()=>false;
     const isAdventure=()=>trip.kind==='adventure',classAvailable=()=>P.state==='glide';
     const wantsAim=no,wingmateSound=no,wildEngaged=no,inQuayGlass=no,inMora=no,canUseGifts=yes,thought={};
     const g=new THREE.PlaneGeometry(leafWidth,leafChord,leafNX,leafNZ).rotateX(-Math.PI/2).toNonIndexed();
     const letter={table:leafTable(g.attributes.position.array),grp:new THREE.Group(),open:1,mesh:new THREE.Mesh(g)};
     letter.grp.add(letter.mesh);
     const c=makeCanopy();
     resetCanopy(c);
     pressLeaf(c,letter.table,g.attributes.position.array,1,0,0);
     function reset(side,aspect){
        journal.wick.fall=side?{side}:null;
        camera.aspect=aspect;camera.updateProjectionMatrix();
        mode='play';clock=0;CAM.idle=3.2;
        wingmate=wingmateCut=wingmateFlock=null;
     }
     function draw(time,paint=true,photo=false){
        mode=photo?'photo':'play';
        clock=time;
        camera.position.set(P.x,P.y+1.68,P.z+12.8);
        camera.lookAt(P.x,P.y+1.58,P.z);
        letter.grp.position.set(P.x,P.y+2.884,P.z);
        letter.grp.rotation.set(.217,P.yaw,.08*Math.sin(time),'YXZ');
        if(!photo)wingmateLens(1/60);
        camera.updateMatrixWorld();letter.grp.updateMatrixWorld();
        if(paint){wingmateDraw();wingmateFlight();}
        return {w:wingmate,root:wingmateArt?.root,school:wingmateFlock,nest:wingmateNest};
     }`
 ].join('\n'),
 exports:['reset','draw','wingGlass','camera','CAM','letter','wingmateEvent','wingmateFrame','wingmateLens','wingmateShot']
});
const {reset,draw,crewV:V,THREE,camera,CAM,letter,wingmateFrame}=kit;
const {P,IN,trip,STEP}=world;
function start(side,aspect){
 world.resetRun();world.freshJournal();trip.kind='adventure';
 world.onFirstClass(kit.wingmateEvent);
 Object.assign(IN,{x:0,y:0,cam:0,use:1,sprint:0,jump:0});
 reset(side,aspect);
}
function step(t){
 if(t===72||t===113)IN.jump=1;
 if(t===228)IN.y=1;
 const q=trip.classRun;
 if(q?.gates){
    IN.x=world.classBearing(q.hand,q.tick/120,q.axis,q.beat);
    IN.y=Math.sqrt(1-IN.x**2);
 }
 world.step(STEP);
}
test('The moving launch shot frames pilot, four corners and the wingmate together, and leaves movement yaw alone',t=>{
 let total=0,edge=0;
 for(const side of [-1,1])for(const aspect of [320/859,390/844,1,688/600,16/9,2.35]){
    start(side,aspect);
    const pos=letter.mesh.geometry.attributes.position;
    for(let i=0;i<714;i++){
       step(i);if(!(i%2))continue;
       const q=trip.classRun;
       if(!q||q.gates)continue;
       const {w}=draw(world.clock,false);
       assert.equal(CAM.yaw,0);
       assert.equal(CAM.pitch,0);
       const t=q.armed*STEP;
       if(t<1.31||t>3.94)continue;
       const p=wingmateFrame(w,q).at;
       const points=[V(P.x,P.y,P.z),V(P.x,P.y+1.84,P.z),V(p.x,p.y,p.z)];
       for(const vertex of [0,12,104,116]){
          const corner=letter.table.indexOf(vertex*3);
          points.push(letter.grp.localToWorld(V().fromBufferAttribute(pos,corner)));
       }
       for(const v of points){
          v.project(camera);
          edge=Math.max(edge,Math.abs(v.x),Math.abs(v.y));
          assert.ok(v.z>0&&v.z<1&&Math.abs(v.x)<.94&&Math.abs(v.y)<.913,
             JSON.stringify([side,aspect,t,v.toArray()]));
          total++;
       }
    }
 }
 assert.ok(total>12000);t.diagnostic(JSON.stringify({total,edge}));
});
test('The shared flock survives the finish and a photo with the letter open, then leaves on the first freefall tick',()=>{
 for(const side of [-1,1]){
    start(side,1.77);
    let result,flight,seen=false,photo=false,clear=false;
    for(let i=0;i<2800;i++){
       step(i);
       const q=trip.classRun;
       if(i%5&&q)continue;
       result=draw(world.clock);
       if(result.root?.visible)seen=true;
       const w=result.school;
       if(!w)continue;
       assert.ok(result.nest.root.visible);
       const {flock,flap}=result.nest.pairs[+(side>0)];
       assert.equal(flock.count,w.paired);
       for(let j=0;j<flock.count;j++){
          const m=new THREE.Matrix4();flock.getMatrixAt(j,m);
          assert.ok(m.elements.every(Number.isFinite)&&m.determinant()>0&&Number.isFinite(flap.getX(j)));
       }
       if(!photo&&flock.count===3){
          const matrices=flock.instanceMatrix.array.slice(),before=JSON.stringify(q);
          draw(world.clock,true,true);
          kit.wingGlass.active=true;
          const study=draw(world.clock,true,true);
          assert.equal(study.root.visible,false);
          assert.equal(study.nest.root.visible,false);
          assert.equal(study.school,w);
          kit.wingGlass.active=false;
          const taken=draw(world.clock,true,true);
          assert.ok(taken.nest.root.visible);
          assert.deepEqual(flock.instanceMatrix.array,matrices);
          assert.equal(JSON.stringify(q),before);photo=true;
       }
       if(q?.end)flight=q;
       if(flight&&!q){clear=true;break;}
    }
    assert.ok(seen&&photo&&clear);
    assert.equal(result.school.paired,5);
    assert.equal(result.root.visible,false);
    IN.drop=1;world.step(STEP);
    assert.equal(P.state,'air');
    result=draw(world.clock);
    assert.equal(result.school,null);assert.equal(result.nest.root.visible,false);
 }
});
test('The studio and an adventure without dawn leave the close shot, rider and flock at home',()=>{
 for(const kind of ['adventure','postcard']){
    start(kind==='adventure'?0:-1,1.75);trip.kind=kind;
    if(kind==='postcard')trip.firstPost=true;
    let count=0;
    for(let j=0;j<2400;j++){
       step(j);
       if(j%10)continue;
       const result=draw(world.clock);
       if(trip.classRun)count++;
       assert.ok(!result.w&&!result.root?.visible&&!result.school&&!result.nest?.root.visible);
    }
    assert.ok(count>100);
 }
});

test('A hand on the camera wins. Letting go mid-climb eases out of the moving shot',()=>{
 for(const option of ['turn','shut']){
    start(1,16/9);
    const at=()=>camera.position.distanceTo(V(P.x,P.y+1.43,P.z));
    let previous,first,max=0;
    for(let i=0;i<500;i++){
       if(i===366&&option==='shut')IN.drop=1;
       if(i===366&&option==='turn')CAM.idle=0;
       step(i);
       if(i%2)continue;
       const {w}=draw(world.clock,false);
       if(i===364)first=at();
       if(i>=366){
          if(option==='turn')assert.equal(w.free,true);
          else assert.equal(w,null);
          max=Math.max(max,Math.abs(previous-at()));
          CAM.idle+=2*STEP;
       }
       previous=at();
    }
    assert.ok(first<5.72&&at()>12);
    assert.ok(max<(option==='turn'?2:1.02),option+' '+max);
 }
});
