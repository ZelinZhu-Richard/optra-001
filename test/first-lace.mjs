import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const doll=read('66_courier');
const kit=rigBoot({
 source:[
    read('12_solids').split('const SX =')[0],read('59_canopy'),
    'const scene=new THREE.Scene(),paper=()=>new THREE.MeshBasicMaterial();',
    doll.split('/* A narrow silk')[0],
    doll.slice(doll.indexOf('function makeBridle('),doll.indexOf('const drawBridle=')),
    read('72_court').split('function flatModel')[0],
    read('74_storm_ink'),read('74_first_lace'),read('74_first_light'),
    `const camera=new THREE.PerspectiveCamera(),coat=crewHillRig(),stage={root:branch(scene)},J=TK.j;
     const bird=new THREE.Group();
     TK.body.add(coat.mesh);
     camera.position.set(3,2.6,-2);
     camera.lookAt(0,1,0);
     bird.position.set(.517,1.54,-1.36);
     function throwLetter(q,L,p,bank){
       const age=q.t-q.opened;
       const w={aRx:3.094,aLx:3.094,aRz:.451,aLz:-.451,eL:.26,eR:.26,
          tx:0,ty:.135*bank,by:0,bx:-.871,bz:bank*.8,hx:.35,hy:.37*bank,
          lLx:-.5,lRx:-.5,kL:-.35,kR:-.3};
       lacePull(w,q);
       TK.body.rotation.set(w.bx,0,w.bz);
       TK.body.position.y=.76+w.by;
       J.torso.rotation.set(w.tx,w.ty,0);J.head.rotation.set(w.hx,w.hy-w.ty,0);
       for(const d of ['L','R']){
          J['a'+d].rotation.set(w['a'+d+'x'],0,w['a'+d+'z']);
          J['e'+d].rotation.x=w['e'+d];
       }
       crewHillPose(coat,J,q.t,1,.24);
       if(age>.093)laceLook(coat,q,bird.position);
       L.grp.rotation.set(-.177,0,bank);
       L.open=ss(.003,.51,age);L.grp.visible=L.open>.01;
       if(age<.65)sparkUnseal(age,L,p);
       L.cords(null,age);
       scene.updateMatrixWorld(true);
     }`
 ].join('\n'),
 exports:['makeCanopy','resetCanopy','leafTable','pressLeaf','makeBridle','throwLetter','laceDraw',
    'TK','coat','stage','camera','bird','lacePaper','laceHand']
});
const {THREE,stage,TK,coat,bird,laceDraw,lacePaper,laceHand}=kit;
const V=()=>new THREE.Vector3();
const g=new THREE.PlaneGeometry(3.3,2.35,12,8).rotateX(-Math.PI/2).toNonIndexed(),p=g.attributes.position;
const sheet=kit.makeCanopy(),L={table:kit.leafTable(p.array),grp:new THREE.Group(),W:3.3,D:2.35,
   mesh:new THREE.Mesh(g),base:p.array.slice()};
TK.root.add(L.grp);L.grp.position.y=1.98;
L.cords=kit.makeBridle(L,TK.j);
kit.resetCanopy(sheet);
const render=(q,bank=0,classic=false)=>{
 kit.pressLeaf(sheet,L.table,p.array,1,0,0);
 kit.throwLetter(q,L,p.array,bank);
 laceDraw(stage,{q},classic?null:coat,L,TK.j.eR,bird);
 return stage.lace;
};
const fold=(opened,t)=>({t:opened+t,opened,open:true,queued:false,manual:opened<3.12});

test('all 117 possible seam contacts use the deformed paper on either coat, even when stepping backwards',()=>{
 const a=V(),b=V();
 const before=sheet.q.slice();
 for(const classic of [false,true])for(let j=110;j>=5;j--){
    const q=Object.freeze(fold(1,j/120)),v=render(q,.14*Math.sin(j*.3),classic);
    for(let i=0;i<117;i++){
       a.fromBufferAttribute(p,L.table.indexOf(i*3)).applyMatrix4(L.grp.matrixWorld);
       lacePaper(v,i%13,Math.floor(i/13),b).applyMatrix4(v.root.matrixWorld);
       assert.ok(a.distanceTo(b)<1e-6);
    }
    for(const m of v.root.children){
       assert.ok(Array.from(m.geometry.attributes.position.array).every(Number.isFinite));
       if(!m.isInstancedMesh&&Number.isFinite(m.geometry.drawRange.count))
          assert.ok(m.geometry.drawRange.count<m.geometry.index.count);
    }
 }
 assert.deepEqual(sheet.q,before);
});

test('the last joint of the reaching finger, then the right cuff, take the spark before it enters the paper',()=>{
 const tip=new THREE.Group();
 tip.rotation.set(.7,.8,-.3);tip.position.set(.4,1.3,-.32);
 const r={plunge:{mesh:{visible:true},j:{'part1/0/2':tip}}};
 const waiting=Object.freeze({t:.129,queued:true,open:false});
 laceDraw(stage,{q:waiting,stamp:-.63},r,L,TK.j.eR,bird);
 const v=stage.lace;
 assert.ok(v.root.visible);
 const spot=laceHand(v,r,TK.j.eR).clone().applyMatrix4(v.root.matrixWorld);
 assert.ok(spot.distanceTo(tip.localToWorld(V().set(-.01,-.111,.014)))<1e-7);
 const cuff=TK.j.eR.localToWorld(V().set(0,-.286,0));
 assert.ok(laceHand(v,null,TK.j.eR).applyMatrix4(v.root.matrixWorld).distanceTo(cuff)<1e-7);
 for(const q of [{t:-1,queued:true},{t:.12,queued:false},fold(.42,.923)]){
    laceDraw(stage,{q},r,L,TK.j.eR,bird);
    assert.ok(!v.root.visible);
 }
 for(const opened of [.42,1.576,3.12]){
    const w=render(fold(opened,.186));
    assert.ok(w.needle.distanceTo(lacePaper(w,6,0,V()))<1e-6);
 }
});

test('the seam and all four drawn cords clear the brim as each hand takes the strain',()=>{
 let min=2,closest,first,clips=0;
 const wing=new THREE.Triangle();
 const box=(x,l,y,z)=>new THREE.Box3(V().set(-x,l,-z),V().set(x,y,z));
 const hat=[box(.315,-.031,.067,.229),box(.362,-.018,.043,.119),
    box(.166,.063,.166,.131),box(.078,.162,.23,.071)];
 const verts=Array.from({length:117},V);
 const local=new THREE.Matrix4(),a=V(),b=V(),point=V(),tmp=V();
 for(const opened of [.425,.763,1.08,1.629,2.372,3.128])for(const bank of [-.257,-.13,0,.13,.257])for(let j=4;j<85;j++){
    const age=j/120;
    render(fold(opened,age),bank);
    if(!L.grp.visible)continue;
    local.copy(coat.j.hat.matrixWorld).invert().multiply(L.grp.matrixWorld);
    function gap(q,i){
       const u=Math.max(Math.abs(q.x)/(.36-.52*Math.abs(q.z)),Math.abs(q.z)/.227,Math.abs(q.y-.021)/.061);
       if(u<min){min=u;closest={opened,age,bank,i};}
    }
    for(let i=0;i<117;i++)gap(verts[i].fromBufferAttribute(p,L.table.indexOf(i*3)).applyMatrix4(local),i);
    for(let i=0;i<p.count;i+=3){
       wing.set(verts[L.table[i]/3],verts[L.table[i+1]/3],verts[L.table[i+2]/3]);
       for(const box of hat)if(box.intersectsTriangle(wing)){
          clips++;first??={opened,j,bank,i,box:hat.indexOf(box)};
       }
    }
    const m=L.grp.children[0];if(!m.visible)continue;
    const pos=m.geometry.attributes.position;
    for(let k=0;k<4;k++){
       a.setScalar(0);b.setScalar(0);
       for(let n=0;n<5;n++){
          a.add(tmp.fromBufferAttribute(pos,k*10+n));
          b.add(tmp.fromBufferAttribute(pos,k*10+n+5));
       }
       a.multiplyScalar(.2).applyMatrix4(local);
       b.multiplyScalar(.2).applyMatrix4(local);
       for(let n=0;n<=32;n++)gap(point.lerpVectors(a,b,n/32),'cord '+k);
    }
 }
 assert.equal(clips,0,JSON.stringify({clips,first,min,closest}));
 assert.ok(min>1,JSON.stringify({min,closest}));
});
