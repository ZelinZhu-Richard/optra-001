import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const kit=rigBoot({
 source:[
    read('59_canopy'),read('72_court').split('function flatModel')[0],
    read('74_storm_ink'),read('74_first_stars'),
    `const camera=new THREE.PerspectiveCamera(),TK={root:{visible:true}},wingGlass={active:false};
     camera.position.set(0,3,8);
     const journal={},sparkFlight={};
     let mode,trial=false;
     const canUseGifts=()=>!trial,isHeronZone=()=>false;
     function expose(L,m,book,f,isTrial=false){
       mode=m;journal.wick=book;sparkFlight.q=f;trial=isTrial;
       sparkStars(L);
       return sparkTrim;
     }`
 ].join('\n'),
 exports:['expose','makeCanopy','resetCanopy','pressLeaf','leafTable','sparkFacet','wingGlass','TK']
});
const {THREE,makeCanopy,resetCanopy,leafTable,pressLeaf,expose}=kit;
const g=new THREE.PlaneGeometry(3.3,2.35,12,8).rotateX(-Math.PI/2).toNonIndexed(),p=g.attributes.position;
const sheet=makeCanopy(),L={table:leafTable(p.array),open:1,grp:new THREE.Group(),mesh:{geometry:g}};
const flight={caught:6,perfect:6,save:2,t:27.463,last:24.18,next:6,side:-1,marks:[2,2,2,2,2,2]};
const book={fall:{caught:3,perfect:1,save:-1,side:1}};
resetCanopy(sheet);pressLeaf(sheet,L.table,p.array,1,0,0);
test('each foil follows one grid corner through its full stroke with an orthogonal frame',()=>{
 const v=expose(L,'firstLight',book,flight),basis=new THREE.Matrix4();
 assert.equal(v.pins.count,6);
 assert.equal(new Set(v.slots.map(points=>points[0])).size,6);
 for(let j=0;j<=80;j++){
    pressLeaf(sheet,L.table,p.array,1,Math.sin(j/80*Math.PI),.61*j/80);
    const before=p.array.slice();
    expose(L,'firstLight',book,{...flight,t:24.18+j/80});
    for(let k=0;k<6;k++){
       const m=kit.sparkFacet(v,k,p);
       assert.ok(Math.abs(m.determinant()-1)<1e-7);
       const pos=new THREE.Vector3().setFromMatrixPosition(m);
       const anchor=new THREE.Vector3().fromBufferAttribute(p,v.slots[k][0]);
       assert.ok(Math.abs(pos.distanceTo(anchor)-.018)<1e-6);
       v.pins.getMatrixAt(k,basis);
       assert.ok(basis.elements.every(Number.isFinite));
       assert.ok(pos.distanceTo(new THREE.Vector3().setFromMatrixPosition(basis))<1e-6);
    }
    assert.deepEqual(p.array,before);
 }
 assert.equal(v.lines.used(),0);
});
test('the flight and save own separate pins, and the desk, glass and trials never borrow them',()=>{
 const before=JSON.stringify([flight,book]);
 const v=expose(L,'firstLight',book,flight),blue=v.pins.geometry;
 assert.equal(v.pins.count,6);
 for(const m of ['play','photo','pause']){
    assert.equal(expose(L,m,book),v);
    assert(v.root.visible);assert.equal(v.pins.count,3);assert.notEqual(v.pins.geometry,blue);
    assert.equal(expose(L,m,book,null,true).root.visible,false);
    assert.equal(expose(L,m).root.visible,false);
    assert.equal(expose(L,m,{fall:{...book.fall,caught:0}}).root.visible,false);
 }
 for(const m of ['company','title','postcard','minute','wick','dispatch','blackwater','route'])
    assert.equal(expose(L,m,book,flight).root.visible,false);
 for(const [owner,key,flag] of [[L,'open',.61],[kit.TK.root,'visible',false],[kit.wingGlass,'active',true]]){
    const saved=owner[key];owner[key]=flag;
    assert.equal(expose(L,'play',book).root.visible,false);
    owner[key]=saved;
 }
 assert.equal(JSON.stringify([flight,book]),before);
});
