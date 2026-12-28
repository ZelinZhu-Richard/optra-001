// Compare the matrices observed by the renderer across changes of
// visibility and camera path. No changes to Three's prototypes.
import {three,sources,baseline} from './sources.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
const THREE=three();
function rig(ref){
 const scene=new THREE.Scene(),children=[];
 for(let i=0;i<40;i++){
    const root=new THREE.Group();
    scene.add(root);children.push(root);
    for(let j=0;j<3;j++)root.add(new THREE.Object3D());
    root.children[1].matrixAutoUpdate=false;
    root.children[2].visible=false;
 }
 const TK={root:children[0]},coverStage=children[1];
 const c={mode:'play',daybreak:true,portal:false,fail:false};
 let last=null;
 function capture(){
    if(scene.matrixWorldAutoUpdate)scene.updateMatrixWorld();
    if(c.fail)throw Error('simulated rendering error');
    const a=[];
    for(const m of children){
       // Include the hidden joints of every active root.
       if(m.visible||m===TK.root||m===coverStage||c.mode!=='play'||c.portal)
          m.traverse(node=>a.push(...node.matrixWorld.elements));
    }
    last=new Float64Array(a);
 }
 const {code}=sources(ref,/^62_woods/);
 const file=code['62_woods.js'];
 const run=new Function('scene','TK','coverStage','c','capture',`
    'use strict';
    const clock=0,U={uTime:{value:0},uTideClock:{},uTideScale:{}},SKY={u:0,rain:0},swellCycle=120;
    const camera=new Object(),tideHeave=()=>1,pastThroughWatch=()=>false,placeTrees=()=>{},placeIsles=()=>{};
    const renderer={render:capture};
    const renderPages=()=>{if(c.portal)capture();return c.portal;};
    const throughDaybreak=()=>{if(c.daybreak)capture();return c.daybreak;};
    let mode;
    ${file.slice(file.indexOf('function renderWorld('))}
    return ()=>{mode=c.mode;renderWorld();};
 `)(scene,TK,coverStage,c,capture);
 function step(i){
    scene.position.y=i*.009;
    for(const [k,m] of children.entries()){
       m.visible=(k*13+i)%31<12;
       m.position.set(k*3,1+Math.sin(i*.21),i*.61);
       m.rotation.set(.4,Math.cos(i/100+k),i*.019);
       m.children[0].scale.set(1,k+1,.1);
       m.children[1].matrix.makeRotationY(.05*i);
       m.children[2].position.z=i+k;
    }
    run();return last;
 }
 return {c,scene,step};
}
test('moving parents, hidden joints, page views and reappearing props match full traversal',()=>{
 const a=rig(baseline),b=rig('work');
 for(let i=0;i<1000;i++){
    for(const {c} of [a,b]){
       c.mode=i%41===0?'pause':i%57===0?'title':'play';
       c.portal=i%91===0;c.daybreak=i%7<5;
    }
    assert.deepEqual(b.step(i),a.step(i),'frame '+i);
    assert.equal(b.scene.matrixWorldAutoUpdate,true);
 }
});
test('renderer failures restore the previous scene update policy',()=>{
 const {c,scene,step}=rig('work');
 c.fail=true;
 for(const initial of [true,false])for(const light of [false,true]){
    scene.matrixWorldAutoUpdate=initial;c.daybreak=light;
    assert.throws(()=>step(0),/simulated rendering error/);
    assert.equal(scene.matrixWorldAutoUpdate,initial);
 }
});
