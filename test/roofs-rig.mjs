import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
import {firstBook,ride} from './roof_course.mjs';

const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const g=boot('2026-12-29');
const stage=rigBoot({
 terrain:g,
 source:[
    'const {STEP,roofMount,roofLand,roofDesk,roofBooks,roofWhale,roofWorld,roofTarget,roofLink,roofInside,roofCall,roofSwingAt,libraryPoint,libraryLamp}=terrain;',
    'const camera=new THREE.PerspectiveCamera(58,1,.08,1100),scene=new THREE.Scene(),spotTex=null;',
    'function paper(){const m=LAMB({side:THREE.DoubleSide});m.userData.u={};return m;}',
    read('72_court').split('function flatModel')[0],
    read('61_horizon').split('function roundTexture')[0].slice(read('61_horizon').indexOf('function model(')),
    read('61_horizon').slice(read('61_horizon').indexOf('function contact(')).split('/* A low flying')[0],
    read('74_first_kindred').split('function kindredFlight(')[0],
    read('74_library').slice(read('74_library').indexOf('function parkEdda(')).split('function foldedStar(')[0],
    read('74_storm_ink'),read('74_roof_books'),read('74_roof_dream'),
    read('74_roof_silk'),read('74_roof_lens'),read('74_roof_whale')
 ].join('\n'),
 exports:['roofDoor','roofDoorTurn','scene','camera','roofBuild','roofFold','roofSight','roofCamera','roofSilk','roofShadow','roofBeacons','roofEcho','parkEdda']
});
const {crewV:V,camera}=stage;
const {roofMount,roofLand,roofBooks}=g;
const rig=stage.roofBuild(),root=rig.rig.root;
function place(p){
 stage.parkEdda(root,p.body);
 stage.roofFold(rig,p);rig.rig.flap(p.tick/120);
 camera.aspect=16/9;
 stage.roofCamera(p,1/30);
 root.updateMatrixWorld(true);
 rig.lofts.sight(p,p.foot,camera);
}

test('The same cut sheets retract below all fifteen contact planes and reopen at the end of a ride',()=>{
 const b=firstBook();b.grab();
 const p=b.W.passage,panels=[];
 place(p);
 root.traverse(node=>{if(node.morphTargetInfluences)panels.push(node);});
 assert.equal(panels.length,3);
 for(const m of panels)assert.equal(m.morphTargetInfluences[0],0);
 for(const set of rig.books)assert.ok(!set.base.visible);
 b.tick(roofMount-p.tick);
 place(p);
 const pt=V();let count=0;
 for(const m of panels){
    assert.equal(m.morphTargetInfluences[0],1);
    const pos=m.geometry.attributes.position,next=m.geometry.morphAttributes.position[0];
    assert.equal(pos.count,next.count);
    for(let i=0;i<pos.count;i++){
       if(Math.abs(pos.getY(i)-next.getY(i))<.001)continue;
       m.getVertexPosition(i,pt);
       assert.ok(pt.y<9||roofBooks.some(a=>a.id!==g.roofDesk&&g.roofInside(a,pt.x,pt.z)&&pt.y<a.y-.25));
       count++;
    }
 }
 assert.ok(count>12800);
 assert.equal(rig.books.length,15);
 for(const {base,sides,a} of rig.books){
    assert.equal(base.visible,true);assert.equal(sides.length,2);
    assert.ok(base.position.distanceTo(V(a.x,a.y,a.z))<1e-8);
    for(const cover of sides)assert.equal(Math.abs(cover.rotation.z),0);
 }
 ride(b.W,{ribbon:true});
 place(p);
 for(const m of panels)assert.equal(m.morphTargetInfluences[0],0);
 for(const set of rig.books)assert.ok(!set.base.visible);
});

test('The tilted contact plane carries the courier, landing shadow, gold calf and all three page markers in one frame',()=>{
 const b=firstBook();b.grab();
 let steps=0,grounded=0,air=0,gold=0,glide=0,lit=0;
 const beams=[...rig.rig.lights];
 ride(b.W,{sample:p=>{
    if(++steps%2)return;
    place(p);
    rig.rig.illuminate(p.tick/120,p.lit,p.leaving,0);
    stage.roofShadow(rig,p);
    stage.roofSilk(rig,p);
    rig.ink.clear();rig.glow.clear();
    stage.roofBeacons(rig,p,p.tick/120);
    stage.roofEcho(rig,p);
    rig.ink.finish();rig.glow.finish();
    assert.ok(rig.ink.used()<1160);
    if(p.tick>=roofMount&&!p.launch){
       const {x,y,z,on}=p.runner;
       const spot=root.localToWorld(V(x,y,z));
       assert.ok(spot.distanceTo(V(p.foot.x,p.foot.y,p.foot.z))<1e-8);
       assert.equal(rig.pages.filter(m=>m.visible).length,3-p.stamp);
       if(on>=0){
          assert.ok(rig.shadow.visible);
          assert.ok(Math.abs(rig.shadow.position.y-y-.076)<1e-7);
          grounded++;
       }
       if(p.runner.beat)air++;
       if(p.marks===7&&rig.dream?.root.visible)gold++;
       if(beams.filter(q=>q.visible).length>=6)lit++;
    }else if(p.launch)glide++;
 }});
 assert.ok(grounded>3&&air>28&&gold>12&&glide>38&&lit>5);
});

test('The climb and descent keep the courier, eye and sightline clear on every route, even from the outer rim of the bookmark',()=>{
 const ids=['lamp','bell','glass','rook','hush'],eye=V(),aim=V(),head=V(),point=V();
 let frames=0,checks=0;
 function inspect(p){
    p.body=g.roofWhale(p);
    p.foot=g.roofWorld(p);
    for(const wide of [false,true])for(const quiet of [false,true]){
       const ratio=wide?16/9:9/21;
       const lens=stage.roofSight({...p,boom:null},ratio,1/30,quiet);
       camera.aspect=ratio;camera.fov=lens.fov;
       camera.position.copy(eye.copy(lens.eye));camera.lookAt(aim.copy(lens.aim));
       camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
       head.copy(p.foot);head.y+=.931;
       point.copy(head).project(camera);
       assert.ok(Math.abs(point.x)<.76&&Math.abs(point.y)<.71&&Math.abs(point.z)<1,
          p.from+' → '+p.to+' on tick '+p.tick);
       for(let j=0;j<=24;j++){
          point.lerpVectors(eye,head,j/24);
          const {x,y,z}=point;
          assert.ok(y>g.groundAt(x,z)+.62);
          assert.ok(!g.nearSurface(x,y,z,.221));
          const r=Math.hypot(x-g.LAMP.x,z-g.LAMP.z);
          assert.ok((r>1.32||y>g.LAMP.top)&&(r>6.29||y>g.LAMP.top-9.4));
          checks++;
       }
       frames++;
    }
 }
 for(const from of ids)for(const to of ids){
    if(from===to||from==='hush'&&to!=='lamp'||from!=='hush'&&to==='lamp')continue;
    for(let n=0;n<=(from==='lamp'?9:0);n++){
       const start={...g.roofMoor(from),yaw:1};
       if(n){
          start.x+=Math.cos(n*2*Math.PI/9)*2.74;
          start.z+=Math.sin(n*2*Math.PI/9)*2.74;
          start.y=g.groundAt(start.x,start.z);
       }
       const p={from,to,start,chart:g.roofChart(start,to),letters:g.roofLetters[to],runner:g.roofRunner(),
          stamp:0,progress:0,launch:0,tick:0};
       for(;p.tick<roofMount;p.tick+=7)inspect(p);
       Object.assign(p.runner,roofBooks[g.roofDesk],{on:g.roofDesk,last:g.roofDesk});
       Object.assign(p,{stamp:3,progress:1,leaving:true,depart:p.tick-233});
       for(p.launch=1;p.launch<=roofLand;p.launch+=7){
          p.tick+=7;inspect(p);
       }
    }
 }
 assert.ok(frames>=26000&&checks>=650000);
});

test('Facing the bookmark from all four openings steers around the pillars, using only forward input',()=>{
 const b=firstBook(),{W:w,P,IN}=b;
 const {LAMP,roofLamp}=w,base={...P};
 for(const r of [1.74,2.36,3.19])for(let j=0;j<24;j++){
    const x=LAMP.x+Math.cos(.2+j*Math.PI/12)*r,z=LAMP.z+Math.sin(.2+j*Math.PI/12)*r;
    Object.assign(P,base,{x,z,y:LAMP.y-1.83,px:x,pz:z,py:LAMP.y-1.83,good:null,good2:null,
       vx:0,vz:0,vy:0,safe:[[x,LAMP.y-1.83,z]]});
    const q=stage.roofDoor(P,LAMP,roofLamp);
    IN.x=0;IN.y=1;IN.cam=q.yaw;
    for(let n=0;n<129&&b.dist(roofLamp.x,roofLamp.z)>1.19;n++){
       b.tick(4);
       IN.cam=stage.roofDoorTurn(q,P,LAMP,roofLamp,1/30,!!(j%2));
    }
    b.idle(.281);
    assert.ok(w.roofFromLamp(),'entry '+r+' at '+j);
 }
});
