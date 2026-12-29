import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';

const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const game=boot('2026-12-29');
const kit=rigBoot({terrain:game,
 source:['const {sparkParting}=terrain;',read('59_canopy'),read('74_first_light'),read('74_first_wakes')].join('\n'),
 exports:['sparkSpool','sparkWakes','makeCanopy','resetCanopy','pressLeaf','leafTable']});
const {THREE:T,crewV:V,sparkSpool,sparkWakes}=kit;

function wings(){
 const lens=new T.PerspectiveCamera(56,1.7,.1,900),root=new T.Group(),bird=new T.Group();
 const geo=new T.PlaneGeometry(3.3,2.35,12,8).rotateX(-Math.PI/2).toNonIndexed();
 const mesh=new T.Mesh(geo),sheet=kit.makeCanopy(),p=geo.attributes.position,table=kit.leafTable(p.array);
 const stage={ribbons:[0,1,2].map(i=>sparkSpool(root,i))};
 const L={table,mesh};
 kit.resetCanopy(sheet);
 const render=q=>{
    const t=q.t;
    mesh.position.set(2.41*Math.sin(3*t),107-4*t,21*t);
    mesh.rotation.set(.371*Math.sin(5*t),.48*t,Math.sin(6*t)*.672);
    bird.position.copy(mesh.position).add(V(.073,1,4));
    lens.position.copy(mesh.position).add(V(-1,.31,-6.5));
    lens.lookAt(mesh.position);lens.updateMatrixWorld();
    kit.pressLeaf(sheet,table,p.array,1,Math.sin(t*6),0);
    const before=p.array.slice();
    sparkWakes(stage,q,L,bird,lens);
    assert.deepEqual(p.array,before);
    return stage.ribbons;
 };
 return {render,bird,mesh,p,table};
}
test('trails begin at this frame’s actual flexed corners, fade at the eye and follow the choice of route',()=>{
 const {render,mesh,p,table,bird}=wings();
 for(const side of [-1,1])for(let i=0;i<=360;i++){
    const t=7+i/72;
    const q=Object.freeze({open:true,opened:.981,t,last:8.405,marks:[2,2],next:2,side,rush:.315});
    for(const w of render(q)){
       if(!w.ribbon.visible){assert.equal(i,0);continue;}
       const {index,positions,dye,history,n}=w;
       const v=index===2?bird.position:mesh.localToWorld(V().fromBufferAttribute(p,table.indexOf(3*(8*13+12*index))));
       const start=V().fromBufferAttribute(positions,1).lerp(V().fromBufferAttribute(positions,2),.5);
       assert.ok(start.distanceTo(v)<2e-5);
       assert.ok(history.length<=41&&history[0][0]===t);
       assert.ok(positions.array.every(Number.isFinite)&&dye.array.every(Number.isFinite));
       assert.equal(dye.getW(4*n+1),0);
       for(let j=0;j<=n;j++){
          const z=positions.getZ(j*4+1)-(mesh.position.z-6.5);
          if(z<.12)assert.equal(dye.getW(j*4+1),0);
       }
       if(t>9.4)assert.equal(dye.getZ(1)>dye.getX(1),index<2&&side===-1);
    }
 }
});
test('a pause, a reverse cut or a seek cannot leave a line across the screen',()=>{
 const {render}=wings(),flight=t=>({open:true,t,opened:.6,marks:[],next:0,last:-100,side:0,rush:0});
 render(flight(2));
 const r=render(flight(2.033)),old=r.map(w=>w.positions.array.slice());
 for(let i=0;i<62;i++)render(flight(2.033));
 for(const w of r){
    assert.equal(w.history.length,2);assert.deepEqual(w.positions.array,old[w.index]);
 }
 for(const t of [1.58,12,29,8.39]){
    assert.ok(render(flight(t)).every(w=>!w.ribbon.visible));
    assert.ok(render(flight(t+.031)).every(w=>w.ribbon.visible));
 }
 for(const q of [{...flight(28),save:2,saveAge:.5},flight(34.41),flight(.735)]){
    assert.ok(render(q).every(w=>!w.ribbon.visible&&w.history===null));
 }
});
